// Factory: initialization and patch order are controlled by main.js.
export default function createDictationEngine(__hsDeps){
const DictationEngine = {
        isFreeTypeMode(diff) {
          return diff === 'expert' || diff === 'blind';
        },
        startSession(config) {
          __hsDeps.AudioEngine.stop();
          clearTimeout(__hsDeps.AppState.ui.autoNextTimer);
          __hsDeps.AppState.ui.pendingReviewConfirm = false;
          __hsDeps.AppState.ui.noteOpenFor = null;
          __hsDeps.DictationGroupReview.stopSeq();__hsDeps.AppState.ui.groupReview=null;__hsDeps.AppState.ui.lastGroupReviewKey='';
          if(config.difficulty&&['basic','intermediate','vocab','mistake','advanced','expert','blind'].includes(config.difficulty))__hsDeps.AppState.settings.difficulty=config.difficulty;
          const sentences = config.sentences || [];
          if (sentences.length === 0) {
            (0,__hsDeps.showToast)('Không có câu nào', 'Danh sách luyện tập hiện đang trống.', 'warning');
            return;
          }

          __hsDeps.AppState.session = {
            mode: config.mode || 'lesson',
            title: config.title || 'Bài học',
            subtitle: config.subtitle || '',
            courseId: config.courseId || null,
            lessonId: config.lessonId || null,
            sentenceIndex: Math.max(0,Math.min(Number(config.startIndex)||0, sentences.length - 1)),
            sentences: sentences,
            answers: config.answers || {},
            rawAnswersByMode: config.rawAnswersByMode || {},
            checked: config.checked || {},
            slotReveals: config.slotReveals || {},
            mistakeSlotIndices: config.mistakeSlotIndices || {},
            answerModes: config.answerModes || {},
            undoStack: {},
            redoStack: {},
            startedAt: Date.now(),
            elapsedTime: config.elapsedTime || 0,
            lastRecordedTime: config.elapsedTime || 0,
            isPaused: false,
            isCompleted: false
          };

          if(config.courseId){__hsDeps.AppState.currentCourse=__hsDeps.AppState.data.courses.find(c=>c.id===config.courseId)||null;__hsDeps.AppState.currentLesson=__hsDeps.AppState.currentCourse?.lessons.find(l=>l.id===config.lessonId)||null;}
          this.restoreModeDraft(this.getCurrentSentence());
          if(config.groupReview&&config.groupReview.end===__hsDeps.AppState.session.sentenceIndex){const g=__hsDeps.DictationGroupReview.getGroupEndingAt(sentences,config.groupReview.end);if(g){g.selectedIdx=config.groupReview.selectedIdx??-1;__hsDeps.AppState.ui.groupReview=g;__hsDeps.AppState.ui.lastGroupReviewKey=g.key;}}
          __hsDeps.AppState.ui.activeSlotIndex = Math.max(0,Number(config.activeSlotIndex)||0);
          __hsDeps.AppState.currentView = 'dictation';
          __hsDeps.TimerManager.start();
          __hsDeps.UIEngine.render();

          __hsDeps.StorageService.flushSaveActiveSession();
          const activeSession=__hsDeps.AppState.session;
          if (__hsDeps.AppState.settings.autoPlay&&!__hsDeps.AppState.ui.groupReview) {
            setTimeout(function () { if(__hsDeps.AppState.currentView==='dictation'&&__hsDeps.AppState.session===activeSession&&!__hsDeps.AppState.ui.groupReview)__hsDeps.AudioEngine.speakSentence(true); }, 250);
          }
        },
        startLesson(courseId, lessonId, resume) {
          const course = __hsDeps.AppState.data.courses.find(function (c) { return c.id === courseId; });
          if (!course) return;
          const lesson = course.lessons.find(function (l) { return l.id === lessonId; });
          if (!lesson) return;
          __hsDeps.AppState.currentCourse = course;
          __hsDeps.AppState.currentLesson = lesson;

          let startIndex = 0;
          if(resume){const saved=__hsDeps.StorageService.loadLessonDraft(courseId,lessonId);if(saved&&!saved.isCompleted&&saved.courseId===courseId&&saved.lessonId===lessonId&&Array.isArray(saved.sentenceIds)&&saved.sentenceIds.length===lesson.sentences.length&&saved.sentenceIds.every((id,i)=>id===lesson.sentences[i].id)){
            this.startSession({mode:saved.mode,title:lesson.name,subtitle:course.name,courseId,lessonId,sentences:lesson.sentences,startIndex:saved.sentenceIndex,answers:saved.answers,rawAnswersByMode:saved.rawAnswersByMode,checked:saved.checked,slotReveals:saved.slotReveals,mistakeSlotIndices:saved.mistakeSlotIndices,answerModes:saved.answerModes,elapsedTime:saved.elapsedTime,groupReview:saved.groupReview,difficulty:saved.difficulty,activeSlotIndex:saved.activeSlotIndex});return;
          }}
          if (resume) {
            const firstIncomplete = lesson.sentences.findIndex(function (s) {
              const p = __hsDeps.AppState.progress[s.id];
              return !p || !p.isCompleted;
            });
            startIndex = firstIncomplete === -1 ? 0 : firstIncomplete;
          }

          this.startSession({
            mode: 'lesson',
            title: lesson.name,
            subtitle: course.name,
            courseId: course.id,
            lessonId: lesson.id,
            sentences: lesson.sentences,
            startIndex: startIndex
          });
        },
        getCurrentSentence() {
          if (!__hsDeps.AppState.session.sentences || __hsDeps.AppState.session.sentences.length === 0) return null;
          return __hsDeps.AppState.session.sentences[__hsDeps.AppState.session.sentenceIndex] || null;
        },
        getDifficulty() {
          return __hsDeps.AppState.settings.difficulty || 'advanced';
        },
        restoreModeDraft(sentence) {
          if (!sentence) return;
          const modes = __hsDeps.AppState.session.answerModes || (__hsDeps.AppState.session.answerModes = {});
          const mode = this.getDifficulty();
          const prior = modes[sentence.id];
          if (prior && prior !== mode) {
            const drafts = __hsDeps.AppState.session.rawAnswersByMode[sentence.id] || (__hsDeps.AppState.session.rawAnswersByMode[sentence.id] = {});
            drafts[prior] = __hsDeps.AppState.session.answers[sentence.id] || '';
            __hsDeps.AppState.session.answers[sentence.id] = drafts[mode] || '';
            const c = __hsDeps.AppState.session.checked[sentence.id];
            if (c) { delete c.result; delete c.accuracy; c.revealed = false; }
            delete __hsDeps.AppState.session.slotReveals[sentence.id];
            delete __hsDeps.AppState.session.undoStack[sentence.id];
            delete __hsDeps.AppState.session.redoStack[sentence.id];
          } else if (!prior && __hsDeps.AppState.session.rawAnswersByMode[sentence.id] &&
                     Object.prototype.hasOwnProperty.call(__hsDeps.AppState.session.rawAnswersByMode[sentence.id],mode)) {
            __hsDeps.AppState.session.answers[sentence.id] = __hsDeps.AppState.session.rawAnswersByMode[sentence.id][mode];
          }
          modes[sentence.id] = mode;
        },
        setDifficulty(nextDiff) {
          const prevDiff = this.getDifficulty();
          if (prevDiff === nextDiff) return;
          const sentence = this.getCurrentSentence();

          clearTimeout(__hsDeps.AppState.ui.autoNextTimer);
          if (sentence) __hsDeps.AppState.session.answerModes[sentence.id] = prevDiff;
          __hsDeps.AppState.settings.difficulty = nextDiff;
          this.restoreModeDraft(sentence);
          __hsDeps.StorageService.saveSettings();

          __hsDeps.AppState.ui.activeSlotIndex = 0;
          __hsDeps.StorageService.saveActiveSession();
          __hsDeps.UIEngine.renderDictationStageOnly();
        },
        // Compute which word indices are editable blanks vs static context words
        getWordSlots(sentence, forceDiff) {
          if (!sentence) return [];
          const tokens = __hsDeps.AnswerEngine.tokenizeDisplay(sentence.english);
          const diff = forceDiff || this.getDifficulty();

          if (diff === 'expert' || diff === 'blind') {
            return tokens.map(function (tok, idx) {
              return { index: idx, raw: tok, clean: __hsDeps.AnswerEngine.stripPunct(tok), editable: true, prefill: '' };
            });
          }

          if (diff === 'vocab' && sentence.vocab && sentence.vocab.length > 0) {
            const vocabRanges = __hsDeps.VocabularyEngine.findTokenRanges(tokens, sentence.vocab);
            if (vocabRanges.size > 0) {
              return tokens.map(function (tok, idx) {
                return {
                  index: idx,
                  raw: tok,
                  clean: __hsDeps.AnswerEngine.stripPunct(tok),
                  editable: vocabRanges.has(idx),
                  prefill: vocabRanges.has(idx) ? '' : tok
                };
              });
            }
          }

          if (diff === 'mistake') {
            const cache = __hsDeps.AppState.session.mistakeSlotIndices || (__hsDeps.AppState.session.mistakeSlotIndices = {});
            if (Array.isArray(cache[sentence.id])) {
              const chosen = new Set(cache[sentence.id]);
              return tokens.map((tok,index)=>({index,raw:tok,clean:__hsDeps.AnswerEngine.stripPunct(tok),editable:chosen.has(index),prefill:chosen.has(index)?'':tok}));
            }
            const wrongSet = new Set();
            const mRec = __hsDeps.AppState.mistakes[sentence.id];
            if (mRec && mRec.wrongWords) {
              Object.keys(mRec.wrongWords).forEach(function (w) { wrongSet.add(w.toLowerCase()); });
            }
            const curChecked = __hsDeps.AppState.session.checked[sentence.id];
            if (curChecked && curChecked.result && curChecked.result.wrongWords) {
              curChecked.result.wrongWords.forEach(function (w) { if (w) wrongSet.add(w.toLowerCase()); });
            }
            const matching = tokens.map((tok,index)=>wrongSet.has(__hsDeps.AnswerEngine.stripPunct(tok).toLowerCase())?index:-1).filter(i=>i>=0);
            cache[sentence.id] = matching.length ? matching : tokens.map((_,i)=>i);
            return this.getWordSlots(sentence, 'mistake');
          }

          if (diff === 'intermediate') {
            // Keep ~40% deterministic words visible as anchors
            return tokens.map(function (tok, idx) {
              const hash = (tok.charCodeAt(0) + idx * 7) % 5;
              const isStatic = idx !== tokens.length - 1 && tokens.length > 3 && (hash === 0 || hash === 3);
              return {
                index: idx,
                raw: tok,
                clean: __hsDeps.AnswerEngine.stripPunct(tok),
                editable: !isStatic,
                prefill: isStatic ? tok : ''
              };
            });
          }

          // 'basic', 'advanced', or fallback -> all words editable
          return tokens.map(function (tok, idx) {
            return {
              index: idx,
              raw: tok,
              clean: __hsDeps.AnswerEngine.stripPunct(tok),
              editable: true,
              prefill: ''
            };
          });
        },
        getEditableSlots(sentence) {
          return this.getWordSlots(sentence).filter(function (s) { return s.editable; });
        },
        getTypedSlotsArray(sentence) {
          const editable = this.getEditableSlots(sentence);
          const saved = __hsDeps.AppState.session.answers[sentence.id] || '';
          const parts = saved.split('\u0001'); // unit separator for exact slot mapping
          return editable.map(function (_, i) { return parts[i] || ''; });
        },
        pushUndoState(sentence) {
          if (!sentence) return;
          if (!__hsDeps.AppState.session.undoStack[sentence.id]) __hsDeps.AppState.session.undoStack[sentence.id] = [];
          const stack = __hsDeps.AppState.session.undoStack[sentence.id];
          const cur = __hsDeps.AppState.session.answers[sentence.id] || '';
          if (stack[stack.length - 1] !== cur) {
            stack.push(cur);
            if (stack.length > 30) stack.shift();
          }
          __hsDeps.AppState.session.redoStack[sentence.id] = [];
        },
        undo(sentence) {
          const stack = __hsDeps.AppState.session.undoStack[sentence.id];
          if (!stack || stack.length === 0) return false;
          if (!__hsDeps.AppState.session.redoStack[sentence.id]) __hsDeps.AppState.session.redoStack[sentence.id] = [];
          __hsDeps.AppState.session.redoStack[sentence.id].push(__hsDeps.AppState.session.answers[sentence.id] || '');
          __hsDeps.AppState.session.answers[sentence.id] = stack.pop();
          this.invalidateFeedback(sentence);
          __hsDeps.StorageService.scheduleSaveActiveSession();
          return true;
        },
        redo(sentence) {
          const stack = __hsDeps.AppState.session.redoStack[sentence.id];
          if (!stack || stack.length === 0) return false;
          if (!__hsDeps.AppState.session.undoStack[sentence.id]) __hsDeps.AppState.session.undoStack[sentence.id] = [];
          __hsDeps.AppState.session.undoStack[sentence.id].push(__hsDeps.AppState.session.answers[sentence.id] || '');
          __hsDeps.AppState.session.answers[sentence.id] = stack.pop();
          this.invalidateFeedback(sentence);
          __hsDeps.StorageService.scheduleSaveActiveSession();
          return true;
        },
        invalidateFeedback(sentence) {
          const c = __hsDeps.AppState.session.checked[sentence.id];
          if (!c || !c.result || c.result.isPerfect || c.revealed) return;
          delete c.result;
          delete c.accuracy;
          __hsDeps.UIEngine.updateAccuracyRingDOM(null);
          __hsDeps.UIEngine.updateFeedbackDOM();
          __hsDeps.UIEngine.updateDockDOM();
          __hsDeps.UIEngine.updateAllSlotsStateDOM();
        },
        setTypedSlotsArray(sentence, arr, skipUndo) {
          if (!skipUndo) this.pushUndoState(sentence);
          const diff = this.getDifficulty();
          const encoded = arr.join('\u0001');
          __hsDeps.AppState.session.answers[sentence.id] = encoded;
          if (!__hsDeps.AppState.session.rawAnswersByMode[sentence.id]) __hsDeps.AppState.session.rawAnswersByMode[sentence.id] = {};
          __hsDeps.AppState.session.rawAnswersByMode[sentence.id][diff] = encoded;
          this.invalidateFeedback(sentence);
          __hsDeps.StorageService.scheduleSaveActiveSession();
        },
        buildFullSentenceFromSlots(sentence) {
          const diff = this.getDifficulty();
          if (this.isFreeTypeMode(diff)) {
            return __hsDeps.AppState.session.answers[sentence.id] || '';
          }
          const slots = this.getWordSlots(sentence);
          const typedEditable = this.getTypedSlotsArray(sentence);
          let editIdx = 0;
          const words = [];
          slots.forEach(function (slot) {
            if (slot.editable) {
              const val = (typedEditable[editIdx] || '').trim();
              if (val) words.push(val);
              editIdx++;
            } else {
              words.push(slot.raw);
            }
          });
          return words.join(' ');
        },
        checkCurrentAnswer() {
          const sentence = this.getCurrentSentence();
          if (!sentence) return;

          const diff = this.getDifficulty();
          const typedSentence = this.buildFullSentenceFromSlots(sentence);
          const result = this.isFreeTypeMode(diff)
            ? __hsDeps.AnswerEngine.compare(typedSentence, sentence.english)
            : __hsDeps.AnswerEngine.compareEditableSlots(this.getTypedSlotsArray(sentence), this.getEditableSlots(sentence));

          const prevChecked = __hsDeps.AppState.session.checked[sentence.id] || {};
          const slotRevealMap = __hsDeps.AppState.session.slotReveals[sentence.id] || {};
          const hintsUsed = Object.values(slotRevealMap).reduce(function (acc, v) { return acc + (v > 0 ? 1 : 0); }, 0);
          const revealed = !!prevChecked.revealed;
          const everRevealed = !!prevChecked.everRevealed || revealed || (!result.isPerfect && (!!__hsDeps.AppState.settings.revealAfterWrong || __hsDeps.GrammarAnalysis.hasStudyContent(sentence)));

          const isFirstCheck = typeof prevChecked.firstAccuracy !== 'number';
          const firstAcc = isFirstCheck ? result.accuracy : prevChecked.firstAccuracy;
          const reviewedBefore = !!prevChecked.reviewedInSession;

          __hsDeps.AppState.session.checked[sentence.id] = {
            result: result,
            accuracy: result.accuracy,
            firstAccuracy: firstAcc,
            firstHintsUsed:isFirstCheck?hintsUsed:(prevChecked.firstHintsUsed??prevChecked.hintsUsed??0),
            revealed: revealed,
            everRevealed: everRevealed,
            hintsUsed: hintsUsed,
            replayCount: prevChecked.replayCount || 0,
            typed: typedSentence,
            checkedOnce: true,
            reviewedInSession: true
          };

          // Persist to Progress, History, Mistakes, Review
          const existing = __hsDeps.AppState.progress[sentence.id] || {
            sentenceId: sentence.id,
            attempts: 0,
            firstAttemptAccuracy: null,
            latestAccuracy: 0,
            replayCount: 0,
            hintsUsed: 0,
            revealedAnswer: false,
            assisted: false,
            isCompleted: false,
            lastStudiedAt: null
          };

          existing.attempts = (existing.attempts || 0) + 1;
          if (existing.firstAttemptAccuracy === null) {
            existing.firstAttemptAccuracy = result.accuracy;
            existing.assisted = (hintsUsed > 0 || everRevealed);
          }
          existing.latestAccuracy = result.accuracy;
          existing.hintsUsed = Math.max(existing.hintsUsed || 0, hintsUsed);
          existing.revealedAnswer = existing.revealedAnswer || everRevealed;
          existing.assisted = existing.assisted || everRevealed || hintsUsed > 0;
          existing.isCompleted = existing.isCompleted || (result.isPerfect && !everRevealed);
          existing.lastStudiedAt = new Date().toISOString();
          __hsDeps.AppState.progress[sentence.id] = existing;
          __hsDeps.StorageService.saveProgress();

          // Update daily history (tracks attempts + unique sentence IDs)
          __hsDeps.StatisticsEngine.recordCheck(sentence.id, result.accuracy);

          // Update Mistakes & Spaced Repetition (advance streak at most once per review cycle)
          const isClean = result.isPerfect && !everRevealed && hintsUsed === 0;
          __hsDeps.ReviewEngine.recordOutcome(sentence.id, isClean, result.wrongWords, reviewedBefore);

          __hsDeps.AppState.ui.pendingReviewConfirm = false;
          __hsDeps.StorageService.flushSaveActiveSession();
          __hsDeps.UIEngine.updateAccuracyRingDOM(result.accuracy);
          __hsDeps.UIEngine.updateFeedbackDOM();
          __hsDeps.UIEngine.updateDockDOM();
          __hsDeps.UIEngine.updateAllSlotsStateDOM();
          __hsDeps.UIEngine.renderWorkspaceTopbarOnly();
          __hsDeps.UIEngine.updateSidebarBadges();

          if (result.isPerfect && __hsDeps.AppState.settings.autoNext && !revealed && !__hsDeps.AppState.session.isPaused && !__hsDeps.GrammarAnalysis.hasStudyContent(sentence)) {
            clearTimeout(__hsDeps.AppState.ui.autoNextTimer);
            __hsDeps.AppState.ui.autoNextTimer = setTimeout(function () {
              DictationEngine.nextSentence();
            }, __hsDeps.AppState.settings.autoNextDelay || 2000);
          }
        },
        retryCurrentSentence() {
          const sentence = this.getCurrentSentence();
          if (!sentence) return;
          clearTimeout(__hsDeps.AppState.ui.autoNextTimer);
          delete __hsDeps.AppState.session.answers[sentence.id];
          delete __hsDeps.AppState.session.undoStack[sentence.id];
          delete __hsDeps.AppState.session.redoStack[sentence.id];
          if (__hsDeps.AppState.session.rawAnswersByMode[sentence.id]) {
            delete __hsDeps.AppState.session.rawAnswersByMode[sentence.id][this.getDifficulty()];
          }
          if (__hsDeps.AppState.session.checked[sentence.id]) {
            delete __hsDeps.AppState.session.checked[sentence.id].result;
            delete __hsDeps.AppState.session.checked[sentence.id].accuracy;
            __hsDeps.AppState.session.checked[sentence.id].revealed = false;
          }
          delete __hsDeps.AppState.session.slotReveals[sentence.id];
          __hsDeps.AppState.ui.activeSlotIndex = 0;
          __hsDeps.StorageService.flushSaveActiveSession();
          __hsDeps.UIEngine.renderDictationStageOnly();
          __hsDeps.UIEngine.focusDictationInput();
        },
        toggleRevealAnswer() {
          const sentence = this.getCurrentSentence();
          if (!sentence) return;
          clearTimeout(__hsDeps.AppState.ui.autoNextTimer);
          const prev = __hsDeps.AppState.session.checked[sentence.id] || {};
          const nextRevealed = !prev.revealed;
          prev.revealed = nextRevealed;
          if (nextRevealed) {
            prev.everRevealed = true;
            prev.accuracy = typeof prev.accuracy === 'number' ? prev.accuracy : 0;
            const rec = __hsDeps.AppState.progress[sentence.id] || {
              sentenceId: sentence.id,
              attempts: 1,
              firstAttemptAccuracy: 0,
              latestAccuracy: 0,
              replayCount: 0,
              hintsUsed: 0,
              revealedAnswer: true,
              assisted: true,
              isCompleted: false,
              lastStudiedAt: new Date().toISOString()
            };
            rec.revealedAnswer = true;
            rec.assisted = true;
            if (rec.firstAttemptAccuracy === null) rec.firstAttemptAccuracy = 0;
            __hsDeps.AppState.progress[sentence.id] = rec;
            __hsDeps.StorageService.saveProgress();
            __hsDeps.ReviewEngine.recordOutcome(sentence.id, false, [], !!prev.reviewedInSession);
            prev.reviewedInSession = true;
          }
          __hsDeps.AppState.session.checked[sentence.id] = prev;
          __hsDeps.StorageService.flushSaveActiveSession();
          __hsDeps.UIEngine.renderDictationStageOnly();
        },
        goToSentence(index) {
          if (index < 0 || index >= __hsDeps.AppState.session.sentences.length) return;
          clearTimeout(__hsDeps.AppState.ui.autoNextTimer);
          __hsDeps.AudioEngine.stop();
          if (typeof __hsDeps.DictationGroupReview !== 'undefined') __hsDeps.DictationGroupReview.stopSeq();
          __hsDeps.AppState.ui.groupReview = null;
          __hsDeps.AppState.ui.pendingReviewConfirm = false;
          __hsDeps.AppState.session.sentenceIndex = index;
          this.restoreModeDraft(this.getCurrentSentence());
          __hsDeps.AppState.ui.activeSlotIndex = 0;
          __hsDeps.StorageService.flushSaveActiveSession();
          __hsDeps.UIEngine.render();
          if (__hsDeps.AppState.settings.autoPlay && !__hsDeps.AppState.session.isPaused) {
            const activeSession=__hsDeps.AppState.session;setTimeout(function () { if(__hsDeps.AppState.currentView==='dictation'&&__hsDeps.AppState.session===activeSession&&activeSession.sentenceIndex===index&&!__hsDeps.AppState.ui.groupReview)__hsDeps.AudioEngine.speakSentence(true); }, 220);
          }
        },
        hasAttempt(sentenceId) {
          const c = __hsDeps.AppState.session.checked[sentenceId];
          return !!(c && (c.checkedOnce || c.result || c.revealed || c.everRevealed));
        },
        nextSentence(skipGroupReview) {
          if (!skipGroupReview && __hsDeps.AppState.ui.groupReview) {
            __hsDeps.DictationGroupReview.continue();
            return;
          }
          const idx = __hsDeps.AppState.session.sentenceIndex;
          const sents = __hsDeps.AppState.session.sentences || [];
          if (!skipGroupReview && typeof __hsDeps.DictationGroupReview !== 'undefined') {
            const grp = __hsDeps.DictationGroupReview.getGroupEndingAt(sents, idx);
            if (grp && __hsDeps.AppState.ui.lastGroupReviewKey !== grp.key) {
              __hsDeps.DictationGroupReview.open(grp);
              return;
            }
          }
          __hsDeps.AppState.ui.lastGroupReviewKey = '';
          if (idx < sents.length - 1) {
            this.goToSentence(idx + 1);
          } else {
            const uncheckedCount = sents.filter(function (s) {
              return !DictationEngine.hasAttempt(s.id);
            }).length;
            if (uncheckedCount > 0 && !__hsDeps.AppState.ui.pendingReviewConfirm) {
              __hsDeps.AppState.ui.pendingReviewConfirm = true;
              (0,__hsDeps.showConfirm)(
                'Còn ' + uncheckedCount + ' câu chưa làm',
                'Bạn còn ' + uncheckedCount + ' câu chưa kiểm tra trong phiên này. Bạn có muốn hoàn thành phiên học ngay bây giờ không?',
                function () {
                  __hsDeps.AppState.ui.pendingReviewConfirm = false;
                  DictationEngine.finishSession();
                },
                'Hoàn thành phiên'
              );
              return;
            }
            this.finishSession();
          }
        },
        prevSentence() {
          if (__hsDeps.AppState.ui.groupReview) {
            __hsDeps.DictationGroupReview.backToLastSentence();
            return;
          }
          __hsDeps.AppState.ui.lastGroupReviewKey = '';
          if (__hsDeps.AppState.session.sentenceIndex > 0) {
            this.goToSentence(__hsDeps.AppState.session.sentenceIndex - 1);
          }
        },
        finishSession() {
          __hsDeps.AudioEngine.stop();
          if (typeof __hsDeps.DictationGroupReview !== 'undefined') __hsDeps.DictationGroupReview.stopSeq();
          __hsDeps.AppState.ui.groupReview = null;
          __hsDeps.AppState.ui.lastGroupReviewKey = '';
          __hsDeps.TimerManager.stop();
          clearTimeout(__hsDeps.AppState.ui.autoNextTimer);
          __hsDeps.AppState.session.isCompleted = true;
          if(__hsDeps.AppState.session.mode==='lesson'){try{const drafts=__hsDeps.StorageService.read('henglish_lesson_drafts_v1',{});delete drafts[JSON.stringify([__hsDeps.AppState.session.courseId,__hsDeps.AppState.session.lessonId])];localStorage.setItem('henglish_lesson_drafts_v1',JSON.stringify(drafts));}catch(_){}}
          const deltaSec = Math.max(0, (__hsDeps.AppState.session.elapsedTime || 0) - (__hsDeps.AppState.session.lastRecordedTime || 0));
          __hsDeps.StatisticsEngine.recordTime(deltaSec);
          __hsDeps.AppState.session.lastRecordedTime = __hsDeps.AppState.session.elapsedTime || 0;
          __hsDeps.StorageService.clearSavedSession();
          __hsDeps.AppState.currentView = 'results';
          if (__hsDeps.AppState.focusMode) {
            __hsDeps.AppState.focusMode = false;
            document.body.classList.remove('focus-mode');
          }
          __hsDeps.UIEngine.render();
        }
      };
return DictationEngine;
}
