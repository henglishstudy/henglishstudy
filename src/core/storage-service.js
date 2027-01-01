// Factory: initialization and patch order are controlled by main.js.
export default function createStorageService(__hsDeps){
const StorageService = {
        read(key, fallback) {
          try {
            const raw = localStorage.getItem(key);
            if (!raw) return fallback;
            return JSON.parse(raw);
          } catch (e) {
            return fallback;
          }
        },
        write(key, value) {
          try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
          } catch (e) {
            if (!__hsDeps._storageWarned) {
              __hsDeps._storageWarned = true;
              (0,__hsDeps.showToast)('Không thể lưu tiến độ', 'Hãy tải bản sao lưu để giữ lại tiến độ học của bạn.', 'warning');
            }
            return false;
          }
        },
        loadAll() {
          const savedSettings = this.read(__hsDeps.STORAGE_KEYS.SETTINGS, {});
          __hsDeps.AppState.settings = Object.assign({}, __hsDeps.DEFAULT_SETTINGS, savedSettings);
          if(savedSettings.voiceModeVersion!==2){__hsDeps.AppState.settings.voiceURI='';__hsDeps.AppState.settings.voiceModeVersion=2;if(savedSettings.voiceURI)this.saveSettings();}
          if(String(__hsDeps.AppState.settings.voiceURI||'').startsWith('azure:')){__hsDeps.AppState.settings.voiceURI=__hsDeps.AppState.settings.voiceURI.includes('en-GB')?'auto:en-GB':'';this.saveSettings();}
          __hsDeps.AppState.settings.shortcuts = Object.assign({}, __hsDeps.DEFAULT_SHORTCUTS, savedSettings.shortcuts || {});
          __hsDeps.AppState.progress = this.read(__hsDeps.STORAGE_KEYS.PROGRESS, {});
          __hsDeps.AppState.history = this.read(__hsDeps.STORAGE_KEYS.HISTORY, []);
          __hsDeps.AppState.mistakes = this.read(__hsDeps.STORAGE_KEYS.MISTAKES, {});
          __hsDeps.AppState.vocabulary = this.read(__hsDeps.STORAGE_KEYS.VOCABULARY, {});
          __hsDeps.AppState.bookmarks = this.read(__hsDeps.STORAGE_KEYS.BOOKMARKS, {});
          __hsDeps.AppState.review = this.read(__hsDeps.STORAGE_KEYS.REVIEW, {});
          __hsDeps.AppState.notes = this.read(__hsDeps.STORAGE_KEYS.NOTES, {});
          __hsDeps.AppState.vocabSRS = this.read(__hsDeps.STORAGE_KEYS.VOCAB_SRS, {});
          __hsDeps.AppState.vocabMastery = this.read(__hsDeps.STORAGE_KEYS.VOCAB_MASTERY, {});
          const syncMeta = this.read(__hsDeps.STORAGE_KEYS.SYNC_META, null);
          if (syncMeta && syncMeta.lastSyncAt) {
            __hsDeps.AppState.data.lastSyncAt = syncMeta.lastSyncAt;
          }
        },
        saveSettings() {
          this.write(__hsDeps.STORAGE_KEYS.SETTINGS, __hsDeps.AppState.settings);
        },
        saveProgress() {
          if (__hsDeps.AppState.settings.autoSave) {
            this.write(__hsDeps.STORAGE_KEYS.PROGRESS, __hsDeps.AppState.progress);
          }
        },
        saveHistory() {
          this.write(__hsDeps.STORAGE_KEYS.HISTORY, __hsDeps.AppState.history);
        },
        saveMistakes() {
          this.write(__hsDeps.STORAGE_KEYS.MISTAKES, __hsDeps.AppState.mistakes);
        },
        saveVocabulary() {
          this.write(__hsDeps.STORAGE_KEYS.VOCABULARY, __hsDeps.AppState.vocabulary);
        },
        saveBookmarks() {
          this.write(__hsDeps.STORAGE_KEYS.BOOKMARKS, __hsDeps.AppState.bookmarks);
        },
        saveReview() {
          this.write(__hsDeps.STORAGE_KEYS.REVIEW, __hsDeps.AppState.review);
        },
        saveNotes() {
          this.write(__hsDeps.STORAGE_KEYS.NOTES, __hsDeps.AppState.notes);
        },
        saveVocabSRS() {
          this.write(__hsDeps.STORAGE_KEYS.VOCAB_SRS, __hsDeps.AppState.vocabSRS);
        },
        saveVocabMastery() {
          this.write(__hsDeps.STORAGE_KEYS.VOCAB_MASTERY, __hsDeps.AppState.vocabMastery);
        },
        saveSyncMeta() {
          this.write(__hsDeps.STORAGE_KEYS.SYNC_META, { lastSyncAt: __hsDeps.AppState.data.lastSyncAt });
        },
        scheduleSaveActiveSession() {
          if (!__hsDeps.AppState.settings.autoSave) return;
          clearTimeout(__hsDeps._sessionSaveTimer);
          __hsDeps._sessionSaveTimer = setTimeout(function () {
            StorageService.saveActiveSession();
          }, 350);
        },
        flushSaveActiveSession() {
          clearTimeout(__hsDeps._sessionSaveTimer);
          __hsDeps._sessionSaveTimer = null;
          this.saveActiveSession();
        },
        saveActiveSession() {
          if (!__hsDeps.AppState.settings.autoSave) return;
          if (!__hsDeps.AppState.session.sentences || __hsDeps.AppState.session.sentences.length === 0 || __hsDeps.AppState.session.isCompleted) return;
          const payload = {
            mode: __hsDeps.AppState.session.mode,
            title: __hsDeps.AppState.session.title,
            subtitle: __hsDeps.AppState.session.subtitle,
            courseId: __hsDeps.AppState.session.courseId,
            lessonId: __hsDeps.AppState.session.lessonId,
            sentenceIndex: __hsDeps.AppState.session.sentenceIndex,
            sentenceIds: __hsDeps.AppState.session.sentences.map(function (s) { return s.id; }),
            answers: __hsDeps.AppState.session.answers,
            rawAnswersByMode: __hsDeps.AppState.session.rawAnswersByMode,
            checked: __hsDeps.AppState.session.checked,
            slotReveals: __hsDeps.AppState.session.slotReveals,
            mistakeSlotIndices: __hsDeps.AppState.session.mistakeSlotIndices,
            answerModes: __hsDeps.AppState.session.answerModes,
            elapsedTime: __hsDeps.AppState.session.elapsedTime,
            isCompleted: __hsDeps.AppState.session.isCompleted,
            groupReview: __hsDeps.AppState.ui.groupReview ? {end:__hsDeps.AppState.ui.groupReview.end,selectedIdx:__hsDeps.AppState.ui.groupReview.selectedIdx} : null,
            difficulty: __hsDeps.AppState.settings.difficulty,activeSlotIndex:__hsDeps.AppState.ui.activeSlotIndex,
            savedAt: Date.now()
          };
          this.write(__hsDeps.STORAGE_KEYS.SESSION, payload);
          if(payload.mode==='lesson'&&payload.courseId&&payload.lessonId){
            try{const all=this.read('henglish_lesson_drafts_v1',{}),key=JSON.stringify([payload.courseId,payload.lessonId]);all[key]=payload;
              const keep=Object.fromEntries(Object.entries(all).sort((a,b)=>b[1].savedAt-a[1].savedAt).slice(0,6));let packed=JSON.stringify(keep);
              while(packed.length>500000&&Object.keys(keep).length>1){delete keep[Object.keys(keep).at(-1)];packed=JSON.stringify(keep);}
              if(packed.length<=500000)localStorage.setItem('henglish_lesson_drafts_v1',packed);
            }catch(_){}
          }
        },
        loadLessonDraft(courseId,lessonId){const latest=this.loadSavedSession();if(latest&&latest.courseId===courseId&&latest.lessonId===lessonId&&!latest.isCompleted)return latest;return this.read('henglish_lesson_drafts_v1',{})[JSON.stringify([courseId,lessonId])]||null;},
        loadSavedSession() {
          return this.read(__hsDeps.STORAGE_KEYS.SESSION, null);
        },
        clearSavedSession() {
          clearTimeout(__hsDeps._sessionSaveTimer);
          __hsDeps._sessionSaveTimer = null;
          try { localStorage.removeItem(__hsDeps.STORAGE_KEYS.SESSION); } catch (e) {}
        },
        exportAllJSON() {
          return JSON.stringify({
            exportedAt: new Date().toISOString(),
            app: __hsDeps.APP_CONFIG.APP_NAME,
            version: 2,
            settings: __hsDeps.AppState.settings,
            progress: __hsDeps.AppState.progress,
            history: __hsDeps.AppState.history,
            mistakes: __hsDeps.AppState.mistakes,
            vocabulary: __hsDeps.AppState.vocabulary,
            bookmarks: __hsDeps.AppState.bookmarks,
            review: __hsDeps.AppState.review,
            notes: __hsDeps.AppState.notes,
            vocabSRS: __hsDeps.AppState.vocabSRS,
            vocabMastery: __hsDeps.AppState.vocabMastery,
            lessonAttempts: __hsDeps.Hen2.readHistory(),
            recentLessons: this.read(__hsDeps.Hen2.recentKey,[]),
            smartLearning: __hsDeps.HS7.read()
          }, null, 2);
        },
        importAllJSON(jsonString, mode) {
          const parsed = JSON.parse(jsonString);
          if (!parsed || typeof parsed !== 'object') {
            throw new Error('Bản sao lưu không hợp lệ.');
          }
          const isMerge = mode === 'merge';
          if(parsed.smartLearning)__hsDeps.HS7.importBackup(parsed.smartLearning,isMerge);
          const oldAttempts=isMerge?__hsDeps.Hen2.readHistory():[], incoming=Array.isArray(parsed.lessonAttempts)?parsed.lessonAttempts.filter(x=>x&&typeof x.id==='string'&&Number.isFinite(x.at)&&Number.isFinite(x.total)):[];
          this.write(__hsDeps.Hen2.historyKey,[...new Map([...oldAttempts,...incoming].map(x=>[x.id,x])).values()].sort((a,b)=>b.at-a.at).slice(0,300));
          const oldRecent=isMerge?this.read(__hsDeps.Hen2.recentKey,[]):[],incomingRecent=Array.isArray(parsed.recentLessons)?parsed.recentLessons.filter(x=>x&&typeof x.courseId==='string'&&typeof x.lessonId==='string'&&Number.isFinite(x.at)):[];
          this.write(__hsDeps.Hen2.recentKey,[...new Map([...(Array.isArray(oldRecent)?oldRecent:[]),...incomingRecent].map(x=>[__hsDeps.Hen2.key(x.courseId,x.lessonId),x])).values()].sort((a,b)=>b.at-a.at).slice(0,30));
          if (!isMerge) {
            if (parsed.settings) __hsDeps.AppState.settings = Object.assign({}, __hsDeps.DEFAULT_SETTINGS, parsed.settings);
            __hsDeps.AppState.settings.shortcuts = Object.assign({}, __hsDeps.DEFAULT_SHORTCUTS, (parsed.settings && parsed.settings.shortcuts) || {});
            __hsDeps.AppState.progress = parsed.progress || {};
            __hsDeps.AppState.history = Array.isArray(parsed.history) ? parsed.history : [];
            __hsDeps.AppState.mistakes = parsed.mistakes || {};
            __hsDeps.AppState.vocabulary = parsed.vocabulary || {};
            __hsDeps.AppState.bookmarks = parsed.bookmarks || {};
            __hsDeps.AppState.review = parsed.review || {};
            __hsDeps.AppState.notes = parsed.notes || {};
            __hsDeps.AppState.vocabSRS = parsed.vocabSRS || {};
            __hsDeps.AppState.vocabMastery = parsed.vocabMastery || {};
          } else {
            if (parsed.settings) {
              __hsDeps.AppState.settings = Object.assign({}, __hsDeps.DEFAULT_SETTINGS, __hsDeps.AppState.settings, parsed.settings);
              __hsDeps.AppState.settings.shortcuts = Object.assign({}, __hsDeps.DEFAULT_SHORTCUTS, __hsDeps.AppState.settings.shortcuts, (parsed.settings && parsed.settings.shortcuts) || {});
            }
            __hsDeps.AppState.progress = Object.assign({}, __hsDeps.AppState.progress, parsed.progress || {});
            __hsDeps.AppState.mistakes = Object.assign({}, __hsDeps.AppState.mistakes, parsed.mistakes || {});
            __hsDeps.AppState.vocabulary = Object.assign({}, __hsDeps.AppState.vocabulary, parsed.vocabulary || {});
            __hsDeps.AppState.bookmarks = Object.assign({}, __hsDeps.AppState.bookmarks, parsed.bookmarks || {});
            __hsDeps.AppState.review = Object.assign({}, __hsDeps.AppState.review, parsed.review || {});
            __hsDeps.AppState.notes = Object.assign({}, __hsDeps.AppState.notes, parsed.notes || {});
            __hsDeps.AppState.vocabSRS = Object.assign({}, __hsDeps.AppState.vocabSRS, parsed.vocabSRS || {});
            __hsDeps.AppState.vocabMastery = Object.assign({}, __hsDeps.AppState.vocabMastery, parsed.vocabMastery || {});
            if (Array.isArray(parsed.history)) {
              const histMap = new Map();
              __hsDeps.AppState.history.forEach(function (h) { if (h && h.date) histMap.set(h.date, Object.assign({}, h)); });
              parsed.history.forEach(function (h) {
                if (!h || !h.date) return;
                const cur = histMap.get(h.date);
                if (!cur) {
                  histMap.set(h.date, Object.assign({}, h));
                } else {
                  const idSet = new Set([].concat(cur.practicedIds || [], h.practicedIds || []));
                  cur.practicedIds = Array.from(idSet);
                  cur.sentences = Math.max(cur.sentences || 0, h.sentences || 0, cur.practicedIds.length);
                  cur.totalAccuracy = Math.max(cur.totalAccuracy || 0, h.totalAccuracy || 0);
                  cur.accuracyCount = Math.max(cur.accuracyCount || 0, h.accuracyCount || 0);
                  cur.timeSec = Math.max(cur.timeSec || 0, h.timeSec || 0);
                  histMap.set(h.date, cur);
                }
              });
              __hsDeps.AppState.history = Array.from(histMap.values());
            }
          }

          if(parsed.settings&&parsed.settings.voiceModeVersion!==2&&Object.prototype.hasOwnProperty.call(parsed.settings,'voiceURI')){__hsDeps.AppState.settings.voiceURI='';__hsDeps.AppState.settings.voiceModeVersion=2;}
          if(String(__hsDeps.AppState.settings.voiceURI||'').startsWith('azure:'))__hsDeps.AppState.settings.voiceURI=__hsDeps.AppState.settings.voiceURI.includes('en-GB')?'auto:en-GB':'';
          this.saveSettings();
          this.saveProgress();
          this.saveHistory();
          this.saveMistakes();
          this.saveVocabulary();
          this.saveBookmarks();
          this.saveReview();
          this.saveNotes();
          this.saveVocabSRS();
          this.saveVocabMastery();
        },
        resetAllData() {
          __hsDeps.AppState.progress = {};
          __hsDeps.AppState.history = [];
          __hsDeps.AppState.mistakes = {};
          __hsDeps.AppState.vocabulary = {};
          __hsDeps.AppState.bookmarks = {};
          __hsDeps.AppState.review = {};
          __hsDeps.AppState.notes = {};
          __hsDeps.AppState.vocabSRS = {};
          __hsDeps.AppState.vocabMastery = {};
          try {
            localStorage.removeItem(__hsDeps.STORAGE_KEYS.PROGRESS);
            localStorage.removeItem(__hsDeps.STORAGE_KEYS.HISTORY);
            localStorage.removeItem(__hsDeps.STORAGE_KEYS.MISTAKES);
            localStorage.removeItem(__hsDeps.STORAGE_KEYS.VOCABULARY);
            localStorage.removeItem(__hsDeps.STORAGE_KEYS.BOOKMARKS);
            localStorage.removeItem(__hsDeps.STORAGE_KEYS.REVIEW);
            localStorage.removeItem(__hsDeps.STORAGE_KEYS.NOTES);
            localStorage.removeItem(__hsDeps.STORAGE_KEYS.SESSION);
            localStorage.removeItem(__hsDeps.STORAGE_KEYS.VOCAB_SRS);
            localStorage.removeItem(__hsDeps.STORAGE_KEYS.VOCAB_MASTERY);
            localStorage.removeItem('henglish_lesson_drafts_v1');
          } catch (e) {}
        }
      };
return StorageService;
}
