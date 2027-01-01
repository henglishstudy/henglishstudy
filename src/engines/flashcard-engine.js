// Factory: initialization and patch order are controlled by main.js.
export default function createFlashcardEngine(__hsDeps){
const FlashcardEngine = {
        DAY_MS: 86400000,
        RECALL_PREFS_KEY: 'henglish_recall_prefs_v1',
        RECALL_SESSION_KEY: 'henglish_recall_session_v1',
        previewSeq: { playing: false, index: -1, timer: null, token: 0 },
        _lastAutoSpeakKey: '',
        _lastAutoFocusKey: '',
        STEPS: [
          { key: 'preview', label: 'Làm quen với từ mới', icon: 'book-open' },
          { key: 'flip', label: 'Flashcard', icon: 'layers' },
          { key: 'match', label: 'Ghép thẻ', icon: 'check-square' },
          { key: 'quiz', label: 'Quiz', icon: 'target' },
          { key: 'summary', label: 'Test', icon: 'clipboard-check' }
        ],
        TEST_TYPES: [
          { key: 'mc', label: 'Trắc nghiệm (ABCD)', desc: 'Chọn nghĩa tiếng Việt hoặc từ tiếng Anh đúng.', icon: 'target', tone: 'vocab', skill: 'vocab' },
          { key: 'type', label: 'Gõ từ', desc: 'Nhìn nghĩa tiếng Việt và gõ từ tiếng Anh.', icon: 'keyboard', tone: 'vocab', skill: 'vocab' },
          { key: 'tf', label: 'Đúng / Sai', desc: 'Xác định cặp từ – nghĩa ghép đúng hay sai.', icon: 'scale', tone: 'vocab', skill: 'vocab' },
          { key: 'match', label: 'Ghép từ', desc: 'Ghép nhanh 4 cặp từ – nghĩa trong 1 câu hỏi.', icon: 'check-square', tone: 'vocab', skill: 'vocab' },
          { key: 'context', label: 'Điền ngữ cảnh (ABCD)', desc: 'Chỉ chọn các từ trích xuất chuẩn từ câu tiếng Anh.', icon: 'align-left', tone: 'grammar', skill: 'grammar' },
          { key: 'listen_type', label: 'Nghe & điền từ', desc: 'Nghe cả câu và điền 1–2 từ bị ẩn ở vị trí ngẫu nhiên.', icon: 'headphones', tone: 'listen', skill: 'listening' }
        ],
        RECALL_MODES: [
          { key: 'mix', label: 'Đa dạng', desc: 'Xoay vòng Từ vựng, Ngữ pháp & Nghe', icon: 'repeat' },
          { key: 'vocab', label: 'Từ vựng', desc: 'Gõ từ, Trắc nghiệm, Đúng/Sai', icon: 'book-open' },
          { key: 'grammar', label: 'Ngữ pháp & Ngữ cảnh', desc: 'Vai trò câu & Điền ngữ cảnh', icon: 'align-left' },
          { key: 'listening', label: 'Nghe (Dictation)', desc: 'Nghe cả câu và điền 1–2 từ', icon: 'headphones' }
        ],
        RECALL_FORMATS: [
          { key: 'type', label: 'Gõ từ', skill: 'vocab' },
          { key: 'mc', label: 'Trắc nghiệm', skill: 'vocab' },
          { key: 'tf', label: 'Đúng / Sai', skill: 'vocab' },
          { key: 'context', label: 'Ngữ cảnh ABCD', skill: 'grammar' },
          { key: 'grammar_role', label: 'Vai trò ngữ pháp', skill: 'grammar' },
          { key: 'listen_type', label: 'Nghe & điền từ', skill: 'listening' }
        ],
        STOPWORDS: new Set(['a','an','the','is','am','are','was','were','be','been','being','to','of','in','on','at','by','for','as','it','he','she','we','they','you','i','my','his','her','its','our','and','or','but','if','so','do','does','did','no','not']),
        loadRecallPrefs() {
          try {
            const raw = localStorage.getItem(this.RECALL_PREFS_KEY);
            if (raw) {
              const p = JSON.parse(raw);
              if (p && typeof p === 'object') {
                const mode = ['mix','vocab','grammar','listening'].includes(p.mode) ? p.mode : 'mix';
                const formats = (p.formats && typeof p.formats === 'object') ? p.formats : {};
                return {
                  mode,
                  formats: Object.assign({ type: true, mc: true, tf: true, context: true, grammar_role: true, listen_type: true }, formats)
                };
              }
            }
          } catch (e) {}
          return {
            mode: 'mix',
            formats: { type: true, mc: true, tf: true, context: true, grammar_role: true, listen_type: true }
          };
        },
        saveRecallPrefs(prefs) {
          try { localStorage.setItem(this.RECALL_PREFS_KEY, JSON.stringify(prefs)); } catch (e) {}
        },
        state() {
          if (!__hsDeps.AppState.flashcardState) {
            __hsDeps.AppState.flashcardState = {
              mode: 'flashcard', screen: 'catalog', search: '', openCourses: {},
              deckKey: '', deckTitle: '', deckSubtitle: '', items: [], index: 0,
              flipped: false, knownIds: {}, weakIds: {}, completedSteps: {},
              match: null, quiz: null, recall: null,
              recallPrefs: this.loadRecallPrefs(),
              testConfig: {
                mode: 'practice',
                count: 10,
                prioritizeWeak: true,
                types: { mc: true, type: true, tf: true, match: true, context: true, listen_type: true }
              },
              test: null
            };
          }
          if (!__hsDeps.AppState.flashcardState.recallPrefs) __hsDeps.AppState.flashcardState.recallPrefs = this.loadRecallPrefs();
          if (!__hsDeps.AppState.flashcardState.testConfig) {
            __hsDeps.AppState.flashcardState.testConfig = {
              mode: 'practice',
              count: 10,
              prioritizeWeak: true,
              types: { mc: true, type: true, tf: true, match: true, context: true, listen_type: true }
            };
          }
          if (!__hsDeps.AppState.flashcardState.testConfig.mode) __hsDeps.AppState.flashcardState.testConfig.mode = 'practice';
          return __hsDeps.AppState.flashcardState;
        },
        shuffle(arr) {
          const out = arr.slice();
          for (let i = out.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = out[i]; out[i] = out[j]; out[j] = tmp;
          }
          return out;
        },
        normalizeQuotes(str) {
          return String(str || '')
            .replace(/&#39;|&apos;/gi, "'")
            .replace(/&quot;/gi, '"')
            .replace(/&amp;/gi, '&')
            .replace(/[\u2018\u2019\u2032]/g, "'")
            .replace(/[\u201C\u201D]/g, '"');
        },
        cleanVocabHeadword(phrase) {
          let en = (0,__hsDeps.splitVocabGloss)(phrase).en || String(phrase || '');
          en = this.normalizeQuotes(en).trim();
          // Strip trailing POS tag notes like "(v)", "(n)", "(adj)", "(phr)"
          en = en.replace(/\s*\((?:v|n|adj|adv|prep|conj|pron|det|phr|idiom|n\.|v\.|adj\.|adv\.|sb|sth|someone|something|plural|singular)[^)]*\)\s*$/i, '').trim();
          // Strip trailing ellipses/punctuation
          en = en.replace(/^["'`]+|["'`.,;:!?]+$/g, '').trim();
          return en;
        },
        getFullSentence(item) {
          if (!item || !item.sentenceId) return null;
          if (typeof __hsDeps.findSentenceMeta === 'function') {
            const meta = (0,__hsDeps.findSentenceMeta)(item.sentenceId);
            if (meta && meta.sentence) return meta.sentence;
          }
          const courses = __hsDeps.AppState.data.courses || [];
          for (const c of courses) {
            for (const l of (c.lessons || [])) {
              for (const s of (l.sentences || [])) {
                if (s.id === item.sentenceId) return s;
              }
            }
          }
          return null;
        },
        escapeRegex(str) {
          return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        },
        /* Strict extractor: returns { start, end, matchText, sentence } or null when extraction fails */
        extractWordMatchInSentence(sentence, phrase) {
          const src = this.normalizeQuotes(sentence || '').trim();
          if (!src || src.length < 4) return null;
          const rawEn = this.cleanVocabHeadword(phrase);
          if (!rawEn || rawEn.length < 2) return null;
          // Reject alternatives with "/" or ";" unless single simple token before "/"
          const candidates = [];
          const pushCand = v => {
            const t = String(v || '').trim();
            if (t.length >= 2 && !/[\/;()[\]]/.test(t) && !candidates.includes(t)) candidates.push(t);
          };
          pushCand(rawEn);
          if (/^to\s+/i.test(rawEn)) pushCand(rawEn.replace(/^to\s+/i, ''));
          if (/^(a|an|the)\s+/i.test(rawEn)) pushCand(rawEn.replace(/^(a|an|the)\s+/i, ''));

          const isBoundary = (text, s, e) => {
            const before = s > 0 ? text[s - 1] : ' ';
            const after = e < text.length ? text[e] : ' ';
            const isLetter = ch => /[A-Za-z0-9]/.test(ch);
            return !isLetter(before) && !isLetter(after);
          };

          for (const cand of candidates) {
            // 1. Exact phrase/word match with strict word boundaries
            const exactPattern = cand.split(/\s+/).map(p => this.escapeRegex(p)).join('\\s+');
            const exactRe = new RegExp(exactPattern, 'gi');
            let m;
            while ((m = exactRe.exec(src)) !== null) {
              const s = m.index, e = s + m[0].length;
              if (isBoundary(src, s, e) && m[0].trim().length >= 2 && m[0].length < src.length - 1) {
                return { start: s, end: e, matchText: m[0], sentence: src };
              }
            }
          }

          // 2. Single-word inflection match (stem >= 4 chars): s/es/ed/ing/d/ies/ied/er/est/ly
          for (const cand of candidates) {
            if (/\s/.test(cand) || cand.length < 4) continue;
            const stems = [cand];
            if (cand.endsWith('e') && cand.length >= 5) stems.push(cand.slice(0, -1));
            if (cand.endsWith('y') && cand.length >= 4 && !/[aeiou]y$/i.test(cand)) stems.push(cand.slice(0, -1));
            const last = cand[cand.length - 1];
            if (/[bdgmnprt]/i.test(last) && cand.length >= 4) stems.push(cand + last);
            for (const st of stems) {
              if (st.length < 3) continue;
              const infRe = new RegExp(this.escapeRegex(st) + '(?:s|es|d|ed|ing|ies|ied|er|est|ly)?', 'gi');
              let m;
              while ((m = infRe.exec(src)) !== null) {
                const s = m.index, e = s + m[0].length;
                if (isBoundary(src, s, e) && m[0].length < src.length - 1 && m[0].length <= cand.length + 4) {
                  return { start: s, end: e, matchText: m[0], sentence: src };
                }
              }
            }
          }
          return null;
        },
        makeClozeStrict(sentence, phrase) {
          const hit = this.extractWordMatchInSentence(sentence, phrase);
          if (!hit) return null;
          const before = hit.sentence.slice(0, hit.start);
          const after = hit.sentence.slice(hit.end);
          return {
            before,
            after,
            answer: hit.matchText,
            cloze: before + '______' + after,
            sentence: hit.sentence
          };
        },
        makeCloze(sentence, phrase) {
          const strict = this.makeClozeStrict(sentence, phrase);
          return strict ? strict.cloze : '';
        },
        tokenizeSentenceWithSpans(sentence) {
          const src = this.normalizeQuotes(sentence || '').trim();
          const tokens = [];
          const re = /[A-Za-z]+(?:'[A-Za-z]+)?(?:-[A-Za-z]+)*/g;
          let m;
          while ((m = re.exec(src)) !== null) {
            tokens.push({ text: m[0], start: m.index, end: m.index + m[0].length, index: tokens.length });
          }
          return { src, tokens };
        },
        /* Mini-Dictation: ALWAYS uses a full sentence (>= 4 words), randomly blanking 1–2 separate word positions */
        buildListenDictationItem(item) {
          const fullSent = this.getFullSentence(item);
          const sentRaw = this.normalizeQuotes((fullSent && fullSent.english) || (item && item.english) || '').trim();
          const { src, tokens } = this.tokenizeSentenceWithSpans(sentRaw);

          // Strictly require a real full sentence - never dictate a lone vocab word or fragment!
          if (!src || tokens.length < 4) return null;

          // Pick 1 random word on short sentences (4–5 words), or 1–2 separated random words on 6+ word sentences
          const targetBlanks = tokens.length >= 6 ? (Math.random() < 0.72 ? 2 : 1) : 1;
          const chosenRanges = [];

          const overlapsOrAdjacent = tokIdx => chosenRanges.some(r => Math.abs(r.tokIdx - tokIdx) < 2);

          // Shuffle candidates across the whole sentence (prefer content words, fallback to any non-apostrophe word >= 2 chars)
          const contentCands = this.shuffle(
            tokens.filter(t => t.text.length >= 3 && !t.text.includes("'") && !this.STOPWORDS.has(t.text.toLowerCase()))
          );
          const fallbackCands = this.shuffle(
            tokens.filter(t => t.text.length >= 2 && !t.text.includes("'"))
          );
          const seenIdx = new Set();
          const poolCands = [];
          contentCands.concat(fallbackCands).forEach(t => {
            if (!seenIdx.has(t.index)) { seenIdx.add(t.index); poolCands.push(t); }
          });

          for (const tok of poolCands) {
            if (chosenRanges.length >= targetBlanks) break;
            if (overlapsOrAdjacent(tok.index)) continue;
            chosenRanges.push({
              start: tok.start,
              end: tok.end,
              answer: tok.text,
              tokIdx: tok.index
            });
          }

          if (!chosenRanges.length) return null;
          chosenRanges.sort((a, b) => a.start - b.start);

          const parts = [];
          const blanks = [];
          let cursor = 0;
          chosenRanges.forEach((r, bi) => {
            if (r.start > cursor) parts.push({ type: 'text', text: src.slice(cursor, r.start) });
            parts.push({ type: 'blank', index: bi, answer: r.answer });
            blanks.push({ index: bi, answer: r.answer });
            cursor = r.end;
          });
          if (cursor < src.length) parts.push({ type: 'text', text: src.slice(cursor) });

          return {
            audioText: src,
            sentence: src,
            isPhraseOnly: false,
            parts,
            blanks
          };
        },
        buildGrammarRoleQuestion(item) {
          const full = this.getFullSentence(item);
          if (!full || typeof __hsDeps.GrammarAnalysis === 'undefined') return null;
          const analysis = __hsDeps.GrammarAnalysis.analyze(full);
          const valid = (analysis && analysis.segments || []).filter(s => s.role && s.role !== 'UNMARKED' && s.role !== 'OTHER' && __hsDeps.GrammarAnalysis.roles[s.role] && s.text && s.text.trim().length >= 1);
          if (valid.length < 3) return null;
          const target = valid[Math.floor(Math.random() * valid.length)];
          const targetRole = target.role;
          const targetLabel = __hsDeps.GrammarAnalysis.roles[targetRole][0] + ' (' + targetRole + ')';
          const otherRoleKeys = this.shuffle(
            Object.keys(__hsDeps.GrammarAnalysis.roles).filter(r => r !== 'UNMARKED' && r !== 'OTHER' && r !== targetRole)
          );
          const usedLabels = new Set([__hsDeps.GrammarAnalysis.roles[targetRole][0]]);
          const options = [{ label: targetLabel, correct: true, role: targetRole }];
          for (const rk of otherRoleKeys) {
            if (options.length >= 4) break;
            const lblName = __hsDeps.GrammarAnalysis.roles[rk][0];
            if (usedLabels.has(lblName)) continue;
            usedLabels.add(lblName);
            options.push({ label: lblName + ' (' + rk + ')', correct: false, role: rk });
          }
          if (options.length < 4) return null;
          return {
            type: 'grammar_role',
            skill: 'grammar',
            item,
            fullSentence: full,
            targetText: target.text,
            targetRole,
            targetLabel,
            prompt: full.english,
            options: this.shuffle(options),
            note: full.grammarNote || ''
          };
        },
        getRecord(key) {
          return (__hsDeps.AppState.vocabSRS && __hsDeps.AppState.vocabSRS[key]) || null;
        },
        isMastered(key) {
          if (__hsDeps.AppState.vocabMastery && __hsDeps.AppState.vocabMastery[key]) return true;
          const rec = this.getRecord(key);
          if (rec && rec.phase === 'mastered') return true;
          if (__hsDeps.AppState.vocabulary && __hsDeps.AppState.vocabulary[key] && __hsDeps.AppState.vocabulary[key].mastered) return true;
          return false;
        },
        formatInterval(days) {
          if (days <= 0) return '10 phút';
          if (days === 1) return '1 ngày';
          if (days < 7) return days + ' ngày';
          if (days < 30) return Math.round(days / 7) + ' tuần';
          return Math.max(1, Math.round(days / 30)) + ' tháng';
        },
        computeNextSRS(prev, q) {
          const now = Date.now();
          const cur = prev || { reps: 0, intervalDays: 0, ease: 2.5, lapses: 0, phase: 'new' };
          let reps = Number(cur.reps || 0);
          let intervalDays = Number(cur.intervalDays || 0);
          let ease = Number(cur.ease || 2.5);
          let lapses = Number(cur.lapses || 0);
          let dueAt = now;
          let phase = 'learning';

          if (q === 1) {
            reps = 0; lapses += 1; intervalDays = 0;
            ease = Math.max(1.3, +(ease - 0.2).toFixed(2));
            dueAt = now + 10 * 60 * 1000; phase = 'learning';
          } else if (q === 2) {
            intervalDays = reps === 0 ? 1 : Math.max(1, Math.round(intervalDays * 1.2));
            ease = Math.max(1.3, +(ease - 0.15).toFixed(2));
            dueAt = now + intervalDays * this.DAY_MS; phase = 'learning';
          } else if (q === 3) {
            reps += 1;
            intervalDays = reps === 1 ? 1 : reps === 2 ? 3 : Math.max(2, Math.round(intervalDays * ease));
            dueAt = now + intervalDays * this.DAY_MS;
            phase = intervalDays >= 14 ? 'mastered' : 'review';
          } else {
            reps += 1;
            intervalDays = reps === 1 ? 4 : Math.max(4, Math.round(intervalDays * ease * 1.3));
            ease = Math.min(3.0, +(ease + 0.15).toFixed(2));
            dueAt = now + intervalDays * this.DAY_MS;
            phase = intervalDays >= 10 ? 'mastered' : 'review';
          }
          return { reps, intervalDays, ease, lapses, phase, dueAt, lastReviewedAt: now };
        },
        gradeSRS(item, q) {
          if (!item || !item.id) return;
          if (!__hsDeps.AppState.vocabSRS) __hsDeps.AppState.vocabSRS = {};
          const next = this.computeNextSRS(__hsDeps.AppState.vocabSRS[item.id], q);
          next.phrase = item.phrase;
          next.english = item.english;
          next.vietnamese = item.vietnamese || '';
          next.courseId = item.courseId || '';
          next.courseName = item.courseName || '';
          next.lessonName = item.lessonName || '';
          __hsDeps.AppState.vocabSRS[item.id] = next;
          if (q >= 3 && next.intervalDays >= 3) __hsDeps.AppState.vocabMastery[item.id] = true;
          else if (q === 1) delete __hsDeps.AppState.vocabMastery[item.id];
          __hsDeps.StorageService.saveVocabSRS();
          __hsDeps.StorageService.saveVocabMastery();
          __hsDeps.UIEngine.updateSidebarBadges();
        },
        touchFromFlashcard(item, known) {
          if (!item || !item.id) return;
          if (!__hsDeps.AppState.vocabSRS) __hsDeps.AppState.vocabSRS = {};
          if (known) {
            __hsDeps.AppState.vocabMastery[item.id] = true;
            if (!__hsDeps.AppState.vocabSRS[item.id] || __hsDeps.AppState.vocabSRS[item.id].reps === 0) this.gradeSRS(item, 3);
            else __hsDeps.StorageService.saveVocabMastery();
          } else {
            delete __hsDeps.AppState.vocabMastery[item.id];
            this.gradeSRS(item, 1);
          }
          if (__hsDeps.AppState.vocabulary && __hsDeps.AppState.vocabulary[item.id]) {
            __hsDeps.AppState.vocabulary[item.id].mastered = !!known;
            __hsDeps.StorageService.saveVocabulary();
          }
          __hsDeps.UIEngine.updateSidebarBadges();
        },
        getLessonVocab(course, lesson) {
          const list = [];
          const seen = new Set();
          (lesson.sentences || []).forEach(s => {
            (s.vocab || []).forEach(phrase => {
              const key = __hsDeps.VocabularyEngine.makeKey(s.id, phrase);
              if (seen.has(key)) return;
              seen.add(key);
              list.push({
                id: key, phrase, sentenceId: s.id,
                english: s.english, vietnamese: s.vietnamese || '',
                courseId: course.id, courseName: course.name,
                lessonId: lesson.id, lessonName: lesson.name
              });
            });
          });
          return list;
        },
        getCatalog() {
          const groups = [];
          (__hsDeps.AppState.data.courses || []).forEach(course => {
            const lessons = [];
            (course.lessons || []).forEach(lesson => {
              const items = this.getLessonVocab(course, lesson);
              if (!items.length) return;
              const mastered = items.filter(it => this.isMastered(it.id)).length;
              const due = items.filter(it => {
                const r = this.getRecord(it.id);
                return r && r.dueAt <= Date.now();
              }).length;
              lessons.push({
                courseId: course.id, courseName: course.name,
                lessonId: lesson.id, lessonName: lesson.name,
                items, total: items.length, mastered, due,
                done: mastered >= items.length
              });
            });
            if (lessons.length) {
              groups.push({
                courseId: course.id, courseName: course.name, lessons,
                totalWords: lessons.reduce((n, l) => n + l.total, 0),
                doneLessons: lessons.filter(l => l.done).length,
                totalDue: lessons.reduce((n, l) => n + l.due, 0)
              });
            }
          });
          return groups;
        },
        getAllAvailableItemsMap() {
          const map = new Map();
          __hsDeps.VocabularyEngine.getAllItems().forEach(it => map.set(it.id, it));
          __hsDeps.VocabularyEngine.getAllSheetVocab().forEach(it => { if (!map.has(it.id)) map.set(it.id, it); });
          return map;
        },
        getDueItems() {
          const now = Date.now();
          const map = this.getAllAvailableItemsMap();
          const due = [];
          Object.entries(__hsDeps.AppState.vocabSRS || {}).forEach(([key, rec]) => {
            if (!rec || !rec.dueAt || rec.dueAt > now) return;
            const item = map.get(key) || (rec.phrase ? {
              id: key, phrase: rec.phrase, english: rec.english || '', vietnamese: rec.vietnamese || '',
              courseId: rec.courseId || '', courseName: rec.courseName || 'Ôn tập', lessonName: rec.lessonName || ''
            } : null);
            if (item) due.push({ item, dueAt: rec.dueAt });
          });
          due.sort((a, b) => a.dueAt - b.dueAt);
          return due.map(d => d.item);
        },
        getDueCount() { return this.getDueItems().length; },
        getSRSStats() {
          const now = Date.now();
          const recs = Object.values(__hsDeps.AppState.vocabSRS || {}).filter(Boolean);
          let due = 0, learning = 0, review = 0, mastered = 0;
          recs.forEach(r => {
            if (r.dueAt && r.dueAt <= now) due++;
            if (r.phase === 'mastered') mastered++;
            else if (r.phase === 'review') review++;
            else learning++;
          });
          return { total: __hsDeps.VocabularyEngine.getAllSheetVocab().length, seen: recs.length, due, learning, review, mastered };
        },
        maybeNotifyDue() {
          if (__hsDeps.AppState.srsNotified) return;
          const due = this.getDueCount();
          if (due > 0) {
            __hsDeps.AppState.srsNotified = true;
            (0,__hsDeps.showToast)('Henglish Recall · Nhắc ôn tập', 'Bạn có ' + due + ' từ vựng đến hạn ôn tập hôm nay. Mở mục Flashcards hoặc banner trên Tổng quan để ôn ngay!', 'info');
          }
        },
        getDistractorPool(deckItems) {
          const seen = new Set();
          const pool = [];
          (deckItems || []).concat(__hsDeps.VocabularyEngine.getAllSheetVocab()).forEach(x => {
            if (x && x.id && !seen.has(x.id)) { seen.add(x.id); pool.push(x); }
          });
          return pool;
        },
        /* ---------- QUESTION BUILDERS (Shared by Test & Recall) ---------- */
        buildMCQuestion(item, pool, forceAskEn) {
          const gloss = (0,__hsDeps.splitVocabGloss)(item.phrase);
          const en = gloss.en || item.phrase;
          const vi = gloss.vi || item.vietnamese || item.english;
          const askEn = typeof forceAskEn === 'boolean' ? forceAskEn : Math.random() < 0.55;
          const correctLabel = askEn ? vi : en;
          if (!correctLabel) return null;
          const used = new Set([String(correctLabel).trim().toLowerCase()]);
          const options = [{ label: correctLabel, correct: true }];
          for (const c of this.shuffle(pool.filter(x => x.id !== item.id))) {
            if (options.length >= 4) break;
            const cg = (0,__hsDeps.splitVocabGloss)(c.phrase);
            const lbl = askEn ? (cg.vi || c.vietnamese || c.english) : (cg.en || c.phrase);
            const k = String(lbl || '').trim().toLowerCase();
            if (!k || used.has(k)) continue;
            used.add(k);
            options.push({ label: lbl, correct: false });
          }
          if (options.length < 2) return null;
          return {
            type: 'mc', skill: 'vocab', item, askEn,
            prompt: askEn ? en : vi,
            answerText: correctLabel,
            options: this.shuffle(options)
          };
        },
        buildTFQuestion(item, pool) {
          const gloss = (0,__hsDeps.splitVocabGloss)(item.phrase);
          const en = gloss.en || item.phrase;
          const trueVi = gloss.vi || item.vietnamese || '';
          if (!en || !trueVi) return null;
          let isTrue = Math.random() < 0.5;
          let shownVi = trueVi;
          if (!isTrue) {
            const others = this.shuffle(pool.filter(x => {
              if (x.id === item.id) return false;
              const v = ((0,__hsDeps.splitVocabGloss)(x.phrase).vi || x.vietnamese || '').trim();
              return v && v.toLowerCase() !== trueVi.toLowerCase();
            }));
            if (others.length) {
              shownVi = (0,__hsDeps.splitVocabGloss)(others[0].phrase).vi || others[0].vietnamese || trueVi;
            } else {
              isTrue = true;
            }
          }
          return {
            type: 'tf', skill: 'vocab', item,
            en, trueVi, shownVi, isTrue,
            answerText: (isTrue ? 'Đúng' : 'Sai · Đáp án đúng: ' + trueVi)
          };
        },
        buildTypeQuestion(item) {
          const g = (0,__hsDeps.splitVocabGloss)(item.phrase);
          const en = this.cleanVocabHeadword(item.phrase) || g.en || item.phrase;
          const vi = g.vi || item.vietnamese || '';
          if (!en || !vi) return null;
          const cloze = item.english ? this.makeClozeStrict(item.english, item.phrase) : null;
          const hint = en.slice(0, Math.min(2, Math.max(1, Math.floor(en.length / 3)))) + '… (' + en.length + ' ký tự)';
          return {
            type: 'type', skill: 'vocab', item,
            en, vi, cloze, hint,
            answerText: en
          };
        },
        buildContextQuestion(item, pool) {
          if (!item.english) return null;
          const cloze = this.makeClozeStrict(item.english, item.phrase);
          if (!cloze) return null; // Strictly skip items whose word cannot be extracted from sentence!
          const correctWord = cloze.answer;
          const used = new Set([correctWord.trim().toLowerCase()]);
          const options = [{ label: correctWord, correct: true }];
          for (const c of this.shuffle(pool.filter(x => x.id !== item.id))) {
            if (options.length >= 4) break;
            const cWord = this.cleanVocabHeadword(c.phrase) || (0,__hsDeps.splitVocabGloss)(c.phrase).en || '';
            const k = cWord.trim().toLowerCase();
            if (!k || k.length < 2 || used.has(k)) continue;
            used.add(k);
            options.push({ label: cWord, correct: false });
          }
          if (options.length < 2) return null;
          return {
            type: 'context', skill: 'grammar', item,
            cloze,
            answerText: correctWord,
            options: this.shuffle(options)
          };
        },
        buildListenTypeQuestion(item) {
          const dict = this.buildListenDictationItem(item);
          if (!dict) return null;
          return {
            type: 'listen_type', skill: 'listening', item,
            dict,
            answerText: dict.blanks.map(b => b.answer).join(' · ')
          };
        },
        buildMatchQuestion(itemsSlice) {
          if (!itemsSlice || itemsSlice.length < 2) return null;
          const left = itemsSlice.map((it, i) => ({
            id: it.id, label: (0,__hsDeps.splitVocabGloss)(it.phrase).en || it.phrase, item: it, origIdx: i
          }));
          const right = this.shuffle(itemsSlice.map((it, i) => ({
            id: it.id, label: (0,__hsDeps.splitVocabGloss)(it.phrase).vi || it.vietnamese || it.english, origIdx: i
          })));
          return {
            type: 'match', skill: 'vocab',
            item: itemsSlice[0],
            items: itemsSlice,
            left, right,
            selectedLeft: null, selectedRight: null,
            matched: {}, wrongLeft: null, wrongRight: null,
            hadMistake: false, mistakeIds: {}, completed: false
          };
        },
        /* ---------- DECK / NAVIGATION ---------- */
        openDeck(deckKey, title, subtitle, items) {
          if (!items || !items.length) {
            (0,__hsDeps.showToast)('Chưa có từ vựng', 'Bài học này chưa có danh sách từ vựng trọng tâm.', 'warning');
            return;
          }
          this.stopPreviewSeq();
          this._lastAutoSpeakKey = '';
          this._lastAutoFocusKey = '';
          const st = this.state();
          st.deckKey = deckKey; st.deckTitle = title; st.deckSubtitle = subtitle;
          st.items = items.slice(); st.index = 0; st.flipped = false;
          st.knownIds = {}; st.weakIds = {}; st.completedSteps = {};
          st.match = null; st.quiz = null; st.test = null;
          if (st.mode === 'recall') { this.startRecallSession(items, title); this.syncEnhancements(); }
          else { st.screen = 'overview'; __hsDeps.UIEngine.render(); }
        },
        openLesson(courseId, lessonId) {
          const course = (__hsDeps.AppState.data.courses || []).find(c => c.id === courseId);
          const lesson = course && (course.lessons || []).find(l => l.id === lessonId);
          if (!course || !lesson) return;
          this.openDeck('lesson:' + course.id + ':' + lesson.id, lesson.name, course.name, this.getLessonVocab(course, lesson));
        },
        openSavedDeck() {
          this.openDeck('saved', 'Sổ tay từ vựng của tôi', 'Các từ bạn đã lưu trong quá trình học', __hsDeps.VocabularyEngine.getAllItems());
        },
        openDueRecall() {
          const due = this.getDueItems();
          if (!due.length) {
            const st = this.state();
            st.mode = 'recall'; st.screen = 'catalog';
            __hsDeps.Router.navigate('flashcards');
            (0,__hsDeps.showToast)('Tuyệt vời!', 'Bạn không có từ nào quá hạn ôn tập lúc này.');
            return;
          }
          const st = this.state();
          st.mode = 'recall';
          this.startRecallSession(due, 'Ôn từ đến hạn hôm nay');
          __hsDeps.Router.navigate('flashcards');
          this.syncEnhancements();
        },
        getRecallAllowedFormats() {
          const prefs = this.state().recallPrefs || this.loadRecallPrefs();
          if (prefs.mode === 'vocab') return ['type', 'mc', 'tf'].filter(k => prefs.formats[k] !== false);
          if (prefs.mode === 'grammar') return ['grammar_role', 'context'].filter(k => prefs.formats[k] !== false);
          if (prefs.mode === 'listening') return ['listen_type'];
          return ['type', 'mc', 'tf', 'context', 'grammar_role', 'listen_type'].filter(k => prefs.formats[k] !== false);
        },
        buildRecallChallenge(item, pool, stepIdx, excludeType) {
          const prefs = this.state().recallPrefs || this.loadRecallPrefs();
          let allowed = this.getRecallAllowedFormats();
          if (!allowed.length) {
            allowed = prefs.mode === 'grammar' ? ['grammar_role', 'context']
                    : prefs.mode === 'listening' ? ['listen_type']
                    : prefs.mode === 'vocab' ? ['type', 'mc', 'tf']
                    : ['type', 'mc', 'tf', 'context', 'grammar_role', 'listen_type'];
          }
          // Try preferred rotation starting from stepIdx, skipping excludeType if changing format
          const ordered = [];
          for (let i = 0; i < allowed.length; i++) {
            const k = allowed[(stepIdx + i) % allowed.length];
            if (k !== excludeType) ordered.push(k);
          }
          if (excludeType && allowed.includes(excludeType)) ordered.push(excludeType);
          // Fallback formats if primary mode (e.g. grammar) cannot extract for this specific card
          ['context', 'listen_type', 'mc', 'tf', 'type'].forEach(k => { if (!ordered.includes(k)) ordered.push(k); });

          for (const type of ordered) {
            let ch = null;
            if (type === 'mc') ch = this.buildMCQuestion(item, pool);
            else if (type === 'tf') ch = this.buildTFQuestion(item, pool);
            else if (type === 'type') ch = this.buildTypeQuestion(item);
            else if (type === 'context') ch = this.buildContextQuestion(item, pool);
            else if (type === 'grammar_role') ch = this.buildGrammarRoleQuestion(item);
            else if (type === 'listen_type') ch = this.buildListenTypeQuestion(item);
            if (ch) return ch;
          }
          // Ultimate fallback
          return this.buildTypeQuestion(item) || this.buildMCQuestion(item, pool, true);
        },
        getUpcomingForecast(days = 7) {
          const totalDays = Math.max(1, Number(days) || 7);
          const now = new Date();
          const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
          const dayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
          const buckets = [];
          for (let i = 0; i < totalDays; i++) {
            const d = new Date(startToday + i * this.DAY_MS);
            const dd = String(d.getDate()).padStart(2, '0');
            const mm = String(d.getMonth() + 1).padStart(2, '0');
            buckets.push({
              dayStart: d.getTime(),
              dayEnd: d.getTime() + this.DAY_MS,
              label: i === 0 ? 'Hôm nay' : i === 1 ? 'Mai' : dayNames[d.getDay()],
              sub: dd + '/' + mm,
              count: 0,
              isToday: i === 0
            });
          }
          const map = this.getAllAvailableItemsMap();
          Object.entries(__hsDeps.AppState.vocabSRS || {}).forEach(([key, rec]) => {
            if (!rec || !rec.dueAt) return;
            if (!map.has(key) && !rec.phrase) return;
            if (rec.dueAt < buckets[0].dayEnd) {
              buckets[0].count++;
              return;
            }
            const idx = Math.floor((rec.dueAt - startToday) / this.DAY_MS);
            if (idx >= 1 && idx < buckets.length) buckets[idx].count++;
          });
          return buckets;
        },
        saveRecallSession() {
          const st = this.state();
          const rc = st.recall;
          if (!rc || !Array.isArray(rc.queue) || !rc.queue.length || rc.index >= rc.queue.length) {
            this.clearRecallSession();
            return;
          }
          try {
            localStorage.setItem(this.RECALL_SESSION_KEY, JSON.stringify({
              title: rc.title || 'Henglish Recall',
              queueIds: rc.queue.map(x => x && x.id).filter(Boolean),
              index: Math.max(0, Number(rc.index) || 0),
              reviewed: Math.max(0, Number(rc.reviewed) || 0),
              forgot: Math.max(0, Number(rc.forgot) || 0),
              bySkill: rc.bySkill || { vocab: { ok: 0, total: 0 }, grammar: { ok: 0, total: 0 }, listening: { ok: 0, total: 0 } },
              savedAt: Date.now()
            }));
          } catch (e) {}
        },
        loadRecallSession() {
          try {
            const raw = localStorage.getItem(this.RECALL_SESSION_KEY);
            if (!raw) return null;
            const p = JSON.parse(raw);
            if (!p || !Array.isArray(p.queueIds) || !p.queueIds.length) return null;
            const map = this.getAllAvailableItemsMap();
            const resolvedItems = p.queueIds.map(id => {
              const found = map.get(id);
              if (found) return found;
              const rec = __hsDeps.AppState.vocabSRS && __hsDeps.AppState.vocabSRS[id];
              return rec && rec.phrase ? {
                id, phrase: rec.phrase, english: rec.english || '', vietnamese: rec.vietnamese || '',
                courseId: rec.courseId || '', courseName: rec.courseName || 'Ôn tập', lessonName: rec.lessonName || ''
              } : null;
            });
            const oldIndex = Math.max(0,Number(p.index)||0);
            const idx=resolvedItems.slice(0,oldIndex).filter(Boolean).length;
            const queue=resolvedItems.filter(Boolean);
            if (!queue.length || idx >= queue.length) return null;
            return {
              title: p.title || 'Henglish Recall',
              queue,
              index: idx,
              reviewed: Math.max(0, Number(p.reviewed) || 0),
              forgot: Math.max(0, Number(p.forgot) || 0),
              bySkill: p.bySkill || { vocab: { ok: 0, total: 0 }, grammar: { ok: 0, total: 0 }, listening: { ok: 0, total: 0 } },
              savedAt: Number(p.savedAt) || 0
            };
          } catch (e) {
            return null;
          }
        },
        clearRecallSession() {
          try { localStorage.removeItem(this.RECALL_SESSION_KEY); } catch (e) {}
        },
        resumeRecallSession() {
          const saved = this.loadRecallSession();
          if (!saved) {
            this.clearRecallSession();
            (0,__hsDeps.showToast)('Không còn phiên cũ', 'Phiên ôn trước đã hoàn thành hoặc dữ liệu từ vựng thay đổi.', 'info');
            __hsDeps.UIEngine.render();
            return;
          }
          const st = this.state();
          const pool = this.getDistractorPool(saved.queue);
          const curItem = saved.queue[saved.index];
          this.stopPreviewSeq();
          this._lastAutoSpeakKey = '';
          this._lastAutoFocusKey = '';
          st.mode = 'recall';
          st.recall = {
            title: saved.title,
            queue: saved.queue,
            pool,
            index: saved.index,
            challenge: curItem ? this.buildRecallChallenge(curItem, pool, saved.index) : null,
            revealed: false,
            typed: '',
            dictValues: {},
            dictResults: null,
            picked: null,
            hintShown: false,
            checked: null,
            reviewed: saved.reviewed,
            forgot: saved.forgot,
            bySkill: saved.bySkill
          };
          st.screen = 'recall-session';
          __hsDeps.UIEngine.render();
          this.syncEnhancements();
        },
        startRecallSession(items, title) {
          const st = this.state();
          const now = Date.now();
          const sorted = items.slice().sort((a, b) => {
            const ra = this.getRecord(a.id), rb = this.getRecord(b.id);
            const da = ra && ra.dueAt <= now ? 0 : ra ? 2 : 1;
            const db = rb && rb.dueAt <= now ? 0 : rb ? 2 : 1;
            return da - db;
          });
          const pool = this.getDistractorPool(sorted);
          const firstChallenge = sorted.length ? this.buildRecallChallenge(sorted[0], pool, 0) : null;
          this.stopPreviewSeq();
          this._lastAutoSpeakKey = '';
          this._lastAutoFocusKey = '';
          st.recall = {
            title: title || 'Henglish Recall',
            queue: sorted,
            pool,
            index: 0,
            challenge: firstChallenge,
            revealed: false,
            typed: '',
            dictValues: {},
            dictResults: null,
            picked: null,
            hintShown: false,
            checked: null,
            reviewed: 0,
            forgot: 0,
            bySkill: { vocab: { ok: 0, total: 0 }, grammar: { ok: 0, total: 0 }, listening: { ok: 0, total: 0 } }
          };
          this.saveRecallSession();
          st.screen = 'recall-session';
          __hsDeps.UIEngine.render();
        },
        resetRecallCard(rc, customChallenge) {
          const it = rc.queue[rc.index];
          rc.challenge = customChallenge || (it ? this.buildRecallChallenge(it, rc.pool, rc.index) : null);
          rc.revealed = false;
          rc.typed = '';
          rc.dictValues = {};
          rc.dictResults = null;
          rc.picked = null;
          rc.hintShown = false;
          rc.checked = null;
          rc.selectedGrade=null;
        },
        /* ---------- STEP 3 MATCH ---------- */
        initMatch(roundIdx) {
          const st = this.state();
          const chunkSize = 8;
          const totalRounds = Math.max(1, Math.ceil(st.items.length / chunkSize));
          const r = Math.max(0, Math.min(totalRounds - 1, roundIdx || 0));
          const slice = st.items.slice(r * chunkSize, (r + 1) * chunkSize);
          st.match = {
            round: r, totalRounds,
            left: slice.map((it, i) => ({ id: it.id, label: (0,__hsDeps.splitVocabGloss)(it.phrase).en || it.phrase, origIdx: i })),
            right: this.shuffle(slice.map((it, i) => ({ id: it.id, label: (0,__hsDeps.splitVocabGloss)(it.phrase).vi || it.vietnamese || it.english, origIdx: i }))),
            selectedLeft: null, selectedRight: null,
            matched: {}, wrongLeft: null, wrongRight: null, mistakes: 0
          };
        },
        /* ---------- STEP 4 QUIZ ---------- */
        initQuiz(poolItems) {
          const st = this.state();
          const targetItems = this.shuffle(poolItems || st.items);
          const pool = this.getDistractorPool(st.items);
          const questions = targetItems.map((it, idx) => this.buildMCQuestion(it, pool, idx % 2 === 0)).filter(Boolean);
          st.quiz = { questions, index: 0, picked: null, correctCount: 0, wrongIds: {} };
        },
        /* ---------- STEP 5 TEST (KIỂM TRA) ---------- */
        getTestEligibility() {
          const st = this.state();
          const pool = this.getDistractorPool(st.items);
          return {
            mc: st.items.filter(it => !!this.buildMCQuestion(it, pool)).length,
            type: st.items.filter(it => !!this.buildTypeQuestion(it)).length,
            tf: st.items.filter(it => !!this.buildTFQuestion(it, pool)).length,
            match: st.items.length >= 2 ? Math.max(1, Math.floor(st.items.length / 4)) : 0,
            context: st.items.filter(it => !!this.makeClozeStrict(it.english, it.phrase)).length,
            listen_type: st.items.filter(it => !!this.buildListenDictationItem(it)).length
          };
        },
        startTest() {
          const st = this.state();
          const cfg = st.testConfig;
          const pool = this.getDistractorPool(st.items);
          const elig = this.getTestEligibility();
          const activeTypes = this.TEST_TYPES.map(t => t.key).filter(k => cfg.types[k] && elig[k] > 0);
          if (!activeTypes.length) {
            (0,__hsDeps.showToast)('Chọn ít nhất 1 dạng câu hỏi', 'Vui lòng bật tối thiểu một dạng có từ khả dụng.', 'warning');
            return;
          }
          const weakSet = new Set(Object.keys(st.weakIds || {}));
          if (st.quiz && st.quiz.wrongIds) Object.keys(st.quiz.wrongIds).forEach(k => weakSet.add(k));
          let orderedItems = this.shuffle(st.items);
          if (cfg.prioritizeWeak && weakSet.size) {
            const weak = orderedItems.filter(it => weakSet.has(it.id));
            const rest = orderedItems.filter(it => !weakSet.has(it.id));
            orderedItems = weak.concat(rest);
          }

          const desired = cfg.count === 'all' ? Math.max(orderedItems.length, 1) : Number(cfg.count || 10);
          const questions = [];
          let matchUsed = false;

          // Build a balanced mix across all activeTypes
          const nonMatchTypes = activeTypes.filter(k => k !== 'match');
          if (activeTypes.includes('match') && orderedItems.length >= 2) {
            const slice = this.shuffle(orderedItems).slice(0, Math.min(4, orderedItems.length));
            const mq = this.buildMatchQuestion(slice);
            if (mq) { questions.push(mq); matchUsed = true; }
          }

          // Candidate passes over items so users can pick 15 or 20 questions even on smaller decks (without repeating same type on same item or same listening sentence when possible)
          const usedCombos = new Set();
          const usedListenSents = new Set();
          const distinctListenCount = new Set(
            orderedItems.map(it => {
              const d = this.buildListenDictationItem(it);
              return d && d.sentence ? d.sentence.toLowerCase() : '';
            }).filter(Boolean)
          ).size;
          const maxAttempts = desired * 5;
          let ptr = 0;
          let typePtr = 0;
          let attempts = 0;
          while (questions.length < desired && nonMatchTypes.length && attempts < maxAttempts) {
            attempts++;
            const it = orderedItems[ptr % orderedItems.length];
            ptr++;
            // Pick a type that hasn't been paired with this item yet
            let built = null;
            for (let tOff = 0; tOff < nonMatchTypes.length; tOff++) {
              const tKey = nonMatchTypes[(typePtr + tOff) % nonMatchTypes.length];
              const combo = it.id + '|' + tKey;
              if (usedCombos.has(combo)) continue;
              let cand = null;
              if (tKey === 'mc') cand = this.buildMCQuestion(it, pool);
              else if (tKey === 'type') cand = this.buildTypeQuestion(it);
              else if (tKey === 'tf') cand = this.buildTFQuestion(it, pool);
              else if (tKey === 'context') cand = this.buildContextQuestion(it, pool);
              else if (tKey === 'listen_type') {
                cand = this.buildListenTypeQuestion(it);
                if (cand && cand.dict) {
                  const sKey = cand.dict.sentence.toLowerCase();
                  if (usedListenSents.has(sKey) && usedListenSents.size < distinctListenCount) cand = null;
                  else usedListenSents.add(sKey);
                }
              }
              if (cand) {
                usedCombos.add(combo);
                built = cand;
                typePtr = (typePtr + tOff + 1) % nonMatchTypes.length;
                break;
              }
            }
            if (built) questions.push(built);
            if (ptr >= orderedItems.length && attempts >= orderedItems.length * nonMatchTypes.length) break;
          }

          // If user chose ONLY match, add extra match rounds
          if (!nonMatchTypes.length && matchUsed && orderedItems.length >= 4) {
            const chunks = Math.min(desired, Math.ceil(orderedItems.length / 4));
            const sh = this.shuffle(orderedItems);
            questions.length = 0;
            for (let i = 0; i < chunks; i++) {
              const sl = sh.slice(i * 4, (i + 1) * 4);
              if (sl.length >= 2) {
                const mq = this.buildMatchQuestion(sl);
                if (mq) questions.push(mq);
              }
            }
          }

          if (!questions.length) {
            (0,__hsDeps.showToast)('Chưa tạo được câu hỏi', 'Các dạng đã chọn chưa đủ dữ liệu từ bài học này.', 'warning');
            return;
          }

          const isExam = cfg.mode === 'exam';
          this._lastAutoSpeakKey = '';
          this._lastAutoFocusKey = '';
          st.test = {
            phase: isExam ? 'exam' : 'run',
            mode: isExam ? 'exam' : 'practice',
            questions: this.shuffle(questions),
            index: 0,
            answered: false,
            isCorrect: null,
            picked: null,
            typed: '',
            hintShown: false,
            dictValues: {},
            dictResults: null,
            examAnswers: {},
            examStartedAt: isExam ? Date.now() : 0,
            examElapsedSec: 0,
            review: [],
            correctCount: 0,
            wrongIds: {},
            byType: {}
          };
          __hsDeps.UIEngine.render();
          this.syncEnhancements();
          window.scrollTo({ top: 0, behavior: 'auto' });
        },
        recordTestOutcome(q, isOk) {
          const st = this.state();
          const t = st.test;
          if (!t || !q) return;
          if (!t.byType[q.type]) t.byType[q.type] = { ok: 0, total: 0 };
          t.byType[q.type].total++;
          if (isOk) {
            t.byType[q.type].ok++;
            t.correctCount++;
          } else {
            if (q.item && q.item.id) { t.wrongIds[q.item.id] = true; st.weakIds[q.item.id] = true; }
          }
          if (q.type === 'match' && q.mistakeIds) {
            Object.keys(q.mistakeIds).forEach(id => { t.wrongIds[id] = true; st.weakIds[id] = true; });
          } else if (q.item) {
            this.touchFromFlashcard(q.item, isOk);
          }
          t.answered = true;
          t.isCorrect = isOk;
        },
        goStep(stepKey) {
          const st = this.state();
          if (stepKey !== 'preview') this.stopPreviewSeq();
          if (!st.items.length) { st.screen = 'catalog'; __hsDeps.UIEngine.render(); return; }
          if (stepKey === 'overview') st.screen = 'overview';
          else if (stepKey === 'preview') st.screen = 'preview';
          else if (stepKey === 'flip') { st.screen = 'flip'; st.flipped = false; this._lastAutoSpeakKey = ''; }
          else if (stepKey === 'match') { if (!st.match) this.initMatch(0); st.screen = 'match'; }
          else if (stepKey === 'quiz') { if (!st.quiz) this.initQuiz(); st.screen = 'quiz'; }
          else if (stepKey === 'summary') {
            if (!st.test) st.test = { phase: 'setup' };
            st.screen = 'summary';
          }
          __hsDeps.UIEngine.render();
          this.syncEnhancements();
        },
        formatStopwatch(sec) {
          const s = Math.max(0, Math.floor(Number(sec) || 0));
          const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
          const pad = n => String(n).padStart(2, '0');
          return h > 0 ? (h + ':' + pad(m) + ':' + pad(r)) : (pad(m) + ':' + pad(r));
        },
        tickExamTimer() {
          const st = this.state();
          const t = st.test;
          const el = document.getElementById('fc-exam-timer');
          if (!el || !t || t.phase !== 'exam' || !t.examStartedAt) return;
          const elapsed = Math.max(0, Math.floor((Date.now() - t.examStartedAt) / 1000));
          t.examElapsedSec = elapsed;
          const txt = el.querySelector('span');
          if (txt) txt.textContent = this.formatStopwatch(elapsed);
        },
        hasUnsavedExamProgress() {
          const st = this.state();
          const t = st.test;
          if (st.screen !== 'summary' || !t || t.phase !== 'exam' || !Array.isArray(t.questions)) return false;
          return t.questions.some((q, qi) => this.isExamQuestionAnswered(q, t.examAnswers && t.examAnswers[qi]));
        },
        confirmLeaveExam(onLeave) {
          const st = this.state();
          const t = st.test;
          if (!this.hasUnsavedExamProgress()) { onLeave(); return; }
          const done = t.questions.filter((q, qi) => this.isExamQuestionAnswered(q, t.examAnswers[qi])).length;
          (0,__hsDeps.showConfirm)(
            'Rời khỏi Test thực chiến?',
            'Bạn đang làm dở ' + done + '/' + t.questions.length + ' câu. Nếu rời đi, các câu đã chọn sẽ không được lưu.',
            onLeave,
            'Rời đi'
          );
        },
        clearExamQuestion(qi) {
          const st = this.state();
          const t = st.test;
          if (!t || t.phase !== 'exam' || !t.questions[qi]) return;
          t.examAnswers[qi] = {};
          const q = t.questions[qi];
          const card = document.getElementById('fc-exam-q-' + qi);
          if (card) {
            card.querySelectorAll('.selected').forEach(el => el.classList.remove('selected'));
            card.querySelectorAll('input[type="text"]').forEach(inp => {
              inp.value = '';
              if (inp.hasAttribute('data-fc-dict-idx')) this.resizeDictInput(inp);
            });
            card.querySelectorAll('select').forEach(sel => { sel.value = ''; });
            if (q.type === 'context') {
              const slot = card.querySelector('.fc-blank-slot');
              if (slot) slot.textContent = '______';
            }
          }
          this.syncExamProgressDOM();
        },
        resetExamAll() {
          const st = this.state();
          const t = st.test;
          if (!t || t.phase !== 'exam') return;
          if (!this.hasUnsavedExamProgress()) { (0,__hsDeps.showToast)('Chưa có đáp án nào', 'Bạn chưa chọn câu trả lời nào để xóa.'); return; }
          (0,__hsDeps.showConfirm)(
            'Làm lại từ đầu?',
            'Toàn bộ câu trả lời hiện tại trong bài Test thực chiến sẽ được xóa sạch để bạn làm lại.',
            () => {
              t.examAnswers = {};
              __hsDeps.UIEngine.render();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            },
            'Xóa & làm lại'
          );
        },
        updatePreviewPlayBtn() {
          const btn = document.querySelector('[data-fc-preview-play-all]');
          if (!btn) return;
          const st = this.state();
          const playing = this.previewSeq.playing;
          btn.classList.toggle('btn-primary', playing);
          btn.classList.toggle('btn-outline', !playing);
          btn.innerHTML = playing
            ? ((0,__hsDeps.renderSvgIcon)('square', { width: 14, height: 14 }) + '<span>Dừng nghe</span>')
            : ((0,__hsDeps.renderSvgIcon)('volume-2', { width: 15, height: 15 }) + '<span>Nghe toàn bộ (' + st.items.length + ' từ)</span>');
          btn.setAttribute('aria-pressed', String(playing));
        },
        stopPreviewSeq(silentAudio) {
          if (this.previewSeq.timer) { clearTimeout(this.previewSeq.timer); this.previewSeq.timer = null; }
          this.previewSeq.token++;
          const wasPlaying = this.previewSeq.playing;
          this.previewSeq.playing = false;
          this.previewSeq.index = -1;
          document.querySelectorAll('.fc-word-table tr.is-speaking').forEach(tr => tr.classList.remove('is-speaking'));
          this.updatePreviewPlayBtn();
          if (wasPlaying && !silentAudio && typeof __hsDeps.AudioEngine !== 'undefined') __hsDeps.AudioEngine.stop(true);
        },
        togglePreviewSeq() {
          if (this.previewSeq.playing) { this.stopPreviewSeq(); return; }
          const st = this.state();
          if (!st.items || !st.items.length) return;
          __hsDeps.AudioEngine.unlockIOS();
          this.stopPreviewSeq(true);
          this.previewSeq.playing = true;
          this.previewSeq.index = 0;
          const token = ++this.previewSeq.token;
          this.updatePreviewPlayBtn();
          const step = idx => {
            if (token !== this.previewSeq.token || !this.previewSeq.playing) return;
            if (__hsDeps.AppState.currentView !== 'flashcards' || this.state().screen !== 'preview') {
              this.stopPreviewSeq();
              return;
            }
            const items = this.state().items;
            if (idx >= items.length) {
              this.stopPreviewSeq(true);
              (0,__hsDeps.showToast)('Đã nghe xong danh sách', 'Sẵn sàng chuyển sang lật thẻ Flashcard.');
              return;
            }
            this.previewSeq.index = idx;
            document.querySelectorAll('.fc-word-table tr.is-speaking').forEach(tr => tr.classList.remove('is-speaking'));
            const row = document.querySelector('.fc-word-table tr[data-preview-row="' + idx + '"]');
            if (row) {
              row.classList.add('is-speaking');
              (0,__hsDeps.followPlaybackRow)(row,()=>token===this.previewSeq.token&&this.previewSeq.playing&&this.previewSeq.index===idx);
            }
            const g = (0,__hsDeps.splitVocabGloss)(items[idx].phrase);
            const word = g.en || items[idx].phrase;
            __hsDeps.AudioEngine.speak(word, {
              repeats: 1,
              _fromPreviewSeq: true,
              onError:()=>{if(token===this.previewSeq.token){this.stopPreviewSeq(true);(0,__hsDeps.showToast)('Không phát được từ','Bạn có thể nhấn Nghe toàn bộ để thử lại.','warning');}},
              onEnded: () => {
                if (token !== this.previewSeq.token || !this.previewSeq.playing) return;
                this.previewSeq.timer = setTimeout(() => step(idx + 1), 1500);
              }
            });
          };
          step(0);
        },
        getActiveAudioText() {
          const st = this.state();
          if (st.screen === 'flip') {
            const it = st.items[st.index];
            if (!it) return '';
            const g = (0,__hsDeps.splitVocabGloss)(it.phrase);
            return g.en || it.phrase || '';
          }
          if (st.screen === 'quiz' && st.quiz) {
            const q = st.quiz.questions[st.quiz.index];
            if (!q) return '';
            if (q.askEn) return q.prompt;
            const g = q.item ? (0,__hsDeps.splitVocabGloss)(q.item.phrase) : null;
            return (g && g.en) || '';
          }
          if (st.screen === 'summary' && st.test && st.test.phase === 'run') {
            const t = st.test, q = t.questions[t.index];
            if (!q) return '';
            if (q.type === 'listen_type') return q.dict.audioText;
            if (q.type === 'tf') return q.en;
            if (q.type === 'mc' && q.askEn) return q.prompt;
            if (q.type === 'context' && q.item && q.item.english) return q.item.english;
            if (q.type === 'type' && t.answered) return q.en;
            return '';
          }
          if (st.screen === 'recall-session' && st.recall) {
            const rc = st.recall, ch = rc.challenge, it = rc.queue[rc.index];
            if (!ch) return '';
            if (ch.type === 'listen_type') return ch.dict.audioText;
            if (ch.type === 'tf') return ch.en;
            if (ch.type === 'mc' && ch.askEn) return ch.prompt;
            if (ch.type === 'grammar_role' && ch.fullSentence) return ch.fullSentence;
            if (rc.revealed && it) {
              const g = (0,__hsDeps.splitVocabGloss)(it.phrase);
              return g.en || it.phrase || '';
            }
            return '';
          }
          return '';
        },
        syncEnhancements() {
          if (__hsDeps.AppState.currentView !== 'flashcards') return;
          const st = this.state();
          // 1. Auto-play once on new Flashcard or new listen_type question
          let speakKey = '', speakText = '';
          if (st.screen === 'flip' && st.items[st.index]) {
            const it = st.items[st.index];
            const g = (0,__hsDeps.splitVocabGloss)(it.phrase);
            speakKey = 'flip:' + st.deckKey + ':' + st.index + ':' + it.id;
            speakText = g.en || it.phrase || '';
          } else if (st.screen === 'summary' && st.test && st.test.phase === 'run' && !st.test.answered) {
            const q = st.test.questions[st.test.index];
            if (q && q.type === 'listen_type' && q.dict && q.dict.audioText) {
              speakKey = 'test:' + st.test.index + ':' + q.dict.audioText;
              speakText = q.dict.audioText;
            }
          } else if (st.screen === 'recall-session' && st.recall && !st.recall.revealed) {
            const ch = st.recall.challenge;
            if (ch && ch.type === 'listen_type' && ch.dict && ch.dict.audioText) {
              speakKey = 'srs:' + st.recall.index + ':' + ch.dict.audioText;
              speakText = ch.dict.audioText;
            }
          }
          if (speakKey && speakText && __hsDeps.AppState.settings.autoPlay && this._lastAutoSpeakKey !== speakKey) {
            this._lastAutoSpeakKey = speakKey;
            __hsDeps.AudioEngine.speak(speakText, { repeats: 1 });
          }

          // 2. Auto-focus input on desktop devices only (prevents mobile keyboard popping up unexpectedly)
          const isDesktopPointer = window.matchMedia && window.matchMedia('(pointer:fine)').matches;
          if (!isDesktopPointer) return;
          let focusKey = '', focusSel = '';
          if (st.screen === 'summary' && st.test && st.test.phase === 'run' && !st.test.answered) {
            const q = st.test.questions[st.test.index];
            if (q && q.type === 'type') {
              focusKey = 'test-type:' + st.test.index;
              focusSel = '#fc-test-type-input';
            } else if (q && q.type === 'listen_type' && q.dict && q.dict.blanks && q.dict.blanks.length) {
              focusKey = 'test-dict:' + st.test.index;
              focusSel = '#test-dict-' + q.dict.blanks[0].index;
            }
          } else if (st.screen === 'recall-session' && st.recall && !st.recall.revealed) {
            const ch = st.recall.challenge;
            if (ch && ch.type === 'type') {
              focusKey = 'srs-type:' + st.recall.index;
              focusSel = '#srs-type-input';
            } else if (ch && ch.type === 'listen_type' && ch.dict && ch.dict.blanks && ch.dict.blanks.length) {
              focusKey = 'srs-dict:' + st.recall.index;
              focusSel = '#srs-dict-' + ch.dict.blanks[0].index;
            }
          }
          if (focusKey && focusSel && this._lastAutoFocusKey !== focusKey) {
            this._lastAutoFocusKey = focusKey;
            const inp = document.querySelector(focusSel);
            if (inp && !inp.disabled) {
              try { inp.focus({ preventScroll: true }); } catch (e) { inp.focus(); }
            }
          }
        },
        typeLabel(typeKey) {
          const m = {
            mc: 'Trắc nghiệm ABCD', type: 'Gõ từ', tf: 'Đúng / Sai',
            match: 'Ghép từ', context: 'Ngữ cảnh ABCD',
            grammar_role: 'Vai trò ngữ pháp', listen_type: 'Nghe & điền từ'
          };
          return m[typeKey] || typeKey;
        },
        skillLabel(skillKey) {
          return skillKey === 'listening' ? 'Nghe' : skillKey === 'grammar' ? 'Ngữ pháp & Ngữ cảnh' : 'Từ vựng';
        },
        renderStepper(activeKey) {
          const st = this.state();
          return '<div class="fc-stepper-wrap" role="tablist" aria-label="Các bước học">' +
            this.STEPS.map(step => {
              const isActive = step.key === activeKey;
              const isDone = !!st.completedSteps[step.key];
              return '<button type="button" class="fc-step-item ' + (isActive ? 'active' : '') + (isDone ? ' done' : '') + '" data-fc-step="' + step.key + '" role="tab" aria-selected="' + isActive + '">' +
                '<span class="fc-step-node">' + (0,__hsDeps.renderSvgIcon)(isDone && !isActive ? 'check' : step.icon, { width: 18, height: 18 }) + '</span>' +
                '<span>' + (0,__hsDeps.escapeHtml)(step.label) + '</span>' +
              '</button>';
            }).join('') +
          '</div>';
        },
        renderAudioBtns(text) {
          return '<div class="fc-audio-toolbar">' +
            '<button type="button" class="btn btn-primary btn-sm" data-fc-speak-text="' + (0,__hsDeps.escapeHtml)(text) + '" data-fc-speak-rate="1">' + (0,__hsDeps.renderSvgIcon)('volume-2', { width: 16, height: 16 }) + '<span>Nghe câu</span></button>' +
            '<button type="button" class="btn btn-outline btn-sm" data-fc-speak-text="' + (0,__hsDeps.escapeHtml)(text) + '" data-fc-speak-rate="0.72">' + (0,__hsDeps.renderSvgIcon)('headphones', { width: 15, height: 15 }) + '<span>Nghe chậm (0.7×)</span></button>' +
            '<span class="fc-audio-kbd-hint"><kbd>R</kbd> nghe lại · <kbd>S</kbd> chậm</span>' +
          '</div>';
        },
        computeDictInputWidth(answer, value) {
          const baseLen = Math.max(6.5, Math.min(20, String(answer || '').length * 0.92 + 2.6));
          const typedLen = String(value || '').length * 0.98 + 2.8;
          return Math.max(baseLen, typedLen);
        },
        resizeDictInput(el) {
          if (!el) return;
          const base = Number(el.getAttribute('data-base-len') || 6.5);
          const typed = String(el.value || '').length * 0.98 + 2.8;
          el.style.width = Math.max(base, typed).toFixed(1) + 'ch';
        },
        renderDictationInputs(dict, values, results, idPrefix, extraAttrs) {
          return '<div class="fc-dict-sentence">' + dict.parts.map(p => {
            if (p.type === 'text') return (0,__hsDeps.escapeHtml)(p.text);
            const idx = p.index;
            const val = (values && values[idx]) || '';
            const res = results && results[idx];
            const baseCh = Math.max(6.5, Math.min(20, p.answer.length * 0.92 + 2.6));
            const wCh = this.computeDictInputWidth(p.answer, val);
            const cls = 'fc-dict-input' + (res ? (res.ok ? ' ok' : ' bad') : '');
            return '<span class="fc-dict-blank-wrap">' +
              '<input type="text" class="' + cls + '" style="width:' + wCh.toFixed(1) + 'ch" data-base-len="' + baseCh.toFixed(1) + '" ' +
              'id="' + idPrefix + '-dict-' + idx + '" data-fc-dict-idx="' + idx + '" data-fc-dict-scope="' + idPrefix + '" ' + (extraAttrs || '') + ' ' +
              'autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" placeholder="' + (idx + 1) + '" value="' + (0,__hsDeps.escapeHtml)(val) + '" ' + (results ? 'disabled' : '') + '>' +
              (res && !res.ok ? '<span class="fc-dict-ans bad">' + (0,__hsDeps.escapeHtml)(p.answer) + '</span>' : (res && res.ok ? '<span class="fc-dict-ans">✓</span>' : '')) +
            '</span>';
          }).join('') + '</div>';
        },
        renderCatalog() {
          const st = this.state();
          const groups = this.getCatalog();
          const srs = this.getSRSStats();
          const prefs = st.recallPrefs || this.loadRecallPrefs();
          const savedItems = __hsDeps.VocabularyEngine.getAllItems();
          const q = (st.search || '').trim().toLowerCase();

          const filteredGroups = groups.map(g => {
            if (!q) return g;
            const courseHit = g.courseName.toLowerCase().includes(q);
            const lessons = courseHit ? g.lessons : g.lessons.filter(l => l.lessonName.toLowerCase().includes(q));
            return lessons.length ? Object.assign({}, g, { lessons }) : null;
          }).filter(Boolean);

          const hasAnyOpen = Object.values(st.openCourses || {}).some(Boolean);
          const accordionsHtml = filteredGroups.map((g, gi) => {
            const isOpen = q ? true : (hasAnyOpen ? !!st.openCourses[g.courseId] : gi === 0);
            const pct = g.lessons.length ? Math.round(g.doneLessons / g.lessons.length * 100) : 0;
            return '<section class="fc-course-acc ' + (isOpen ? 'open' : '') + '">' +
              '<button type="button" class="fc-course-acc-head" data-fc-toggle-course="' + (0,__hsDeps.escapeHtml)(g.courseId) + '" aria-expanded="' + isOpen + '">' +
                '<div class="fc-course-acc-title"><h3>' + (0,__hsDeps.escapeHtml)(g.courseName) + '</h3><span>' + g.lessons.length + ' bài học · ' + g.totalWords + ' từ</span></div>' +
                '<div class="fc-course-acc-right"><span class="fc-acc-ratio tabular-nums">' + g.doneLessons + '/' + g.lessons.length + '</span><span class="fc-acc-bar" aria-hidden="true"><i style="width:' + pct + '%"></i></span><span class="fc-acc-label">' + (isOpen ? 'Thu gọn' : 'Mở chủ đề') + '</span><span class="fc-acc-chev">▾</span></div>' +
              '</button>' +
              (isOpen ? '<div class="fc-lesson-road-wrap"><div class="road-path">' + g.lessons.map((l, li) => {
                const lpct = l.total ? Math.round(l.mastered / l.total * 100) : 0;
                const isDone = l.total > 0 && l.mastered >= l.total;
                const filledDots = lpct >= 100 ? 3 : lpct >= 50 ? 2 : lpct > 0 ? 1 : 0;
                const numStr = String(li + 1).padStart(2, '0');
                const crest = isDone
                  ? (0,__hsDeps.renderSvgIcon)('check', { width: 11, height: 11 })
                  : [0, 1, 2].map(d => '<i class="' + (d < filledDots ? 'on' : '') + '"></i>').join('');
                const kickerText = isDone ? ('ĐÃ THÀNH THẠO · ' + l.total + ' TỪ') : (l.total + ' TỪ VỰNG · ' + l.mastered + '/' + l.total + ' THÀNH THẠO');
                return '<div class="road-step ' + (li % 2 === 0 ? 'is-odd' : 'is-even') + '">' +
                  '<div class="road-node ' + (isDone ? 'is-done' : '') + '" style="--pct:' + lpct + '%">' +
                    '<div class="road-node-crest" aria-hidden="true">' + crest + '</div>' +
                    '<div class="road-node-ring"><div class="road-node-inner tabular-nums">' + numStr + '</div></div>' +
                  '</div>' +
                  '<div class="road-bridge" aria-hidden="true"></div>' +
                  '<button type="button" class="road-card ' + (isDone ? 'is-done' : '') + '" data-fc-open-lesson="' + (0,__hsDeps.escapeHtml)(l.courseId + '::' + l.lessonId) + '">' +
                    '<div class="road-card-top"><span class="road-kicker">' + (0,__hsDeps.escapeHtml)(kickerText) + '</span>' + (l.due ? '<span class="road-due tabular-nums">' + l.due + ' đến hạn</span>' : '') + '</div>' +
                    '<h4 class="road-card-title">' + (0,__hsDeps.escapeHtml)(l.lessonName) + '</h4>' +
                    '<div class="road-card-foot">' +
                      '<span class="road-cta">' + (st.mode === 'recall' ? 'Henglish Recall' : 'Học Flashcard') + ' ' + (0,__hsDeps.renderSvgIcon)('arrow-right', { width: 15, height: 15 }) + '</span>' +
                      '<span class="road-progress tabular-nums"><span class="road-progress-bar"><i style="width:' + lpct + '%"></i></span><span>' + lpct + '%</span></span>' +
                    '</div>' +
                  '</button>' +
                '</div>';
              }).join('') + '</div></div>' : '') +
            '</section>';
          }).join('');

          const savedRecall = this.loadRecallSession();
          const forecast = this.getUpcomingForecast(7);
          const fcMax = Math.max(1, ...forecast.map(d => d.count));
          const fcTotal = forecast.reduce((s, d) => s + d.count, 0);
          const savedRecallHtml = savedRecall
            ? '<div class="srs-resume-card">' +
                '<div class="srs-resume-left">' +
                  '<div class="srs-resume-badge">' + (0,__hsDeps.renderSvgIcon)('pause', { width: 19, height: 19 }) + '</div>' +
                  '<div class="srs-resume-copy">' +
                    '<strong>Phiên đang tạm dừng: ' + (0,__hsDeps.escapeHtml)(savedRecall.title) + '</strong>' +
                    '<span class="tabular-nums">Câu ' + (savedRecall.index + 1) + '/' + savedRecall.queue.length + ' · Đã ôn ' + savedRecall.reviewed + ' từ</span>' +
                  '</div>' +
                '</div>' +
                '<div class="srs-resume-actions">' +
                  '<button type="button" class="btn btn-outline btn-sm" data-srs-discard-saved>' + (0,__hsDeps.renderSvgIcon)('trash-2', { width: 14, height: 14 }) + ' Bỏ phiên</button>' +
                  '<button type="button" class="btn-fc-primary" data-srs-resume-saved>' + (0,__hsDeps.renderSvgIcon)('play', { width: 14, height: 14 }) + ' Tiếp tục ngay</button>' +
                '</div>' +
              '</div>'
            : '';
          const forecastHtml = '<section class="srs-forecast-card" aria-label="Lịch ôn 7 ngày tới">' +
            '<div class="srs-forecast-head">' +
              '<div><h3>' + (0,__hsDeps.renderSvgIcon)('calendar', { width: 16, height: 16 }) + ' Lịch ôn 7 ngày tới</h3><p>Phân bổ số từ đến hạn để chủ động chia nhỏ thời gian ôn.</p></div>' +
              '<span class="srs-forecast-total tabular-nums">' + fcTotal + ' từ / 7 ngày</span>' +
            '</div>' +
            '<div class="srs-forecast-scroll"><div class="srs-forecast-grid">' + forecast.map(d => {
              const barPct = d.count > 0 ? Math.max(14, Math.round((d.count / fcMax) * 100)) : 8;
              return '<div class="srs-fc-day ' + (d.isToday ? 'is-today ' : '') + (d.count > 0 ? 'has-due' : '') + '">' +
                '<span class="srs-fc-count tabular-nums">' + d.count + '</span>' +
                '<div class="srs-fc-bar-wrap"><div class="srs-fc-bar" style="height:' + barPct + '%"></div></div>' +
                '<span class="srs-fc-label">' + (0,__hsDeps.escapeHtml)(d.label) + '</span>' +
                '<span class="srs-fc-sub tabular-nums">' + (0,__hsDeps.escapeHtml)(d.sub) + '</span>' +
              '</div>';
            }).join('') + '</div></div>' +
            (fcTotal === 0 ? '<div class="srs-fc-empty">' + (0,__hsDeps.renderSvgIcon)('check-circle-2', { width: 14, height: 14 }) + '<span>Chưa có từ đến hạn trong 7 ngày tới. Chọn bài học bên dưới để thêm từ mới vào lịch ôn.</span></div>' : '') +
          '</section>';
          const srsPanel = st.mode === 'recall'
            ? savedRecallHtml +
              '<section class="srs-stats-grid">' +
                '<div class="srs-stat-card due"><small>Đến hạn hôm nay</small><strong class="tabular-nums">' + srs.due + '</strong></div>' +
                '<div class="srs-stat-card"><small>Đang học</small><strong class="tabular-nums">' + srs.learning + '</strong></div>' +
                '<div class="srs-stat-card"><small>Đang ôn định kỳ</small><strong class="tabular-nums">' + srs.review + '</strong></div>' +
                '<div class="srs-stat-card mastered"><small>Thành thạo</small><strong class="tabular-nums">' + srs.mastered + '</strong></div>' +
              '</section>' +
              forecastHtml +
              '<section class="srs-config-card">' +
                '<div class="srs-config-head"><div><h3>Chế độ Henglish Recall</h3><p>Luyện đa dạng kỹ năng: Từ vựng, Ngữ pháp & Ngữ cảnh, và Nghe chép mini.</p></div></div>' +
                '<div class="srs-mode-tabs">' + this.RECALL_MODES.map(m =>
                  '<button type="button" class="srs-mode-tab ' + (prefs.mode === m.key ? 'active' : '') + '" data-srs-mode="' + m.key + '">' +
                    (0,__hsDeps.renderSvgIcon)(m.icon, { width: 18, height: 18 }) +
                    '<span><strong>' + (0,__hsDeps.escapeHtml)(m.label) + '</strong><small>' + (0,__hsDeps.escapeHtml)(m.desc) + '</small></span>' +
                  '</button>'
                ).join('') + '</div>' +
                (prefs.mode === 'mix'
                  ? '<div class="srs-format-chips"><span style="font-size:12px;font-weight:700;color:var(--muted);margin-right:2px">Dạng câu:</span>' +
                      this.RECALL_FORMATS.map(f => '<button type="button" class="srs-chip-btn ' + (prefs.formats[f.key] !== false ? 'active' : '') + '" data-srs-format="' + f.key + '">' + (prefs.formats[f.key] !== false ? (0,__hsDeps.renderSvgIcon)('check', { width: 13, height: 13 }) : '') + (0,__hsDeps.escapeHtml)(f.label) + '</button>').join('') +
                    '</div>'
                  : '') +
              '</section>' +
              (srs.due > 0 ? '<div class="srs-reminder-banner"><div class="srs-reminder-left"><div class="srs-reminder-icon">' + (0,__hsDeps.renderSvgIcon)('repeat', { width: 22, height: 22 }) + '</div><div class="srs-reminder-copy"><h3>' + srs.due + ' từ vựng đang chờ bạn ôn lại</h3><p>Thuật toán Spaced Repetition ưu tiên những từ sắp quên để ghi nhớ bền lâu.</p></div></div><div class="srs-reminder-actions"><button type="button" class="btn-srs-cta" data-fc-open-due>' + (0,__hsDeps.renderSvgIcon)('play', { width: 15, height: 15 }) + ' Ôn ngay ' + (0,__hsDeps.renderSvgIcon)('arrow-right', { width: 15, height: 15 }) + '</button></div></div>' : '')
            : (savedRecallHtml + forecastHtml);

          return '<div class="fc-shell">' +
            '<div class="fc-top-header">' +
              '<div><span class="fc-kicker">' + (0,__hsDeps.renderSvgIcon)('book-open', { width: 14, height: 14 }) + ' Từ vựng</span><h1>Chọn từ bài học</h1><p>Chọn chủ đề và bài học từ khóa của bạn để bắt đầu luyện từ vựng theo từng bước.</p></div>' +
              '<div class="fc-search-wrap"><span data-icon="search">' + (0,__hsDeps.renderSvgIcon)('search', { width: 16, height: 16 }) + '</span><input id="fc-search-input" class="fc-search-input" type="search" placeholder="Tìm chủ đề hoặc bài học..." value="' + (0,__hsDeps.escapeHtml)(st.search || '') + '" aria-label="Tìm chủ đề hoặc bài học"></div>' +
            '</div>' +
            '<section class="fc-mode-bar">' +
              '<div class="fc-mode-info"><h2>Cách học</h2><p>Chọn cách bạn muốn luyện từ.</p></div>' +
              '<div class="fc-mode-right">' +
                '<div class="fc-mode-btns">' +
                  '<button type="button" class="fc-mode-btn ' + (st.mode === 'flashcard' ? 'active' : '') + '" data-fc-mode="flashcard">' + (0,__hsDeps.renderSvgIcon)('layers', { width: 17, height: 17 }) + '<span>Flashcard</span>' + (st.mode === 'flashcard' ? (0,__hsDeps.renderSvgIcon)('check', { width: 15, height: 15 }) : '') + '</button>' +
                  '<button type="button" class="fc-mode-btn mode-recall ' + (st.mode === 'recall' ? 'active' : '') + '" data-fc-mode="recall">' + (0,__hsDeps.renderSvgIcon)('repeat', { width: 17, height: 17 }) + '<span>Henglish Recall</span>' + (srs.due > 0 ? '<span class="fc-mode-due tabular-nums">' + srs.due + '</span>' : '') + '</button>' +
                '</div>' +
                '<span class="fc-mode-caption">' + (st.mode === 'recall' ? 'Spaced Repetition đa kỹ năng: Từ vựng, Ngữ pháp & Nghe.' : 'Xem bảng từ, lật thẻ 3D, ghép thẻ, quiz và bài Test tùy chọn.') + '</span>' +
              '</div>' +
            '</section>' +
            srsPanel +
            (savedItems.length ? '<section class="fc-quick-deck"><div class="fc-quick-deck-left"><div class="fc-quick-icon">' + (0,__hsDeps.renderSvgIcon)('bookmark-check', { width: 22, height: 22 }) + '</div><div><h3>Sổ tay từ vựng của tôi</h3><p>' + savedItems.length + ' từ bạn đã lưu để ôn tập riêng.</p></div></div><button type="button" class="btn-fc-primary" data-fc-open-saved>' + (st.mode === 'recall' ? 'Henglish Recall' : 'Bắt đầu học') + ' ' + (0,__hsDeps.renderSvgIcon)('arrow-right', { width: 16, height: 16 }) + '</button></section>' : '') +
            '<div class="fc-catalog-meta"><strong>' + filteredGroups.length + '</strong> chủ đề có từ vựng</div>' +
            (filteredGroups.length ? '<div class="fc-course-list">' + accordionsHtml + '</div>' : __hsDeps.UIEngine.renderEmptyOrErrorState(groups.length ? 'Không tìm thấy bài học phù hợp' : 'Chưa có từ vựng theo bài học', groups.length ? 'Thử xóa từ khóa tìm kiếm để xem toàn bộ bài học.' : 'Hãy tải dữ liệu khóa học hoặc lưu từ vựng khi luyện Dictation.', 'Khám phá Dictation', 'go-courses')) +
          '</div>';
        },
        renderOverview() {
          const st = this.state();
          const first = st.items[0];
          const fg = first ? (0,__hsDeps.splitVocabGloss)(first.phrase) : { en: 'vocabulary', vi: 'từ vựng' };
          const mastered = st.items.filter(it => this.isMastered(it.id)).length;
          const pct = st.items.length ? Math.round(mastered / st.items.length * 100) : 0;
          const mins = Math.max(2, Math.ceil(st.items.length * 0.65));
          return '<div class="fc-shell">' +
            '<div class="fc-subnav"><button type="button" class="btn btn-outline btn-sm" data-fc-back>' + (0,__hsDeps.renderSvgIcon)('arrow-left', { width: 15, height: 15 }) + ' Chọn bài học khác</button></div>' +
            '<section class="fc-overview-card">' +
              '<div class="fc-overview-top">' +
                '<div class="fc-overview-copy">' +
                  '<span class="fc-overview-badge">' + (0,__hsDeps.renderSvgIcon)('book-open', { width: 14, height: 14 }) + ' Tổng quan bài học</span>' +
                  '<h1>' + (0,__hsDeps.escapeHtml)(st.deckTitle) + '</h1>' +
                  '<p>' + (0,__hsDeps.escapeHtml)(st.deckSubtitle || 'Học trọn vẹn từ mới trong bài qua bảng từ, flashcard, ghép thẻ, quiz và bài Test tùy chọn.') + '</p>' +
                '</div>' +
                '<div class="fc-card-stack" aria-hidden="true">' +
                  '<div class="fc-stack-back b1"></div><div class="fc-stack-back b2"></div>' +
                  '<div class="fc-stack-front"><span class="fc-stack-label">' + (0,__hsDeps.renderSvgIcon)('book-open', { width: 14, height: 14 }) + ' từ</span><div class="fc-stack-word">' + (0,__hsDeps.escapeHtml)(fg.en || first.phrase) + '</div><div class="fc-stack-meaning">' + (0,__hsDeps.escapeHtml)(fg.vi || first.vietnamese || '') + '</div></div>' +
                '</div>' +
              '</div>' +
              '<div class="fc-overview-stats">' +
                '<div class="fc-stat-box"><span class="fc-stat-icon">' + (0,__hsDeps.renderSvgIcon)('book-open', { width: 24, height: 24 }) + '</span><div><strong class="tabular-nums">' + st.items.length + '</strong><small>từ vựng trong bài</small></div></div>' +
                '<div class="fc-stat-box"><span class="fc-stat-icon">' + (0,__hsDeps.renderSvgIcon)('clock', { width: 24, height: 24 }) + '</span><div><strong class="tabular-nums">~' + mins + '</strong><small>phút ước tính</small></div></div>' +
              '</div>' +
              this.renderStepper('overview') +
              '<div class="fc-overview-footer">' +
                '<div class="fc-overview-progress"><div class="fc-overview-progress-top"><span>Tiến độ toàn bài</span><strong class="tabular-nums">' + mastered + '/' + st.items.length + ' đã thành thạo</strong></div><div class="fc-overview-bar"><i style="width:' + pct + '%"></i></div></div>' +
                '<button type="button" class="btn-fc-primary" data-fc-step="preview">Bắt đầu bài học ' + (0,__hsDeps.renderSvgIcon)('arrow-right', { width: 17, height: 17 }) + '</button>' +
              '</div>' +
            '</section>' +
          '</div>';
        },
        renderPreview() {
          const st = this.state();
          const playing = this.previewSeq.playing;
          const rows = st.items.map((it, idx) => {
            const g = (0,__hsDeps.splitVocabGloss)(it.phrase);
            const activeCls = (playing && this.previewSeq.index === idx) ? ' class="is-speaking"' : '';
            return '<tr data-preview-row="' + idx + '"' + activeCls + '><td class="fc-word-idx tabular-nums">' + (idx + 1) + '</td><td class="fc-word-en">' + (0,__hsDeps.escapeHtml)(g.en || it.phrase) + '</td><td class="fc-word-vi">' + (0,__hsDeps.escapeHtml)(g.vi || it.vietnamese || '-') + '</td><td class="fc-word-example">' + (0,__hsDeps.escapeHtml)(it.english || '') + '</td><td style="text-align:right"><button type="button" class="fc-audio-circle" data-speak-word="' + (0,__hsDeps.escapeHtml)(g.en || it.phrase) + '" aria-label="Phát âm ' + (0,__hsDeps.escapeHtml)(g.en || it.phrase) + '">' + (0,__hsDeps.renderSvgIcon)('volume-2', { width: 16, height: 16 }) + '</button></td></tr>';
          }).join('');
          return '<div class="fc-shell">' +
            '<div class="fc-subnav"><button type="button" class="btn btn-outline btn-sm" data-fc-step="overview">' + (0,__hsDeps.renderSvgIcon)('arrow-left', { width: 15, height: 15 }) + ' Tổng quan</button><span class="fc-catalog-meta">' + (0,__hsDeps.escapeHtml)(st.deckTitle) + '</span></div>' +
            this.renderStepper('preview') +
            '<section class="fc-stage-card">' +
              '<div class="fc-stage-head"><div><h2>Làm quen với từ mới</h2><p>Lướt nhanh danh sách ' + st.items.length + ' từ và nghe phát âm trước khi lật thẻ Flashcard.</p></div>' +
                '<button type="button" class="btn btn-sm ' + (playing ? 'btn-primary' : 'btn-outline') + ' fc-preview-audio-btn" data-fc-preview-play-all aria-pressed="' + playing + '">' +
                  (playing ? (0,__hsDeps.renderSvgIcon)('square', { width: 14, height: 14 }) + '<span>Dừng nghe</span>' : (0,__hsDeps.renderSvgIcon)('volume-2', { width: 15, height: 15 }) + '<span>Nghe toàn bộ (' + st.items.length + ' từ)</span>') +
                '</button>' +
              '</div>' +
              '<div class="fc-word-table-wrap"><table class="fc-word-table"><thead><tr><th>#</th><th>Từ vựng</th><th>Nghĩa tiếng Việt</th><th class="col-ex">Câu ví dụ</th><th style="text-align:right">Nghe</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
              '<div class="fc-stage-foot"><button type="button" class="btn btn-outline" data-fc-step="overview">' + (0,__hsDeps.renderSvgIcon)('arrow-left', { width: 15, height: 15 }) + ' Quay lại</button><button type="button" class="btn-fc-primary" data-fc-complete-step="preview:flip">Bắt đầu flashcard ' + (0,__hsDeps.renderSvgIcon)('arrow-right', { width: 17, height: 17 }) + '</button></div>' +
            '</section>' +
          '</div>';
        },
        renderFlip() {
          const st = this.state();
          const idx = Math.max(0, Math.min(st.items.length - 1, st.index || 0));
          st.index = idx;
          const it = st.items[idx];
          const g = (0,__hsDeps.splitVocabGloss)(it.phrase);
          const pct = Math.round(((idx + 1) / st.items.length) * 100);
          return '<div class="fc-shell">' +
            '<div class="fc-subnav"><button type="button" class="btn btn-outline btn-sm" data-fc-step="preview">' + (0,__hsDeps.renderSvgIcon)('arrow-left', { width: 15, height: 15 }) + ' Bảng từ</button><span class="fc-catalog-meta tabular-nums">Thẻ <strong>' + (idx + 1) + '/' + st.items.length + '</strong></span></div>' +
            this.renderStepper('flip') +
            '<div class="fc-flip-stage">' +
              '<div class="fc-overview-bar"><i style="width:' + pct + '%"></i></div>' +
              '<div id="fc-flip-scene" class="fc-flip-scene ' + (st.flipped ? 'is-flipped' : '') + '" role="button" tabindex="0" aria-label="Lật thẻ từ vựng">' +
                '<div class="fc-flip-inner">' +
                  '<div class="fc-flip-face fc-flip-front"><span class="label-caps" style="color:var(--muted)">Mặt trước · Chạm để xem nghĩa</span><div class="fc-flip-word">' + (0,__hsDeps.escapeHtml)(g.en || it.phrase) + '</div><div class="meta-line"><span>' + (0,__hsDeps.escapeHtml)(it.courseName || '') + '</span>' + (it.lessonName ? '<span>·</span><span>' + (0,__hsDeps.escapeHtml)(it.lessonName) + '</span>' : '') + '</div><button type="button" class="btn btn-soft btn-sm" data-speak-word="' + (0,__hsDeps.escapeHtml)(g.en || it.phrase) + '">' + (0,__hsDeps.renderSvgIcon)('volume-2', { width: 15, height: 15 }) + '<span>Phát âm từ</span></button></div>' +
                  '<div class="fc-flip-face fc-flip-back"><span class="label-caps" style="color:var(--p)">Mặt sau · Nghĩa & Ngữ cảnh</span><div class="fc-flip-meaning">' + (0,__hsDeps.escapeHtml)(g.vi || g.en) + '</div>' + (it.english ? '<div class="fc-flip-context">' + (0,__hsDeps.escapeHtml)(it.english) + '</div>' : '') + (it.vietnamese ? '<div class="fc-flip-vi">' + (0,__hsDeps.escapeHtml)(it.vietnamese) + '</div>' : '') + '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center"><button type="button" class="btn btn-soft btn-sm" data-speak-word="' + (0,__hsDeps.escapeHtml)(g.en || it.phrase) + '">' + (0,__hsDeps.renderSvgIcon)('volume-2', { width: 15, height: 15 }) + '<span>Nghe từ</span></button>' + (it.english ? '<button type="button" class="btn btn-outline btn-sm" data-fc-speak-text="' + (0,__hsDeps.escapeHtml)(it.english) + '" data-fc-speak-rate="1">' + (0,__hsDeps.renderSvgIcon)('headphones', { width: 15, height: 15 }) + '<span>Nghe câu</span></button>' : '') + '</div></div>' +
                '</div>' +
              '</div>' +
              '<div class="fc-flip-controls"><button type="button" class="fc-grade-no" data-fc-grade="no">' + (0,__hsDeps.renderSvgIcon)('rotate-ccw', { width: 16, height: 16 }) + ' Chưa nhớ</button><button type="button" class="fc-grade-yes" data-fc-grade="yes">' + (0,__hsDeps.renderSvgIcon)('check', { width: 16, height: 16 }) + ' Đã nhớ</button></div>' +
              '<div class="fc-stage-foot"><button type="button" class="btn btn-outline btn-sm" data-fc-nav="prev" ' + (idx === 0 ? 'disabled' : '') + '>' + (0,__hsDeps.renderSvgIcon)('arrow-left', { width: 14, height: 14 }) + ' Trước</button><button type="button" class="btn btn-outline btn-sm" data-fc-nav="shuffle">' + (0,__hsDeps.renderSvgIcon)('refresh-cw', { width: 14, height: 14 }) + ' Trộn thứ tự</button><button type="button" class="btn-fc-primary" data-fc-complete-step="flip:match">Sang Ghép thẻ ' + (0,__hsDeps.renderSvgIcon)('arrow-right', { width: 16, height: 16 }) + '</button></div>' +
            '</div>' +
          '</div>';
        },
        renderMatch() {
          const st = this.state();
          if (!st.match) this.initMatch(0);
          const m = st.match;
          const matchedCount = Object.keys(m.matched).length;
          const allDone = matchedCount >= m.left.length;
          const roundTabs = m.totalRounds > 1
            ? '<div style="display:flex;gap:6px;flex-wrap:wrap">' + Array.from({ length: m.totalRounds }, (_, i) => '<button type="button" class="btn btn-sm ' + (i === m.round ? 'btn-primary' : 'btn-outline') + '" data-fc-match-round="' + i + '">Lượt ' + (i + 1) + '</button>').join('') + '</div>'
            : '';
          return '<div class="fc-shell">' +
            '<div class="fc-subnav"><button type="button" class="btn btn-outline btn-sm" data-fc-step="flip">' + (0,__hsDeps.renderSvgIcon)('arrow-left', { width: 15, height: 15 }) + ' Flashcard</button>' + roundTabs + '</div>' +
            this.renderStepper('match') +
            '<section class="fc-stage-card">' +
              '<div class="fc-match-head"><div><h2>Ghép từ với nghĩa</h2><p>Chọn một từ bên trái, sau đó chọn nghĩa tương ứng bên phải.</p></div><div class="fc-match-count tabular-nums"><strong>' + matchedCount + '/' + m.left.length + '</strong> đã ghép</div></div>' +
              '<div class="fc-match-grid">' +
                '<div class="fc-match-col"><span class="fc-match-col-label">Từ</span>' + m.left.map(x => { const matched = !!m.matched[x.id], sel = m.selectedLeft === x.id, wrong = m.wrongLeft === x.id; return '<button type="button" class="fc-match-tile ' + (matched ? 'matched' : sel ? 'selected' : wrong ? 'wrong' : '') + '" data-fc-match-left="' + (0,__hsDeps.escapeHtml)(x.id) + '" ' + (matched ? 'disabled' : '') + '><span>' + (0,__hsDeps.escapeHtml)(x.label) + '</span>' + (matched ? (0,__hsDeps.renderSvgIcon)('check', { width: 16, height: 16 }) : '') + '</button>'; }).join('') + '</div>' +
                '<div class="fc-match-col"><span class="fc-match-col-label">Nghĩa</span>' + m.right.map(x => { const matched = !!m.matched[x.id], sel = m.selectedRight === x.id, wrong = m.wrongRight === x.id; return '<button type="button" class="fc-match-tile ' + (matched ? 'matched' : sel ? 'selected' : wrong ? 'wrong' : '') + '" data-fc-match-right="' + (0,__hsDeps.escapeHtml)(x.id) + '" ' + (matched ? 'disabled' : '') + '><span>' + (0,__hsDeps.escapeHtml)(x.label) + '</span>' + (matched ? (0,__hsDeps.renderSvgIcon)('check', { width: 16, height: 16 }) : '') + '</button>'; }).join('') + '</div>' +
              '</div>' +
              '<div class="fc-stage-foot"><button type="button" class="btn btn-outline btn-sm" data-fc-match-round="' + m.round + '">' + (0,__hsDeps.renderSvgIcon)('refresh-cw', { width: 14, height: 14 }) + ' Chơi lại</button><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">' + (m.round < m.totalRounds - 1 && allDone ? '<button type="button" class="btn btn-soft" data-fc-match-round="' + (m.round + 1) + '">Lượt tiếp →</button>' : '') + '<button type="button" class="btn-fc-primary" data-fc-complete-step="match:quiz">Bắt đầu quiz ' + (0,__hsDeps.renderSvgIcon)('arrow-right', { width: 17, height: 17 }) + '</button></div></div>' +
            '</section>' +
          '</div>';
        },
        renderQuiz() {
          const st = this.state();
          if (!st.quiz) this.initQuiz();
          const qz = st.quiz;
          const q = qz.questions[qz.index];
          if (!q) { st.completedSteps.quiz = true; st.screen = 'summary'; return this.renderSummary(); }
          const pct = Math.round(((qz.index + 1) / qz.questions.length) * 100);
          return '<div class="fc-shell">' +
            '<div class="fc-subnav"><button type="button" class="btn btn-outline btn-sm" data-fc-step="match">' + (0,__hsDeps.renderSvgIcon)('arrow-left', { width: 15, height: 15 }) + ' Ghép thẻ</button><span class="fc-catalog-meta tabular-nums">Câu <strong>' + (qz.index + 1) + '/' + qz.questions.length + '</strong></span></div>' +
            this.renderStepper('quiz') +
            '<section class="fc-stage-card"><div class="fc-quiz-wrap">' +
              '<div class="fc-overview-bar"><i style="width:' + pct + '%"></i></div>' +
              '<div class="fc-quiz-prompt"><small>' + (q.askEn ? 'Chọn nghĩa tiếng Việt đúng' : 'Chọn từ tiếng Anh tương ứng') + '</small><strong>' + (0,__hsDeps.escapeHtml)(q.prompt) + '</strong>' + (q.askEn ? '<button type="button" class="btn btn-soft btn-sm" data-speak-word="' + (0,__hsDeps.escapeHtml)(q.prompt) + '">' + (0,__hsDeps.renderSvgIcon)('volume-2', { width: 15, height: 15 }) + ' Nghe</button>' : '') + '</div>' +
              '<div class="fc-quiz-options">' + q.options.map((opt, oi) => { let cls = 'fc-quiz-opt'; if (qz.picked !== null) { if (opt.correct) cls += ' correct'; else if (oi === qz.picked) cls += ' wrong'; } return '<button type="button" class="' + cls + '" data-fc-quiz-opt="' + oi + '" ' + (qz.picked !== null ? 'disabled' : '') + '><span style="opacity:.55;font-weight:750">' + String.fromCharCode(65 + oi) + '.</span><span>' + (0,__hsDeps.escapeHtml)(opt.label) + '</span></button>'; }).join('') + '</div>' +
              '<div class="fc-stage-foot" style="justify-content:flex-end">' + (qz.picked !== null ? '<button type="button" class="btn-fc-primary" data-fc-quiz-next>' + (qz.index < qz.questions.length - 1 ? 'Câu tiếp theo' : 'Vào bài Test') + ' ' + (0,__hsDeps.renderSvgIcon)('arrow-right', { width: 16, height: 16 }) + '</button>' : '<span class="fc-catalog-meta">Chọn 1 đáp án để kiểm tra</span>') + '</div>' +
            '</div></section>' +
          '</div>';
        },
        /* ---------- STEP 5: TEST (KIỂM TRA: LUYỆN TỪNG CÂU & THỰC CHIẾN) ---------- */
        isExamQuestionAnswered(q, ans) {
          if (!q || !ans) return false;
          if (q.type === 'mc' || q.type === 'context') return typeof ans.picked === 'number';
          if (q.type === 'tf') return typeof ans.picked === 'boolean';
          if (q.type === 'type') return String(ans.typed || '').trim().length > 0;
          if (q.type === 'listen_type') {
            return q.dict.blanks.every(b => String((ans.dictValues && ans.dictValues[b.index]) || '').trim().length > 0);
          }
          if (q.type === 'match') {
            return q.left.every(x => !!String((ans.matchMap && ans.matchMap[x.id]) || ''));
          }
          return false;
        },
        syncExamProgressDOM() {
          const st = this.state();
          const t = st.test;
          if (!t || t.phase !== 'exam') return;
          let doneCount = 0;
          t.questions.forEach((q, qi) => {
            const done = this.isExamQuestionAnswered(q, t.examAnswers[qi]);
            if (done) doneCount++;
            const dot = document.querySelector('[data-fc-exam-jump="' + qi + '"]');
            if (dot) dot.classList.toggle('done', done);
            const card = document.getElementById('fc-exam-q-' + qi);
            if (card) {
              card.classList.toggle('answered', done);
              const lbl = card.querySelector('.fc-exam-state');
              if (lbl) lbl.textContent = done ? 'Đã trả lời' : 'Chưa trả lời';
              const clr = card.querySelector('[data-fc-exam-clear]');
              if (clr) clr.hidden = !done;
            }
          });
          const cntEl = document.getElementById('fc-exam-done-count');
          if (cntEl) cntEl.textContent = String(doneCount);
          const barEl = document.getElementById('fc-exam-progress-bar');
          if (barEl) barEl.style.width = (t.questions.length ? Math.round(doneCount / t.questions.length * 100) : 0) + '%';
          const footEl = document.getElementById('fc-exam-foot-status');
          if (footEl) footEl.textContent = doneCount === t.questions.length ? 'Bạn đã hoàn thành toàn bộ câu hỏi!' : ('Còn ' + (t.questions.length - doneCount) + ' câu chưa trả lời.');
        },
        submitExam(force) {
          const st = this.state();
          const t = st.test;
          if (!t || t.phase !== 'exam') return;
          const total = t.questions.length;
          const unanswered = t.questions.filter((q, qi) => !this.isExamQuestionAnswered(q, t.examAnswers[qi])).length;
          if (!force && unanswered > 0) {
            (0,__hsDeps.showConfirm)(
              'Nộp bài ngay?',
              'Bạn còn ' + unanswered + '/' + total + ' câu chưa trả lời. Các câu bỏ trống sẽ tính là sai.',
              () => this.submitExam(true),
              'Nộp bài'
            );
            return;
          }

          t.correctCount = 0;
          t.wrongIds = {};
          t.byType = {};
          t.review = [];

          t.questions.forEach((q, qi) => {
            const ans = t.examAnswers[qi] || {};
            let isOk = false;
            let userDisplay = '(Chưa trả lời)';
            let expectedDisplay = q.answerText || '';

            if (q.type === 'mc' || q.type === 'context') {
              const opt = typeof ans.picked === 'number' ? q.options[ans.picked] : null;
              isOk = !!(opt && opt.correct);
              userDisplay = opt ? opt.label : '(Chưa chọn)';
              const corrOpt = q.options.find(o => o.correct);
              expectedDisplay = corrOpt ? corrOpt.label : (q.answerText || '');
            } else if (q.type === 'tf') {
              if (typeof ans.picked === 'boolean') {
                isOk = ans.picked === q.isTrue;
                userDisplay = ans.picked ? 'Đúng' : 'Sai';
              }
              expectedDisplay = q.isTrue ? 'Đúng' : ('Sai (nghĩa đúng: ' + (q.trueVi || '') + ')');
            } else if (q.type === 'type') {
              const typed = String(ans.typed || '').trim();
              if (typed) userDisplay = typed;
              isOk = __hsDeps.AnswerEngine.normalizeText(typed, false, true) === __hsDeps.AnswerEngine.normalizeText(q.en, false, true);
              expectedDisplay = q.en;
            } else if (q.type === 'listen_type') {
              const vals = ans.dictValues || {};
              const { results, allOk } = this.checkDictationAnswers(q.dict, vals);
              isOk = allOk;
              userDisplay = q.dict.blanks.map(b => (vals[b.index] || '___')).join(' · ');
              expectedDisplay = q.dict.blanks.map(b => b.answer).join(' · ');
              ans.dictResults = results;
            } else if (q.type === 'match') {
              const mm = ans.matchMap || {};
              const wrongPairs = [];
              q.left.forEach(l => {
                const pickedId = mm[l.id] || '';
                if (pickedId !== l.id) {
                  wrongPairs.push(l.label);
                  t.wrongIds[l.id] = true;
                  st.weakIds[l.id] = true;
                }
                const matchedItem = q.items.find(it => it.id === l.id);
                if (matchedItem) this.touchFromFlashcard(matchedItem, pickedId === l.id);
              });
              isOk = wrongPairs.length === 0;
              userDisplay = isOk ? ('Đúng cả ' + q.left.length + ' cặp') : ('Sai ' + wrongPairs.length + '/' + q.left.length + ' cặp: ' + wrongPairs.join(', '));
              expectedDisplay = q.left.map(l => {
                const r = q.right.find(x => x.id === l.id);
                return l.label + ' → ' + (r ? r.label : '');
              }).join('; ');
            }

            if (!t.byType[q.type]) t.byType[q.type] = { ok: 0, total: 0 };
            t.byType[q.type].total++;
            if (isOk) {
              t.byType[q.type].ok++;
              t.correctCount++;
            } else if (q.item && q.item.id) {
              t.wrongIds[q.item.id] = true;
              st.weakIds[q.item.id] = true;
            }
            if (q.type !== 'match' && q.item) this.touchFromFlashcard(q.item, isOk);

            const promptText = q.type === 'context' ? q.cloze.cloze
              : q.type === 'listen_type' ? q.dict.audioText
              : q.type === 'tf' ? (q.en + ' - ' + q.shownVi)
              : q.type === 'type' ? q.vi
              : q.type === 'match' ? ('Ghép ' + q.left.length + ' cặp từ – nghĩa')
              : q.prompt;

            t.review.push({
              num: qi + 1,
              type: q.type,
              skill: q.skill,
              ok: isOk,
              prompt: promptText,
              userAnswer: userDisplay,
              expectedAnswer: expectedDisplay,
              audioText: q.type === 'listen_type' ? q.dict.audioText : (q.item && q.item.english ? q.item.english : (q.en || ''))
            });
          });

          t.examElapsedSec = t.examStartedAt ? Math.max(0, Math.round((Date.now() - t.examStartedAt) / 1000)) : (t.examElapsedSec || 0);
          t.phase = 'result';
          st.completedSteps.summary = true;
          __hsDeps.UIEngine.render();
          window.scrollTo({ top: 0, behavior: 'auto' });
        },
        renderSummary() {
          const st = this.state();
          if (!st.test) st.test = { phase: 'setup' };
          if (st.test.phase === 'exam') return this.renderTestExam();
          if (st.test.phase === 'run') return this.renderTestRun();
          if (st.test.phase === 'result') return this.renderTestResult();
          return this.renderTestSetup();
        },
        renderTestSetup() {
          const st = this.state();
          const cfg = st.testConfig;
          const mode = cfg.mode === 'exam' ? 'exam' : 'practice';
          const elig = this.getTestEligibility();
          const weakSet = new Set(Object.keys(st.weakIds || {}));
          if (st.quiz && st.quiz.wrongIds) Object.keys(st.quiz.wrongIds).forEach(k => weakSet.add(k));
          const weakCount = st.items.filter(it => weakSet.has(it.id)).length;
          const knownCount = st.items.filter(it => this.isMastered(it.id) || st.knownIds[it.id]).length;
          const activeTypes = this.TEST_TYPES.filter(t => cfg.types[t.key] && elig[t.key] > 0);
          const countChoices = [5, 10, 15, 20, 'all'];
          const maxEst = activeTypes.reduce((sum, t) => sum + elig[t.key], 0);
          const estFinal = activeTypes.length ? (cfg.count === 'all' ? Math.min(maxEst, Math.max(st.items.length, elig.match)) : Math.min(Number(cfg.count), maxEst)) : 0;

          return '<div class="fc-shell">' +
            '<div class="fc-subnav"><button type="button" class="btn btn-outline btn-sm" data-fc-step="quiz">' + (0,__hsDeps.renderSvgIcon)('arrow-left', { width: 15, height: 15 }) + ' Quiz</button><span class="fc-catalog-meta">' + (0,__hsDeps.escapeHtml)(st.deckTitle) + '</span></div>' +
            this.renderStepper('summary') +
            '<section class="fc-stage-card fc-test-setup-grid">' +
              '<div class="fc-stage-head"><div><h2>Test · Kiểm tra bài học</h2><p>Chọn hình thức làm bài, số lượng câu hỏi và các dạng kiểm tra phù hợp.</p></div>' +
                '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn btn-outline btn-sm" data-fc-test-preset="all">Chọn tất cả</button><button type="button" class="btn btn-outline btn-sm" data-fc-test-preset="listen_context">Nghe & Ngữ cảnh</button></div>' +
              '</div>' +
              '<div><p class="fc-test-group-label">Hình thức làm bài</p><div class="fc-test-mode-grid">' +
                '<button type="button" class="fc-test-mode-card ' + (mode === 'practice' ? 'active' : '') + '" data-fc-test-mode="practice">' +
                  '<span class="fc-test-mode-icon">' + (0,__hsDeps.renderSvgIcon)('layers', { width: 18, height: 18 }) + '</span>' +
                  '<span class="fc-test-mode-copy"><strong>Luyện từng câu</strong><small>Có gợi ý, hiện luôn đáp án sau mỗi câu. Bấm Enter để sang câu tiếp theo.</small></span>' +
                '</button>' +
                '<button type="button" class="fc-test-mode-card ' + (mode === 'exam' ? 'active' : '') + '" data-fc-test-mode="exam">' +
                  '<span class="fc-test-mode-icon">' + (0,__hsDeps.renderSvgIcon)('clipboard-check', { width: 18, height: 18 }) + '</span>' +
                  '<span class="fc-test-mode-copy"><strong>Test thực chiến</strong><small>Hiện toàn bộ câu hỏi trên 1 trang, không gợi ý. Nộp bài mới chấm điểm một thể.</small></span>' +
                '</button>' +
              '</div></div>' +
              '<div class="fc-test-recap">' +
                '<div class="srs-stat-card mastered"><small>Từ đã nắm vững</small><strong class="tabular-nums">' + knownCount + '/' + st.items.length + '</strong></div>' +
                '<div class="srs-stat-card due"><small>Từ cần ôn thêm</small><strong class="tabular-nums">' + weakCount + '</strong></div>' +
                '<div class="srs-stat-card"><small>Đủ dữ liệu Ngữ cảnh</small><strong class="tabular-nums">' + elig.context + '/' + st.items.length + '</strong></div>' +
              '</div>' +
              '<div><p class="fc-test-group-label">Số lượng câu hỏi</p><div class="fc-count-row">' +
                countChoices.map(c => '<button type="button" class="fc-pill-btn ' + (cfg.count === c ? 'active' : '') + '" data-fc-test-count="' + c + '">' + (c === 'all' ? 'Tất cả (' + st.items.length + ')' : c + ' câu') + '</button>').join('') +
              '</div></div>' +
              '<div><p class="fc-test-group-label">Chọn dạng câu hỏi</p><div class="fc-type-grid">' +
                this.TEST_TYPES.map(t => {
                  const available = elig[t.key] || 0;
                  const on = !!cfg.types[t.key] && available > 0;
                  return '<button type="button" class="fc-type-card ' + (on ? 'active' : '') + '" data-tone="' + t.tone + '" data-fc-test-type="' + t.key + '" ' + (available === 0 ? 'disabled' : '') + '>' +
                    '<span class="fc-type-icon">' + (0,__hsDeps.renderSvgIcon)(t.icon, { width: 17, height: 17 }) + '</span>' +
                    '<span class="fc-type-copy"><strong>' + (0,__hsDeps.escapeHtml)(t.label) + '</strong><small>' + (0,__hsDeps.escapeHtml)(t.desc) + '</small><span class="fc-type-meta">' + (available > 0 ? available + (t.key === 'match' ? ' lượt ghép khả dụng' : ' từ khả dụng') : 'Không đủ dữ liệu') + '</span></span>' +
                    (on ? '<span class="fc-type-check">' + (0,__hsDeps.renderSvgIcon)('check-circle-2', { width: 17, height: 17 }) + '</span>' : '') +
                  '</button>';
                }).join('') +
              '</div></div>' +
              '<div class="fc-test-options-row">' +
                '<label class="fc-check-label"><input type="checkbox" id="fc-test-weak-only" ' + (cfg.prioritizeWeak ? 'checked' : '') + '><span>Ưu tiên từ chưa nhớ / trả lời sai</span></label>' +
                '<span class="fc-catalog-meta">' + (estFinal > 0 ? 'Dự kiến: <strong>' + estFinal + '</strong> câu' : 'Hãy chọn ít nhất 1 dạng câu') + '</span>' +
              '</div>' +
              '<div class="fc-stage-foot">' +
                '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
                  '<button type="button" class="btn btn-soft" data-fc-to-recall>' + (0,__hsDeps.renderSvgIcon)('repeat', { width: 15, height: 15 }) + ' Henglish Recall</button>' +
                  '<button type="button" class="btn btn-outline" data-fc-back>Về danh sách bài</button>' +
                '</div>' +
                '<button type="button" class="btn-fc-primary" data-fc-test-start ' + (!activeTypes.length ? 'disabled' : '') + '>' + (mode === 'exam' ? 'Bắt đầu Test thực chiến' : 'Bắt đầu Luyện từng câu') + ' ' + (0,__hsDeps.renderSvgIcon)('arrow-right', { width: 17, height: 17 }) + '</button>' +
              '</div>' +
            '</section>' +
          '</div>';
        },
        renderTestExam() {
          const st = this.state();
          const t = st.test;
          const total = t.questions.length;
          let doneCount = 0;
          t.questions.forEach((q, qi) => { if (this.isExamQuestionAnswered(q, t.examAnswers[qi])) doneCount++; });
          const pct = total ? Math.round(doneCount / total * 100) : 0;

          const dots = t.questions.map((q, qi) => {
            const done = this.isExamQuestionAnswered(q, t.examAnswers[qi]);
            return '<button type="button" class="fc-exam-dot ' + (done ? 'done' : '') + '" data-fc-exam-jump="' + qi + '">' + (qi + 1) + '</button>';
          }).join('');

          const cards = t.questions.map((q, qi) => {
            const ans = t.examAnswers[qi] || {};
            const done = this.isExamQuestionAnswered(q, ans);
            let body = '';

            if (q.type === 'mc') {
              body = '<div class="fc-quiz-prompt"><small>' + (q.askEn ? 'Chọn nghĩa tiếng Việt đúng' : 'Chọn từ tiếng Anh tương ứng') + '</small><strong>' + (0,__hsDeps.escapeHtml)(q.prompt) + '</strong>' +
                (q.askEn ? '<button type="button" class="btn btn-soft btn-sm" data-speak-word="' + (0,__hsDeps.escapeHtml)(q.prompt) + '">' + (0,__hsDeps.renderSvgIcon)('volume-2', { width: 15, height: 15 }) + ' Nghe</button>' : '') + '</div>' +
                '<div class="fc-quiz-options">' + q.options.map((opt, oi) =>
                  '<button type="button" class="fc-quiz-opt ' + (ans.picked === oi ? 'selected' : '') + '" data-fc-exam-opt="' + qi + ':' + oi + '">' +
                    '<span style="opacity:.55;font-weight:750">' + String.fromCharCode(65 + oi) + '.</span><span>' + (0,__hsDeps.escapeHtml)(opt.label) + '</span>' +
                  '</button>'
                ).join('') + '</div>';
            } else if (q.type === 'tf') {
              body = '<div class="fc-tf-pair"><span class="fc-tf-divider">Cặp từ – nghĩa này Đúng hay Sai?</span><strong>' + (0,__hsDeps.escapeHtml)(q.en) + '</strong><span class="fc-tf-divider">nghĩa là</span><div class="fc-tf-meaning">' + (0,__hsDeps.escapeHtml)(q.shownVi) + '</div><div><button type="button" class="btn btn-soft btn-sm" data-speak-word="' + (0,__hsDeps.escapeHtml)(q.en) + '">' + (0,__hsDeps.renderSvgIcon)('volume-2', { width: 15, height: 15 }) + ' Nghe từ</button></div></div>' +
                '<div class="fc-tf-row">' +
                  '<button type="button" class="fc-tf-btn ' + (ans.picked === true ? 'selected' : '') + '" data-fc-exam-tf="' + qi + ':true">' + (0,__hsDeps.renderSvgIcon)('check', { width: 18, height: 18 }) + ' Đúng</button>' +
                  '<button type="button" class="fc-tf-btn ' + (ans.picked === false ? 'selected' : '') + '" data-fc-exam-tf="' + qi + ':false">' + (0,__hsDeps.renderSvgIcon)('x', { width: 18, height: 18 }) + ' Sai</button>' +
                '</div>';
            } else if (q.type === 'type') {
              body = '<div class="fc-quiz-prompt"><small>Gõ từ tiếng Anh tương ứng với nghĩa</small><strong>' + (0,__hsDeps.escapeHtml)(q.vi) + '</strong></div>' +
                '<input type="text" class="srs-type-input" style="width:100%" data-fc-exam-type="' + qi + '" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" placeholder="Nhập đáp án của bạn..." value="' + (0,__hsDeps.escapeHtml)(ans.typed || '') + '">';
            } else if (q.type === 'context') {
              const pickedOpt = typeof ans.picked === 'number' ? q.options[ans.picked] : null;
              body = '<div class="fc-context-box">' + (0,__hsDeps.escapeHtml)(q.cloze.before) + '<span class="fc-blank-slot">' + (0,__hsDeps.escapeHtml)(pickedOpt ? pickedOpt.label : '______') + '</span>' + (0,__hsDeps.escapeHtml)(q.cloze.after) + '</div>' +
                '<div class="fc-quiz-options">' + q.options.map((opt, oi) =>
                  '<button type="button" class="fc-quiz-opt ' + (ans.picked === oi ? 'selected' : '') + '" data-fc-exam-opt="' + qi + ':' + oi + '">' +
                    '<span style="opacity:.55;font-weight:750">' + String.fromCharCode(65 + oi) + '.</span><span>' + (0,__hsDeps.escapeHtml)(opt.label) + '</span>' +
                  '</button>'
                ).join('') + '</div>';
            } else if (q.type === 'listen_type') {
              body = '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">' +
                  this.renderAudioBtns(q.dict.audioText) +
                  '<span class="fc-catalog-meta">Điền <strong>' + q.dict.blanks.length + '</strong> từ còn thiếu</span>' +
                '</div>' +
                this.renderDictationInputs(q.dict, ans.dictValues || {}, null, 'exam-' + qi, 'data-fc-exam-q="' + qi + '"');
            } else if (q.type === 'match') {
              const mm = ans.matchMap || {};
              body = '<span class="fc-catalog-meta">Chọn nghĩa tương ứng cho từng từ (có thể thay đổi trước khi nộp bài):</span>' +
                '<div class="fc-exam-match-list">' + q.left.map(l => {
                  const chosenId = mm[l.id] || '';
                  return '<div class="fc-exam-match-row">' +
                    '<span class="fc-exam-match-word">' + (0,__hsDeps.escapeHtml)(l.label) + '</span>' +
                    '<select class="fc-exam-select" data-fc-exam-match="' + qi + ':' + (0,__hsDeps.escapeHtml)(l.id) + '" aria-label="Chọn nghĩa cho ' + (0,__hsDeps.escapeHtml)(l.label) + '">' +
                      '<option value="">- Chọn nghĩa -</option>' +
                      q.right.map(r => '<option value="' + (0,__hsDeps.escapeHtml)(r.id) + '" ' + (chosenId === r.id ? 'selected' : '') + '>' + (0,__hsDeps.escapeHtml)(r.label) + '</option>').join('') +
                    '</select>' +
                  '</div>';
                }).join('') + '</div>';
            }

            const clearLabel = (q.type === 'type' || q.type === 'listen_type') ? 'Xóa ô' : 'Bỏ chọn';
            return '<article id="fc-exam-q-' + qi + '" class="fc-exam-card ' + (done ? 'answered' : '') + '">' +
              '<div class="fc-exam-card-head">' +
                '<span class="fc-exam-num"><span>CÂU ' + (qi + 1) + '/' + total + '</span><span class="fc-skill-badge" data-skill="' + (0,__hsDeps.escapeHtml)(q.skill) + '">' + (0,__hsDeps.escapeHtml)(this.typeLabel(q.type)) + '</span></span>' +
                '<div class="fc-exam-head-right">' +
                  '<button type="button" class="fc-exam-clear-btn" data-fc-exam-clear="' + qi + '"' + (done ? '' : ' hidden') + '>' + (0,__hsDeps.renderSvgIcon)('rotate-ccw', { width: 12, height: 12 }) + '<span>' + clearLabel + '</span></button>' +
                  '<span class="fc-exam-state">' + (done ? 'Đã trả lời' : 'Chưa trả lời') + '</span>' +
                '</div>' +
              '</div>' +
              body +
            '</article>';
          }).join('');

          const elapsed = t.examStartedAt ? Math.max(0, Math.floor((Date.now() - t.examStartedAt) / 1000)) : 0;
          return '<div class="fc-shell">' +
            '<div class="fc-subnav"><button type="button" class="btn btn-outline btn-sm" data-fc-test-setup>' + (0,__hsDeps.renderSvgIcon)('arrow-left', { width: 15, height: 15 }) + ' Cấu hình lại</button><span class="fc-catalog-meta"><strong>Test thực chiến</strong> · Không gợi ý</span></div>' +
            this.renderStepper('summary') +
            '<div class="fc-exam-sticky">' +
              '<div class="fc-exam-sticky-top">' +
                '<div class="fc-exam-progress-copy"><span>Đã trả lời: <strong id="fc-exam-done-count" class="tabular-nums">' + doneCount + '</strong>/<strong>' + total + '</strong> câu</span></div>' +
                '<div class="fc-exam-sticky-actions">' +
                  '<span id="fc-exam-timer" class="fc-exam-timer tabular-nums" title="Thời gian làm bài">' + (0,__hsDeps.renderSvgIcon)('clock', { width: 13, height: 13 }) + '<span>' + this.formatStopwatch(elapsed) + '</span></span>' +
                  '<button type="button" class="fc-exam-reset-btn" data-fc-exam-reset title="Xóa toàn bộ đáp án để làm lại từ đầu">' + (0,__hsDeps.renderSvgIcon)('rotate-ccw', { width: 13, height: 13 }) + '<span>Làm lại từ đầu</span></button>' +
                  '<button type="button" class="btn-fc-primary" data-fc-exam-submit>' + (0,__hsDeps.renderSvgIcon)('clipboard-check', { width: 16, height: 16 }) + ' Nộp bài</button>' +
                '</div>' +
              '</div>' +
              '<div class="fc-overview-bar"><i id="fc-exam-progress-bar" style="width:' + pct + '%"></i></div>' +
              '<div class="fc-exam-dots" aria-label="Nhảy nhanh tới câu hỏi">' + dots + '</div>' +
            '</div>' +
            '<div class="fc-exam-list">' + cards + '</div>' +
            '<div class="fc-exam-submit-bar">' +
              '<div><strong>Sẵn sàng nộp bài?</strong><small id="fc-exam-foot-status">' + (doneCount === total ? 'Bạn đã hoàn thành toàn bộ câu hỏi!' : ('Còn ' + (total - doneCount) + ' câu chưa trả lời.')) + '</small></div>' +
              '<button type="button" class="btn-fc-primary" data-fc-exam-submit>' + (0,__hsDeps.renderSvgIcon)('clipboard-check', { width: 17, height: 17 }) + ' Nộp bài & xem điểm</button>' +
            '</div>' +
          '</div>';
        },
        renderTestRun() {
          const st = this.state();
          const t = st.test;
          const q = t.questions[t.index];
          if (!q) { t.phase = 'result'; st.completedSteps.summary = true; return this.renderTestResult(); }
          const pct = Math.round(((t.index + 1) / t.questions.length) * 100);
          let body = '';

          if (q.type === 'mc') {
            body = '<div class="fc-quiz-prompt"><small>' + (q.askEn ? 'Chọn nghĩa tiếng Việt đúng' : 'Chọn từ tiếng Anh tương ứng') + '</small><strong>' + (0,__hsDeps.escapeHtml)(q.prompt) + '</strong>' +
              (q.askEn ? '<button type="button" class="btn btn-soft btn-sm" data-speak-word="' + (0,__hsDeps.escapeHtml)(q.prompt) + '">' + (0,__hsDeps.renderSvgIcon)('volume-2', { width: 15, height: 15 }) + ' Nghe</button>' : '') + '</div>' +
              '<div class="fc-quiz-options">' + q.options.map((opt, oi) => {
                let cls = 'fc-quiz-opt';
                if (t.answered) { if (opt.correct) cls += ' correct'; else if (oi === t.picked) cls += ' wrong'; }
                return '<button type="button" class="' + cls + '" data-fc-test-opt="' + oi + '" ' + (t.answered ? 'disabled' : '') + '><span style="opacity:.55;font-weight:750">' + String.fromCharCode(65 + oi) + '.</span><span>' + (0,__hsDeps.escapeHtml)(opt.label) + '</span></button>';
              }).join('') + '</div>';
          } else if (q.type === 'tf') {
            body = '<div class="fc-tf-pair"><span class="fc-tf-divider">Cặp từ – nghĩa này Đúng hay Sai?</span><strong>' + (0,__hsDeps.escapeHtml)(q.en) + '</strong><span class="fc-tf-divider">nghĩa là</span><div class="fc-tf-meaning">' + (0,__hsDeps.escapeHtml)(q.shownVi) + '</div><div><button type="button" class="btn btn-soft btn-sm" data-speak-word="' + (0,__hsDeps.escapeHtml)(q.en) + '">' + (0,__hsDeps.renderSvgIcon)('volume-2', { width: 15, height: 15 }) + ' Nghe từ</button></div></div>' +
              '<div class="fc-tf-row">' +
                '<button type="button" class="fc-tf-btn ' + (t.answered ? (q.isTrue ? 'correct' : (t.picked === true ? 'wrong' : '')) : '') + '" data-fc-test-tf="true" ' + (t.answered ? 'disabled' : '') + '>' + (0,__hsDeps.renderSvgIcon)('check', { width: 18, height: 18 }) + ' Đúng</button>' +
                '<button type="button" class="fc-tf-btn ' + (t.answered ? (!q.isTrue ? 'correct' : (t.picked === false ? 'wrong' : '')) : '') + '" data-fc-test-tf="false" ' + (t.answered ? 'disabled' : '') + '>' + (0,__hsDeps.renderSvgIcon)('x', { width: 18, height: 18 }) + ' Sai</button>' +
              '</div>';
          } else if (q.type === 'type') {
            body = '<div class="fc-quiz-prompt"><small>Gõ từ tiếng Anh tương ứng với nghĩa</small><strong>' + (0,__hsDeps.escapeHtml)(q.vi) + '</strong>' + (q.cloze ? '<span style="font-size:13.5px;color:var(--muted);max-width:52ch;line-height:1.5">' + (0,__hsDeps.escapeHtml)(q.cloze.cloze) + '</span>' : '') + '</div>' +
              (!t.answered
                ? '<div class="srs-type-row"><input id="fc-test-type-input" class="srs-type-input" type="text" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" placeholder="Nhập từ tiếng Anh..." value="' + (0,__hsDeps.escapeHtml)(t.typed || '') + '"><button type="button" class="btn-fc-primary" data-fc-test-check-type>Kiểm tra</button></div>' +
                  '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn btn-outline btn-sm" data-fc-test-hint>' + (0,__hsDeps.renderSvgIcon)('lightbulb', { width: 14, height: 14 }) + ' ' + (t.hintShown ? (0,__hsDeps.escapeHtml)(q.hint) : 'Gợi ý chữ cái') + '</button></div>'
                : '');
          } else if (q.type === 'context') {
            const filledWord = t.answered ? (q.answerText || '______') : '______';
            const slotCls = 'fc-blank-slot' + (t.answered && !t.isCorrect ? ' wrong' : '');
            body = '<div class="fc-context-box">' + (0,__hsDeps.escapeHtml)(q.cloze.before) + '<span class="' + slotCls + '">' + (0,__hsDeps.escapeHtml)(filledWord) + '</span>' + (0,__hsDeps.escapeHtml)(q.cloze.after) + '</div>' +
              (q.item.vietnamese && t.hintShown ? '<div style="font-size:13.5px;color:var(--muted)">Nghĩa câu: ' + (0,__hsDeps.escapeHtml)(q.item.vietnamese) + '</div>' : (!t.answered && q.item.vietnamese ? '<div><button type="button" class="btn btn-outline btn-sm" data-fc-test-hint>' + (0,__hsDeps.renderSvgIcon)('lightbulb', { width: 14, height: 14 }) + ' Xem nghĩa tiếng Việt</button></div>' : '')) +
              '<div class="fc-quiz-options">' + q.options.map((opt, oi) => {
                let cls = 'fc-quiz-opt';
                if (t.answered) { if (opt.correct) cls += ' correct'; else if (oi === t.picked) cls += ' wrong'; }
                return '<button type="button" class="' + cls + '" data-fc-test-opt="' + oi + '" ' + (t.answered ? 'disabled' : '') + '><span style="opacity:.55;font-weight:750">' + String.fromCharCode(65 + oi) + '.</span><span>' + (0,__hsDeps.escapeHtml)(opt.label) + '</span></button>';
              }).join('') + '</div>';
          } else if (q.type === 'listen_type') {
            body = '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">' +
                this.renderAudioBtns(q.dict.audioText) +
                '<span class="fc-catalog-meta">Điền <strong>' + q.dict.blanks.length + '</strong> từ còn thiếu</span>' +
              '</div>' +
              this.renderDictationInputs(q.dict, t.dictValues, t.dictResults, 'test') +
              (!t.answered
                ? '<div style="display:flex;justify-content:flex-end"><button type="button" class="btn-fc-primary" data-fc-test-check-dict>Kiểm tra đáp án</button></div>'
                : '');
          } else if (q.type === 'match') {
            const matchedCount = Object.keys(q.matched).length;
            body = '<div class="fc-match-head"><span class="fc-catalog-meta">Ghép đúng từng từ bên trái với nghĩa bên phải</span><div class="fc-match-count tabular-nums"><strong>' + matchedCount + '/' + q.left.length + '</strong> đã ghép</div></div>' +
              '<div class="fc-match-grid">' +
                '<div class="fc-match-col"><span class="fc-match-col-label">Từ</span>' + q.left.map(x => { const matched = !!q.matched[x.id], sel = q.selectedLeft === x.id, wrong = q.wrongLeft === x.id; return '<button type="button" class="fc-match-tile ' + (matched ? 'matched' : sel ? 'selected' : wrong ? 'wrong' : '') + '" data-fc-test-match-left="' + (0,__hsDeps.escapeHtml)(x.id) + '" ' + (matched ? 'disabled' : '') + '><span>' + (0,__hsDeps.escapeHtml)(x.label) + '</span>' + (matched ? (0,__hsDeps.renderSvgIcon)('check', { width: 16, height: 16 }) : '') + '</button>'; }).join('') + '</div>' +
                '<div class="fc-match-col"><span class="fc-match-col-label">Nghĩa</span>' + q.right.map(x => { const matched = !!q.matched[x.id], sel = q.selectedRight === x.id, wrong = q.wrongRight === x.id; return '<button type="button" class="fc-match-tile ' + (matched ? 'matched' : sel ? 'selected' : wrong ? 'wrong' : '') + '" data-fc-test-match-right="' + (0,__hsDeps.escapeHtml)(x.id) + '" ' + (matched ? 'disabled' : '') + '><span>' + (0,__hsDeps.escapeHtml)(x.label) + '</span>' + (matched ? (0,__hsDeps.renderSvgIcon)('check', { width: 16, height: 16 }) : '') + '</button>'; }).join('') + '</div>' +
              '</div>';
          }

          const feedback = t.answered
            ? '<div class="fc-feedback-box ' + (t.isCorrect ? 'ok' : 'bad') + '">' +
                '<div class="fc-feedback-title">' + (0,__hsDeps.renderSvgIcon)(t.isCorrect ? 'check-circle-2' : 'alert-circle', { width: 18, height: 18 }) + (t.isCorrect ? 'Chính xác!' : 'Chưa đúng - xem lại nhé') + '</div>' +
                (q.type !== 'match' && q.answerText ? '<div style="font-size:14px;color:var(--ink)">Đáp án đúng: <strong>' + (0,__hsDeps.escapeHtml)(q.answerText) + '</strong></div>' : '') +
                (q.type !== 'match' && q.item && q.item.english ? '<div style="font-size:13.5px;color:var(--ink)">' + (0,__hsDeps.escapeHtml)(q.item.english) + ' <button type="button" class="btn btn-outline btn-sm" style="min-height:28px;padding:2px 8px;margin-left:6px" data-fc-speak-text="' + (0,__hsDeps.escapeHtml)(q.item.english) + '" data-fc-speak-rate="1">' + (0,__hsDeps.renderSvgIcon)('volume-2', { width: 13, height: 13 }) + ' Nghe</button></div>' : '') +
                (q.type !== 'match' && q.item && q.item.vietnamese ? '<div style="font-size:13px;color:var(--muted)">' + (0,__hsDeps.escapeHtml)(q.item.vietnamese) + '</div>' : '') +
              '</div>'
            : '';

          return '<div class="fc-shell">' +
            '<div class="fc-subnav"><button type="button" class="btn btn-outline btn-sm" data-fc-test-setup>' + (0,__hsDeps.renderSvgIcon)('arrow-left', { width: 15, height: 15 }) + ' Cấu hình lại</button><span class="fc-catalog-meta tabular-nums">Luyện từng câu · <strong>' + (t.index + 1) + '/' + t.questions.length + '</strong></span></div>' +
            this.renderStepper('summary') +
            '<section class="fc-stage-card"><div class="fc-quiz-wrap">' +
              '<div class="fc-overview-bar"><i style="width:' + pct + '%"></i></div>' +
              '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">' +
                '<span class="fc-skill-badge" data-skill="' + (0,__hsDeps.escapeHtml)(q.skill) + '">' + (0,__hsDeps.escapeHtml)(this.skillLabel(q.skill) + ' · ' + this.typeLabel(q.type)) + '</span>' +
                '<span class="fc-catalog-meta tabular-nums">Đúng: <strong>' + t.correctCount + '</strong></span>' +
              '</div>' +
              body +
              feedback +
              '<div class="fc-stage-foot" style="justify-content:space-between">' +
                (t.answered ? '<span class="fc-exam-key-hint">Nhấn <kbd>Enter</kbd> để sang câu tiếp</span>' : '<span class="fc-catalog-meta">' + (q.type === 'match' ? 'Ghép hết các cặp để tiếp tục' : 'Hoàn thành câu trả lời để kiểm tra') + '</span>') +
                (t.answered ? '<button type="button" class="btn-fc-primary" data-fc-test-next>' + (t.index < t.questions.length - 1 ? 'Câu tiếp theo' : 'Xem kết quả Test') + ' ' + (0,__hsDeps.renderSvgIcon)('arrow-right', { width: 16, height: 16 }) + '</button>' : '') +
              '</div>' +
            '</div></section>' +
          '</div>';
        },
        renderTestResult() {
          const st = this.state();
          const t = st.test;
          const total = t.questions ? t.questions.length : 0;
          const pct = total ? Math.round((t.correctCount / total) * 100) : 0;
          const wrongIds = Object.keys(t.wrongIds || {});
          const wrongItems = st.items.filter(it => wrongIds.includes(it.id));
          const typeCards = Object.entries(t.byType || {}).map(([k, stat]) => {
            const p = stat.total ? Math.round((stat.ok / stat.total) * 100) : 0;
            return '<div class="fc-breakdown-card"><div class="fc-breakdown-top"><strong>' + (0,__hsDeps.escapeHtml)(this.typeLabel(k)) + '</strong><span class="tabular-nums">' + stat.ok + '/' + stat.total + ' (' + p + '%)</span></div><div class="fc-overview-bar"><i style="width:' + p + '%"></i></div></div>';
          }).join('');
          const reviewHtml = (t.review && t.review.length)
            ? '<div><h3 style="margin:0 0 10px;font-size:15px">Xem lại chi tiết toàn bộ ' + t.review.length + ' câu</h3><div class="fc-exam-review-list">' +
                t.review.map(r =>
                  '<div class="fc-exam-review-card ' + (r.ok ? 'ok' : 'bad') + '">' +
                    '<div class="fc-exam-review-head">' +
                      '<span class="fc-exam-review-title">' + (0,__hsDeps.renderSvgIcon)(r.ok ? 'check-circle-2' : 'alert-circle', { width: 16, height: 16 }) + 'Câu ' + r.num + ' · ' + (0,__hsDeps.escapeHtml)(this.typeLabel(r.type)) + '</span>' +
                      (r.audioText ? '<button type="button" class="fc-audio-circle" style="width:32px;height:32px" data-fc-speak-text="' + (0,__hsDeps.escapeHtml)(r.audioText) + '" data-fc-speak-rate="1" aria-label="Nghe lại">' + (0,__hsDeps.renderSvgIcon)('volume-2', { width: 14, height: 14 }) + '</button>' : '') +
                    '</div>' +
                    '<div class="fc-exam-review-meta muted">' + (0,__hsDeps.escapeHtml)(r.prompt) + '</div>' +
                    '<div class="fc-exam-review-meta">Bạn trả lời: <strong style="color:' + (r.ok ? 'var(--p)' : 'var(--bad)') + '">' + (0,__hsDeps.escapeHtml)(r.userAnswer) + '</strong></div>' +
                    (!r.ok ? '<div class="fc-exam-review-meta">Đáp án đúng: <strong style="color:var(--p)">' + (0,__hsDeps.escapeHtml)(r.expectedAnswer) + '</strong></div>' : '') +
                  '</div>'
                ).join('') +
              '</div></div>'
            : '';

          return '<div class="fc-shell">' +
            '<div class="fc-subnav"><button type="button" class="btn btn-outline btn-sm" data-fc-back>' + (0,__hsDeps.renderSvgIcon)('arrow-left', { width: 15, height: 15 }) + ' Chọn bài học khác</button></div>' +
            this.renderStepper('summary') +
            '<section class="fc-stage-card">' +
              '<div class="fc-stage-head"><div><h2>Kết quả ' + (t.mode === 'exam' ? 'Test thực chiến' : 'bài Test') + '</h2><p>' + (0,__hsDeps.escapeHtml)(st.deckTitle) + ' · Hoàn thành ' + total + ' câu hỏi.</p></div><div class="fc-skill-badge" data-skill="vocab">' + (0,__hsDeps.renderSvgIcon)('award', { width: 14, height: 14 }) + ' Điểm: ' + pct + '%</div></div>' +
              '<div class="fc-summary-grid">' +
                '<div class="srs-stat-card mastered"><small>Số câu đúng</small><strong class="tabular-nums">' + t.correctCount + '/' + total + '</strong></div>' +
                '<div class="srs-stat-card"><small>Độ chính xác</small><strong class="tabular-nums">' + pct + '%</strong></div>' +
                '<div class="srs-stat-card due"><small>Từ cần ôn thêm</small><strong class="tabular-nums">' + wrongItems.length + '</strong></div>' +
                (t.mode === 'exam' ? '<div class="srs-stat-card"><small>Thời gian làm</small><strong class="tabular-nums">' + this.formatStopwatch(t.examElapsedSec || 0) + '</strong></div>' : '') +
              '</div>' +
              (typeCards ? '<div><h3 style="margin:0 0 10px;font-size:15px">Chi tiết theo dạng câu hỏi</h3><div class="fc-breakdown-grid">' + typeCards + '</div></div>' : '') +
              reviewHtml +
              (wrongItems.length
                ? '<div><h3 style="margin:0 0 10px;font-size:15px">Từ làm sai / cần ôn lại</h3><div class="fc-weak-list">' + wrongItems.map(it => {
                    const g = (0,__hsDeps.splitVocabGloss)(it.phrase);
                    return '<div class="fc-weak-row"><div><strong style="color:var(--ink)">' + (0,__hsDeps.escapeHtml)(g.en || it.phrase) + '</strong> <span style="color:var(--muted)">- ' + (0,__hsDeps.escapeHtml)(g.vi || it.vietnamese || '') + '</span></div><button type="button" class="fc-audio-circle" data-speak-word="' + (0,__hsDeps.escapeHtml)(g.en || it.phrase) + '">' + (0,__hsDeps.renderSvgIcon)('volume-2', { width: 15, height: 15 }) + '</button></div>';
                  }).join('') + '</div></div>'
                : '<div class="study-info">Xuất sắc! Bạn trả lời đúng toàn bộ bài Test mà không có lỗi sai nào.</div>') +
              '<div class="fc-stage-foot">' +
                '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
                  (wrongItems.length ? '<button type="button" class="btn btn-outline" data-fc-retry-test-weak>' + (0,__hsDeps.renderSvgIcon)('rotate-ccw', { width: 15, height: 15 }) + ' Ôn lại ' + wrongItems.length + ' từ sai</button>' : '') +
                  '<button type="button" class="btn btn-outline" data-fc-test-setup>' + (0,__hsDeps.renderSvgIcon)('sliders-horizontal', { width: 15, height: 15 }) + ' Tạo Test mới</button>' +
                  '<button type="button" class="btn btn-soft" data-fc-to-recall>' + (0,__hsDeps.renderSvgIcon)('repeat', { width: 15, height: 15 }) + ' Luyện Henglish Recall</button>' +
                '</div>' +
                '<button type="button" class="btn-fc-primary" data-fc-back>Hoàn thành bài học ' + (0,__hsDeps.renderSvgIcon)('check', { width: 17, height: 17 }) + '</button>' +
              '</div>' +
            '</section>' +
          '</div>';
        },
        /* ---------- HENGLISH RECALL (MULTI-MODE SRS) ---------- */
        renderRecallSession() {
          const st = this.state();
          const rc = st.recall;
          if (!rc || !rc.queue.length || rc.index >= rc.queue.length) {
            if (rc && rc.queue.length && rc.index >= rc.queue.length) this.clearRecallSession();
            const bs = (rc && rc.bySkill) || {};
            const skillCards = ['vocab', 'grammar', 'listening'].map(k => {
              const s = bs[k] || { ok: 0, total: 0 };
              if (!s.total) return '';
              const p = Math.round((s.ok / s.total) * 100);
              return '<div class="fc-breakdown-card"><div class="fc-breakdown-top"><strong>' + this.skillLabel(k) + '</strong><span class="tabular-nums">' + s.ok + '/' + s.total + ' (' + p + '%)</span></div><div class="fc-overview-bar"><i style="width:' + p + '%"></i></div></div>';
            }).join('');
            return '<div class="fc-shell">' +
              '<div class="fc-subnav"><button type="button" class="btn btn-outline btn-sm" data-fc-back>' + (0,__hsDeps.renderSvgIcon)('arrow-left', { width: 15, height: 15 }) + ' Chọn bài học</button></div>' +
              '<section class="srs-prompt-card" style="text-align:center">' +
                '<div class="srs-reminder-icon" style="margin:0 auto">' + (0,__hsDeps.renderSvgIcon)('check-circle-2', { width: 24, height: 24 }) + '</div>' +
                '<h2 style="margin:0;font-family:var(--font-display);font-size:24px">Hoàn thành phiên Henglish Recall!</h2>' +
                '<p style="margin:0;color:var(--muted)">Bạn đã ôn <strong>' + (rc ? rc.reviewed : 0) + '</strong> từ. Lịch nhắc ôn kế tiếp đã được lưu và sẽ hiện thông báo trên Tổng quan khi đến hạn.</p>' +
                (skillCards ? '<div class="fc-breakdown-grid" style="text-align:left">' + skillCards + '</div>' : '') +
                '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:6px"><button type="button" class="btn btn-outline" data-route="home">Về Tổng quan</button><button type="button" class="btn-fc-primary" data-fc-back>Chọn bài khác ' + (0,__hsDeps.renderSvgIcon)('arrow-right', { width: 16, height: 16 }) + '</button></div>' +
              '</section>' +
            '</div>';
          }
          const it = rc.queue[rc.index];
          const ch = rc.challenge || this.buildRecallChallenge(it, rc.pool || this.getDistractorPool(rc.queue), rc.index);
          rc.challenge = ch;
          const g = (0,__hsDeps.splitVocabGloss)(it.phrase);
          const en = g.en || it.phrase;
          const rec = this.getRecord(it.id);
          const pct = Math.round((rc.index / rc.queue.length) * 100);
          const intervals = [1, 2, 3, 4].map(q => this.formatInterval(this.computeNextSRS(rec, q).intervalDays));
          const qLabels = ['Quên', 'Khó', 'Tốt', 'Dễ'];
          const selectedGrade = rc.selectedGrade || (rc.checked === true ? 3 : rc.checked === false ? 2 : 1);

          let interactionHtml = '';
          if (ch.type === 'type') {
            interactionHtml = '<h2 style="margin:0;font-family:var(--font-display);font-size:clamp(22px,3vw,30px);color:var(--ink)">' + (0,__hsDeps.escapeHtml)(ch.vi || 'Gõ lại từ tiếng Anh tương ứng') + '</h2>' +
              (ch.cloze ? '<div class="srs-cloze">' + (0,__hsDeps.escapeHtml)(ch.cloze.cloze) + '</div>' : '') +
              (!rc.revealed
                ? '<div class="srs-type-row"><input id="srs-type-input" class="srs-type-input" type="text" autocomplete="off" spellcheck="false" placeholder="Gõ từ tiếng Anh để kiểm tra trí nhớ..." value="' + (0,__hsDeps.escapeHtml)(rc.typed || '') + '"><button type="button" class="btn-fc-primary" data-srs-reveal>Kiểm tra</button></div>' +
                  '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn btn-outline btn-sm" data-srs-hint>' + (0,__hsDeps.renderSvgIcon)('lightbulb', { width: 14, height: 14 }) + ' ' + (rc.hintShown ? (0,__hsDeps.escapeHtml)(ch.hint) : 'Gợi ý chữ cái') + '</button></div>'
                : '');
          } else if (ch.type === 'mc') {
            interactionHtml = '<div class="fc-quiz-prompt"><small>' + (ch.askEn ? 'Chọn nghĩa tiếng Việt đúng' : 'Chọn từ tiếng Anh tương ứng') + '</small><strong>' + (0,__hsDeps.escapeHtml)(ch.prompt) + '</strong>' +
              (ch.askEn ? '<button type="button" class="btn btn-soft btn-sm" data-speak-word="' + (0,__hsDeps.escapeHtml)(ch.prompt) + '">' + (0,__hsDeps.renderSvgIcon)('volume-2', { width: 15, height: 15 }) + ' Nghe</button>' : '') + '</div>' +
              '<div class="fc-quiz-options">' + ch.options.map((opt, oi) => {
                let cls = 'fc-quiz-opt';
                if (rc.revealed) { if (opt.correct) cls += ' correct'; else if (oi === rc.picked) cls += ' wrong'; }
                return '<button type="button" class="' + cls + '" data-srs-opt="' + oi + '" ' + (rc.revealed ? 'disabled' : '') + '><span style="opacity:.55;font-weight:750">' + String.fromCharCode(65 + oi) + '.</span><span>' + (0,__hsDeps.escapeHtml)(opt.label) + '</span></button>';
              }).join('') + '</div>';
          } else if (ch.type === 'tf') {
            interactionHtml = '<div class="fc-tf-pair"><span class="fc-tf-divider">Cặp từ – nghĩa này Đúng hay Sai?</span><strong>' + (0,__hsDeps.escapeHtml)(ch.en) + '</strong><span class="fc-tf-divider">nghĩa là</span><div class="fc-tf-meaning">' + (0,__hsDeps.escapeHtml)(ch.shownVi) + '</div><div><button type="button" class="btn btn-soft btn-sm" data-speak-word="' + (0,__hsDeps.escapeHtml)(ch.en) + '">' + (0,__hsDeps.renderSvgIcon)('volume-2', { width: 15, height: 15 }) + ' Nghe từ</button></div></div>' +
              '<div class="fc-tf-row">' +
                '<button type="button" class="fc-tf-btn ' + (rc.revealed ? (ch.isTrue ? 'correct' : (rc.picked === true ? 'wrong' : '')) : '') + '" data-srs-tf="true" ' + (rc.revealed ? 'disabled' : '') + '>' + (0,__hsDeps.renderSvgIcon)('check', { width: 18, height: 18 }) + ' Đúng</button>' +
                '<button type="button" class="fc-tf-btn ' + (rc.revealed ? (!ch.isTrue ? 'correct' : (rc.picked === false ? 'wrong' : '')) : '') + '" data-srs-tf="false" ' + (rc.revealed ? 'disabled' : '') + '>' + (0,__hsDeps.renderSvgIcon)('x', { width: 18, height: 18 }) + ' Sai</button>' +
              '</div>';
          } else if (ch.type === 'context') {
            const filledWord = rc.revealed ? ch.answerText : '______';
            const slotCls = 'fc-blank-slot' + (rc.revealed && rc.checked === false ? ' wrong' : '');
            interactionHtml = '<div style="font-size:13.5px;color:var(--muted);font-weight:600">Chọn từ thích hợp điền vào chỗ trống:</div>' +
              '<div class="fc-context-box">' + (0,__hsDeps.escapeHtml)(ch.cloze.before) + '<span class="' + slotCls + '">' + (0,__hsDeps.escapeHtml)(filledWord) + '</span>' + (0,__hsDeps.escapeHtml)(ch.cloze.after) + '</div>' +
              (it.vietnamese && rc.hintShown ? '<div style="font-size:13.5px;color:var(--muted)">Nghĩa: ' + (0,__hsDeps.escapeHtml)(it.vietnamese) + '</div>' : (!rc.revealed && it.vietnamese ? '<div><button type="button" class="btn btn-outline btn-sm" data-srs-hint>' + (0,__hsDeps.renderSvgIcon)('lightbulb', { width: 14, height: 14 }) + ' Gợi ý nghĩa câu</button></div>' : '')) +
              '<div class="fc-quiz-options">' + ch.options.map((opt, oi) => {
                let cls = 'fc-quiz-opt';
                if (rc.revealed) { if (opt.correct) cls += ' correct'; else if (oi === rc.picked) cls += ' wrong'; }
                return '<button type="button" class="' + cls + '" data-srs-opt="' + oi + '" ' + (rc.revealed ? 'disabled' : '') + '><span style="opacity:.55;font-weight:750">' + String.fromCharCode(65 + oi) + '.</span><span>' + (0,__hsDeps.escapeHtml)(opt.label) + '</span></button>';
              }).join('') + '</div>';
          } else if (ch.type === 'grammar_role') {
            interactionHtml = '<div style="font-size:14px;color:var(--muted);font-weight:600">Trong câu dưới đây, cụm <strong style="color:var(--p);background:var(--soft);padding:2px 7px;border-radius:6px">' + (0,__hsDeps.escapeHtml)(ch.targetText) + '</strong> giữ vai trò ngữ pháp gì?</div>' +
              '<div class="fc-context-box">' + (0,__hsDeps.escapeHtml)(ch.prompt) + '</div>' +
              '<div class="fc-quiz-options">' + ch.options.map((opt, oi) => {
                let cls = 'fc-quiz-opt';
                if (rc.revealed) { if (opt.correct) cls += ' correct'; else if (oi === rc.picked) cls += ' wrong'; }
                return '<button type="button" class="' + cls + '" data-srs-opt="' + oi + '" ' + (rc.revealed ? 'disabled' : '') + '><span style="opacity:.55;font-weight:750">' + String.fromCharCode(65 + oi) + '.</span><span>' + (0,__hsDeps.escapeHtml)(opt.label) + '</span></button>';
              }).join('') + '</div>';
          } else if (ch.type === 'listen_type') {
            interactionHtml = '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">' +
                this.renderAudioBtns(ch.dict.audioText) +
                '<span class="fc-catalog-meta">Nghe và gõ <strong>' + ch.dict.blanks.length + '</strong> từ bị ẩn</span>' +
              '</div>' +
              this.renderDictationInputs(ch.dict, rc.dictValues, rc.dictResults, 'srs') +
              (!rc.revealed ? '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end"><button type="button" class="btn-fc-primary" data-srs-check-dict>Kiểm tra đáp án</button></div>' : '');
          }

          const revealBox = rc.revealed
            ? '<div class="srs-answer-box">' +
                '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap"><strong style="font-family:var(--font-display);font-size:23px;color:var(--p)">' + (0,__hsDeps.escapeHtml)(en) + '</strong><button type="button" class="fc-audio-circle" data-speak-word="' + (0,__hsDeps.escapeHtml)(en) + '">' + (0,__hsDeps.renderSvgIcon)('volume-2', { width: 16, height: 16 }) + '</button></div>' +
                (rc.checked !== null ? '<div style="font-size:13px;color:' + (rc.checked ? 'var(--p)' : 'var(--bad)') + ';font-weight:750">' + (rc.checked ? '✓ Trả lời chính xác!' : 'Chưa chính xác' + (ch.type === 'grammar_role' ? ' · Vai trò đúng: ' + (0,__hsDeps.escapeHtml)(ch.targetLabel) : (rc.typed ? ' · Bạn đã gõ: "' + (0,__hsDeps.escapeHtml)(rc.typed) + '"' : ''))) + '</div>' : '') +
                (g.vi ? '<div style="font-size:14.5px;color:var(--ink);font-weight:600">' + (0,__hsDeps.escapeHtml)(g.vi) + '</div>' : '') +
                (it.english ? '<div style="font-size:14px;color:var(--ink)">' + (0,__hsDeps.escapeHtml)(it.english) + ' <button type="button" class="btn btn-outline btn-sm" style="min-height:28px;padding:2px 8px;margin-left:4px" data-fc-speak-text="' + (0,__hsDeps.escapeHtml)(it.english) + '" data-fc-speak-rate="1">' + (0,__hsDeps.renderSvgIcon)('volume-2', { width: 13, height: 13 }) + ' Nghe</button></div>' : '') +
                (it.vietnamese ? '<div style="font-size:13px;color:var(--muted)">' + (0,__hsDeps.escapeHtml)(it.vietnamese) + '</div>' : '') +
              '</div>' +
              (ch.type === 'grammar_role' && ch.fullSentence && typeof __hsDeps.GrammarAnalysis !== 'undefined' ? '<div class="srs-grammar-wrap">' + __hsDeps.GrammarAnalysis.render(ch.fullSentence) + (ch.note ? '<p style="font-size:12.5px;color:var(--muted);margin:10px 0 0"><strong>Ghi chú:</strong> ' + (0,__hsDeps.escapeHtml)(ch.note) + '</p>' : '') + '</div>' : '') +
              '<div style="font-size:13px;color:var(--muted);font-weight:700">Bạn nhớ mục này tốt đến mức nào?</div>' +
              '<div class="srs-grade-row" role="group" aria-label="Mức độ ghi nhớ">' + [1, 2, 3, 4].map((q, qi) => '<button type="button" class="srs-grade-btn" aria-pressed="' + (selectedGrade === q) + '" data-q="' + q + '" data-srs-grade="' + q + '"><strong><span class="hs-grade-key">' + q + '</span>' + qLabels[qi] + '</strong><small>' + intervals[qi] + '</small></button>').join('') + '</div>' +
              '<div class="hs-recall-actions"><small>Phím 1–4 chọn mức nhớ · Enter xác nhận mức đang chọn</small><button type="button" class="btn-fc-primary" data-srs-next>' + (rc.index === rc.queue.length-1 ? 'Hoàn thành ôn tập' : 'Câu tiếp theo') + ' ' + (0,__hsDeps.renderSvgIcon)('arrow-right',{width:16,height:16}) + '</button></div>'
            : '';

          return '<div class="fc-shell">' +
            '<div class="fc-subnav">' +
              '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
                '<button type="button" class="btn btn-outline btn-sm" data-srs-pause>' + (0,__hsDeps.renderSvgIcon)('pause', { width: 14, height: 14 }) + ' Tạm dừng &amp; lưu</button>' +
                '<button type="button" class="btn btn-outline btn-sm" data-fc-back>' + (0,__hsDeps.renderSvgIcon)('arrow-left', { width: 14, height: 14 }) + ' Chọn bài khác</button>' +
              '</div>' +
              '<span class="fc-catalog-meta tabular-nums">Henglish Recall · <strong>' + (rc.index + 1) + '/' + rc.queue.length + '</strong></span>' +
            '</div>' +
            '<section class="srs-prompt-card">' +
              '<div class="fc-overview-bar"><i style="width:' + pct + '%;background:linear-gradient(90deg,#DB2777,#7C3AED)"></i></div>' +
              '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">' +
                '<span class="fc-skill-badge" data-skill="' + (0,__hsDeps.escapeHtml)(ch.skill) + '">' + (0,__hsDeps.escapeHtml)(this.skillLabel(ch.skill) + ' · ' + this.typeLabel(ch.type)) + '</span>' +
                (!rc.revealed ? '<button type="button" class="btn btn-outline btn-sm" data-srs-switch-format>' + (0,__hsDeps.renderSvgIcon)('refresh-cw', { width: 13, height: 13 }) + ' Đổi dạng câu</button>' : '') +
              '</div>' +
              '<span class="fc-kicker">' + (0,__hsDeps.renderSvgIcon)('repeat', { width: 13, height: 13 }) + ' ' + (0,__hsDeps.escapeHtml)(rc.title) + (it.courseName ? ' · ' + (0,__hsDeps.escapeHtml)(it.courseName) : '') + '</span>' +
              interactionHtml +
              revealBox +
              (!rc.revealed && ch.type !== 'type' ? '<div style="display:flex;justify-content:flex-end"><button type="button" class="btn btn-outline btn-sm" data-srs-skip-reveal>Hiện đáp án ngay</button></div>' : '') +
            '</section>' +
          '</div>';
        },
        render() {
          const st = this.state();
          if (st.screen === 'overview') return this.renderOverview();
          if (st.screen === 'preview') return this.renderPreview();
          if (st.screen === 'flip') return this.renderFlip();
          if (st.screen === 'match') return this.renderMatch();
          if (st.screen === 'quiz') return this.renderQuiz();
          if (st.screen === 'summary') return this.renderSummary();
          if (st.screen === 'recall-session') return this.renderRecallSession();
          return this.renderCatalog();
        },
        checkDictationAnswers(dict, values) {
          const results = {};
          let allOk = true;
          dict.blanks.forEach(b => {
            const typed = (values && values[b.index]) || '';
            const ok = __hsDeps.AnswerEngine.normalizeText(typed, false, true) === __hsDeps.AnswerEngine.normalizeText(b.answer, false, true);
            results[b.index] = { ok, typed, expected: b.answer };
            if (!ok) allOk = false;
          });
          return { results, allOk };
        },
        bind() {
          document.addEventListener('click', e => {
            const t = e.target.closest('[data-fc-speak-text],[data-fc-preview-play-all],[data-fc-mode],[data-fc-toggle-course],[data-fc-open-lesson],[data-fc-open-saved],[data-fc-open-due],[data-fc-back],[data-fc-step],[data-fc-complete-step],[data-fc-grade],[data-fc-nav],[data-fc-match-left],[data-fc-match-right],[data-fc-match-round],[data-fc-quiz-opt],[data-fc-quiz-next],[data-fc-retry-test-weak],[data-fc-to-recall],[data-fc-test-mode],[data-fc-test-count],[data-fc-test-type],[data-fc-test-preset],[data-fc-test-start],[data-fc-test-setup],[data-fc-test-opt],[data-fc-test-tf],[data-fc-test-check-type],[data-fc-test-check-dict],[data-fc-test-hint],[data-fc-test-match-left],[data-fc-test-match-right],[data-fc-test-next],[data-fc-exam-jump],[data-fc-exam-opt],[data-fc-exam-tf],[data-fc-exam-clear],[data-fc-exam-reset],[data-fc-exam-submit],[data-srs-mode],[data-srs-format],[data-srs-switch-format],[data-srs-reveal],[data-srs-skip-reveal],[data-srs-opt],[data-srs-tf],[data-srs-check-dict],[data-srs-hint],[data-srs-grade],[data-srs-next],[data-srs-pause],[data-srs-resume-saved],[data-srs-discard-saved],#fc-flip-scene');
            if (!t) return;
            const st = this.state();

            if (t.hasAttribute('data-fc-speak-text')) {
              const txt = t.getAttribute('data-fc-speak-text');
              const rate = Number(t.getAttribute('data-fc-speak-rate') || 1);
              __hsDeps.AudioEngine.speak(txt, { repeats: 1, rate: rate || 1 });
              return;
            }
            if (t.hasAttribute('data-fc-preview-play-all')) {
              this.togglePreviewSeq();
              return;
            }
            if (t.id === 'fc-flip-scene') {
              if (e.target.closest('button')) return;
              st.flipped = !st.flipped;
              t.classList.toggle('is-flipped', st.flipped);
              return;
            }
            if (t.hasAttribute('data-fc-mode')) { st.mode = t.getAttribute('data-fc-mode'); __hsDeps.UIEngine.render(); return; }
            if (t.hasAttribute('data-fc-toggle-course')) {
              const cid = t.getAttribute('data-fc-toggle-course');
              if (!Object.values(st.openCourses || {}).some(Boolean)) {
                const groups = this.getCatalog();
                if (groups[0]) st.openCourses[groups[0].courseId] = true;
              }
              st.openCourses[cid] = !st.openCourses[cid];
              __hsDeps.UIEngine.render(); return;
            }
            if (t.hasAttribute('data-fc-open-lesson')) {
              const raw = t.getAttribute('data-fc-open-lesson'), sep = raw.indexOf('::');
              if (sep > 0) this.openLesson(raw.slice(0, sep), raw.slice(sep + 2));
              return;
            }
            if (t.hasAttribute('data-fc-open-saved')) { this.openSavedDeck(); return; }
            if (t.hasAttribute('data-fc-open-due')) { this.openDueRecall(); return; }
            if (t.hasAttribute('data-fc-back')) {
              if(st.screen==='recall-session' && st.recall?.index < st.recall?.queue.length)this.saveRecallSession();
              this.confirmLeaveExam(() => { this.stopPreviewSeq(); st.screen = 'catalog'; __hsDeps.UIEngine.render(); });
              return;
            }
            if (t.hasAttribute('data-fc-step')) {
              const targetStep = t.getAttribute('data-fc-step');
              if (targetStep !== 'summary' && this.hasUnsavedExamProgress()) {
                this.confirmLeaveExam(() => this.goStep(targetStep));
              } else {
                this.goStep(targetStep);
              }
              return;
            }
            if (t.hasAttribute('data-fc-complete-step')) {
              const [done, next] = t.getAttribute('data-fc-complete-step').split(':');
              if (done) st.completedSteps[done] = true;
              this.goStep(next); return;
            }
            if (t.hasAttribute('data-fc-grade')) {
              const it = st.items[st.index], yes = t.getAttribute('data-fc-grade') === 'yes';
              if (it) {
                if (yes) { st.knownIds[it.id] = true; delete st.weakIds[it.id]; }
                else { st.weakIds[it.id] = true; delete st.knownIds[it.id]; }
                this.touchFromFlashcard(it, yes);
              }
              if (st.index < st.items.length - 1) { st.index++; st.flipped = false; __hsDeps.UIEngine.render(); this.syncEnhancements(); }
              else { st.completedSteps.flip = true; this.goStep('match'); }
              return;
            }
            if (t.hasAttribute('data-fc-nav')) {
              const dir = t.getAttribute('data-fc-nav');
              if (dir === 'prev') st.index = Math.max(0, st.index - 1);
              else if (dir === 'shuffle') { st.items = this.shuffle(st.items); st.index = 0; }
              st.flipped = false; this._lastAutoSpeakKey = ''; __hsDeps.UIEngine.render(); this.syncEnhancements(); return;
            }
            if (t.hasAttribute('data-fc-match-round')) { this.initMatch(Number(t.getAttribute('data-fc-match-round'))); __hsDeps.UIEngine.render(); return; }
            if (t.hasAttribute('data-fc-match-left') || t.hasAttribute('data-fc-match-right')) {
              const m = st.match; if (!m) return;
              if (t.hasAttribute('data-fc-match-left')) m.selectedLeft = t.getAttribute('data-fc-match-left');
              else m.selectedRight = t.getAttribute('data-fc-match-right');
              if (m.selectedLeft && m.selectedRight) {
                if (m.selectedLeft === m.selectedRight) {
                  m.matched[m.selectedLeft] = true; m.selectedLeft = null; m.selectedRight = null;
                  if (Object.keys(m.matched).length >= m.left.length && m.round >= m.totalRounds - 1) st.completedSteps.match = true;
                  __hsDeps.UIEngine.render();
                } else {
                  m.wrongLeft = m.selectedLeft; m.wrongRight = m.selectedRight; m.mistakes++;
                  st.weakIds[m.selectedLeft] = true; m.selectedLeft = null; m.selectedRight = null;
                  __hsDeps.UIEngine.render();
                  setTimeout(() => {
                    if (st.match) { st.match.wrongLeft = null; st.match.wrongRight = null; }
                    if (__hsDeps.AppState.currentView === 'flashcards' && st.screen === 'match') __hsDeps.UIEngine.render();
                  }, 380);
                }
              } else __hsDeps.UIEngine.render();
              return;
            }
            if (t.hasAttribute('data-fc-quiz-opt')) {
              const qz = st.quiz; if (!qz || qz.picked !== null) return;
              const oi = Number(t.getAttribute('data-fc-quiz-opt')), q = qz.questions[qz.index];
              qz.picked = oi;
              const isOk = !!(q && q.options[oi] && q.options[oi].correct);
              if (isOk) { qz.correctCount++; this.touchFromFlashcard(q.item, true); }
              else if (q) { qz.wrongIds[q.item.id] = true; st.weakIds[q.item.id] = true; this.touchFromFlashcard(q.item, false); }
              __hsDeps.UIEngine.render(); return;
            }
            if (t.hasAttribute('data-fc-quiz-next')) {
              const qz = st.quiz; if (!qz) return;
              if (qz.index < qz.questions.length - 1) { qz.index++; qz.picked = null; __hsDeps.UIEngine.render(); }
              else { st.completedSteps.quiz = true; st.test = { phase: 'setup' }; st.screen = 'summary'; __hsDeps.UIEngine.render(); }
              return;
            }
            /* --- TEST EVENTS --- */
            if (t.hasAttribute('data-fc-test-mode')) {
              st.testConfig.mode = t.getAttribute('data-fc-test-mode') === 'exam' ? 'exam' : 'practice';
              __hsDeps.UIEngine.render(); return;
            }
            if (t.hasAttribute('data-fc-exam-jump')) {
              const qi = t.getAttribute('data-fc-exam-jump');
              const card = document.getElementById('fc-exam-q-' + qi);
              if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
              return;
            }
            if (t.hasAttribute('data-fc-exam-opt')) {
              const tr = st.test; if (!tr || tr.phase !== 'exam') return;
              const [qiStr, oiStr] = t.getAttribute('data-fc-exam-opt').split(':');
              const qi = Number(qiStr), oi = Number(oiStr);
              if (!tr.examAnswers[qi]) tr.examAnswers[qi] = {};
              tr.examAnswers[qi].picked = oi;
              const card = document.getElementById('fc-exam-q-' + qi);
              if (card) {
                card.querySelectorAll('[data-fc-exam-opt]').forEach(btn => {
                  btn.classList.toggle('selected', btn.getAttribute('data-fc-exam-opt') === (qi + ':' + oi));
                });
                const q = tr.questions[qi];
                if (q && q.type === 'context' && q.options[oi]) {
                  const slot = card.querySelector('.fc-blank-slot');
                  if (slot) slot.textContent = q.options[oi].label;
                }
              }
              this.syncExamProgressDOM();
              return;
            }
            if (t.hasAttribute('data-fc-exam-tf')) {
              const tr = st.test; if (!tr || tr.phase !== 'exam') return;
              const [qiStr, valStr] = t.getAttribute('data-fc-exam-tf').split(':');
              const qi = Number(qiStr), val = valStr === 'true';
              if (!tr.examAnswers[qi]) tr.examAnswers[qi] = {};
              tr.examAnswers[qi].picked = val;
              const card = document.getElementById('fc-exam-q-' + qi);
              if (card) {
                card.querySelectorAll('[data-fc-exam-tf]').forEach(btn => {
                  btn.classList.toggle('selected', btn.getAttribute('data-fc-exam-tf') === (qi + ':' + valStr));
                });
              }
              this.syncExamProgressDOM();
              return;
            }
            if (t.hasAttribute('data-fc-exam-clear')) {
              this.clearExamQuestion(Number(t.getAttribute('data-fc-exam-clear')));
              return;
            }
            if (t.hasAttribute('data-fc-exam-reset')) {
              this.resetExamAll();
              return;
            }
            if (t.hasAttribute('data-fc-exam-submit')) {
              this.submitExam(false);
              return;
            }
            if (t.hasAttribute('data-fc-test-count')) {
              const v = t.getAttribute('data-fc-test-count');
              st.testConfig.count = v === 'all' ? 'all' : Number(v);
              __hsDeps.UIEngine.render(); return;
            }
            if (t.hasAttribute('data-fc-test-type')) {
              const k = t.getAttribute('data-fc-test-type');
              st.testConfig.types[k] = !st.testConfig.types[k];
              __hsDeps.UIEngine.render(); return;
            }
            if (t.hasAttribute('data-fc-test-preset')) {
              const p = t.getAttribute('data-fc-test-preset');
              const elig = this.getTestEligibility();
              this.TEST_TYPES.forEach(item => {
                if (p === 'all') st.testConfig.types[item.key] = elig[item.key] > 0;
                else st.testConfig.types[item.key] = (item.key === 'context' || item.key === 'listen_type') && elig[item.key] > 0;
              });
              __hsDeps.UIEngine.render(); return;
            }
            if (t.hasAttribute('data-fc-test-start')) { this.startTest(); return; }
            if (t.hasAttribute('data-fc-test-setup')) {
              this.confirmLeaveExam(() => {
                this._lastAutoSpeakKey = '';
                this._lastAutoFocusKey = '';
                st.test = { phase: 'setup' }; st.screen = 'summary'; __hsDeps.UIEngine.render();
              });
              return;
            }
            if (t.hasAttribute('data-fc-test-hint')) { if (st.test) { st.test.hintShown = true; __hsDeps.UIEngine.render(); } return; }
            if (t.hasAttribute('data-fc-test-opt')) {
              const tr = st.test; if (!tr || tr.answered) return;
              const q = tr.questions[tr.index], oi = Number(t.getAttribute('data-fc-test-opt'));
              tr.picked = oi;
              this.recordTestOutcome(q, !!(q && q.options[oi] && q.options[oi].correct));
              __hsDeps.UIEngine.render(); return;
            }
            if (t.hasAttribute('data-fc-test-tf')) {
              const tr = st.test; if (!tr || tr.answered) return;
              const q = tr.questions[tr.index], pick = t.getAttribute('data-fc-test-tf') === 'true';
              tr.picked = pick;
              this.recordTestOutcome(q, pick === q.isTrue);
              __hsDeps.UIEngine.render(); return;
            }
            if (t.hasAttribute('data-fc-test-check-type')) {
              const tr = st.test; if (!tr || tr.answered) return;
              const inp = document.getElementById('fc-test-type-input');
              if (inp) tr.typed = inp.value;
              const q = tr.questions[tr.index];
              const ok = __hsDeps.AnswerEngine.normalizeText(tr.typed, false, true) === __hsDeps.AnswerEngine.normalizeText(q.en, false, true);
              this.recordTestOutcome(q, ok);
              __hsDeps.UIEngine.render(); return;
            }
            if (t.hasAttribute('data-fc-test-check-dict')) {
              const tr = st.test; if (!tr || tr.answered) return;
              const q = tr.questions[tr.index];
              q.dict.blanks.forEach(b => {
                const inp = document.getElementById('test-dict-' + b.index);
                if (inp) tr.dictValues[b.index] = inp.value;
              });
              const { results, allOk } = this.checkDictationAnswers(q.dict, tr.dictValues);
              tr.dictResults = results;
              this.recordTestOutcome(q, allOk);
              __hsDeps.UIEngine.render(); return;
            }
            if (t.hasAttribute('data-fc-test-match-left') || t.hasAttribute('data-fc-test-match-right')) {
              const tr = st.test; if (!tr || tr.answered) return;
              const q = tr.questions[tr.index]; if (!q || q.type !== 'match') return;
              if (t.hasAttribute('data-fc-test-match-left')) q.selectedLeft = t.getAttribute('data-fc-test-match-left');
              else q.selectedRight = t.getAttribute('data-fc-test-match-right');
              if (q.selectedLeft && q.selectedRight) {
                if (q.selectedLeft === q.selectedRight) {
                  q.matched[q.selectedLeft] = true;
                  const matchedIt = q.items.find(x => x.id === q.selectedLeft);
                  if (matchedIt && !q.mistakeIds[matchedIt.id]) this.touchFromFlashcard(matchedIt, true);
                  q.selectedLeft = null; q.selectedRight = null;
                  if (Object.keys(q.matched).length >= q.left.length) {
                    q.completed = true;
                    this.recordTestOutcome(q, !q.hadMistake);
                  }
                  __hsDeps.UIEngine.render();
                } else {
                  q.wrongLeft = q.selectedLeft; q.wrongRight = q.selectedRight;
                  q.hadMistake = true; q.mistakeIds[q.selectedLeft] = true;
                  const wrongIt = q.items.find(x => x.id === q.selectedLeft);
                  if (wrongIt) this.touchFromFlashcard(wrongIt, false);
                  q.selectedLeft = null; q.selectedRight = null;
                  __hsDeps.UIEngine.render();
                  setTimeout(() => {
                    if (st.test && st.test.questions[st.test.index] === q) { q.wrongLeft = null; q.wrongRight = null; }
                    if (__hsDeps.AppState.currentView === 'flashcards' && st.screen === 'summary' && st.test && st.test.phase === 'run') __hsDeps.UIEngine.render();
                  }, 380);
                }
              } else __hsDeps.UIEngine.render();
              return;
            }
            if (t.hasAttribute('data-fc-test-next')) {
              const tr = st.test; if (!tr) return;
              if (tr.index < tr.questions.length - 1) {
                tr.index++; tr.answered = false; tr.isCorrect = null; tr.picked = null;
                tr.typed = ''; tr.hintShown = false; tr.dictValues = {}; tr.dictResults = null;
                __hsDeps.UIEngine.render();
                this.syncEnhancements();
              } else {
                tr.phase = 'result'; st.completedSteps.summary = true; __hsDeps.UIEngine.render();
              }
              return;
            }
            if (t.hasAttribute('data-fc-retry-test-weak')) {
              const wrongIds = Object.keys((st.test && st.test.wrongIds) || st.weakIds || {});
              const weakItems = st.items.filter(it => wrongIds.includes(it.id));
              if (weakItems.length) {
                st.items = weakItems; st.index = 0; st.flipped = false; st.match = null; st.quiz = null;
                st.test = { phase: 'setup' }; st.screen = 'summary';
                __hsDeps.UIEngine.render();
              }
              return;
            }
            if (t.hasAttribute('data-fc-to-recall')) { st.mode = 'recall'; this.startRecallSession(st.items, st.deckTitle); this.syncEnhancements(); return; }
            /* --- HENGLISH RECALL EVENTS --- */
            if (t.hasAttribute('data-srs-mode')) {
              st.recallPrefs.mode = t.getAttribute('data-srs-mode');
              this.saveRecallPrefs(st.recallPrefs);
              __hsDeps.UIEngine.render(); return;
            }
            if (t.hasAttribute('data-srs-format')) {
              const fk = t.getAttribute('data-srs-format');
              const cur = st.recallPrefs.formats[fk] !== false;
              const activeCount = Object.values(st.recallPrefs.formats).filter(v => v !== false).length;
              if (cur && activeCount <= 1) {
                (0,__hsDeps.showToast)('Giữ tối thiểu 1 dạng', 'Hãy giữ lại ít nhất một dạng câu hỏi.', 'warning');
                return;
              }
              st.recallPrefs.formats[fk] = !cur;
              this.saveRecallPrefs(st.recallPrefs);
              __hsDeps.UIEngine.render(); return;
            }
            if (t.hasAttribute('data-srs-switch-format')) {
              const rc = st.recall; if (!rc) return;
              const it = rc.queue[rc.index]; if (!it) return;
              const curType = rc.challenge && rc.challenge.type;
              const nextCh = this.buildRecallChallenge(it, rc.pool, rc.index + 1, curType);
              this.resetRecallCard(rc, nextCh);
              this._lastAutoSpeakKey = '';
              this._lastAutoFocusKey = '';
              __hsDeps.UIEngine.render();
              this.syncEnhancements();
              return;
            }
            if (t.hasAttribute('data-srs-hint')) { if (st.recall) { st.recall.hintShown = true; __hsDeps.UIEngine.render(); } return; }
            if (t.hasAttribute('data-srs-skip-reveal')) {
              const rc = st.recall; if (!rc) return;
              rc.checked = null; rc.revealed = true; __hsDeps.UIEngine.render(); return;
            }
            if (t.hasAttribute('data-srs-reveal')) {
              const rc = st.recall; if (!rc) return;
              const inp = document.getElementById('srs-type-input');
              if (inp) rc.typed = inp.value;
              const ch = rc.challenge;
              const expected = ch ? ch.en : ((0,__hsDeps.splitVocabGloss)(rc.queue[rc.index].phrase).en || '');
              rc.checked = __hsDeps.AnswerEngine.normalizeText(rc.typed, false, true) === __hsDeps.AnswerEngine.normalizeText(expected, false, true);
              rc.revealed = true;
              __hsDeps.UIEngine.render(); return;
            }
            if (t.hasAttribute('data-srs-opt')) {
              const rc = st.recall; if (!rc || rc.revealed) return;
              const ch = rc.challenge, oi = Number(t.getAttribute('data-srs-opt'));
              rc.picked = oi;
              rc.checked = !!(ch && ch.options[oi] && ch.options[oi].correct);
              rc.revealed = true;
              __hsDeps.UIEngine.render(); return;
            }
            if (t.hasAttribute('data-srs-tf')) {
              const rc = st.recall; if (!rc || rc.revealed) return;
              const ch = rc.challenge, pick = t.getAttribute('data-srs-tf') === 'true';
              rc.picked = pick;
              rc.checked = pick === ch.isTrue;
              rc.revealed = true;
              __hsDeps.UIEngine.render(); return;
            }
            if (t.hasAttribute('data-srs-check-dict')) {
              const rc = st.recall; if (!rc || rc.revealed) return;
              const ch = rc.challenge; if (!ch || !ch.dict) return;
              ch.dict.blanks.forEach(b => {
                const inp = document.getElementById('srs-dict-' + b.index);
                if (inp) rc.dictValues[b.index] = inp.value;
              });
              const { results, allOk } = this.checkDictationAnswers(ch.dict, rc.dictValues);
              rc.dictResults = results;
              rc.checked = allOk;
              rc.revealed = true;
              __hsDeps.UIEngine.render(); return;
            }
            if (t.hasAttribute('data-srs-pause')) {
              this.saveRecallSession();
              st.screen = 'catalog';
              st.mode = 'recall';
              (0,__hsDeps.showToast)('Đã lưu phiên ôn', 'Bạn có thể quay lại và tiếp tục đúng câu đang học bất kỳ lúc nào.', 'success');
              __hsDeps.UIEngine.render();
              return;
            }
            if (t.hasAttribute('data-srs-resume-saved')) {
              this.resumeRecallSession();
              return;
            }
            if (t.hasAttribute('data-srs-discard-saved')) {
              this.clearRecallSession();
              (0,__hsDeps.showToast)('Đã bỏ phiên tạm dừng', 'Bạn có thể bắt đầu phiên ôn mới bất cứ lúc nào.', 'info');
              __hsDeps.UIEngine.render();
              return;
            }
            if (t.hasAttribute('data-srs-grade')) {
              const rc = st.recall; if (!rc || !rc.revealed) return;
              rc.selectedGrade=Number(t.getAttribute('data-srs-grade'));
              document.querySelectorAll('[data-srs-grade]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.srsGrade)===rc.selectedGrade)));
              return;
            }
            if (t.hasAttribute('data-srs-next')) {
              const rc=st.recall; if(!rc || !rc.revealed || !rc.queue[rc.index])return;
              const q=rc.selectedGrade || (rc.checked===true?3:rc.checked===false?2:1);
              const it=rc.queue[rc.index];
              const skill=rc.challenge?.skill;
              if(rc.checked!==null && skill && rc.bySkill[skill]){rc.bySkill[skill].total++;if(rc.checked)rc.bySkill[skill].ok++;}
              this.gradeSRS(it, q);
              rc.reviewed++;
              if (q === 1) rc.forgot++;
              rc.index++;
              if (rc.index >= rc.queue.length) this.clearRecallSession();
              else this.saveRecallSession();
              if (typeof __hsDeps.HabitBuilder !== 'undefined' && __hsDeps.HabitBuilder.recordActivity) __hsDeps.HabitBuilder.recordActivity('flashcards', 1);
              this.resetRecallCard(rc);
              __hsDeps.UIEngine.render();
              this.syncEnhancements();
              return;
            }
          });

          document.addEventListener('change', e => {
            const st = this.state();
            if (e.target.id === 'fc-test-weak-only') {
              st.testConfig.prioritizeWeak = !!e.target.checked;
            } else if (e.target.hasAttribute('data-fc-exam-match') && st.test && st.test.phase === 'exam') {
              const raw = e.target.getAttribute('data-fc-exam-match'), sep = raw.indexOf(':');
              const qi = Number(raw.slice(0, sep)), leftId = raw.slice(sep + 1);
              if (!st.test.examAnswers[qi]) st.test.examAnswers[qi] = {};
              if (!st.test.examAnswers[qi].matchMap) st.test.examAnswers[qi].matchMap = {};
              st.test.examAnswers[qi].matchMap[leftId] = e.target.value;
              this.syncExamProgressDOM();
            }
          });

          document.addEventListener('input', e => {
            const st = this.state();
            if (e.target.id === 'fc-search-input') {
              st.search = e.target.value;
              __hsDeps.UIEngine.render();
              const el = document.getElementById('fc-search-input');
              if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
            } else if (e.target.id === 'srs-type-input' && st.recall) {
              st.recall.typed = e.target.value;
            } else if (e.target.id === 'fc-test-type-input' && st.test) {
              st.test.typed = e.target.value;
            } else if (e.target.hasAttribute('data-fc-exam-type') && st.test && st.test.phase === 'exam') {
              const qi = Number(e.target.getAttribute('data-fc-exam-type'));
              if (!st.test.examAnswers[qi]) st.test.examAnswers[qi] = {};
              st.test.examAnswers[qi].typed = e.target.value;
              this.syncExamProgressDOM();
            } else if (e.target.hasAttribute('data-fc-dict-idx')) {
              const idx = Number(e.target.getAttribute('data-fc-dict-idx'));
              const scope = e.target.getAttribute('data-fc-dict-scope');
              this.resizeDictInput(e.target);
              if (e.target.hasAttribute('data-fc-exam-q') && st.test && st.test.phase === 'exam') {
                const qi = Number(e.target.getAttribute('data-fc-exam-q'));
                if (!st.test.examAnswers[qi]) st.test.examAnswers[qi] = {};
                if (!st.test.examAnswers[qi].dictValues) st.test.examAnswers[qi].dictValues = {};
                st.test.examAnswers[qi].dictValues[idx] = e.target.value;
                this.syncExamProgressDOM();
              } else if (scope === 'test' && st.test) st.test.dictValues[idx] = e.target.value;
              else if (scope === 'srs' && st.recall) st.recall.dictValues[idx] = e.target.value;
            }
          });

          document.addEventListener('keydown', e => {
            if (__hsDeps.AppState.currentView !== 'flashcards' || e.defaultPrevented || e.isComposing || e.repeat || ['settings-modal','shortcuts-modal','confirm-modal','sentence-drawer','image-lightbox'].some(id=>{const m=document.getElementById(id);return m&&!m.classList.contains('hidden');}) || document.querySelector('dialog[open]')) return;
            const st = this.state();
            const inField = !!e.target.closest('input,textarea,select');
            // Confirm a revealed Recall card before other handlers (including mini-dictation inputs).
            if(st.screen==='recall-session' && st.recall?.revealed && !e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey){
              if(e.key==='Enter' && !e.target.closest('a,textarea,select,[contenteditable=true]')){
                const focused=e.target.closest('button');
                if(!focused || focused.matches('[data-srs-grade],[data-srs-next]')){
                  e.preventDefault();document.querySelector('[data-srs-next]')?.click();return;
                }
              }
              if(/^[1-4]$/.test(e.key)&&!inField){
                e.preventDefault();document.querySelector('[data-srs-grade="'+e.key+'"]')?.click();return;
              }
            }
            if(!inField && !e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey && /^[1-4]$/.test(e.key)){
              let selector='';
              if(st.screen==='recall-session' && st.recall && !st.recall.revealed)selector='[data-srs-opt]';
              else if(st.screen==='quiz' && st.quiz && st.quiz.picked===null)selector='[data-fc-quiz-opt]';
              else if(st.screen==='summary' && st.test?.phase==='run' && !st.test.answered)selector='[data-fc-test-opt]';
              if(selector){const b=document.querySelectorAll(selector)[Number(e.key)-1];if(b&&!b.disabled){e.preventDefault();b.click();return;}}
            }
            // Quick audio shortcuts: R or Shift+Space (replay 1x), S or Alt+S (slow 0.72x)
            const wantReplay = (e.shiftKey && e.code === 'Space' && !e.ctrlKey && !e.metaKey)
              || (!inField && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key === 'r' || e.key === 'R'));
            const wantSlow = (e.altKey && !e.ctrlKey && !e.metaKey && (e.key === 's' || e.key === 'S' || e.code === 'KeyS'))
              || (!inField && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key === 's' || e.key === 'S'));
            if (wantReplay || wantSlow) {
              const txt = this.getActiveAudioText();
              if (txt) {
                e.preventDefault();
                __hsDeps.AudioEngine.speak(txt, { repeats: 1, rate: wantSlow ? 0.72 : 1 });
                return;
              }
            }
            if (st.screen === 'flip' && !inField) {
              if (e.key === ' ') {
                e.preventDefault();
                st.flipped = !st.flipped;
                const sc = document.getElementById('fc-flip-scene');
                if (sc) sc.classList.toggle('is-flipped', st.flipped);
              } else if (e.key === 'ArrowLeft' && st.index > 0) {
                st.index--; st.flipped = false; this._lastAutoSpeakKey = ''; __hsDeps.UIEngine.render(); this.syncEnhancements();
              } else if (e.key === 'ArrowRight' && st.index < st.items.length - 1) {
                st.index++; st.flipped = false; this._lastAutoSpeakKey = ''; __hsDeps.UIEngine.render(); this.syncEnhancements();
              }
            } else if (st.screen === 'quiz' && st.quiz && st.quiz.picked !== null && e.key === 'Enter' && !e.target.closest('button:not([data-fc-quiz-next]),a,select,textarea,input') && !e.ctrlKey && !e.metaKey && !e.altKey) {
              e.preventDefault();
              const nextBtn = document.querySelector('[data-fc-quiz-next]');
              if (nextBtn) nextBtn.click();
            } else if (e.target.hasAttribute('data-fc-dict-idx') && e.key === 'Enter') {
              e.preventDefault();
              const scope = e.target.getAttribute('data-fc-dict-scope');
              const idx = Number(e.target.getAttribute('data-fc-dict-idx'));
              const nextInp = document.getElementById(scope + '-dict-' + (idx + 1));
              if (nextInp) { nextInp.focus(); }
              else if (e.target.hasAttribute('data-fc-exam-q')) {
                e.target.blur();
              } else {
                const btn = document.querySelector(scope === 'test' ? '[data-fc-test-check-dict]' : '[data-srs-check-dict]');
                if (btn) btn.click();
              }
            } else if (st.screen === 'summary' && st.test && st.test.phase === 'run' && e.key === 'Enter') {
              if (st.test.answered && !e.target.closest('button,a,select,textarea')) {
                e.preventDefault();
                const nextBtn = document.querySelector('[data-fc-test-next]');
                if (nextBtn) nextBtn.click();
              } else if (e.target.id === 'fc-test-type-input' && !st.test.answered) {
                e.preventDefault();
                const btn = document.querySelector('[data-fc-test-check-type]');
                if (btn) btn.click();
              }
            } else if (st.screen === 'recall-session' && st.recall) {
              if (e.target.id === 'srs-type-input' && e.key === 'Enter') {
                e.preventDefault();
                const btn = document.querySelector('[data-srs-reveal]');
                if (btn) btn.click();
              }
            }
          });
        }
      };
return FlashcardEngine;
}
