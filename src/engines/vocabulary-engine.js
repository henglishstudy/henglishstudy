// Factory: initialization and patch order are controlled by main.js.
export default function createVocabularyEngine(__hsDeps){
const VocabularyEngine = {
        findTokenRanges(tokens, vocabList) {
          const matchedIndices = new Set();
          if (!vocabList || vocabList.length === 0) return matchedIndices;
          const normTokens = tokens.map(function (t) {
            return __hsDeps.AnswerEngine.stripPunct(t).toLowerCase();
          });

          vocabList.forEach(function (phrase) {
            const enPhrase = (0,__hsDeps.extractEnglishVocab)(phrase);
            const words = String(enPhrase || '').trim().split(/\s+/).filter(Boolean).map(function (w) {
              return __hsDeps.AnswerEngine.stripPunct(w).toLowerCase();
            });
            if (words.length === 0) return;
            for (let i = 0; i <= normTokens.length - words.length; i++) {
              let allMatch = true;
              for (let j = 0; j < words.length; j++) {
                if (normTokens[i + j] !== words[j]) {
                  allMatch = false;
                  break;
                }
              }
              if (allMatch) {
                for (let j = 0; j < words.length; j++) {
                  matchedIndices.add(i + j);
                }
              }
            }
          });
          return matchedIndices;
        },
        renderTokensWithContinuousHighlight(tokens, vocabSet) {
          let html = '';
          let i = 0;
          while (i < tokens.length) {
            if (vocabSet.has(i)) {
              let j = i;
              const inner = [];
              while (j < tokens.length && vocabSet.has(j)) {
                const tok = tokens[j];
                inner.push('<span class="diff-token" data-speak-word="' + (0,__hsDeps.escapeHtml)(__hsDeps.AnswerEngine.stripPunct(tok)) + '" title="Bấm để nghe từ này">' + (0,__hsDeps.escapeHtml)(tok) + '</span>');
                j++;
              }
              html += '<span class="vocab-highlight">' + inner.join(' ') + '</span>';
              if (j < tokens.length) html += ' ';
              i = j;
            } else {
              const tok = tokens[i];
              html += '<span class="diff-token" data-speak-word="' + (0,__hsDeps.escapeHtml)(__hsDeps.AnswerEngine.stripPunct(tok)) + '" title="Bấm để nghe từ này">' + (0,__hsDeps.escapeHtml)(tok) + '</span>';
              if (i < tokens.length - 1) html += ' ';
              i++;
            }
          }
          return html;
        },
        makeKey(sentenceId, phrase) {
          return sentenceId + '::' + (0,__hsDeps.extractEnglishVocab)(phrase).toLowerCase();
        },
        isSaved(sentenceId, phrase) {
          return !!__hsDeps.AppState.vocabulary[this.makeKey(sentenceId, phrase)];
        },
        toggleSave(sentence, phrase) {
          const key = this.makeKey(sentence.id, phrase);
          const gloss = (0,__hsDeps.splitVocabGloss)(phrase);
          if (__hsDeps.AppState.vocabulary[key]) {
            delete __hsDeps.AppState.vocabulary[key];
            __hsDeps.StorageService.saveVocabulary();
            (0,__hsDeps.showToast)('Đã bỏ lưu từ vựng', '"' + gloss.en + '" đã được gỡ khỏi sổ tay.');
          } else {
            const meta = (0,__hsDeps.findSentenceMeta)(sentence.id);
            __hsDeps.AppState.vocabulary[key] = {
              id: key,
              phrase: phrase,
              sentenceId: sentence.id,
              english: sentence.english,
              vietnamese: sentence.vietnamese || '',
              courseId: meta ? meta.course.id : '',
              courseName: meta ? meta.course.name : 'Tự do',
              lessonName: meta ? meta.lesson.name : '',
              mastered: false,
              savedAt: new Date().toISOString()
            };
            __hsDeps.StorageService.saveVocabulary();
            (0,__hsDeps.showToast)('Đã lưu từ vựng', 'Đã thêm "' + gloss.en + '" vào sổ tay của bạn.');
          }
          __hsDeps.UIEngine.updateSidebarBadges();
          if (__hsDeps.AppState.currentView === 'dictation') {
            __hsDeps.UIEngine.updateFeedbackDOM();
          } else if (__hsDeps.AppState.currentView === 'vocabulary' || __hsDeps.AppState.currentView === 'flashcards') {
            __hsDeps.UIEngine.render();
          }
        },
        toggleMastered(key) {
          if (!__hsDeps.AppState.vocabulary[key]) return;
          __hsDeps.AppState.vocabulary[key].mastered = !__hsDeps.AppState.vocabulary[key].mastered;
          __hsDeps.StorageService.saveVocabulary();
          __hsDeps.UIEngine.render();
        },
        remove(key) {
          delete __hsDeps.AppState.vocabulary[key];
          __hsDeps.StorageService.saveVocabulary();
          __hsDeps.UIEngine.updateSidebarBadges();
          __hsDeps.UIEngine.render();
        },
        getAllItems() {
          return Object.values(__hsDeps.AppState.vocabulary).sort(function (a, b) {
            return String(b.savedAt || '').localeCompare(String(a.savedAt || ''));
          });
        },
        getAllSheetVocab() {
          const list = [];
          const seen = new Set();
          (__hsDeps.AppState.data.courses || []).forEach(function (c) {
            (c.lessons || []).forEach(function (l) {
              (l.sentences || []).forEach(function (s) {
                (s.vocab || []).forEach(function (phrase) {
                  const key = VocabularyEngine.makeKey(s.id, phrase);
                  if (seen.has(key)) return;
                  seen.add(key);
                  const savedItem = __hsDeps.AppState.vocabulary[key];
                  list.push({
                    id: key,
                    phrase: phrase,
                    sentenceId: s.id,
                    english: s.english,
                    vietnamese: s.vietnamese || '',
                    courseId: c.id,
                    courseName: c.name,
                    lessonName: l.name,
                    mastered: savedItem ? !!savedItem.mastered : false,
                    isSaved: !!savedItem
                  });
                });
              });
            });
          });
          return list;
        },
        startVocabPractice(useAllSheet) {
          const items = useAllSheet ? this.getAllSheetVocab() : this.getAllItems();
          const sentenceMap = new Map();
          items.forEach(function (v) {
            const meta = (0,__hsDeps.findSentenceMeta)(v.sentenceId);
            if (meta && !sentenceMap.has(meta.sentence.id)) {
              sentenceMap.set(meta.sentence.id, meta.sentence);
            }
          });
          const sentences = Array.from(sentenceMap.values());
          if (sentences.length === 0) {
            (0,__hsDeps.showToast)('Chưa có từ vựng phù hợp', 'Hãy lưu ít nhất một cụm từ để luyện nghe.', 'warning');
            return;
          }
          __hsDeps.AppState.settings.difficulty = 'vocab';
          __hsDeps.StorageService.saveSettings();
          __hsDeps.DictationEngine.startSession({
            mode: 'vocab',
            title: 'Luyện nghe từ vựng',
            subtitle: useAllSheet ? 'Toàn bộ từ vựng' : 'Sổ tay từ vựng cá nhân',
            sentences: sentences
          });
        },
        exportCSV() {
          const items = this.getAllItems();
          if (items.length === 0) {
            (0,__hsDeps.showToast)('Danh sách trống', 'Chưa có cụm từ nào để xuất.', 'warning');
            return;
          }
          const rows = [['English Phrase', 'Vietnamese Gloss', 'English Sentence', 'Vietnamese Sentence', 'Course', 'Lesson', 'Mastered']];
          items.forEach(function (item) {
            const gloss = (0,__hsDeps.splitVocabGloss)(item.phrase);
            rows.push([
              gloss.en,
              gloss.vi,
              item.english,
              item.vietnamese,
              item.courseName,
              item.lessonName,
              item.mastered ? 'Yes' : 'No'
            ].map(function (cell) {
              return '"' + String(cell || '').replace(/"/g, '""') + '"';
            }));
          });
          const blob = new Blob(['\uFEFF' + rows.map(function (r) { return r.join(','); }).join('\n')], { type: 'text/csv;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'henglish_vocabulary_' + (0,__hsDeps.todayISO)() + '.csv';
          a.click();
          URL.revokeObjectURL(url);
          (0,__hsDeps.showToast)('Đã xuất từ vựng', 'Tệp CSV đã được tải xuống.');
        }
      };
return VocabularyEngine;
}
