// Factory: initialization and patch order are controlled by main.js.
export default function createHabitBuilder(__hsDeps){
const HabitBuilder = {
        key: 'henglish_habit_builder_v1',
        state: null,
        weekOffset: 0,
        formOpen: false,
        editingId: '',
        draftIcon: 'headphones',
        draftColor: '#28785F',
        draftAutoType: 'none',
        draftAutoTarget: 10,
        colors: ['#28785F', '#2F6FDE', '#8E44AD', '#E67C24', '#D84374', '#00897B', '#C9961A', '#475569'],
        icons: ['headphones', 'book-open', 'layers', 'repeat', 'target', 'volume-2', 'clock', 'sparkles'],
        autoLabels: {
          none: 'Không (tự tick tay)',
          dictation: 'Tự tick khi luyện đủ câu Dictation',
          flashcards: 'Tự tick khi ôn đủ thẻ Recall / Flashcards',
          focus: 'Tự tick khi xong đủ phiên Focus Timer'
        },
        autoUnits: { dictation: 'câu', flashcards: 'thẻ', focus: 'phiên' },
        presets: [
          { title: 'Nghe chép 10 câu Dictation', icon: 'headphones', color: '#28785F', target: 7, autoType: 'dictation', autoTarget: 10 },
          { title: 'Ôn Flashcards / Recall', icon: 'layers', color: '#8E44AD', target: 7, autoType: 'flashcards', autoTarget: 10 },
          { title: 'Học 10 từ vựng mới', icon: 'book-open', color: '#2F6FDE', target: 6, autoType: 'none', autoTarget: 10 },
          { title: 'Đọc tiếng Anh 15 phút', icon: 'clock', color: '#E67C24', target: 5, autoType: 'focus', autoTarget: 1 },
          { title: 'Luyện phát âm / Shadowing', icon: 'volume-2', color: '#D84374', target: 5, autoType: 'none', autoTarget: 1 }
        ],
        read() {
          if (!this.state) {
            const d = __hsDeps.StorageService.read(this.key, {}) || {};
            const meta = d.meta && typeof d.meta === 'object' ? d.meta : {};
            this.state = {
              habits: Array.isArray(d.habits) ? d.habits.filter(function (h) { return h && typeof h.id === 'string' && typeof h.title === 'string'; }) : [],
              logs: d.logs && typeof d.logs === 'object' ? d.logs : {},
              meta: {
                flashcardsByDate: meta.flashcardsByDate && typeof meta.flashcardsByDate === 'object' ? meta.flashcardsByDate : {},
                focusByDate: meta.focusByDate && typeof meta.focusByDate === 'object' ? meta.focusByDate : {}
              }
            };
          }
          return this.state;
        },
        save() { __hsDeps.StorageService.write(this.key, this.read()); },
        iso(d) {
          return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        },
        weekDays(offset) {
          const base = new Date();
          base.setHours(12, 0, 0, 0);
          const monDelta = (base.getDay() + 6) % 7;
          base.setDate(base.getDate() - monDelta + (offset || 0) * 7);
          const labels = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
          const todayStr = (0,__hsDeps.todayISO)();
          return labels.map(function (lbl, i) {
            const cur = new Date(base);
            cur.setDate(base.getDate() + i);
            const iso = cur.getFullYear() + '-' + String(cur.getMonth() + 1).padStart(2, '0') + '-' + String(cur.getDate()).padStart(2, '0');
            return { iso: iso, label: lbl, day: cur.getDate(), month: cur.getMonth() + 1, isToday: iso === todayStr };
          });
        },
        isDone(habitId, isoDate) {
          const logs = this.read().logs;
          const v = logs[habitId] && logs[habitId][isoDate];
          return v === 1 || v === true;
        },
        recordActivity(kind, amount) {
          const st = this.read();
          const t = (0,__hsDeps.todayISO)();
          const bucket = kind === 'focus' ? 'focusByDate' : 'flashcardsByDate';
          st.meta[bucket][t] = (Number(st.meta[bucket][t]) || 0) + (Number(amount) || 1);
          this.save();
          this.syncAuto(true);
        },
        getTodayActivity(kind) {
          const st = this.read();
          const t = (0,__hsDeps.todayISO)();
          if (kind === 'dictation') return (typeof __hsDeps.StatisticsEngine !== 'undefined' && __hsDeps.StatisticsEngine.getTodayPracticedCount) ? __hsDeps.StatisticsEngine.getTodayPracticedCount() : 0;
          if (kind === 'flashcards') return Number(st.meta.flashcardsByDate[t]) || 0;
          if (kind === 'focus') return Number(st.meta.focusByDate[t]) || 0;
          return 0;
        },
        syncAuto(notify) {
          const st = this.read();
          const t = (0,__hsDeps.todayISO)();
          let changed = false;
          const autoDoneTitles = [];
          st.habits.forEach(function (h) {
            if (!h.autoType || h.autoType === 'none') return;
            const tgt = Math.max(1, Number(h.autoTarget) || 1);
            const cur = HabitBuilder.getTodayActivity(h.autoType);
            if (cur >= tgt) {
              if (!st.logs[h.id]) st.logs[h.id] = {};
              // Only auto-tick when untouched today (respect manual untick stored as -1)
              if (st.logs[h.id][t] === undefined) {
                st.logs[h.id][t] = 1;
                changed = true;
                autoDoneTitles.push(h.title);
              }
            }
          });
          if (changed) {
            this.save();
            if (notify && autoDoneTitles.length) {
              (0,__hsDeps.showToast)('Đã tự tick thói quen', autoDoneTitles.join(', '));
            }
          }
          return changed;
        },
        toggle(habitId, isoDate) {
          const st = this.read();
          if (!st.logs[habitId]) st.logs[habitId] = {};
          const h = st.habits.find(function (x) { return x.id === habitId; });
          const isAutoToday = !!(h && h.autoType && h.autoType !== 'none' && isoDate === (0,__hsDeps.todayISO)());
          if (this.isDone(habitId, isoDate)) {
            if (isAutoToday) st.logs[habitId][isoDate] = -1;
            else delete st.logs[habitId][isoDate];
          } else {
            st.logs[habitId][isoDate] = 1;
          }
          this.save();
          if (__hsDeps.AppState.currentView === 'statistics') __hsDeps.UIEngine.render();
        },
        streak(habitId) {
          const cur = new Date();
          cur.setHours(12, 0, 0, 0);
          const tIso = this.iso(cur);
          if (!this.isDone(habitId, tIso)) cur.setDate(cur.getDate() - 1);
          let count = 0;
          for (let i = 0; i < 365; i++) {
            const iso = this.iso(cur);
            if (this.isDone(habitId, iso)) { count++; cur.setDate(cur.getDate() - 1); }
            else break;
          }
          return count;
        },
        bestThisWeek() {
          const st = this.read();
          if (!st.habits.length) return null;
          const d = new Date();
          d.setHours(12, 0, 0, 0);
          const recent = [];
          for (let i = 0; i < 7; i++) {
            const c = new Date(d);
            c.setDate(d.getDate() - i);
            recent.push(this.iso(c));
          }
          let best = null;
          st.habits.forEach(function (h) {
            const cnt = recent.filter(function (iso) { return HabitBuilder.isDone(h.id, iso); }).length;
            if (cnt > 0 && (!best || cnt > best.count)) best = { title: h.title, count: cnt };
          });
          return best;
        },
        miniStrip(habitId, color) {
          const dots = [];
          const d = new Date();
          d.setHours(12, 0, 0, 0);
          for (let i = 13; i >= 0; i--) {
            const c = new Date(d);
            c.setDate(d.getDate() - i);
            const iso = this.iso(c);
            dots.push('<i class="' + (this.isDone(habitId, iso) ? 'on' : '') + '" title="' + iso + '"></i>');
          }
          return '<div class="hb-mini-strip" style="--hb-c:' + (0,__hsDeps.escapeHtml)(color || '#28785F') + '" title="14 ngày gần nhất">' + dots.join('') + '</div>';
        },
        todaySummary() {
          const habits = this.read().habits;
          const t = (0,__hsDeps.todayISO)();
          const done = habits.filter(function (h) { return HabitBuilder.isDone(h.id, t); }).length;
          return { done: done, total: habits.length, pct: habits.length ? Math.round((done / habits.length) * 100) : 0 };
        },
        openForm(id) {
          this.editingId = id || '';
          const h = id ? this.read().habits.find(function (x) { return x.id === id; }) : null;
          this.draftIcon = h ? (h.icon || 'headphones') : 'headphones';
          this.draftColor = h ? (h.color || '#28785F') : this.colors[this.read().habits.length % this.colors.length];
          this.draftAutoType = h && h.autoType ? h.autoType : 'none';
          this.draftAutoTarget = h && h.autoTarget ? Number(h.autoTarget) : 10;
          this.formOpen = true;
          __hsDeps.UIEngine.render();
          const inp = document.getElementById('hb-title-input');
          if (inp) inp.focus();
        },
        addPreset(idx) {
          const p = this.presets[idx];
          if (!p) return;
          const st = this.read();
          if (st.habits.some(function (h) { return h.title.toLowerCase() === p.title.toLowerCase(); })) {
            (0,__hsDeps.showToast)('Thói quen đã tồn tại', p.title, 'warning');
            return;
          }
          st.habits.push({
            id: 'hb_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
            title: p.title, icon: p.icon, color: p.color, target: p.target,
            autoType: p.autoType || 'none', autoTarget: p.autoTarget || 10
          });
          this.save();
          this.syncAuto(false);
          __hsDeps.UIEngine.render();
          (0,__hsDeps.showToast)('Đã thêm thói quen', p.title);
        },
        remove(id) {
          const st = this.read();
          const h = st.habits.find(function (x) { return x.id === id; });
          if (!h) return;
          (0,__hsDeps.showConfirm)('Xóa thói quen?', 'Xóa "' + h.title + '" và toàn bộ lịch sử đánh dấu của thói quen này?', function () {
            st.habits = st.habits.filter(function (x) { return x.id !== id; });
            delete st.logs[id];
            if (HabitBuilder.editingId === id) { HabitBuilder.editingId = ''; HabitBuilder.formOpen = false; }
            HabitBuilder.save();
            __hsDeps.UIEngine.render();
          }, 'Xóa');
        },
        submitForm(form) {
          const title = String(form.elements.namedItem('title').value || '').trim().slice(0, 80);
          const target = Math.max(1, Math.min(7, Number(form.elements.namedItem('target').value) || 7));
          const autoTypeEl = form.elements.namedItem('autoType');
          const autoTargetEl = form.elements.namedItem('autoTarget');
          const autoType = autoTypeEl && Object.prototype.hasOwnProperty.call(this.autoLabels, autoTypeEl.value) ? autoTypeEl.value : 'none';
          const autoTarget = Math.max(1, Math.min(500, Math.round(Number(autoTargetEl ? autoTargetEl.value : 10) || 1)));
          if (!title) return;
          const st = this.read();
          const existing = this.editingId ? st.habits.find(function (x) { return x.id === HabitBuilder.editingId; }) : null;
          if (existing) {
            existing.title = title;
            existing.target = target;
            existing.icon = this.draftIcon;
            existing.color = this.draftColor;
            existing.autoType = autoType;
            existing.autoTarget = autoTarget;
          } else {
            st.habits.push({
              id: 'hb_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
              title: title, icon: this.draftIcon, color: this.draftColor, target: target,
              autoType: autoType, autoTarget: autoTarget
            });
          }
          this.editingId = '';
          this.formOpen = false;
          this.save();
          this.syncAuto(false);
          __hsDeps.UIEngine.render();
        },
        renderTodayQuickCard() {
          this.syncAuto(false);
          const st = this.read();
          const sum = this.todaySummary();
          const t = (0,__hsDeps.todayISO)();
          const items = st.habits.length
            ? '<div class="hb-today-list">' + st.habits.slice(0, 6).map(function (h) {
                const done = HabitBuilder.isDone(h.id, t);
                return '<button type="button" class="hb-today-row ' + (done ? 'is-done' : '') + '" style="--hb-c:' + (0,__hsDeps.escapeHtml)(h.color || '#28785F') + '" data-hb-toggle="' + (0,__hsDeps.escapeHtml)(h.id) + '" data-hb-date="' + t + '" aria-pressed="' + done + '">' +
                  '<span class="hb-check-btn is-sm ' + (done ? 'is-checked' : '') + '" aria-hidden="true">' + (done ? '✓' : '') + '</span>' +
                  '<span class="hb-today-name">' + (0,__hsDeps.escapeHtml)(h.title) + '</span>' +
                '</button>';
              }).join('') + '</div>'
            : '<p style="font-size:13px;color:var(--muted);margin-top:8px">Chưa có thói quen nào. Bấm <strong>Mở Habit Builder</strong> để tạo thói quen và tick mỗi ngày.</p>';
          return '<section class="hb-today-quick">' +
            '<div class="stats-chart-head" style="margin-bottom:4px">' +
              '<div><h3>Thói quen hôm nay</h3><p>' + (st.habits.length ? ('Hoàn thành ' + sum.done + '/' + sum.total + ' thói quen (' + sum.pct + '%)') : 'Xây dựng chuỗi kỷ luật học tập mỗi ngày') + '</p></div>' +
              '<button type="button" class="btn btn-outline btn-sm" data-stats-tab="habits">Mở Habit Builder →</button>' +
            '</div>' +
            items +
          '</section>';
        },
        renderPanel() {
          this.syncAuto(false);
          const st = this.read();
          const sum = this.todaySummary();
          const week = this.weekDays(this.weekOffset);
          const rangeText = week[0].day + '/' + week[0].month + ' – ' + week[6].day + '/' + week[6].month;
          const esc = __hsDeps.escapeHtml;

          const editing = this.editingId ? st.habits.find(function (x) { return x.id === HabitBuilder.editingId; }) : null;
          const autoVisible = this.draftAutoType !== 'none';
          const autoUnit = this.autoUnits[this.draftAutoType] || 'lần';
          const formHtml = this.formOpen
            ? '<form id="hb-habit-form" class="hb-form">' +
                '<div class="hb-form-grid">' +
                  '<label class="hb-field">Tên thói quen<input id="hb-title-input" name="title" maxlength="80" required placeholder="Ví dụ: Nghe chép 15 câu Dictation..." value="' + esc(editing ? editing.title : '') + '"></label>' +
                  '<label class="hb-field">Mục tiêu / tuần<select name="target">' + [7, 6, 5, 4, 3, 2, 1].map(function (n) {
                    const sel = (editing ? (editing.target || 7) : 7) === n ? 'selected' : '';
                    return '<option value="' + n + '" ' + sel + '>' + n + ' ngày / tuần</option>';
                  }).join('') + '</select></label>' +
                '</div>' +
                '<div class="hb-auto-row">' +
                  '<label class="hb-field">Liên kết tự động tick<select id="hb-auto-type" name="autoType">' +
                    Object.entries(this.autoLabels).map(function (pair) {
                      return '<option value="' + pair[0] + '" ' + (HabitBuilder.draftAutoType === pair[0] ? 'selected' : '') + '>' + esc(pair[1]) + '</option>';
                    }).join('') +
                  '</select></label>' +
                  '<label class="hb-field" id="hb-auto-target-wrap" style="' + (autoVisible ? '' : 'display:none') + '">Ngưỡng (<span id="hb-auto-unit">' + autoUnit + '</span>/ngày)<input id="hb-auto-target" type="number" name="autoTarget" min="1" max="500" value="' + (Number(this.draftAutoTarget) || 10) + '"></label>' +
                '</div>' +
                '<div class="hb-pick-row">' +
                  '<div class="hb-pick-group"><span>Biểu tượng</span><div class="hb-icon-picks">' +
                    this.icons.map(function (ic) {
                      return '<button type="button" class="hb-icon-pick ' + (HabitBuilder.draftIcon === ic ? 'is-active' : '') + '" data-hb-icon="' + ic + '" aria-label="' + ic + '">' + (0,__hsDeps.renderSvgIcon)(ic, { width: 16, height: 16 }) + '</button>';
                    }).join('') +
                  '</div></div>' +
                  '<div class="hb-pick-group"><span>Màu đánh dấu</span><div class="hb-color-picks">' +
                    this.colors.map(function (col) {
                      return '<button type="button" class="hb-color-dot ' + (HabitBuilder.draftColor === col ? 'is-active' : '') + '" style="background:' + col + '" data-hb-color="' + col + '" aria-label="Màu ' + col + '"></button>';
                    }).join('') +
                  '</div></div>' +
                '</div>' +
                '<div class="hb-form-actions">' +
                  '<button type="button" class="btn btn-outline btn-sm" data-hb-cancel>Hủy</button>' +
                  '<button type="submit" class="btn btn-primary btn-sm">' + (editing ? 'Lưu thay đổi' : 'Thêm thói quen') + '</button>' +
                '</div>' +
              '</form>'
            : '';

          const presetsHtml = '<div class="hb-presets">' +
            this.presets.map(function (p, idx) {
              return '<button type="button" class="hb-preset-chip" data-hb-preset="' + idx + '">' +
                (0,__hsDeps.renderSvgIcon)(p.icon, { width: 14, height: 14 }) + ' + ' + esc(p.title) +
              '</button>';
            }).join('') +
          '</div>';

          const tableHtml = st.habits.length
            ? '<div class="hb-matrix-scroll"><table class="hb-table"><thead><tr>' +
                '<th class="hb-th-habit">Thói quen</th>' +
                week.map(function (d) {
                  return '<th class="hb-th-day ' + (d.isToday ? 'hb-today-col' : '') + '"><span>' + d.label + '</span><strong>' + d.day + '</strong></th>';
                }).join('') +
                '<th>Chuỗi / 14 ngày</th>' +
                '<th style="width:74px"></th>' +
              '</tr></thead><tbody>' +
              st.habits.map(function (h) {
                const col = esc(h.color || '#28785F');
                const strk = HabitBuilder.streak(h.id);
                const hasAuto = h.autoType && h.autoType !== 'none';
                const autoTip = hasAuto ? ('Tự tick: ' + HabitBuilder.getTodayActivity(h.autoType) + '/' + (Number(h.autoTarget) || 1) + ' ' + (HabitBuilder.autoUnits[h.autoType] || '') + ' hôm nay') : '';
                return '<tr style="--hb-c:' + col + '">' +
                  '<td><div class="hb-habit-cell">' +
                    '<span class="hb-habit-icon">' + (0,__hsDeps.renderSvgIcon)(h.icon || 'headphones', { width: 17, height: 17 }) + '</span>' +
                    '<div class="hb-habit-copy"><div class="hb-habit-title-row"><strong>' + esc(h.title) + '</strong>' + (hasAuto ? '<span class="hb-auto-dot" title="' + esc(autoTip) + '">⚡</span>' : '') + '</div></div>' +
                  '</div></td>' +
                  week.map(function (d) {
                    const checked = HabitBuilder.isDone(h.id, d.iso);
                    return '<td class="' + (d.isToday ? 'hb-today-col' : '') + '">' +
                      '<button type="button" class="hb-check-btn ' + (checked ? 'is-checked' : '') + '" data-hb-toggle="' + esc(h.id) + '" data-hb-date="' + d.iso + '" aria-pressed="' + checked + '" aria-label="' + esc(h.title + ' - ' + d.day + '/' + d.month) + '">' +
                        (checked ? '✓' : '') +
                      '</button>' +
                    '</td>';
                  }).join('') +
                  '<td><div class="hb-stat-stack">' +
                    '<span class="hb-streak-pill ' + (strk === 0 ? 'is-zero' : '') + '">🔥 ' + strk + ' ngày</span>' +
                    HabitBuilder.miniStrip(h.id, h.color) +
                  '</div></td>' +
                  '<td><div class="hb-row-actions">' +
                    '<button type="button" class="board-icon" data-hb-edit="' + esc(h.id) + '" aria-label="Sửa thói quen" title="Sửa">✎</button>' +
                    '<button type="button" class="board-icon" data-hb-remove="' + esc(h.id) + '" aria-label="Xóa thói quen" title="Xóa">×</button>' +
                  '</div></td>' +
                '</tr>';
              }).join('') +
            '</tbody></table></div>' +
            '<div style="margin-top:14px;padding-top:14px;border-top:1px solid var(--line);display:grid;gap:8px">' +
              '<span style="font-size:12px;color:var(--muted);font-weight:600">Thêm nhanh gợi ý:</span>' +
              '<div style="display:flex;justify-content:flex-start">' + presetsHtml + '</div>' +
            '</div>'
            : '<div class="hb-empty">' +
                '<div class="stats-kpi-icon" style="width:48px;height:48px;border-radius:14px">' + (0,__hsDeps.renderSvgIcon)('check-square', { width: 24, height: 24 }) + '</div>' +
                '<h3>Bắt đầu xây dựng thói quen học tiếng Anh</h3>' +
                '<p>Tự đặt các hành động nhỏ cần làm mỗi ngày và đánh dấu tick/bỏ tick (hoặc liên kết tự tick từ Dictation / Flashcards / Focus Timer).</p>' +
                presetsHtml +
                '<button type="button" class="btn btn-primary btn-sm" data-hb-add>＋ Tự tạo thói quen riêng</button>' +
              '</div>';

          return '<div class="hb-shell">' +
            '<section class="hb-hero">' +
              '<div class="hb-hero-left">' +
                '<div class="hb-hero-ring" style="--hb-pct:' + sum.pct + '%"><div><strong>' + sum.pct + '%</strong><small>hôm nay</small></div></div>' +
                '<div class="hb-hero-copy">' +
                  '<h2>Habit Builder</h2>' +
                  '<p>' + (st.habits.length ? ('Hôm nay: ' + sum.done + ' / ' + sum.total + ' thói quen hoàn thành · Tuần ' + rangeText) : ('Tuần ' + rangeText + ' · Tạo thói quen đầu tiên của bạn')) + '</p>' +
                '</div>' +
              '</div>' +
              '<div class="hb-hero-actions">' +
                '<div class="hb-week-nav">' +
                  '<button type="button" class="board-icon" data-hb-week="-1" aria-label="Tuần trước">‹</button>' +
                  '<button type="button" class="board-today" data-hb-week="0">Tuần này</button>' +
                  '<button type="button" class="board-icon" data-hb-week="1" aria-label="Tuần sau">›</button>' +
                '</div>' +
                '<button type="button" class="btn btn-primary btn-sm" data-hb-add>＋ Thêm thói quen</button>' +
              '</div>' +
            '</section>' +
            formHtml +
            '<section class="hb-matrix-card">' + tableHtml + '</section>' +
          '</div>';
        },
        bind() {
          document.addEventListener('click', function (e) {
            const t = e.target.closest('[data-hb-toggle],[data-hb-add],[data-hb-cancel],[data-hb-edit],[data-hb-remove],[data-hb-week],[data-hb-preset],[data-hb-icon],[data-hb-color]');
            if (!t) return;
            if (t.hasAttribute('data-hb-toggle')) HabitBuilder.toggle(t.getAttribute('data-hb-toggle'), t.getAttribute('data-hb-date'));
            else if (t.hasAttribute('data-hb-add')) HabitBuilder.openForm('');
            else if (t.hasAttribute('data-hb-cancel')) { HabitBuilder.formOpen = false; HabitBuilder.editingId = ''; __hsDeps.UIEngine.render(); }
            else if (t.hasAttribute('data-hb-edit')) HabitBuilder.openForm(t.getAttribute('data-hb-edit'));
            else if (t.hasAttribute('data-hb-remove')) HabitBuilder.remove(t.getAttribute('data-hb-remove'));
            else if (t.hasAttribute('data-hb-week')) {
              const v = Number(t.getAttribute('data-hb-week'));
              HabitBuilder.weekOffset = v === 0 ? 0 : HabitBuilder.weekOffset + v;
              __hsDeps.UIEngine.render();
            }
            else if (t.hasAttribute('data-hb-preset')) HabitBuilder.addPreset(Number(t.getAttribute('data-hb-preset')));
            else if (t.hasAttribute('data-hb-icon')) { HabitBuilder.draftIcon = t.getAttribute('data-hb-icon'); __hsDeps.UIEngine.render(); }
            else if (t.hasAttribute('data-hb-color')) { HabitBuilder.draftColor = t.getAttribute('data-hb-color'); __hsDeps.UIEngine.render(); }
          });
          document.addEventListener('change', function (e) {
            if (e.target && e.target.id === 'hb-auto-type') {
              const val = e.target.value;
              HabitBuilder.draftAutoType = val;
              const wrap = document.getElementById('hb-auto-target-wrap');
              const unit = document.getElementById('hb-auto-unit');
              const inp = document.getElementById('hb-auto-target');
              if (wrap) wrap.style.display = val === 'none' ? 'none' : '';
              if (unit) unit.textContent = HabitBuilder.autoUnits[val] || 'lần';
              if (inp && val === 'focus' && Number(inp.value) > 5) { inp.value = '1'; HabitBuilder.draftAutoTarget = 1; }
              else if (inp && (val === 'dictation' || val === 'flashcards') && Number(inp.value) < 2) { inp.value = '10'; HabitBuilder.draftAutoTarget = 10; }
            }
          });
          document.addEventListener('submit', function (e) {
            if (e.target && e.target.id === 'hb-habit-form') {
              e.preventDefault();
              HabitBuilder.submitForm(e.target);
            }
          });
        }
      };
return HabitBuilder;
}
