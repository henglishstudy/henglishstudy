// Factory: initialization and patch order are controlled by main.js.
export default function createStatisticsEngine(__hsDeps){
const StatisticsEngine = {
        getOrCreateTodayEntry() {
          const today = (0,__hsDeps.todayISO)();
          let entry = __hsDeps.AppState.history.find(function (h) { return h.date === today; });
          if (!entry) {
            entry = { date: today, sentences: 0, practicedIds: [], totalAccuracy: 0, accuracyCount: 0, timeSec: 0 };
            __hsDeps.AppState.history.push(entry);
          }
          if (!Array.isArray(entry.practicedIds)) entry.practicedIds = [];
          return entry;
        },
        recordCheck(sentenceId, accuracy) {
          const entry = this.getOrCreateTodayEntry();
          if (sentenceId && entry.practicedIds.indexOf(sentenceId) === -1) {
            entry.practicedIds.push(sentenceId);
            entry.sentences = entry.practicedIds.length;
          } else if (!sentenceId) {
            entry.sentences = (entry.sentences || 0) + 1;
          }
          entry.totalAccuracy = (entry.totalAccuracy || 0) + Number(accuracy || 0);
          entry.accuracyCount = (entry.accuracyCount || 0) + 1;
          __hsDeps.StorageService.saveHistory();
          if (typeof __hsDeps.HabitBuilder !== 'undefined' && __hsDeps.HabitBuilder.syncAuto) __hsDeps.HabitBuilder.syncAuto(true);
        },
        recordTime(deltaSeconds) {
          const sec = Math.floor(deltaSeconds || 0);
          if (sec <= 0) return;
          const entry = this.getOrCreateTodayEntry();
          entry.timeSec = (entry.timeSec || 0) + sec;
          __hsDeps.StorageService.saveHistory();
        },
        getTodayPracticedCount() {
          const today = (0,__hsDeps.todayISO)();
          const entry = __hsDeps.AppState.history.find(function (h) { return h.date === today; });
          if (!entry) return 0;
          return Array.isArray(entry.practicedIds) && entry.practicedIds.length > 0
            ? entry.practicedIds.length
            : (entry.sentences || 0);
        },
        getDailyStreak() {
          const activeDates = new Set(
            __hsDeps.AppState.history
              .filter(function (h) { return (h.sentences || 0) > 0; })
              .map(function (h) { return h.date; })
          );
          if (activeDates.size === 0) return 0;

          let streak = 0;
          const cursor = new Date();
          const todayStr = (0,__hsDeps.todayISO)();
          if (!activeDates.has(todayStr)) {
            cursor.setDate(cursor.getDate() - 1);
          }
          while (true) {
            const y = cursor.getFullYear();
            const m = String(cursor.getMonth() + 1).padStart(2, '0');
            const d = String(cursor.getDate()).padStart(2, '0');
            const iso = y + '-' + m + '-' + d;
            if (activeDates.has(iso)) {
              streak++;
              cursor.setDate(cursor.getDate() - 1);
            } else {
              break;
            }
          }
          return streak;
        },
        getSummary() {
          const progressList = Object.values(__hsDeps.AppState.progress);
          const completedSentences = progressList.filter(function (p) { return p.isCompleted; }).length;

          const accRecords = progressList.filter(function (p) { return typeof p.latestAccuracy === 'number'; });
          const avgAccuracy = accRecords.length > 0
            ? Math.round(accRecords.reduce(function (s, p) { return s + p.latestAccuracy; }, 0) / accRecords.length)
            : null;

          const firstAccRecords = progressList.filter(function (p) { return typeof p.firstAttemptAccuracy === 'number'; });
          const avgFirstAccuracy = firstAccRecords.length > 0
            ? Math.round(firstAccRecords.reduce(function (s, p) { return s + p.firstAttemptAccuracy; }, 0) / firstAccRecords.length)
            : null;

          const totalTimeSec = __hsDeps.AppState.history.reduce(function (s, h) { return s + (h.timeSec || 0); }, 0);
          const totalReplays = progressList.reduce(function (s, p) { return s + (p.replayCount || 0); }, 0);
          const avgReplays = progressList.length > 0 ? (totalReplays / progressList.length).toFixed(1) : '0.0';

          const totalAllSentences = __hsDeps.AppState.data.totalSentences || 0;
          const completionRate = totalAllSentences > 0 ? Math.round((completedSentences / totalAllSentences) * 100) : 0;

          return {
            streak: this.getDailyStreak(),
            completedSentences: completedSentences,
            avgAccuracy: avgAccuracy,
            avgFirstAccuracy: avgFirstAccuracy,
            totalTimeSec: totalTimeSec,
            vocabCount: Object.keys(__hsDeps.AppState.vocabulary).length,
            avgReplays: avgReplays,
            completionRate: completionRate,
            practicedTotal: progressList.length,
            attemptsTotal: __hsDeps.AppState.history.reduce(function (s, h) { return s + (h.accuracyCount || h.sentences || 0); }, 0),
            todayPracticed: this.getTodayPracticedCount()
          };
        },
        getLast7Days() {
          return this.getDays(7);
        },
        getDays(range) {
          const count = Math.max(7, Math.min(90, Number(range) || 7));
          const days = [];
          const viDays = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
          const histMap = {};
          (__hsDeps.AppState.history || []).forEach(function (h) { if (h && h.date) histMap[h.date] = h; });
          for (let i = count - 1; i >= 0; i--) {
            const d = new Date();
            d.setHours(12, 0, 0, 0);
            d.setDate(d.getDate() - i);
            const iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
            const entry = histMap[iso];
            const sent = entry ? (Array.isArray(entry.practicedIds) && entry.practicedIds.length ? entry.practicedIds.length : (entry.sentences || 0)) : 0;
            const avgAcc = entry && entry.accuracyCount > 0 ? Math.round(entry.totalAccuracy / entry.accuracyCount) : null;
            days.push({
              date: iso,
              label: count <= 7 ? viDays[d.getDay()] : (d.getDate() + '/' + (d.getMonth() + 1)),
              fullDate: d.toLocaleDateString('vi-VN', { weekday: 'short', day: 'numeric', month: 'numeric' }),
              dow: d.getDay(),
              sentences: sent,
              timeSec: entry ? (entry.timeSec || 0) : 0,
              accuracy: avgAcc
            });
          }
          return days;
        },
        getHeatmap(numWeeks) {
          const weeksCount = numWeeks || 20;
          const histMap = {};
          (__hsDeps.AppState.history || []).forEach(function (h) { if (h && h.date) histMap[h.date] = h; });
          const today = new Date();
          today.setHours(12, 0, 0, 0);
          const todayStr = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
          // End on Sunday of current week
          const dowMon = (today.getDay() + 6) % 7; // Mon=0..Sun=6
          const endSunday = new Date(today);
          endSunday.setDate(today.getDate() + (6 - dowMon));
          const startMonday = new Date(endSunday);
          startMonday.setDate(endSunday.getDate() - (weeksCount * 7 - 1));

          const weeks = [];
          const monthMarks = [];
          let lastMonth = -1;
          let maxCount = 0;
          let activeDays = 0;
          let totalSentences = 0;
          let curStreak = 0;
          let longestStreak = 0;
          const cur = new Date(startMonday);

          for (let w = 0; w < weeksCount; w++) {
            const col = [];
            let colLabel = '';
            for (let r = 0; r < 7; r++) {
              const iso = cur.getFullYear() + '-' + String(cur.getMonth() + 1).padStart(2, '0') + '-' + String(cur.getDate()).padStart(2, '0');
              if (r === 0 && cur.getMonth() !== lastMonth) {
                lastMonth = cur.getMonth();
                colLabel = 'T' + (lastMonth + 1);
              }
              const entry = histMap[iso];
              const sent = entry ? (Array.isArray(entry.practicedIds) && entry.practicedIds.length ? entry.practicedIds.length : (entry.sentences || 0)) : 0;
              const acc = entry && entry.accuracyCount > 0 ? Math.round(entry.totalAccuracy / entry.accuracyCount) : null;
              const timeMin = entry ? Math.round((entry.timeSec || 0) / 60) : 0;
              const isFuture = cur > today;
              if (!isFuture) {
                if (sent > maxCount) maxCount = sent;
                totalSentences += sent;
                if (sent > 0) {
                  activeDays++;
                  curStreak++;
                  if (curStreak > longestStreak) longestStreak = curStreak;
                } else {
                  curStreak = 0;
                }
              }
              col.push({
                iso: iso,
                label: cur.toLocaleDateString('vi-VN', { weekday: 'short', day: 'numeric', month: 'numeric', year: 'numeric' }),
                sentences: sent,
                accuracy: acc,
                timeMin: timeMin,
                isFuture: isFuture,
                isToday: iso === todayStr
              });
              cur.setDate(cur.getDate() + 1);
            }
            monthMarks.push(colLabel);
            weeks.push(col);
          }
          // Compute intensity levels 0..4 relative to dailyGoal or maxCount
          const goal = Math.max(5, Number((__hsDeps.AppState.settings && __hsDeps.AppState.settings.dailyGoal) || 20));
          const scaleBase = Math.max(goal, maxCount);
          weeks.forEach(function (col) {
            col.forEach(function (cell) {
              if (cell.sentences <= 0) cell.lv = 0;
              else if (cell.sentences < Math.max(2, scaleBase * 0.25)) cell.lv = 1;
              else if (cell.sentences < Math.max(5, scaleBase * 0.55)) cell.lv = 2;
              else if (cell.sentences < Math.max(8, scaleBase * 0.85)) cell.lv = 3;
              else cell.lv = 4;
            });
          });
          return {
            weeks: weeks,
            monthMarks: monthMarks,
            activeDays: activeDays,
            totalSentences: totalSentences,
            longestStreak: longestStreak,
            maxCount: maxCount
          };
        },
        getWeekdayStats() {
          const labels = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
          const totals = [0, 0, 0, 0, 0, 0, 0];
          const activeCounts = [0, 0, 0, 0, 0, 0, 0];
          (__hsDeps.AppState.history || []).forEach(function (h) {
            if (!h || !h.date) return;
            const sent = Array.isArray(h.practicedIds) && h.practicedIds.length ? h.practicedIds.length : (h.sentences || 0);
            if (sent <= 0) return;
            const parts = h.date.split('-').map(Number);
            const d = new Date(parts[0], parts[1] - 1, parts[2], 12);
            const idx = (d.getDay() + 6) % 7;
            totals[idx] += sent;
            activeCounts[idx] += 1;
          });
          return labels.map(function (lbl, i) {
            return { label: lbl, total: totals[i], days: activeCounts[i], avg: activeCounts[i] ? Math.round(totals[i] / activeCounts[i]) : 0 };
          });
        },
        getAccuracyBuckets() {
          const buckets = [
            { label: 'Xuất sắc (90–100%)', color: '#1F8A65', count: 0 },
            { label: 'Tốt (75–89%)', color: '#45A8E0', count: 0 },
            { label: 'Khá (50–74%)', color: '#E5A83B', count: 0 },
            { label: 'Cần luyện (<50%)', color: '#D45B60', count: 0 }
          ];
          Object.values(__hsDeps.AppState.progress || {}).forEach(function (p) {
            if (typeof p.latestAccuracy !== 'number') return;
            const a = p.latestAccuracy;
            if (a >= 90) buckets[0].count++;
            else if (a >= 75) buckets[1].count++;
            else if (a >= 50) buckets[2].count++;
            else buckets[3].count++;
          });
          return buckets;
        },
        getWeekComparison() {
          const histMap = {};
          (__hsDeps.AppState.history || []).forEach(function (h) { if (h && h.date) histMap[h.date] = h; });
          const sumWindow = function (startAgo, endAgo) {
            let sentences = 0, timeSec = 0, accTotal = 0, accCount = 0;
            const d = new Date();
            d.setHours(12, 0, 0, 0);
            for (let i = startAgo; i <= endAgo; i++) {
              const c = new Date(d);
              c.setDate(d.getDate() - i);
              const iso = c.getFullYear() + '-' + String(c.getMonth() + 1).padStart(2, '0') + '-' + String(c.getDate()).padStart(2, '0');
              const e = histMap[iso];
              if (!e) continue;
              sentences += Array.isArray(e.practicedIds) && e.practicedIds.length ? e.practicedIds.length : (e.sentences || 0);
              timeSec += (e.timeSec || 0);
              accTotal += (e.totalAccuracy || 0);
              accCount += (e.accuracyCount || 0);
            }
            return {
              sentences: sentences,
              timeMin: Math.round(timeSec / 60),
              avgAcc: accCount > 0 ? Math.round(accTotal / accCount) : null
            };
          };
          const cur = sumWindow(0, 6);
          const prev = sumWindow(7, 13);
          const sentDeltaPct = prev.sentences > 0 ? Math.round(((cur.sentences - prev.sentences) / prev.sentences) * 100) : (cur.sentences > 0 ? null : 0);
          const accDelta = (cur.avgAcc !== null && prev.avgAcc !== null) ? (cur.avgAcc - prev.avgAcc) : null;
          const timeDelta = cur.timeMin - prev.timeMin;
          return { cur: cur, prev: prev, sentDeltaPct: sentDeltaPct, accDelta: accDelta, timeDelta: timeDelta };
        },
        getTopWrongWords(limit) {
          const freq = {};
          Object.values(__hsDeps.AppState.mistakes).forEach(function (m) {
            Object.entries(m.wrongWords || {}).forEach(function (pair) {
              freq[pair[0]] = (freq[pair[0]] || 0) + pair[1];
            });
          });
          return Object.entries(freq)
            .sort(function (a, b) { return b[1] - a[1]; })
            .slice(0, limit || 8);
        }
      };
return StatisticsEngine;
}
