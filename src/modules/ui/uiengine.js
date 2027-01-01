// Factory: initialization and patch order are controlled by main.js.
export default function createUIEngine(__hsDeps){
const UIEngine = {
        getCourseStats(course) {
          let completed = 0;
          course.lessons.forEach(function (lesson) {
            lesson.sentences.forEach(function (s) {
              if (__hsDeps.AppState.progress[s.id] && __hsDeps.AppState.progress[s.id].isCompleted) completed++;
            });
          });
          const pct = course.totalSentences > 0 ? Math.round((completed / course.totalSentences) * 100) : 0;
          let status = 'Chưa học';
          if (completed > 0 && completed < course.totalSentences) status = 'Đang học';
          if (course.totalSentences > 0 && completed >= course.totalSentences) status = 'Hoàn thành';
          return { completed: completed, total: course.totalSentences, pct: pct, status: status };
        },
        getLessonStats(lesson) {
          let completed = 0;
          lesson.sentences.forEach(function (s) {
            if (__hsDeps.AppState.progress[s.id] && __hsDeps.AppState.progress[s.id].isCompleted) completed++;
          });
          const pct = lesson.totalSentences > 0 ? Math.round((completed / lesson.totalSentences) * 100) : 0;
          let status = 'unstarted';
          if (completed > 0 && completed < lesson.totalSentences) status = 'learning';
          if (lesson.totalSentences > 0 && completed >= lesson.totalSentences) status = 'completed';
          return { completed: completed, total: lesson.totalSentences, pct: pct, status: status };
        },
        updateSidebarBadges() {
          const summary = __hsDeps.StatisticsEngine.getSummary();
          const streakEl = document.getElementById('header-streak-text');
          if (streakEl) streakEl.textContent = summary.streak + ' ngày';

          const cEl = document.getElementById('nav-count-courses');
          if (cEl) cEl.textContent = __hsDeps.AppState.data.totalCourses || '';
          const classEl=document.getElementById('nav-count-classes');if(classEl)classEl.textContent=(__hsDeps.AppState.data.classes||[]).length||'';

          const revTotal = __hsDeps.ReviewEngine.getCombinedReviewCount();
          const rEl = document.getElementById('nav-count-review');
          if (rEl) rEl.textContent = revTotal > 0 ? revTotal : '';

          const savedCount = __hsDeps.ReviewEngine.getBookmarkSentenceIds().length;
          const sEl = document.getElementById('nav-count-saved');
          if (sEl) sEl.textContent = savedCount > 0 ? savedCount : '';

          const vocabCount = Object.keys(__hsDeps.AppState.vocabulary).length;
          const vEl = document.getElementById('nav-count-vocab');
          if (vEl) vEl.textContent = vocabCount > 0 ? vocabCount : '';
          const srsDue = (typeof __hsDeps.FlashcardEngine !== 'undefined' && __hsDeps.FlashcardEngine.getDueCount) ? __hsDeps.FlashcardEngine.getDueCount() : 0;
          const srsEl = document.getElementById('nav-count-srs');
          if (srsEl) srsEl.textContent = srsDue > 0 ? srsDue : '';
          const topVocabEl = document.getElementById('nav-count-vocab-top');
          if (topVocabEl) topVocabEl.textContent = srsDue > 0 ? srsDue : (vocabCount > 0 ? vocabCount : '');

          const dotEl = document.getElementById('sidebar-status-dot');
          if (dotEl) {
            dotEl.classList.remove('syncing', 'error');
            if (__hsDeps.AppState.data.syncing || __hsDeps.AppState.data.source === 'cache' || __hsDeps.AppState.data.source === 'loading') {
              dotEl.classList.add('syncing');
            } else if (__hsDeps.AppState.data.source === 'error') {
              dotEl.classList.add('error');
            }
          }

          const srcEl = document.getElementById('sidebar-data-source');
          const sumEl = document.getElementById('sidebar-data-summary');
          const timeEl = document.getElementById('sidebar-sync-time');
          if (srcEl) {
            srcEl.textContent = __hsDeps.AppState.data.syncing && __hsDeps.AppState.data.source !== 'loading' ? 'Đang đồng bộ…' : __hsDeps.AppState.data.source === 'github'
              ? 'Đã đồng bộ'
              : __hsDeps.AppState.data.source === 'gas'
              ? 'Đã đồng bộ'
              : __hsDeps.AppState.data.source === 'cache'
              ? 'Đang học ngoại tuyến'
              : __hsDeps.AppState.data.source === 'error'
              ? 'Chưa kết nối'
              : __hsDeps.AppState.data.source === 'loading'
              ? 'Đang tải bài học...'
              : 'Khám phá bài học';
          }
          if (sumEl) {
            sumEl.textContent = __hsDeps.AppState.data.source==='loading'?'Đang chuẩn bị nội dung':(__hsDeps.AppState.data.totalCourses || 0) + ' khóa học · ' + (__hsDeps.AppState.data.totalSentences || 0) + ' câu';
          }
          if (timeEl) {
            timeEl.textContent = __hsDeps.AppState.data.lastSyncAt
              ? 'Cập nhật: ' + new Date(__hsDeps.AppState.data.lastSyncAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
              : '';
          }
        },
        updateNavActiveStates() {
          const view = __hsDeps.AppState.currentView;
          const sidebar = document.getElementById('sidebar');
          const main = document.getElementById('main-content');

          if (view === 'dictation') {
            sidebar.classList.add('hidden-mode');
            main.classList.add('workspace-mode');
          } else {
            sidebar.classList.remove('hidden-mode');
            main.classList.remove('workspace-mode');
          }

          if (__hsDeps.AppState.settings.sidebarCollapsed) {
            sidebar.classList.add('collapsed');
          } else {
            sidebar.classList.remove('collapsed');
          }

          document.querySelectorAll('.nav-item, .mobile-nav-btn').forEach(function (btn) {
            const route = btn.getAttribute('data-route');
            const isActive = (route === view && !(route==='review' && __hsDeps.AppState.reviewTab==='bookmarks')) ||
              (route === 'courses' && ['course-detail','custom-practice','dictation','results','lesson-review'].includes(view)) ||
              (route === 'exercises' && ['exercise-detail','exercise-run','exercise-result','listening-studio'].includes(view)) ||
              (route === 'study-hub' && (['courses','course-detail','custom-practice','dictation','results','vocabulary','exercises','exercise-detail','exercise-run','exercise-result','listening-studio'].includes(view) || (view==='flashcards' && __hsDeps.AppState.flashcardState.mode!=='recall'))) ||
              (route === 'review-hub' && (['personal-review','review','lesson-review','saved','mistake-notebook'].includes(view) || (btn.classList.contains('mobile-nav-btn') && view==='flashcards' && __hsDeps.AppState.flashcardState.mode==='recall'))) ||
              (route === 'more' && (btn.classList.contains('mobile-nav-btn') ? ['statistics','settings','focus','about','my-library','learning-report','learning-roadmap','smart-plan','skill-map','engineering'] : ['settings','about','learning-report','engineering']).includes(view)) ||
              (route === 'review' && view === 'review' && __hsDeps.AppState.reviewTab !== 'bookmarks') ||
              (route === 'saved' && view === 'review' && __hsDeps.AppState.reviewTab === 'bookmarks');
            btn.classList.toggle('active', isActive);
            if(isActive)btn.setAttribute('aria-current','page');else btn.removeAttribute('aria-current');
          });
          const vocabDropBtn = document.querySelector('#top-nav-vocab > button');
          if (vocabDropBtn) {
            const vocabActive = view === 'vocabulary' || view === 'flashcards';
            vocabDropBtn.classList.toggle('active', vocabActive);
          }
        },
        render() {
          __hsDeps.ImmersiveUI.sync(__hsDeps.AppState.currentView);
          this.updateSidebarBadges();
          this.updateNavActiveStates();

          const root = document.getElementById('view-root');
          if (!root) return;
          root.dataset.view=__hsDeps.AppState.currentView;

          const dataViews=['home','courses','course-detail','custom-practice','classes','exercises','review','vocabulary','flashcards','dictation','results','lesson-review','personal-review','my-library','study-hub','review-hub','smart-plan','mistake-notebook','skill-map','listening-studio'];
          if(dataViews.includes(__hsDeps.AppState.currentView)&&__hsDeps.AppState.data.source==='loading'){
            root.className='container';root.innerHTML=__hsDeps.StudyUI.loading();(0,__hsDeps.refreshIcons)();return;
          }
          const requiresCourses = ['course-detail','custom-practice','dictation','results'].includes(__hsDeps.AppState.currentView);
          if ((requiresCourses||['review','vocabulary','flashcards'].includes(__hsDeps.AppState.currentView)) && __hsDeps.AppState.data.source === 'error' && __hsDeps.AppState.data.courses.length === 0) {
            root.className = 'container';
            root.innerHTML = this.renderEmptyOrErrorState(
              '	Không thể tải dữ liệu bài học',
              __hsDeps.LearnerMessages.learningUnavailable,
              'Tải lại dữ liệu',
              'refresh-data'
            );
            (0,__hsDeps.refreshIcons)();
            return;
          }

          if (requiresCourses && __hsDeps.AppState.data.source !== 'loading' && __hsDeps.AppState.data.courses.length === 0) {
            root.className = 'container';
            root.innerHTML = this.renderEmptyOrErrorState(
              'Chưa có dữ liệu bài học',
              'Chưa có bài học nào. Vui lòng quay lại sau.',
              'Làm mới dữ liệu',
              'refresh-data'
            );
            (0,__hsDeps.refreshIcons)();
            return;
          }

          root.className = ['dictation','exercise-run'].includes(__hsDeps.AppState.currentView) ? 'container-wide' : 'container';

          switch (__hsDeps.AppState.currentView) {
            case 'home': root.innerHTML = this.renderHome(); break;
            case 'focus': root.innerHTML = __hsDeps.StudyPlanner.focusRoom(); break;
            case 'learning-roadmap': root.innerHTML = __hsDeps.Hen39.roadmap(); break;
            case 'courses': root.innerHTML = this.renderCourses(); break;
            case 'exercises': root.innerHTML = __hsDeps.StudyUI.exercise(); break;
            case 'exercise-detail': root.innerHTML = __hsDeps.ExerciseUI.detail(); break;
            case 'exercise-run': root.innerHTML = __hsDeps.ExerciseUI.workspace(); break;
            case 'exercise-result': root.innerHTML = __hsDeps.ExerciseUI.result(); break;
            case 'classes': root.innerHTML = '<div class="hs9-launch"><button class="btn btn-outline" data-route="ecosystem">🏫 Education Ecosystem</button></div>'+__hsDeps.StudyUI.classes(); break;
            case 'more': root.innerHTML = __hsDeps.StudyUI.more(); break;
            case 'study-hub': root.innerHTML = __hsDeps.HS6Navigation.study(); break;
            case 'review-hub': root.innerHTML = __hsDeps.HS6Navigation.review(); break;
            case 'smart-plan': root.innerHTML = __hsDeps.HS7.planHTML(); break;
            case 'mistake-notebook': root.innerHTML = __hsDeps.HS7.notebookHTML(); break;
            case 'skill-map': root.innerHTML = __hsDeps.HS7.skillHTML(); break;
            case 'listening-studio': root.innerHTML = __hsDeps.HS7.studioHTML(); break;
            case 'engineering': root.innerHTML = __hsDeps.HS8Engineering.html(); break;
            case 'ecosystem': root.innerHTML = __hsDeps.HS9.html(); break;
            case 'course-detail': root.innerHTML = this.renderCourseDetail(); break;
            case 'custom-practice': root.innerHTML = this.renderCustomPractice(); break;
            case 'dictation': root.innerHTML = this.renderDictation(); break;
            case 'results': root.innerHTML = this.renderResults(); break;
            case 'review': root.innerHTML = this.renderReview(); break;
            case 'lesson-review': root.innerHTML = __hsDeps.Hen2.reviewHTML(); break;
            case 'personal-review': root.innerHTML = __hsDeps.Hen3.queueHTML(); break;
            case 'my-library': root.innerHTML=__hsDeps.Hen5.library(); break;
            case 'learning-report': root.innerHTML=__hsDeps.Hen5.reports(); break;
            case 'vocabulary': root.innerHTML = this.renderVocabulary(); break;
            case 'flashcards': root.innerHTML = this.renderFlashcards(); break;
            case 'statistics': root.innerHTML = this.renderStatistics(); break;
            case 'settings': root.innerHTML = this.renderSettingsView(); break;
            case 'about': root.innerHTML = this.renderAboutView(); break;
            default: root.innerHTML = this.renderHome();
          }

          if (__hsDeps.AppState.currentView === 'dictation') {
            this.bindDictationInputEvents();
          }
          (0,__hsDeps.refreshIcons)();
          if (window.RevealEngine && typeof window.RevealEngine.scan === 'function') {
            window.RevealEngine.scan(root);
          }
          if (window.MiniWidget && typeof window.MiniWidget.sync === 'function') {
            window.MiniWidget.sync();
          }
        },
        renderEmptyOrErrorState(title, desc, btnLabel, actionName) {
          return '<div class="card" style="text-align:center;padding:48px 24px;max-width:560px;margin:32px auto">' +
            '<div style="width:48px;height:48px;border-radius:14px;background:var(--soft);color:var(--p);display:inline-flex;align-items:center;justify-content:center;margin-bottom:14px">' +
              (0,__hsDeps.renderSvgIcon)('inbox', { width: 24, height: 24 }) +
            '</div>' +
            '<h2 style="font-size:20px;margin-bottom:8px">' + (0,__hsDeps.escapeHtml)(title) + '</h2>' +
            '<p style="color:var(--muted);font-size:14px;margin-bottom:20px">' + (0,__hsDeps.escapeHtml)(desc) + '</p>' +
            (btnLabel ? '<button class="btn btn-primary" data-empty-action="' + (0,__hsDeps.escapeHtml)(actionName || '') + '">' + (0,__hsDeps.escapeHtml)(btnLabel) + '</button>' : '') +
          '</div>';
        },
        renderCourseCardHTML(course) {
          const stats = this.getCourseStats(course);
          const themeIdx = (0,__hsDeps.hashString)(course.name) % __hsDeps.COURSE_COVER_THEMES.length;
          const theme = __hsDeps.COURSE_COVER_THEMES[themeIdx];
          const level = (0,__hsDeps.extractCourseLevel)(course.name);
          const isDark = __hsDeps.AppState.settings.theme === 'dark';
          const coverBg = isDark ? 'var(--surface-subtle)' : theme.bg;
          const coverFg = isDark ? 'var(--ink)' : theme.fg;
          const btnText = stats.completed > 0 ? 'Tiếp tục' : 'Bắt đầu';

          return '<article class="course-card" data-course-id="' + (0,__hsDeps.escapeHtml)(course.id) + '">' +
            '<div class="course-cover" style="background:' + coverBg + ';color:' + coverFg + '">' +
              (level ? '<span class="course-level-badge">' + (0,__hsDeps.escapeHtml)(level) + '</span>' : '<span></span>') +
              '<div class="course-cover-title">' + (0,__hsDeps.escapeHtml)(course.name) + '</div>' +
              (0,__hsDeps.renderSvgIcon)(theme.icon, { width: 78, height: 78, className: 'course-cover-pattern', style: 'color:' + theme.accent }) +
            '</div>' +
            '<div class="course-body">' +
              '<div class="meta-line tabular-nums">' +
                '<span>' + course.totalLessons + ' bài học</span>' +
                '<span aria-hidden="true">·</span>' +
                '<span>' + course.totalSentences + ' câu</span>' +
                '<span aria-hidden="true">·</span>' +
                '<span>' + stats.status + '</span>' +
              '</div>' +
              '<div>' +
                '<div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px">' +
                  '<span style="color:var(--muted)">Tiến độ</span>' +
                  '<span class="tabular-nums" style="font-weight:600">' + stats.pct + '% hoàn thành</span>' +
                '</div>' +
                '<div class="bar"><i style="width:' + stats.pct + '%"></i></div>' +
              '</div>' +
              '<div class="course-footer">' +
                '<span class="tabular-nums" style="font-size:12px;color:var(--muted)">' + stats.completed + '/' + stats.total + ' câu</span>' +
                '<button class="btn btn-outline-primary btn-sm" data-open-course="' + (0,__hsDeps.escapeHtml)(course.id) + '">' + btnText + '</button>' +
              '</div>' +
            '</div>' +
          '</article>';
        },
        renderHome() { return __hsDeps.StudyUI.home(); },
        renderCourses() { return __hsDeps.StudyUI.catalog(); },
        renderCourseDetail() {
          const course = __hsDeps.AppState.currentCourse || __hsDeps.AppState.data.courses[0];
          if (!course) return this.renderCourses();
          __hsDeps.AppState.currentCourse = course;

          const cStats = this.getCourseStats(course);
          const q = (0,__hsDeps.henSearch)(__hsDeps.AppState.lessonSearch);
          const filter = __hsDeps.AppState.courseFilter || 'all';
          const sort = __hsDeps.AppState.courseSort || 'sheet';

          let lessons = course.lessons.map(function (l, idx) {
            return { lesson: l, origIdx: idx, stats: UIEngine.getLessonStats(l) };
          });

          if (q) {
            lessons = lessons.filter(function (item) {
              return (0,__hsDeps.henSearch)(item.lesson.name).indexOf(q) !== -1;
            });
          }
          if (filter !== 'all') {
            lessons = lessons.filter(function (item) {
              return item.stats.status === filter;
            });
          }
          if (sort === 'progress') {
            lessons.sort(function (a, b) { return b.stats.pct - a.stats.pct; });
          }

          const useRoad = (typeof __hsDeps.StudyUI !== 'undefined' ? __hsDeps.StudyUI.lessonLayout : 'trail') === 'trail';
          const rowsHtml = lessons.map(function (item, idx) {
            const numStr = String(item.origIdx + 1).padStart(2, '0');
            const isDone = item.stats.status === 'completed';
            const btnLabel = isDone ? 'Làm lại' : item.stats.completed > 0 ? 'Tiếp tục' : 'Bắt đầu';
            const resumeFlag = !isDone;
            if (useRoad) {
              const pct = Math.max(0, Math.min(100, Number(item.stats.pct) || 0));
              const filledDots = pct >= 100 ? 3 : pct >= 50 ? 2 : pct > 0 ? 1 : 0;
              const crest = isDone
                ? (0,__hsDeps.renderSvgIcon)('check', { width: 11, height: 11 })
                : [0, 1, 2].map(function (d) { return '<i class="' + (d < filledDots ? 'on' : '') + '"></i>'; }).join('');
              const kickerText = isDone ? ('ĐÃ HOÀN THÀNH · ' + item.stats.total + ' CÂU') : (item.stats.completed > 0 ? ('ĐANG HỌC · ' + item.stats.completed + '/' + item.stats.total + ' CÂU') : ('BÀI HỌC · ' + item.stats.total + ' CÂU'));
              return '<div class="road-step ' + (idx % 2 === 0 ? 'is-odd' : 'is-even') + '">' +
                '<div class="road-node ' + (isDone ? 'is-done' : '') + '" style="--pct:' + pct + '%">' +
                  '<div class="road-node-crest" aria-hidden="true">' + crest + '</div>' +
                  '<div class="road-node-ring"><div class="road-node-inner tabular-nums">' + numStr + '</div></div>' +
                '</div>' +
                '<div class="road-bridge" aria-hidden="true"></div>' +
                '<button type="button" class="road-card ' + (isDone ? 'is-done' : '') + '" data-start-lesson="' + (0,__hsDeps.escapeHtml)(course.id) + '|' + (0,__hsDeps.escapeHtml)(item.lesson.id) + '|' + (resumeFlag ? '1' : '0') + '">' +
                  '<div class="road-card-top"><span class="road-kicker">' + (0,__hsDeps.escapeHtml)(kickerText) + '</span>' + (isDone ? '<span class="road-due">100%</span>' : '') + '</div>' +
                  '<h3 class="road-card-title">' + (0,__hsDeps.escapeHtml)(item.lesson.name) + '</h3>' +
                  '<div class="road-card-foot">' +
                    '<span class="road-cta">' + (0,__hsDeps.escapeHtml)(btnLabel) + ' ' + (0,__hsDeps.renderSvgIcon)('arrow-right', { width: 15, height: 15 }) + '</span>' +
                    '<span class="road-progress tabular-nums"><span class="road-progress-bar"><i style="width:' + pct + '%"></i></span><span>' + pct + '%</span></span>' +
                  '</div>' +
                '</button>' +
              '</div>';
            }
            return '<div class="lesson-row">' +
              '<div class="lesson-index ' + (isDone ? 'done' : '') + '">' + numStr + '</div>' +
              '<div class="lesson-info">' +
                '<div class="lesson-title">' + (0,__hsDeps.escapeHtml)(item.lesson.name) + '</div>' +
                '<div class="meta-line tabular-nums" style="margin-top:4px">' +
                  '<span>' + item.stats.completed + '/' + item.stats.total + ' câu hoàn thành</span>' +
                  '<span aria-hidden="true">·</span>' +
                  '<span>' + item.stats.pct + '%</span>' +
                '</div>' +
              '</div>' +
              '<div style="width:120px;display:none" class="md-progress">' +
                '<div class="bar"><i style="width:' + item.stats.pct + '%"></i></div>' +
              '</div>' +
              '<div style="display:flex;align-items:center;gap:8px;flex-shrink:0">' +
                '<button class="btn ' + (isDone ? 'btn-outline' : 'btn-primary') + ' btn-sm" data-start-lesson="' + (0,__hsDeps.escapeHtml)(course.id) + '|' + (0,__hsDeps.escapeHtml)(item.lesson.id) + '|' + (resumeFlag ? '1' : '0') + '">' + btnLabel + '</button>' +
              '</div>' +
            '</div>';
          }).join('');

          return '' +
            '<div style="margin-bottom:20px">' +
              '<div class="meta-line" style="margin-bottom:10px">' +
                '<button style="color:var(--muted);padding:0;font-weight:500" data-route="home">Trang chủ</button>' +
                '<span>/</span>' +
                '<button style="color:var(--muted);padding:0;font-weight:500" data-route="courses">Dictation</button>' +
                '<span>/</span>' +
                '<span style="color:var(--ink);font-weight:600">' + (0,__hsDeps.escapeHtml)(course.name) + '</span>' +
              '</div>' +
              '<div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap">' +
                '<div>' +
                  '<h1 style="font-size:26px;font-weight:700">' + (0,__hsDeps.escapeHtml)(course.name) + '</h1>' +
                  '<div class="meta-line tabular-nums" style="margin-top:6px">' +
                    '<span>' + course.totalLessons + ' bài học</span>' +
                    '<span aria-hidden="true">·</span>' +
                    '<span>' + course.totalSentences + ' câu</span>' +
                    '<span aria-hidden="true">·</span>' +
                    '<span>' + cStats.completed + '/' + cStats.total + ' câu hoàn thành</span>' +
                  '</div>' +
                '</div>' +
                '<div style="min-width:240px;flex:0 1 300px">' +
                  '<div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px">' +
                    '<span style="color:var(--muted)">Tiến độ khóa học</span>' +
                    '<strong class="tabular-nums">' + cStats.pct + '%</strong>' +
                  '</div>' +
                  '<div class="bar"><i style="width:' + cStats.pct + '%"></i></div>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:16px">' +
              '<div class="segmented" role="tablist">' +
                '<button class="segmented-btn ' + (filter === 'all' ? 'active' : '') + '" data-lesson-filter="all">Tất cả</button>' +
                '<button class="segmented-btn ' + (filter === 'unstarted' ? 'active' : '') + '" data-lesson-filter="unstarted">Chưa học</button>' +
                '<button class="segmented-btn ' + (filter === 'learning' ? 'active' : '') + '" data-lesson-filter="learning">Đang học</button>' +
                '<button class="segmented-btn ' + (filter === 'completed' ? 'active' : '') + '" data-lesson-filter="completed">Đã hoàn thành</button>' +
              '</div>' +
              '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">' +
                '<input id="lesson-search-input" class="text-input" type="search" placeholder="Tìm kiếm bài học..." value="' + (0,__hsDeps.escapeHtml)(__hsDeps.AppState.lessonSearch || '') + '" style="width:220px" />' +
                '<select id="lesson-sort-select" class="select-input">' +
                  '<option value="sheet" ' + (sort === 'sheet' ? 'selected' : '') + '>Thứ tự bài học</option>' +
                  '<option value="progress" ' + (sort === 'progress' ? 'selected' : '') + '>Theo tiến độ</option>' +
                '</select>' +
              '</div>' +
            '</div>' +
            (lessons.length > 0
              ? (useRoad ? '<div class="road-board"><div class="road-path">' + rowsHtml + '</div></div>' : '<div class="lesson-list">' + rowsHtml + '</div>')
              : this.renderEmptyOrErrorState('Không có bài học phù hợp', 'Thử đổi bộ lọc hoặc xóa từ khóa tìm kiếm.', 'Hiện tất cả bài học', 'clear-lesson-filter'));
        },
        getCustomPracticePool(cfg) {
          const cId = cfg.courseId || 'all';
          const source = cfg.source || 'unlearned';
          const mistakeSet = new Set(__hsDeps.ReviewEngine.getMistakeSentenceIds());
          const dueSet = new Set(__hsDeps.ReviewEngine.getDueSentenceIds());
          const bmSet = new Set(__hsDeps.ReviewEngine.getBookmarkSentenceIds());
          const pool = [];

          __hsDeps.AppState.data.courses.forEach(function (c) {
            if (cId !== 'all' && c.id !== cId) return;
            c.lessons.forEach(function (l) {
              l.sentences.forEach(function (s) {
                const prog = __hsDeps.AppState.progress[s.id];
                if (source === 'unlearned' && prog && prog.isCompleted) return;
                if (source === 'mistakes' && !mistakeSet.has(s.id)) return;
                if (source === 'due' && !dueSet.has(s.id)) return;
                if (source === 'bookmarks' && !bmSet.has(s.id)) return;
                pool.push(s);
              });
            });
          });
          return pool;
        },
        renderCustomPractice() {
          const cfg = __hsDeps.AppState.customPracticeConfig;
          const pool = this.getCustomPracticePool(cfg);
          const selectedCount = Math.min(pool.length, Math.max(5, Number(cfg.count || 15)));
          const courseOpts = __hsDeps.AppState.data.courses.map(function (c) {
            return '<option value="' + (0,__hsDeps.escapeHtml)(c.id) + '" ' + (cfg.courseId === c.id ? 'selected' : '') + '>' + (0,__hsDeps.escapeHtml)(c.name) + ' (' + c.totalSentences + ' câu)</option>';
          }).join('');

          return '' +
            '<div class="section-header">' +
              '<div>' +
                '<h1 style="font-size:26px;font-weight:700">Luyện tập tùy chỉnh</h1>' +
                '<p class="section-subtitle">Lọc nhanh câu hỏi theo khóa học, trạng thái và số lượng bạn muốn ôn trong phiên này</p>' +
              '</div>' +
            '</div>' +
            '<div class="card" style="max-width:740px;display:flex;flex-direction:column;gap:16px">' +
              '<div class="setting-row">' +
                '<div><div class="setting-title">Khóa học nguồn</div><div class="setting-desc">Chọn toàn bộ hoặc giới hạn trong một khóa học</div></div>' +
                '<select id="cp-course-select" class="select-input" style="max-width:280px">' +
                  '<option value="all" ' + (cfg.courseId === 'all' ? 'selected' : '') + '>Tất cả khóa học</option>' + courseOpts +
                '</select>' +
              '</div>' +
              '<div class="setting-row">' +
                '<div><div class="setting-title">Nhóm câu hỏi</div><div class="setting-desc">Ưu tiên câu chưa hoàn thành, câu từng sai hoặc đến hạn ôn</div></div>' +
                '<select id="cp-source-select" class="select-input" style="max-width:280px">' +
                  '<option value="unlearned" ' + (cfg.source === 'unlearned' ? 'selected' : '') + '>Câu chưa hoàn thành</option>' +
                  '<option value="mistakes" ' + (cfg.source === 'mistakes' ? 'selected' : '') + '>Câu từng sai</option>' +
                  '<option value="due" ' + (cfg.source === 'due' ? 'selected' : '') + '>Đến hạn ôn tập</option>' +
                  '<option value="bookmarks" ' + (cfg.source === 'bookmarks' ? 'selected' : '') + '>Câu đã lưu</option>' +
                  '<option value="all" ' + (cfg.source === 'all' ? 'selected' : '') + '>Tất cả câu</option>' +
                '</select>' +
              '</div>' +
              '<div class="setting-row">' +
                '<div><div class="setting-title">Số lượng câu tối đa: <span id="cp-count-label" class="mono">' + cfg.count + ' câu</span></div><div class="setting-desc">Từ 5 đến 100 câu mỗi phiên</div></div>' +
                '<input id="cp-count-range" type="range" min="5" max="100" step="5" value="' + cfg.count + '" style="width:180px;accent-color:var(--p)" />' +
              '</div>' +
              '<div class="setting-row">' +
                '<div><div class="setting-title">Xáo trộn thứ tự câu</div><div class="setting-desc">Trộn ngẫu nhiên để luyện phản xạ nghe tự nhiên hơn</div></div>' +
                '<label class="switch"><input id="cp-shuffle-toggle" type="checkbox" ' + (cfg.shuffle ? 'checked' : '') + ' /><span class="switch-slider"></span></label>' +
              '</div>' +
              '<div style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;padding-top:12px;border-top:1px solid var(--line)">' +
                '<div class="meta-line tabular-nums">Tìm thấy <strong>' + pool.length + '</strong> câu phù hợp · Phiên mới sẽ lấy <strong>' + selectedCount + '</strong> câu</div>' +
                '<button id="cp-start-btn" class="btn btn-primary" ' + (pool.length === 0 ? 'disabled style="opacity:0.5;cursor:not-allowed"' : '') + '>' +
                  (0,__hsDeps.renderSvgIcon)('play', { width: 16, height: 16 }) +
                  '<span>Bắt đầu luyện tập</span>' +
                '</button>' +
              '</div>' +
            '</div>';
        },
        renderWorkspaceTopbarHTML() {
          const s = __hsDeps.AppState.session;
          const total = s.sentences.length;
          const currentNum = s.sentenceIndex + 1;
          const doneCount = s.sentences.filter(sent => __hsDeps.DictationEngine.hasAttempt(sent.id)).length;
          const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;
          const backLabel = s.subtitle || 'Khóa học';

          return '<div class="workspace-topbar">' +
            '<div class="workspace-top-left">' +
              '<button id="ws-back-btn" class="btn btn-outline btn-sm" aria-label="Quay lại khóa học" title="Quay lại khóa học">' +
                (0,__hsDeps.renderSvgIcon)('arrow-left', { width: 15, height: 15 }) +
                '<span style="max-width:150px;overflow:hidden;text-overflow:ellipsis">' + (0,__hsDeps.escapeHtml)(backLabel) + '</span>' +
              '</button>' +
              '<button id="ws-drawer-btn" class="icon-btn" title="Danh sách câu hỏi" aria-label="Mở danh sách câu hỏi">' +
                (0,__hsDeps.renderSvgIcon)('list', { width: 18, height: 18 }) +
              '</button>' +
            '</div>' +
            '<div class="workspace-top-center">' +
              '<div style="min-width:0">' +
                '<div class="workspace-breadcrumb">Trang chủ / ' + (0,__hsDeps.escapeHtml)(backLabel) + ' / ' + (0,__hsDeps.escapeHtml)(s.title) + '</div>' +
                '<div class="workspace-lesson-name">' + (0,__hsDeps.escapeHtml)(s.title) + '</div>' +
              '</div>' +
              '<div class="workspace-counter-block">' +
                '<div class="workspace-counter-text tabular-nums">' +
                  '<span><strong>Câu ' + currentNum + '</strong> / ' + total + '</span>' +
                  '<span title="Số câu đã kiểm tra hoặc xem đáp án">Đã làm ' + doneCount + ' câu</span>' +
                '</div>' +
                '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
              '</div>' +
            '</div>' +
            '<div class="workspace-top-right">' +
              '<div class="timer-chip ' + (s.isPaused ? 'paused' : '') + '">' +
                (0,__hsDeps.renderSvgIcon)('clock', { width: 15, height: 15 }) +
                '<span id="workspace-timer-value">' + (0,__hsDeps.formatDuration)(s.elapsedTime) + '</span>' +
              '</div>' +
              '<button id="ws-pause-btn" class="icon-btn" title="' + (s.isPaused ? 'Tiếp tục (Alt+P)' : 'Tạm dừng (Alt+P)') + '">' +
                (0,__hsDeps.renderSvgIcon)(s.isPaused ? 'play' : 'pause', { width: 17, height: 17 }) +
              '</button>' +
              '<button id="ws-quick-settings-btn" class="icon-btn" title="Cài đặt âm thanh & luyện tập">' +
                (0,__hsDeps.renderSvgIcon)('sliders-horizontal', { width: 17, height: 17 }) +
              '</button>' +
              '<button id="ws-shortcuts-btn" class="icon-btn" title="Xem phím tắt">' +
                (0,__hsDeps.renderSvgIcon)('keyboard', { width: 17, height: 17 }) +
              '</button>' +
              '<button id="ws-focus-btn" class="icon-btn ' + (__hsDeps.AppState.focusMode ? 'active' : '') + '" title="Chế độ tập trung (Alt+F)">' +
                (0,__hsDeps.renderSvgIcon)(__hsDeps.AppState.focusMode ? 'minimize-2' : 'maximize-2', { width: 17, height: 17 }) +
              '</button>' +
            '</div>' +
          '</div>';
        },
        renderWorkspaceTopbarOnly() {
          const holder = document.getElementById('ws-topbar-holder');
          if (holder) {
            holder.innerHTML = this.renderWorkspaceTopbarHTML();
            (0,__hsDeps.refreshIcons)();
          }
        },
        buildFeedbackHTML(sentence) {
          if (!sentence) return '';
          const checkedInfo = __hsDeps.AppState.session.checked[sentence.id] || {};
          if (!checkedInfo.result && !checkedInfo.revealed) return '';

          const res = checkedInfo.result;
          const diff = __hsDeps.DictationEngine.getDifficulty();
          const showTrans = !!__hsDeps.AppState.settings.showTranslation && diff !== 'blind';
          const targetTokens = __hsDeps.AnswerEngine.tokenizeDisplay(sentence.english);
          const vocabSet = __hsDeps.AppState.settings.highlightVocabulary
            ? __hsDeps.VocabularyEngine.findTokenRanges(targetTokens, sentence.vocab)
            : new Set();

          const answerTokensHtml = __hsDeps.VocabularyEngine.renderTokensWithContinuousHighlight(targetTokens, vocabSet);

          let vocabStripHtml = '';
          if (sentence.vocab && sentence.vocab.length > 0) {
            const btns = sentence.vocab.map(function (phrase, index) {
              const gloss = (0,__hsDeps.splitVocabGloss)(phrase);
              const saved = __hsDeps.VocabularyEngine.isSaved(sentence.id, phrase);
              return '<div class="vocab-chip-group vocab-color-'+(index%8)+'">' +
                '<button class="vocab-chip-speak" data-speak-word="' + (0,__hsDeps.escapeHtml)(gloss.en) + '" title="Phát âm: ' + (0,__hsDeps.escapeHtml)(gloss.en) + '">' +
                  (0,__hsDeps.renderSvgIcon)('volume-2', { width: 14, height: 14 }) +
                  '<span>' + (0,__hsDeps.escapeHtml)(gloss.en) + '</span>' +
                  (gloss.vi ? '<span class="vocab-chip-gloss">: ' + (0,__hsDeps.escapeHtml)(gloss.vi) + '</span>' : '') +
                '</button>' +
                '<button class="vocab-chip-save" data-save-vocab="' + (0,__hsDeps.escapeHtml)(phrase) + '" title="' + (saved ? 'Đã lưu · Bấm để bỏ lưu' : 'Lưu vào sổ tay từ vựng') + '" aria-label="' + (saved ? 'Bỏ lưu ' : 'Lưu ') + (0,__hsDeps.escapeHtml)(gloss.en) + '">' +
                  (0,__hsDeps.renderSvgIcon)(saved ? 'bookmark-check' : 'plus', { width: 14, height: 14 }) +
                '</button>' +
              '</div>';
            }).join('');
            vocabStripHtml = '<div class="vocab-strip">' + btns + '</div>';
          }

          // State 2: Incorrect (< 100%)
          let diffSectionHtml = '';
          if (res && !res.isPerfect && res.ops) {
            const diffTokensHtml = res.ops.map(function (op) {
              const isVocab = op.targetIdx >= 0 && vocabSet.has(op.targetIdx);
              if (op.type === 'match') {
                return '<span class="diff-token match ' + (isVocab ? 'vocab-highlight' : '') + '" data-speak-word="' + (0,__hsDeps.escapeHtml)(__hsDeps.AnswerEngine.stripPunct(op.expected)) + '" title="Bấm để nghe từ này">' + (0,__hsDeps.escapeHtml)(__hsDeps.AppState.settings.revealAfterWrong || checkedInfo.revealed ? op.expected : op.typed) + '</span>';
              }
              if (op.type === 'spelling' || op.type === 'sub') {
                return '<span class="diff-token ' + op.type + '">' +
                  '<span class="diff-typed-strike">' + (0,__hsDeps.escapeHtml)(op.typed) + '</span>' +
                  ((__hsDeps.AppState.settings.revealAfterWrong || checkedInfo.revealed) ? '<span data-speak-word="' + (0,__hsDeps.escapeHtml)(__hsDeps.AnswerEngine.stripPunct(op.expected)) + '">' + (0,__hsDeps.escapeHtml)(op.expected) + '</span>' : '') +
                '</span>';
              }
              if (op.type === 'missing') {
                return (__hsDeps.AppState.settings.revealAfterWrong || checkedInfo.revealed)
                  ? '<span class="diff-token missing" data-speak-word="' + (0,__hsDeps.escapeHtml)(__hsDeps.AnswerEngine.stripPunct(op.expected)) + '" title="Thiếu từ · Bấm để nghe">' + (0,__hsDeps.escapeHtml)(op.expected) + '</span>'
                  : '<span class="diff-token missing" title="Thiếu từ">___</span>';
              }
              return '<span class="diff-token extra diff-typed-strike" title="Từ thừa">' + (0,__hsDeps.escapeHtml)(op.typed) + '</span>';
            }).join('');
            diffSectionHtml =
              '<div>' +
                '<div class="diff-row-label">So sánh bài làm</div>' +
                '<div class="diff-sentence">' + diffTokensHtml + '</div>' +
              '</div>';
          }

          const revealed = !!checkedInfo.revealed;
          const perfect = !!(res && res.isPerfect);
          const showAnswerDetails = revealed || perfect || !!__hsDeps.AppState.settings.revealAfterWrong || (!!res && __hsDeps.GrammarAnalysis.hasStudyContent(sentence));
          const grammar = showAnswerDetails ? __hsDeps.GrammarAnalysis.render(sentence, vocabSet) : '';
          const hasNote = showAnswerDetails && __hsDeps.AppState.settings.showGrammarAnalysis && String(sentence.grammarNote || '').trim();
          const status = revealed ? 'Đã xem đáp án' : perfect ? 'Chính xác!' : 'Chưa chính xác';
          const icon = revealed ? 'eye' : perfect ? 'check-circle-2' : 'alert-circle';
          const scoreText = res ? ' · ' + res.accuracy + '% · ' + res.correctCount + '/' + res.totalWords + ' từ đúng' : '';
          const errorCounts = !perfect && res ? [
            [res.ops.filter(o=>o.type==='spelling'||o.type==='sub').length,'từ sai'],
            [res.ops.filter(o=>o.type==='missing').length,'từ thiếu'],
            [res.ops.filter(o=>o.type==='extra').length,'từ thừa']
          ].filter(x=>x[0]).map(x=>x.join(' ')).join(' · ') : '';
          return '<div class="feedback-panel phase2-feedback ' + (showAnswerDetails?'has-answer':'needs-correction') + '">' +
            '<div class="feedback-header"><span class="feedback-status ' + (revealed?'':perfect?'ok':'bad') + '" role="status">' +
              (0,__hsDeps.renderSvgIcon)(icon,{width:18,height:18}) + status + scoreText + '</span>' +
              (errorCounts?'<span class="phase2-error-count">'+(0,__hsDeps.escapeHtml)(errorCounts)+'</span>':'') +
            '</div>' +
            (!perfect && res ? diffSectionHtml : '') +
            (showAnswerDetails ?
              '<div class="phase2-answer">' +
                (grammar || '<div class="answer-sentence phase2-plain-answer">'+answerTokensHtml+'</div>'+(__hsDeps.AppState.settings.showGrammarAnalysis && __hsDeps.GrammarAnalysis.analyze(sentence).invalid?'<div class="grammar-data-warning">Chú giải ngữ pháp cho câu này chưa sẵn sàng.</div>':'')) +
                (sentence.vietnamese ? '<div class="feedback-vi-text phase2-translation">' + (0,__hsDeps.escapeHtml)(sentence.vietnamese) + '</div>' : '') +
              '</div>' +
              (hasNote?'<div class="grammar-note"><strong>Ghi chú ngữ pháp</strong><p>'+(0,__hsDeps.escapeHtml)(sentence.grammarNote)+'</p></div>':'') +
              (vocabStripHtml?'<details class="phase2-vocab" open><summary>Từ vựng trọng tâm ('+sentence.vocab.length+')</summary>'+vocabStripHtml+'</details>':'') +
              (perfect && __hsDeps.AppState.settings.autoNext && __hsDeps.GrammarAnalysis.hasStudyContent(sentence)?'<div class="phase2-read-note">Đọc phân tích rồi bấm Tiếp tục.</div>':'') +
              (revealed?'<div class="phase2-read-note">Câu này được đưa vào danh sách ôn tập.</div>':'')
              : '<div class="phase2-read-note">Nghe lại và sửa các từ được đánh dấu, hoặc mở đáp án khi cần.</div>') +
          '</div>';
        },
        buildDockHTML(sentence) {
          if (!sentence) return '';
          const diff = __hsDeps.DictationEngine.getDifficulty();
          const checkedInfo = __hsDeps.AppState.session.checked[sentence.id] || {};
          const showTrans = !!__hsDeps.AppState.settings.showTranslation && diff !== 'blind';
          const isBookmarked = !!__hsDeps.AppState.bookmarks[sentence.id];
          const isNoteOpen = __hsDeps.AppState.ui.noteOpenFor === sentence.id;
          const hasNote = !!(__hsDeps.AppState.notes[sentence.id] || '').trim();
          const autoNextOn = !!__hsDeps.AppState.settings.autoNext;

          const isLastSentence = __hsDeps.AppState.session.sentenceIndex === __hsDeps.AppState.session.sentences.length - 1;
          const primaryIsContinue = (checkedInfo.result && checkedInfo.result.isPerfect) || checkedInfo.revealed;
          const primaryLabel = primaryIsContinue ? (isLastSentence ? 'Hoàn thành' : 'Tiếp tục') : 'Kiểm tra';

          const kbdBadge = function (label) {
            return __hsDeps.AppState.settings.showShortcuts ? '<span class="kbd-key">' + (0,__hsDeps.escapeHtml)(label) + '</span>' : '';
          };

          return '<div class="stage-dock">' +
            '<div class="dock-helpers">' +
              (diff !== 'blind' && !primaryIsContinue
                ? '<button id="dock-toggle-trans" class="dock-helper-btn ' + (showTrans ? '' : 'neutral') + '" title="Hiện/Ẩn nghĩa tiếng Việt (Alt+M)">' +
                    (0,__hsDeps.renderSvgIcon)(showTrans ? 'eye-off' : 'languages', { width: 14, height: 14 }) +
                    '<span>' + (showTrans ? 'Ẩn nghĩa' : 'Hiện nghĩa') + '</span>' +
                  '</button>' +
                  '<button id="dock-hint-btn" class="dock-helper-btn neutral" title="Gợi ý từng cấp độ cho từ hiện tại (Alt+H)">' +
                    (0,__hsDeps.renderSvgIcon)('lightbulb', { width: 14, height: 14 }) +
                    '<span>Gợi ý từ</span>' +
                  '</button>'
                : '') +
              '<button id="dock-bookmark-btn" class="dock-helper-btn ' + (isBookmarked ? '' : 'neutral') + '" title="Lưu câu để ôn lại (Alt+B)">' +
                (0,__hsDeps.renderSvgIcon)(isBookmarked ? 'bookmark-check' : 'bookmark', { width: 14, height: 14 }) +
                '<span>' + (isBookmarked ? 'Đã lưu câu' : 'Lưu câu') + '</span>' +
              '</button>' +
              '<button id="dock-note-btn" class="dock-helper-btn ' + (isNoteOpen || hasNote ? '' : 'neutral') + '" title="Ghi chú cá nhân cho câu này">' +
                (0,__hsDeps.renderSvgIcon)('sticky-note', { width: 14, height: 14 }) +
                '<span>Ghi chú' + (hasNote ? ' •' : '') + '</span>' +
              '</button>' +
              '<button id="dock-autonext-btn" class="dock-helper-btn ' + (autoNextOn ? '' : 'neutral') + '" title="Tự chuyển khi đúng; chờ đọc phân tích ngữ pháp (Alt+N)">' +
                '<span>Tự chuyển: ' + (autoNextOn ? 'Bật' : 'Tắt') + '</span>' +
              '</button>' +
            '</div>' +
            '<div class="dock-actions">' +
              '<button id="dock-prev-btn" class="icon-btn" title="Câu trước (Shift+←)" ' + (__hsDeps.AppState.session.sentenceIndex === 0 ? 'disabled style="opacity:0.4;cursor:not-allowed"' : '') + '>' +
                (0,__hsDeps.renderSvgIcon)('arrow-left', { width: 18, height: 18 }) +
              '</button>' +
              '<button id="dock-play-btn" class="btn btn-outline">' +
                kbdBadge('Ctrl') +
                (0,__hsDeps.renderSvgIcon)('volume-2', { width: 16, height: 16 }) +
                '<span>Nghe lại</span>' +
              '</button>' +
              '<button id="dock-reveal-btn" class="btn btn-outline">' +
                kbdBadge('Alt') +
                '<span>' + (checkedInfo.revealed ? 'Ẩn đáp án' : 'Hiện đáp án') + '</span>' +
              '</button>' +
              '<button id="dock-retry-btn" class="btn btn-outline">' +
                kbdBadge('Esc') +
                '<span>Làm lại</span>' +
              '</button>' +
              '<button id="dock-primary-btn" class="btn btn-primary" data-primary-mode="' + (primaryIsContinue ? 'next' : 'check') + '">' +
                kbdBadge('Enter') +
                '<span>' + primaryLabel + '</span>' +
              '</button>' +
              '<button id="dock-next-btn" class="icon-btn" title="Câu tiếp theo (Shift+→)">' +
                (0,__hsDeps.renderSvgIcon)('arrow-right', { width: 18, height: 18 }) +
              '</button>' +
            '</div>' +
            '<div class="dock-caption">' +
              '<span>Nghe không giới hạn</span>' +
              '<span aria-hidden="true">·</span>' +
              '<button id="dock-speed-btn" style="text-decoration:underline;color:var(--muted);padding:0">Tốc độ ' + Number(__hsDeps.AppState.settings.rate).toFixed(2) + 'x</button>' +
            '</div>' +
          '</div>';
        },
        buildNoteBoxHTML(sentence) {
          if (!sentence || __hsDeps.AppState.ui.noteOpenFor !== sentence.id) return '';
          const noteVal = __hsDeps.AppState.notes[sentence.id] || '';
          return '<div class="note-box">' +
            '<div style="display:flex;align-items:center;justify-content:space-between">' +
              '<span class="label-caps" style="color:var(--muted)">Ghi chú cá nhân</span>' +
              '<button id="note-close-btn" class="icon-btn" style="width:26px;height:26px" title="Đóng ghi chú">' + (0,__hsDeps.renderSvgIcon)('x', { width: 14, height: 14 }) + '</button>' +
            '</div>' +
            '<textarea id="sentence-note-input" class="note-textarea" placeholder="Ghi lại cấu trúc ngữ pháp, nối âm hoặc mẹo nhớ câu này...">' + (0,__hsDeps.escapeHtml)(noteVal) + '</textarea>' +
          '</div>';
        },
        updateAccuracyRingDOM(accVal) {
          const fg = document.getElementById('accuracy-ring-fg');
          const num = document.getElementById('accuracy-ring-num');
          if (!fg || !num) return;
          const circumference = 2 * Math.PI * 26;
          const hasVal = typeof accVal === 'number';
          const dashOffset = hasVal ? circumference * (1 - accVal / 100) : circumference;
          const ringColor = !hasVal ? 'var(--line)' : accVal >= 80 ? 'var(--p)' : accVal >= 50 ? 'var(--warning)' : 'var(--bad)';
          fg.setAttribute('stroke', ringColor);
          fg.setAttribute('stroke-dashoffset', dashOffset.toFixed(2));
          num.style.color = hasVal ? ringColor : 'var(--muted)';
          num.textContent = hasVal ? accVal + '%' : '-';
        },
        updateAudioStatusDOM() {
          const wf = document.getElementById('ws-waveform');
          if (wf) wf.classList.toggle('playing', !!__hsDeps.AppState.audio.isPlaying);

          const dot = document.getElementById('audio-status-dot');
          const lbl = document.getElementById('audio-status-label');
          const status = __hsDeps.AppState.audio.status || 'ready';
          if (dot) {
            dot.classList.remove('playing', 'paused');
            if (status === 'playing') dot.classList.add('playing');
            else if (status === 'paused') dot.classList.add('paused');
          }
          if (lbl) {
            lbl.textContent = status === 'playing' ? 'Đang phát' : status === 'paused' ? 'Tạm dừng' : 'Sẵn sàng';
          }

          const voiceEl = document.getElementById('ws-voice-label');
          if (voiceEl) voiceEl.textContent = __hsDeps.AudioEngine.getVoiceShortLabel();

          const sentence = __hsDeps.DictationEngine.getCurrentSentence();
          const replayEl = document.getElementById('ws-replay-count');
          if (replayEl && sentence) {
            const c = __hsDeps.AppState.session.checked[sentence.id];
            replayEl.textContent = (c && c.replayCount ? c.replayCount : 0) + ' lượt';
          }

          const curRate = Number(__hsDeps.AppState.settings.rate || 1.0);
          document.querySelectorAll('[data-quick-rate]').forEach(function (btn) {
            const r = Number(btn.getAttribute('data-quick-rate'));
            btn.classList.toggle('active', Math.abs(r - curRate) < 0.01);
          });
        },
        updateFeedbackDOM() {
          const holder = document.getElementById('stage-feedback-holder');
          const sentence = __hsDeps.DictationEngine.getCurrentSentence();
          if (!holder || !sentence) return;
          const open = holder.querySelector && holder.querySelector('.phase2-vocab[open]');
          holder.innerHTML = this.buildFeedbackHTML(sentence);
          if (open && holder.querySelector('.phase2-vocab')) holder.querySelector('.phase2-vocab').open = true;
          this.syncReviewedStage(sentence);
          (0,__hsDeps.refreshIcons)();
        },
        syncReviewedStage(sentence) {
          const center = document.getElementById('stage-center');
          if (!center || !sentence) return;
          const c = __hsDeps.AppState.session.checked[sentence.id] || {};
          const reviewed = !!(c.revealed || (c.result && c.result.isPerfect));
          center.classList.toggle('phase2-reviewed', reviewed);
          center.classList.toggle('phase2-answer-visible', reviewed || !!(c.result && (__hsDeps.AppState.settings.revealAfterWrong || __hsDeps.GrammarAnalysis.hasStudyContent(sentence))));
          const input = document.getElementById('expert-dictation-input') || document.getElementById('smart-master-input');
          if (input) input.disabled = reviewed;
          if (reviewed && input && document.activeElement === input && input.blur) input.blur();
        },
        updateDockDOM() {
          const holder = document.getElementById('stage-dock-holder');
          const sentence = __hsDeps.DictationEngine.getCurrentSentence();
          if (!holder || !sentence) return;
          holder.innerHTML = this.buildDockHTML(sentence);
          (0,__hsDeps.refreshIcons)();
        },
        updateNoteBoxDOM() {
          const holder = document.getElementById('stage-note-holder');
          const sentence = __hsDeps.DictationEngine.getCurrentSentence();
          if (!holder || !sentence) return;
          holder.innerHTML = this.buildNoteBoxHTML(sentence);
          (0,__hsDeps.refreshIcons)();
        },
        updateAllSlotsStateDOM() {
          const sentence = __hsDeps.DictationEngine.getCurrentSentence();
          if (!sentence || __hsDeps.DictationEngine.isFreeTypeMode(__hsDeps.DictationEngine.getDifficulty())) return;
          const canvas = document.getElementById('word-canvas');
          if (!canvas) return;
          const editable = __hsDeps.DictationEngine.getEditableSlots(sentence);
          const typedArr = __hsDeps.DictationEngine.getTypedSlotsArray(sentence);
          const checkedInfo = __hsDeps.AppState.session.checked[sentence.id] || {};
          const diff = __hsDeps.DictationEngine.getDifficulty();
          const master = document.getElementById('smart-master-input');
          const caretPos = master && typeof master.selectionStart === 'number' ? master.selectionStart : null;

          for (let eIdx = 0; eIdx < editable.length; eIdx++) {
            const slotEl = canvas.querySelector('[data-edit-slot="' + eIdx + '"]');
            if (!slotEl) continue;
            const slot = editable[eIdx];
            const typedVal = typedArr[eIdx] || '';
            const targetWord = __hsDeps.AppState.settings.strictMode ? slot.raw : (slot.clean || slot.raw);
            const isActive = eIdx === __hsDeps.AppState.ui.activeSlotIndex;
            const revealLevel = __hsDeps.HintEngine.getSlotRevealLevel(sentence.id, eIdx);

            slotEl.classList.toggle('active', isActive);
            slotEl.classList.toggle('has-text', !!typedVal);
            slotEl.classList.remove('is-correct', 'is-wrong');

            if (checkedInfo.result) {
              const normTyped = __hsDeps.AnswerEngine.normalizeText(typedVal, __hsDeps.AppState.settings.strictMode, __hsDeps.AppState.settings.ignoreCase);
              const normTarget = __hsDeps.AnswerEngine.normalizeText(slot.raw, __hsDeps.AppState.settings.strictMode, __hsDeps.AppState.settings.ignoreCase);
              slotEl.classList.add(normTyped === normTarget ? 'is-correct' : 'is-wrong');
            } else if (__hsDeps.AppState.settings.liveFeedback && typedVal) {
              const normTyped = __hsDeps.AnswerEngine.normalizeText(typedVal, __hsDeps.AppState.settings.strictMode, __hsDeps.AppState.settings.ignoreCase);
              const normTarget = __hsDeps.AnswerEngine.normalizeText(slot.raw, __hsDeps.AppState.settings.strictMode, __hsDeps.AppState.settings.ignoreCase);
              if (normTarget.indexOf(normTyped) !== 0) {
                slotEl.classList.add('is-wrong');
              }
            }

            slotEl.style.minWidth = 'min(' + (0,__hsDeps.measureWordWidth)(typedVal, targetWord) + 'px, 100%)';
            const textEl = slotEl.querySelector('.word-slot-text');
            if (!textEl) continue;

            let hintPrefix = '';
            if (!typedVal) {
              if (diff === 'basic' && targetWord.length > 0) hintPrefix = targetWord.charAt(0);
              else if (revealLevel === 1 && targetWord.length > 0) hintPrefix = targetWord.charAt(0);
              else if (revealLevel >= 2 && targetWord.length > 1) hintPrefix = targetWord.slice(0, Math.min(targetWord.length, revealLevel));
            }

            if (typedVal) {
              if (isActive) {
                const pos = caretPos !== null ? Math.max(0, Math.min(typedVal.length, caretPos)) : typedVal.length;
                textEl.innerHTML = '<span>' + (0,__hsDeps.escapeHtml)(typedVal.slice(0, pos)) + '</span><span class="caret-bar"></span><span>' + (0,__hsDeps.escapeHtml)(typedVal.slice(pos)) + '</span>';
              } else {
                textEl.innerHTML = '<span>' + (0,__hsDeps.escapeHtml)(typedVal) + '</span>';
              }
            } else {
              textEl.innerHTML = (hintPrefix ? '<span class="word-slot-hint">' + (0,__hsDeps.escapeHtml)(hintPrefix) + '</span>' : '') + (isActive ? '<span class="caret-bar"></span>' : '');
            }
          }
        },
        updateWordSlotDOM(eIdx, caretPos) {
          const sentence = __hsDeps.DictationEngine.getCurrentSentence();
          const canvas = document.getElementById('word-canvas');
          if (!sentence || !canvas) return;
          const editable = __hsDeps.DictationEngine.getEditableSlots(sentence);
          const slot = editable[eIdx];
          if (!slot) return;
          const slotEl = canvas.querySelector('[data-edit-slot="' + eIdx + '"]');
          if (!slotEl) return;

          const typedArr = __hsDeps.DictationEngine.getTypedSlotsArray(sentence);
          const typedVal = typedArr[eIdx] || '';
          const targetWord = __hsDeps.AppState.settings.strictMode ? slot.raw : (slot.clean || slot.raw);
          const checkedInfo = __hsDeps.AppState.session.checked[sentence.id] || {};
          const diff = __hsDeps.DictationEngine.getDifficulty();
          const revealLevel = __hsDeps.HintEngine.getSlotRevealLevel(sentence.id, eIdx);
          const isActive = eIdx === __hsDeps.AppState.ui.activeSlotIndex;

          slotEl.style.minWidth = 'min(' + (0,__hsDeps.measureWordWidth)(typedVal, targetWord) + 'px, 100%)';
          slotEl.classList.toggle('has-text', !!typedVal);
          slotEl.classList.remove('is-correct', 'is-wrong');
          if (checkedInfo.result) {
            const normTyped = __hsDeps.AnswerEngine.normalizeText(typedVal, __hsDeps.AppState.settings.strictMode, __hsDeps.AppState.settings.ignoreCase);
            const normTarget = __hsDeps.AnswerEngine.normalizeText(slot.raw, __hsDeps.AppState.settings.strictMode, __hsDeps.AppState.settings.ignoreCase);
            slotEl.classList.add(normTyped === normTarget ? 'is-correct' : 'is-wrong');
          } else if (__hsDeps.AppState.settings.liveFeedback && typedVal) {
            const normTyped = __hsDeps.AnswerEngine.normalizeText(typedVal, __hsDeps.AppState.settings.strictMode, __hsDeps.AppState.settings.ignoreCase);
            const normTarget = __hsDeps.AnswerEngine.normalizeText(slot.raw, __hsDeps.AppState.settings.strictMode, __hsDeps.AppState.settings.ignoreCase);
            if (normTarget.indexOf(normTyped) !== 0) slotEl.classList.add('is-wrong');
          }

          const textEl = slotEl.querySelector('.word-slot-text');
          if (!textEl) return;

          let hintPrefix = '';
          if (!typedVal) {
            if (diff === 'basic' && targetWord.length > 0) hintPrefix = targetWord.charAt(0);
            else if (revealLevel === 1 && targetWord.length > 0) hintPrefix = targetWord.charAt(0);
            else if (revealLevel >= 2 && targetWord.length > 1) hintPrefix = targetWord.slice(0, Math.min(targetWord.length, revealLevel));
          }

          if (typedVal) {
            if (isActive) {
              const pos = typeof caretPos === 'number' ? Math.max(0, Math.min(typedVal.length, caretPos)) : typedVal.length;
              textEl.innerHTML = '<span>' + (0,__hsDeps.escapeHtml)(typedVal.slice(0, pos)) + '</span><span class="caret-bar"></span><span>' + (0,__hsDeps.escapeHtml)(typedVal.slice(pos)) + '</span>';
            } else {
              textEl.innerHTML = '<span>' + (0,__hsDeps.escapeHtml)(typedVal) + '</span>';
            }
          } else {
            textEl.innerHTML = (hintPrefix ? '<span class="word-slot-hint">' + (0,__hsDeps.escapeHtml)(hintPrefix) + '</span>' : '') + (isActive ? '<span class="caret-bar"></span>' : '');
          }
        },
        renderDictationStageHTML() {
          if (__hsDeps.AppState.ui.groupReview && typeof __hsDeps.DictationGroupReview !== 'undefined') {
            return __hsDeps.DictationGroupReview.renderHTML();
          }
          const sentence = __hsDeps.DictationEngine.getCurrentSentence();
          if (!sentence) return '';

          const diff = __hsDeps.DictationEngine.getDifficulty();
          const checkedInfo = __hsDeps.AppState.session.checked[sentence.id] || {};
          const accVal = typeof checkedInfo.accuracy === 'number' ? checkedInfo.accuracy : null;
          const circumference = 2 * Math.PI * 26;
          const dashOffset = accVal !== null ? circumference * (1 - accVal / 100) : circumference;
          const ringColor = accVal === null ? 'var(--line)' : accVal >= 80 ? 'var(--p)' : accVal >= 50 ? 'var(--warning)' : 'var(--bad)';
          const showTrans = !!__hsDeps.AppState.settings.showTranslation && diff !== 'blind';

          const imgSrc = diff !== 'blind' ? (0,__hsDeps.normalizeImageUrl)(sentence.image) : '';
          let imageHtml = '';
          if (imgSrc) {
            imageHtml =
              '<div class="sentence-image-box" id="sentence-image-box" data-lightbox-src="' + (0,__hsDeps.escapeHtml)(imgSrc) + '" title="Nhấp để phóng to hình minh họa">' +
                '<img src="' + (0,__hsDeps.escapeHtml)(imgSrc) + '" alt="Hình minh họa câu luyện nghe" loading="lazy" referrerpolicy="no-referrer" />' +
              '</div>';
          }

          let typingAreaHtml = '';
          if (__hsDeps.DictationEngine.isFreeTypeMode(diff)) {
            const rawVal = __hsDeps.AppState.session.answers[sentence.id] || '';
            const ph = diff === 'blind'
              ? 'Chế độ Nghe mù · Không có gợi ý hay hình minh họa, nhập toàn bộ câu bạn nghe được...'
              : 'Nghe và nhập toàn bộ câu tiếng Anh bạn nghe được...';
            typingAreaHtml =
              '<div class="expert-input-wrap">' +
                '<textarea id="expert-dictation-input" class="expert-textarea" placeholder="' + ph + '" rows="2" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">' + (0,__hsDeps.escapeHtml)(rawVal) + '</textarea>' +
              '</div>';
          } else {
            const slots = __hsDeps.DictationEngine.getWordSlots(sentence);
            const typedArr = __hsDeps.DictationEngine.getTypedSlotsArray(sentence);
            let editCounter = 0;
            const slotNodes = slots.map(function (slot) {
              if (!slot.editable) {
                return '<div class="word-slot static-word">' + (0,__hsDeps.escapeHtml)(slot.raw) + '</div>';
              }
              const eIdx = editCounter++;
              const typedVal = typedArr[eIdx] || '';
              const revealLevel = __hsDeps.HintEngine.getSlotRevealLevel(sentence.id, eIdx);
              const isActive = eIdx === __hsDeps.AppState.ui.activeSlotIndex;
              const targetWord = __hsDeps.AppState.settings.strictMode ? slot.raw : (slot.clean || slot.raw);

              let hintPrefix = '';
              if (!typedVal) {
                if (diff === 'basic' && targetWord.length > 0) hintPrefix = targetWord.charAt(0);
                else if (revealLevel === 1 && targetWord.length > 0) hintPrefix = targetWord.charAt(0);
                else if (revealLevel >= 2 && targetWord.length > 1) hintPrefix = targetWord.slice(0, Math.min(targetWord.length, revealLevel));
              }

              const minW = (0,__hsDeps.measureWordWidth)(typedVal, targetWord);
              let stateClass = '';
              if (checkedInfo.result) {
                const normTyped = __hsDeps.AnswerEngine.normalizeText(typedVal, __hsDeps.AppState.settings.strictMode, __hsDeps.AppState.settings.ignoreCase);
                const normTarget = __hsDeps.AnswerEngine.normalizeText(slot.raw, __hsDeps.AppState.settings.strictMode, __hsDeps.AppState.settings.ignoreCase);
                stateClass = normTyped === normTarget ? 'is-correct' : 'is-wrong';
              } else if (__hsDeps.AppState.settings.liveFeedback && typedVal) {
                const normTyped = __hsDeps.AnswerEngine.normalizeText(typedVal, __hsDeps.AppState.settings.strictMode, __hsDeps.AppState.settings.ignoreCase);
                const normTarget = __hsDeps.AnswerEngine.normalizeText(slot.raw, __hsDeps.AppState.settings.strictMode, __hsDeps.AppState.settings.ignoreCase);
                if (normTarget.indexOf(normTyped) !== 0) stateClass = 'is-wrong';
              }

              const displayHtml = typedVal
                ? '<span>' + (0,__hsDeps.escapeHtml)(typedVal) + '</span>' + (isActive ? '<span class="caret-bar"></span>' : '')
                : (hintPrefix ? '<span class="word-slot-hint">' + (0,__hsDeps.escapeHtml)(hintPrefix) + '</span>' : '') + (isActive ? '<span class="caret-bar"></span>' : '');

              return '<div class="word-slot ' + (isActive ? 'active ' : '') + (typedVal ? 'has-text ' : '') + stateClass + '" data-edit-slot="' + eIdx + '" style="min-width:min(' + minW + 'px,100%)">' +
                '<div class="word-slot-text">' + displayHtml + '</div>' +
                '<div class="word-slot-line"></div>' +
              '</div>';
            }).join('');

            typingAreaHtml =
              '<div id="typing-stage-wrap" style="width:100%;display:flex;justify-content:center;position:relative">' +
                '<div class="word-canvas" id="word-canvas">' + slotNodes + '</div>' +
                '<input id="smart-master-input" class="smart-hidden-input" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Ô nhập câu nghe chép chính tả" />' +
              '</div>';
          }

          const modeHints = {
            basic: 'Điền từ (Cơ bản) · Hiện chữ cái đầu tiên của mỗi từ',
            intermediate: 'Điền từ (Trung bình) · Điền các từ bị khuyết trong câu',
            vocab: (sentence.vocab && sentence.vocab.length > 0)
              ? 'Điền từ (Từ vựng trọng tâm) · Điền các cụm từ trọng tâm'
              : 'Từ vựng trọng tâm (câu này chưa gắn từ vựng, chuyển sang toàn câu)',
            mistake: 'Điền từ (Từ hay sai) · Chỉ ẩn các từ bạn từng viết sai',
            advanced: 'Nghe chép (Nâng cao) · Ẩn toàn bộ từ, giữ độ dài gợi ý',
            expert: 'Nghe chép (Chuyên sâu) · Tự do nghe và chép toàn bộ câu',
            blind: 'Nghe chép (Nghe mù) · Tắt ảnh, nghĩa và gợi ý để thử thách tối đa'
          };

          const translationHtml = showTrans && sentence.vietnamese
            ? '<div class="translation-box">' + (0,__hsDeps.escapeHtml)(sentence.vietnamese) + '</div>'
            : '';

          const noVoiceBanner = sentence._lc?.cue?.source!=='original' && __hsDeps.AudioEngine.supported && __hsDeps.AppState.audio.voices.length === 0
            ? '<div style="font-size:12px;color:var(--warning);background:var(--warning-bg);padding:6px 12px;border-radius:8px;margin-bottom:4px">Đang chuẩn bị giọng đọc tiếng Anh. Nếu chưa nghe được, hãy kiểm tra phần Cài đặt âm thanh.</div>'
            : '';

          const curRate = Number(__hsDeps.AppState.settings.rate || 1.0);
          const speedBtns = [0.5, 0.75, 1.0, 1.25, 1.5].map(function (r) {
            return '<button class="speed-pill ' + (Math.abs(r - curRate) < 0.01 ? 'active' : '') + '" data-quick-rate="' + r + '" title="Tốc độ ' + r + 'x">' + r + 'x</button>';
          }).join('');

          const audioStatus = __hsDeps.AppState.audio.status || 'ready';
          const replayCnt = checkedInfo.replayCount || 0;

          return '' +
            '<div class="stage-header">' +
              '<div class="stage-mode-group">' +
                '<span class="phase2-mode-label">' + (0,__hsDeps.renderSvgIcon)('headphones', { width: 17, height: 17 }) + '</span>' +
                '<select id="difficulty-select" class="mode-select" aria-label="Chọn chế độ luyện tập">' +
                  '<optgroup label="Điền từ">' +
                    '<option value="basic" ' + (diff === 'basic' ? 'selected' : '') + '>Cơ bản (gợi ý chữ đầu)</option>' +
                    '<option value="intermediate" ' + (diff === 'intermediate' ? 'selected' : '') + '>Trung bình (khuyết từ)</option>' +
                    '<option value="vocab" ' + (diff === 'vocab' ? 'selected' : '') + '>Từ vựng trọng tâm</option>' +
                    '<option value="mistake" ' + (diff === 'mistake' ? 'selected' : '') + '>Từ hay sai</option>' +
                  '</optgroup>' +
                  '<optgroup label="Nghe chép">' +
                    '<option value="advanced" ' + (diff === 'advanced' ? 'selected' : '') + '>Nâng cao (ẩn cả câu)</option>' +
                    '<option value="expert" ' + (diff === 'expert' ? 'selected' : '') + '>Chuyên sâu (tự do)</option>' +
                    '<option value="blind" ' + (diff === 'blind' ? 'selected' : '') + '>Nghe mù (không gợi ý)</option>' +
                  '</optgroup>' +
                '</select>' +
              '</div>' +
              '<div class="stage-audio-player" id="ws-audio-player">' +
                '<span class="audio-meta-chip" title="Trạng thái phát âm">' +
                  '<span id="audio-status-dot" class="audio-status-dot ' + (audioStatus === 'playing' ? 'playing' : audioStatus === 'paused' ? 'paused' : '') + '"></span>' +
                  '<span id="audio-status-label">' + (audioStatus === 'playing' ? 'Đang phát' : audioStatus === 'paused' ? 'Tạm dừng' : 'Sẵn sàng') + '</span>' +
                '</span>' +
                '<button id="ws-waveform" class="waveform-bars' + (__hsDeps.AppState.audio.isPlaying ? ' playing' : '') + '" title="Nhấp để nghe lại câu" aria-label="Phát âm thanh">' +
                  '<span class="waveform-bar"></span><span class="waveform-bar"></span><span class="waveform-bar"></span><span class="waveform-bar"></span><span class="waveform-bar"></span><span class="waveform-bar"></span><span class="waveform-bar"></span>' +
                '</button>' +
                '<div class="speed-pills">' + speedBtns + '</div>' +
                '<button id="stage-slow-btn" class="btn btn-outline btn-sm" style="min-height:30px;padding:4px 9px;font-size:12px" title="Nghe chậm 0.75x (Alt+S)">0.75x Chậm</button>' +
                '<button id="stage-stop-audio-btn" class="icon-btn" style="width:30px;height:30px" title="Dừng phát âm" aria-label="Dừng phát âm">' + (0,__hsDeps.renderSvgIcon)('square', { width: 13, height: 13 }) + '</button>' +
                '<span class="audio-meta-chip tabular-nums" title="Giọng đọc & số lần nghe">' +
                  '<span id="ws-voice-label">' + (0,__hsDeps.escapeHtml)(__hsDeps.AudioEngine.getVoiceShortLabel()) + '</span>' +
                  '<span aria-hidden="true">·</span>' +
                  '<span id="ws-replay-count">' + replayCnt + ' lượt</span>' +
                '</span>' +
              '</div>' +
              '<div class="accuracy-ring-wrap" id="accuracy-ring-wrap" title="Độ chính xác câu hiện tại">' +
                '<svg class="accuracy-ring-svg" viewBox="0 0 64 64">' +
                  '<circle class="accuracy-ring-bg" cx="32" cy="32" r="26"></circle>' +
                  '<circle id="accuracy-ring-fg" class="accuracy-ring-fg" cx="32" cy="32" r="26" stroke="' + ringColor + '" stroke-dasharray="' + circumference.toFixed(2) + '" stroke-dashoffset="' + dashOffset.toFixed(2) + '"></circle>' +
                '</svg>' +
                '<div class="accuracy-ring-label">' +
                  '<span id="accuracy-ring-num" class="accuracy-ring-num" style="color:' + (accVal === null ? 'var(--muted)' : ringColor) + '">' + (accVal !== null ? accVal + '%' : '-') + '</span>' +
                  '<span class="accuracy-ring-caption">CHÍNH XÁC</span>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="stage-center' + ((checkedInfo.revealed || (checkedInfo.result && checkedInfo.result.isPerfect))?' phase2-reviewed':'') + ((checkedInfo.revealed || (checkedInfo.result && (checkedInfo.result.isPerfect || __hsDeps.AppState.settings.revealAfterWrong)))?' phase2-answer-visible':'') + '" id="stage-center">' +
              noVoiceBanner +
              imageHtml +
              typingAreaHtml +
              '<div id="stage-trans-holder">' + translationHtml + '</div>' +
              '<div id="stage-note-holder" style="width:100%;display:flex;justify-content:center">' + this.buildNoteBoxHTML(sentence) + '</div>' +
              '<div id="stage-feedback-holder" style="width:100%;display:flex;justify-content:center">' + this.buildFeedbackHTML(sentence) + '</div>' +
              '<div class="phase2-mode-hint">' + (modeHints[diff] || '') + '</div>' +
            '</div>' +
            '<div id="stage-dock-holder">' + this.buildDockHTML(sentence) + '</div>';
        },
        renderDictation() {
          return '<div id="ws-topbar-holder">' + this.renderWorkspaceTopbarHTML() + '</div>' +
            '<section class="dictation-stage" id="dictation-stage">' + this.renderDictationStageHTML() + '</section>';
        },
        renderDictationStageOnly() {
          const stage = document.getElementById('dictation-stage');
          if (!stage) return;
          stage.innerHTML = this.renderDictationStageHTML();
          this.renderWorkspaceTopbarOnly();
          this.bindDictationInputEvents();
          this.syncReviewedStage(__hsDeps.DictationEngine.getCurrentSentence());
          (0,__hsDeps.refreshIcons)();
        },
        focusDictationInput() {
          const expert = document.getElementById('expert-dictation-input');
          if (expert) {
            expert.focus();
            return;
          }
          const hidden = document.getElementById('smart-master-input');
          if (hidden) {
            hidden.focus();
          }
        },
        bindDictationInputEvents() {
          const sentence = __hsDeps.DictationEngine.getCurrentSentence();
          if (!sentence) return;
          this.syncReviewedStage(sentence);

          const imgBox = document.getElementById('sentence-image-box');
          if (imgBox) {
            const imgEl = imgBox.querySelector('img');
            if (imgEl) {
              imgEl.addEventListener('error', function () {
                imgBox.style.display = 'none';
              });
            }
          }

          const expert = document.getElementById('expert-dictation-input');
          if (expert) {
            __hsDeps.AppState.ui.activeInputEl = expert;
            expert.addEventListener('input', function () {
              const diff = __hsDeps.DictationEngine.getDifficulty();
              __hsDeps.AppState.session.answers[sentence.id] = expert.value;
              if (!__hsDeps.AppState.session.rawAnswersByMode[sentence.id]) __hsDeps.AppState.session.rawAnswersByMode[sentence.id] = {};
              __hsDeps.AppState.session.rawAnswersByMode[sentence.id][diff] = expert.value;
              __hsDeps.DictationEngine.invalidateFeedback(sentence);
              __hsDeps.StorageService.scheduleSaveActiveSession();
            });
            expert.addEventListener('paste', function (e) {
              if (!__hsDeps.AppState.settings.allowPaste) {
                e.preventDefault();
                (0,__hsDeps.showToast)('Đã khóa dán văn bản', 'Bạn có thể bật lại trong Cài đặt.', 'warning');
              }
            });
            setTimeout(function () { if (!expert.disabled) expert.focus(); }, 30);
            return;
          }

          const master = document.getElementById('smart-master-input');
          const canvas = document.getElementById('word-canvas');
          const center = document.getElementById('stage-center');
          if (!master || !canvas) return;
          __hsDeps.AppState.ui.activeInputEl = master;

          const editable = __hsDeps.DictationEngine.getEditableSlots(sentence);
          function syncMasterValue(moveCaretToEnd) {
            const arr = __hsDeps.DictationEngine.getTypedSlotsArray(sentence);
            const idx = Math.min(__hsDeps.AppState.ui.activeSlotIndex, Math.max(0, editable.length - 1));
            __hsDeps.AppState.ui.activeSlotIndex = idx;
            master.value = arr[idx] || '';
            if (moveCaretToEnd) {
              const len = master.value.length;
              try { master.setSelectionRange(len, len); } catch (err) {}
            }
          }
          syncMasterValue(true);

          function switchSlot(nextIdx, caretAtStart) {
            if (editable.length === 0) return;
            const bounded = Math.max(0, Math.min(editable.length - 1, nextIdx));
            __hsDeps.AppState.ui.activeSlotIndex = bounded;
            const arr = __hsDeps.DictationEngine.getTypedSlotsArray(sentence);
            master.value = arr[bounded] || '';
            const pos = caretAtStart ? 0 : master.value.length;
            try { master.setSelectionRange(pos, pos); } catch (err) {}
            UIEngine.updateAllSlotsStateDOM();
            master.focus();
          }

          canvas.querySelectorAll('[data-edit-slot]').forEach(function (el) {
            el.addEventListener('click', function (e) {
              e.stopPropagation();
              const idx = Number(el.getAttribute('data-edit-slot'));
              switchSlot(idx, false);
            });
          });

          if (center) {
            center.addEventListener('click', function (e) {
              if (e.target.closest('button') || e.target.closest('.sentence-image-box') || e.target.closest('.feedback-panel') || e.target.closest('.note-box')) return;
              master.focus();
            });
          }

          master.addEventListener('compositionstart', function () {
            __hsDeps.AppState.ui.isComposing = true;
          });
          master.addEventListener('compositionend', function () {
            __hsDeps.AppState.ui.isComposing = false;
            const val = master.value;
            const arr = __hsDeps.DictationEngine.getTypedSlotsArray(sentence);
            const idx = __hsDeps.AppState.ui.activeSlotIndex;
            arr[idx] = val.replace(/\s+/g, '');
            master.value = arr[idx];
            __hsDeps.DictationEngine.setTypedSlotsArray(sentence, arr);
            UIEngine.updateWordSlotDOM(idx, master.selectionStart);
          });

          master.addEventListener('paste', function (e) {
            if (!__hsDeps.AppState.settings.allowPaste) {
              e.preventDefault();
              (0,__hsDeps.showToast)('Đã khóa dán văn bản', 'Bạn có thể bật lại trong Cài đặt.', 'warning');
              return;
            }
            const text = (e.clipboardData || window.clipboardData).getData('text');
            if (!text) return;
            e.preventDefault();
            const pastedWords = text.trim().split(/\s+/).filter(Boolean);
            if (pastedWords.length === 0) return;
            const arr = __hsDeps.DictationEngine.getTypedSlotsArray(sentence);
            let idx = __hsDeps.AppState.ui.activeSlotIndex;
            pastedWords.forEach(function (w) {
              if (idx < editable.length) {
                arr[idx] = w;
                idx++;
              }
            });
            __hsDeps.DictationEngine.setTypedSlotsArray(sentence, arr);
            switchSlot(Math.min(idx, Math.max(0, editable.length - 1)), false);
          });

          master.addEventListener('input', function () {
            if (__hsDeps.AppState.ui.isComposing) {
              const arrC = __hsDeps.DictationEngine.getTypedSlotsArray(sentence);
              arrC[__hsDeps.AppState.ui.activeSlotIndex] = master.value;
              __hsDeps.DictationEngine.setTypedSlotsArray(sentence, arrC, true);
              UIEngine.updateWordSlotDOM(__hsDeps.AppState.ui.activeSlotIndex, master.selectionStart);
              return;
            }
            const val = master.value;
            const arr = __hsDeps.DictationEngine.getTypedSlotsArray(sentence);
            const idx = __hsDeps.AppState.ui.activeSlotIndex;

            if (val.indexOf(' ') !== -1) {
              const tokens = val.trim().split(/\s+/).filter(Boolean);
              if (tokens.length <= 1) {
                arr[idx] = val.replace(/\s+/g, '');
                __hsDeps.DictationEngine.setTypedSlotsArray(sentence, arr);
                if (idx < editable.length - 1) {
                  switchSlot(idx + 1, true);
                } else {
                  master.value = arr[idx];
                  UIEngine.updateWordSlotDOM(idx, master.selectionStart);
                }
              } else {
                let cursor = idx;
                tokens.forEach(function (tok) {
                  if (cursor < editable.length) {
                    arr[cursor] = tok;
                    cursor++;
                  }
                });
                __hsDeps.DictationEngine.setTypedSlotsArray(sentence, arr);
                switchSlot(Math.min(cursor, Math.max(0, editable.length - 1)), false);
              }
              return;
            }

            arr[idx] = val;
            __hsDeps.DictationEngine.setTypedSlotsArray(sentence, arr);
            UIEngine.updateWordSlotDOM(idx, master.selectionStart);
          });

          master.addEventListener('keyup', function (e) {
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Home' || e.key === 'End') {
              UIEngine.updateWordSlotDOM(__hsDeps.AppState.ui.activeSlotIndex, master.selectionStart);
            }
          });

          master.addEventListener('keydown', function (e) {
            const idx = __hsDeps.AppState.ui.activeSlotIndex;
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') {
              e.stopPropagation();
              return;
            }
            if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
              e.preventDefault();
              if (__hsDeps.DictationEngine.undo(sentence)) {
                syncMasterValue(true);
                UIEngine.updateAllSlotsStateDOM();
              }
              return;
            }
            if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) {
              e.preventDefault();
              if (__hsDeps.DictationEngine.redo(sentence)) {
                syncMasterValue(true);
                UIEngine.updateAllSlotsStateDOM();
              }
              return;
            }

            if (e.key === 'Backspace' && master.value === '' && idx > 0) {
              e.preventDefault();
              switchSlot(idx - 1, false);
            } else if (e.key === 'ArrowLeft' && master.selectionStart === 0 && idx > 0) {
              e.preventDefault();
              switchSlot(idx - 1, false);
            } else if (e.key === 'ArrowRight' && master.selectionStart === master.value.length && idx < editable.length - 1) {
              e.preventDefault();
              switchSlot(idx + 1, true);
            }
          });

          setTimeout(function () { if (!master.disabled) master.focus(); }, 25);
        },
        renderResults() {
          const s = __hsDeps.AppState.session;
          const total = s.sentences.length;
          let firstCorrect = 0;
          let fixedCorrect = 0;
          let revealedCount = 0;
          let totalAcc = 0;
          let accCount = 0;
          let totalReplays = 0;
          const mistakeFreq = {};
          const wrongSentences = [];

          s.sentences.forEach(function (sent) {
            const c = s.checked[sent.id];
            if (c) {
              totalReplays += (c.replayCount || 0);
              if (typeof c.accuracy === 'number') {
                totalAcc += c.accuracy;
                accCount++;
              }
              if (c.revealed || c.everRevealed) {
                revealedCount++;
                wrongSentences.push(sent);
              } else if (c.firstAccuracy === 100 && !((c.firstHintsUsed??c.hintsUsed)>0)) {
                firstCorrect++;
              } else if (c.result && c.result.isPerfect) {
                fixedCorrect++;
                wrongSentences.push(sent);
              } else {
                wrongSentences.push(sent);
              }
              if (c.result && c.result.wrongWords) {
                c.result.wrongWords.forEach(function (w) {
                  if (!w) return;
                  const k = w.toLowerCase();
                  mistakeFreq[k] = (mistakeFreq[k] || 0) + 1;
                });
              }
            } else {
              wrongSentences.push(sent);
            }
          });

          const avgAcc = accCount > 0 ? Math.round(totalAcc / accCount) : 0;
          const needReviewCount = total - firstCorrect;
          const pctFirst = total > 0 ? Math.round((firstCorrect / total) * 100) : 0;
          const pctFixed = total > 0 ? Math.round((fixedCorrect / total) * 100) : 0;

          let nextLessonBtn = '';
          if (s.courseId && s.lessonId) {
            const c = __hsDeps.AppState.data.courses.find(function (x) { return x.id === s.courseId; });
            if (c) {
              const idx = c.lessons.findIndex(function (l) { return l.id === s.lessonId; });
              if (idx !== -1 && idx < c.lessons.length - 1) {
                const nextL = c.lessons[idx + 1];
                nextLessonBtn = '<button class="btn btn-primary" data-start-lesson="' + (0,__hsDeps.escapeHtml)(c.id) + '|' + (0,__hsDeps.escapeHtml)(nextL.id) + '|1">Bài tiếp theo</button>';
              }
            }
          }

          const topWrong = Object.entries(mistakeFreq).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 8);
          const wrongWordsHtml = topWrong.length > 0
            ? '<div style="display:flex;flex-wrap:wrap;gap:8px">' + topWrong.map(function (p) {
                return '<button class="vocab-action-btn" data-speak-word="' + (0,__hsDeps.escapeHtml)(p[0]) + '">' +
                  (0,__hsDeps.renderSvgIcon)('volume-2', { width: 14, height: 14 }) +
                  '<span>' + (0,__hsDeps.escapeHtml)(p[0]) + ' (' + p[1] + ')</span>' +
                '</button>';
              }).join('') + '</div>'
            : '<p style="font-size:14px;color:var(--muted)">Không có từ sai đáng kể trong phiên học này.</p>';

          const grammarRows=__hsDeps.AppState.settings.showGrammarAnalysis?s.sentences.filter(sent=>s.checked[sent.id]&&__hsDeps.GrammarAnalysis.hasStudyContent(sent)).map(sent=>{
            const item=__hsDeps.GrammarAnalysis.render(sent,new Set()),note=String(sent.grammarNote||'').trim();
            return '<article class="board-grammar-review">'+(item||'<strong>'+(0,__hsDeps.escapeHtml)(sent.english)+'</strong><p class="grammar-data-warning">Chú giải ngữ pháp cho câu này chưa sẵn sàng.</p>')+(sent.vietnamese?'<p>'+(0,__hsDeps.escapeHtml)(sent.vietnamese)+'</p>':'')+(note?'<div class="grammar-note"><strong>Ghi chú</strong><p>'+(0,__hsDeps.escapeHtml)(note)+'</p></div>':'')+'</article>';
          }):[];
          const grammarReview=grammarRows.length?'<details class="card board-review-details"><summary>Xem lại phân tích thành phần câu ('+grammarRows.length+')</summary>'+grammarRows.join('')+'</details>':'';

          return '' +
            '<div style="max-width:880px;margin:0 auto">' +
              '<div class="card" style="margin-bottom:20px">' +
                '<div style="display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:20px">' +
                  '<div>' +
                    '<div style="font-size:13px;font-weight:600;color:var(--p)">Hoàn thành phiên luyện tập</div>' +
                    '<h1 style="font-size:28px;margin-top:4px">' + (0,__hsDeps.escapeHtml)(s.title) + '</h1>' +
                    '<div class="meta-line" style="margin-top:4px">' + (0,__hsDeps.escapeHtml)(s.subtitle || 'HENGLISH STUDY') + '</div>' +
                  '</div>' +
                  '<div style="text-align:right">' +
                    '<div class="kpi-value tabular-nums" style="color:var(--p)">' + avgAcc + '%</div>' +
                    '<div style="font-size:12px;color:var(--muted)">Độ chính xác trung bình</div>' +
                  '</div>' +
                '</div>' +
                '<div class="kpi-grid-2x2 hen-result-kpi" style="grid-template-columns:repeat(4,1fr);margin-bottom:24px">' +
                  '<div class="kpi-card"><div class="kpi-label">Đúng lần đầu</div><div class="kpi-value tabular-nums">' + firstCorrect + '/' + total + '</div></div>' +
                  '<div class="kpi-card"><div class="kpi-label">Cần ôn tập</div><div class="kpi-value tabular-nums">' + needReviewCount + '</div></div>' +
                  '<div class="kpi-card"><div class="kpi-label">Thời gian</div><div class="kpi-value tabular-nums">' + (0,__hsDeps.formatDuration)(s.elapsedTime) + '</div></div>' +
                  '<div class="kpi-card"><div class="kpi-label">Số lượt nghe</div><div class="kpi-value tabular-nums">' + totalReplays + '</div></div>' +
                '</div>' +
                '<div style="display:flex;flex-direction:column;gap:12px;margin-bottom:24px">' +
                  '<div><div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:5px"><span>Đúng ngay lần đầu</span><strong class="tabular-nums">' + firstCorrect + ' câu</strong></div><div class="bar"><i style="width:' + pctFirst + '%"></i></div></div>' +
                  '<div><div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:5px"><span>Đúng sau khi sửa</span><strong class="tabular-nums">' + fixedCorrect + ' câu</strong></div><div class="bar"><i style="width:' + pctFixed + '%;background:var(--gold)"></i></div></div>' +
                  '<div><div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:5px"><span>Xem đáp án / chưa hoàn thành</span><strong class="tabular-nums">' + (total - firstCorrect - fixedCorrect) + ' câu</strong></div><div class="bar"><i style="width:' + Math.max(0, 100 - pctFirst - pctFixed) + '%;background:var(--bad)"></i></div></div>' +
                '</div>' +
                '<div style="padding-top:16px;border-top:1px solid var(--line);margin-bottom:22px">' +
                  '<h3 style="font-size:15px;margin-bottom:10px">Từ hay viết sai trong bài</h3>' +
                  wrongWordsHtml +
                '</div>' +
                '<div style="display:flex;flex-wrap:wrap;gap:10px">' +
                  (wrongSentences.length > 0 ? '<button id="res-review-wrong-btn" class="btn btn-outline-primary">Ôn tập ' + wrongSentences.length + ' câu chưa đúng lần đầu</button>' : '') +
                  '<button id="res-retry-lesson-btn" class="btn btn-outline">Làm lại bài học</button>' +
                  '<button id="hen-result-vocab" class="btn btn-soft">Ôn từ vựng bài này</button>' +
                  '<button id="hen-result-listen" class="btn btn-outline">Nghe lại toàn bài</button>' +
                  nextLessonBtn +
                  '<button class="btn btn-outline" data-route="' + (s.courseId ? 'course-detail' : 'home') + '">Quay lại</button>' +
                '</div>' +
              '</div>' + grammarReview +
            '</div>';
        }
      };
return UIEngine;
}
