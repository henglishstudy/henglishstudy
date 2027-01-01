// Factory: initialization and patch order are controlled by main.js.
export default function createReviewEngine(__hsDeps){
const ReviewEngine = {
        recordOutcome(sentenceId, isCleanSuccess, wrongWords, alreadyReviewedInSession) {
          const now = Date.now();
          const rev = __hsDeps.AppState.review[sentenceId] || { streak: 0, nextReviewAt: null, lastReviewedAt: null };
          if (isCleanSuccess) {
            if (!alreadyReviewedInSession) {
              rev.streak = (rev.streak || 0) + 1;
            } else if (!rev.streak) {
              rev.streak = 1;
            }
            let delay = __hsDeps.APP_CONFIG.SPACED_INTERVALS_MS.streak1;
            if (rev.streak === 2) delay = __hsDeps.APP_CONFIG.SPACED_INTERVALS_MS.streak2;
            else if (rev.streak === 3) delay = __hsDeps.APP_CONFIG.SPACED_INTERVALS_MS.streak3;
            else if (rev.streak === 4) delay = __hsDeps.APP_CONFIG.SPACED_INTERVALS_MS.streak4;
            else if (rev.streak >= 5) delay = __hsDeps.APP_CONFIG.SPACED_INTERVALS_MS.mastered;
            rev.nextReviewAt = new Date(now + delay).toISOString();
          } else {
            rev.streak = 0;
            rev.nextReviewAt = new Date(now + __hsDeps.APP_CONFIG.SPACED_INTERVALS_MS.wrong).toISOString();

            const m = __hsDeps.AppState.mistakes[sentenceId] || { count: 0, wrongWords: {}, lastAt: null };
            m.count = (m.count || 0) + 1;
            m.lastAt = new Date(now).toISOString();
            (wrongWords || []).forEach(function (w) {
              if (!w) return;
              const key = w.toLowerCase();
              m.wrongWords[key] = (m.wrongWords[key] || 0) + 1;
            });
            __hsDeps.AppState.mistakes[sentenceId] = m;
            __hsDeps.StorageService.saveMistakes();
          }
          rev.lastReviewedAt = new Date(now).toISOString();
          __hsDeps.AppState.review[sentenceId] = rev;
          __hsDeps.StorageService.saveReview();
        },
        toggleBookmark(sentenceId) {
          if (!sentenceId) return;
          if (__hsDeps.AppState.bookmarks[sentenceId]) {
            delete __hsDeps.AppState.bookmarks[sentenceId];
            (0,__hsDeps.showToast)('Đã bỏ đánh dấu', 'Câu đã được gỡ khỏi danh sách đã lưu.');
          } else {
            __hsDeps.AppState.bookmarks[sentenceId] = new Date().toISOString();
            (0,__hsDeps.showToast)('Đã lưu câu', 'Bạn có thể ôn lại câu này trong mục Câu đã lưu.');
          }
          __hsDeps.StorageService.saveBookmarks();
          __hsDeps.UIEngine.updateSidebarBadges();
          if (__hsDeps.AppState.currentView === 'dictation') {
            __hsDeps.UIEngine.updateDockDOM();
          } else {
            __hsDeps.UIEngine.render();
          }
        },
        getMistakeSentenceIds() {
          return Object.keys(__hsDeps.AppState.mistakes).filter(function (id) {
            return !!(0,__hsDeps.findSentenceMeta)(id);
          });
        },
        getBookmarkSentenceIds() {
          return Object.keys(__hsDeps.AppState.bookmarks).filter(function (id) {
            return !!(0,__hsDeps.findSentenceMeta)(id);
          });
        },
        getDueSentenceIds() {
          const now = Date.now();
          return Object.keys(__hsDeps.AppState.review).filter(function (id) {
            const item = __hsDeps.AppState.review[id];
            if (!item || !item.nextReviewAt) return false;
            return new Date(item.nextReviewAt).getTime() <= now && !!(0,__hsDeps.findSentenceMeta)(id);
          });
        },
        getCombinedReviewCount() {
          const merged = new Set([].concat(this.getMistakeSentenceIds(), this.getDueSentenceIds()));
          return merged.size;
        },
        startReviewSession(kind) {
          let ids = [];
          let title = 'Ôn tập';
          if (kind === 'mistakes') {
            ids = this.getMistakeSentenceIds();
            title = 'Ôn tập câu từng sai';
          } else if (kind === 'bookmarks') {
            ids = this.getBookmarkSentenceIds();
            title = 'Câu đã lưu';
          } else if (kind === 'due') {
            ids = this.getDueSentenceIds();
            title = 'Câu đến hạn ôn tập';
          } else if (kind === 'random') {
            title = 'Luyện tập ngẫu nhiên';
            const studiedIds = Object.keys(__hsDeps.AppState.progress).filter(function (id) { return !!(0,__hsDeps.findSentenceMeta)(id); });
            if (studiedIds.length > 0) {
              ids = studiedIds;
            } else {
              __hsDeps.AppState.data.courses.forEach(function (c) {
                c.lessons.forEach(function (l) {
                  l.sentences.forEach(function (s) { ids.push(s.id); });
                });
              });
            }
            ids = ids.slice().sort(function () { return Math.random() - 0.5; }).slice(0, 15);
          }

          const uniqueIds = Array.from(new Set(ids));
          const sentences = uniqueIds.map(function (id) {
            const meta = (0,__hsDeps.findSentenceMeta)(id);
            return meta ? meta.sentence : null;
          }).filter(Boolean);

          if (sentences.length === 0) {
            (0,__hsDeps.showToast)('Chưa có câu phù hợp', 'Hãy học thêm bài học hoặc đánh dấu câu cần ôn tập.', 'warning');
            return;
          }

          __hsDeps.DictationEngine.startSession({
            mode: kind,
            title: title,
            subtitle: 'Trung tâm ôn tập',
            sentences: sentences
          });
        },
        removeMistake(sentenceId) {
          delete __hsDeps.AppState.mistakes[sentenceId];
          __hsDeps.StorageService.saveMistakes();
          __hsDeps.UIEngine.updateSidebarBadges();
          __hsDeps.UIEngine.render();
        }
      };
return ReviewEngine;
}
