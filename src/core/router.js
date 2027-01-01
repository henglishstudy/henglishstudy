// Factory: initialization and patch order are controlled by main.js.
export default function createRouter(__hsDeps){
const Router = {
        navigate(view, params) {
          if (!__hsDeps.ExerciseUI.beforeNavigate(view,params)) return;
          if(__hsDeps.AppState.currentView==='results'&&view!=='results')__hsDeps.AudioEngine.stop();
          if(view==='continue'&&__hsDeps.AppState.data.source==='loading'){__hsDeps.AppState.currentView='courses';__hsDeps.UIEngine.render();return;}
          if (__hsDeps.AppState.currentView === 'flashcards' && view !== 'flashcards' && typeof __hsDeps.FlashcardEngine !== 'undefined') {
            if (__hsDeps.FlashcardEngine.hasUnsavedExamProgress() && !(params && params._bypassExamGuard)) {
              __hsDeps.FlashcardEngine.confirmLeaveExam(() => {
                __hsDeps.FlashcardEngine.stopPreviewSeq();
                Router.navigate(view, Object.assign({}, params, { _bypassExamGuard: true }));
              });
              return;
            }
            if(__hsDeps.FlashcardEngine.state().screen==='recall-session' && __hsDeps.FlashcardEngine.state().recall?.index < __hsDeps.FlashcardEngine.state().recall?.queue.length){__hsDeps.FlashcardEngine.saveRecallSession();}
            if (__hsDeps.FlashcardEngine.previewSeq && __hsDeps.FlashcardEngine.previewSeq.playing) {
              __hsDeps.FlashcardEngine.stopPreviewSeq();
            }
          }
          if (__hsDeps.AppState.currentView === 'dictation' && view !== 'dictation') {
            __hsDeps.DictationGroupReview.stopSeq();
            clearTimeout(__hsDeps.AppState.ui.autoNextTimer);
            __hsDeps.AudioEngine.stop();
            __hsDeps.TimerManager.stop();
            const deltaSec = Math.max(0, (__hsDeps.AppState.session.elapsedTime || 0) - (__hsDeps.AppState.session.lastRecordedTime || 0));
            __hsDeps.StatisticsEngine.recordTime(deltaSec);
            __hsDeps.AppState.session.lastRecordedTime = __hsDeps.AppState.session.elapsedTime || 0;
            __hsDeps.StorageService.flushSaveActiveSession();
            if (__hsDeps.AppState.focusMode) {
              __hsDeps.AppState.focusMode = false;
              document.body.classList.remove('focus-mode');
            }
          }

          if (view === 'continue') {
            const saved = __hsDeps.StorageService.loadSavedSession();
            if (saved && !saved.isCompleted && Array.isArray(saved.sentenceIds) && saved.sentenceIds.length > 0) {
              const sentences = saved.sentenceIds.map(function (id) {
                const m = (0,__hsDeps.findSentenceMeta)(id);
                return m ? m.sentence : null;
              }).filter(Boolean);
              if (sentences.length === saved.sentenceIds.length && sentences.length > 0) {
                __hsDeps.DictationEngine.startSession({
                  mode: saved.mode || 'lesson',
                  title: saved.title,
                  subtitle: saved.subtitle,
                  courseId: saved.courseId,
                  lessonId: saved.lessonId,
                  sentences: sentences,
                  startIndex: saved.sentenceIndex || 0,
                  answers: saved.answers || {},
                  rawAnswersByMode: saved.rawAnswersByMode || {},
                  checked: saved.checked || {},
                  slotReveals: saved.slotReveals || {},
                  mistakeSlotIndices: saved.mistakeSlotIndices || {},
                  answerModes: saved.answerModes || {},
                  elapsedTime: saved.elapsedTime || 0, groupReview:saved.groupReview, difficulty:saved.difficulty,activeSlotIndex:saved.activeSlotIndex
                });
                return;
              }
            }
            if(saved&&!saved.isCompleted&&saved.sentenceIds&&saved.sentenceIds.length&&saved.sentenceIds.some(id=>!(0,__hsDeps.findSentenceMeta)(id))&&__hsDeps.AppState.data.syncing){(0,__hsDeps.showToast)('Đang đồng bộ phiên học','Chờ xác minh nội dung lớp rồi tiếp tục bài học.','info');return;}
            if(saved&&!saved.isCompleted&&saved.sentenceIds&&saved.sentenceIds.length&&saved.sentenceIds.some(id=>!(0,__hsDeps.findSentenceMeta)(id))){(0,__hsDeps.showToast)('Không thể mở phiên trước','Nếu đây là bài của lớp, hãy nhập lại mã lớp.','warning');view='classes';}
            else if (__hsDeps.AppState.data.courses.length > 0 && __hsDeps.AppState.data.courses[0].lessons.length > 0) {
              __hsDeps.DictationEngine.startLesson(__hsDeps.AppState.data.courses[0].id, __hsDeps.AppState.data.courses[0].lessons[0].id, true);
              return;
            }
            if(view==='continue')view = 'courses';
          }

          if (view === 'saved') {
            __hsDeps.AppState.currentView = 'review';
            __hsDeps.AppState.reviewTab = 'bookmarks';
            __hsDeps.UIEngine.render();
            return;
          }

          if (view === 'course-detail' && params && params.courseId) {
            __hsDeps.AppState.currentCourse = __hsDeps.AppState.data.courses.find(function (c) { return c.id === params.courseId; }) || null;
            if(!__hsDeps.AppState.currentCourse){view='courses';}else{__hsDeps.AppState.lessonSearch='';__hsDeps.AppState.courseFilter='all';}
          }

          __hsDeps.AppState.currentView = view;
          __hsDeps.UIEngine.render();
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
      };
return Router;
}
