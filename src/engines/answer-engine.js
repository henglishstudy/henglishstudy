// Factory: initialization and patch order are controlled by main.js.
export default function createAnswerEngine(__hsDeps){
const AnswerEngine = {
        normalizeText(text, strictMode, ignoreCase) {
          let t = String(text || '').normalize('NFKC').replace(/[’‘`]/g, "'").replace(/[“”]/g, '"');
          if (!strictMode) {
            t = t.replace(/[.,!?;:"()]/g, '');
          }
          if (ignoreCase !== false && !strictMode) {
            t = t.toLowerCase();
          }
          return t.replace(/\s+/g, ' ').trim();
        },
        tokenizeDisplay(text) {
          return String(text || '').trim().split(/\s+/).filter(Boolean);
        },
        stripPunct(word) {
          return String(word || '').replace(/^[.,!?;:"'()]+|[.,!?;:"'()]+$/g, '');
        },
        charSimilarity(a, b) {
          const s1 = a.toLowerCase();
          const s2 = b.toLowerCase();
          if (s1 === s2) return 1;
          const len1 = s1.length;
          const len2 = s2.length;
          if (!len1 || !len2) return 0;
          const dp = Array.from({ length: len1 + 1 }, function (_, i) {
            const row = new Array(len2 + 1).fill(0);
            row[0] = i;
            return row;
          });
          for (let j = 0; j <= len2; j++) dp[0][j] = j;
          for (let i = 1; i <= len1; i++) {
            for (let j = 1; j <= len2; j++) {
              const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
              dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
            }
          }
          return 1 - dp[len1][len2] / Math.max(len1, len2);
        },
        compare(typedSentence, targetSentence) {
          const strict = !!__hsDeps.AppState.settings.strictMode;
          const ignoreCase = __hsDeps.AppState.settings.ignoreCase !== false;

          const targetRawTokens = this.tokenizeDisplay(targetSentence);
          const typedRawTokens = this.tokenizeDisplay(typedSentence);

          const targetNorm = targetRawTokens.map(function (w) {
            return AnswerEngine.normalizeText(w, strict, ignoreCase);
          });
          const typedNorm = typedRawTokens.map(function (w) {
            return AnswerEngine.normalizeText(w, strict, ignoreCase);
          });

          const n = targetNorm.length;
          const m = typedNorm.length;

          const dp = Array.from({ length: n + 1 }, function () {
            return new Array(m + 1).fill(0);
          });
          for (let i = 0; i <= n; i++) dp[i][0] = i;
          for (let j = 0; j <= m; j++) dp[0][j] = j;

          for (let i = 1; i <= n; i++) {
            for (let j = 1; j <= m; j++) {
              if (targetNorm[i - 1] === typedNorm[j - 1]) {
                dp[i][j] = dp[i - 1][j - 1];
              } else {
                dp[i][j] = 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);
              }
            }
          }

          // Backtrack word alignment
          const ops = [];
          let i = n;
          let j = m;
          while (i > 0 || j > 0) {
            if (i > 0 && j > 0 && targetNorm[i - 1] === typedNorm[j - 1]) {
              ops.push({ type: 'match', expected: targetRawTokens[i - 1], typed: typedRawTokens[j - 1], targetIdx: i - 1 });
              i--; j--;
            } else if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + 1) {
              const sim = this.charSimilarity(targetNorm[i - 1], typedNorm[j - 1]);
              ops.push({
                type: sim >= 0.5 ? 'spelling' : 'sub',
                expected: targetRawTokens[i - 1],
                typed: typedRawTokens[j - 1],
                targetIdx: i - 1
              });
              i--; j--;
            } else if (i > 0 && dp[i][j] === dp[i - 1][j] + 1) {
              ops.push({ type: 'missing', expected: targetRawTokens[i - 1], typed: '', targetIdx: i - 1 });
              i--;
            } else {
              ops.push({ type: 'extra', expected: '', typed: typedRawTokens[j - 1], targetIdx: -1 });
              j--;
            }
          }
          ops.reverse();

          let S = 0, D = 0, I = 0, correctCount = 0;
          const wrongWords = [];
          ops.forEach(function (op) {
            if (op.type === 'match') {
              correctCount++;
            } else if (op.type === 'spelling' || op.type === 'sub') {
              S++;
              wrongWords.push(AnswerEngine.stripPunct(op.expected));
            } else if (op.type === 'missing') {
              D++;
              wrongWords.push(AnswerEngine.stripPunct(op.expected));
            } else if (op.type === 'extra') {
              I++;
            }
          });

          const N = Math.max(1, n);
          const accuracy = Math.round(Math.max(0, 1 - (S + D + I) / N) * 100);
          const isPerfect = (S === 0 && D === 0 && I === 0);

          return {
            ops: ops,
            totalWords: n,
            correctCount: correctCount,
            errorCount: S + D + I,
            accuracy: accuracy,
            isPerfect: isPerfect,
            wrongWords: wrongWords
          };
        },
        compareEditableSlots(typedEditableArr, editableSlots) {
          const strict = !!__hsDeps.AppState.settings.strictMode;
          const ignoreCase = __hsDeps.AppState.settings.ignoreCase !== false;
          const n = editableSlots.length;
          if (n === 0) {
            return { ops: [], totalWords: 0, correctCount: 0, errorCount: 0, accuracy: 100, isPerfect: true, wrongWords: [] };
          }
          let correctCount = 0;
          let errorCount = 0;
          const wrongWords = [];
          const ops = [];

          for (let i = 0; i < n; i++) {
            const slot = editableSlots[i];
            const expected = slot.raw;
            const targetNorm = AnswerEngine.normalizeText(slot.raw, strict, ignoreCase);
            const typedRaw = (typedEditableArr[i] || '').trim();
            const typedNorm = AnswerEngine.normalizeText(typedRaw, strict, ignoreCase);

            if (typedNorm === targetNorm) {
              correctCount++;
              ops.push({ type: 'match', expected: expected, typed: typedRaw || expected, targetIdx: slot.index });
            } else if (!typedNorm) {
              errorCount++;
              wrongWords.push(AnswerEngine.stripPunct(expected));
              ops.push({ type: 'missing', expected: expected, typed: '', targetIdx: slot.index });
            } else {
              errorCount++;
              wrongWords.push(AnswerEngine.stripPunct(expected));
              const sim = AnswerEngine.charSimilarity(targetNorm, typedNorm);
              ops.push({
                type: sim >= 0.5 ? 'spelling' : 'sub',
                expected: expected,
                typed: typedRaw,
                targetIdx: slot.index
              });
            }
          }

          const accuracy = Math.round(Math.max(0, 1 - errorCount / Math.max(1, n)) * 100);
          return {
            ops: ops,
            totalWords: n,
            correctCount: correctCount,
            errorCount: errorCount,
            accuracy: accuracy,
            isPerfect: errorCount === 0,
            wrongWords: wrongWords
          };
        }
      };
return AnswerEngine;
}
