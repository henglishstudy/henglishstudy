import __createRCModule from "./modules/reading/rcmodule.js";
import "./styles/reading.css";
import __createSVG_ICON_PATHS from "./modules/learning/svg_icon_paths.js";
import __createStorageService from "./core/storage-service.js";
import __createPREVIEW_SAMPLE_DATA from "./modules/learning/preview_sample_data.js";
import __createClassroomTransport from "./modules/education/classroom-transport.js";
import __createClassAccess from "./modules/education/class-access.js";
import __createDataService from "./core/data-service.js";
import __createAudioEngine from "./engines/audio-engine.js";
import __createAnswerEngine from "./engines/answer-engine.js";
import __createGrammarAnalysis from "./engines/grammar-analysis.js";
import __createDictationEngine from "./engines/dictation-engine.js";
import __createDictationGroupReview from "./engines/dictation-group-review.js";
import __createHintEngine from "./engines/hint-engine.js";
import __createVocabularyEngine from "./engines/vocabulary-engine.js";
import __createReviewEngine from "./engines/review-engine.js";
import __createStatisticsEngine from "./engines/statistics-engine.js";
import __createTimerManager from "./engines/timer-manager.js";
import __createRouter from "./core/router.js";
import __createUIEngine from "./modules/ui/uiengine.js";
import __createFlashcardEngine from "./engines/flashcard-engine.js";
import __createHabitBuilder from "./modules/learning/habit-builder.js";
import __createQuestionEngine from "./modules/learning/question-engine.js";
import __createExerciseUI from "./engines/exercise-ui.js";
import __createStudyPlanner from "./modules/ui/study-planner.js";
import __createCourseArt from "./modules/ui/course-art.js";
import __createStudyUI from "./modules/ui/study-ui.js";
import __createReviewPlayback from "./engines/review-playback.js";
import __createHen2 from "./modules/ui/hen2.js";
import __createHen3 from "./modules/ui/hen3.js";
import __createHen4 from "./modules/ui/hen4.js";
import __createHen5 from "./modules/ui/hen5.js";
import __createHen33 from "./modules/ui/hen33.js";
import __createHen36 from "./modules/ui/hen36.js";
import __createHen37 from "./modules/ui/hen37.js";
import __createHen38 from "./modules/ui/hen38.js";
import __createHen39 from "./modules/ui/hen39.js";
import __createPaperDictation from "./modules/ui/paper-dictation.js";
import __createHenglishPaper from "./modules/ui/henglish-paper.js";
import __createHenglishMotion from "./modules/ui/henglish-motion.js";
import __createHS68Shadow from "./modules/listening/hs68-shadow.js";
import __createHS7 from "./modules/ui/hs7.js";
import __createHS9 from "./modules/education/hs9.js";
import __createHS9Cloud from "./modules/education/hs9-cloud.js";
import __createLCModule from "./modules/listening/lcmodule.js";
import __createToeicListeningNav from "./modules/listening/toeic-listening-nav.js";
import __createOriginalAudioEngine from "./modules/listening/original-audio-engine.js";
import __createLCLearning from "./modules/listening/lclearning.js";
import __createLCNative from "./modules/listening/lcnative.js";

    (function () {
      'use strict';

      
      const HS8Logo=document.querySelector('link[rel=icon]').getAttribute('href');
      document.querySelectorAll('img[data-hs8-logo]').forEach(img=>{img.src=HS8Logo;});
/* =========================================
         01. APPLICATION CONFIGURATION
      ========================================= */
      const APP_CONFIG = {
        APP_NAME: 'HENGLISH STUDY',
        DEFAULT_AUTO_NEXT_DELAY: 2000,
        SPACED_INTERVALS_MS: {
          wrong: 10 * 60 * 1000,
          streak1: 1 * 24 * 60 * 60 * 1000,
          streak2: 3 * 24 * 60 * 60 * 1000,
          streak3: 7 * 24 * 60 * 60 * 1000,
          streak4: 14 * 24 * 60 * 60 * 1000,
          mastered: 30 * 24 * 60 * 60 * 1000
        }
      };

      const STORAGE_KEYS = {
        SETTINGS: 'dictation_settings_v1',
        PROGRESS: 'dictation_progress_v1',
        HISTORY: 'dictation_history_v1',
        MISTAKES: 'dictation_mistakes_v1',
        VOCABULARY: 'dictation_vocab_v1',
        BOOKMARKS: 'dictation_bookmarks_v1',
        REVIEW: 'dictation_review_v1',
        SESSION: 'dictation_session_v1',
        NOTES: 'dictation_notes_v1',
        SHEET_CACHE: 'dictation_sheet_cache_v1',
        SYNC_META: 'dictation_sync_meta_v1',
        VOCAB_SRS: 'henglish_vocab_srs_v1',
        VOCAB_MASTERY: 'henglish_vocab_mastery_v1'
      };

      const DEFAULT_SHORTCUTS = {
        playAudio: 'Control',
        checkAnswer: 'Enter',
        revealAnswer: 'Alt',
        retrySentence: 'Escape',
        nextSentence: 'Shift+ArrowRight',
        prevSentence: 'Shift+ArrowLeft',
        hint: 'Alt+h',
        slowAudio: 'Alt+s',
        toggleAutoNext: 'Alt+n',
        toggleTranslation: 'Alt+m',
        toggleBookmark: 'Alt+b',
        togglePause: 'Alt+p',
        toggleFocus: 'Alt+f'
      };

      const DEFAULT_SETTINGS = {
        difficulty: 'advanced',
        autoNext: false,
        autoNextDelay: 2000,
        autoPlay: true,
        autoPlayCount: 1, // 1, 2, 3, or 0 for continuous loop
        unlimitedReplay: true,
        showTranslation: false,
        groupReviewShowEn:true, groupReviewShowVi:false, groupReviewGap:850, groupReviewRate:1,
        highlightVocabulary: true,
        showGrammarAnalysis: true,
        revealAfterWrong: false,
        ignoreCase: true,
        strictMode: false,
        liveFeedback: false,
        allowPaste: true,
        autoSave: true,
        showShortcuts: true,
        dailyGoal: 20,
        theme: 'light',
        colorTheme: 'sage',
        sidebarCollapsed: false,
        voiceURI: '', // empty = auto US; auto:en-GB/AU = preferred accent
        voiceModeVersion: 2,
        rate: 1.0,
        pitch: 1.0,
        repeatDelayMs: 650,
        shortcuts: Object.assign({}, DEFAULT_SHORTCUTS)
      };

      /* =========================================
         02. GLOBAL APPLICATION STATE
      ========================================= */
      const AppState = {
        data: {
          courses: [],
          totalCourses: 0,
          totalLessons: 0,
          totalSentences: 0,
          source: 'loading', // 'gas' | 'github' | 'cache' | 'preview' | 'error'
          error: null,
          lastSyncAt: null
        },
        sentenceIndexMap: new Map(), // sentenceId -> { sentence, lesson, course, index }
        currentView: 'home', // home, courses, course-detail, custom-practice, dictation, results, review, vocabulary, flashcards, statistics, settings
        currentCourse: null,
        currentLesson: null,
        courseFilter: 'all',
        courseSort: 'sheet',
        courseSearch: '',
        lessonSearch: '',
        vocabTab: 'my', // 'my' | 'all'
        vocabFilter: 'all',
        vocabCourseFilter: 'all',
        vocabSearch: '',
        flashcardIndex: 0,
        flashcardFlipped: false,
        vocabSRS: {},
        vocabMastery: {},
        srsNotified: false,
        flashcardState: {
          mode: 'flashcard', // 'flashcard' | 'recall'
          screen: 'catalog', // 'catalog' | 'overview' | 'preview' | 'flip' | 'match' | 'quiz' | 'summary' | 'recall-session'
          search: '',
          openCourses: {},
          deckKey: '',
          deckTitle: '',
          deckSubtitle: '',
          items: [],
          index: 0,
          flipped: false,
          knownIds: {},
          weakIds: {},
          completedSteps: {},
          match: null,
          quiz: null,
          recall: null
        },
        customPracticeConfig: {
          courseId: 'all',
          source: 'unlearned', // 'unlearned' | 'mistakes' | 'due' | 'bookmarks' | 'all'
          count: 15,
          shuffle: true
        },
        focusMode: false,
        session: {
          mode: 'lesson',
          title: '',
          subtitle: '',
          courseId: null,
          lessonId: null,
          sentenceIndex: 0,
          sentences: [],
          answers: {},          // sentenceId -> current mode raw string
          rawAnswersByMode: {}, // sentenceId -> { [diff]: rawString }
          checked: {},          // sentenceId -> { result, accuracy, firstAccuracy, revealed, everRevealed, hintsUsed, replayCount, typed, reviewedInSession }
          mistakeSlotIndices: {}, // fixed editable indices within the session
          answerModes: {}, // sentenceId -> last displayed draft mode
          slotReveals: {},      // sentenceId -> { wordIdx -> revealLevel (0..4) }
          undoStack: {},        // sentenceId -> string[]
          redoStack: {},        // sentenceId -> string[]
          startedAt: null,
          elapsedTime: 0,
          lastRecordedTime: 0,
          isPaused: false,
          isCompleted: false
        },
        audio: {
          voices: [],
          voiceURI: '',
          rate: 1.0,
          isPlaying: false,
          status: 'ready', // 'ready' | 'playing' | 'paused'
          lastRateUsed: 1.0,
          playToken: 0,
          loopTimer: null,
          remainingRepeats: 0
        },
        settings: Object.assign({}, DEFAULT_SETTINGS),
        progress: {},   // sentenceId -> record
        history: [],    // [{ date: 'YYYY-MM-DD', sentences: n, practicedIds: string[], totalAccuracy: n, accuracyCount: n, timeSec: n }]
        mistakes: {},   // sentenceId -> { count, wrongWords: { word: count }, lastAt }
        vocabulary: {}, // key -> { id, phrase, sentenceId, english, vietnamese, courseId, courseName, lessonName, mastered, savedAt }
        bookmarks: {},  // sentenceId -> savedAt
        review: {},     // sentenceId -> { streak, nextReviewAt, lastReviewedAt }
        notes: {},      // sentenceId -> string
        ui: {
          searchQuery: '',
          activeSlotIndex: 0,
          autoNextTimer: null,
          noteOpenFor: null,
          importMode: 'merge', // 'merge' | 'overwrite'
          isComposing: false,
          activeInputEl: null,
          pendingReviewConfirm: false,
          groupReview: null,
          lastGroupReviewKey: '',
          groupReviewShowVi: true
        }
      };

      /* =========================================
         UTILITY HELPERS
      ========================================= */
      function escapeHtml(str) {
        return String(str == null ? '' : str)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
      }

      function todayISO() {
        const d = new Date();
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return y + '-' + m + '-' + day;
      }

      function formatDuration(sec) {
        const s = Math.max(0, Math.floor(sec || 0));
        const m = Math.floor(s / 60);
        const r = s % 60;
        return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
      }

      function formatHoursMinutes(sec) {
        const s = Math.max(0, Math.floor(sec || 0));
        const h = Math.floor(s / 3600);
        const m = Math.floor((s % 3600) / 60);
        if (h === 0) return m + 'm';
        return h + 'h ' + m + 'm';
      }

      function extractEnglishVocab(phrase) {
        const raw = String(phrase || '').trim();
        if (!raw) return '';
        const colonIdx = raw.indexOf(':');
        return (colonIdx !== -1 ? raw.slice(0, colonIdx) : raw).trim();
      }

      function splitVocabGloss(phrase) {
        const raw = String(phrase || '').trim();
        if (!raw) return { en: '', vi: '' };
        const colonIdx = raw.indexOf(':');
        if (colonIdx === -1) return { en: raw, vi: '' };
        return {
          en: raw.slice(0, colonIdx).trim(),
          vi: raw.slice(colonIdx + 1).trim()
        };
      }

      function hashString(str) {
        let h = 2166136261;
        const s = String(str || '');
        for (let i = 0; i < s.length; i++) {
          h ^= s.charCodeAt(i);
          h = Math.imul(h, 16777619);
        }
        return h >>> 0;
      }

      function extractCourseLevel(name) {
        const m = String(name || '').match(/\b(A1|A2|B1|B2|C1|C2)\b/i);
        return m ? m[1].toUpperCase() : '';
      }

      let _measureCtx = null;
      function measureWordWidth(text, targetWord) {
        if (!_measureCtx) {
          try {
            const c = document.createElement('canvas');
            _measureCtx = c.getContext('2d');
          } catch (e) {
            _measureCtx = null;
          }
        }
        const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
        const fontSize = Math.min(36, Math.max(22, vw * .025)) * (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dp-scale')) || 1);
        const sample = (String(text || '').length >= String(targetWord || '').length ? text : targetWord) || '';
        const refText = sample.length < 2 ? 'mm' : sample;
        if (_measureCtx) {
          _measureCtx.font = '650 ' + fontSize + 'px ' + (getComputedStyle(document.documentElement).getPropertyValue('--font-sans').trim() || 'Plus Jakarta Sans, system-ui, sans-serif');
          const px = Math.ceil(_measureCtx.measureText(refText).width) + 14;
          return Math.min(Math.max(90,vw-48), Math.max(22, px));
        }
        return Math.min(260, Math.max(22, refText.length * 14));
      }

      function normalizeImageUrl(rawUrl) {
        const u = String(rawUrl || '').trim();
        if (!u) return '';
        if (u.indexOf('data:image/') === 0) return u;
        const driveFileMatch = u.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
        if (driveFileMatch && driveFileMatch[1]) {
          return 'https://drive.google.com/thumbnail?id=' + driveFileMatch[1] + '&sz=w1000';
        }
        const driveIdMatch = u.match(/drive\.google\.com\/(?:open|uc|thumbnail)\?[^#]*[?&]id=([a-zA-Z0-9_-]+)/);
        if (driveIdMatch && driveIdMatch[1]) {
          return 'https://drive.google.com/thumbnail?id=' + driveIdMatch[1] + '&sz=w1000';
        }
        if (/^https?:\/\//i.test(u)) return u;
        return '';
      }

      const SVG_ICON_PATHS=__createSVG_ICON_PATHS({});

      Object.assign(SVG_ICON_PATHS,{
        'chevron-right':'<path d="m9 18 6-6-6-6"/>',
        'arrow-down':'<path d="M12 5v14m-7-7 7 7 7-7"/>',
        'circle':'<circle cx="12" cy="12" r="9"/>',
        'zap':'<path d="m13 2-9 12h7l-1 8 10-12h-8l1-8z"/>',
        'palette':'<path d="M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1-3.7 1.5 1.5 0 0 1 .7-2.8H17a4 4 0 0 0 4-4c0-4.1-4.1-7.5-9-7.5z"/><circle cx="7" cy="11" r=".6"/><circle cx="10" cy="7" r=".6"/><circle cx="15" cy="7" r=".6"/>',
        'user':'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2"/>'
      });
      function renderSvgIcon(name, opts) {
        const o = opts || {};
        const w = o.width || 19;
        const h = o.height || 19;
        const cls = 'svg-icon' + (o.className ? ' ' + o.className : '');
        const style = o.style ? ' style="' + escapeHtml(o.style) + '"' : '';
        const paths = SVG_ICON_PATHS[name] || SVG_ICON_PATHS['headphones'];
        return '<svg class="' + escapeHtml(cls) + '" width="' + w + '" height="' + h + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + style + '>' + paths + '</svg>';
      }

      const iconRenderMemo=new WeakMap(),iconRenderStats={iconsSkipped:0,iconsWritten:0};
      function refreshIcons() {
        document.querySelectorAll('[data-icon]').forEach(function (el) {
          const name=el.getAttribute('data-icon');if(!name)return;
          const prev=iconRenderMemo.get(el);
          if(prev&&prev.name===name&&el.firstElementChild===prev.node&&el.childElementCount===1){iconRenderStats.iconsSkipped++;return;}
          el.innerHTML=renderSvgIcon(name);iconRenderMemo.set(el,{name,node:el.firstElementChild});iconRenderStats.iconsWritten++;
        });
      }

      function showToast(title, message, type) {
        const stack = document.getElementById('toast-stack');
        if (!stack) return;
        const el = document.createElement('div');
        el.className = 'toast';
        const iconName = type === 'error' ? 'alert-circle' : type === 'warning' ? 'alert-triangle' : 'check-circle-2';
        const iconColor = type === 'error' ? 'var(--bad)' : type === 'warning' ? 'var(--warning)' : 'var(--p)';
        el.innerHTML =
          '<span style="color:' + iconColor + ';flex-shrink:0;margin-top:2px;display:inline-flex">' + renderSvgIcon(iconName, { width: 18, height: 18 }) + '</span>' +
          '<div style="flex:1;min-width:0">' +
            '<div style="font-weight:600;font-size:13px">' + escapeHtml(title) + '</div>' +
            (message ? '<div style="font-size:12px;color:var(--muted);margin-top:2px">' + escapeHtml(message) + '</div>' : '') +
          '</div>';
        stack.appendChild(el);
        setTimeout(function () {
          if (el.parentNode) el.parentNode.removeChild(el);
        }, 3200);
      }

      function showConfirm(title, message, onConfirm, confirmLabel) {
        const modal = document.getElementById('confirm-modal');
        document.getElementById('confirm-title').textContent = title;
        document.getElementById('confirm-message').textContent = message;
        const okBtn = document.getElementById('confirm-ok');
        okBtn.textContent = confirmLabel || 'Xác nhận';
        modal.classList.remove('hidden');

        function cleanup() {
          modal.classList.add('hidden');
          okBtn.onclick = null;
        }
        okBtn.onclick = function () {
          cleanup();
          if (typeof onConfirm === 'function') onConfirm();
        };
        document.getElementById('confirm-cancel').onclick = cleanup;
        document.getElementById('confirm-close').onclick = cleanup;
      }

      function findSentenceMeta(sentenceId) {
        if (!sentenceId) return null;
        if (AppState.sentenceIndexMap && AppState.sentenceIndexMap.has(sentenceId)) {
          return AppState.sentenceIndexMap.get(sentenceId);
        }
        return null;
      }

      /* =========================================
         03. STORAGE SERVICE
      ========================================= */
      let _sessionSaveTimer = null;
      let _storageWarned = false;

      const StorageService=__createStorageService({get _storageWarned(){return _storageWarned},set _storageWarned(__v){_storageWarned=__v},get showToast(){return showToast},get STORAGE_KEYS(){return STORAGE_KEYS},get AppState(){return AppState},get DEFAULT_SETTINGS(){return DEFAULT_SETTINGS},get DEFAULT_SHORTCUTS(){return DEFAULT_SHORTCUTS},get _sessionSaveTimer(){return _sessionSaveTimer},set _sessionSaveTimer(__v){_sessionSaveTimer=__v},get APP_CONFIG(){return APP_CONFIG},get Hen2(){return Hen2},get HS7(){return HS7}});

      /* =========================================
         04. DATA SERVICE
      ========================================= */
      const PREVIEW_SAMPLE_DATA=__createPREVIEW_SAMPLE_DATA({});

      /* HENGLISH STUDY - data access and gated classroom sessions. */
      const LearnerMessages = {
        learningUnavailable: 'Chưa thể tải nội dung học tập. Vui lòng thử lại sau ít phút.',
        classesUnavailable: 'Tính năng tham gia lớp học hiện chưa khả dụng. Vui lòng liên hệ giáo viên.',
        classConnection: 'Chưa thể xác minh mã lớp. Vui lòng thử lại sau ít phút.',
        classFailure(result) {
          const message=String(result&&result.message||'').trim();
          if(message.startsWith('Đã có quá nhiều lần thử.')) return 'Bạn đã thử quá nhiều lần. Vui lòng đợi vài phút rồi thử lại.';
          if(message.startsWith('Tính năng lớp học chưa được giáo viên')) return this.classesUnavailable;
          if(message.startsWith('Mã lớp không hợp lệ')||message.startsWith('Mã lớp không đúng')) return 'Mã lớp không đúng hoặc đã hết hiệu lực. Kiểm tra lại mã hoặc liên hệ giáo viên.';
          return this.classConnection;
        },
        exerciseNotice(notice,tests) {
          return notice ? (tests.length ? 'Một số bài tập chưa khả dụng. Bạn vẫn có thể luyện các đề bên dưới.' : 'Thư viện đề đang được cập nhật. Vui lòng quay lại sau.') : '';
        }
      };
      // Shared classroom transport: GAS-native or a deployed HTTPS proxy.
      const ClassroomTransport=__createClassroomTransport({});

      const ClassAccess=__createClassAccess({get ClassroomTransport(){return ClassroomTransport},get StorageService(){return StorageService},get StudyUI(){return StudyUI},get LearnerMessages(){return LearnerMessages},get DataService(){return DataService},get AppState(){return AppState},get showToast(){return showToast},get UIEngine(){return UIEngine}});
      // Public snapshot only. Class payloads and grants are never persisted here.
      const PublicSnapshot = {
        db(){return new Promise((resolve,reject)=>{
          if(!window.indexedDB)return reject(Error('no IndexedDB'));
          const r=indexedDB.open('henglish_public_v3',1);
          r.onupgradeneeded=()=>r.result.createObjectStore('snapshots');
          r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('blocked'));
        });},
        async get(){let db;try{db=await this.db();return await new Promise((resolve,reject)=>{const r=db.transaction('snapshots').objectStore('snapshots').get('public');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}catch(_){return null;}finally{if(db)db.close();}},
        async put(data){let db;try{db=await this.db();await new Promise((resolve,reject)=>{const t=db.transaction('snapshots','readwrite');t.objectStore('snapshots').put(data,'public');t.oncomplete=resolve;t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error);});try{localStorage.removeItem('henglish_public_cache_v2');}catch(_){} }catch(_){}finally{if(db)db.close();}},
        sanitize(payload){
          if(!payload||!Array.isArray(payload.courses))return null;
          const blocked=new Set([...(payload.privateCourseIds||[]),...ClassAccess.knownPrivate()]);
          return {courses:payload.courses.filter(c=>c&&typeof c==='object'&&!c.isPrivate&&!blocked.has(c.id)),tests:(Array.isArray(payload.tests)?payload.tests:[]).filter(t=>t&&typeof t==='object'&&!t.isPrivate),privateCourseIds:[...blocked],exerciseNotice:typeof payload.exerciseNotice==='string'?payload.exerciseNotice:'',classes:[],classesConfigured:false};
        },
        async fetch(){const c=new AbortController(),timer=setTimeout(()=>c.abort(),15000);try{const r=await fetch('./data.json',{cache:'no-cache',signal:c.signal});if(!r.ok)throw Error('snapshot');const data=this.sanitize(await r.json());if(!data)throw Error('snapshot');return data;}finally{clearTimeout(timer);}}
      };
      const DataService=__createDataService({get AppState(){return AppState},get ClassAccess(){return ClassAccess},get UIEngine(){return UIEngine},get PublicSnapshot(){return PublicSnapshot},get StorageService(){return StorageService},get showToast(){return showToast},get LearnerMessages(){return LearnerMessages},get DictationGroupReview(){return DictationGroupReview},get AudioEngine(){return AudioEngine},get TimerManager(){return TimerManager},get ExerciseUI(){return ExerciseUI}});


      /* =========================================
         05. AUDIO ENGINE
      ========================================= */
      const AudioEngine=__createAudioEngine({get AppState(){return AppState},get UIEngine(){return UIEngine},get escapeHtml(){return escapeHtml},get showToast(){return showToast},get FlashcardEngine(){return FlashcardEngine},get extractEnglishVocab(){return extractEnglishVocab},get DictationEngine(){return DictationEngine},get StorageService(){return StorageService}});

      /* =========================================
         06. ANSWER COMPARISON ENGINE
      ========================================= */
      const AnswerEngine=__createAnswerEngine({get AppState(){return AppState}});

      /* =========================================
         07. DICTATION ENGINE
      ========================================= */
function decodeGrammarText(s) {
  return String(s || '')
    .normalize('NFKC')
    .replace(/&#0*39;|&#x0*27;|&apos;|&rsquo;|&lsquo;|&#8217;|&#8216;/gi, "'")
    .replace(/&quot;|&#0*34;/gi, '"')
    .replace(/&amp;/gi, '&')
    .replace(/\\'/g, "'")
    .replace(/[’‘ʼ‛′＇`\u02B9\u02C8\u2035\uFF07]/g, "'");
}
function parseGrammarSegments(raw, english, fallback) {
  const source = decodeGrammarText(english);
  const aliases = {
    S:'S', SUBJECT:'S', SUBJ:'S', 'CHỦ NGỮ':'S',
    V:'V', VERB:'V', 'ĐỘNG TỪ':'V',
    O:'O', OBJECT:'O', 'TÂN NGỮ':'O',
    AUX:'AUX', AUXILIARY:'AUX', 'TRỢ ĐỘNG TỪ':'AUX',
    C:'C', COMPLEMENT:'C', 'BỔ NGỮ':'C',
    A:'A', ADV:'A', ADVERBIAL:'A', 'TRẠNG NGỮ':'A',
    M:'M', MODIFIER:'M',
    NEG:'NEG', NEGATION:'NEG',
    CONJ:'CONJ', CONJUNCTION:'CONJ',
    OI:'OI', IO:'OI', OD:'OD', DO:'OD',
    PREP:'A', OTHER:'OTHER'
  };
  const role = x => aliases[decodeGrammarText(x).trim().toUpperCase()] || '';
  let parts = [], invalid = 0;
  const mapPart = x => ({
    role: role(x?.role ?? x?.type ?? x?.label),
    text: decodeGrammarText(x?.text ?? x?.phrase ?? x?.value ?? '').trim()
  });
  if (Array.isArray(raw)) {
    parts = raw.map(mapPart);
  } else if (decodeGrammarText(raw).trim()) {
    const value = decodeGrammarText(raw).trim();
    if (value.startsWith('[') || value.startsWith('{')) {
      try {
        const d = JSON.parse(value);
        parts = (Array.isArray(d) ? d : Array.isArray(d.segments) ? d.segments : Object.entries(d).map(([r, text]) => ({ role: r, text }))).map(mapPart);
      } catch (e) {
        invalid++;
      }
    } else {
      parts = value.split(/[|;\r\n]+/).filter(x => x.trim()).map(item => {
        const cleaned = item.trim();
        let m = cleaned.match(/^(.+?)\s*(?:::|:|：|=)\s*(.+)$/);
        if (m) {
          if (role(m[1])) return { role: role(m[1]), text: m[2].trim() };
          if (role(m[2])) return { role: role(m[2]), text: m[1].trim() };
        }
        m = cleaned.match(/^(.+?)\s*\(([^()]+)\)\s*$/);
        if (m && role(m[2])) return { role: role(m[2]), text: m[1].trim() };
        return { role: '', text: '' };
      });
    }
  } else if (Array.isArray(fallback)) {
    parts = fallback.map(mapPart);
  }

  // Character-level normalized stream keeps exact offsets even when a teacher splits inside a contraction (e.g. "He" | "'s sitting", "A woman" | "'s holding", "are" | "n't").
  const isKeepChar = ch => /[\p{L}\p{N}\p{M}'-]/u.test(ch);
  const buildStream = (str, keepApos) => {
    let norm = '';
    const startMap = [], endMap = [];
    for (let i = 0; i < str.length;) {
      const cp = str.codePointAt(i);
      const ch = String.fromCodePoint(cp);
      const next = i + ch.length;
      if (isKeepChar(ch) && (keepApos || ch !== "'")) {
        const lc = ch.toLowerCase();
        for (let k = 0; k < lc.length; k++) {
          norm += lc[k];
          startMap.push(i);
          endMap.push(next);
        }
      }
      i = next;
    }
    return { norm, startMap, endMap };
  };

  const expandContractions = str => String(str || '')
    .replace(/\b(is|are|am|will|have|has|had|would)\b/gi, m => {
      const map = { is:"'s", are:"'re", am:"'m", will:"'ll", have:"'ve", has:"'s", had:"'d", would:"'d" };
      return map[m.toLowerCase()] || m;
    })
    .replace(/\bnot\b/gi, "n't");

  const exactStream = buildStream(source, true);
  const looseStream = buildStream(source, false);
  // Map loose-stream index -> exact-stream index so all matches align strictly on exact char offsets
  const looseToExact = [];
  for (let ei = 0; ei < exactStream.norm.length; ei++) {
    if (exactStream.norm[ei] !== "'") looseToExact.push(ei);
  }

  const findInStream = (text, cursorExact) => {
    const rawNeedle = buildStream(text, true).norm;
    if (!rawNeedle) return null;

    // 1. Exact stream match (preserves apostrophes including leading "'s", trailing "'", "n't")
    let pos = exactStream.norm.indexOf(rawNeedle, cursorExact);
    if (pos !== -1) {
      let eStart = pos;
      let eEnd = pos + rawNeedle.length;
      if (eStart === cursorExact + 1 && exactStream.norm[cursorExact] === "'" && !rawNeedle.startsWith("'")) {
        eStart = cursorExact;
      }
      return { eStart, eEnd };
    }

    // 2. Try trimmed leading/trailing apostrophe (e.g. "s sitting" matching "'s sitting", or "students" matching "students'")
    const trimmed = rawNeedle.replace(/^'+|'+$/g, '');
    if (trimmed && trimmed !== rawNeedle) {
      pos = exactStream.norm.indexOf(trimmed, cursorExact);
      if (pos !== -1) {
        let eStart = pos;
        let eEnd = pos + trimmed.length;
        // Include adjacent apostrophe belonging to contraction/possessive if not already claimed
        if (eStart > cursorExact && exactStream.norm[eStart - 1] === "'") eStart--;
        if (eEnd < exactStream.norm.length && exactStream.norm[eEnd] === "'" && rawNeedle.endsWith("'")) eEnd++;
        return { eStart, eEnd };
      }
    }

    // 3. Try contraction equivalence (e.g. "is sitting" matching "'s sitting", "not" matching "n't")
    const contracted = buildStream(expandContractions(text), true).norm;
    if (contracted && contracted !== rawNeedle) {
      pos = exactStream.norm.indexOf(contracted, cursorExact);
      if (pos !== -1) return { eStart: pos, eEnd: pos + contracted.length };
    }

    // 4. Apostrophe-insensitive fallback mapped back onto exactStream
    const looseNeedle = buildStream(text, false).norm;
    if (looseNeedle) {
      let lCursor = 0;
      while (lCursor < looseToExact.length && looseToExact[lCursor] < cursorExact) lCursor++;
      const lPos = looseStream.norm.indexOf(looseNeedle, lCursor);
      if (lPos !== -1) {
        let eStart = looseToExact[lPos];
        const eEnd = looseToExact[lPos + looseNeedle.length - 1] + 1;
        if (eStart > cursorExact && exactStream.norm[eStart - 1] === "'") eStart--;
        return { eStart, eEnd };
      }
    }
    return null;
  };

  if (!exactStream.norm.length) {
    return { segments: [], invalid: invalid || ((parts.length || decodeGrammarText(raw).trim()) ? 1 : 0), partial: false };
  }

  const rawOut = [];
  let cursorExact = 0, found = 0;
  for (const p of parts) {
    if (!p.role || !p.text) { invalid++; continue; }
    const hit = findInStream(p.text, cursorExact);
    if (!hit) { invalid++; continue; }
    if (hit.eStart > cursorExact) {
      rawOut.push({ role: 'UNMARKED', eStart: cursorExact, eEnd: hit.eStart });
    }
    rawOut.push({ role: p.role, eStart: hit.eStart, eEnd: hit.eEnd });
    found++;
    cursorExact = hit.eEnd;
  }
  if (cursorExact < exactStream.norm.length) {
    rawOut.push({ role: 'UNMARKED', eStart: cursorExact, eEnd: exactStream.norm.length });
  }
  if (!found) {
    return { segments: [], invalid: invalid || ((parts.length || decodeGrammarText(raw).trim()) ? 1 : 0), partial: false };
  }

  const segments = rawOut.map((p, idx) => {
    const startChar = idx === 0 ? 0 : exactStream.startMap[p.eStart];
    const nextStartChar = idx < rawOut.length - 1
      ? exactStream.startMap[rawOut[idx + 1].eStart]
      : source.length;
    const rawEndChar = exactStream.endMap[p.eEnd - 1];
    // Keep trailing punctuation with the preceding segment unless the next segment starts directly inside the same token (e.g., He | 's)
    const glued = rawEndChar === nextStartChar;
    const sliceEnd = glued ? rawEndChar : nextStartChar;
    const text = source.slice(startChar, sliceEnd).trim();
    return { role: p.role, text, startChar, endChar: sliceEnd };
  }).filter(p => p.text);

  return { segments, invalid, partial: segments.some(p => p.role === 'UNMARKED') };
}

      const GrammarAnalysis=__createGrammarAnalysis({get parseGrammarSegments(){return parseGrammarSegments},get AppState(){return AppState},get decodeGrammarText(){return decodeGrammarText},get AnswerEngine(){return AnswerEngine},get escapeHtml(){return escapeHtml}});

      const DictationEngine=__createDictationEngine({get AudioEngine(){return AudioEngine},get AppState(){return AppState},get DictationGroupReview(){return DictationGroupReview},get showToast(){return showToast},get TimerManager(){return TimerManager},get UIEngine(){return UIEngine},get StorageService(){return StorageService},get AnswerEngine(){return AnswerEngine},get VocabularyEngine(){return VocabularyEngine},get GrammarAnalysis(){return GrammarAnalysis},get StatisticsEngine(){return StatisticsEngine},get ReviewEngine(){return ReviewEngine},get showConfirm(){return showConfirm}});

      /* =========================================
         07B. TOEIC PART 1 / PART 2 GROUP REVIEW (4 SENTENCES)
      ========================================= */
      const DictationGroupReview=__createDictationGroupReview({get normalizeImageUrl(){return normalizeImageUrl},get AppState(){return AppState},get AudioEngine(){return AudioEngine},get StorageService(){return StorageService},get UIEngine(){return UIEngine},get DictationEngine(){return DictationEngine},get renderSvgIcon(){return renderSvgIcon},get ReviewPlayback(){return ReviewPlayback},get showToast(){return showToast},get followPlaybackRow(){return followPlaybackRow},get escapeHtml(){return escapeHtml}});

      /* =========================================
         08. HINT ENGINE
      ========================================= */
      const HintEngine=__createHintEngine({get AppState(){return AppState},get DictationEngine(){return DictationEngine},get showToast(){return showToast},get AnswerEngine(){return AnswerEngine},get AudioEngine(){return AudioEngine},get StorageService(){return StorageService},get UIEngine(){return UIEngine}});

      /* =========================================
         09. VOCABULARY ENGINE
      ========================================= */
      const VocabularyEngine=__createVocabularyEngine({get AnswerEngine(){return AnswerEngine},get extractEnglishVocab(){return extractEnglishVocab},get escapeHtml(){return escapeHtml},get AppState(){return AppState},get splitVocabGloss(){return splitVocabGloss},get StorageService(){return StorageService},get showToast(){return showToast},get findSentenceMeta(){return findSentenceMeta},get UIEngine(){return UIEngine},get DictationEngine(){return DictationEngine},get todayISO(){return todayISO}});

      /* =========================================
         10. REVIEW ENGINE
      ========================================= */
      const ReviewEngine=__createReviewEngine({get AppState(){return AppState},get APP_CONFIG(){return APP_CONFIG},get StorageService(){return StorageService},get showToast(){return showToast},get UIEngine(){return UIEngine},get findSentenceMeta(){return findSentenceMeta},get DictationEngine(){return DictationEngine}});

      /* =========================================
         11. STATISTICS ENGINE
      ========================================= */
      const StatisticsEngine=__createStatisticsEngine({get todayISO(){return todayISO},get AppState(){return AppState},get StorageService(){return StorageService},get HabitBuilder(){return HabitBuilder}});

      /* =========================================
         12. TIMER MANAGER
      ========================================= */
      const TimerManager=__createTimerManager({get AppState(){return AppState},get formatDuration(){return formatDuration},get StorageService(){return StorageService},get AudioEngine(){return AudioEngine},get UIEngine(){return UIEngine},get showToast(){return showToast}});

      /* =========================================
         13. ROUTER & SETTINGS MANAGER
      ========================================= */
      /* Browser-independent immersive layouts with optional native fullscreen.
         The app-level layout also works if the GAS iframe declines fullscreen. */
      const ImmersiveUI = {
        owner:'', generation:0, focusExpanded:false,
        async request(owner){
          const doc=document.documentElement;
          if(document.fullscreenElement)return;
          if(!doc||typeof doc.requestFullscreen!=='function')return;
          const gen=++this.generation;
          try{
            await doc.requestFullscreen();
            if(gen!==this.generation || (owner==='exam'&&AppState.currentView!=='exercise-run') || (owner==='focus'&&AppState.currentView!=='focus')){
              if(document.fullscreenElement===doc&&document.exitFullscreen)await document.exitFullscreen();return;
            }
            this.owner=owner;
          }catch(e){/* Full-viewport CSS remains active. */}
          this.updateButtons();
        },
        leave(owner){
          ++this.generation;
          if(this.owner===owner){this.owner='';if(document.fullscreenElement&&document.exitFullscreen)Promise.resolve(document.exitFullscreen()).catch(()=>{});}
          this.updateButtons();
        },
        sync(view){
          document.body.classList.toggle('exam-immersive',view==='exercise-run');
          document.body.classList.toggle('focus-immersive',view==='focus'&&this.focusExpanded);
          if(view!=='exercise-run'){
            document.body.classList.remove('exam-no-select','exam-mode-strict');
            if(this.owner==='exam')this.leave('exam');
            const lock=document.getElementById('ex-fullscreen-lock');if(lock)lock.hidden=true;
          }
          if(view!=='focus'){this.focusExpanded=false;if(this.owner==='focus')this.leave('focus');}
        },
        expandFocus(){
          this.focusExpanded=true;
          if(AppState.currentView!=='focus')Router.navigate('focus');else UIEngine.render();
          this.request('focus');
        },
        collapseFocus(){this.focusExpanded=false;this.leave('focus');UIEngine.render();},
        updateButtons(){
          const btn=document.getElementById('exam-fullscreen-btn');if(btn){btn.textContent=document.fullscreenElement?'Thu nhỏ':'Toàn màn hình';btn.setAttribute('aria-label',document.fullscreenElement?'Thoát toàn màn hình':'Toàn màn hình');}
        },
        bind(){
          document.addEventListener('fullscreenchange',()=>{
            if(!document.fullscreenElement)this.owner='';
            this.updateButtons();
            if(typeof ExerciseUI!=='undefined'&&ExerciseUI.onFullscreenChange)ExerciseUI.onFullscreenChange();
          });
          document.addEventListener('click',e=>{
            const t=e.target.closest('[data-immersive]');if(!t)return;
            const a=t.getAttribute('data-immersive');
            if(a==='exam'){
              const strict=typeof ExerciseUI!=='undefined'&&ExerciseUI.isStrictExam();
              if(strict){this.request('exam');return;}
              if(this.owner==='exam'&&document.fullscreenElement)this.leave('exam');else this.request('exam');
            }
            if(a==='focus-open')this.expandFocus();
            if(a==='focus-close')this.collapseFocus();
          });
        }
      };
      /* UI deterrent only; no claim of browser/source-code protection. */
      const ContentGuard={
        active:false,prior:null,
        show(){
          const overlay=document.getElementById('content-protection-overlay'),app=document.getElementById('app');
          if(!overlay)return;if(!this.active)this.prior=document.activeElement;this.active=true;overlay.hidden=false;
          document.body.classList.add('content-protected');if(app)app.inert=true;if(overlay.focus)overlay.focus();
        },
        hide(){
          const overlay=document.getElementById('content-protection-overlay'),app=document.getElementById('app');
          this.active=false;if(overlay)overlay.hidden=true;document.body.classList.remove('content-protected');if(app)app.inert=false;
          if(this.prior&&this.prior.isConnected&&this.prior.focus)this.prior.focus();this.prior=null;
        },
        key(e){
          const key=String(e.key||'').toLowerCase();
          if(key==='f12'||((e.ctrlKey||e.metaKey)&&key==='u')){
            e.preventDefault();e.stopImmediatePropagation();this.show();return true;
          }
          if(this.active){e.preventDefault();e.stopImmediatePropagation();if(key==='escape')this.hide();return true;}return false;
        },
        bind(){document.addEventListener('contextmenu',e=>{e.preventDefault();e.stopImmediatePropagation();},true);document.addEventListener('keydown',e=>this.key(e),true);}
      };

      const Router=__createRouter({get ExerciseUI(){return ExerciseUI},get AppState(){return AppState},get AudioEngine(){return AudioEngine},get UIEngine(){return UIEngine},get FlashcardEngine(){return FlashcardEngine},get DictationGroupReview(){return DictationGroupReview},get TimerManager(){return TimerManager},get StatisticsEngine(){return StatisticsEngine},get StorageService(){return StorageService},get findSentenceMeta(){return findSentenceMeta},get DictationEngine(){return DictationEngine},get showToast(){return showToast}});

      const COLOR_THEMES = [
        { id: 'sage', name: 'Xanh Sage', desc: 'Mặc định dịu mắt', light: ['#F1F3EE', '#FAFBF8', '#256B55'], dark: ['#141C19', '#1D2723', '#86C7AA'] },
        { id: 'paper', name: 'Giấy Kem', desc: 'Ấm cổ điển', light: ['#F3EEE5', '#FCF9F2', '#7B5E3B'], dark: ['#1A1714', '#24201B', '#D1B184'] },
        { id: 'mist', name: 'Sương Xanh', desc: 'Xám xanh mát', light: ['#EDF1F5', '#F7FAFC', '#385E82'], dark: ['#13181F', '#1B232C', '#8FB5DA'] },
        { id: 'stone', name: 'Đá Ấm', desc: 'Greige tối giản', light: ['#EFECE8', '#FAF8F6', '#52524E'], dark: ['#161514', '#201F1D', '#C6C0B6'] },
        { id: 'mauve', name: 'Oải Hương Khói', desc: 'Tím xám phấn', light: ['#F1EEF4', '#FAF8FC', '#634D7A'], dark: ['#16131A', '#201B26', '#C2A9DC'] },
        { id: 'matcha', name: 'Trà Ô Long', desc: 'Rêu nhạt thư giãn', light: ['#EFF2E6', '#FAFBF5', '#4E6B32'], dark: ['#151811', '#1F2419', '#ABC985'] },
        { id: 'espresso', name: 'Cát & Cà Phê', desc: 'Nâu kem trầm', light: ['#EFEAE5', '#FBF7F3', '#765038'], dark: ['#181412', '#221C19', '#CFA386'] }
      ];

      const SettingsManager = {
        getValidColorTheme(id) {
          return COLOR_THEMES.some(t => t.id === id) ? id : 'sage';
        },
        syncThemePickerUI() {
          const mode = AppState.settings.theme === 'dark' ? 'dark' : 'light';
          const palette = this.getValidColorTheme(AppState.settings.colorTheme);
          document.querySelectorAll('[data-theme-mode-pick]').forEach(el => {
            el.classList.toggle('active', el.getAttribute('data-theme-mode-pick') === mode);
            el.setAttribute('aria-pressed', el.getAttribute('data-theme-mode-pick') === mode ? 'true' : 'false');
          });
          document.querySelectorAll('[data-color-theme-pick]').forEach(el => {
            const id = el.getAttribute('data-color-theme-pick');
            const active = id === palette;
            el.classList.toggle('active', active);
            el.setAttribute('aria-pressed', active ? 'true' : 'false');
            const meta = COLOR_THEMES.find(t => t.id === id);
            if (meta) {
              const colors = mode === 'dark' ? meta.dark : meta.light;
              const prev = el.querySelector('.theme-swatch-preview');
              const board = el.querySelector('.theme-swatch-board');
              const dot = el.querySelector('.theme-swatch-dot');
              const line = el.querySelector('.theme-swatch-line');
              if (prev) prev.style.background = colors[0];
              if (board) board.style.background = colors[1];
              if (dot) dot.style.background = colors[2];
              if (line) line.style.background = colors[2];
            }
          });
        },
        applyTheme() {
          if (AppState.settings.theme === 'dark') {
            document.documentElement.classList.add('dark');
          } else {
            document.documentElement.classList.remove('dark');
          }
          const validColor = this.getValidColorTheme(AppState.settings.colorTheme);
          document.documentElement.setAttribute('data-color-theme', validColor);
          const btn = document.getElementById('theme-toggle-btn');
          if (btn) {
            const iconName = AppState.settings.theme === 'dark' ? 'sun' : 'moon';
            btn.setAttribute('data-icon', iconName);
            btn.innerHTML = renderSvgIcon(iconName, { width: 18, height: 18 });
          }
          this.syncThemePickerUI();
          const metaTheme = document.getElementById('meta-theme-color');
          if (metaTheme) {
            const themeVal = getComputedStyle(document.documentElement).getPropertyValue(AppState.settings.theme === 'dark' ? '--bg' : '--p').trim();
            if (themeVal) metaTheme.setAttribute('content', themeVal);
          }
        },
        toggleTheme() {
          AppState.settings.theme = AppState.settings.theme === 'dark' ? 'light' : 'dark';
          StorageService.saveSettings();
          this.applyTheme();
        },
        updateSetting(key, value) {
          AppState.settings[key] = key === 'colorTheme' ? this.getValidColorTheme(value) : value;
          if(key==='voiceURI'){AudioEngine.stop();AppState.settings.voiceModeVersion=2;}
          StorageService.saveSettings();
          if (key === 'theme' || key === 'colorTheme') this.applyTheme();
          if (AppState.currentView === 'dictation') {
            if (key === 'autoNext' || key === 'showShortcuts' || key === 'showTranslation') {
              if (key === 'autoNext' && !value) clearTimeout(AppState.ui.autoNextTimer);
              UIEngine.updateDockDOM();
              if (key === 'showTranslation') UIEngine.renderDictationStageOnly();
            } else if (key === 'rate') {
              UIEngine.updateAudioStatusDOM();
              UIEngine.updateDockDOM();
            } else if (key === 'liveFeedback') {
              UIEngine.updateAllSlotsStateDOM();
            } else if (key === 'highlightVocabulary' || key === 'revealAfterWrong' || key === 'showGrammarAnalysis') {
              if (key === 'revealAfterWrong' && value) {
                const sentence = DictationEngine.getCurrentSentence();
                const c = sentence && AppState.session.checked[sentence.id];
                if (c && c.result && !c.result.isPerfect) {
                  c.everRevealed = true;
                  const rec = AppState.progress[sentence.id];
                  if (rec) { rec.revealedAnswer = true; rec.assisted = true; StorageService.saveProgress(); }
                  StorageService.flushSaveActiveSession();
                }
              }
              UIEngine.updateFeedbackDOM();
              if (key === 'showGrammarAnalysis' && GrammarAnalysis.hasStudyContent(DictationEngine.getCurrentSentence() || {})) clearTimeout(AppState.ui.autoNextTimer);
            } else if (key === 'voiceURI') {
              UIEngine.updateAudioStatusDOM();
            } else if (key === 'strictMode' || key === 'ignoreCase') {
              UIEngine.updateAllSlotsStateDOM();
            }
          } else if (key === 'dailyGoal' && AppState.currentView === 'home') {
            UIEngine.render();
          }
        }
      };

      /* =========================================
         14. UI RENDERING FUNCTIONS
      ========================================= */
      const COURSE_COVER_THEMES = [
        { bg: '#E5F0E9', fg: '#1B5442', accent: '#28785F', icon: 'headphones' },
        { bg: '#E8EEF5', fg: '#244163', accent: '#3B6EA5', icon: 'book-open' },
        { bg: '#F4ECE1', fg: '#5E421B', accent: '#B87D2B', icon: 'compass' },
        { bg: '#ECEAEF', fg: '#3E3654', accent: '#6B5B95', icon: 'layers' }
      ];

      const UIEngine=__createUIEngine({get AppState(){return AppState},get StatisticsEngine(){return StatisticsEngine},get ReviewEngine(){return ReviewEngine},get FlashcardEngine(){return FlashcardEngine},get ImmersiveUI(){return ImmersiveUI},get StudyUI(){return StudyUI},get refreshIcons(){return refreshIcons},get LearnerMessages(){return LearnerMessages},get StudyPlanner(){return StudyPlanner},get Hen39(){return Hen39},get ExerciseUI(){return ExerciseUI},get HS6Navigation(){return HS6Navigation},get HS7(){return HS7},get HS8Engineering(){return HS8Engineering},get HS9(){return HS9},get Hen2(){return Hen2},get Hen3(){return Hen3},get Hen5(){return Hen5},get renderSvgIcon(){return renderSvgIcon},get escapeHtml(){return escapeHtml},get hashString(){return hashString},get COURSE_COVER_THEMES(){return COURSE_COVER_THEMES},get extractCourseLevel(){return extractCourseLevel},get henSearch(){return henSearch},get DictationEngine(){return DictationEngine},get formatDuration(){return formatDuration},get AnswerEngine(){return AnswerEngine},get VocabularyEngine(){return VocabularyEngine},get splitVocabGloss(){return splitVocabGloss},get GrammarAnalysis(){return GrammarAnalysis},get AudioEngine(){return AudioEngine},get HintEngine(){return HintEngine},get measureWordWidth(){return measureWordWidth},get DictationGroupReview(){return DictationGroupReview},get normalizeImageUrl(){return normalizeImageUrl},get StorageService(){return StorageService},get showToast(){return showToast}});

      /* =========================================
         14B. SECONDARY VIEWS & MODALS (REVIEW, VOCAB, FLASHCARDS, STATS, SETTINGS)
      ========================================= */
      UIEngine.renderReview = function () {
        const mistakeIds = ReviewEngine.getMistakeSentenceIds();
        const bookmarkIds = ReviewEngine.getBookmarkSentenceIds();
        const dueIds = ReviewEngine.getDueSentenceIds();
        const activeTab = AppState.reviewTab || 'due';

        let listIds = [];
        let emptyMsg = 'Chưa có câu nào trong mục này.';
        if (activeTab === 'mistakes') {
          listIds = mistakeIds;
          emptyMsg = 'Bạn chưa có câu nào từng trả lời sai.';
        } else if (activeTab === 'bookmarks') {
          listIds = bookmarkIds;
          emptyMsg = 'Bạn chưa đánh dấu câu nào. Hãy bấm "Lưu câu" trong lúc luyện nghe.';
        } else {
          listIds = dueIds;
          emptyMsg = 'Tuyệt vời! Hiện tại không có câu nào đến hạn ôn tập.';
        }

        const listHtml = listIds.map(function (id) {
          const meta = findSentenceMeta(id);
          if (!meta) return '';
          const s = meta.sentence;
          const imgSrc = normalizeImageUrl(s.image);
          const rev = AppState.review[id];
          const nextLabel = rev && rev.nextReviewAt ? new Date(rev.nextReviewAt).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
          return '<div class="lesson-row">' +
            (imgSrc
              ? '<div data-lightbox-src="' + escapeHtml(imgSrc) + '" title="Phóng to ảnh minh họa" style="width:56px;height:44px;border-radius:10px;overflow:hidden;border:1px solid var(--line);flex-shrink:0;cursor:zoom-in;background:var(--surface-subtle)">' +
                  '<img src="' + escapeHtml(imgSrc) + '" alt="Minh họa" loading="lazy" referrerpolicy="no-referrer" style="width:100%;height:100%;object-fit:cover;display:block" />' +
                '</div>'
              : '') +
            '<div style="flex:1;min-width:0">' +
              '<div style="font-weight:600;font-size:15px">' + escapeHtml(s.english) + '</div>' +
              (s.vietnamese ? '<div style="font-size:13px;color:var(--muted);margin-top:3px">' + escapeHtml(s.vietnamese) + '</div>' : '') +
              '<div class="meta-line" style="margin-top:6px">' +
                '<span>' + escapeHtml(meta.course.name) + '</span>' +
                '<span aria-hidden="true">·</span>' +
                '<span>' + escapeHtml(meta.lesson.name) + '</span>' +
                (nextLabel ? '<span aria-hidden="true">·</span><span>Ôn lại: ' + escapeHtml(nextLabel) + '</span>' : '') +
              '</div>' +
            '</div>' +
            '<div style="display:flex;align-items:center;gap:8px;flex-shrink:0">' +
              '<button class="icon-btn" data-speak-word="' + escapeHtml(s.english) + '" title="Nghe câu này">' + renderSvgIcon('volume-2', { width: 17, height: 17 }) + '</button>' +
              (activeTab === 'bookmarks'
                ? '<button class="icon-btn" data-toggle-bookmark="' + escapeHtml(s.id) + '" title="Bỏ lưu">' + renderSvgIcon('bookmark-x', { width: 17, height: 17 }) + '</button>'
                : activeTab === 'mistakes'
                ? '<button class="icon-btn" data-remove-mistake="' + escapeHtml(s.id) + '" title="Gỡ khỏi danh sách sai">' + renderSvgIcon('trash-2', { width: 17, height: 17 }) + '</button>'
                : '') +
            '</div>' +
          '</div>';
        }).join('');

        return '' +
          '<div class="section-header">' +
            '<div>' +
              '<h1 style="font-size:26px;font-weight:700">Trung tâm ôn tập</h1>' +
              '<p class="section-subtitle">Ôn tập ngắt quãng (Spaced Repetition) giúp ghi nhớ sâu hơn</p>' +
            '</div>' +
          '</div>' +
          '<div class="course-grid" style="margin-bottom:28px">' +
            '<div class="card" style="display:flex;flex-direction:column;gap:12px">' +
              '<div style="font-size:13px;color:var(--muted);font-weight:600">Câu từng sai</div>' +
              '<div class="kpi-value tabular-nums">' + mistakeIds.length + ' câu</div>' +
              '<p style="font-size:13px;color:var(--muted);flex:1">Ôn tập lại các câu từng trả lời sai hoặc xem đáp án.</p>' +
              '<button class="btn btn-outline-primary btn-sm" data-start-review="mistakes">Bắt đầu</button>' +
            '</div>' +
            '<div class="card" style="display:flex;flex-direction:column;gap:12px">' +
              '<div style="font-size:13px;color:var(--muted);font-weight:600">Câu đã lưu</div>' +
              '<div class="kpi-value tabular-nums">' + bookmarkIds.length + ' câu</div>' +
              '<p style="font-size:13px;color:var(--muted);flex:1">Luyện lại các câu hay bạn đã đánh dấu lưu.</p>' +
              '<button class="btn btn-outline-primary btn-sm" data-start-review="bookmarks">Bắt đầu</button>' +
            '</div>' +
            '<div class="card" style="display:flex;flex-direction:column;gap:12px">' +
              '<div style="font-size:13px;color:var(--muted);font-weight:600">Đến hạn ôn tập</div>' +
              '<div class="kpi-value tabular-nums">' + dueIds.length + ' câu</div>' +
              '<p style="font-size:13px;color:var(--muted);flex:1">Các câu đến hạn nhắc lại theo lịch 10 phút → 30 ngày.</p>' +
              '<button class="btn btn-primary btn-sm" data-start-review="due">Bắt đầu</button>' +
            '</div>' +
            '<div class="card" style="display:flex;flex-direction:column;gap:12px">' +
              '<div style="font-size:13px;color:var(--muted);font-weight:600">Luyện tập ngẫu nhiên</div>' +
              '<div class="kpi-value tabular-nums">15 câu</div>' +
              '<p style="font-size:13px;color:var(--muted);flex:1">Luyện tập ngẫu nhiên tối đa 15 câu từ các bài đã học.</p>' +
              '<button class="btn btn-outline-primary btn-sm" data-start-review="random">Bắt đầu</button>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:16px">' +
            '<div class="segmented">' +
              '<button class="segmented-btn ' + (activeTab === 'due' ? 'active' : '') + '" data-review-tab="due">Đến hạn (' + dueIds.length + ')</button>' +
              '<button class="segmented-btn ' + (activeTab === 'mistakes' ? 'active' : '') + '" data-review-tab="mistakes">Câu sai (' + mistakeIds.length + ')</button>' +
              '<button class="segmented-btn ' + (activeTab === 'bookmarks' ? 'active' : '') + '" data-review-tab="bookmarks">Đã lưu (' + bookmarkIds.length + ')</button>' +
            '</div>' +
          '</div>' +
          (listIds.length > 0
            ? '<div class="lesson-list">' + listHtml + '</div>'
            : this.renderEmptyOrErrorState('Danh sách trống', emptyMsg, '', ''));
      };

      UIEngine.renderVocabulary = function () {
        const activeTab = AppState.vocabTab || 'my';
        const myItems = VocabularyEngine.getAllItems();
        const sheetItems = VocabularyEngine.getAllSheetVocab();
        const sourceList = activeTab === 'all' ? sheetItems : myItems;
        const q = (AppState.vocabSearch || '').trim().toLowerCase();
        const statusFilter = AppState.vocabFilter || 'all';
        const courseFilter = AppState.vocabCourseFilter || 'all';

        const filtered = sourceList.filter(function (item) {
          if (activeTab === 'my') {
            if (statusFilter === 'unmastered' && item.mastered) return false;
            if (statusFilter === 'mastered' && !item.mastered) return false;
          }
          if (courseFilter !== 'all' && item.courseId !== courseFilter) return false;
          if (q) {
            return item.phrase.toLowerCase().indexOf(q) !== -1 ||
              item.english.toLowerCase().indexOf(q) !== -1 ||
              (item.vietnamese || '').toLowerCase().indexOf(q) !== -1;
          }
          return true;
        });

        const courseOpts = AppState.data.courses.map(function (c) {
          return '<option value="' + escapeHtml(c.id) + '" ' + (courseFilter === c.id ? 'selected' : '') + '>' + escapeHtml(c.name) + '</option>';
        }).join('');

        const cardsHtml = filtered.map(function (item) {
          const gloss = splitVocabGloss(item.phrase);
          const isSaved = activeTab === 'my' ? true : !!item.isSaved;
          return '<article class="card" style="display:flex;flex-direction:column;gap:10px">' +
            '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px">' +
              '<button data-speak-word="' + escapeHtml(item.phrase) + '" title="Nhấp để phát âm: ' + escapeHtml(gloss.en) + '" style="font-family:var(--font-display);font-size:17px;font-weight:600;color:var(--vocab-ink);background:var(--vocab-bg);padding:5px 11px;border-radius:8px;gap:7px;text-align:left">' +
                renderSvgIcon('volume-2', { width: 15, height: 15 }) +
                '<span>' + escapeHtml(gloss.en) + (gloss.vi ? '<span class="vocab-chip-gloss"> : ' + escapeHtml(gloss.vi) + '</span>' : '') + '</span>' +
              '</button>' +
              '<div style="display:flex;align-items:center;gap:4px;flex-shrink:0">' +
                '<button class="icon-btn" data-speak-word="' + escapeHtml(item.phrase) + '" title="Phát âm cụm từ">' + renderSvgIcon('volume-2', { width: 16, height: 16 }) + '</button>' +
                (activeTab === 'my'
                  ? '<button class="icon-btn ' + (item.mastered ? 'active' : '') + '" data-vocab-mastered="' + escapeHtml(item.id) + '" title="' + (item.mastered ? 'Đã thuộc' : 'Đánh dấu đã thuộc') + '">' + renderSvgIcon('check', { width: 16, height: 16 }) + '</button>' +
                    '<button class="icon-btn" data-vocab-delete="' + escapeHtml(item.id) + '" title="Xóa khỏi sổ tay">' + renderSvgIcon('trash-2', { width: 16, height: 16 }) + '</button>'
                  : '<button class="icon-btn ' + (isSaved ? 'active' : '') + '" data-vocab-toggle-sheet="' + escapeHtml(item.sentenceId) + '||' + escapeHtml(item.phrase) + '" title="' + (isSaved ? 'Đã lưu · Bấm để bỏ lưu' : 'Lưu vào Từ của tôi') + '">' + renderSvgIcon(isSaved ? 'bookmark-check' : 'plus', { width: 16, height: 16 }) + '</button>') +
              '</div>' +
            '</div>' +
            '<div style="font-size:14.5px;font-weight:500">' + escapeHtml(item.english) + '</div>' +
            (item.vietnamese ? '<div style="font-size:13.5px;color:var(--muted)">' + escapeHtml(item.vietnamese) + '</div>' : '') +
            '<div class="meta-line" style="margin-top:auto;padding-top:8px;border-top:1px solid var(--line)">' +
              '<span>' + escapeHtml(item.courseName) + '</span>' +
              (item.lessonName ? '<span aria-hidden="true">·</span><span>' + escapeHtml(item.lessonName) + '</span>' : '') +
              (activeTab === 'my' ? '<span aria-hidden="true">·</span><span>' + (item.mastered ? 'Đã thuộc' : 'Đang học') + '</span>' : '') +
            '</div>' +
          '</article>';
        }).join('');

        return '' +
          '<div class="section-header" style="flex-wrap:wrap">' +
            '<div>' +
              '<h1 style="font-size:26px;font-weight:700">Sổ tay từ vựng</h1>' +
              '<p class="section-subtitle tabular-nums">' + myItems.length + ' từ đã lưu · ' + sheetItems.length + ' từ vựng trọng tâm</p>' +
            '</div>' +
            '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
              '<button class="btn btn-outline btn-sm" data-route="flashcards">' + renderSvgIcon('layers', { width: 15, height: 15 }) + '<span>Flashcards</span></button>' +
              '<button id="vocab-practice-btn" class="btn btn-primary btn-sm">' + renderSvgIcon('headphones', { width: 15, height: 15 }) + '<span>Luyện nghe từ vựng</span></button>' +
              '<button id="vocab-export-csv" class="btn btn-outline btn-sm">' + renderSvgIcon('download', { width: 15, height: 15 }) + '<span>Xuất CSV</span></button>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px">' +
            '<div class="segmented">' +
              '<button class="segmented-btn ' + (activeTab === 'my' ? 'active' : '') + '" data-vocab-tab="my">Từ của tôi (' + myItems.length + ')</button>' +
              '<button class="segmented-btn ' + (activeTab === 'all' ? 'active' : '') + '" data-vocab-tab="all">Tất cả từ vựng (' + sheetItems.length + ')</button>' +
            '</div>' +
            '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">' +
              '<input id="vocab-search-input" class="text-input" type="search" placeholder="Tìm cụm từ hoặc câu..." value="' + escapeHtml(AppState.vocabSearch || '') + '" style="width:220px" />' +
              '<select id="vocab-course-select" class="select-input">' +
                '<option value="all">Tất cả khóa học</option>' + courseOpts +
              '</select>' +
            '</div>' +
          '</div>' +
          (activeTab === 'my'
            ? '<div style="margin-bottom:16px"><div class="segmented">' +
                '<button class="segmented-btn ' + (statusFilter === 'all' ? 'active' : '') + '" data-vocab-filter="all">Tất cả (' + myItems.length + ')</button>' +
                '<button class="segmented-btn ' + (statusFilter === 'unmastered' ? 'active' : '') + '" data-vocab-filter="unmastered">Chưa thuộc</button>' +
                '<button class="segmented-btn ' + (statusFilter === 'mastered' ? 'active' : '') + '" data-vocab-filter="mastered">Đã thuộc</button>' +
              '</div></div>'
            : '') +
          (filtered.length > 0
            ? '<div class="two-col-grid">' + cardsHtml + '</div>'
            : this.renderEmptyOrErrorState(
                activeTab === 'my' ? 'Chưa có cụm từ nào' : 'Không tìm thấy từ vựng phù hợp',
                activeTab === 'my'
                  ? 'Bấm vào từ vựng trọng tâm sau khi kiểm tra hoặc chuyển sang tab "Tất cả từ vựng" để thêm nhanh.'
                  : 'Thử xóa từ khóa tìm kiếm hoặc chọn khóa học khác.',
                activeTab === 'my' ? 'Xem tất cả từ vựng' : 'Khám phá khóa học',
                activeTab === 'my' ? 'switch-vocab-all' : 'go-courses'
              ));
      };

      const FlashcardEngine=__createFlashcardEngine({get AppState(){return AppState},get splitVocabGloss(){return splitVocabGloss},get findSentenceMeta(){return findSentenceMeta},get GrammarAnalysis(){return GrammarAnalysis},get StorageService(){return StorageService},get UIEngine(){return UIEngine},get VocabularyEngine(){return VocabularyEngine},get showToast(){return showToast},get Router(){return Router},get showConfirm(){return showConfirm},get renderSvgIcon(){return renderSvgIcon},get AudioEngine(){return AudioEngine},get followPlaybackRow(){return followPlaybackRow},get escapeHtml(){return escapeHtml},get AnswerEngine(){return AnswerEngine},get HabitBuilder(){return HabitBuilder}});

      UIEngine.renderFlashcards = function () {
        return FlashcardEngine.render();
      };

      UIEngine.renderAboutView = function () {
        const sc = Object.assign({}, DEFAULT_SHORTCUTS, (AppState.settings && AppState.settings.shortcuts) || {});
        const mapKey = k => ({
          Control: 'Ctrl',
          Escape: 'Esc',
          ArrowRight: '→',
          ArrowLeft: '←',
          ArrowUp: '↑',
          ArrowDown: '↓',
          ' ': 'Space'
        }[k] || (k.length === 1 ? k.toUpperCase() : k));
        const renderCombo = (combo, altLabel) => {
          const parts = String(combo || '').split('+').map(p => mapKey(p.trim())).filter(Boolean);
          const chipHtml = parts.map(p => '<kbd>' + escapeHtml(p) + '</kbd>').join('<span class="about-kbd-sep">+</span>');
          if (!altLabel) return '<span class="about-kbd-keys">' + chipHtml + '</span>';
          const altParts = String(altLabel).split('+').map(p => mapKey(p.trim())).filter(Boolean);
          const altHtml = altParts.map(p => '<kbd>' + escapeHtml(p) + '</kbd>').join('<span class="about-kbd-sep">+</span>');
          return '<span class="about-kbd-keys">' + chipHtml + '<span class="about-kbd-sep">hoặc</span>' + altHtml + '</span>';
        };
        const renderRows = rows => '<div class="about-kbd-table">' + rows.map(r =>
          '<div class="about-kbd-row"><span>' + escapeHtml(r[0]) + '</span>' + (r[2] ? renderCombo(r[1], r[2]) : renderCombo(r[1])) + '</div>'
        ).join('') + '</div>';

        const generalRows = [
          ['Đóng menu / hộp thoại đang mở', 'Escape'],
          ['Tạm dừng / tiếp tục đồng hồ Dictation', sc.togglePause],
          ['Bật / tắt Focus Mode trong Dictation', sc.toggleFocus]
        ];
        const dictationRows = [
          ['Phát / nghe lại câu hiện tại', sc.playAudio],
          ['Nghe chậm (0.7×)', sc.slowAudio],
          ['Kiểm tra đáp án / sang câu tiếp', sc.checkAnswer],
          ['Hiện gợi ý từ tiếp theo', sc.hint],
          ['Hiện / ẩn đáp án đúng', sc.revealAnswer],
          ['Làm lại câu hiện tại', sc.retrySentence],
          ['Chuyển câu tiếp theo', sc.nextSentence],
          ['Quay lại câu trước', sc.prevSentence],
          ['Bật / tắt tự chuyển câu', sc.toggleAutoNext],
          ['Hiện / ẩn bản dịch tiếng Việt', sc.toggleTranslation],
          ['Lưu / bỏ lưu câu hiện tại', sc.toggleBookmark]
        ];
        const flashcardRows = [
          ['Lật thẻ từ vựng (Flashcard)', 'Space'],
          ['Chuyển thẻ tiếp theo', 'ArrowRight'],
          ['Quay lại thẻ trước', 'ArrowLeft'],
          ['Nghe lại từ / câu hiện tại', 'R', 'Shift+Space'],
          ['Nghe chậm (0.7×)', 'S', 'Alt+S'],
          ['Kiểm tra đáp án / qua ô tiếp / sang câu kế', 'Enter'],
          ['Chọn mức độ nhớ trong Henglish Recall', '1–4'],
          ['Xác nhận mức nhớ và sang câu tiếp theo', 'Enter']
        ];

        const authorImg = 'https://res.cloudinary.com/dhxf4lkiu/image/upload/v1797645566/IMG_4964_jbeesn.jpg';
        const feedbackEmail = 'daodinhhan.forwork@gmail.com';
        const gmailHref = 'https://mail.google.com/mail/?view=cm&fs=1' +
          '&to=' + encodeURIComponent(feedbackEmail) +
          '&su=' + encodeURIComponent('[Góp ý] HENGLISH STUDY') +
          '&body=' + encodeURIComponent('[Nhập nội dung góp ý tại đây]');

        const features = [
          { route: 'courses', icon: 'headphones', title: 'Dictation', desc: 'Luyện nghe chép chính tả, phân tích câu và cải thiện khả năng nhận diện ngôn ngữ.', cta: 'Mở Dictation', tone: '--ab-1', wide: true },
          { route: 'flashcards', icon: 'layers', title: 'Flashcards', desc: 'Học từ vựng theo từng bài học với hệ thống thẻ ghi nhớ trực quan.', cta: 'Mở Flashcards', tone: '--ab-2', wide: true },
          { route: 'flashcards', icon: 'repeat', title: 'HENGLISH Recall', desc: 'Ôn tập từ vựng thông minh dựa trên phương pháp lặp lại ngắt quãng (Spaced Repetition).', cta: 'Mở Recall', tone: '--ab-5' },
          { route: '', icon: 'clipboard-check', title: 'Tests', desc: 'Luyện tập và đánh giá năng lực tiếng Anh.', dev: true, tone: '--ab-3' },
          { route: 'focus', icon: 'clock', title: 'Focus Space – Không gian tập trung', desc: 'Tạo không gian học tập thư giãn, hạn chế sự xao nhãng và duy trì sự tập trung.', cta: 'Vào Focus Space', tone: '--ab-4' }
        ];

        const steps = [
          { title: 'Choose your lesson', sub: 'Chọn bài học', desc: 'Lựa chọn nội dung học phù hợp với mục tiêu và trình độ của bản thân.', short: 'Choose', tone: '--ab-1', icon: 'compass' },
          { title: 'Listen & Practice', sub: 'Nghe và luyện tập', desc: 'Luyện nghe chép chính tả, kiểm tra đáp án và phân tích cấu trúc câu.', short: 'Listen', tone: '--ab-2', icon: 'headphones' },
          { title: 'Build your vocabulary', sub: 'Tích lũy từ vựng', desc: 'Sử dụng Flashcards để học và ghi nhớ từ vựng theo từng bài học.', short: 'Vocab', tone: '--ab-3', icon: 'layers' },
          { title: 'Review & Recall', sub: 'Ôn tập và ghi nhớ', desc: 'Ôn tập thường xuyên với HENGLISH Recall để củng cố trí nhớ dài hạn.', short: 'Recall', tone: '--ab-5', icon: 'repeat' },
          { title: 'Stay focused', sub: 'Duy trì tập trung', desc: 'Tận dụng Focus Space để xây dựng thói quen học tập hiệu quả mỗi ngày.', short: 'Focus', tone: '--ab-4', icon: 'clock' }
        ];

        const tips = [
          ['Duy trì thói quen học tiếng Anh mỗi ngày.', '--ab-1'],
          ['Ưu tiên chất lượng thay vì số lượng bài học.', '--ab-2'],
          ['Chủ động phân tích và ghi nhớ những lỗi sai.', '--ab-3'],
          ['Ôn tập từ vựng theo phương pháp Spaced Repetition.', '--ab-5'],
          ['Kết hợp nhiều kỹ năng thay vì chỉ tập trung vào một kỹ năng.', '--ab-4']
        ];

        return '<div class="about-shell">' +
          '<nav class="about-subnav" aria-label="Điều hướng nội bộ trang About">' +
            '<button type="button" class="about-subnav-btn active" data-about-jump="about-overview">Overview</button>' +
            '<button type="button" class="about-subnav-btn" data-about-jump="about-features">Features</button>' +
            '<button type="button" class="about-subnav-btn" data-about-jump="about-guide">User Guide</button>' +
            '<button type="button" class="about-subnav-btn" data-about-jump="about-shortcuts">Shortcuts</button>' +
            '<button type="button" class="about-subnav-btn" data-about-jump="about-tips">Study Tips</button>' +
            '<button type="button" class="about-subnav-btn" data-about-jump="about-feedback">Góp ý</button>' +
          '</nav>' +

          '<section id="about-overview" class="about-section about-hero">' +
            '<div class="about-hero-main">' +
              '<span class="about-kicker">' + renderSvgIcon('info', { width: 15, height: 15 }) + ' About HENGLISH STUDY</span>' +
              '<h1>HENGLISH <span class="ab-accent">STUDY</span></h1>' +
              '<p class="about-tagline">Learn smarter. Grow every day.</p>' +
              '<div class="about-hero-copy">' +
                '<p>HENGLISH STUDY là nền tảng học tiếng Anh được xây dựng và phát triển bởi Hân Đào, với mong muốn mang đến một không gian học tập hiện đại, hiệu quả và truyền cảm hứng.</p>' +
                '<p>Không chỉ là nơi luyện tập tiếng Anh, HENGLISH STUDY còn hướng đến việc xây dựng thói quen học tập chủ động, khoa học và bền vững.</p>' +
              '</div>' +
              '<div class="about-hero-foot">' +
                '<div class="about-author-chip">' +
                  '<span class="about-author-avatar" aria-hidden="true">HĐ<img src="' + authorImg + '" alt="" referrerpolicy="no-referrer" onerror="this.remove()" /></span>' +
                  '<span>Designed &amp; Developed by <strong>Hân Đào</strong></span>' +
                '</div>' +
                '<div class="about-hero-actions">' +
                  '<button type="button" class="btn btn-primary btn-sm" data-route="courses">' + renderSvgIcon('headphones', { width: 15, height: 15 }) + ' Bắt đầu luyện nghe ' + renderSvgIcon('arrow-right', { width: 14, height: 14 }) + '</button>' +
                  '<button type="button" class="btn btn-outline btn-sm" data-route="flashcards">' + renderSvgIcon('layers', { width: 15, height: 15 }) + ' Mở Flashcards</button>' +
                  '<button type="button" class="btn btn-outline btn-sm" data-about-jump="about-feedback">' + renderSvgIcon('mail', { width: 15, height: 15 }) + ' Góp ý</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="about-hero-visual">' +
              '<svg class="about-orbit-ring" viewBox="0 0 280 340" fill="none" aria-hidden="true">' +
                '<ellipse cx="140" cy="170" rx="126" ry="156" stroke="currentColor" stroke-width="1.25" stroke-dasharray="6 9" />' +
              '</svg>' +
              '<figure class="about-portrait-card">' +
                '<div class="about-portrait-media">' +
                  '<span class="about-portrait-fallback" aria-hidden="true">HĐ</span>' +
                  '<img src="' + authorImg + '" alt="Chân dung Hân Đào – người xây dựng HENGLISH STUDY" loading="eager" referrerpolicy="no-referrer" onerror="this.remove()" />' +
                '</div>' +
                '<figcaption class="about-portrait-caption"><strong>Hân Đào</strong><span>Creator of HENGLISH STUDY</span></figcaption>' +
              '</figure>' +
            '</div>' +
          '</section>' +

          '<section id="about-features" class="about-section about-card" style="--ab-c:var(--ab-2)">' +
            '<div class="about-sec-head">' +
              '<span class="about-sec-kicker"><span class="about-sec-num">01</span>Explore HENGLISH</span>' +
              '<h2>Khám phá các <span class="ab-tone">tính năng học tập</span></h2>' +
            '</div>' +
            '<div class="about-feature-grid">' + features.map(f => {
              const inner = '<div class="about-feature-top"><span class="about-feature-icon">' + renderSvgIcon(f.icon, { width: 20, height: 20 }) + '</span>' +
                (f.dev ? '<span class="about-dev-tag">Đang phát triển</span>' : '') + '</div>' +
                '<h3>' + escapeHtml(f.title) + '</h3>' +
                '<p>' + escapeHtml(f.desc) + '</p>' +
                (f.cta ? '<span class="about-feature-link">' + escapeHtml(f.cta) + ' ' + renderSvgIcon('arrow-right', { width: 14, height: 14 }) + '</span>' : '');
              const cls = 'about-feature-card' + (f.wide ? ' is-wide' : '');
              return f.route
                ? '<button type="button" class="' + cls + '" style="--ab-c:var(' + f.tone + ')" data-route="' + f.route + '">' + inner + '</button>'
                : '<div class="' + cls + '" style="--ab-c:var(' + f.tone + ')">' + inner + '</div>';
            }).join('') + '</div>' +
          '</section>' +

          '<section id="about-guide" class="about-section about-card" style="--ab-c:var(--ab-1)">' +
            '<div class="about-sec-head">' +
              '<span class="about-sec-kicker"><span class="about-sec-num">02</span>Getting Started</span>' +
              '<h2>Hướng dẫn học tập <span class="ab-tone">cùng HENGLISH</span></h2>' +
              '<p>Quy trình 5 bước giúp bạn học đều đặn, nhớ sâu và giữ nhịp mỗi ngày. Bấm vào từng bước để xem chi tiết.</p>' +
            '</div>' +
            '<div class="about-smartart" aria-label="Sơ đồ 5 bước học tập">' +
              '<div class="about-smart-track">' +
                '<svg class="about-smart-connector" viewBox="0 0 1000 8" preserveAspectRatio="none" aria-hidden="true">' +
                  '<line class="about-smart-line" x1="0" y1="4" x2="1000" y2="4" stroke="var(--line)" stroke-width="2.5" />' +
                '</svg>' +
                steps.map((s, i) =>
                  '<button type="button" class="about-smart-node' + (i === 0 ? ' is-active' : '') + '" style="--ab-c:var(' + s.tone + ')" data-about-smart="' + i + '">' +
                    '<span class="about-smart-circle">' + renderSvgIcon(s.icon, { width: 18, height: 18 }) + '</span>' +
                    '<strong>0' + (i + 1) + '. ' + escapeHtml(s.short) + '</strong>' +
                    '<small>' + escapeHtml(s.sub) + '</small>' +
                  '</button>'
                ).join('') +
              '</div>' +
            '</div>' +
            '<div class="about-steps">' + steps.map((s, i) =>
              '<div class="about-step' + (i === 0 ? ' is-active' : '') + '" style="--ab-c:var(' + s.tone + ')" data-about-step="' + i + '">' +
                '<div class="about-step-num">0' + (i + 1) + '</div>' +
                '<div class="about-step-body"><strong><span class="ab-step-accent">' + escapeHtml(s.title) + '</span> – ' + escapeHtml(s.sub) + '</strong><p>' + escapeHtml(s.desc) + '</p></div>' +
              '</div>'
            ).join('') + '</div>' +
          '</section>' +

          '<section id="about-shortcuts" class="about-section about-card" style="--ab-c:var(--ab-3)">' +
            '<div class="about-sec-head">' +
              '<span class="about-sec-kicker"><span class="about-sec-num">03</span>Keyboard Shortcuts</span>' +
              '<h2>Học nhanh hơn với <span class="ab-tone">các phím tắt</span></h2>' +
              '<p>Sử dụng phím tắt để thao tác nhanh chóng, tiết kiệm thời gian và duy trì sự tập trung trong quá trình học tập.</p>' +
            '</div>' +
            '<div class="about-acc-list">' +
              '<details class="about-acc" style="--ab-c:var(--ab-2)" open>' +
                '<summary><span class="about-acc-title">' + renderSvgIcon('compass', { width: 17, height: 17 }) + '<span>General Shortcuts</span></span><span class="about-acc-meta"><span>' + generalRows.length + ' phím</span><span class="about-acc-chev">' + renderSvgIcon('chevron-down', { width: 16, height: 16 }) + '</span></span></summary>' +
                renderRows(generalRows) +
              '</details>' +
              '<details class="about-acc" style="--ab-c:var(--ab-1)" open>' +
                '<summary><span class="about-acc-title">' + renderSvgIcon('headphones', { width: 17, height: 17 }) + '<span>Dictation Shortcuts</span></span><span class="about-acc-meta"><span>' + dictationRows.length + ' phím</span><span class="about-acc-chev">' + renderSvgIcon('chevron-down', { width: 16, height: 16 }) + '</span></span></summary>' +
                renderRows(dictationRows) +
              '</details>' +
              '<details class="about-acc" style="--ab-c:var(--ab-5)">' +
                '<summary><span class="about-acc-title">' + renderSvgIcon('layers', { width: 17, height: 17 }) + '<span>Flashcards, Test &amp; Henglish Recall Shortcuts</span></span><span class="about-acc-meta"><span>' + flashcardRows.length + ' phím</span><span class="about-acc-chev">' + renderSvgIcon('chevron-down', { width: 16, height: 16 }) + '</span></span></summary>' +
                renderRows(flashcardRows) +
              '</details>' +
            '</div>' +
            '<div class="about-kbd-note"><span>Phím tắt Dictation tự động đồng bộ theo cấu hình hiện tại của bạn.</span><button type="button" class="btn btn-outline btn-sm" data-route="settings">' + renderSvgIcon('settings', { width: 14, height: 14 }) + ' Tùy chỉnh phím tắt</button></div>' +
          '</section>' +

          '<section id="about-tips" class="about-section about-card" style="--ab-c:var(--ab-4)">' +
            '<div class="about-sec-head">' +
              '<span class="about-sec-kicker"><span class="about-sec-num">04</span>Study Tips</span>' +
              '<h2>Bí quyết học tập <span class="ab-tone">hiệu quả</span></h2>' +
            '</div>' +
            '<div class="about-tips-grid">' + tips.map((tip, i) =>
              '<div class="about-tip-item" style="--ab-c:var(' + tip[1] + ')"><span class="about-tip-num">0' + (i + 1) + '</span><span>' + escapeHtml(tip[0]) + '</span></div>'
            ).join('') + '</div>' +
          '</section>' +

          '<section id="about-feedback" class="about-section about-feedback-card">' +
            '<div class="about-sec-head">' +
              '<span class="about-sec-kicker"><span class="about-sec-num">05</span>What\'s Next &amp; Feedback</span>' +
              '<h2>Không ngừng cải tiến <span class="ab-tone">và lắng nghe</span></h2>' +
              '<p>HENGLISH STUDY đang trong quá trình hoàn thiện với nhiều tính năng, nội dung học tập và cải tiến trải nghiệm người dùng trong tương lai. Mỗi góp ý của bạn đều là động lực để HENGLISH STUDY trở nên tốt hơn.</p>' +
            '</div>' +
            '<div class="about-feedback-box">' +
              '<div class="about-feedback-info">' +
                '<span class="about-feedback-icon">' + renderSvgIcon('message-square', { width: 21, height: 21 }) + '</span>' +
                '<div><strong>Gửi góp ý trực tiếp cho Hân Đào</strong><small>' + feedbackEmail + '</small></div>' +
              '</div>' +
              '<div class="about-feedback-actions">' +
                '<a class="about-gmail-btn" href="' + gmailHref + '" target="_blank" rel="noopener noreferrer">' + renderSvgIcon('send', { width: 15, height: 15 }) + ' Gửi góp ý qua Gmail</a>' +
                '<button type="button" class="btn btn-outline btn-sm" style="min-height:42px;padding:0 14px" data-copy-email="' + feedbackEmail + '">' + renderSvgIcon('copy', { width: 15, height: 15 }) + ' Sao chép email</button>' +
              '</div>' +
            '</div>' +
            '<div class="about-signoff-foot">' +
              '<div class="about-quote">' +
                '<strong>Small steps. Big progress.</strong>' +
                '<span>Every day is a chance to become better.</span>' +
              '</div>' +
              '<div class="about-copyright">' +
                '<strong>HENGLISH STUDY</strong>' +
                '<span>Created &amp; Developed by Hân Đào</span>' +
                '<span>Made with love for English learners. ♡</span>' +
                '<span>© 2026 HENGLISH STUDY. All rights reserved.</span>' +
              '</div>' +
            '</div>' +
          '</section>' +
        '</div>';
      };

      /* =========================================
         HABIT BUILDER & STATS UI
      ========================================= */
      const HabitBuilder=__createHabitBuilder({get StorageService(){return StorageService},get todayISO(){return todayISO},get StatisticsEngine(){return StatisticsEngine},get showToast(){return showToast},get AppState(){return AppState},get UIEngine(){return UIEngine},get escapeHtml(){return escapeHtml},get showConfirm(){return showConfirm},get renderSvgIcon(){return renderSvgIcon}});

      const StatsUI = {
        tab: 'overview',
        range: 14,
        bind() {
          document.addEventListener('click', function (e) {
            const t = e.target.closest('[data-stats-tab],[data-stats-range]');
            if (!t) return;
            if (t.hasAttribute('data-stats-tab')) {
              StatsUI.tab = t.getAttribute('data-stats-tab') === 'habits' ? 'habits' : 'overview';
              UIEngine.render();
            } else if (t.hasAttribute('data-stats-range')) {
              StatsUI.range = Number(t.getAttribute('data-stats-range')) || 14;
              UIEngine.render();
            }
          });
        }
      };

      UIEngine.renderStatistics = function () {
        const summary = StatisticsEngine.getSummary();
        const hbSum = HabitBuilder.todaySummary();
        const tab = StatsUI.tab === 'habits' ? 'habits' : 'overview';
        const range = [7, 14, 30].includes(StatsUI.range) ? StatsUI.range : 14;

        const headerHtml =
          '<div class="stats-top-bar">' +
            '<div>' +
              '<h1 style="font-size:26px;font-weight:700">Thống kê học tập</h1>' +
              '<p class="section-subtitle">Biểu đồ trực quan, heatmap tiến độ và Habit Builder hằng ngày</p>' +
            '</div>' +
            '<div class="stats-tabs" role="tablist" aria-label="Chế độ xem thống kê">' +
              '<button type="button" role="tab" aria-selected="' + (tab === 'overview') + '" class="stats-tab ' + (tab === 'overview' ? 'is-active' : '') + '" data-stats-tab="overview">' +
                renderSvgIcon('bar-chart-3', { width: 15, height: 15 }) + '<span>Biểu đồ & Heatmap</span>' +
              '</button>' +
              '<button type="button" role="tab" aria-selected="' + (tab === 'habits') + '" class="stats-tab ' + (tab === 'habits' ? 'is-active' : '') + '" data-stats-tab="habits">' +
                renderSvgIcon('check-square', { width: 15, height: 15 }) + '<span>Habit Builder</span>' +
                (hbSum.total > 0 ? '<span class="stats-tab-badge">' + hbSum.done + '/' + hbSum.total + '</span>' : '') +
              '</button>' +
            '</div>' +
          '</div>';

        if (tab === 'habits') {
          return headerHtml + HabitBuilder.renderPanel();
        }

        const hm = StatisticsEngine.getHeatmap(20);
        const days = StatisticsEngine.getDays(range);
        const weekdays = StatisticsEngine.getWeekdayStats();
        const buckets = StatisticsEngine.getAccuracyBuckets();
        const topWrong = StatisticsEngine.getTopWrongWords(12);
        const dailyGoal = Math.max(5, Number((AppState.settings && AppState.settings.dailyGoal) || 20));

        // 1. Heatmap HTML (20 weeks)
        const hmColsCss = 'grid-template-columns:repeat(' + hm.weeks.length + ',14px)';
        const hmMonthsHtml = '<div class="hm-months" style="' + hmColsCss + '">' +
          hm.monthMarks.map(function (m) { return '<span>' + m + '</span>'; }).join('') +
        '</div>';
        const hmGridHtml = '<div class="hm-cols" style="' + hmColsCss + '">' +
          hm.weeks.map(function (col) {
            return '<div class="hm-col">' + col.map(function (c) {
              const tip = c.label + ' - ' + (c.sentences > 0 ? (c.sentences + ' câu' + (c.accuracy !== null ? ' · ' + c.accuracy + '%' : '') + (c.timeMin ? ' · ' + c.timeMin + ' phút' : '')) : 'Chưa luyện');
              return '<div class="hm-cell' + (c.isFuture ? ' is-future' : '') + (c.isToday ? ' is-today' : '') + '" data-lv="' + c.lv + '" title="' + escapeHtml(tip) + '"></div>';
            }).join('') + '</div>';
          }).join('') +
        '</div>';

        // 2. Daily Sentences Bar Chart (7/14/30d)
        const maxSent = Math.max(dailyGoal, 10, Math.max.apply(null, days.map(function (d) { return d.sentences; })));
        const plotW = 480;
        const slotW = plotW / days.length;
        const barW = Math.max(6, Math.min(34, slotW * 0.62));
        const labelStep = range <= 7 ? 1 : (range <= 14 ? 2 : 5);
        const goalY = 170 - Math.round((dailyGoal / maxSent) * 140);
        const barsSvg = days.map(function (d, i) {
          const cx = 42 + i * slotW + slotW / 2;
          const x = cx - barW / 2;
          const h = Math.round((d.sentences / maxSent) * 140);
          const y = 170 - h;
          const showVal = d.sentences > 0 && range <= 14;
          const showLbl = (i % labelStep === 0) || i === days.length - 1;
          return '<g>' +
            '<title>' + escapeHtml(d.fullDate + ': ' + d.sentences + ' câu' + (d.accuracy !== null ? ' · ' + d.accuracy + '%' : '')) + '</title>' +
            '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + barW.toFixed(1) + '" height="' + Math.max(2, h) + '" rx="' + Math.min(5, barW / 2).toFixed(1) + '" fill="' + (d.sentences >= dailyGoal ? 'var(--p)' : 'var(--progress-fill)') + '" opacity="' + (d.sentences > 0 ? '0.92' : '0.18') + '"></rect>' +
            (showVal ? '<text x="' + cx.toFixed(1) + '" y="' + (y - 5) + '" text-anchor="middle" font-size="10.5" fill="var(--muted)" font-family="var(--font-mono)">' + d.sentences + '</text>' : '') +
            (showLbl ? '<text x="' + cx.toFixed(1) + '" y="191" text-anchor="middle" font-size="10.5" fill="var(--muted)">' + escapeHtml(d.label) + '</text>' : '') +
          '</g>';
        }).join('');

        // 3. Accuracy Trend Area + Line Chart
        const linePts = [];
        const activeAccVals = days.filter(function (d) { return d.accuracy !== null; }).map(function (d) { return d.accuracy; });
        const rangeAvgAcc = activeAccVals.length ? Math.round(activeAccVals.reduce(function (a, b) { return a + b; }, 0) / activeAccVals.length) : null;
        const dotsSvg = days.map(function (d, i) {
          const cx = 42 + i * slotW + slotW / 2;
          const showLbl = (i % labelStep === 0) || i === days.length - 1;
          let dot = '';
          if (d.accuracy !== null) {
            const y = 170 - Math.round((d.accuracy / 100) * 140);
            linePts.push({ x: cx, y: y });
            dot = '<circle cx="' + cx.toFixed(1) + '" cy="' + y + '" r="' + (range <= 14 ? 4.5 : 3.2) + '" fill="var(--p)" stroke="var(--surface)" stroke-width="2"><title>' + escapeHtml(d.fullDate + ': ' + d.accuracy + '%') + '</title></circle>' +
              (range <= 7 ? '<text x="' + cx.toFixed(1) + '" y="' + (y - 9) + '" text-anchor="middle" font-size="10.5" fill="var(--muted)" font-family="var(--font-mono)">' + d.accuracy + '%</text>' : '');
          }
          return '<g>' + dot + (showLbl ? '<text x="' + cx.toFixed(1) + '" y="191" text-anchor="middle" font-size="10.5" fill="var(--muted)">' + escapeHtml(d.label) + '</text>' : '') + '</g>';
        }).join('');
        const polyLine = linePts.length >= 2
          ? '<path d="M ' + linePts.map(function (p) { return p.x.toFixed(1) + ' ' + p.y; }).join(' L ') + ' L ' + linePts[linePts.length - 1].x.toFixed(1) + ' 170 L ' + linePts[0].x.toFixed(1) + ' 170 Z" fill="url(#stats-acc-grad)"></path>' +
            '<polyline fill="none" stroke="var(--p)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="' + linePts.map(function (p) { return p.x.toFixed(1) + ',' + p.y; }).join(' ') + '"></polyline>'
          : '';
        const avgLineSvg = rangeAvgAcc !== null
          ? '<line x1="36" y1="' + (170 - Math.round((rangeAvgAcc / 100) * 140)) + '" x2="526" y2="' + (170 - Math.round((rangeAvgAcc / 100) * 140)) + '" stroke="var(--gold)" stroke-width="1.5" stroke-dasharray="5 4" opacity="0.85"></line>'
          : '';

        // 4. Study Time (minutes) Bar Chart
        const maxMin = Math.max(15, Math.max.apply(null, days.map(function (d) { return Math.ceil((d.timeSec || 0) / 60); })));
        const totalRangeMin = Math.round(days.reduce(function (s, d) { return s + (d.timeSec || 0); }, 0) / 60);
        const timeBarsSvg = days.map(function (d, i) {
          const mins = Math.round((d.timeSec || 0) / 60);
          const cx = 42 + i * slotW + slotW / 2;
          const x = cx - barW / 2;
          const h = Math.round((mins / maxMin) * 140);
          const y = 170 - h;
          const showLbl = (i % labelStep === 0) || i === days.length - 1;
          return '<g>' +
            '<title>' + escapeHtml(d.fullDate + ': ' + mins + ' phút') + '</title>' +
            '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + barW.toFixed(1) + '" height="' + Math.max(2, h) + '" rx="' + Math.min(5, barW / 2).toFixed(1) + '" fill="#3B82C4" opacity="' + (mins > 0 ? '0.88' : '0.16') + '"></rect>' +
            (mins > 0 && range <= 14 ? '<text x="' + cx.toFixed(1) + '" y="' + (y - 5) + '" text-anchor="middle" font-size="10.5" fill="var(--muted)" font-family="var(--font-mono)">' + mins + 'p</text>' : '') +
            (showLbl ? '<text x="' + cx.toFixed(1) + '" y="191" text-anchor="middle" font-size="10.5" fill="var(--muted)">' + escapeHtml(d.label) + '</text>' : '') +
          '</g>';
        }).join('');

        // 5. Weekday Distribution Chart (T2-CN)
        const maxWd = Math.max(10, Math.max.apply(null, weekdays.map(function (w) { return w.total; })));
        const wdSlot = 480 / 7;
        const wdBarsSvg = weekdays.map(function (w, i) {
          const cx = 42 + i * wdSlot + wdSlot / 2;
          const bw = 38;
          const h = Math.round((w.total / maxWd) * 135);
          const y = 165 - h;
          return '<g>' +
            '<title>' + escapeHtml(w.label + ': ' + w.total + ' câu (' + w.days + ' ngày, TB ' + w.avg + ' câu/ngày)') + '</title>' +
            '<rect x="' + (cx - bw / 2).toFixed(1) + '" y="' + y + '" width="' + bw + '" height="' + Math.max(3, h) + '" rx="7" fill="' + (w.total === maxWd && w.total > 0 ? 'var(--p)' : '#8E6CB5') + '" opacity="' + (w.total > 0 ? '0.88' : '0.18') + '"></rect>' +
            (w.total > 0 ? '<text x="' + cx.toFixed(1) + '" y="' + (y - 6) + '" text-anchor="middle" font-size="11" fill="var(--muted)" font-family="var(--font-mono)">' + w.total + '</text>' : '') +
            '<text x="' + cx.toFixed(1) + '" y="188" text-anchor="middle" font-size="12" font-weight="600" fill="var(--muted)">' + w.label + '</text>' +
          '</g>';
        }).join('');

        // 6. Donut Chart + Course Breakdown
        const donutR = 54;
        const donutC = 2 * Math.PI * donutR;
        const donutDash = (Math.min(100, summary.completionRate) / 100) * donutC;
        const courseRows = AppState.data.courses.map(function (c) {
          const st = UIEngine.getCourseStats(c);
          return '<div>' +
            '<div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:5px;gap:8px">' +
              '<span style="font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + escapeHtml(c.name) + '</span>' +
              '<span class="tabular-nums" style="color:var(--muted);flex:none">' + st.completed + '/' + st.total + ' (' + st.pct + '%)</span>' +
            '</div>' +
            '<div class="bar"><i style="width:' + st.pct + '%"></i></div>' +
          '</div>';
        }).join('');

        // 7. Accuracy Distribution Histogram
        const totalBucketCount = buckets.reduce(function (s, b) { return s + b.count; }, 0);
        const bucketsHtml = '<div class="acc-dist-list">' + buckets.map(function (b) {
          const pct = totalBucketCount ? Math.round((b.count / totalBucketCount) * 100) : 0;
          return '<div class="acc-dist-row">' +
            '<div class="acc-dist-meta"><strong><span class="acc-dist-dot" style="background:' + b.color + '"></span>' + b.label + '</strong><span class="tabular-nums" style="color:var(--muted)">' + b.count + ' câu (' + pct + '%)</span></div>' +
            '<div class="acc-dist-bar"><i style="width:' + pct + '%;background:' + b.color + '"></i></div>' +
          '</div>';
        }).join('') + '</div>';

        const wrongHtml = topWrong.length > 0
          ? '<div style="display:flex;flex-wrap:wrap;gap:8px">' + topWrong.map(function (p) {
              return '<button class="vocab-action-btn" data-speak-word="' + escapeHtml(p[0]) + '">' +
                renderSvgIcon('volume-2', { width: 14, height: 14 }) +
                '<span>' + escapeHtml(p[0]) + ' · ' + p[1] + ' lần</span>' +
              '</button>';
            }).join('') + '</div>'
          : '<p style="font-size:14px;color:var(--muted)">Chưa có dữ liệu từ viết sai.</p>';

        const accDisplay = summary.avgAccuracy !== null ? summary.avgAccuracy + '%' : '-';
        const firstAccText = summary.avgFirstAccuracy !== null ? 'Đúng lần đầu TB: ' + summary.avgFirstAccuracy + '%' : 'Chưa có câu kiểm tra';
        const bestWd = weekdays.reduce(function (best, cur) { return cur.total > best.total ? cur : best; }, { label: '-', total: 0 });
        const cmp = StatisticsEngine.getWeekComparison();
        const bestHabit = HabitBuilder.bestThisWeek();
        const sentBadge = cmp.sentDeltaPct === null
          ? '<span class="stats-delta is-up">Mới</span>'
          : (cmp.sentDeltaPct > 0
            ? '<span class="stats-delta is-up">+' + cmp.sentDeltaPct + '%</span>'
            : (cmp.sentDeltaPct < 0
              ? '<span class="stats-delta is-down">' + cmp.sentDeltaPct + '%</span>'
              : '<span class="stats-delta">0%</span>'));
        const accBadge = cmp.accDelta === null
          ? ''
          : '<span class="stats-delta ' + (cmp.accDelta > 0 ? 'is-up' : (cmp.accDelta < 0 ? 'is-down' : '')) + '">' + (cmp.accDelta > 0 ? '+' : '') + cmp.accDelta + '%</span>';
        const timeBadge = cmp.timeDelta === 0
          ? '<span class="stats-delta">0p</span>'
          : '<span class="stats-delta ' + (cmp.timeDelta > 0 ? 'is-up' : 'is-down') + '">' + (cmp.timeDelta > 0 ? '+' : '') + cmp.timeDelta + 'p</span>';
        const cmpStripHtml =
          '<div class="stats-cmp-strip">' +
            '<span class="stats-cmp-label">' + renderSvgIcon('bar-chart-3', { width: 14, height: 14 }) + ' So với tuần trước</span>' +
            '<div class="stats-cmp-items">' +
              '<span class="stats-cmp-item"><strong>' + cmp.cur.sentences + '</strong> câu ' + sentBadge + '</span>' +
              (cmp.cur.avgAcc !== null ? '<span class="stats-cmp-item">Độ chính xác <strong>' + cmp.cur.avgAcc + '%</strong> ' + accBadge + '</span>' : '') +
              '<span class="stats-cmp-item">Thời gian <strong>' + cmp.cur.timeMin + 'p</strong> ' + timeBadge + '</span>' +
            '</div>' +
            (bestHabit ? '<span class="stats-cmp-best" title="' + escapeHtml(bestHabit.title) + '">🔥 Giữ tốt nhất: ' + escapeHtml(bestHabit.title) + ' (' + bestHabit.count + '/7)</span>' : '') +
          '</div>';

        return '' +
          headerHtml +
          '<div class="stats-kpi-grid">' +
            '<div class="kpi-card"><div class="stats-kpi-top"><div class="kpi-label">Chuỗi & Hôm nay</div><span class="stats-kpi-icon">' + renderSvgIcon('flame', { width: 16, height: 16 }) + '</span></div><div class="kpi-value tabular-nums">' + summary.streak + ' ngày</div><div class="kpi-sub">Hôm nay: ' + summary.todayPracticed + ' / ' + dailyGoal + ' câu</div></div>' +
            '<div class="kpi-card"><div class="stats-kpi-top"><div class="kpi-label">Câu đã luyện / Lượt nộp</div><span class="stats-kpi-icon">' + renderSvgIcon('check-square', { width: 16, height: 16 }) + '</span></div><div class="kpi-value tabular-nums">' + summary.practicedTotal + ' / ' + summary.attemptsTotal + '</div><div class="kpi-sub">Hoàn thành ' + summary.completedSentences + ' câu</div></div>' +
            '<div class="kpi-card"><div class="stats-kpi-top"><div class="kpi-label">Độ chính xác TB</div><span class="stats-kpi-icon">' + renderSvgIcon('target', { width: 16, height: 16 }) + '</span></div><div class="kpi-value tabular-nums">' + accDisplay + '</div><div class="kpi-sub">' + firstAccText + '</div></div>' +
            '<div class="kpi-card"><div class="stats-kpi-top"><div class="kpi-label">Tổng thời gian học</div><span class="stats-kpi-icon">' + renderSvgIcon('clock', { width: 16, height: 16 }) + '</span></div><div class="kpi-value tabular-nums">' + formatHoursMinutes(summary.totalTimeSec) + '</div><div class="kpi-sub">TB ' + summary.avgReplays + ' lượt nghe · ' + summary.vocabCount + ' từ</div></div>' +
          '</div>' +

          cmpStripHtml +

          '<section class="hm-card">' +
            '<div class="hm-head">' +
              '<div><h3>Bản đồ nhiệt luyện tập (20 tuần)</h3><p>Di chuột vào từng ô để xem số câu, độ chính xác và thời gian học</p></div>' +
              '<div class="hm-summary">' +
                '<span class="hm-stat">Ngày hoạt động <strong>' + hm.activeDays + '</strong></span>' +
                '<span class="hm-stat">Chuỗi dài nhất <strong>' + hm.longestStreak + ' ngày</strong></span>' +
                '<span class="hm-stat">Tổng câu <strong>' + hm.totalSentences + '</strong></span>' +
              '</div>' +
            '</div>' +
            '<div class="hm-scroll"><div class="hm-board">' +
              hmMonthsHtml +
              '<div class="hm-body">' +
                '<div class="hm-dow-col"><span>T2</span><span></span><span>T4</span><span></span><span>T6</span><span></span><span>CN</span></div>' +
                hmGridHtml +
              '</div>' +
            '</div></div>' +
            '<div class="hm-foot">' +
              '<span>Mục tiêu ngày: <strong>' + dailyGoal + ' câu</strong></span>' +
              '<div class="hm-legend"><span>Ít</span><div class="hm-cell" data-lv="0"></div><div class="hm-cell" data-lv="1"></div><div class="hm-cell" data-lv="2"></div><div class="hm-cell" data-lv="3"></div><div class="hm-cell" data-lv="4"></div><span>Nhiều</span></div>' +
            '</div>' +
          '</section>' +

          '<div class="stats-range-bar">' +
            '<h2>Xu hướng theo thời gian</h2>' +
            '<div class="stats-range-switch" role="group" aria-label="Chọn khoảng thời gian">' +
              [7, 14, 30].map(function (r) {
                return '<button type="button" class="stats-range-btn ' + (range === r ? 'is-active' : '') + '" data-stats-range="' + r + '">' + r + ' ngày</button>';
              }).join('') +
            '</div>' +
          '</div>' +

          '<div class="charts-grid">' +
            '<div class="stats-chart-card">' +
              '<div class="stats-chart-head"><div><h3>Số câu luyện mỗi ngày</h3><p>Đường nét đứt là mục tiêu ' + dailyGoal + ' câu/ngày</p></div><span class="stats-chart-pill">' + days.reduce(function (s, d) { return s + d.sentences; }, 0) + ' câu</span></div>' +
              '<svg class="chart-svg" viewBox="0 0 540 205">' +
                '<line x1="36" y1="30" x2="526" y2="30" stroke="var(--line)" stroke-dasharray="4 4"></line>' +
                '<line x1="36" y1="100" x2="526" y2="100" stroke="var(--line)" stroke-dasharray="4 4"></line>' +
                '<line x1="36" y1="' + goalY + '" x2="526" y2="' + goalY + '" stroke="var(--gold)" stroke-width="1.5" stroke-dasharray="5 4"></line>' +
                '<line x1="36" y1="170" x2="526" y2="170" stroke="var(--line)"></line>' +
                '<text x="30" y="34" text-anchor="end" font-size="10.5" fill="var(--muted)">' + maxSent + '</text>' +
                '<text x="30" y="104" text-anchor="end" font-size="10.5" fill="var(--muted)">' + Math.round(maxSent / 2) + '</text>' +
                '<text x="30" y="174" text-anchor="end" font-size="10.5" fill="var(--muted)">0</text>' +
                barsSvg +
              '</svg>' +
            '</div>' +
            '<div class="stats-chart-card">' +
              '<div class="stats-chart-head"><div><h3>Xu hướng độ chính xác</h3><p>Tỷ lệ chính xác trung bình theo ngày</p></div><span class="stats-chart-pill">' + (rangeAvgAcc !== null ? ('TB ' + rangeAvgAcc + '%') : '-') + '</span></div>' +
              '<svg class="chart-svg" viewBox="0 0 540 205">' +
                '<defs><linearGradient id="stats-acc-grad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--p)" stop-opacity="0.26"/><stop offset="100%" stop-color="var(--p)" stop-opacity="0.02"/></linearGradient></defs>' +
                '<line x1="36" y1="30" x2="526" y2="30" stroke="var(--line)" stroke-dasharray="4 4"></line>' +
                '<line x1="36" y1="100" x2="526" y2="100" stroke="var(--line)" stroke-dasharray="4 4"></line>' +
                '<line x1="36" y1="170" x2="526" y2="170" stroke="var(--line)"></line>' +
                '<text x="30" y="34" text-anchor="end" font-size="10.5" fill="var(--muted)">100%</text>' +
                '<text x="30" y="104" text-anchor="end" font-size="10.5" fill="var(--muted)">50%</text>' +
                '<text x="30" y="174" text-anchor="end" font-size="10.5" fill="var(--muted)">0%</text>' +
                avgLineSvg + polyLine + dotsSvg +
              '</svg>' +
            '</div>' +
            '<div class="stats-chart-card">' +
              '<div class="stats-chart-head"><div><h3>Thời gian học mỗi ngày</h3><p>Tổng số phút luyện tập trong ' + range + ' ngày</p></div><span class="stats-chart-pill">' + totalRangeMin + ' phút</span></div>' +
              '<svg class="chart-svg" viewBox="0 0 540 205">' +
                '<line x1="36" y1="30" x2="526" y2="30" stroke="var(--line)" stroke-dasharray="4 4"></line>' +
                '<line x1="36" y1="100" x2="526" y2="100" stroke="var(--line)" stroke-dasharray="4 4"></line>' +
                '<line x1="36" y1="170" x2="526" y2="170" stroke="var(--line)"></line>' +
                '<text x="30" y="34" text-anchor="end" font-size="10.5" fill="var(--muted)">' + maxMin + 'p</text>' +
                '<text x="30" y="104" text-anchor="end" font-size="10.5" fill="var(--muted)">' + Math.round(maxMin / 2) + 'p</text>' +
                '<text x="30" y="174" text-anchor="end" font-size="10.5" fill="var(--muted)">0</text>' +
                timeBarsSvg +
              '</svg>' +
            '</div>' +
            '<div class="stats-chart-card">' +
              '<div class="stats-chart-head"><div><h3>Ngày học hiệu quả nhất</h3><p>Tổng hợp số câu theo thứ trong tuần</p></div><span class="stats-chart-pill">' + (bestWd.total > 0 ? ('Đỉnh: ' + bestWd.label) : '-') + '</span></div>' +
              '<svg class="chart-svg" viewBox="0 0 540 205">' +
                '<line x1="36" y1="30" x2="526" y2="30" stroke="var(--line)" stroke-dasharray="4 4"></line>' +
                '<line x1="36" y1="98" x2="526" y2="98" stroke="var(--line)" stroke-dasharray="4 4"></line>' +
                '<line x1="36" y1="165" x2="526" y2="165" stroke="var(--line)"></line>' +
                '<text x="30" y="34" text-anchor="end" font-size="10.5" fill="var(--muted)">' + maxWd + '</text>' +
                '<text x="30" y="102" text-anchor="end" font-size="10.5" fill="var(--muted)">' + Math.round(maxWd / 2) + '</text>' +
                '<text x="30" y="169" text-anchor="end" font-size="10.5" fill="var(--muted)">0</text>' +
                wdBarsSvg +
              '</svg>' +
            '</div>' +
          '</div>' +

          '<div class="two-col-grid">' +
            '<div class="stats-chart-card">' +
              '<div class="stats-chart-head"><div><h3>Tiến độ khóa học</h3><p>Tỷ lệ hoàn thành trên toàn bộ kho bài nghe</p></div></div>' +
              '<div class="stats-donut-layout">' +
                '<div class="stats-donut-box">' +
                  '<svg viewBox="0 0 140 140" width="140" height="140" style="transform:rotate(-90deg)">' +
                    '<circle cx="70" cy="70" r="' + donutR + '" fill="none" stroke="var(--surface-subtle)" stroke-width="14"></circle>' +
                    '<circle cx="70" cy="70" r="' + donutR + '" fill="none" stroke="var(--p)" stroke-width="14" stroke-linecap="round" stroke-dasharray="' + donutDash.toFixed(1) + ' ' + donutC.toFixed(1) + '"></circle>' +
                  '</svg>' +
                  '<div class="stats-donut-center"><strong>' + summary.completionRate + '%</strong><small>hoàn thành</small></div>' +
                '</div>' +
                '<div style="display:flex;flex-direction:column;gap:11px;min-width:0;width:100%">' + courseRows + '</div>' +
              '</div>' +
            '</div>' +
            '<div class="stats-chart-card">' +
              '<div class="stats-chart-head"><div><h3>Phân bổ độ chính xác</h3><p>Số lượng câu theo từng mức điểm gần nhất</p></div><span class="stats-chart-pill">' + totalBucketCount + ' câu</span></div>' +
              bucketsHtml +
            '</div>' +
          '</div>' +

          HabitBuilder.renderTodayQuickCard() +

          '<div class="stats-chart-card">' +
            '<div class="stats-chart-head"><div><h3>Các từ thường xuyên viết sai</h3><p>Bấm vào từng từ để nghe lại phát âm chuẩn</p></div></div>' +
            wrongHtml +
          '</div>';
      };

      UIEngine.renderSettingsGroupsHTML = function (compact) {
        const s = AppState.settings;
        const voiceOpts = AudioEngine.voiceOptions();

        const toggleRow = function (key, title, desc) {
          return '<div class="setting-row">' +
            '<div><div class="setting-title">' + title + '</div><div class="setting-desc">' + desc + '</div></div>' +
            '<label class="switch"><input type="checkbox" data-setting-toggle="' + key + '" ' + (s[key] ? 'checked' : '') + ' /><span class="switch-slider"></span></label>' +
          '</div>';
        };

        const activeMode = s.theme === 'dark' ? 'dark' : 'light';
        const activeColor = SettingsManager.getValidColorTheme(s.colorTheme);
        const themeGroup =
          '<div class="theme-picker-card">' +
            '<div class="theme-picker-top">' +
              '<div><h3>1. Chủ đề & màu sắc</h3><p>Chọn bảng màu trung tính dịu mắt, áp dụng đồng bộ cho toàn bộ trang và các board.</p></div>' +
              '<div class="theme-mode-switch" role="group" aria-label="Chế độ sáng tối">' +
                '<button type="button" class="theme-mode-btn ' + (activeMode === 'light' ? 'active' : '') + '" data-theme-mode-pick="light" aria-pressed="' + (activeMode === 'light') + '">' + renderSvgIcon('sun', { width: 14, height: 14 }) + '<span>Sáng</span></button>' +
                '<button type="button" class="theme-mode-btn ' + (activeMode === 'dark' ? 'active' : '') + '" data-theme-mode-pick="dark" aria-pressed="' + (activeMode === 'dark') + '">' + renderSvgIcon('moon', { width: 14, height: 14 }) + '<span>Tối</span></button>' +
              '</div>' +
            '</div>' +
            '<div class="theme-palette-grid">' +
              COLOR_THEMES.map(function (t) {
                const colors = activeMode === 'dark' ? t.dark : t.light;
                const isActive = activeColor === t.id;
                return '<button type="button" class="theme-swatch-card ' + (isActive ? 'active' : '') + '" data-color-theme-pick="' + t.id + '" aria-pressed="' + isActive + '">' +
                  '<div class="theme-swatch-preview" style="background:' + colors[0] + '">' +
                    '<div class="theme-swatch-board" style="background:' + colors[1] + '">' +
                      '<span class="theme-swatch-dot" style="background:' + colors[2] + '"></span>' +
                      '<span class="theme-swatch-line" style="background:' + colors[2] + '"></span>' +
                    '</div>' +
                  '</div>' +
                  '<div class="theme-swatch-meta">' +
                    '<span><strong>' + escapeHtml(t.name) + '</strong><small>' + escapeHtml(t.desc) + '</small></span>' +
                    '<span class="theme-swatch-check">' + renderSvgIcon('check', { width: 12, height: 12 }) + '</span>' +
                  '</div>' +
                '</button>';
              }).join('') +
            '</div>' +
          '</div>';

        const audioGroup =
          '<div class="card" style="padding:20px">' +
            '<h3 style="font-size:16px;margin-bottom:12px">' + (compact ? '1.' : '2.') + ' Âm thanh (Audio)</h3>' +
            '<div class="setting-row">' +
              '<div><div class="setting-title">Giọng phát âm</div><div class="setting-desc">Chọn giọng tiếng Anh có sẵn trên trình duyệt hoặc thiết bị.</div></div>' +
              '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
                '<select class="select-input" data-setting-select="voiceURI" style="max-width:275px">' + voiceOpts + '</select>' +
                '<button id="voice-preview-btn" class="btn btn-outline btn-sm" title="Nghe thử giọng đọc hiện tại">' + renderSvgIcon('volume-2', { width: 15, height: 15 }) + '<span>Nghe thử</span></button>' +
              '</div>' +
            '</div>' +
            '<div class="setting-row">' +
              '<div><div class="setting-title">Tốc độ phát âm: <span id="rate-display" class="mono">' + Number(s.rate).toFixed(2) + 'x</span></div><div class="setting-desc">Điều chỉnh từ 0.50x đến 1.50x</div></div>' +
              '<input type="range" min="0.5" max="1.5" step="0.05" value="' + s.rate + '" data-setting-range="rate" style="width:160px;accent-color:var(--p)" />' +
            '</div>' +
            '<div class="setting-row">' +
              '<div><div class="setting-title">Cao độ giọng (Pitch): <span id="pitch-display" class="mono">' + Number(s.pitch || 1.0).toFixed(2) + '</span></div><div class="setting-desc">Điều chỉnh tông giọng từ 0.70 đến 1.30</div></div>' +
              '<input type="range" min="0.7" max="1.3" step="0.05" value="' + (s.pitch || 1.0) + '" data-setting-range="pitch" style="width:160px;accent-color:var(--p)" />' +
            '</div>' +
            '<div class="setting-row">' +
              '<div><div class="setting-title">Khoảng nghỉ lặp câu: <span id="repeat-delay-display" class="mono">' + Number(s.repeatDelayMs || 650) + 'ms</span></div><div class="setting-desc">Thời gian nghỉ giữa các lần tự động phát lặp</div></div>' +
              '<input type="range" min="300" max="2000" step="50" value="' + (s.repeatDelayMs || 650) + '" data-setting-range="repeatDelayMs" style="width:160px;accent-color:var(--p)" />' +
            '</div>' +
            '<div class="setting-row">' +
              '<div><div class="setting-title">Số lần phát tự động mỗi lượt</div><div class="setting-desc">Áp dụng khi chuyển sang câu mới</div></div>' +
              '<select class="select-input" data-setting-number="autoPlayCount">' +
                '<option value="1" ' + (Number(s.autoPlayCount) === 1 ? 'selected' : '') + '>1 lần</option>' +
                '<option value="2" ' + (Number(s.autoPlayCount) === 2 ? 'selected' : '') + '>2 lần</option>' +
                '<option value="3" ' + (Number(s.autoPlayCount) === 3 ? 'selected' : '') + '>3 lần</option>' +
                '<option value="0" ' + (Number(s.autoPlayCount) === 0 ? 'selected' : '') + '>Lặp liên tục</option>' +
              '</select>' +
            '</div>' +
            toggleRow('autoPlay', 'Tự động phát âm khi chuyển câu', 'Phát audio ngay khi chuyển sang câu tiếp theo') +
          '</div>';

        const learningGroup =
          '<div class="card" style="padding:20px">' +
            '<h3 style="font-size:16px;margin-bottom:12px">' + (compact ? '2.' : '3.') + ' Trải nghiệm học tập</h3>' +
            '<div class="setting-row">' +
              '<div><div class="setting-title">Mục tiêu câu mỗi ngày: <span id="daily-goal-display" class="mono">' + Number(s.dailyGoal || 20) + ' câu</span></div><div class="setting-desc">Theo dõi tiến độ hằng ngày ở Trang chủ</div></div>' +
              '<input type="range" min="5" max="200" step="5" value="' + (s.dailyGoal || 20) + '" data-setting-range="dailyGoal" style="width:160px;accent-color:var(--p)" />' +
            '</div>' +
            toggleRow('revealAfterWrong', 'Hiện đáp án đầy đủ ngay khi sai', 'Nếu tắt, câu không có phân tích ngữ pháp chỉ báo lỗi để bạn tự sửa.') +
            toggleRow('ignoreCase', 'Bỏ qua chữ hoa, chữ thường', 'Chấp nhận đáp án không phân biệt hoa/thường') +
            toggleRow('strictMode', 'Kiểm tra nghiêm ngặt dấu câu', 'Bắt buộc đúng chính xác dấu câu và viết hoa') +
            toggleRow('showGrammarAnalysis', 'Phân tích & ghi chú ngữ pháp', 'Hiện các cụm S/V/O và ghi chú giáo viên ngay sau khi kiểm tra câu.') +
            toggleRow('highlightVocabulary', 'Làm nổi bật từ vựng trọng tâm', 'Hiển thị các từ và cụm từ cần ghi nhớ sau khi kiểm tra.') +
            toggleRow('liveFeedback', 'Phản hồi tức thời khi đang gõ', 'Đánh dấu đỏ ngay nếu ký tự đang gõ lệch đáp án') +
            toggleRow('allowPaste', 'Cho phép dán văn bản (Paste)', 'Cho phép Ctrl+V vào ô nhập đáp án') +
            toggleRow('autoNext', 'Tự động chuyển câu khi đúng', 'Tự chuyển khi đúng 100%; câu có phân tích ngữ pháp sẽ chờ bạn đọc và bấm Tiếp tục') +
            toggleRow('showTranslation', 'Hiển thị nghĩa tiếng Việt mặc định', 'Luôn hiện nghĩa tiếng Việt trong màn hình luyện nghe') +
            toggleRow('autoSave', 'Tự động lưu tiến độ', 'Ghi nhớ tiến độ để bạn có thể tiếp tục học trên thiết bị này.') +
          '</div>';

        if (compact) return audioGroup + learningGroup;

        const appearanceGroup =
          '<div class="card" style="padding:20px">' +
            '<h3 style="font-size:16px;margin-bottom:12px">4. Hiển thị</h3>' +
            toggleRow('showShortcuts', 'Hiển thị nhãn phím tắt trên nút', 'Hiện [Ctrl], [Alt], [Esc], [Enter] trên thanh điều khiển') +
          '</div>';

        const shortcutsGroup =
          '<div class="card" style="padding:20px">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">' +
              '<h3 style="font-size:16px">5. Phím tắt</h3>' +
              '<button id="reset-shortcuts-btn" class="btn btn-outline btn-sm">Khôi phục mặc định</button>' +
            '</div>' +
            this.renderShortcutsListHTML(true) +
          '</div>';

        const lastSyncLabel = AppState.data.lastSyncAt
          ? new Date(AppState.data.lastSyncAt).toLocaleString('vi-VN')
          : 'Chưa đồng bộ trực tuyến';

        const dataGroup =
          '<div class="card" style="padding:20px">' +
            '<h3 style="font-size:16px;margin-bottom:6px">6. Quản lý dữ liệu</h3>' +
            '<p style="font-size:13px;color:var(--muted);margin-bottom:12px">Lần cập nhật dữ liệu gần nhất: <strong>' + escapeHtml(lastSyncLabel) + '</strong></p>' +
            '<div class="setting-row" style="margin-bottom:12px">' +
              '<div><div class="setting-title">Khi khôi phục bản sao lưu</div><div class="setting-desc">Chọn gộp vào tiến độ hiện tại hoặc ghi đè toàn bộ</div></div>' +
              '<select id="import-mode-select" class="select-input">' +
                '<option value="merge" ' + (AppState.ui.importMode === 'merge' ? 'selected' : '') + '>Gộp (Merge)</option>' +
                '<option value="overwrite" ' + (AppState.ui.importMode === 'overwrite' ? 'selected' : '') + '>Ghi đè (Overwrite)</option>' +
              '</select>' +
            '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:10px">' +
              (AppState.data.validation?.length?'<div class="hen-data-note" role="status">'+AppState.data.validation.map(escapeHtml).join('<br>')+'</div>':'')+
              '<button id="data-refresh-sheets" class="btn btn-primary btn-sm">' + renderSvgIcon('refresh-cw', { width: 15, height: 15 }) + '<span>Làm mới dữ liệu</span></button>' +
              '<button id="data-export-json" class="btn btn-outline btn-sm">' + renderSvgIcon('download', { width: 15, height: 15 }) + '<span>Tải bản sao lưu</span></button>' +
              '<label class="btn btn-outline btn-sm" style="cursor:pointer">' + renderSvgIcon('upload', { width: 15, height: 15 }) + '<span>Khôi phục tiến độ</span><input id="data-import-json" type="file" accept=".json,application/json" style="display:none" /></label>' +
              '<button id="data-reset-all" class="btn btn-danger btn-sm">' + renderSvgIcon('trash-2', { width: 15, height: 15 }) + '<span>Xóa lịch sử học tập</span></button>' +
            '</div>' +
          '</div>';

        if(compact)return themeGroup + audioGroup + learningGroup + appearanceGroup + shortcutsGroup + dataGroup;
        const groups={appearance:themeGroup+appearanceGroup,audio:audioGroup,learning:learningGroup,shortcuts:shortcutsGroup,data:dataGroup};
        const tabs=[['appearance','Giao diện'],['audio','Âm thanh'],['learning','Học tập'],['shortcuts','Phím tắt'],['data','Dữ liệu']];
        return '<div class="hen2-setting-shell"><div class="hen2-tabs" role="group" aria-label="Nhóm cài đặt">'+tabs.map(([k,l])=>'<button class="'+(Hen2.settingsTab===k?'active':'')+'" aria-pressed="'+(Hen2.settingsTab===k)+'" data-hen2-setting="'+k+'">'+l+'</button>').join('')+'</div><div class="hen2-setting-panels">'+groups[Hen2.settingsTab]+'</div></div>';
      };

      UIEngine.renderSettingsView = function () {
        return '' +
          '<div class="section-header">' +
            '<div>' +
              '<h1 style="font-size:26px;font-weight:700">Cài đặt</h1>' +
              '<p class="section-subtitle">Tùy chỉnh giọng đọc, trải nghiệm nghe chép, phím tắt và sao lưu dữ liệu</p>' +
            '</div>' +
          '</div>' +
          '<div class="hs-settings-layout" style="display:flex;flex-direction:column;gap:20px;max-width:860px">' +
            this.renderSettingsGroupsHTML(false) +
          '</div>';
      };

      UIEngine.renderShortcutsListHTML = function (editable) {
        const labels = {
          playAudio: 'Phát âm / nghe lại',
          checkAnswer: 'Kiểm tra đáp án / Tiếp tục',
          revealAnswer: 'Hiện hoặc ẩn đáp án',
          retrySentence: 'Làm lại câu hiện tại',
          nextSentence: 'Câu tiếp theo',
          prevSentence: 'Câu trước đó',
          hint: 'Gợi ý từ hiện tại',
          slowAudio: 'Phát chậm 0.75x',
          toggleAutoNext: 'Bật / tắt Auto Next',
          toggleTranslation: 'Hiện hoặc ẩn nghĩa tiếng Việt',
          toggleBookmark: 'Lưu câu hiện tại',
          togglePause: 'Tạm dừng bài học',
          toggleFocus: 'Focus mode'
        };
        const sc = AppState.settings.shortcuts || DEFAULT_SHORTCUTS;
        return Object.keys(labels).map(function (k) {
          return '<div class="setting-row">' +
            '<div class="setting-title">' + labels[k] + '</div>' +
            (editable
              ? '<button class="kbd-key" style="padding:6px 12px;font-size:12px;cursor:pointer" data-rebind-shortcut="' + k + '" title="Bấm để đổi phím tắt">' + escapeHtml(sc[k]) + '</button>'
              : '<span class="kbd-key" style="padding:5px 10px;font-size:12px">' + escapeHtml(sc[k]) + '</span>') +
          '</div>';
        }).join('');
      };

      UIEngine.openQuickSettings = function () {
        const modal = document.getElementById('settings-modal');
        document.getElementById('settings-modal-body').innerHTML = this.renderSettingsGroupsHTML(true);
        modal.classList.remove('hidden');
        refreshIcons();
      };

      UIEngine.openShortcutsModal = function () {
        const modal = document.getElementById('shortcuts-modal');
        document.getElementById('shortcuts-modal-body').innerHTML = this.renderShortcutsListHTML(false);
        modal.classList.remove('hidden');
        refreshIcons();
      };

      UIEngine.openDrawer = function () {
        const drawer = document.getElementById('sentence-drawer');
        const grid = document.getElementById('drawer-grid');
        const txt = document.getElementById('drawer-progress-text');
        const s = AppState.session;
        const doneCount = s.sentences.filter(sent => DictationEngine.hasAttempt(sent.id)).length;
        txt.textContent = 'Đã làm hoặc xem đáp án ' + doneCount + '/' + s.sentences.length + ' câu';

        grid.innerHTML = s.sentences.map(function (sent, idx) {
          const c = s.checked[sent.id];
          let cls = '';
          if (idx === s.sentenceIndex) cls = 'current';
          else if (c && c.result) cls = c.result.isPerfect ? 'correct' : 'wrong';
          return '<button class="num-cell ' + cls + '" data-jump-sentence="' + idx + '">' + (idx + 1) + '</button>';
        }).join('');

        drawer.classList.remove('hidden');
      };

      UIEngine.openLightbox = function (src) {
        const box = document.getElementById('image-lightbox');
        document.getElementById('lightbox-img').src = src;
        box.classList.remove('hidden');
      };

      /* Phase 4 - reusable response model; test profiles only change presentation. */
      const QuestionEngine=__createQuestionEngine({get normalizeImageUrl(){return normalizeImageUrl}});

      const ExerciseUI=__createExerciseUI({get AppState(){return AppState},get Router(){return Router},get showToast(){return showToast},get ImmersiveUI(){return ImmersiveUI},get renderSvgIcon(){return renderSvgIcon},get escapeHtml(){return escapeHtml},get ClassAccess(){return ClassAccess},get StorageService(){return StorageService},get QuestionEngine(){return QuestionEngine},get UIEngine(){return UIEngine},get HS6Navigation(){return HS6Navigation},get henSearch(){return henSearch},get StudyUI(){return StudyUI},get formatDuration(){return formatDuration},get AudioEngine(){return AudioEngine},get showConfirm(){return showConfirm},get extractEnglishVocab(){return extractEnglishVocab},get FlashcardEngine(){return FlashcardEngine},get splitVocabGloss(){return splitVocabGloss},get VocabularyEngine(){return VocabularyEngine},get ContentGuard(){return ContentGuard},get LCLearning(){return LCLearning}});

      /* Study hub, dynamic Dictation catalog, and Classes. */
      /* Personal study board - planning and focus timer, stored locally (no class data). */
      const FocusMinimal={
        active:false,prior:null,appWasInert:false,
        open(){
          if(this.active||AppState.currentView!=='focus')return;
          const app=document.getElementById('app');
          this.prior=document.activeElement;this.appWasInert=!!app?.inert;this.active=true;
          const layer=document.createElement('div');layer.id='hs-focus-minimal';layer.setAttribute('role','dialog');layer.setAttribute('aria-modal','true');layer.setAttribute('aria-label','Đồng hồ tập trung tối giản');
          layer.innerHTML='<button type="button" id="hs-focus-minimal-clock" title="Bấm để trở lại giao diện đầy đủ (Esc)" aria-label="Thoát đồng hồ tối giản">'+formatDuration(StudyPlanner.timerRemaining())+'</button>';
          document.body.appendChild(layer);document.body.classList.add('hs-focus-minimal');
          if(app)app.inert=true;
          layer.addEventListener('click',()=>this.close());
          layer.querySelector('button').focus({preventScroll:true});
        },
        tick(){if(!this.active)return;if(AppState.currentView!=='focus'){this.close(false);return;}const b=document.getElementById('hs-focus-minimal-clock');if(b)b.textContent=formatDuration(StudyPlanner.timerRemaining());},
        close(restore=true){
          if(!this.active)return;this.active=false;
          document.getElementById('hs-focus-minimal')?.remove();document.body.classList.remove('hs-focus-minimal');
          const app=document.getElementById('app');if(app)app.inert=this.appWasInert;
          if(restore&&AppState.currentView==='focus'){const target=this.prior?.isConnected?this.prior:document.querySelector('[data-focus-minimal]');target?.focus?.({preventScroll:true});}
          this.prior=null;
        },
        bind(){
          document.addEventListener('click',e=>{if(e.target.closest('[data-focus-minimal]'))this.open();});
          document.addEventListener('keydown',e=>{if(!this.active)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();this.close();}else if(e.key==='Tab'){e.preventDefault();document.getElementById('hs-focus-minimal-clock')?.focus();}},true);
        }
      };
      const StudyPlanner=__createStudyPlanner({get StorageService(){return StorageService},get todayISO(){return todayISO},get AppState(){return AppState},get UIEngine(){return UIEngine},get showConfirm(){return showConfirm},get StudyUI(){return StudyUI},get ExerciseUI(){return ExerciseUI},get Router(){return Router},get showToast(){return showToast},get HabitBuilder(){return HabitBuilder},get FocusMinimal(){return FocusMinimal},get FlashcardEngine(){return FlashcardEngine},get formatDuration(){return formatDuration},get escapeHtml(){return escapeHtml},get Hen5(){return Hen5},get ImmersiveUI(){return ImmersiveUI},get Hen4(){return Hen4}});

      /* Editorial inline SVG artwork pool for Dictation course cards */
      const CourseArt=__createCourseArt({get StorageService(){return StorageService},get UIEngine(){return UIEngine},get showToast(){return showToast},get escapeHtml(){return escapeHtml}});

      function henSearch(v){return String(v||'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase().trim();}
      const StudyUI=__createStudyUI({get renderSvgIcon(){return renderSvgIcon},get escapeHtml(){return escapeHtml},get HS6Navigation(){return HS6Navigation},get UIEngine(){return UIEngine},get extractCourseLevel(){return extractCourseLevel},get CourseArt(){return CourseArt},get AppState(){return AppState},get LearnerMessages(){return LearnerMessages},get StatisticsEngine(){return StatisticsEngine},get StorageService(){return StorageService},get findSentenceMeta(){return findSentenceMeta},get ReviewEngine(){return ReviewEngine},get FlashcardEngine(){return FlashcardEngine},get StudyPlanner(){return StudyPlanner},get formatHoursMinutes(){return formatHoursMinutes},get henSearch(){return henSearch},get Hen37(){return Hen37},get ExerciseUI(){return ExerciseUI},get ClassAccess(){return ClassAccess}});
      const originalCourseDetail=UIEngine.renderCourseDetail;
      UIEngine.renderCourseDetail=function(){
        const html=originalCourseDetail.call(this);
        const switcher=`<div class="study-list-switch" style="justify-content:flex-end;margin-bottom:12px" role="group" aria-label="Cách xem bài học"><button class="btn btn-outline btn-sm ${StudyUI.lessonLayout==='trail'?'active':''}" data-lesson-layout="trail" aria-pressed="${StudyUI.lessonLayout==='trail'}">${StudyUI.icon('layers',15)} Lộ trình</button><button class="btn btn-outline btn-sm ${StudyUI.lessonLayout==='list'?'active':''}" data-lesson-layout="list" aria-pressed="${StudyUI.lessonLayout==='list'}">${StudyUI.icon('list',15)} Danh sách</button></div>`;
        if(html.includes('<div class="road-board">'))return html.replace('<div class="road-board">',switcher+'<div class="road-board">');
        return html.replace('<div class="lesson-list">',switcher+'<div class="lesson-list">');
      };
      const originalVocab=VocabularyEngine.getAllItems;
      VocabularyEngine.getAllItems=function(){const known=new Set(ClassAccess.knownPrivate()),allowed=new Set(AppState.data.courses.map(c=>c.id));return originalVocab.call(this).filter(v=>!v.courseId||!known.has(v.courseId)||allowed.has(v.courseId));};
      function bindStudyEvents(){
        document.addEventListener('click',e=>{
          const t=e.target.closest('[data-study-mode],[data-study-status],[data-lesson-layout],[data-study-category],[data-leave-class],[data-adm-open],[data-adm-close],[data-adm-format],[data-adm-copy]');if(!t)return;
          if(t.hasAttribute('data-study-mode')){StudyUI.mode=t.getAttribute('data-study-mode');UIEngine.render();}
          else if(t.hasAttribute('data-study-status')){StudyUI.status=t.getAttribute('data-study-status')||'all';UIEngine.render();}
          else if(t.hasAttribute('data-lesson-layout')){StudyUI.lessonLayout=t.getAttribute('data-lesson-layout');UIEngine.render();}
          else if(t.hasAttribute('data-study-category')){StudyUI.category=t.getAttribute('data-study-category');StudyUI.skill='ALL';UIEngine.render();}
          else if(t.hasAttribute('data-leave-class')){const id=t.getAttribute('data-leave-class');showConfirm('Rời lớp học?','Bạn cần nhập lại mã lớp để truy cập nội dung. Tiến độ cá nhân được giữ lại.',()=>ClassAccess.leave(id),'Rời lớp');}
          else if(t.hasAttribute('data-adm-open')){
            const id=t.getAttribute('data-adm-open');
            StudyUI.admOpen=StudyUI.admOpen===id?null:id;
            UIEngine.render();
            if(StudyUI.admOpen){const box=document.getElementById('adm-composer');if(box)box.scrollIntoView({behavior:'smooth',block:'nearest'});}
          }
          else if(t.hasAttribute('data-adm-close')){StudyUI.admOpen=null;UIEngine.render();}
          else if(t.hasAttribute('data-adm-format')){StudyUI.admFormat=t.getAttribute('data-adm-format')||'1–1';UIEngine.render();}
          else if(t.hasAttribute('data-adm-copy')){
            const prog=StudyUI.ADMISSION_PROGRAMS.find(p=>p.id===StudyUI.admOpen);
            if(!prog)return;
            const msg=StudyUI.buildAdmissionMessage(prog,StudyUI.admFormat,StudyUI.admGoal);
            if(navigator.clipboard&&navigator.clipboard.writeText){
              navigator.clipboard.writeText(msg).then(()=>showToast('Đã sao chép','Nội dung tư vấn đã sẵn sàng để gửi giáo viên.','success')).catch(()=>showToast('Không thể sao chép','Bạn hãy bôi đen đoạn nội dung phía trên để sao chép.','warning'));
            }else{
              showToast('Chưa hỗ trợ sao chép tự động','Bạn hãy bôi đen đoạn nội dung phía trên để sao chép.','warning');
            }
          }
        });
        document.addEventListener('input',e=>{
          if(e.target&&e.target.id==='adm-goal-input'){
            StudyUI.admGoal=e.target.value;
            const prog=StudyUI.ADMISSION_PROGRAMS.find(p=>p.id===StudyUI.admOpen);
            const prev=document.getElementById('adm-preview-text');
            if(prog&&prev)prev.textContent=StudyUI.buildAdmissionMessage(prog,StudyUI.admFormat,StudyUI.admGoal);
          }
        });
        document.addEventListener('change',e=>{if(e.target.id==='study-level-filter'){StudyUI.level=e.target.value;UIEngine.render();}if(e.target.id==='study-skill-filter'){StudyUI.skill=e.target.value;UIEngine.render();}});
        document.addEventListener('submit',e=>{if(e.target.id!=='class-enrollment-form')return;e.preventDefault();const input=document.getElementById('class-enrollment-key');if(input&&input.value.trim()&&!input.disabled)ClassAccess.join(input.value.trim());});
        // Revalidate issued grants periodically, without resetting an active workspace.
        setInterval(async()=>{if(!ClassAccess.available()||ClassAccess.pending||!(AppState.data.classes||[]).length)return;const before=(AppState.data.classes||[]).map(c=>c.id).join('|');await DataService.load(false);const after=(AppState.data.classes||[]).map(c=>c.id).join('|');if(before!==after&&AppState.currentView!=='dictation')UIEngine.render();},120000);
      }


      /* =========================================
         15. KEYBOARD SHORTCUTS & EVENT LISTENERS
      ========================================= */
      const ShortcutManager = {
        listeningKeyFor: null,
        soloCandidate: null,
        comboUsed: false,
        formatCombo(e) {
          if (e.key === 'Control' || e.key === 'Alt' || e.key === 'Shift') return e.key;
          const parts = [];
          if (e.ctrlKey) parts.push('Control');
          if (e.altKey) parts.push('Alt');
          if (e.shiftKey) parts.push('Shift');
          const keyName = e.key.length === 1 ? e.key.toLowerCase() : e.key;
          parts.push(keyName);
          return parts.join('+');
        },
        isAnyModalOpen() {
          const ids = ['settings-modal', 'shortcuts-modal', 'confirm-modal', 'sentence-drawer', 'image-lightbox'];
          return ids.some(function (id) {
            const el = document.getElementById(id);
            return el && !el.classList.contains('hidden');
          });
        },
        isNonDictationInput(target) {
          if (!target) return false;
          if (target.id === 'sentence-note-input' || target.id === 'global-search-input') return true;
          if (target.tagName === 'TEXTAREA' && target.id !== 'expert-dictation-input') return true;
          if (target.tagName === 'INPUT' && target.id !== 'smart-master-input') return true;
          return false;
        },
        init() {
          const self = this;
          document.addEventListener('keydown', function (e) {
            if (e.isComposing || e.keyCode === 229) return;

            // Rebinding shortcut in Settings
            if (self.listeningKeyFor) {
              e.preventDefault();
              const combo = self.formatCombo(e);
              AppState.settings.shortcuts[self.listeningKeyFor] = combo;
              StorageService.saveSettings();
              self.listeningKeyFor = null;
              showToast('Đã cập nhật phím tắt', 'Phím mới: ' + combo);
              UIEngine.render();
              return;
            }

            if (e.key === 'Escape') {
              const ids = ['image-lightbox', 'confirm-modal', 'shortcuts-modal', 'settings-modal', 'sentence-drawer'];
              for (let i = 0; i < ids.length; i++) {
                const m = document.getElementById(ids[i]);
                if (m && !m.classList.contains('hidden')) {
                  m.classList.add('hidden');
                  return;
                }
              }
            }

            if (e.key === 'Control' || e.key === 'Alt') {
              if (!e.repeat) {
                self.soloCandidate = e.key;
                self.comboUsed = false;
              }
              return;
            }

            if (self.soloCandidate) {
              self.comboUsed = true;
            }

            if (AppState.currentView !== 'dictation') return;
            if (self.isAnyModalOpen()) return;
            if (self.isNonDictationInput(e.target)) return;

            const sc = Object.assign({}, DEFAULT_SHORTCUTS, AppState.settings.shortcuts || {});
            const pressed = self.formatCombo(e);

            if (AppState.ui.groupReview && typeof DictationGroupReview !== 'undefined') {
              if(e.target.closest?.('.grv-item[role=button]')&&(e.key==='Enter'||e.key===' ' )&&!e.target.closest('button')){e.preventDefault();DictationGroupReview.selectOption(Number(e.target.closest('.grv-item').dataset.grvIdx));return;}
              if (e.key === 'Enter' || pressed === sc.nextSentence) {
                if (e.target && e.target.closest && e.target.closest('button, summary, select, a')) return;
                e.preventDefault();
                DictationGroupReview.continue();
                return;
              }
              if (pressed === sc.prevSentence) {
                e.preventDefault();
                DictationGroupReview.backToLastSentence();
                return;
              }
              // Do not invoke normal dictation hint/check/typing shortcuts while reviewing a group.
              if(e.key==='Escape'){DictationGroupReview.stopSeq();AudioEngine.stop();}
              return;
            }

            if (pressed === sc.checkAnswer && !e.shiftKey) {
              if (e.target && e.target.closest && e.target.closest('button, summary, select, a')) return;
              e.preventDefault();
              const primaryBtn = document.getElementById('dock-primary-btn');
              if (primaryBtn && primaryBtn.getAttribute('data-primary-mode') === 'next') {
                DictationEngine.nextSentence();
              } else {
                DictationEngine.checkCurrentAnswer();
              }
            } else if (pressed === sc.retrySentence) {
              e.preventDefault();
              DictationEngine.retryCurrentSentence();
            } else if (pressed === sc.nextSentence) {
              e.preventDefault();
              DictationEngine.nextSentence();
            } else if (pressed === sc.prevSentence) {
              e.preventDefault();
              DictationEngine.prevSentence();
            } else if (pressed === sc.hint) {
              e.preventDefault();
              HintEngine.applyNextHint();
            } else if (pressed === sc.slowAudio) {
              e.preventDefault();
              AudioEngine.slowReplay();
            } else if (pressed === sc.toggleAutoNext) {
              e.preventDefault();
              SettingsManager.updateSetting('autoNext', !AppState.settings.autoNext);
            } else if (pressed === sc.toggleTranslation) {
              e.preventDefault();
              SettingsManager.updateSetting('showTranslation', !AppState.settings.showTranslation);
            } else if (pressed === sc.toggleBookmark) {
              e.preventDefault();
              const sent = DictationEngine.getCurrentSentence();
              if (sent) ReviewEngine.toggleBookmark(sent.id);
            } else if (pressed === sc.togglePause) {
              e.preventDefault();
              TimerManager.togglePause();
            } else if (pressed === sc.toggleFocus) {
              e.preventDefault();
              AppState.focusMode = !AppState.focusMode;
              document.body.classList.toggle('focus-mode', AppState.focusMode);
              UIEngine.renderWorkspaceTopbarOnly();
            }
          });

          document.addEventListener('keyup', function (e) {
            if (AppState.currentView !== 'dictation') return;
            if (self.listeningKeyFor) return;
            if (self.isAnyModalOpen()) return;
            if (self.isNonDictationInput(e.target)) return;
            if (e.key !== 'Control' && e.key !== 'Alt') return;
            if (self.soloCandidate === e.key && !self.comboUsed) {
              const sc = Object.assign({}, DEFAULT_SHORTCUTS, AppState.settings.shortcuts || {});
              if (e.key === sc.playAudio) {
                e.preventDefault();
                AudioEngine.speakSentence(false);
              } else if (e.key === sc.revealAnswer) {
                e.preventDefault();
                DictationEngine.toggleRevealAnswer();
              }
            }
            self.soloCandidate = null;
            self.comboUsed = false;
          });
        }
      };

      function bindGlobalEvents() {
        // Sidebar toggle & Theme & Header Settings
        document.getElementById('sidebar-toggle-btn').addEventListener('click', function () {
          if(window.innerWidth<=600){Router.navigate('more');return;}
          AppState.settings.sidebarCollapsed = !AppState.settings.sidebarCollapsed;
          StorageService.saveSettings();
          UIEngine.updateNavActiveStates();
        });
        document.getElementById('theme-toggle-btn').addEventListener('click', function () {
          SettingsManager.toggleTheme();
          if (AppState.currentView === 'courses' || AppState.currentView === 'home' || AppState.currentView === 'settings') {
            UIEngine.render();
          }
        });
        document.getElementById('header-settings-btn').addEventListener('click', function () {
          Router.navigate('settings');
        });
        document.getElementById('brand-home-link').addEventListener('click', function (e) {
          e.preventDefault();
          Router.navigate('home');
        });

        // Global Search
        const searchInput = document.getElementById('global-search-input');
        const searchDrop = document.getElementById('global-search-dropdown');
        searchInput.addEventListener('input', function () {
          const q = henSearch(searchInput.value);
          if (!q) {
            searchDrop.style.display = 'none';
            searchDrop.innerHTML = '';
            return;
          }
          if(AppState.data.source==='loading'){searchDrop.innerHTML='<div style="padding:12px">Đang tải bài học…</div>';searchDrop.style.display='block';return;}
          const matches = [];
          AppState.data.courses.forEach(function (c) {
            if (henSearch(c.name).indexOf(q) !== -1) {
              matches.push({ type: 'course', courseId: c.id, title: c.name, sub: c.totalLessons + ' bài học · ' + c.totalSentences + ' câu' });
            }
            c.lessons.forEach(function (l) {
              if (henSearch(l.name).indexOf(q) !== -1) {
                matches.push({ type: 'lesson', courseId: c.id, lessonId: l.id, title: l.name, sub: c.name + ' · ' + l.totalSentences + ' câu' });
              }
            });
          });
          if (matches.length === 0) {
            searchDrop.innerHTML = '<div style="padding:12px;font-size:13px;color:var(--muted)">Không tìm thấy kết quả phù hợp.</div>';
          } else {
            searchDrop.innerHTML = matches.slice(0, 10).map(function (m) {
              return '<button class="search-item" data-search-type="' + m.type + '" data-course-id="' + escapeHtml(m.courseId) + '" data-lesson-id="' + escapeHtml(m.lessonId || '') + '">' +
                '<div><div class="search-item-title">' + escapeHtml(m.title) + '</div><div class="search-item-sub">' + escapeHtml(m.sub) + '</div></div>' +
                '<span style="color:var(--muted);display:inline-flex">' + renderSvgIcon('arrow-up-right', { width: 15, height: 15 }) + '</span>' +
              '</button>';
            }).join('');
          }
          searchDrop.style.display = 'block';
        });
        document.addEventListener('click', function (e) {
          if (!e.target.closest('.header-search-wrap')) {
            searchDrop.style.display = 'none';
          }
        });

        // Modals & Drawer close handlers
        document.getElementById('drawer-close-btn').addEventListener('click', function () {
          document.getElementById('sentence-drawer').classList.add('hidden');
        });
        document.getElementById('sentence-drawer').addEventListener('click', function (e) {
          if (e.target.id === 'sentence-drawer') e.target.classList.add('hidden');
        });
        ['settings-modal-close', 'settings-modal-done'].forEach(function (id) {
          document.getElementById(id).addEventListener('click', function () {
            document.getElementById('settings-modal').classList.add('hidden');
          });
        });
        ['shortcuts-modal-close', 'shortcuts-modal-done'].forEach(function (id) {
          document.getElementById(id).addEventListener('click', function () {
            document.getElementById('shortcuts-modal').classList.add('hidden');
          });
        });
        document.getElementById('lightbox-close').addEventListener('click', function () {
          document.getElementById('image-lightbox').classList.add('hidden');
        });
        document.getElementById('image-lightbox').addEventListener('click', function (e) {
          if (e.target.id === 'image-lightbox') e.target.classList.add('hidden');
        });

        // Mobile virtual keyboard visibility toggle
        function updateKeyboardBodyClass() {
          const isMobile = window.innerWidth <= 600;
          const active = document.activeElement;
          const isDictInput = active && (active.id === 'smart-master-input' || active.id === 'expert-dictation-input');
          const vv = window.visualViewport;
          const shrunk = vv ? (window.innerHeight - vv.height > 150) : false;
          document.body.classList.toggle('keyboard-open', !!(isMobile && (shrunk || isDictInput)));
        }
        if (window.visualViewport) {
          window.visualViewport.addEventListener('resize', updateKeyboardBodyClass);
        }
        document.addEventListener('focusin', updateKeyboardBodyClass);
        document.addEventListener('focusout', function () {
          setTimeout(updateKeyboardBodyClass, 60);
        });

        // Persist elapsed learning time & active session before page close/reload
        window.addEventListener('pagehide', function () {
          if (AppState.session.sentences && AppState.session.sentences.length > 0) {
            const deltaSec = Math.max(0, (AppState.session.elapsedTime || 0) - (AppState.session.lastRecordedTime || 0));
            if (deltaSec > 0) {
              StatisticsEngine.recordTime(deltaSec);
              AppState.session.lastRecordedTime = AppState.session.elapsedTime || 0;
            }
            StorageService.flushSaveActiveSession();
          }
        });

        // Delegated Click Handlers across App
        document.addEventListener('click', function (e) {
          const target = e.target;

          const searchItem = target.closest('[data-search-type]');
          if (searchItem) {
            searchDrop.style.display = 'none';
            searchInput.value = '';
            const t = searchItem.getAttribute('data-search-type');
            const cId = searchItem.getAttribute('data-course-id');
            const lId = searchItem.getAttribute('data-lesson-id');
            if (t === 'course') Router.navigate('course-detail', { courseId: cId });
            else DictationEngine.startLesson(cId, lId, true);
            return;
          }

          const routeEl = target.closest('[data-route]');
          if (routeEl) {
            Router.navigate(routeEl.getAttribute('data-route'));
            return;
          }

          const openCourseBtn = target.closest('[data-open-course]') || target.closest('.course-card[data-course-id]');
          if (openCourseBtn) {
            const cId = openCourseBtn.getAttribute('data-open-course') || openCourseBtn.getAttribute('data-course-id');
            Router.navigate('course-detail', { courseId: cId });
            return;
          }

          const startLessonBtn = target.closest('[data-start-lesson]');
          if (startLessonBtn) {
            const parts = startLessonBtn.getAttribute('data-start-lesson').split('|');
            DictationEngine.startLesson(parts[0], parts[1], parts[2] === '1');
            return;
          }

          const lFilterBtn = target.closest('[data-lesson-filter]');
          if (lFilterBtn) {
            AppState.courseFilter = lFilterBtn.getAttribute('data-lesson-filter');
            UIEngine.render();
            return;
          }

          const jumpBtn = target.closest('[data-jump-sentence]');
          if (jumpBtn) {
            document.getElementById('sentence-drawer').classList.add('hidden');
            DictationEngine.goToSentence(Number(jumpBtn.getAttribute('data-jump-sentence')));
            return;
          }

          const speedPill = target.closest('[data-quick-rate]');
          if (speedPill) {
            const r = Number(speedPill.getAttribute('data-quick-rate'));
            SettingsManager.updateSetting('rate', r);
            const rateDisp = document.getElementById('rate-display');
            if (rateDisp) rateDisp.textContent = r.toFixed(2) + 'x';
            return;
          }

          const segmentEl = target.closest('[data-speak-segment]');
          if (segmentEl) {
            AudioEngine.speak(segmentEl.getAttribute('data-speak-segment'), {repeats:1});
            return;
          }
          const speakWordEl = target.closest('[data-speak-word]');
          if (speakWordEl) {
            AudioEngine.speakVocab(speakWordEl.getAttribute('data-speak-word'));
            return;
          }

          const saveVocabBtn = target.closest('[data-save-vocab]');
          if (saveVocabBtn) {
            const sent = DictationEngine.getCurrentSentence();
            if (sent) VocabularyEngine.toggleSave(sent, saveVocabBtn.getAttribute('data-save-vocab'));
            return;
          }

          const reviewTabBtn = target.closest('[data-review-tab]');
          if (reviewTabBtn) {
            AppState.reviewTab = reviewTabBtn.getAttribute('data-review-tab');
            UIEngine.render();
            return;
          }

          const startRevBtn = target.closest('[data-start-review]');
          if (startRevBtn) {
            ReviewEngine.startReviewSession(startRevBtn.getAttribute('data-start-review'));
            return;
          }

          const toggleBmBtn = target.closest('[data-toggle-bookmark]');
          if (toggleBmBtn) {
            ReviewEngine.toggleBookmark(toggleBmBtn.getAttribute('data-toggle-bookmark'));
            return;
          }

          const rmMistakeBtn = target.closest('[data-remove-mistake]');
          if (rmMistakeBtn) {
            ReviewEngine.removeMistake(rmMistakeBtn.getAttribute('data-remove-mistake'));
            return;
          }

          const vTabBtn = target.closest('[data-vocab-tab]');
          if (vTabBtn) {
            AppState.vocabTab = vTabBtn.getAttribute('data-vocab-tab');
            UIEngine.render();
            return;
          }

          const vFilterBtn = target.closest('[data-vocab-filter]');
          if (vFilterBtn) {
            AppState.vocabFilter = vFilterBtn.getAttribute('data-vocab-filter');
            UIEngine.render();
            return;
          }

          const vSheetBtn = target.closest('[data-vocab-toggle-sheet]');
          if (vSheetBtn) {
            const raw = vSheetBtn.getAttribute('data-vocab-toggle-sheet') || '';
            const sepIdx = raw.indexOf('||');
            if (sepIdx !== -1) {
              const sId = raw.slice(0, sepIdx);
              const phrase = raw.slice(sepIdx + 2);
              const meta = findSentenceMeta(sId);
              if (meta) VocabularyEngine.toggleSave(meta.sentence, phrase);
            }
            return;
          }

          const vMasterBtn = target.closest('[data-vocab-mastered]');
          if (vMasterBtn) {
            VocabularyEngine.toggleMastered(vMasterBtn.getAttribute('data-vocab-mastered'));
            return;
          }

          const vDelBtn = target.closest('[data-vocab-delete]');
          if (vDelBtn) {
            VocabularyEngine.remove(vDelBtn.getAttribute('data-vocab-delete'));
            return;
          }

          const fcSrcBtn = target.closest('[data-fc-source]');
          if (fcSrcBtn) {
            AppState.vocabTab = fcSrcBtn.getAttribute('data-fc-source');
            AppState.flashcardIndex = 0;
            AppState.flashcardFlipped = false;
            UIEngine.render();
            return;
          }

          if (target.closest('#flashcard-card') && !target.closest('button')) {
            AppState.flashcardFlipped = !AppState.flashcardFlipped;
            UIEngine.render();
            return;
          }

          const rebindBtn = target.closest('[data-rebind-shortcut]');
          if (rebindBtn) {
            ShortcutManager.listeningKeyFor = rebindBtn.getAttribute('data-rebind-shortcut');
            rebindBtn.textContent = 'Nhấn phím mới...';
            return;
          }

          const themeModeBtn = target.closest('[data-theme-mode-pick]');
          if (themeModeBtn) {
            SettingsManager.updateSetting('theme', themeModeBtn.getAttribute('data-theme-mode-pick'));
            return;
          }

          const colorThemeBtn = target.closest('[data-color-theme-pick]');
          if (colorThemeBtn) {
            SettingsManager.updateSetting('colorTheme', colorThemeBtn.getAttribute('data-color-theme-pick'));
            return;
          }

          const lightboxEl = target.closest('[data-lightbox-src]');
          if (lightboxEl) {
            UIEngine.openLightbox(lightboxEl.getAttribute('data-lightbox-src'));
            return;
          }

          const emptyActionBtn = target.closest('[data-empty-action]');
          if (emptyActionBtn) {
            const act = emptyActionBtn.getAttribute('data-empty-action');
            if (act === 'refresh-data') DataService.load(true);
            else if (act === 'clear-course-search') { AppState.courseSearch = ''; StudyUI.level='all'; StudyUI.status='all'; StudyUI.courseTrack='all'; StudyUI.courseOrder='sheet'; UIEngine.render(); }
            else if (act === 'clear-lesson-filter') { AppState.courseFilter = 'all'; AppState.lessonSearch = ''; UIEngine.render(); }
            else if (act === 'switch-vocab-all') { AppState.vocabTab = 'all'; UIEngine.render(); }
            else if (act === 'go-courses') Router.navigate('courses');
            return;
          }

          // Direct ID actions
          const btnEl = target.closest('button');
          if (!btnEl) return;
          switch (btnEl.id) {
            case 'ws-back-btn':
              Router.navigate(AppState.session.courseId ? 'course-detail' : 'home');
              break;
            case 'ws-drawer-btn':
              UIEngine.openDrawer();
              break;
            case 'ws-pause-btn':
              TimerManager.togglePause();
              break;
            case 'ws-quick-settings-btn':
            case 'dock-speed-btn':
              UIEngine.openQuickSettings();
              break;
            case 'ws-shortcuts-btn':
              UIEngine.openShortcutsModal();
              break;
            case 'ws-focus-btn':
              AppState.focusMode = !AppState.focusMode;
              document.body.classList.toggle('focus-mode', AppState.focusMode);
              UIEngine.renderWorkspaceTopbarOnly();
              break;
            case 'stage-listen-pill':
            case 'ws-waveform':
            case 'dock-play-btn':
            case 'fb-speak-sentence':
              AudioEngine.speakSentence(false);
              break;
            case 'stage-slow-btn':
              AudioEngine.slowReplay();
              break;
            case 'stage-stop-audio-btn':
              AudioEngine.stop();
              break;
            case 'dock-toggle-trans':
              SettingsManager.updateSetting('showTranslation', !AppState.settings.showTranslation);
              break;
            case 'dock-hint-btn':
              HintEngine.applyNextHint();
              break;
            case 'dock-bookmark-btn': {
              const s = DictationEngine.getCurrentSentence();
              if (s) ReviewEngine.toggleBookmark(s.id);
              break;
            }
            case 'dock-note-btn': {
              const s = DictationEngine.getCurrentSentence();
              if (!s) break;
              AppState.ui.noteOpenFor = AppState.ui.noteOpenFor === s.id ? null : s.id;
              UIEngine.updateNoteBoxDOM();
              UIEngine.updateDockDOM();
              if (AppState.ui.noteOpenFor) {
                const ni = document.getElementById('sentence-note-input');
                if (ni) ni.focus();
              }
              break;
            }
            case 'note-close-btn':
              AppState.ui.noteOpenFor = null;
              UIEngine.updateNoteBoxDOM();
              UIEngine.updateDockDOM();
              break;
            case 'dock-autonext-btn':
              SettingsManager.updateSetting('autoNext', !AppState.settings.autoNext);
              break;
            case 'dock-reveal-btn':
            case 'fb-reveal-btn':
              DictationEngine.toggleRevealAnswer();
              break;
            case 'dock-retry-btn':
            case 'fb-retry-btn':
              DictationEngine.retryCurrentSentence();
              break;
            case 'dock-primary-btn':
              if (btnEl.getAttribute('data-primary-mode') === 'next') {
                DictationEngine.nextSentence();
              } else {
                DictationEngine.checkCurrentAnswer();
              }
              break;
            case 'dock-prev-btn':
              DictationEngine.prevSentence();
              break;
            case 'dock-next-btn':
              DictationEngine.nextSentence();
              break;
            case 'daily-goal-dec':
              SettingsManager.updateSetting('dailyGoal', Math.max(5, Number(AppState.settings.dailyGoal || 20) - 5));
              break;
            case 'daily-goal-inc':
              SettingsManager.updateSetting('dailyGoal', Math.min(200, Number(AppState.settings.dailyGoal || 20) + 5));
              break;
            case 'cp-start-btn': {
              const cfg = AppState.customPracticeConfig;
              let pool = UIEngine.getCustomPracticePool(cfg);
              if (pool.length === 0) break;
              if (cfg.shuffle) {
                pool = pool.slice();
                for (let i = pool.length - 1; i > 0; i--) {
                  const j = Math.floor(Math.random() * (i + 1));
                  const tmp = pool[i];
                  pool[i] = pool[j];
                  pool[j] = tmp;
                }
              }
              const picked = pool.slice(0, Math.max(5, Number(cfg.count || 15)));
              DictationEngine.startSession({
                mode: 'custom',
                title: 'Luyện tập tùy chỉnh',
                subtitle: 'Phiên tùy chỉnh · ' + picked.length + ' câu',
                sentences: picked
              });
              break;
            }
            case 'fc-prev-btn':
              AppState.flashcardIndex = Math.max(0, (AppState.flashcardIndex || 0) - 1);
              AppState.flashcardFlipped = false;
              UIEngine.render();
              break;
            case 'fc-next-btn':
              AppState.flashcardIndex = (AppState.flashcardIndex || 0) + 1;
              AppState.flashcardFlipped = false;
              UIEngine.render();
              break;
            case 'fc-shuffle-btn': {
              const myItems = VocabularyEngine.getAllItems();
              const sheetItems = VocabularyEngine.getAllSheetVocab();
              const useMy = (AppState.vocabTab || 'my') === 'my' && myItems.length > 0;
              const deckLen = (useMy ? myItems : sheetItems).length;
              if (deckLen > 1) {
                let nextIdx = AppState.flashcardIndex || 0;
                while (nextIdx === (AppState.flashcardIndex || 0)) {
                  nextIdx = Math.floor(Math.random() * deckLen);
                }
                AppState.flashcardIndex = nextIdx;
              }
              AppState.flashcardFlipped = false;
              UIEngine.render();
              break;
            }
            case 'res-review-wrong-btn': {
              const wrongs = AppState.session.sentences.filter(function (sent) {
                const c = AppState.session.checked[sent.id];
                return !c || c.revealed || c.everRevealed || c.firstAccuracy !== 100 || (c.firstHintsUsed??c.hintsUsed)>0;
              });
              DictationEngine.startSession({
                mode: 'mistakes',
                title: 'Ôn tập câu chưa đúng lần đầu',
                subtitle: AppState.session.title,
                sentences: wrongs
              });
              break;
            }
            case 'res-retry-lesson-btn':
              if (AppState.session.courseId && AppState.session.lessonId) {
                DictationEngine.startLesson(AppState.session.courseId, AppState.session.lessonId, false);
              } else {
                DictationEngine.startSession({
                  mode: AppState.session.mode,
                  title: AppState.session.title,
                  subtitle: AppState.session.subtitle,
                  sentences: AppState.session.sentences
                });
              }
              break;
            case 'vocab-practice-btn':
              VocabularyEngine.startVocabPractice(AppState.vocabTab === 'all');
              break;
            case 'vocab-export-csv':
              VocabularyEngine.exportCSV();
              break;
            case 'voice-preview-btn':
              AudioEngine.speak('Welcome to Henglish Study. Let’s make learning English a little easier, one day at a time.', { repeats: 1 });
              break;
            case 'reset-shortcuts-btn':
              AppState.settings.shortcuts = Object.assign({}, DEFAULT_SHORTCUTS);
              StorageService.saveSettings();
              showToast('Đã khôi phục phím tắt mặc định');
              UIEngine.render();
              break;
            case 'data-refresh-sheets':
              DataService.load(true);
              break;
            case 'data-export-json': {
              const json = StorageService.exportAllJSON();
              const blob = new Blob([json], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'henglish_backup_' + todayISO() + '.json';
              a.click();
              URL.revokeObjectURL(url);
              showToast('Đã sao lưu tiến độ', 'Bản sao lưu đã được tải xuống.');
              break;
            }
            case 'data-reset-all':
              showConfirm(
                'Xóa toàn bộ lịch sử học tập?',
                'Hành động này sẽ xóa tiến độ, câu đã lưu, từ vựng và thống kê trên trình duyệt này. Bạn nên tải bản sao lưu trước khi xóa.',
                function () {
                  StorageService.resetAllData();
                  showToast('Đã xóa dữ liệu học tập');
                  UIEngine.render();
                },
                'Xóa dữ liệu'
              );
              break;
          }
        });

        // Delegated Change / Input Handlers
        document.addEventListener('change', function (e) {
          const t = e.target;
          if (t.id === 'difficulty-select') {
            DictationEngine.setDifficulty(t.value);
          } else if (t.id === 'lesson-sort-select') {
            AppState.courseSort = t.value;
            UIEngine.render();
          } else if (t.id === 'vocab-course-select') {
            AppState.vocabCourseFilter = t.value;
            UIEngine.render();
          } else if (t.id === 'cp-course-select') {
            AppState.customPracticeConfig.courseId = t.value;
            UIEngine.render();
          } else if (t.id === 'cp-source-select') {
            AppState.customPracticeConfig.source = t.value;
            UIEngine.render();
          } else if (t.id === 'cp-shuffle-toggle') {
            AppState.customPracticeConfig.shuffle = t.checked;
            UIEngine.render();
          } else if (t.id === 'import-mode-select') {
            AppState.ui.importMode = t.value;
          } else if (t.hasAttribute('data-setting-toggle')) {
            SettingsManager.updateSetting(t.getAttribute('data-setting-toggle'), t.checked);
          } else if (t.hasAttribute('data-setting-select')) {
            SettingsManager.updateSetting(t.getAttribute('data-setting-select'), t.value);
          } else if (t.hasAttribute('data-setting-number')) {
            SettingsManager.updateSetting(t.getAttribute('data-setting-number'), Number(t.value));
          } else if (t.id === 'data-import-json' && t.files && t.files[0]) {
            const reader = new FileReader();
            reader.onload = function (ev) {
              try {
                StorageService.importAllJSON(ev.target.result, AppState.ui.importMode || 'merge');
                SettingsManager.applyTheme();
                showToast('Đã khôi phục dữ liệu', 'Tiến độ học tập của bạn đã được nhập thành công.');
                UIEngine.render();
              } catch (err) {
                showToast('Chưa thể khôi phục tiến độ', 'Hãy chọn bản sao lưu được tải xuống từ HENGLISH STUDY.', 'error');
              }
            };
            reader.readAsText(t.files[0]);
            t.value = '';
          }
        });

        document.addEventListener('input', function (e) {
          const t = e.target;
          if (t.hasAttribute('data-setting-range')) {
            const key = t.getAttribute('data-setting-range');
            const val = Number(t.value);
            SettingsManager.updateSetting(key, val);
            if (key === 'rate') {
              const el = document.getElementById('rate-display');
              if (el) el.textContent = val.toFixed(2) + 'x';
            } else if (key === 'pitch') {
              const el = document.getElementById('pitch-display');
              if (el) el.textContent = val.toFixed(2);
            } else if (key === 'repeatDelayMs') {
              const el = document.getElementById('repeat-delay-display');
              if (el) el.textContent = val + 'ms';
            } else if (key === 'dailyGoal') {
              const el = document.getElementById('daily-goal-display');
              if (el) el.textContent = val + ' câu';
            }
          } else if (t.id === 'cp-count-range') {
            AppState.customPracticeConfig.count = Number(t.value);
            const lbl = document.getElementById('cp-count-label');
            if (lbl) lbl.textContent = t.value + ' câu';
          } else if (t.id === 'sentence-note-input') {
            const s = DictationEngine.getCurrentSentence();
            if (s) {
              AppState.notes[s.id] = t.value;
              StorageService.saveNotes();
            }
          } else if (t.id === 'courses-filter-input') {
            AppState.courseSearch = t.value;
            UIEngine.render();
            const el = document.getElementById('courses-filter-input');
            if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
          } else if (t.id === 'lesson-search-input') {
            AppState.lessonSearch = t.value;
            UIEngine.render();
            const el = document.getElementById('lesson-search-input');
            if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
          } else if (t.id === 'vocab-search-input') {
            AppState.vocabSearch = t.value;
            UIEngine.render();
            const el = document.getElementById('vocab-search-input');
            if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
          }
        });
      }

      /* =========================================
         16. APPLICATION INITIALIZATION
      ========================================= */
      /* HENGLISH UI/UX 2.0 - local review, visual learning and session analytics */
      /* Review playlist: recover from missing end events and retry one failed sentence. */
      function followPlaybackRow(row,activeCheck){
        if(!row)return;
        requestAnimationFrame(()=>{
          if(!row.isConnected || (activeCheck && !activeCheck()))return;
          const rect=row.getBoundingClientRect();
          const header=document.getElementById('global-header');
          const controls=document.querySelector('.hen2-review-controls');
          const nav=document.querySelector('.mobile-nav');
          let top=16,bottom=window.innerHeight-20;
          for(const el of [header,controls]){
            if(!el || !el.getClientRects().length)continue;
            const style=getComputedStyle(el),r=el.getBoundingClientRect();
            if(['sticky','fixed'].includes(style.position)&&r.top<bottom&&r.bottom>0){
              if(el===header||r.top<=top+100)top=Math.max(top,r.bottom+12);
            }
          }
          if(nav&&nav.getClientRects().length&&getComputedStyle(nav).position==='fixed'){
            const r=nav.getBoundingClientRect();if(r.top>top&&r.top<bottom)bottom=r.top-12;
          }
          const usable=Math.max(100,bottom-top);
          const long=rect.height>usable;
          if(long ? (rect.top>=bottom-60||rect.top<top-8) : (rect.top<top||rect.bottom>bottom)){
            const behavior=window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';
            row.scrollIntoView({behavior,block:long?'start':'center',inline:'nearest'});
          }
        });
      }
      const ReviewPlayback=__createReviewPlayback({get AppState(){return AppState},get AudioEngine(){return AudioEngine}});
      const Hen2=__createHen2({get renderSvgIcon(){return renderSvgIcon},get AppState(){return AppState},get StorageService(){return StorageService},get UIEngine(){return UIEngine},get escapeHtml(){return escapeHtml},get CourseArt(){return CourseArt},get formatDuration(){return formatDuration},get StudyUI(){return StudyUI},get showToast(){return showToast},get Router(){return Router},get findSentenceMeta(){return findSentenceMeta},get Hen3(){return Hen3},get splitVocabGloss(){return splitVocabGloss},get GrammarAnalysis(){return GrammarAnalysis},get normalizeImageUrl(){return normalizeImageUrl},get ReviewPlayback(){return ReviewPlayback},get AudioEngine(){return AudioEngine},get followPlaybackRow(){return followPlaybackRow},get henSearch(){return henSearch},get Hen37(){return Hen37},get DictationEngine(){return DictationEngine},get VocabularyEngine(){return VocabularyEngine},get FlashcardEngine(){return FlashcardEngine}});
      // Preserve the existing router and study engines; upgrade the presentation and route handling.
      const hen2Route=Router.navigate.bind(Router);
      Router.navigate=function(view,params){
        Hen2.remember();const before=AppState.currentView;if(before==='lesson-review'&&view!=='lesson-review')Hen2.stop();
        if(view==='course-detail'){
          const id=params?.courseId||AppState.currentCourse?.id;if(id){params={...(params||{}),courseId:id};}
        }
        const result=hen2Route(view,params);
        if(AppState.currentView==='course-detail'){
          const saved=Hen2.lessonFilters[AppState.currentCourse?.id];if(saved){AppState.lessonSearch=saved.search||'';AppState.courseFilter=saved.filter||'all';AppState.courseSort=saved.sort||'sheet';StudyUI.lessonLayout=saved.layout||'trail';UIEngine.render();}
        }
        Hen2.restoreScroll();return result;
      };
      const hen2Start=DictationEngine.startSession.bind(DictationEngine);
      DictationEngine.startSession=function(config){Hen2.remember();if(AppState.currentView==='lesson-review')Hen2.stop();if(config.courseId&&config.lessonId)Hen2.touch(config.courseId,config.lessonId);return hen2Start(config);};
      const hen2Finish=DictationEngine.finishSession.bind(DictationEngine);
      DictationEngine.finishSession=function(){if(!AppState.session.isCompleted)Hen2.record(AppState.session);return hen2Finish();};
      UIEngine.renderCourseDetail=function(){const c=AppState.currentCourse;return (c?'<div class="h5-detail-fav">'+Hen5.favoriteButton(c.id)+'</div>':'')+Hen2.lessonPage();};
      UIEngine.renderResults=function(){return Hen2.result();};
      const hen2Top=UIEngine.renderWorkspaceTopbarHTML.bind(UIEngine);
      UIEngine.renderWorkspaceTopbarHTML=function(){return hen2Top()+Hen2.navGrid();};
      CourseArt.cover=function(c,idx,level){const st=UIEngine.getCourseStats(c),art=Hen2.artIndex(c),label=level||(/TOEIC/i.test(c.name)?'TOEIC':/IELTS/i.test(c.name)?'IELTS':'DICTATION');return '<div class="study-course-cover hen2-art hen2-art-'+art+'"><div class="study-course-cover-badges"><span class="study-course-badge">'+escapeHtml(label)+'</span><span class="study-course-pct-pill '+(st.pct===100?'is-done':'')+'">'+st.pct+'%</span></div></div>';};
      const hen2Home=StudyUI.home.bind(StudyUI);
      StudyUI.home=function(){return hen2Home().replace('<section class="study-section board-modules">',Hen2.recentHTML()+'<section class="study-section board-modules">');};
      const hen2VocabView=UIEngine.renderVocabulary.bind(UIEngine);
      UIEngine.renderVocabulary=function(){return '<div class="hen2-feature-banner"><div><h2>Sổ tay từ vựng</h2><p>Ghi nhớ từ trong ngữ cảnh của bài học.</p></div><div class="hen2-art hen2-art-2"></div></div>'+hen2VocabView().replace('<h1 style="font-size:26px;font-weight:700">Sổ tay từ vựng</h1>','');};
      const hen2FlashView=UIEngine.renderFlashcards.bind(UIEngine);
      UIEngine.renderFlashcards=function(){const html=hen2FlashView();return AppState.flashcardState.screen==='catalog'?'<div class="hen2-feature-banner"><div><h2>Flashcards & Recall</h2><p>Học từ vựng theo bài, ôn tập đúng lúc.</p></div><div class="hen2-art hen2-art-1"></div></div>'+html:html;};
      const hen2Reset=StorageService.resetAllData.bind(StorageService);
      StorageService.resetAllData=function(){hen2Reset();try{localStorage.removeItem(Hen2.historyKey);localStorage.removeItem(Hen2.recentKey);}catch(_){}};

      /* HENGLISH 3.0 - presentation and personal recall layer. */
      const Hen3=__createHen3({get renderSvgIcon(){return renderSvgIcon},get StorageService(){return StorageService},get findSentenceMeta(){return findSentenceMeta},get showToast(){return showToast},get AppState(){return AppState},get UIEngine(){return UIEngine},get ReviewEngine(){return ReviewEngine},get escapeHtml(){return escapeHtml},get Router(){return Router},get Hen2(){return Hen2},get StatisticsEngine(){return StatisticsEngine},get FlashcardEngine(){return FlashcardEngine},get Hen4(){return Hen4},get StudyUI(){return StudyUI},get Hen5(){return Hen5},get StudyPlanner(){return StudyPlanner},get henSearch(){return henSearch},get AudioEngine(){return AudioEngine},get DictationEngine(){return DictationEngine}});
      StudyUI.home=()=>Hen3.dashboard();
      // Existing transcript, playlist, grammar and vocabulary remain intact.
      const h3OldBack=Hen2.back.bind(Hen2);
      Hen2.back=function(){if(this.review?.back==='personal-review'&&AppState.currentView==='lesson-review'){this.stop();Router.navigate('personal-review');return;}return h3OldBack();};
      const h3OldTop=UIEngine.renderWorkspaceTopbarHTML.bind(UIEngine);
      UIEngine.renderWorkspaceTopbarHTML=function(){const sent=DictationEngine.getCurrentSentence();return h3OldTop()+(sent?'<div class="h3-study-toolbar"><div class="h3-study-rating">'+Hen3.rating(sent.id)+'</div><div class="h5-note-action">'+Hen3.bookmark(sent.id)+'<button class="btn btn-outline btn-sm" data-h5-note-sentence="'+escapeHtml(sent.id)+'">'+Hen3.icon('edit-3',15)+' Ghi chú câu</button><button class="btn btn-outline btn-sm" data-h5-note-lesson>'+Hen3.icon('book-open',15)+' Ghi chú bài</button></div></div>':'');};
      const h3OldStat=UIEngine.renderStatistics.bind(UIEngine);
      UIEngine.renderStatistics=function(){return Hen3.insights()+h3OldStat();};
      const h3Reset=StorageService.resetAllData.bind(StorageService);
      StorageService.resetAllData=function(){h3Reset();try{localStorage.removeItem(Hen3.key);}catch(_){}};
      const h3Export=StorageService.exportAllJSON.bind(StorageService);
      StorageService.exportAllJSON=function(){const v=JSON.parse(h3Export());v.confidence=Hen3.read();return JSON.stringify(v,null,2);};
      const h3Import=StorageService.importAllJSON.bind(StorageService);
      StorageService.importAllJSON=function(j,mode){const v=JSON.parse(j),old=mode==='merge'?Hen3.read():{},incoming=v.confidence||{};h3Import(j,mode);for(const [id,r] of Object.entries(incoming)){if(['__proto__','constructor','prototype'].includes(id)||!r||![1,2,3].includes(r.level)||!Number.isFinite(r.due)||!Number.isFinite(r.at))continue;if(!old[id]||old[id].at<=r.at)old[id]={level:r.level,count:Math.max(0,Math.min(5,Number(r.count)||0)),due:r.due,at:r.at};}StorageService.write(Hen3.key,old);};

      UIEngine.renderEmptyOrErrorState=function(title,desc,btnLabel,actionName){return '<div class="h3-empty h3-general-empty"><div class="h3-art h3-art-5"></div><h2>'+escapeHtml(title)+'</h2><p>'+escapeHtml(desc)+'</p>'+(btnLabel?'<button class="btn btn-primary" data-empty-action="'+escapeHtml(actionName||'')+'">'+escapeHtml(btnLabel)+'</button>':'')+'</div>';};

      const h3More=StudyUI.more.bind(StudyUI);
      StudyUI.more=function(){return '<div class="h5-settings-tools"><button class="btn btn-outline" data-h5-panel="profile">Hồ sơ</button><button class="btn btn-outline" data-route="my-library">My Library</button><button class="btn btn-outline" data-route="learning-report">Báo cáo</button></div><div class="h3-pagehero" style="margin-bottom:16px"><div><h2>Ôn tập cá nhân</h2><p>'+Hen3.dueRows().length+' câu đến hạn</p><button class="btn btn-primary" data-h3-queue>Review Queue</button></div><div class="h3-art h3-art-3"></div></div>'+h3More();};

      /* HENGLISH 3.1 - optional personal profile and image-safe dashboard. */
      const Hen4=__createHen4({get StorageService(){return StorageService},get escapeHtml(){return escapeHtml},get Hen5(){return Hen5},get Hen3(){return Hen3},get UIEngine(){return UIEngine},get showToast(){return showToast},get findSentenceMeta(){return findSentenceMeta},get AppState(){return AppState},get todayISO(){return todayISO},get StudyPlanner(){return StudyPlanner},get Router(){return Router}});
      Hen4.oldNext=Hen3.next.bind(Hen3);
      Hen3.next=()=>Hen4.suggest();
      const h4Settings=UIEngine.renderSettingsView.bind(UIEngine);
      UIEngine.renderSettingsView=function(){return Hen4.profileCard()+h4Settings();};
      const h4Reset=StorageService.resetAllData.bind(StorageService);
      StorageService.resetAllData=function(){h4Reset();try{localStorage.removeItem(Hen4.key);}catch(_){}};

      /* HENGLISH 3.2 - personal tools, focus studio, library and reports */
      const Hen5=__createHen5({get StorageService(){return StorageService},get Hen3(){return Hen3},get showToast(){return showToast},get Hen4(){return Hen4},get escapeHtml(){return escapeHtml},get AppState(){return AppState},get COLOR_THEMES(){return COLOR_THEMES},get UIEngine(){return UIEngine},get ReviewEngine(){return ReviewEngine},get findSentenceMeta(){return findSentenceMeta},get StudyUI(){return StudyUI},get DictationEngine(){return DictationEngine},get showConfirm(){return showConfirm},get Router(){return Router},get SettingsManager(){return SettingsManager},get Hen2(){return Hen2},get AudioEngine(){return AudioEngine}});
      // Existing engines and storage remain the source of truth.
      const h5Course=StudyUI.course.bind(StudyUI);
      StudyUI.course=function(c,i){return '<div class="h5-course-wrap">'+h5Course(c,i)+Hen5.favoriteButton(c.id)+'</div>';};
      const h5Settings=UIEngine.renderSettingsView.bind(UIEngine);
      UIEngine.renderSettingsView=function(){return h5Settings().replace('<div class="hs-settings-layout"','<div class="h5-settings-tools"><button class="btn btn-outline" data-h5-panel="avatar">'+Hen5.avatarHTML('small')+' Avatar Studio</button><button class="btn btn-outline" data-h5-panel="theme">'+Hen5.icon('palette')+' Theme Studio</button></div><div class="hs-settings-layout"');};
      /* legacy settings toolbar removed */
      const h5Vocab=UIEngine.renderVocabulary.bind(UIEngine);
      UIEngine.renderVocabulary=function(){return '<div class="h5-note-action"><button class="btn btn-outline btn-sm" data-h5-note-word>'+Hen5.icon('edit-3',15)+' Ghi chú từ vựng</button></div>'+h5Vocab();};

      const h5Render=UIEngine.render.bind(UIEngine);
      UIEngine.render=function(){const result=h5Render();Hen5.refreshProfile();if(AppState.currentView==='focus')Hen5.styleFocus();return result;};
      const h5Nav=Router.navigate.bind(Router);
      Router.navigate=function(view,params){const result=h5Nav(view,params);if(AppState.currentView!=='focus'){FocusMinimal.close(false);Hen5.stopAmbient();Hen5.cinema=false;document.body.classList.remove('h5-cinema-global');}return result;};
      const h5Timer=StudyPlanner.finishTimer.bind(StudyPlanner);
      StudyPlanner.finishTimer=function(){const t=this.read().timer,end=t.end,minutes=t.duration,goal=this.read().sessionGoal||this.read().goal||'';const result=h5Timer();if(result&&end){const v=Hen5.read();if(!v.sessions.some(x=>x.end===end)){const d=new Date(end),date=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');Hen5.update({sessions:[{end,minutes,goal,date},...v.sessions].slice(0,500)});}}return result;};
      StudyPlanner.SCENES.push(...Hen5.sceneNames.map((_,i)=>'studio'+i));
      const h5Export=StorageService.exportAllJSON.bind(StorageService);
      StorageService.exportAllJSON=function(){const v=JSON.parse(h5Export());v.personalStudio=Hen5.read();return JSON.stringify(v,null,2);};
      const h5Import=StorageService.importAllJSON.bind(StorageService);
      StorageService.importAllJSON=function(j,mode){const v=JSON.parse(j),old=mode==='merge'?Hen5.read():{favorites:[],notes:[],sessions:[]},inc=v.personalStudio;h5Import(j,mode);if(inc&&typeof inc==='object'){const fav=[...new Set([...(old.favorites||[]),...(Array.isArray(inc.favorites)?inc.favorites:[])])].filter(x=>typeof x==='string').slice(0,500);const notes=[...new Map([...(old.notes||[]),...(Array.isArray(inc.notes)?inc.notes:[])].filter(x=>x&&typeof x.id==='string'&&typeof x.text==='string'&&typeof x.title==='string').map(x=>[x.id,{...x,text:x.text.slice(0,4000),title:x.title.slice(0,120)}])).values()].slice(0,500);const sessions=[...new Map([...(old.sessions||[]),...(Array.isArray(inc.sessions)?inc.sessions:[])].filter(x=>x&&Number.isFinite(x.end)&&Number.isFinite(x.minutes)&&typeof x.date==='string').map(x=>[x.end,x])).values()].slice(0,500);const prefs={};for(const k of ['volume','shade','blur'])if(Number.isFinite(inc[k]))prefs[k]=inc[k];if(['rain','fire','cafe','ocean','fan','white'].includes(inc.sound))prefs.sound=inc.sound;StorageService.write(Hen5.key,{...Hen5.read(),...prefs,favorites:fav,notes,sessions});}else if(mode!=='merge')localStorage.removeItem(Hen5.key);};
      const h5Reset=StorageService.resetAllData.bind(StorageService);
      StorageService.resetAllData=function(){h5Reset();Hen5.stopAmbient();try{localStorage.removeItem(Hen5.key);localStorage.removeItem(Hen5.avatarKey);}catch(_){}};

      /* HENGLISH STUDY 3.3 - learning journal, setup and interactive guide. */
      const Hen33=__createHen33({get Hen3(){return Hen3},get todayISO(){return todayISO},get StorageService(){return StorageService},get UIEngine(){return UIEngine},get showToast(){return showToast},get Hen5(){return Hen5},get escapeHtml(){return escapeHtml},get Hen4(){return Hen4},get StatisticsEngine(){return StatisticsEngine},get AppState(){return AppState},get FlashcardEngine(){return FlashcardEngine},get ReviewEngine(){return ReviewEngine},get StudyUI(){return StudyUI},get Hen2(){return Hen2},get StudyPlanner(){return StudyPlanner},get AudioEngine(){return AudioEngine},get Router(){return Router}});
      // Keep the underlying teaching engines, lesson data, access controls, and original routes.
      StudyUI.home=()=>Hen33.home();
      const h33Open=Hen4.open.bind(Hen4);
      Hen4.open=function(edit=false){this.voiceDraft=String(AppState.settings.voiceURI||'');this.voicePreview=false;const result=h33Open(edit);if(!edit&&!this.read()?.done&&this.draft){this.step=-1;this.draw();document.querySelector('#h4-onboard-form button[type=submit]')?.focus();}return result;};
      const h33Collect=Hen4.collect.bind(Hen4);
      Hen4.collect=function(){const voice=document.querySelector('#h33-voice-select');if(voice)this.voiceDraft=voice.value;h33Collect();};
      Hen4.draw=function(){
        if(this.voicePreview){AudioEngine.stop(true);this.voicePreview=false;}
        const d=document.getElementById('h4-onboard-body'),p=this.draft;if(!d||!p)return;
        if(this.step===-1){
          d.innerHTML='<div class="h33-setup-head"><div class="h33-setup-brand"><span class="brand-mark h37-logo"><img src="'+HS8Logo+'" alt="" width="256" height="256"></span><strong>HENGLISH <small>STUDY</small></strong></div><button type="button" class="h4-skip" data-h4-skip>Khám phá trước</button></div><div class="h33-first"><div class="h33-first-copy"><h1 id="h4-onboard-title">Tiếng Anh,<br>theo cách của bạn.</h1><p>Luyện nghe, ghi nhớ từ vựng, thử sức với đề thi và theo dõi tiến bộ - trong một không gian học dành riêng cho bạn.</p><div class="h33-first-features"><span>'+Hen3.icon('headphones',19)+' Dictation</span><span>'+Hen3.icon('layers',19)+' Flashcards</span><span>'+Hen3.icon('target',19)+' Mục tiêu cá nhân</span></div><form id="h4-onboard-form"><button type="submit" class="btn btn-primary">Thiết lập lộ trình '+Hen3.icon('arrow-right',18)+'</button><button type="button" class="btn btn-outline" data-h4-skip>Vào học ngay</button></form><small>6 bước ngắn, có thể bỏ qua và chỉnh sửa sau.</small></div><div class="h33-first-art">'+this.image(0,'',false)+'</div></div>';
          return;
        }
        const labels=['Hồ sơ','Trình độ','Mục tiêu','Giọng đọc','Nhịp học','Sẵn sàng'],titles=['Mình nên gọi bạn là gì?','Bạn đang ở đâu trên hành trình?','Bạn học tiếng Anh để làm gì?','Chọn giọng tiếng Anh quen thuộc','Dành bao nhiêu thời gian mỗi ngày?','Không gian học của bạn đã sẵn sàng'],desc=['Tùy chọn thông tin bạn muốn chia sẻ.','Chọn mức phù hợp với khả năng hiện tại.','HENGLISH dùng mục tiêu để ưu tiên nội dung phù hợp.','Bạn có thể nghe thử và đổi giọng bất cứ lúc nào.','Một mục tiêu vừa sức giúp việc học trở thành thói quen.','Kiểm tra lại các lựa chọn trước khi bắt đầu.'];
        const n=this.step,i=(name,w)=>Hen3.icon(name,w),esc=escapeHtml;let fields='';
        if(n===0)fields='<button type="button" class="btn btn-outline h33-avatar-picker" data-h5-panel="avatar">'+Hen5.avatarHTML('small')+' Chọn avatar</button><label class="h4-field"><span>Họ và tên <small>Không bắt buộc</small></span><input name="name" autocomplete="off" maxlength="70" placeholder="Tên của bạn" value="'+esc(p.name)+'"></label><div class="h33-fields-pair">'+this.select('age','Độ tuổi',[['','Không chia sẻ'],['under13','Dưới 13'],['13-17','13–17'],['18-24','18–24'],['25-34','25–34'],['35plus','35 trở lên']])+this.select('gender','Giới tính',[['','Không chia sẻ'],['male','Nam'],['female','Nữ'],['other','Khác']])+'</div>';
        if(n===1)fields=this.choices('level',this.levels)+'<div class="h4-survey-note">'+i('info',19)+' <span>Không cần biết chính xác trình độ. Chọn “Chưa xác định” nếu bạn chưa chắc.</span></div>';
        if(n===2)fields=this.choices('goal',this.goals)+'<label class="h4-field"><span>Mục tiêu cụ thể <small>Tùy chọn</small></span><input name="goalDetail" maxlength="100" placeholder="Ví dụ: TOEIC 750+, nghe hiểu tự tin..." value="'+esc(p.goalDetail)+'"></label>';
        if(n===3){
          const opts=[{key:'',name:'Anh Mỹ (US)'},{key:'auto:en-GB',name:'Anh Anh (UK)'},{key:'auto:en-AU',name:'Anh Úc (AU)'}],voices=AppState.audio.voices||[];
          const options=opts.map(v=>'<option value="'+esc(v.key)+'" '+(this.voiceDraft===v.key?'selected':'')+'>'+esc(v.name)+'</option>').join('')+(voices.length?'<optgroup label="Giọng có sẵn trên thiết bị">'+voices.map(v=>'<option value="'+esc(v.voiceURI)+'" '+(v.voiceURI===this.voiceDraft?'selected':'')+'>'+esc(v.name+' · '+v.lang)+'</option>').join('')+'</optgroup>':'');
          fields='<label class="h4-field"><span>Giọng đọc ưu tiên</span><select id="h33-voice-select" name="voice">'+options+'</select></label><button type="button" class="btn btn-outline" data-h33-voice-preview>'+i('volume-2',18)+' Nghe thử</button><div class="h4-survey-note">'+i('headphones',19)+' <span>Giọng đọc có sẵn trên thiết bị. Bạn có thể nghe thử và thay đổi bất cứ lúc nào.</span></div>';
        }
        if(n===4)fields='<label class="h4-field"><span>Thời lượng học mỗi ngày</span></label>'+this.choices('minutes',[[10,'10 phút'],[15,'15 phút'],[25,'25 phút'],[30,'30 phút'],[45,'45 phút'],[60,'60 phút']])+this.select('slot','Thời gian học ưa thích',this.slots);
        if(n===5)fields='<div class="h33-profile-summary"><div>'+i('user',18)+' <span>Học viên</span><strong>'+esc(p.name||'Học viên HENGLISH')+'</strong></div><div>'+i('layers',18)+' <span>Trình độ</span><strong>'+esc(this.label(this.levels,p.level))+'</strong></div><div>'+i('target',18)+' <span>Mục tiêu</span><strong>'+esc(this.label(this.goals,p.goal))+'</strong></div><div>'+i('clock',18)+' <span>Mỗi ngày</span><strong>'+p.minutes+' phút · '+esc(this.label(this.slots,p.slot))+'</strong></div></div><div class="h4-survey-note">'+i('lock',19)+' <span>Hồ sơ cá nhân và lựa chọn học được lưu trên trình duyệt. Giọng đọc sử dụng dịch vụ TTS của thiết bị; một số giọng trực tuyến có thể xử lý văn bản qua nhà cung cấp.</span></div>';
        d.innerHTML='<div class="h33-setup-head"><div class="h33-setup-brand"><span class="brand-mark h37-logo"><img src="'+HS8Logo+'" alt="" width="256" height="256"></span><strong>HENGLISH <small>STUDY</small></strong></div><button type="button" class="h4-skip" data-h4-skip>'+(this.editing?'Hủy':'Bỏ qua')+'</button></div><div class="h33-setup-progress" aria-label="Bước '+(n+1)+' trên 6">'+labels.map((l,j)=>'<div class="'+(j===n?'current':j<n?'complete':'')+'"><span>'+(j<n?i('check',14):j+1)+'</span><small>'+l+'</small></div>').join('')+'</div><div class="h33-setup-main"><div class="h33-setup-content"><span class="h33-setup-kicker">Bước '+(n+1)+' / 6</span><h1 id="h4-onboard-title">'+titles[n]+'</h1><p>'+desc[n]+'</p><form id="h4-onboard-form">'+fields+'<div class="h33-setup-foot">'+(n?'<button type="button" class="btn btn-outline" data-h4-back>'+i('arrow-left',16)+' Quay lại</button>':'')+'<button type="submit" class="btn btn-primary">'+(n===5?'Lưu & bắt đầu học':'Tiếp tục')+' '+i('arrow-right',16)+'</button></div></form></div><aside class="h33-setup-art">'+this.image([0,1,2,3,4,5][n],'',false)+'</aside></div>';
        d.scrollIntoView({block:'start',behavior:'instant'});
      };
      const h33Finish=Hen4.finish.bind(Hen4);
      Hen4.finish=function(skip=false){if(this.voicePreview){AudioEngine.stop(true);this.voicePreview=false;}if(!skip){AppState.settings.voiceURI=this.voiceDraft||'';AppState.settings.voiceModeVersion=2;StorageService.saveSettings();}h33Finish(skip);Hen33.schedule();};
      const h33Render=UIEngine.render.bind(UIEngine);
      UIEngine.render=function(){const result=h33Render();if(Hen33.tourActive){if(AppState.currentView!=='home')Hen33.end(false);else Hen33.refreshTour();}else Hen33.schedule();return result;};
      const h33Settings=UIEngine.renderSettingsView.bind(UIEngine);
      UIEngine.renderSettingsView=function(){const html=h33Settings();const header=html.match(/<div class="section-header"><div><h1[^>]*>Cài đặt<\/h1><p[^>]*>[\s\S]*?<\/p><\/div><\/div>/);const guide='<div class="h33-setting-guide"><button class="btn btn-outline" data-h33-tour-start>'+Hen33.icon('info',18)+' Xem lại hướng dẫn sử dụng</button></div>';return header?header[0]+guide+html.replace(header[0],''):guide+html;};
      const h33Reset=StorageService.resetAllData.bind(StorageService);
      StorageService.resetAllData=function(){h33Reset();Hen33.end(false);try{localStorage.removeItem(Hen33.checkKey);localStorage.removeItem(Hen33.tourKey);}catch(_){}};
      const h33Export=StorageService.exportAllJSON.bind(StorageService);
      StorageService.exportAllJSON=function(){const v=JSON.parse(h33Export());v.checkInDates=Hen33.checked();return JSON.stringify(v,null,2);};
      const h33Import=StorageService.importAllJSON.bind(StorageService);
      StorageService.importAllJSON=function(j,mode){const v=JSON.parse(j),old=mode==='merge'?Hen33.checked():[];h33Import(j,mode);StorageService.write(Hen33.checkKey,Hen33.dates([...old,...(Array.isArray(v.checkInDates)?v.checkInDates:[])]));};

      /* HENGLISH 3.4: retain all teaching engines and event bindings. */
      const Hen34={
        icon(name,size=20){return Hen3.icon(name,size);},
        metrics(){const saved=VocabularyEngine.getAllItems();return {saved:saved.length,mastered:saved.filter(x=>x.mastered).length,due:FlashcardEngine.getDueCount(),all:VocabularyEngine.getAllSheetVocab().length};},
        side(){const el=document.getElementById('h34-side-profile');if(!el)return;const p=Hen4.read(),name=p?.name||'Học viên HENGLISH',goal=p&&!p.skipped?Hen4.label(Hen4.goals,p.goal):'Hồ sơ học tập',st=StatisticsEngine.getSummary(),days=Hen33.streak(Hen33.checked());const markup='<button type="button" class="h34-profile-button" data-h5-panel="profile">'+Hen5.avatarHTML('small')+'<span class="h34-profile-name"><strong>'+escapeHtml(name)+'</strong><small>'+escapeHtml(String(goal||'Hồ sơ học tập'))+'</small></span>'+this.icon('settings',16)+'</button><div class="h34-profile-metrics"><div><strong>'+days+'</strong>Ngày điểm danh</div><div><strong>'+Number(st.todayPracticed||0)+'</strong>Câu hôm nay</div></div>';if(el.innerHTML!==markup)el.innerHTML=markup;},
        hero(mode,m){const flash=mode==='flash';return '<section class="h34-hero"><div><span class="h34-hero-label">'+this.icon('calendar',16)+' '+(flash?'Flashcards · Ôn ngắt quãng':'Vocabulary · Sổ tay học tập')+'</span><h1>'+(flash?(m.due?m.due+' từ đến hạn hôm nay':'Chưa có từ đến hạn hôm nay'):'Từ vựng của bạn')+'</h1><p>'+(flash?'Chọn bài học hoặc chế độ Recall để bắt đầu.':m.all+' từ trọng tâm trong kho bài học · '+m.saved+' từ đã lưu')+'</p></div><span class="h34-hero-art '+(flash?'h34-art-flash':'h34-art-vocab')+'" aria-hidden="true">'+this.icon(flash?'layers':'book-open',48)+'</span></section>';},
        rail(mode,m){const flash=mode==='flash',pct=m.saved?Math.round(m.mastered/m.saved*100):0;return '<aside class="h34-rail"><h2>'+ (flash?'Sổ tay ôn luyện':'Tiến độ từ vựng')+'</h2><div class="h34-rail-box"><h3>'+this.icon('clock',16)+' Đến hạn ôn</h3><div class="h34-rail-num">'+m.due+'</div><p>'+(m.due?'Ôn lại từ theo lịch ghi nhớ của bạn.':'Bạn chưa có từ đến hạn.')+'</p>'+(flash?'<button class="btn btn-outline btn-sm" data-fc-mode="recall">Mở Recall</button>':'<button class="btn btn-outline btn-sm" data-route="flashcards">Mở Flashcards</button>')+'</div><div class="h34-rail-box"><h3>'+this.icon('bookmark',16)+' Từ đã lưu</h3><div class="h34-rail-num">'+m.saved+'</div><p>'+m.mastered+' đã thuộc · '+pct+'%</p><div class="h34-rail-progress"><i style="width:'+pct+'%"></i></div>'+(flash?'<button class="btn btn-outline btn-sm" data-route="vocabulary">Mở sổ từ</button>':'<button class="btn btn-outline btn-sm" data-h5-note-word>Ghi chú từ vựng</button>')+'</div></aside>';},
        roadmap(c){const ls=c.lessons||[];if(!ls.length)return '';const states=ls.map(l=>UIEngine.getLessonStats(l)),done=states.filter(st=>st.pct>=100).length,next=states.findIndex(st=>st.pct<100),start=Math.max(0,Math.min(next<0?ls.length-6:next-1,ls.length-6));return '<section class="h34-roadmap"><div class="h34-road-top"><h2>'+this.icon('compass',19)+' Hành trình khóa học</h2><small>'+done+'/'+ls.length+' bài thành thạo</small></div><div class="h34-road-nodes">'+ls.slice(start,start+6).map((l,j)=>{const i=start+j,st=states[i],finished=st.pct>=100,k=Hen2.key(c.id,l.id);return '<button type="button" class="h34-road-node '+(finished?'is-done':i===next?'is-current':'')+'" '+(finished?'data-hen2-review':'data-hen2-preview')+'="'+k+'"><span>'+(finished?this.icon('check',15):i+1)+'</span><strong>'+escapeHtml(l.name)+'</strong><small>'+(finished?'Review':i===next?'Bài tiếp theo':'Xem trước')+'</small></button>'; }).join('')+(start+6>=ls.length?'<div class="h34-road-node hp-route-goal '+(done===ls.length?'hp-goal-achieved':'')+'"><span>'+this.icon(done===ls.length?'check':'award',18)+'</span><strong>'+(done===ls.length?'Đã về đích!':'Đích đến')+'</strong><small>'+done+'/'+ls.length+' bài</small></div>':'')+'</div></section>';}
      };
      const h34Course=StudyUI.course.bind(StudyUI);
      StudyUI.course=function(c,i=0){const colors=['--h34-blue','--h34-lilac','--h34-mint','--h34-peach','--h34-gold','--h34-rose'];const level=['A1','A2','B1','B2','C1','C2'].indexOf(extractCourseLevel(c.name));return '<div class="h34-course-paper" style="--h34-card-accent:var('+colors[level>=0?level:Math.abs(i)%colors.length]+')">'+h34Course(c,i)+'</div>';};
      const h34Lesson=Hen2.lessonPage.bind(Hen2);
      Hen2.lessonPage=function(){const html=h34Lesson(),c=AppState.currentCourse;return c?html.replace('<div class="hen2-lessons-filters">',Hen34.roadmap(c)+'<div class="hen2-lessons-filters">'):html;};
      const h34Vocab=UIEngine.renderVocabulary.bind(UIEngine);
      UIEngine.renderVocabulary=function(){const m=Hen34.metrics(),html=h34Vocab().replace(/<div class="hen2-feature-banner">[\s\S]*?<div class="hen2-art hen2-art-2"><\/div><\/div>/,'');return '<div class="h34-vocab">'+Hen34.hero('vocab',m)+'<div class="h34-split"><div class="h34-main">'+html+'</div>'+Hen34.rail('vocab',m)+'</div></div>';};
      const h34Flash=UIEngine.renderFlashcards.bind(UIEngine);
      UIEngine.renderFlashcards=function(){const html=h34Flash();if(AppState.flashcardState.screen!=='catalog')return html;const m=Hen34.metrics(),clean=html.replace(/<div class="hen2-feature-banner">[\s\S]*?<div class="hen2-art hen2-art-1"><\/div><\/div>/,'');return '<div class="h34-flash">'+Hen34.hero('flash',m)+'<div class="h34-split"><div class="h34-main">'+clean+'</div>'+Hen34.rail('flash',m)+'</div></div>';};
      const h34Profile=Hen5.refreshProfile.bind(Hen5);
      Hen5.refreshProfile=function(){h34Profile();Hen34.side();};
      const h34Draw=Hen5.drawPanel.bind(Hen5);
      Hen5.drawPanel=function(){h34Draw();if(this.panel!=='profile')return;const d=document.getElementById('h5-dialog-body'),banner=d?.querySelector('.h5-avatar-banner');if(!banner)return;const m=Hen34.metrics(),st=StatisticsEngine.getSummary();banner.insertAdjacentHTML('afterend','<div class="h34-profile-overview"><div><small>Ngày điểm danh liên tiếp</small><strong>'+Hen33.streak(Hen33.checked())+'</strong></div><div><small>Câu đã luyện hôm nay</small><strong>'+Number(st.todayPracticed||0)+'</strong></div><div><small>Từ đã lưu</small><strong>'+m.saved+'</strong></div></div>');};

      /* HENGLISH 3.6: original paper-folio catalog with real course/deck data. */
      const Hen36=__createHen36({get escapeHtml(){return escapeHtml},get Hen3(){return Hen3},get AppState(){return AppState},get HS6Navigation(){return HS6Navigation},get VocabularyEngine(){return VocabularyEngine},get FlashcardEngine(){return FlashcardEngine},get UIEngine(){return UIEngine},get Hen5(){return Hen5},get Router(){return Router}});
      const h36OldVocabulary=UIEngine.renderVocabulary.bind(UIEngine),h36OldFlash=UIEngine.renderFlashcards.bind(UIEngine);
      UIEngine.renderVocabulary=function(){const m=Hen34.metrics();if(Hen36.vocabView==='catalog')return Hen36.page(false,Hen36.catalog(false,FlashcardEngine.getCatalog()),m);const old=h34Vocab().replace(/<div class="hen2-feature-banner">[\s\S]*?<div class="hen2-art hen2-art-2"><\/div><\/div>/,'');return Hen36.page(false,'<div class="h36-detail"><button class="btn btn-outline btn-sm" data-h36-vocab="catalog">'+Hen36.icon('arrow-left',16)+' Tất cả bộ từ</button>'+old+'</div>',m);};
      UIEngine.renderFlashcards=function(){if(AppState.flashcardState.screen!=='catalog')return h36OldFlash();const m=Hen34.metrics();if(Hen36.advanced){const native=h34Flash().replace(/<div class="hen2-feature-banner">[\s\S]*?<div class="hen2-art hen2-art-1"><\/div><\/div>/,'');return Hen36.page(true,'<button class="btn btn-outline btn-sm" data-h36-close-advanced>'+Hen36.icon('arrow-left',15)+' Trở về bộ từ</button>'+native,m);}return Hen36.page(true,Hen36.catalog(true,FlashcardEngine.getCatalog()),m);};
      StudyUI.course=function(c,i=0){return Hen36.courseCard(c,i);};
      Hen36.bind();

      /* 3.7: distinct HENGLISH Dictation field guide, preserving all underlying study controls. */
      const Hen37=__createHen37({get Hen3(){return Hen3},get extractCourseLevel(){return extractCourseLevel},get UIEngine(){return UIEngine},get escapeHtml(){return escapeHtml},get CourseArt(){return CourseArt},get Hen5(){return Hen5},get StudyUI(){return StudyUI},get HS6Navigation(){return HS6Navigation},get AppState(){return AppState},get Hen2(){return Hen2}});
      const h37OldCourse=StudyUI.course.bind(StudyUI);
      StudyUI.course=function(c,i=0){return AppState.currentView==='courses'?Hen37.levelCard(c,i):h37OldCourse(c,i);};

      /* 3.8: home learning cards, measurable daily journey, and accessible grouped navigation. */
      const Hen38=__createHen38({get Hen3(){return Hen3},get escapeHtml(){return escapeHtml},get Hen4(){return Hen4},get AppState(){return AppState},get StatisticsEngine(){return StatisticsEngine},get FlashcardEngine(){return FlashcardEngine},get VocabularyEngine(){return VocabularyEngine},get Hen5(){return Hen5},get todayISO(){return todayISO},get Hen33(){return Hen33},get UIEngine(){return UIEngine},get StorageService(){return StorageService},get findSentenceMeta(){return findSentenceMeta},get StudyUI(){return StudyUI},get HS7(){return HS7},get HS6Navigation(){return HS6Navigation},get Hen2(){return Hen2},get StudyPlanner(){return StudyPlanner}});
      StudyUI.home=()=>Hen38.home();
      /* 6.0 UI/UX · lightweight navigation hubs; existing routes and storage are reused. */
      const HS6Navigation={
        icon(n,w=21){return renderSvgIcon(n,{width:w,height:w});},
        card(route,icon,title,sub,tone='green',attr=''){
          return '<button type="button" class="hs6-module h63-module" data-tone="'+tone+'" data-h63-tone="'+this.visual(route)[1]+'" '+(attr||'data-route="'+route+'"')+'><span class="hs6-module-icon h63-icon-tile" aria-hidden="true">'+this.art(this.visual(route)[0])+'<span class="h63-icon-badge">'+this.icon(icon,16)+'</span></span><span class="hs6-module-copy"><strong>'+escapeHtml(title)+'</strong><small>'+escapeHtml(sub)+'</small></span>'+this.icon('chevron-right',17)+'</button>';
        },
        group(title,items){return '<section class="hs6-hub-section"><h2>'+escapeHtml(title)+'</h2><div class="hs6-module-grid">'+items.map(x=>this.card(...x)).join('')+'</div></section>';},
        art(key){const stickers={home:'🏡',headphones:'🎧',book:'📒',class:'🎓',review:'🗂️',timer:'⏳',map:'🗺️',checklist:'📋',chart:'📊'};const k=Object.prototype.hasOwnProperty.call(stickers,key)?key:'book';return '<span class="h63-art h64-sticker" data-h63-art="'+k+'" aria-hidden="true">'+stickers[k]+'</span>';},
        visual(route){return ({home:['home','mint'], 'smart-plan':['checklist','mint'], 'review-hub':['review','violet'], 'mistake-notebook':['book','peach'], 'skill-map':['chart','violet'], 'listening-studio':['headphones','blue'], 'study-hub':['book','aqua'], more:['home','gold'], engineering:['chart','aqua'], ecosystem:['class','peach'], courses:['headphones','blue'], vocabulary:['book','violet'], flashcards:['review','violet'], exercises:['checklist','gold'], classes:['class','peach'], focus:['timer','aqua'], 'learning-roadmap':['map','mint'], 'custom-practice':['map','rose'], 'personal-review':['review','violet'], review:['book','peach'], saved:['book','mint'], 'my-library':['book','rose'], statistics:['chart','blue'], 'learning-report':['chart','mint'], settings:['checklist','aqua'], continue:['headphones','blue'], about:['book','gold']})[route]||['book','violet'];},
        header(title,sub){const route=({'Smart Daily Plan':'smart-plan','Unified Review Center':'review-hub','Mistake Notebook':'mistake-notebook','Skill Map':'skill-map','Listening Studio':'listening-studio','Học tập':'study-hub','Không gian cá nhân':'more','Hệ thống & Đồng bộ':'engineering','Education Ecosystem':'ecosystem','Trung tâm ôn tập':'review-hub'})[title]||'study-hub';const [art,tone]=this.visual(route);return '<header class="hs6-hub-head h63-hero" data-h63-tone="'+tone+'"><div class="h63-hero-copy"><h1>'+escapeHtml(title)+'</h1><p>'+escapeHtml(sub)+'</p></div><div class="h63-hero-scene" aria-hidden="true"><span class="h63-hero-plinth"></span>'+this.art(art)+'<span class="hp-mascot hp-pose-'+(route==='listening-studio'?'listen':route==='skill-map'?'star':'book')+' h63-hero-hani"></span></div></header>';},

        study(){
          return '<div class="hs6-hub">'+StudyUI.dataNotice()+this.header('Học tập','Chọn nội dung phù hợp với mục tiêu của bạn.')+this.group('Khám phá',[
            ['courses','headphones','Dictation',(AppState.data.courses||[]).length+' khóa học · Nghe và chép chính tả','blue'],
            ['vocabulary','book-open','Từ vựng','Tra cứu, lưu từ và học theo ngữ cảnh','purple'],
            ['flashcards','layers','Flashcards','Lật thẻ, ghép từ, quiz và Recall','peach'],
            ['exercises','clipboard-list','Luyện đề','TOEIC Listening & Reading · IELTS · THPT','gold'],
            ['custom-practice','compass','Luyện tập tùy chỉnh','Chọn nội dung luyện nghe theo nhu cầu','rose'],
            ['learning-roadmap','map','Lộ trình học tập','Theo dõi từng chặng học','green']
          ])+'</div>';
        },
        review(){
          const due=Hen3.dueRows().length,vocab=FlashcardEngine.getDueCount(),saved=ReviewEngine.getBookmarkSentenceIds().length;
          return '<div class="hs6-hub">'+StudyUI.dataNotice()+this.header('Trung tâm ôn tập','Chọn kiến thức cần củng cố; lịch ôn và tiến độ hiện có được giữ nguyên.')+
            '<div class="hs6-review-summary"><div><span>Từ đến hạn</span><strong>'+vocab+'</strong></div><div><span>Câu đến hạn</span><strong>'+due+'</strong></div><div><span>Câu đã lưu</span><strong>'+saved+'</strong></div></div>'+
            this.group('Ôn tập cá nhân',[
              ['flashcards','layers','Henglish Recall',vocab+' từ đến hạn · Flashcards và ôn ngắt quãng','purple',vocab?'data-fc-open-due':''],
              ['personal-review','rotate-ccw','Ôn câu theo lịch',due+' câu đến hạn','blue','data-h3-queue'],
              ['review','book-open','Ôn tập Dictation','Luyện lại câu sai và câu cần củng cố','peach'],
              ['saved','bookmark','Câu đã lưu',saved+' câu trong sổ tay','green'],
              ['exercises','clipboard-list','Ôn câu luyện đề','Mở thư viện đề và hàng đợi câu sai','gold']
            ])+'</div>';
        },
        personal(){
          return '<div class="hs6-hub">'+this.header('Không gian cá nhân','Quản lý hồ sơ, tiến độ, lịch và các công cụ học tập.')+
            this.group('Education Ecosystem',[['ecosystem','users','Teacher Dashboard & Hani Coach','Soạn, giao, nhận bài và cá nhân hóa lộ trình','green']])+this.group('Smart Learning',[['smart-plan','calendar','Smart Daily Plan','Kế hoạch học theo dữ liệu','green'],['skill-map','map','Skill Map','Điểm mạnh & điểm cần củng cố','blue'],['mistake-notebook','book-open','Mistake Notebook','Tổng hợp lỗi sai','peach']])+this.group('Hồ sơ & sổ tay',[
              ['','user','Hồ sơ cá nhân','Chỉnh mục tiêu, thời gian học và avatar','green','data-h5-panel="profile"'],
              ['my-library','bookmark','Sổ tay cá nhân','Ghi chú, câu đã lưu và khóa yêu thích','purple'],
              ['learning-roadmap','map','Lộ trình học tập','Xem hành trình và chỉnh mục tiêu','blue'],
              ['focus','clock','Focus Room','Bộ đếm thời gian và không gian tập trung','rose'],
              ['continue','play-circle','Tiếp tục học','Mở phiên học đang dở','blue'],
              ['custom-practice','compass','Luyện tập tùy chỉnh','Chọn câu luyện nghe theo nhu cầu','gold']
            ])+this.group('Tiến độ & cài đặt',[
              ['statistics','bar-chart-3','Thống kê & thói quen','Biểu đồ, heatmap và Habit Builder','blue'],
              ['learning-report','clipboard-list','Báo cáo học tập','Nhật ký hoạt động cá nhân','green'],
              ['settings','settings','Cài đặt','Âm thanh, dữ liệu, hiển thị và phím tắt','gold'],
              ['engineering','settings','Hệ thống & đồng bộ','Hiệu năng, kiểm thử, Cloud Sync và Offline','green'],
              ['','palette','Theme Studio','Đổi màu sắc và chế độ sáng/tối','purple','data-h5-panel="theme"'],
              ['about','info','Trợ giúp & phản hồi','Hướng dẫn sử dụng HENGLISH','peach']
            ])+'</div>';
        }
      };
      StudyUI.more=()=>HS6Navigation.personal();

      Hen33.guide[2]=['next','Tiếp tục luyện tập','Mở ngay bài đang dở hoặc bài được đề xuất theo mục tiêu học tập.'];
      Hen33.guide[3]=['modules','Chọn cách học của bạn','Mở Dictation, Từ vựng, Flashcards, Luyện đề, Lớp học hoặc Focus Room.'];
      Hen33.guide[4]=['plan','Theo dõi mục tiêu hôm nay','Kế hoạch Smart Learning phân bổ thời gian theo mục tiêu, lịch ôn và các điểm cần củng cố. Tiến độ cập nhật từ hoạt động thực tế.'];
      const h38OldNav=UIEngine.updateNavActiveStates.bind(UIEngine);
      UIEngine.updateNavActiveStates=function(){h38OldNav();const g=document.getElementById('top-nav-tools'),v=AppState.currentView;g?.querySelector('.h38-nav-trigger')?.classList.toggle('active',['review-hub','personal-review','review','saved','lesson-review','mistake-notebook'].includes(v));if(v!=='home')Hen38.close();};
      Hen38.bind();
      /* HENGLISH 3.9 - Study atlas and selection dictionary. */
      const Hen39=__createHen39({get escapeHtml(){return escapeHtml},get renderSvgIcon(){return renderSvgIcon},get AppState(){return AppState},get StorageService(){return StorageService},get Hen4(){return Hen4},get UIEngine(){return UIEngine},get Hen2(){return Hen2},get extractCourseLevel(){return extractCourseLevel},get StatisticsEngine(){return StatisticsEngine},get HS6Navigation(){return HS6Navigation},get VocabularyEngine(){return VocabularyEngine},get splitVocabGloss(){return splitVocabGloss},get Router(){return Router},get AudioEngine(){return AudioEngine},get Hen5(){return Hen5}});
      const h39OldStats=h3OldStat;
      UIEngine.renderStatistics=function(){return (StatsUI.tab==='habits'?'':Hen39.stats())+h39OldStats();};
      Hen39.bind();


      /* HENGLISH Dictation — Paper Studio. Presentation and optional local feedback only. */
      const PaperDictation=__createPaperDictation({get renderSvgIcon(){return renderSvgIcon},get AppState(){return AppState},get StudyUI(){return StudyUI},get UIEngine(){return UIEngine},get escapeHtml(){return escapeHtml},get StorageService(){return StorageService},get DictationEngine(){return DictationEngine},get refreshIcons(){return refreshIcons},get LCNative(){return LCNative},get AudioEngine(){return AudioEngine},get SettingsManager(){return SettingsManager},get TimerManager(){return TimerManager},get ShortcutManager(){return ShortcutManager}});
      const dpCourseOriginal=UIEngine.renderCourseDetail.bind(UIEngine);
      UIEngine.renderCourseDetail=()=>PaperDictation.road(dpCourseOriginal().replace('>Thẻ</button>','>Lộ trình</button>'));
      const dpTopOriginal=UIEngine.renderWorkspaceTopbarHTML.bind(UIEngine);
      UIEngine.renderWorkspaceTopbarHTML=function(){const t=document.createElement('template');t.innerHTML=dpTopOriginal();const bar=t.content.querySelector('.workspace-topbar');if(!bar)return t.innerHTML;const right=bar.querySelector('.workspace-top-right');if(right){const badge=document.createElement('span');badge.className='dp-combo';badge.title='Chuỗi câu đúng không dùng gợi ý';badge.innerHTML=PaperDictation.icon('flame',16)+' <b>'+PaperDictation.combo()+'</b><small>Combo</small>';right.prepend(badge);}const extras=[...t.content.children].filter(el=>el!==bar);if(extras.length){const more=document.createElement('details');more.className='dp-workspace-tools';more.open=!!PaperDictation.toolsOpen;more.innerHTML='<summary>'+PaperDictation.icon('list',16)+' Điều hướng nhanh & công cụ cá nhân</summary>';extras.forEach(x=>more.appendChild(x));t.content.appendChild(more);}return t.innerHTML;};
      document.addEventListener('toggle',e=>{if(e.target.classList?.contains('dp-workspace-tools'))PaperDictation.toolsOpen=e.target.open;},true);
      const dpOpenDrawer=UIEngine.openDrawer.bind(UIEngine);UIEngine.openDrawer=function(){if(AppState.currentView!=='dictation')return dpOpenDrawer();PaperDictation.drawerReveal=false;PaperDictation.drawer();};
      const dpQuickSettings=UIEngine.openQuickSettings.bind(UIEngine);UIEngine.openQuickSettings=function(){if(AppState.currentView!=='dictation')return dpQuickSettings();PaperDictation.settings();};
      const dpCheck=DictationEngine.checkCurrentAnswer.bind(DictationEngine);
      DictationEngine.checkCurrentAnswer=function(){const x=this.getCurrentSentence(),before=x&&AppState.session.checked[x.id],was=!!before?.result?.isPerfect;const ret=dpCheck();const after=x&&AppState.session.checked[x.id];if(!was&&after?.result?.isPerfect&&!after.revealed){PaperDictation.sound('finish');PaperDictation.celebration();}return ret;};
      const dpGo=DictationEngine.goToSentence.bind(DictationEngine);DictationEngine.goToSentence=function(index){const before=AppState.session.sentenceIndex;const ret=dpGo(index);if(AppState.session.sentenceIndex!==before)PaperDictation.turn(index-before);return ret;};
      const dpIsModal=ShortcutManager.isAnyModalOpen.bind(ShortcutManager);ShortcutManager.isAnyModalOpen=()=>dpIsModal()||!!document.getElementById('dp-mode-dialog')?.open;
      PaperDictation.load();PaperDictation.bind();


/* Henglish Paper Studio V2 */
      /* HENGLISH Paper Studio 2 – global notebook design, contextual help, original companion. */
      const HenglishPaper=__createHenglishPaper({get renderSvgIcon(){return renderSvgIcon},get AppState(){return AppState},get escapeHtml(){return escapeHtml},get Hen33(){return Hen33},get StorageService(){return StorageService},get Hen38(){return Hen38},get UIEngine(){return UIEngine}});
      HenglishPaper.load();
      HenglishPaper.setupRail();
      HenglishPaper.bind();
      const hpNav=UIEngine.updateNavActiveStates.bind(UIEngine);
      UIEngine.updateNavActiveStates=function(){AppState.settings.sidebarCollapsed=HenglishPaper.prefs.compact;const v=hpNav();const b=document.getElementById('sidebar-toggle-btn');if(b&&innerWidth>600){b.setAttribute('aria-label',HenglishPaper.prefs.compact?'Mở rộng menu':'Thu gọn menu');b.title=HenglishPaper.prefs.compact?'Mở rộng menu':'Thu gọn menu';b.setAttribute('aria-expanded',String(!HenglishPaper.prefs.compact));}return v;};
      const hpRender=UIEngine.render.bind(UIEngine);
      UIEngine.render=function(){const r=hpRender();HenglishPaper.decorate();return r;};
      const hpTopOnly=UIEngine.renderWorkspaceTopbarOnly.bind(UIEngine);
      UIEngine.renderWorkspaceTopbarOnly=function(){const r=hpTopOnly();HenglishPaper.decorateWorkspace();return r;};
      const hpNavigate=Router.navigate.bind(Router);
      Router.navigate=function(view,params){const before=AppState.currentView;const r=hpNavigate(view,params);if(AppState.currentView!==before)HenglishPaper.autoGuide(AppState.currentView);return r;};
      const hpModal=ShortcutManager.isAnyModalOpen.bind(ShortcutManager);
      ShortcutManager.isAnyModalOpen=()=>hpModal()||!!document.getElementById('hp-guide-dialog')?.open;


      /* HENGLISH 4.1 adaptive journeys: real lesson count, measured tracks, no phantom rows. */
      const HenglishLayout = {
        maps:new Set(), pending:new Set(), frame:0, observer:null,
        plan(count,width){
          const limit=width>=740?4:width>=510?3:width>=310?2:1;
          const rows=Math.ceil(count/limit), cols=Math.max(1,Math.ceil(count/Math.max(1,rows)));
          const positions=Array.from({length:count},(_,index)=>{
            const row=Math.floor(index/cols), offset=index%cols;
            return {row:row+1,col:row%2===0?offset+1:cols-offset};
          });
          return {cols,positions};
        },
        queue(map){
          if(map?.isConnected)this.pending.add(map);
          if(!this.frame)this.frame=requestAnimationFrame(()=>{this.frame=0;for(const el of this.pending){if(el.isConnected)this.layout(el);}this.pending.clear();});
        },
        scan(){
          const root=document.getElementById('view-root');if(!root)return;
          for(const map of this.maps)if(!map.isConnected){
            this.observer?.unobserve(map);
            for(const n of map._hpNodes||[])this.observer?.unobserve(n);
            this.maps.delete(map);this.pending.delete(map);
          }
          for(const map of root.querySelectorAll('.dp-map,.h39-road,.ex-nb-rows')){
            if(!map.querySelector('.dp-map-node,.h39-node,.ex-nb-node'))continue;
            if(!this.maps.has(map)){
              this.prepare(map);
              this.maps.add(map);
              this.observer?.observe(map);
              for(const n of map._hpNodes)this.observer?.observe(n);
            }
            // Compute immediately before paint; recalculate on fonts, size and orientation changes.
            this.layout(map);
          }
        },
        prepare(map){
          map.classList.add('hp-adaptive-road');
          const selector=map.classList.contains('ex-nb-rows')?'.ex-nb-node':map.classList.contains('h39-road')?'.h39-node':'.dp-map-node';
          const nodes=[...map.querySelectorAll(selector)];
          if(selector==='.ex-nb-node'){
            // Preserve the actual buttons, data attributes, and delegated events.
            for(const node of nodes)map.appendChild(node);
            for(const row of map.querySelectorAll('.ex-nb-row'))row.remove();
          }
          map._hpNodes=nodes;
          const layer=document.createElement('canvas');
          layer.className='hp-road-track';layer.setAttribute('aria-hidden','true');map.prepend(layer);
          map._hpCanvas=layer;
        },
        layout(map){
          const nodes=map._hpNodes||[], width=map.clientWidth;
          if(!width||!nodes.length)return;
          const {cols,positions}=this.plan(nodes.length,width);
          if(map.dataset.hpCols!==String(cols)){
            map.dataset.hpCols=String(cols);
            map.style.setProperty('--hp-road-cols',cols);
            nodes.forEach((node,i)=>{node.style.gridColumn=positions[i].col;node.style.gridRow=positions[i].row;});
          }
          this.draw(map);
        },
        draw(map){
          const nodes=map._hpNodes, canvas=map._hpCanvas;
          if(!canvas||!nodes.length)return;
          const w=map.clientWidth,h=map.clientHeight;
          if(!w||!h)return;
          const scale=Math.min(window.devicePixelRatio||1,2,15000/Math.max(w,h),Math.sqrt(16000000/(w*h)));
          const cw=Math.max(1,Math.ceil(w*scale)),ch=Math.max(1,Math.ceil(h*scale));
          if(canvas.width!==cw)canvas.width=cw;if(canvas.height!==ch)canvas.height=ch;
          const ctx=canvas.getContext('2d');if(!ctx)return;
          ctx.setTransform(cw/w,0,0,ch/h,0,0);ctx.clearRect(0,0,w,h);
          const base=map.getBoundingClientRect();
          const pts=nodes.map(node=>{
            const badge=node.querySelector('.dp-node-medal,.h39-node-medal,.ex-nb-circle');
            if(!badge)return null;
            const r=badge.getBoundingClientRect();return {x:r.left-base.left-map.clientLeft+r.width/2,y:r.top-base.top-map.clientTop+r.height/2,r:r.width/2};
          });
          const dark=document.documentElement.classList.contains('dark');
          const road=dark?'#45666d':'#b8d5dc', seam=dark?'#d3e3e4':'#f9fdfc', completed=dark?'#619b82':'#8bc5a9';
          ctx.lineCap='round';ctx.lineJoin='round';
          for(let j=1;j<pts.length;j++){
            const a=pts[j-1],b=pts[j];if(!a||!b)continue;
            const sameRow=nodes[j-1].style.gridRow===nodes[j].style.gridRow;
            const isVertical=Number(map.dataset.hpCols)===1;
            const isDone=nodes[j-1].matches('.done,.is-completed')&&nodes[j].matches('.done,.is-completed,.hp-goal-achieved');
            ctx.beginPath();ctx.moveTo(a.x,a.y);
            if(sameRow||isVertical)ctx.lineTo(b.x,b.y);
            else{
              const right=Number(nodes[j-1].style.gridRow)%2===1;
              const room=right?w-12-Math.max(a.x,b.x):Math.min(a.x,b.x)-12;
              const bend=Math.max(0,Math.min(46,room));
              const edge=right?Math.max(a.x,b.x)+bend:Math.min(a.x,b.x)-bend;
              const ySpan=b.y-a.y,turn=Math.min(Math.abs(ySpan)*.28,36);
              ctx.bezierCurveTo(edge,a.y,edge,a.y+turn,edge,(a.y+b.y)/2);
              ctx.bezierCurveTo(edge,b.y-turn,edge,b.y,b.x,b.y);
            }
            ctx.setLineDash([]);ctx.lineWidth=isVertical?9:12;ctx.strokeStyle=isDone?completed:road;ctx.stroke();
            ctx.lineWidth=1.6;ctx.strokeStyle=seam;ctx.setLineDash([5,6]);ctx.stroke();
          }
        },
        init(){
          if(typeof ResizeObserver==='function')this.observer=new ResizeObserver(entries=>{
            for(const {target} of entries)this.queue(target.classList.contains('hp-adaptive-road')?target:target.closest('.hp-adaptive-road'));
          });
          window.addEventListener('resize',()=>{for(const m of this.maps)this.queue(m);},{passive:true});
          document.fonts?.ready.then(()=>{for(const m of this.maps)this.queue(m);});
          const html=document.documentElement;
          new MutationObserver(()=>{for(const m of this.maps)this.queue(m);}).observe(html,{attributes:true,attributeFilter:['class']});
          const root=document.getElementById('view-root');
          if(root)new MutationObserver(()=>this.scan()).observe(root,{childList:true});
        }
      };
      HenglishLayout.init();
      const hp41Render=UIEngine.render.bind(UIEngine);
      UIEngine.render=function(){const result=hp41Render();HenglishLayout.scan();return result;};


      /* HENGLISH 5.0 · Interactive Notebook. Motion is presentation only. */
      const HenglishMotion=__createHenglishMotion({get AppState(){return AppState},get PaperDictation(){return PaperDictation},get HenglishPaper(){return HenglishPaper},get escapeHtml(){return escapeHtml},get DictationEngine(){return DictationEngine},get AnswerEngine(){return AnswerEngine},get Hen39(){return Hen39},get ExerciseUI(){return ExerciseUI},get renderSvgIcon(){return renderSvgIcon},get ShortcutManager(){return ShortcutManager},get UIEngine(){return UIEngine},get HenglishLayout(){return HenglishLayout}});
      HenglishMotion.load();HenglishMotion.bind();
      const hmOldSound=PaperDictation.sound.bind(PaperDictation);
      PaperDictation.sound=function(type){if(HenglishMotion.prefs.sound)return hmOldSound(type);};
      PaperDictation.celebration=()=>HenglishMotion.sentenceSuccess();
      PaperDictation.turn=function(direction){HenglishMotion.flip(document.getElementById('stage-center')||document.querySelector('#dictation-stage .grv-wrap'),direction);HenglishMotion.fade(document.querySelector('#dictation-stage .translation-box'));};
      const hmOldCheck=DictationEngine.checkCurrentAnswer.bind(DictationEngine);
      DictationEngine.checkCurrentAnswer=function(){
        const ret=hmOldCheck();const sent=this.getCurrentSentence(),state=sent&&AppState.session.checked[sent.id];
        if(state?.result){HenglishMotion.reveal();if(!state.result.isPerfect&&!state.revealed){
          const errors=document.querySelectorAll('#word-canvas .is-wrong');[...errors].slice(0,6).forEach(el=>HenglishMotion.animate(el,[{transform:'translateX(0)'},{transform:'translateX(-3px)'},{transform:'translateX(3px)'},{transform:'translateX(0)'}],225));
        }}return ret;
      };
      const hmOldReveal=DictationEngine.toggleRevealAnswer.bind(DictationEngine);
      DictationEngine.toggleRevealAnswer=function(){const ret=hmOldReveal();HenglishMotion.reveal();return ret;};
      const hmBaseDraw=HenglishLayout.draw.bind(HenglishLayout);
      HenglishLayout.draw=function(map){HenglishMotion.roadDraw(map,hmBaseDraw);};
      const hmOldTop=UIEngine.renderWorkspaceTopbarOnly.bind(UIEngine);
      UIEngine.renderWorkspaceTopbarOnly=function(){const ret=hmOldTop();HenglishMotion.decorate();return ret;};
      const hmOldRender=UIEngine.render.bind(UIEngine);
      UIEngine.render=function(){const previous=HenglishMotion.previous,ret=hmOldRender(),now=HenglishMotion.current();HenglishMotion.previous=now;HenglishMotion.decorate();HenglishMotion.enter(document.getElementById('view-root'),previous,now);return ret;};
      const hmOldModal=ShortcutManager.isAnyModalOpen.bind(ShortcutManager);
      ShortcutManager.isAnyModalOpen=()=>hmOldModal()||!!document.getElementById('hm-studio')?.open;
      // Counters, active navigation, saved marks and earned milestones.
      HenglishMotion.navIndicator=function(){
        const rail=document.querySelector('#sidebar .top-nav-primary');if(!rail)return;
        let line=rail.querySelector('.hm-active-indicator');if(!line){line=document.createElement('span');line.className='hm-active-indicator';line.setAttribute('aria-hidden','true');rail.prepend(line);}
        const active=rail.querySelector(':scope > .nav-item.active,:scope > .h38-nav-group > .h38-nav-trigger.active')|| (AppState.currentView==='ecosystem'?rail.querySelector(':scope > [data-route=classes]'):null);
        if(!active||!rail.clientHeight){line.style.opacity='0';return;}
        const r=active.getBoundingClientRect(),b=rail.getBoundingClientRect();line.style.top=(r.top-b.top+rail.scrollTop-rail.clientTop+3)+'px';line.style.height=Math.max(4,r.height-6)+'px';line.style.opacity='1';
      };
      const hmOldNav=UIEngine.updateNavActiveStates.bind(UIEngine);
      UIEngine.updateNavActiveStates=function(){const ret=hmOldNav();if(AppState.currentView==='ecosystem'){const b=document.querySelector('#sidebar .top-nav-primary > [data-route=classes]');if(b){b.classList.add('active');b.setAttribute('aria-current','page');}}HenglishMotion.navIndicator();return ret;};
      document.querySelector('#sidebar .top-nav-primary')?.addEventListener('scroll',()=>HenglishMotion.navIndicator(),{passive:true});
      addEventListener('resize',()=>HenglishMotion.navIndicator(),{passive:true});
      const hmProgressTop=UIEngine.renderWorkspaceTopbarOnly.bind(UIEngine);
      UIEngine.renderWorkspaceTopbarOnly=function(){
        const before=document.querySelector('#ws-topbar-holder .workspace-counter-block .bar i')?.style.width;
        const ret=hmProgressTop(),after=document.querySelector('#ws-topbar-holder .workspace-counter-block .bar i');
        if(after&&before&&before!==after.style.width)HenglishMotion.animate(after,[{width:before},{width:after.style.width}],360);
        return ret;
      };
      const hmDailyCheck=DictationEngine.checkCurrentAnswer.bind(DictationEngine);
      DictationEngine.checkCurrentAnswer=function(){
        const goal=Math.max(5,Number(AppState.settings.dailyGoal)||20),before=StatisticsEngine.getTodayPracticedCount();
        const ret=hmDailyCheck(),after=StatisticsEngine.getTodayPracticedCount();
        if(before<goal&&after>=goal){const stage=document.getElementById('dictation-stage');HenglishMotion.burst(stage,true);HenglishMotion.say(stage,'Đã đạt mục tiêu hôm nay!');}
        return ret;
      };
      const hmFocusFinish=StudyPlanner.finishTimer.bind(StudyPlanner);
      StudyPlanner.finishTimer=function(){
        const ret=hmFocusFinish();if(ret&&AppState.currentView==='focus'&&!document.getElementById('hs-focus-minimal')){
          const room=document.querySelector('.focus-room');HenglishMotion.ripple(room);HenglishMotion.say(room,'Hoàn thành phiên tập trung. Nghỉ một chút nhé!','star');
        }return ret;
      };
      const hmSeenRoad=new Map();
      const hmDecorateRoad=HenglishMotion.mapMark.bind(HenglishMotion);
      HenglishMotion.mapMark=function(map){
        hmDecorateRoad(map);
        const key=(AppState.currentView==='course-detail'?PaperDictation.course:AppState.currentView==='learning-roadmap'?Hen39.courseId:'exercise')+'|'+AppState.currentView;
        let seen=hmSeenRoad.get(key);if(!seen){seen=new Set();hmSeenRoad.set(key,seen);if(hmSeenRoad.size>30)hmSeenRoad.delete(hmSeenRoad.keys().next().value);}
        const isNewMap=!map._hmStamped;map._hmStamped=true;if(!isNewMap)return;
        for(const n of map.querySelectorAll('.done,.is-completed,.hp-goal-achieved')){
          const id=n.dataset.dpLesson??n.dataset.h39Node??n.dataset.exNbNode??(n.matches('.hp-goal-achieved')?'finish':'');
          if(!id&&id!==0)continue;if(seen.has(id))continue;seen.add(id);
          const badge=n.querySelector('.dp-node-medal,.h39-node-medal,.ex-nb-circle');
          HenglishMotion.animate(badge,[{transform:'scale(1.16) rotate(-5deg)',opacity:.65},{transform:'scale(.95) rotate(1deg)',opacity:1},{transform:'scale(1) rotate(0)'}],365);
          if(n.classList.contains('hp-goal-achieved')){HenglishMotion.burst(map,true);HenglishMotion.say(map,'Đã về đích!');}
        }
      };
      document.addEventListener('click',e=>{
        const b=e.target.closest('[data-h3-bookmark],[data-toggle-bookmark],[data-h5-fav],[data-h36-save],[data-ex-save],[data-vocab-save]');
        if(!b||!HenglishMotion.allowed())return;
        const attr=[...b.attributes].find(a=>/^data-(?:h3-bookmark|toggle-bookmark|h5-fav|h36-save|ex-save|vocab-save)$/.test(a.name));
        if(attr)requestAnimationFrame(()=>{
          const live=[...document.querySelectorAll('['+attr.name+']')].find(x=>x.getAttribute(attr.name)===attr.value)||b;
          HenglishMotion.animate(live,[{transform:'translateY(-6px) scale(.96)'},{transform:'translateY(2px) scale(1.06)'},{transform:'translateY(0) scale(1)'}],320);
        });
      },true);
      // Native modal open animation, including existing study, guide, and motion dialogs.
      document.addEventListener('click',e=>{
        if(!HenglishMotion.allowed())return;
        requestAnimationFrame(()=>{
          for(const dialog of document.querySelectorAll('dialog[open]')){
            if(dialog._hmAnimatedOpen)continue;dialog._hmAnimatedOpen=true;
            HenglishMotion.animate(dialog,[{opacity:.4,transform:'translateY(9px) scale(.975)'},{opacity:1,transform:'translateY(0) scale(1)'}],270);
            dialog.addEventListener('close',()=>{dialog._hmAnimatedOpen=false;},{once:true});
          }
        });
      },true);
      const hmHaniSave=HenglishPaper.save.bind(HenglishPaper);
      HenglishPaper.save=function(){const ret=hmHaniSave();HenglishMotion.decorate();for(const map of HenglishLayout.maps)HenglishMotion.mapMark(map);return ret;};

      function init() {
        StorageService.loadAll();
        Hen5.setupScenes();
        Hen5.bind();
        Hen33.bind();
        Hen4.setupArt();
        Hen4.bind();
        Hen3.bind();
        Hen2.bind();
        SettingsManager.applyTheme();
        AudioEngine.init();
        ShortcutManager.init();
        bindGlobalEvents();
        bindStudyEvents();
        StudyPlanner.bind();
        FocusMinimal.bind();
        CourseArt.bind();
        HabitBuilder.bind();
        StatsUI.bind();
        ImmersiveUI.bind();
        ContentGuard.bind();
        FlashcardEngine.bind();
        document.addEventListener('click',e=>{
          if(e.target.closest('[data-grv-retry-img]')){e.stopPropagation();const im=document.querySelector('.grv-photo-frame img');if(im){im.hidden=false;im.nextElementSibling.hidden=true;const src=im.src;im.removeAttribute('src');im.src=src;}return;}
          const grvSpeak=e.target.closest('[data-grv-speak]');
          if(grvSpeak){
            e.stopPropagation();
            DictationGroupReview.speakOne(Number(grvSpeak.getAttribute('data-grv-speak')));
            return;
          }
          if(e.target.closest('[data-grv-play-all]')){DictationGroupReview.toggleSeq();return;}
          if(e.target.closest('[data-grv-toggle-en]')){DictationGroupReview.toggleText('En');return;}
          if(e.target.closest('[data-grv-toggle-vi]')){DictationGroupReview.toggleVi();return;}
          if(e.target.closest('[data-grv-back]')){DictationGroupReview.backToLastSentence();return;}
          if(e.target.closest('[data-grv-continue]')){DictationGroupReview.continue();return;}
          const grvCard=e.target.closest('.grv-item[data-grv-idx]');
          if(grvCard){DictationGroupReview.selectOption(Number(grvCard.getAttribute('data-grv-idx')));return;}
          const copyBtn=e.target.closest('[data-copy-email]');
          if(copyBtn){
            const mail=copyBtn.getAttribute('data-copy-email')||'';
            const done=()=>showToast('Đã sao chép email',mail,'success');
            if(navigator.clipboard&&navigator.clipboard.writeText){
              navigator.clipboard.writeText(mail).then(done).catch(()=>{
                try{const ta=document.createElement('textarea');ta.value=mail;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();done();}catch(_){showToast('Email góp ý',mail,'info');}
              });
            }else{
              try{const ta=document.createElement('textarea');ta.value=mail;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();done();}catch(_){showToast('Email góp ý',mail,'info');}
            }
            return;
          }
          const smartBtn=e.target.closest('[data-about-smart]');
          if(smartBtn){
            const idx=smartBtn.getAttribute('data-about-smart');
            document.querySelectorAll('.about-smart-node').forEach(n=>n.classList.toggle('is-active',n.getAttribute('data-about-smart')===idx));
            document.querySelectorAll('.about-step').forEach(s=>s.classList.toggle('is-active',s.getAttribute('data-about-step')===idx));
            const targetStep=document.querySelector('.about-step[data-about-step="'+idx+'"]');
            if(targetStep){
              const r=targetStep.getBoundingClientRect();
              if(r.top<120||r.bottom>window.innerHeight-20){targetStep.scrollIntoView({behavior:'smooth',block:'center'});}
            }
            return;
          }
          const ab=e.target.closest('[data-about-jump]');
          if(ab){
            const targetId=ab.getAttribute('data-about-jump');
            const sec=document.getElementById(targetId);
            if(sec)sec.scrollIntoView({behavior:'smooth',block:'start'});
            document.querySelectorAll('.about-subnav-btn').forEach(b=>b.classList.toggle('active',b.getAttribute('data-about-jump')===targetId));
            return;
          }
          const menu=document.getElementById('top-nav-tools');
          if(menu&&menu.open&&(!e.target.closest('#top-nav-tools')||e.target.closest('[data-route]')))menu.open=false;
          const vDrop=document.getElementById('top-nav-vocab');
          if(vDrop&&!vDrop.classList.contains('h38-nav-group')&&(!e.target.closest('#top-nav-vocab')||e.target.closest('.top-nav-hover-menu [data-route]'))){
            vDrop.classList.remove('is-open');
            const tb=vDrop.querySelector(':scope > button');
            if(tb)tb.setAttribute('aria-expanded','false');
          }
        });
        // Subtle pointer spotlight for About feature cards on desktop
        if(window.matchMedia&&window.matchMedia('(pointer:fine)').matches){
          document.addEventListener('pointermove',e=>{
            const card=e.target.closest('.about-feature-card');
            if(!card)return;
            const rect=card.getBoundingClientRect();
            card.style.setProperty('--mx',((e.clientX-rect.left)/Math.max(rect.width,1)*100).toFixed(1)+'%');
            card.style.setProperty('--my',((e.clientY-rect.top)/Math.max(rect.height,1)*100).toFixed(1)+'%');
          },{passive:true});
        }
        window.addEventListener('scroll',()=>{
          if(AppState.currentView!=='about')return;
          const ids=['about-overview','about-features','about-guide','about-shortcuts','about-tips','about-feedback'];
          let active=ids[0];
          const offset=(document.getElementById('global-header')?.offsetHeight||60)+120;
          ids.forEach(id=>{const el=document.getElementById(id);if(el&&el.getBoundingClientRect().top<=offset)active=id;});
          document.querySelectorAll('.about-subnav-btn').forEach(b=>b.classList.toggle('active',b.getAttribute('data-about-jump')===active));
        },{passive:true});
        document.addEventListener('keydown',e=>{
          if(e.key==='Escape'){
            const menu=document.getElementById('top-nav-tools');if(menu&&menu.open)menu.open=false;
            const vDrop=document.getElementById('top-nav-vocab');if(vDrop&&!vDrop.classList.contains('h38-nav-group')){vDrop.classList.remove('is-open');const tb=vDrop.querySelector(':scope > button');if(tb)tb.setAttribute('aria-expanded','false');}
          }
        });

        // Global Scroll-Reveal Engine across all views (never delays interactive controls or leaves items hidden)
        const RevealEngine={
          _io:null,
          _mo:null,
          _timer:null,
          _fallbackTimer:null,
          SELECTOR:[
            '.about-section','.about-feature-card','.about-step','.about-tip-item','.about-acc','.about-smartart',
            '.study-section','.study-module','.study-metric','.study-course','.study-choice','.study-level','.study-class-card','.study-test-item',
            '.road-step','.fc-catalog-hero','.fc-mode-card','.fc-setup-card','.fc-topic-card','.fc-result-card',
            '.board-card','.stat-card','.card:not(.dictation-card):not(.qe4-q-card):not(.modal-card)'
          ].join(','),
          init(){
            if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion:reduce)').matches)return;
            if('IntersectionObserver' in window){
              this._io=new IntersectionObserver(entries=>{
                entries.forEach(en=>{
                  if(en.isIntersecting){
                    en.target.classList.add('is-revealed');
                    this._io.unobserve(en.target);
                  }
                });
              },{threshold:0.06,rootMargin:'0px 0px -36px 0px'});
            }
            const root=document.getElementById('view-root');
            if(root&&'MutationObserver' in window){
              this._mo=new MutationObserver(()=>{
                clearTimeout(this._timer);
                this._timer=setTimeout(()=>this.scan(root),40);
              });
              this._mo.observe(root,{childList:true,subtree:true});
            }
          },
          scan(scope){
            const root=scope||document.getElementById('view-root');
            if(!root)return;
            if(['dictation','exercise-run','focus'].includes(AppState.currentView))return;
            const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion:reduce)').matches;
            const nodes=Array.from(root.querySelectorAll(this.SELECTOR)).filter(el=>{
              if(el.dataset.rvBound==='1')return false;
              if(el.closest('.modal-overlay,.modal-card,.about-subnav,.fc-exam-sticky,.fc-exam-card,#global-header,.study-list-switch'))return false;
              if(el.classList.contains('about-section')&&el.id==='about-overview')return false;
              return true;
            });
            if(!nodes.length)return;
            const vh=window.innerHeight||800;
            nodes.forEach((el,i)=>{
              el.dataset.rvBound='1';
              if(reduced||!this._io){el.classList.add('rv-item','is-revealed');return;}
              el.classList.add('rv-item');
              const rect=el.getBoundingClientRect();
              // Compute subtle stagger relative to siblings in same parent
              const sibIdx=el.parentElement?Array.prototype.indexOf.call(el.parentElement.children,el):i;
              el.style.setProperty('--rv-d',(Math.min(Math.max(sibIdx,0),6)*55)+'ms');
              if(rect.top<vh*0.96&&rect.bottom>-20){
                requestAnimationFrame(()=>el.classList.add('is-revealed'));
              }else{
                this._io.observe(el);
              }
            });
            // Safety fallback: ensure nothing stays hidden if scroll container behaves unexpectedly
            clearTimeout(this._fallbackTimer);
            this._fallbackTimer=setTimeout(()=>{
              root.querySelectorAll('.rv-item:not(.is-revealed)').forEach(el=>{
                const r=el.getBoundingClientRect();
                if(r.top<(window.innerHeight||800)+120)el.classList.add('is-revealed');
              });
            },700);
          }
        };
        window.RevealEngine=RevealEngine;
        RevealEngine.init();

        // Floating In-Page Mini Study Widget
        const MiniWidget={
          KEY:'henglish_mini_widget_v1',
          REMIND_KEY:'henglish_mini_reminder_v1',
          _host:null,
          open:false,
          remind:null,
          loadRemind(){
            if(this.remind)return this.remind;
            let raw=null;
            try{raw=JSON.parse(localStorage.getItem(this.REMIND_KEY)||'null');}catch(_){}
            const d=raw&&typeof raw==='object'?raw:{};
            this.remind={
              dismissedDate:typeof d.dismissedDate==='string'?d.dismissedDate:'',
              autoPromptDate:typeof d.autoPromptDate==='string'?d.autoPromptDate:''
            };
            return this.remind;
          },
          saveRemind(){
            try{localStorage.setItem(this.REMIND_KEY,JSON.stringify(this.loadRemind()));}catch(_){}
          },
          init(){
            this.loadRemind();
            try{this.open=localStorage.getItem(this.KEY)==='1';}catch(_){this.open=false;}
            if(document.getElementById('mini-widget-host'))return;
            const host=document.createElement('aside');
            host.id='mini-widget-host';
            host.className='mini-widget-host';
            host.setAttribute('aria-label','Widget học tập mini');
            host.innerHTML=
              '<div id="mini-widget-panel" class="mini-widget-panel" hidden>'+
                '<div class="mw-head">'+
                  '<span class="mw-brand"><span class="mw-brand-dot">'+renderSvgIcon('book-open',{width:14,height:14})+'</span><span>HENGLISH Mini</span></span>'+
                  '<div class="mw-head-btns">'+
                    '<button type="button" class="mw-icon-btn" data-mw-toggle title="Thu gọn widget" aria-label="Thu gọn widget">'+renderSvgIcon('x',{width:15,height:15})+'</button>'+
                  '</div>'+
                '</div>'+
                '<div id="mw-remind-bar" class="mw-remind-bar" hidden>'+
                  '<div class="mw-remind-copy">'+renderSvgIcon('sparkles',{width:14,height:14})+'<span id="mw-remind-text"></span></div>'+
                  '<button type="button" class="mw-remind-dismiss" data-mw-dismiss title="Ẩn nhắc hôm nay" aria-label="Ẩn nhắc hôm nay">'+renderSvgIcon('x',{width:13,height:13})+'</button>'+
                '</div>'+
                '<div class="mw-stats">'+
                  '<div class="mw-stat s-flame"><strong id="mw-streak">0d</strong><small>Streak</small></div>'+
                  '<div class="mw-stat s-today"><strong id="mw-today">0/20</strong><small>Hôm nay</small></div>'+
                  '<div class="mw-stat s-srs"><strong id="mw-srs">0</strong><small>Cần ôn</small></div>'+
                '</div>'+
                '<div class="mw-progress">'+
                  '<div class="mw-progress-meta"><span>Mục tiêu Dictation</span><span id="mw-pct">0%</span></div>'+
                  '<div class="mw-bar"><i id="mw-bar-fill" style="width:0%"></i></div>'+
                '</div>'+
                '<div class="mw-timer-box">'+
                  '<div class="mw-timer-copy"><strong id="mw-timer">25:00</strong><small id="mw-timer-state">Focus timer</small></div>'+
                  '<div class="mw-timer-actions">'+
                    '<button type="button" class="mw-timer-btn" id="mw-timer-btn" data-plan-timer="toggle">Bắt đầu</button>'+
                    '<button type="button" class="mw-timer-reset" data-plan-timer="reset" title="Đặt lại timer" aria-label="Đặt lại timer">'+renderSvgIcon('rotate-ccw',{width:13,height:13})+'</button>'+
                  '</div>'+
                '</div>'+
                '<div class="mw-links">'+
                  '<button type="button" class="mw-link-btn" data-mw-nav data-route="courses">'+renderSvgIcon('headphones',{width:14,height:14})+' Dictation</button>'+
                  '<button type="button" class="mw-link-btn" data-mw-nav data-route="flashcards">'+renderSvgIcon('layers',{width:14,height:14})+' Flashcards</button>'+
                  '<button type="button" class="mw-link-btn" data-mw-nav data-fc-open-due>'+renderSvgIcon('repeat',{width:14,height:14})+' Recall</button>'+
                  '<button type="button" class="mw-link-btn" data-mw-nav data-route="focus">'+renderSvgIcon('clock',{width:14,height:14})+' Focus</button>'+
                '</div>'+
              '</div>'+
              '<button type="button" class="mini-widget-fab" id="mini-widget-fab" data-mw-toggle aria-expanded="false" aria-label="Mở widget học tập mini">'+
                '<span class="mw-fab-dot" id="mw-fab-dot" hidden aria-hidden="true"></span>'+
                '<span class="mw-fab-icon">'+renderSvgIcon('clock',{width:15,height:15})+'</span>'+
                '<span class="mw-fab-label">Mini Widget</span>'+
                '<span class="mw-fab-timer" id="mw-fab-timer"></span>'+
              '</button>';
            document.body.appendChild(host);
            this._host=host;

            host.addEventListener('click',e=>{
              if(e.target.closest('[data-mw-toggle]')){this.toggle();return;}
              if(e.target.closest('[data-mw-dismiss]')){this.dismissToday();return;}
              if(e.target.closest('[data-mw-nav]')&&window.innerWidth<=600){
                this.open=false;
                try{localStorage.setItem(this.KEY,'0');}catch(_){}
                this.applyOpen();
              }
            });

            // Cross-tab live sync
            window.addEventListener('storage',e=>{
              if(!e.key)return;
              if([STORAGE_KEYS.PROGRESS,STORAGE_KEYS.SETTINGS,STORAGE_KEYS.VOCAB_SRS,STORAGE_KEYS.VOCAB_MASTERY,STORAGE_KEYS.VOCABULARY,StudyPlanner.key,this.REMIND_KEY].includes(e.key)){
                try{
                  if(e.key===STORAGE_KEYS.PROGRESS)AppState.progress=StorageService.read(STORAGE_KEYS.PROGRESS,{});
                  else if(e.key===STORAGE_KEYS.SETTINGS){
                    const ss=StorageService.read(STORAGE_KEYS.SETTINGS,{});
                    AppState.settings=Object.assign({},DEFAULT_SETTINGS,ss);
                    SettingsManager.applyTheme();
                  }else if(e.key===STORAGE_KEYS.VOCAB_SRS)AppState.vocabSRS=StorageService.read(STORAGE_KEYS.VOCAB_SRS,{});
                  else if(e.key===STORAGE_KEYS.VOCAB_MASTERY)AppState.vocabMastery=StorageService.read(STORAGE_KEYS.VOCAB_MASTERY,{});
                  else if(e.key===STORAGE_KEYS.VOCABULARY)AppState.vocabulary=StorageService.read(STORAGE_KEYS.VOCABULARY,{});
                  else if(e.key===StudyPlanner.key)StudyPlanner.state=null;
                  else if(e.key===this.REMIND_KEY)this.remind=null;
                }catch(_){}
                this.sync();
                if(e.key===StudyPlanner.key&&['home','focus'].includes(AppState.currentView))StudyPlanner.render();
              }
            });

            document.addEventListener('play',e=>{if(e.target?.tagName==='AUDIO'&&LCLearning.host()?.contains(e.target)){LCLearning.stop();LCLearning.say('Đang nghe bản thu của bạn.');}},true);
      document.addEventListener('visibilitychange',()=>{
              if(!document.hidden)this.sync();
            });

            this.applyOpen();
            this.sync();
          },
          toggle(){
            this.open=!this.open;
            try{localStorage.setItem(this.KEY,this.open?'1':'0');}catch(_){}
            this.applyOpen();
            this.sync();
          },
          applyOpen(){
            const p=document.getElementById('mini-widget-panel');
            const fab=document.getElementById('mini-widget-fab');
            if(p)p.hidden=!this.open;
            if(fab)fab.setAttribute('aria-expanded',this.open?'true':'false');
          },
          dismissToday(){
            const r=this.loadRemind();
            r.dismissedDate=todayISO();
            this.saveRemind();
            this.sync();
          },
          maybeDailyPrompt(){
            const r=this.loadRemind();
            const today=todayISO();
            if(r.autoPromptDate===today)return;
            if(['dictation','exercise-run','focus'].includes(AppState.currentView))return;
            const s=this.snapshot();
            if(s.today>=s.daily&&s.srsDue===0)return;
            r.autoPromptDate=today;
            this.saveRemind();
            this.open=true;
            try{localStorage.setItem(this.KEY,'1');}catch(_){}
            this.applyOpen();
            this.sync();
          },
          snapshot(){
            const st=(typeof StatisticsEngine!=='undefined')?StatisticsEngine.getSummary():{streak:0,todayPracticed:0};
            const daily=Math.max(5,Number(AppState.settings&&AppState.settings.dailyGoal||20));
            const today=st.todayPracticed||0;
            const pct=Math.min(100,Math.round(today/daily*100));
            const srsDue=(typeof FlashcardEngine!=='undefined'&&FlashcardEngine.getDueCount)?FlashcardEngine.getDueCount():0;
            const rem=(typeof StudyPlanner!=='undefined')?StudyPlanner.timerRemaining():0;
            const running=!!(typeof StudyPlanner!=='undefined'&&StudyPlanner.read().timer.end);
            return {streak:st.streak||0,today,daily,pct,srsDue,rem,running};
          },
          sync(){
            const hiddenRoute=['dictation','exercise-run','focus'].includes(AppState.currentView);
            document.body.classList.toggle('mw-hidden-route',hiddenRoute);
            const s=this.snapshot();
            const r=this.loadRemind();
            const today=todayISO();
            const needsStudy=s.today<s.daily||s.srsDue>0;
            const set=(id,v)=>{const el=document.getElementById(id);if(el)el.textContent=v;};

            set('mw-streak',s.streak+'d');
            set('mw-today',s.today+'/'+s.daily);
            set('mw-srs',String(s.srsDue));
            set('mw-pct',s.pct+'%');
            const fill=document.getElementById('mw-bar-fill');if(fill)fill.style.width=s.pct+'%';
            const timeStr=formatDuration(s.rem);
            set('mw-timer',timeStr);
            set('mw-timer-state',s.running?'Đang chạy…':s.rem===0?'Hoàn thành!':'Focus timer');
            set('mw-timer-btn',s.running?'Tạm dừng':s.rem?'Bắt đầu':'Chạy lại');

            const fab=document.getElementById('mini-widget-fab');
            const dot=document.getElementById('mw-fab-dot');
            if(fab)fab.classList.toggle('has-reminder',needsStudy&&r.dismissedDate!==today&&!this.open);
            if(dot)dot.hidden=!(needsStudy&&r.dismissedDate!==today&&!this.open);
            set('mw-fab-timer',s.running?timeStr:(s.srsDue>0?s.srsDue+' ôn':(s.today<s.daily?(s.daily-s.today)+' câu':'')));

            const bar=document.getElementById('mw-remind-bar');
            const barText=document.getElementById('mw-remind-text');
            if(bar&&barText){
              if(r.dismissedDate===today&&needsStudy){
                bar.hidden=true;
              }else if(needsStudy){
                const bits=[];
                if(s.today<s.daily)bits.push('còn '+(s.daily-s.today)+' câu hôm nay');
                if(s.srsDue>0)bits.push(s.srsDue+' từ cần ôn');
                barText.textContent=(s.streak>0?'Giữ streak '+s.streak+' ngày - ':'Nhắc học: ')+bits.join(' · ')+'.';
                bar.classList.remove('is-done');
                bar.hidden=false;
              }else{
                barText.textContent='Tuyệt vời! Bạn đã đạt mục tiêu hôm nay.';
                bar.classList.add('is-done');
                bar.hidden=false;
              }
            }
          }
        };
        window.MiniWidget=MiniWidget;
        MiniWidget.init();

        ExerciseUI.bind();
        const filters=StorageService.read('henglish_catalog_prefs_v1',{});
        for(const k of ['mode','level','status','courseTrack','courseOrder'])if(typeof filters[k]==='string')StudyUI[k]=filters[k];
        if(!StorageService.read('henglish_dictation_layout_37',false)){StudyUI.mode='level';StorageService.write('henglish_dictation_layout_37',true);}
        const saveFilters=()=>StorageService.write('henglish_catalog_prefs_v1',Object.fromEntries(['mode','level','status','courseTrack','courseOrder'].map(k=>[k,StudyUI[k]])));
        let resultListenToken=0;
        function stopResultListening(){resultListenToken++;AudioEngine.stop();const b=document.getElementById('hen-result-listen');if(b)b.textContent='Nghe lại toàn bài';}
        document.addEventListener('change',e=>{
          const t=e.target;if(t.id==='hen-track'||t.id==='hen-sort'){StudyUI[t.id==='hen-track'?'courseTrack':'courseOrder']=t.value;saveFilters();UIEngine.render();}
          if(t.id==='study-level-filter')saveFilters();
          if(t.id==='hen-grv-rate'||t.id==='hen-grv-gap'){AppState.settings[t.id==='hen-grv-rate'?'groupReviewRate':'groupReviewGap']=Number(t.value);StorageService.saveSettings();}
        });
        document.addEventListener('click',e=>{
          if(e.target.closest('[data-study-status],[data-study-mode],[data-empty-action="clear-course-search"]'))saveFilters();
          const v=e.target.closest('#hen-result-vocab');
          if(v){stopResultListening();const ses=AppState.session,ids=new Set(ses.sentences.map(x=>x.id));const items=VocabularyEngine.getAllSheetVocab().filter(x=>ids.has(x.sentenceId));if(!items.length){showToast('Chưa có từ vựng','Bài này chưa có từ vựng trọng tâm.','warning');return;}Router.navigate('flashcards');FlashcardEngine.openDeck('session:'+ses.lessonId,ses.title,'Từ vựng của phiên vừa học',items);return;}
          const b=e.target.closest('#hen-result-listen');
          if(b){if(b.dataset.playing==='1'){delete b.dataset.playing;stopResultListening();return;}const token=++resultListenToken,sents=AppState.session.sentences.slice();b.dataset.playing='1';b.textContent='Dừng nghe';let i=0;const step=()=>{if(token!==resultListenToken||AppState.currentView!=='results')return;if(i>=sents.length){delete b.dataset.playing;b.textContent='Nghe lại toàn bài';return;}const sentence=sents[i++],opts={repeats:1,onError:()=>{delete b.dataset.playing;stopResultListening();},onEnded:()=>setTimeout(step,650)};if(sentence._lc)LCNative.playback(sentence,opts);else AudioEngine.speak(sentence.english,opts);};step();return;}
          if(AppState.currentView!=='results'&&resultListenToken){resultListenToken++;}
        });
        window.addEventListener('online',()=>{if(!ClassAccess.pending&&!AppState.data.syncing)DataService.load(false);});
        UIEngine.render();

        setTimeout(()=>Hen4.maybeOpen(),180);
        DataService.load(false).then(function () {
          FlashcardEngine.maybeNotifyDue();
          MiniWidget.maybeDailyPrompt();
          if (typeof ExerciseUI !== 'undefined' && ExerciseUI.maybeRestoreOnLoad) ExerciseUI.maybeRestoreOnLoad();
        });
        window.addEventListener('load', refreshIcons);
      }

      /* HENGLISH 5.0 Paper & Workspace polish: UI-only, no changes to learning or timer storage. */
      const HNPageTurn={
        pending:null,active:null,frame:0,
        target(){return AppState.currentView==='dictation'?document.getElementById('stage-center'):AppState.currentView==='course-detail'?document.querySelector('.dp-road-page'):AppState.currentView==='learning-roadmap'?document.querySelector('.h39-map-page'):null;},
        clear(){cancelAnimationFrame(this.frame);this.frame=0;this.active?.remove();this.active=null;},
        snapshot(el){
          if(!el?.isConnected||!HenglishMotion.allowed('flip')||el.clientWidth<100||el.clientHeight<65)return null;
          this.clear();
          const clone=el.cloneNode(true);
          clone.classList.add('hn-old-page');
          const originals=[el,...el.querySelectorAll('*')],copies=[clone,...clone.querySelectorAll('*')];
          // The old sheet is inert, and never competes with real IDs, controls, or editable elements.
          copies.forEach((c,i)=>{
            const o=originals[i];
            if(c.hasAttribute('id'))c.removeAttribute('id');
            for(const a of [...c.attributes])if(/^on/i.test(a.name)||a.name==='autofocus'||a.name==='contenteditable')c.removeAttribute(a.name);
            if(c.matches('input,textarea,select')){c.value=o.value;c.tabIndex=-1;}
            if(c.matches('canvas'))try{c.getContext('2d')?.drawImage(o,0,0);}catch(_){}
            if(c.matches('video,audio,iframe'))c.style.visibility='hidden';
          });
          clone.querySelectorAll('.hm-transient,.hn-paper-turn,.smart-hidden-input').forEach(n=>n.remove());
          clone.inert=true;clone.setAttribute('aria-hidden','true');
          return {clone,scroll:el.scrollTop,source:el};
        },
        flip(el,dir=1){
          const old=this.pending;this.pending=null;this.clear();
          if(!el?.isConnected||!HenglishMotion.allowed())return;
          if(!old||!HenglishMotion.allowed('flip')||el.clientWidth<100||el.clientHeight<65){
            HenglishMotion.animate(el,[{opacity:.78},{opacity:1}],180);return;
          }
          const w=el.clientWidth,h=el.clientHeight,reverse=dir<0,d=reverse?-1:1;
          const layer=document.createElement('div');layer.className='hn-paper-turn hm-transient';layer.setAttribute('aria-hidden','true');layer.inert=true;
          layer.style.setProperty('--hn-sheet',AppState.currentView==='dictation'?'var(--dp-paper)':'var(--hp-paper,var(--dp-paper))');
          const front=document.createElement('div'),shadow=document.createElement('div'),back=document.createElement('div');
          front.className='hn-paper-front';shadow.className='hn-paper-shadow';back.className='hn-paper-back';
          old.clone.style.setProperty('top',(-old.scroll)+'px','important');front.appendChild(old.clone);layer.append(front,shadow,back);el.appendChild(layer);this.active=layer;
          const point=(x,y)=>Math.round(reverse?w-x:x)+'px '+Math.round(y)+'px';
          const polygon=pts=>'polygon('+pts.map(p=>point(...p)).join(',')+')';
          const duration=Math.round((AppState.currentView==='dictation'?360:490)*(.85+.3*HenglishMotion.strength()));
          const start=performance.now();
          const draw=t=>{
            if(!layer.isConnected||!HenglishMotion.allowed('flip')||el.clientWidth!==w||el.clientHeight!==h||el.scrollTop!==0){this.clear();return;}
            const raw=Math.min(1,(t-start)/duration),p=raw*raw*(3-2*raw);
            if(raw>=1){this.clear();return;}
            // The peel advances from one corner. A narrowing reverse side and contact shadow follow the moving crease.
            const curl=Math.sin(Math.PI*p),bend=Math.min(55,h*.15)*curl,fold=Math.min(82,w*.10)*curl;
            const x=w*(1-p),top=x-bend,mid=x,bottom=x+bend*.65;
            front.style.clipPath=polygon([[0,0],[top,0],[mid,h*.43],[bottom,h],[0,h]]);
            back.style.clipPath=polygon([[top,0],[top-fold*.63,0],[mid-fold,h*.42],[bottom-fold*.40,h],[bottom,h],[mid,h*.43]]);
            shadow.style.clipPath=polygon([[top-fold*.1,0],[top+fold*.8,0],[mid+fold*1.35,h*.43],[bottom+fold*.60,h],[bottom,h],[mid,h*.43]]);
            const bx=reverse?w-(x+bend):x-bend-fold, bw=Math.max(1,2*bend+fold);
            back.style.backgroundRepeat='no-repeat';back.style.backgroundSize=bw+'px 100%';back.style.backgroundPosition=bx+'px 0';
            const sx=reverse?w-(x+bend+fold*1.35):x-bend-fold*.1,sw=Math.max(1,2*bend+fold*1.45);
            shadow.style.backgroundRepeat='no-repeat';shadow.style.backgroundSize=sw+'px 100%';shadow.style.backgroundPosition=sx+'px 0';
            layer.style.opacity=String(Math.min(1,(1-raw)*12));
            this.frame=requestAnimationFrame(draw);
          };
          draw(start);
        }
      };
      HenglishMotion.flip=function(el,direction=1){HNPageTurn.flip(el,direction);};
      HenglishMotion.curl=function(){};
      PaperDictation.turn=function(direction){HenglishMotion.flip(HNPageTurn.target(),direction);};
      const hnSentenceGo=DictationEngine.goToSentence.bind(DictationEngine);
      DictationEngine.goToSentence=function(index){
        const before=AppState.session.sentenceIndex;
        HNPageTurn.pending=index!==before?HNPageTurn.snapshot(HNPageTurn.target()):null;
        try{return hnSentenceGo(index);}finally{HNPageTurn.pending=null;}
      };
      const HNWorkspace={
        focusTab:'goals', resizeFrame:0,
        layout(){
          const root=document.getElementById('view-root'),dict=AppState.currentView==='dictation'&&!!root?.querySelector('#dictation-stage'),focus=AppState.currentView==='focus'&&!!root?.querySelector('.focus-room');
          document.body.classList.toggle('hn-dictation',dict);document.body.classList.toggle('hn-focus',focus);
          if(focus){
            this.tabs(root);
            const room=root.querySelector('.focus-room');
            const v=window.visualViewport;
            const vh=v?.height||window.innerHeight;
            const top=Math.max(0,room.getBoundingClientRect().top+window.scrollY);
            const mobileNav=document.querySelector('.mobile-nav');
            const nav=mobileNav&&getComputedStyle(mobileNav).display!=='none'?mobileNav.getBoundingClientRect().height:0;
            const immersive=document.body.classList.contains('focus-immersive')||document.body.classList.contains('h5-cinema-global');
            room.style.setProperty('--hn-focus-height',Math.max(250,Math.floor(vh-top-(immersive?0:nav)-10))+'px');
          }
        },
        tabs(root){
          const side=root.querySelector('.focus-side');
          if(!side||side.querySelector('.hn-focus-tabs'))return;
          const sections=[...side.querySelectorAll(':scope > .focus-glass')];
          if(!sections.length)return;
          const tabs=document.createElement('div');tabs.className='hn-focus-tabs';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Tùy chọn không gian tập trung');
          const panels=document.createElement('div');panels.className='hn-focus-panels';
          const groups=[['goals','target','Mục tiêu'],['scene','image','Không gian'],['audio','headphones','Âm thanh']];
          groups.forEach(([key,icon,label])=>{
            const b=document.createElement('button');b.type='button';b.id='hn-focus-tab-'+key;b.dataset.hnFocusTab=key;b.setAttribute('role','tab');b.setAttribute('aria-controls','hn-focus-panel-'+key);b.innerHTML=StudyUI.icon(icon,15)+'<span>'+label+'</span>';tabs.appendChild(b);
            const p=document.createElement('div');p.id='hn-focus-panel-'+key;p.dataset.hnFocusPanel=key;p.className='hn-focus-panel';p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby',b.id);panels.appendChild(p);
          });
          sections.forEach((s,i)=>{
            const key=s.classList.contains('h5-focus-audio')?'audio':s.classList.contains('h5-focus-style')||s.querySelector('.focus-scenes')?'scene':'goals';
            panels.querySelector('[data-hn-focus-panel="'+key+'"]').appendChild(s);
          });
          side.prepend(tabs,panels);this.select(this.focusTab);
          const btn=root.querySelector('.focus-room-header [data-focus-minimal]');
          if(btn){btn.innerHTML=StudyUI.icon('maximize',15)+'<span>Chỉ đồng hồ</span>';btn.title='Chỉ hiện đồng hồ lớn toàn màn hình · Esc hoặc bấm để trở lại';}
        },
        select(key,focus=false){
          if(!['goals','scene','audio'].includes(key))return;this.focusTab=key;
          document.querySelectorAll('[data-hn-focus-tab]').forEach(b=>{const selected=b.dataset.hnFocusTab===key;b.setAttribute('aria-selected',String(selected));b.tabIndex=selected?0:-1;if(selected&&focus)b.focus();});
          document.querySelectorAll('[data-hn-focus-panel]').forEach(p=>p.hidden=p.dataset.hnFocusPanel!==key);
          const scroll=document.querySelector('.hn-focus-panels');if(scroll)scroll.scrollTop=0;
        },
        schedule(){cancelAnimationFrame(this.resizeFrame);this.resizeFrame=requestAnimationFrame(()=>this.layout());}
      };
      const hnRender=UIEngine.render.bind(UIEngine);
      UIEngine.render=function(){
        const view=AppState.currentView,old=HenglishMotion.previous;
        if(old?.view!==view)HNPageTurn.clear();
        if(old?.view===view&&['course-detail','learning-roadmap'].includes(view)){
          const now=HenglishMotion.current();
          if(now.road!==old.road||now.roadCourse!==old.roadCourse||now.course!==old.course)HNPageTurn.pending=HNPageTurn.snapshot(HNPageTurn.target());
        }
        try{return hnRender();}finally{if(view!=='dictation')HNPageTurn.pending=null;HNWorkspace.layout();HNWorkspace.schedule();}
      };
      document.addEventListener('click',e=>{const b=e.target.closest('[data-hn-focus-tab]');if(b)HNWorkspace.select(b.dataset.hnFocusTab);});
      document.addEventListener('keydown',e=>{const b=e.target.closest('[data-hn-focus-tab]');if(b&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const keys=['goals','scene','audio'],i=keys.indexOf(b.dataset.hnFocusTab);HNWorkspace.select(keys[e.key==='Home'?0:e.key==='End'?2:(i+(e.key==='ArrowLeft'?2:1))%3],true);}});
      document.addEventListener('pointerdown',()=>HNPageTurn.clear(),true);
      document.addEventListener('keydown',()=>HNPageTurn.clear(),true);
      addEventListener('resize',()=>{HNPageTurn.clear();HNWorkspace.schedule();},{passive:true});
      window.visualViewport?.addEventListener('resize',()=>HNWorkspace.schedule(),{passive:true});
      // Fullscreen when the browser permits it; keep the existing overlay fallback inside GAS if denied.
      const hnMinimalOpen=FocusMinimal.open.bind(FocusMinimal),hnMinimalClose=FocusMinimal.close.bind(FocusMinimal);
      FocusMinimal.open=function(){
        if(this.active)return;
        hnMinimalOpen();if(!this.active)return;
        const gen=(this.hnGen||0)+1;this.hnGen=gen;this.hnOwnFullscreen=false;
        if(!document.fullscreenElement&&document.documentElement.requestFullscreen){
          try{Promise.resolve(document.documentElement.requestFullscreen()).then(()=>{
            if(this.active&&this.hnGen===gen)this.hnOwnFullscreen=true;
            else if(!this.active&&document.fullscreenElement===document.documentElement)document.exitFullscreen?.().catch(()=>{});
          }).catch(()=>{});}catch(_){}
        }
      };
      FocusMinimal.close=function(restore=true){
        const own=this.hnOwnFullscreen;this.hnOwnFullscreen=false;this.hnGen=(this.hnGen||0)+1;hnMinimalClose(restore);
        if(own&&document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});
        HNWorkspace.schedule();
      };
      document.addEventListener('fullscreenchange',()=>{if(FocusMinimal.active&&FocusMinimal.hnOwnFullscreen&&!document.fullscreenElement)FocusMinimal.close();HNWorkspace.schedule();});

      /* Feedback sheet for answered questions only. Original grading, answer data and next handlers stay intact. */
      const HNAnswerSheet={
        identity:null,sheet:null,collapsed:false,
        describe(){
          if(AppState.currentView!=='flashcards')return null;
          const st=FlashcardEngine.state();
          if(st.screen==='summary'&&st.test?.phase==='run'&&st.test.answered){
            const t=st.test,q=t.questions[t.index];return q?{kind:'practice',owner:t,index:t.index,q,next:'[data-fc-test-next]'}:null;
          }
          if(st.screen==='quiz'&&st.quiz&&st.quiz.picked!==null){
            const z=st.quiz,q=z.questions[z.index];return q?{kind:'quiz',owner:z,index:z.index,q,next:'[data-fc-quiz-next]'}:null;
          }
          if(st.screen==='recall-session'&&st.recall?.revealed&&st.recall.queue[st.recall.index]){
            const r=st.recall;return {kind:'recall',owner:r,index:r.index,q:r.challenge,next:'[data-srs-next]'};
          }
          return null;
        },
        same(a,b){return !!a&&!!b&&a.kind===b.kind&&a.owner===b.owner&&a.index===b.index;},
        remove(){this.sheet?.remove();this.sheet=null;},
        layout(){
          if(!this.sheet?.isConnected)return;
          const main=document.getElementById('main-content'),r=main?.getBoundingClientRect(),vw=window.innerWidth;
          const left=Math.max(0,r?.left||0),right=Math.min(vw,r?.right||vw),width=Math.max(1,right-left);
          const v=window.visualViewport, vh=v?.height||window.innerHeight;
          const nav=document.querySelector('.mobile-nav'),nr=nav?.getBoundingClientRect();
          const navHeight=nav&&nr&&getComputedStyle(nav).display!=='none'&&nr.height>0&&nr.top>=0&&nr.top<vh?Math.max(0,vh-nr.top):0;
          const gap=width<=600?6:12;
          const bottom=Math.max(gap,navHeight+gap+(v?Math.max(0,window.innerHeight-v.height-v.offsetTop):0));
          this.sheet.style.setProperty('--hn-sheet-x',(left+width/2)+'px');
          this.sheet.style.setProperty('--hn-sheet-width',Math.min(800,width-gap*2)+'px');
          this.sheet.style.setProperty('--hn-sheet-bottom',bottom+'px');
          this.sheet.style.setProperty('--hn-sheet-max',Math.max(130,Math.min(vh*.77,vh-navHeight-24,660))+'px');
        },
        quizFeedback(d){
          const q=d.q,correct=q.options.find(o=>o.correct),chosen=q.options[d.owner.picked],ok=!!chosen?.correct,it=q.item||{};
          const node=document.createElement('div');node.className='fc-feedback-box '+(ok?'ok':'bad');
          node.innerHTML='<div class="fc-feedback-title">'+renderSvgIcon(ok?'check-circle-2':'alert-circle',{width:18,height:18})+(ok?'Chính xác!':'Chưa đúng – xem lại nhé')+'</div>'+
            (correct?'<div>Đáp án đúng: <strong>'+escapeHtml(correct.label)+'</strong></div>':'')+
            (!ok&&chosen?'<div style="color:var(--muted)">Bạn chọn: '+escapeHtml(chosen.label)+'</div>':'')+
            (it.english?'<div class="hn-answer-example-label">Ví dụ trong bài học</div><div>'+escapeHtml(it.english)+' <button type="button" class="btn btn-outline btn-sm" style="min-height:28px;padding:2px 8px" data-fc-speak-text="'+escapeHtml(it.english)+'" data-fc-speak-rate="1">'+renderSvgIcon('volume-2',{width:13,height:13})+' Nghe</button></div>':'')+
            (it.vietnamese?'<div style="color:var(--muted)">'+escapeHtml(it.vietnamese)+'</div>':'');
          return node;
        },
        refresh(){
          const d=this.describe(),previous=this.identity,changed=!this.same(d,previous);
          this.remove();
          if(!d){
            this.identity=null;this.collapsed=false;
            if(previous&&AppState.currentView==='flashcards'){
              try{window.scrollTo({top:0,left:0,behavior:'instant'});}catch(_){window.scrollTo(0,0);}
            }
            return;
          }
          const root=document.getElementById('view-root'),next=root?.querySelector(d.next);
          if(!root||!next)return;
          if(changed)this.collapsed=false;
          const oldFoot=next.closest('.fc-stage-foot,.hs-recall-actions');
          const answer=d.kind==='practice'?root.querySelector('.fc-feedback-box'):d.kind==='recall'?root.querySelector('.srs-answer-box'):this.quizFeedback(d);
          if(!answer||!oldFoot)return;
          const sheet=document.createElement('section');sheet.id='hn-answer-sheet';sheet.setAttribute('aria-labelledby','hn-answer-title');sheet.className=changed?'hn-answer-enter':'';
          sheet.innerHTML='<header class="hn-answer-head"><h2 id="hn-answer-title">'+renderSvgIcon('book-open',{width:19,height:19})+' Đáp án &amp; giải thích</h2><button type="button" class="hn-answer-toggle" data-hn-answer-toggle aria-controls="hn-answer-body" aria-expanded="true"></button></header><div class="hn-answer-body" id="hn-answer-body"></div><footer class="hn-answer-foot"></footer>';
          const body=sheet.querySelector('.hn-answer-body'),foot=sheet.querySelector('.hn-answer-foot');
          body.appendChild(answer);
          if(d.kind==='practice'&&d.q.type==='match'){
            const detail=document.createElement('div');detail.className='hn-answer-example-label';detail.textContent='Đã ghép '+d.q.left.length+' cặp từ – nghĩa.';answer.appendChild(detail);
          }
          if(d.kind==='recall'){
            const grammar=root.querySelector('.srs-grammar-wrap'),grades=root.querySelector('.srs-grade-row');
            if(grammar)body.appendChild(grammar);
            if(grades){
              const label=grades.previousElementSibling;
              if(label&&!label.matches('.srs-answer-box,.srs-grammar-wrap')&&label.textContent.includes('Bạn nhớ mục này')){label.className='hn-grade-label';foot.appendChild(label);}
              else{const l=document.createElement('div');l.className='hn-grade-label';l.textContent='Bạn nhớ mục này tốt đến mức nào?';foot.appendChild(l);}
              foot.appendChild(grades);
            }
          }else{
            // The progress footer is reused rather than creating a second control or bypassing its event.
            if(d.kind==='quiz'){const hint=document.createElement('span');hint.className='hn-enter-hint';hint.innerHTML='<kbd>Enter</kbd> Tiếp tục';oldFoot.prepend(hint);}
          }
          next.setAttribute('data-hn-next','');foot.appendChild(oldFoot);
          this.identity=d;document.body.appendChild(sheet);this.sheet=sheet;
          this.toggle(this.collapsed,false);this.layout();
          if(changed)next.focus({preventScroll:true});
        },
        toggle(value,focus=true){
          if(!this.sheet)return;
          this.collapsed=value;
          const b=this.sheet.querySelector('[data-hn-answer-toggle]'),body=this.sheet.querySelector('.hn-answer-body');
          body.hidden=value;b.setAttribute('aria-expanded',String(!value));
          b.innerHTML=renderSvgIcon(value?'chevron-up':'chevron-down',{width:15,height:15})+(value?'Xem giải thích':'Thu gọn');
          if(focus)b.focus({preventScroll:true});
        },
        blocked(){return !!document.querySelector('dialog[open],#settings-modal:not(.hidden),#shortcuts-modal:not(.hidden),#confirm-modal:not(.hidden),#sentence-drawer:not(.hidden),#image-lightbox:not(.hidden),#content-protection-overlay:not([hidden]),#hs-focus-minimal');}
      };
      const hnFlashRender=UIEngine.render.bind(UIEngine);
      UIEngine.render=function(){const ret=hnFlashRender();HNAnswerSheet.refresh();return ret;};
      document.addEventListener('click',e=>{if(e.target.closest('[data-hn-answer-toggle]'))HNAnswerSheet.toggle(!HNAnswerSheet.collapsed);});
      // Capture only answered practice, quiz and Recall. The first Enter continues to check answers using the original engine.
      document.addEventListener('keydown',e=>{
        const d=HNAnswerSheet.describe();
        if(!d||!HNAnswerSheet.same(d,HNAnswerSheet.identity)||!HNAnswerSheet.sheet?.isConnected||e.defaultPrevented||e.isComposing||e.keyCode===229||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||HNAnswerSheet.blocked())return;
        const field=e.target.closest?.('textarea,select,input,[contenteditable=true]');
        if(field&&!field.disabled&&!field.readOnly)return;
        if(e.key==='Enter'){
          const control=e.target.closest?.('button,a');
          if(control&&!HNAnswerSheet.sheet.contains(control)&&!control.disabled)return;
          e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)HNAnswerSheet.sheet.querySelector(d.next)?.click();return;
        }
        if(d.kind==='recall'&&/^[1-4]$/.test(e.key)&&!field){
          e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)HNAnswerSheet.sheet.querySelector('[data-srs-grade="'+e.key+'"]')?.click();return;
        }
        if(e.key==='Escape'&&!HNAnswerSheet.collapsed){e.preventDefault();e.stopImmediatePropagation();HNAnswerSheet.toggle(true);}
      },true);
      addEventListener('resize',()=>HNAnswerSheet.layout(),{passive:true});
      window.visualViewport?.addEventListener('resize',()=>HNAnswerSheet.layout(),{passive:true});

      /* 6.8 Shadowing recognition: isolated, session-only assessment of recognized words. */
      const HS68Shadow=__createHS68Shadow({get HS7(){return HS7},get AppState(){return AppState},get AudioEngine(){return AudioEngine}});

      /* HENGLISH 6.1 — Smart Learning. Local-first; the existing engines remain authoritative. */
      const HS7=__createHS7({get renderSvgIcon(){return renderSvgIcon},get escapeHtml(){return escapeHtml},get StorageService(){return StorageService},get todayISO(){return todayISO},get FlashcardEngine(){return FlashcardEngine},get Hen3(){return Hen3},get AppState(){return AppState},get findSentenceMeta(){return findSentenceMeta},get ReviewEngine(){return ReviewEngine},get ExerciseUI(){return ExerciseUI},get Hen4(){return Hen4},get StatisticsEngine(){return StatisticsEngine},get HS9(){return HS9},get UIEngine(){return UIEngine},get showToast(){return showToast},get HS6Navigation(){return HS6Navigation},get StudyUI(){return StudyUI},get Router(){return Router},get DictationEngine(){return DictationEngine},get showConfirm(){return showConfirm},get ToeicListeningNav(){return ToeicListeningNav},get HS68Shadow(){return HS68Shadow},get AudioEngine(){return AudioEngine}});
      HS6Navigation.review=()=>HS7.reviewHTML();
      const hs7RecordOutcome=ReviewEngine.recordOutcome.bind(ReviewEngine);
      ReviewEngine.recordOutcome=function(id,...args){const ret=hs7RecordOutcome(id,...args);if(AppState.session.mode==='smart-review'){const confidence=Hen3.read();if(confidence[id]&&confidence[id].due<=Date.now()){confidence[id].due=Date.parse(AppState.review[id]?.nextReviewAt)||Date.now();StorageService.write(Hen3.key,confidence);}}if(AppState.session.mode==='smart-review'||['mistakes','due','bookmarks','random'].includes(AppState.session.mode))HS7.log('sentences',id);return ret;};
      const hs7PushWrong=ExerciseUI.pushWrongToQueue.bind(ExerciseUI);
      ExerciseUI.pushWrongToQueue=function(...args){const ret=hs7PushWrong(...args);HS7.archiveExam();return ret;};
      const hs7UpdateQueue=ExerciseUI.updateQueueAfterReview.bind(ExerciseUI);
      ExerciseUI.updateQueueAfterReview=function(...args){HS7.archiveExam();const ret=hs7UpdateQueue(...args);HS7.archiveExam();return ret;};
      const hs7FinishExam=ExerciseUI.finish.bind(ExerciseUI);
      ExerciseUI.finish=function(reason){const s=this.session,was=s?.finished;const ret=hs7FinishExam(reason);if(s?.isReviewSession&&!was&&s.finished&&s.score)for(const r of s.score.results||[]){if(r.state!=='blank')HS7.log('exams',String(r._sourceTestId||'review')+'::'+r.q.id);}return ret;};
      const hs7Navigate=Router.navigate.bind(Router);
      Router.navigate=function(...args){const before=AppState.currentView;const ret=hs7Navigate(...args);if(before==='listening-studio'&&AppState.currentView!==before)HS7.cleanupStudio();return ret;};
      const hs7Reset=StorageService.resetAllData.bind(StorageService);
      StorageService.resetAllData=function(){const r=hs7Reset();HS7.memory=null;try{localStorage.removeItem(HS7.key);}catch(_){}return r;};
      HS7.bind();

      /* ========================================================================
         6.2 ENGINEERING — independent modules, same single-file GAS runtime.
         Render caches are scoped to one synchronous render only. No course
         grants, audio recordings or private lesson payloads enter cloud/PWA.
         ======================================================================== */
      const HS8Perf={
        depth:0,cache:null,metrics:{renders:0,lastMs:0,avgMs:0,maxMs:0,iconsSkipped:0,iconsWritten:0,requests:0,coalesced:0,lastLoadMs:0},flight:null,
        memo(key,fn){if(!this.cache)return fn();if(this.cache.has(key))return this.cache.get(key);const value=fn();this.cache.set(key,value);return value;},
        install(){
          const engine=this, priorRender=UIEngine.render.bind(UIEngine);
          UIEngine.render=function(...args){const top=engine.depth++===0,start=performance.now();if(top)engine.cache=new Map();try{return priorRender(...args);}finally{engine.depth--;if(top){engine.cache=null;const ms=performance.now()-start,m=engine.metrics;m.renders++;m.lastMs=ms;m.avgMs+=(ms-m.avgMs)/m.renders;m.maxMs=Math.max(m.maxMs,ms);}}};
          // Memoize read-only derived indexes, not state-changing calls.
          for(const [obj,name] of [[HS7,'availableVocab'],[HS7,'dueVocab'],[HS7,'dueSentences'],[HS7,'examItems'],[HS7,'testMap'],[HS7,'examHistory'],[HS7,'evidence'],[HS7,'actual'],[FlashcardEngine,'getAllAvailableItemsMap']]){
            const old=obj[name].bind(obj),id=(obj===HS7?'smart:':'flash:')+name;
            obj[name]=function(...args){return engine.memo(id+':'+JSON.stringify(args),()=>old(...args));};
          }
          const priorLoad=DataService.load.bind(DataService);
          DataService.load=function(force=false){const signature=JSON.stringify(ClassAccess.tokens());if(!force&&engine.flight&&engine.flight.signature===signature){engine.metrics.coalesced++;return engine.flight.promise;}const start=performance.now(),flight={signature,promise:null};engine.metrics.requests++;const promise=Promise.resolve(priorLoad(force)).finally(()=>{engine.metrics.lastLoadMs=performance.now()-start;if(engine.flight===flight)engine.flight=null;});flight.promise=promise;engine.flight=flight;return promise;};
          // Keep phase 2 state fresh across tabs. Never reset an active study session.
          let timer;window.addEventListener('storage',e=>{if(!e.key)return;if(e.key===HS7.key)HS7.memory=null;
            const map={[STORAGE_KEYS.MISTAKES]:'mistakes',[STORAGE_KEYS.REVIEW]:'review',[STORAGE_KEYS.HISTORY]:'history',[STORAGE_KEYS.BOOKMARKS]:'bookmarks',[STORAGE_KEYS.NOTES]:'notes'};
            if(map[e.key])AppState[map[e.key]]=StorageService.read(e.key,map[e.key]==='history'?[]:{});
            if(e.key===HS7.key||map[e.key]||[ExerciseUI.STORE_HISTORY,ExerciseUI.STORE_QUEUE,STORAGE_KEYS.PROGRESS,STORAGE_KEYS.VOCAB_SRS,STORAGE_KEYS.VOCAB_MASTERY].includes(e.key)){UIEngine.updateSidebarBadges();clearTimeout(timer);timer=setTimeout(()=>{if(['home','smart-plan','review-hub','skill-map','mistake-notebook','engineering'].includes(AppState.currentView)&&!document.querySelector('#view-root textarea:focus,#view-root input:focus'))UIEngine.render();},180);}
          });
        }
      };
      // Optional same-origin PWA shell. GAS iframe and file:// intentionally do not register.
      const HS8PWA={
        status:'Chưa kiểm tra',prompt:null,registration:null,ready:false,
        standalone(){return !!(window.matchMedia?.('(display-mode: standalone)').matches||navigator.standalone);},
        async setup(){
          window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();this.prompt=e;this.status='Có thể cài đặt';HS8Engineering.repaint();});
          window.addEventListener('appinstalled',()=>{this.prompt=null;this.status='Đã cài đặt';HS8Engineering.repaint();});
          if(window.google?.script?.run||window.top!==window.self){this.status='Chế độ nhúng · cài đặt ngoại tuyến chưa khả dụng';return;}
          if(!window.isSecureContext||!('serviceWorker'in navigator)||!/^https?:$/.test(location.protocol)){this.status='Cài đặt ngoại tuyến chưa khả dụng trên kết nối này';return;}
          try{
            // Verify the optional manifest is a real companion, not a hosting fallback HTML.
            const response=await fetch('./manifest.webmanifest',{cache:'no-cache',credentials:'same-origin'});if(!response.ok)throw Error('manifest');
            const manifest=await response.json();if(manifest.id!=='henglish-study-6')throw Error('not HENGLISH manifest');
            document.getElementById('app-manifest-link').href=new URL('./manifest.webmanifest',location.href).href;
            this.registration=await navigator.serviceWorker.register('./sw.js',{scope:'./'});
            this.ready=!!(navigator.serviceWorker.controller||this.registration.active);
            this.status=this.standalone()?'Đang chạy như ứng dụng':this.ready?'Ứng dụng đã sẵn sàng dùng ngoại tuyến':'Đang chuẩn bị chế độ ngoại tuyến';
            navigator.serviceWorker.addEventListener('controllerchange',()=>{this.ready=true;this.status='Ứng dụng đã sẵn sàng dùng ngoại tuyến';HS8Engineering.repaint();});
            this.registration.addEventListener('updatefound',()=>{const w=this.registration.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed'){this.status=navigator.serviceWorker.controller?'Có bản cập nhật · đóng các tab để áp dụng':'Đã chuẩn bị chế độ ngoại tuyến · mở lại để sử dụng';HS8Engineering.repaint();}});});
          }catch(_){this.status='Tính năng cài ứng dụng chưa khả dụng';}
          HS8Engineering.repaint();
        },
        async install(){if(!this.prompt){showToast('Cài đặt ứng dụng','Nếu trình duyệt hỗ trợ, mở menu và chọn Cài đặt hoặc Thêm vào màn hình chính.','info');return;}try{await this.prompt.prompt();await this.prompt.userChoice;}catch(_){}this.prompt=null;HS8Engineering.repaint();}
      };
      // Allowlisted PERSONAL STUDY STORAGE only; private lesson/class grants never included.
      const HS8Sync={
        busy:false,status:'Chưa kết nối',remote:null,revision:null,limit:2000000,
        keys(){return [STORAGE_KEYS.PROGRESS,STORAGE_KEYS.HISTORY,STORAGE_KEYS.MISTAKES,STORAGE_KEYS.VOCABULARY,STORAGE_KEYS.BOOKMARKS,STORAGE_KEYS.REVIEW,STORAGE_KEYS.NOTES,STORAGE_KEYS.VOCAB_SRS,STORAGE_KEYS.VOCAB_MASTERY,Hen2.historyKey,Hen2.recentKey,Hen3.key,Hen5.key,Hen33.checkKey,HS7.key,ExerciseUI.STORE_HISTORY,ExerciseUI.STORE_QUEUE];},
        available(){return !!window.google?.script?.run&&!!window.crypto?.subtle;},
        rpc(name,...args){return new Promise((resolve,reject)=>{let done=false;const end=(fn,v)=>{if(done)return;done=true;clearTimeout(timer);fn(v);};const timer=setTimeout(()=>end(reject,Error('Máy chủ phản hồi quá lâu.')),30000);try{const runner=window.google.script.run.withSuccessHandler(x=>end(resolve,x)).withFailureHandler(()=>end(reject,Error('Chưa thể kết nối dịch vụ đồng bộ. Kiểm tra quyền truy cập.')));if(typeof runner[name]!=='function')throw Error('Dịch vụ đồng bộ chưa sẵn sàng.');runner[name](...args);}catch(e){end(reject,e);}});},
        snapshot(){const data={};for(const key of this.keys()){const raw=localStorage.getItem(key);if(raw!==null){JSON.parse(raw);data[key]=raw;}}return {format:'henglish-smart-sync',version:1,createdAt:new Date().toISOString(),data};},
        validate(s){if(!s||s.format!=='henglish-smart-sync'||s.version!==1||!s.data||Array.isArray(s.data)||typeof s.data!=='object')throw Error('Bản sao không hợp lệ.');const allowed=new Set(this.keys()),data={};for(const [k,v] of Object.entries(s.data)){if(!allowed.has(k)||typeof v!=='string')throw Error('Bản sao chứa khóa không được phép.');const parsed=JSON.parse(v);if(parsed===null||typeof parsed!=='object')throw Error('Dữ liệu không hợp lệ.');data[k]=v;}if(new TextEncoder().encode(JSON.stringify(data)).length>this.limit)throw Error('Bản sao vượt giới hạn.');return data;},
        b64(bytes){let s='';for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(s);},
        unb64(s){if(typeof s!=='string'||s.length>3000000||!/^[A-Za-z0-9+/]+={0,2}$/.test(s))throw Error('Bản mã không hợp lệ.');return Uint8Array.from(atob(s),x=>x.charCodeAt(0));},
        async key(pass,salt){if(typeof pass!=='string'||pass.length<12||pass.length>200)throw Error('Mật khẩu đồng bộ cần 12–200 ký tự.');const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:310000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);},
        async encrypt(s,pass){const text=new TextEncoder().encode(JSON.stringify(s));if(text.length>this.limit)throw Error('Dữ liệu vượt giới hạn; hãy dùng tính năng sao lưu trong Cài đặt.');const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),key=await this.key(pass,salt),cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode('HENGLISH-SYNC-1')},key,text);return {v:1,salt:this.b64(salt),iv:this.b64(iv),cipher:this.b64(new Uint8Array(cipher))};},
        async decrypt(e,pass){if(e?.v!==1)throw Error('Bản lưu trực tuyến không tương thích.');const salt=this.unb64(e.salt),iv=this.unb64(e.iv);if(salt.length!==16||iv.length!==12)throw Error('Bản mã không hợp lệ.');const key=await this.key(pass,salt);let bytes;try{bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode('HENGLISH-SYNC-1')},key,this.unb64(e.cipher));}catch(_){throw Error('Sai mật khẩu hoặc bản đồng bộ bị hỏng.');}const s=JSON.parse(new TextDecoder().decode(bytes));this.validate(s);return s;},
        // All-or-rollback for local restore. Do not modify unsynced/device-only keys.
        apply(s){const data=this.validate(s),previous=new Map();for(const k of this.keys())previous.set(k,localStorage.getItem(k));try{for(const k of this.keys()){if(Object.hasOwn(data,k))localStorage.setItem(k,data[k]);else localStorage.removeItem(k);}}catch(e){for(const [k,v] of previous){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(_){}}throw Error('Không đủ dung lượng lưu trữ; đã thử khôi phục dữ liệu trước đó.');}},
        password(){const el=document.getElementById('hs8-pass');const pass=el?.value||'';if(el)el.value='';return pass;},
        async run(action,pass=''){
          if(this.busy)return;if(!this.available()){this.status='Đồng bộ chưa khả dụng trên thiết bị này. Vui lòng liên hệ quản trị viên.';HS8Engineering.repaint();return;}
          this.busy=true;this.status='Đang kết nối…';HS8Engineering.repaint();
          try{
            if(action==='status'){const r=await this.rpc('henglishSyncStatus');if(!r?.ok)throw Error('Không có tài khoản Google được xác thực phù hợp.');this.remote=r;this.revision=r.revision||0;this.status=r.revision?'Có bản đồng bộ · '+new Date(r.updatedAt).toLocaleString('vi-VN'):'Đã kết nối · chưa có bản đồng bộ';}
            else if(action==='push'){if(this.revision===null)throw Error('Hãy kiểm tra kết nối trước.');const e=await this.encrypt(this.snapshot(),pass);const r=await this.rpc('henglishSyncWrite',{expectedRevision:this.revision,envelope:e});if(r?.conflict){this.revision=null;throw Error('Bản lưu trực tuyến đã thay đổi từ thiết bị khác. Kiểm tra và tải về trước khi ghi lại.');}if(!r?.ok)throw Error('Không thể lưu bản đồng bộ.');this.remote=r;this.revision=r.revision;this.status='Đã gửi bản mã hóa · '+new Date(r.updatedAt).toLocaleString('vi-VN');}
            else if(action==='pull'){const r=await this.rpc('henglishSyncRead');if(!r?.ok||!r.envelope)throw Error('Chưa có dữ liệu trực tuyến.');const s=await this.decrypt(r.envelope,pass);this.revision=r.revision;this.remote=r;this.status='Đã xác thực bản lưu trực tuyến. Chờ xác nhận khôi phục.';HS8Engineering.repaint();showConfirm('Khôi phục bản học tập?', 'Thay thế dữ liệu học tập được đồng bộ trên thiết bị này bằng bản ngày '+new Date(s.createdAt).toLocaleString('vi-VN')+'. Cài đặt, mã lớp, phiên đang dở và avatar không bị thay thế. Nên tải bản sao lưu trước khi khôi phục.',()=>{try{this.apply(s);location.reload();}catch(e){this.status=e.message;HS8Engineering.repaint();}},'Khôi phục');}
          }catch(e){this.status=String(e.message||'Không thể đồng bộ.');}
          finally{this.busy=false;HS8Engineering.repaint();}
        },
        act(action){if(this.busy)return;if(action==='status'){this.run(action);return;}const pass=this.password();if(pass.length<12){this.status='Nhập mật khẩu riêng ít nhất 12 ký tự.';HS8Engineering.repaint();return;}
          if(action==='push'){if(this.revision===null){this.status='Kiểm tra kết nối trước khi gửi.';HS8Engineering.repaint();return;}showConfirm('Gửi bản đồng bộ mã hóa?',this.revision?'Thao tác sẽ thay thế bản lưu trực tuyến hiện tại. Chỉ thực hiện nếu thiết bị này có dữ liệu mới nhất. Mật khẩu không được gửi lên máy chủ.':'Tạo bản lưu trực tuyến mã hóa từ tiến độ đã lưu trên thiết bị này. Hãy giữ mật khẩu để khôi phục trên máy khác.',()=>this.run('push',pass),'Gửi bản mã hóa');}else if(action==='pull')this.run('pull',pass);
        }
      };
      const HS8Engineering={
        results:null,esc:escapeHtml,
        repaint(){if(AppState.currentView!=='engineering')return;const status=document.getElementById('hs8-sync-status'),pwa=document.getElementById('hs8-pwa-status');if(status)status.textContent=HS8Sync.status;if(pwa)pwa.textContent=HS8PWA.status;document.querySelectorAll('[data-hs8-sync]').forEach(b=>{b.disabled=HS8Sync.busy;});},
        html(){const m=HS8Perf.metrics,bytes=(()=>{try{return HS8Sync.keys().reduce((n,k)=>n+(localStorage.getItem(k)||'').length*2,0);}catch(_){return 0;}})(),ms=n=>Number(n).toFixed(1)+' ms';return '<div class="hs6-hub hs7-page hs8-page">'+HS6Navigation.header('Hệ thống & Đồng bộ','Trạng thái ứng dụng, sao lưu và đồng bộ dữ liệu học tập.')+
          '<div class="hs6-review-summary"><div><span>Kết nối</span><strong>'+(navigator.onLine?'Online':'Offline')+'</strong></div><div><span>Thời gian hiển thị trung bình</span><strong>'+ms(m.avgMs)+'</strong></div><div><span>Dữ liệu học đã lưu</span><strong>'+Math.round(bytes/1024)+' KB</strong></div></div>'+
          '<section class="hs6-card"><div class="hs6-section-head"><h2>Hiệu năng & kiểm thử</h2><button class="btn btn-outline" data-hs8-refresh>Đo lại</button></div><div class="hs8-metrics"><span>Lượt cập nhật giao diện <b>'+m.renders+'</b></span><span>Lần hiển thị gần nhất <b>'+ms(m.lastMs)+'</b></span><span>Biểu tượng được tái sử dụng <b>'+iconRenderStats.iconsSkipped+'</b></span><span>Yêu cầu tải dữ liệu <b>'+m.requests+'</b></span><span>Lượt tải được tối ưu <b>'+m.coalesced+'</b></span><span>Tải dữ liệu gần nhất <b>'+ms(m.lastLoadMs)+'</b></span></div><button class="btn btn-primary" data-hs8-test>Chạy kiểm tra hệ thống</button><div id="hs8-test-results" role="status">'+(this.results||'')+'</div><p class="hs7-help">Các số đo trong phiên hiện tại, không phải thời gian tải mạng hay đánh giá hiệu năng thiết bị.</p></section>'+
          '<section class="hs6-card"><h2>Đồng bộ trực tuyến · tùy chọn</h2><p>Đồng bộ tiến độ, từ đã học, lịch sử luyện đề, lỗi sai, ghi chú và Smart Learning giữa các thiết bị bằng bản mã hóa. Không gửi mã lớp, phiên đang dở, avatar, mật khẩu hoặc bộ dữ liệu bài học từ máy chủ; từ vựng và ghi chú cá nhân được mã hóa cùng tiến độ.</p><p id="hs8-sync-status" role="status" class="hs8-status">'+this.esc(HS8Sync.status)+'</p><div class="hs8-sync-fields"><label>Mật khẩu đồng bộ riêng<input id="hs8-pass" type="password" minlength="12" maxlength="200" autocomplete="off" placeholder="Ít nhất 12 ký tự"></label><div class="hs7-actions"><button class="btn btn-outline" data-hs8-sync="status">Kiểm tra kết nối</button><button class="btn btn-primary" data-hs8-sync="push">Đồng bộ trực tuyến</button><button class="btn btn-outline" data-hs8-sync="pull">Khôi phục trực tuyến</button></div></div><p class="hs7-help">Đồng bộ cần tài khoản được cấp quyền. Bản lưu trực tuyến không tự gộp dữ liệu từ hai thiết bị. Nếu quên mật khẩu không thể khôi phục bản mã hóa. Hãy giữ bản sao lưu trước khi khôi phục.</p><button class="btn btn-outline" data-route="settings">Sao lưu &amp; cài đặt</button></section>'+
          '<section class="hs6-card"><h2>Ứng dụng &amp; Offline</h2><p id="hs8-pwa-status" class="hs8-status" role="status">'+this.esc(HS8PWA.status)+'</p><p>Có thể mở lại ứng dụng và xem nội dung công khai đã tải khi mất mạng. Nội dung riêng của lớp vẫn cần quyền truy cập.</p><button class="btn btn-primary" data-hs8-install>Cài ứng dụng</button><p class="hs7-help">Khả năng cài đặt và sử dụng ngoại tuyến tùy thuộc vào thiết bị và cách mở ứng dụng.</p></section></div>';},
        async test(){const results=[],add=(name,ok)=>results.push([name,!!ok]);let k='henglish_test_'+Date.now();try{localStorage.setItem(k,'1');add('Lưu dữ liệu trên thiết bị',localStorage.getItem(k)==='1');}catch(_){add('Lưu dữ liệu trên thiết bị',false);}finally{try{localStorage.removeItem(k);}catch(_){}}
          try{add('Dữ liệu học tập nhất quán',AppState.sentenceIndexMap.size===AppState.data.totalSentences);}catch(_){add('Dữ liệu học tập nhất quán',false);}
          try{const p=HS7.makePlan(30);add('Smart Daily Plan hợp lệ',p.tasks.every(x=>x.target>0&&x.minutes>0)&&p.tasks.reduce((n,t)=>n+t.minutes,0)<=30);add('Review Center không trùng câu',new Set(HS7.dueSentences().map(x=>x.id)).size===HS7.dueSentences().length);}catch(_){add('Smart Learning',false);}
          try{add('Bảo vệ nội dung lớp riêng',PublicSnapshot.sanitize({courses:[{id:'test-public',isPrivate:false},{id:'test-private',isPrivate:true}],tests:[{id:'test-1',isPrivate:true}],classes:[{id:'x'}]}).courses.length===1&&PublicSnapshot.sanitize({courses:[],tests:[{id:'test-1',isPrivate:true}]}).tests.length===0);}catch(_){add('Bảo vệ dữ liệu công khai',false);}
          try{const s={format:'henglish-smart-sync',version:1,createdAt:new Date().toISOString(),data:{}};const e=await HS8Sync.encrypt(s,'internal-test-only');const d=await HS8Sync.decrypt(e,'internal-test-only');add('Mã hóa và giải mã cục bộ',d.version===1);}catch(_){add('Mã hóa trên kết nối an toàn',false);}
          add('Icon sidebar gốc',!!document.querySelector('#sidebar [data-route="home"] [data-icon] svg')&&getComputedStyle(document.querySelector('#sidebar [data-route="home"] [data-icon]'),'::after').backgroundImage!=='none');
          this.results='<ul class="hs8-test-list">'+results.map(([n,ok])=>'<li><span class="'+(ok?'hs8-ok':'hs8-fail')+'">'+(ok?'✓':'!')+'</span> '+this.esc(n)+' <strong>'+(ok?'Đạt':'Kiểm tra lại')+'</strong></li>').join('')+'</ul>';const el=document.getElementById('hs8-test-results');if(el)el.innerHTML=this.results;},
        bind(){document.addEventListener('click',e=>{const b=e.target.closest('[data-hs8-sync],[data-hs8-test],[data-hs8-refresh],[data-hs8-install]');if(!b||b.disabled)return;if(b.dataset.hs8Sync)HS8Sync.act(b.dataset.hs8Sync);else if('hs8Test'in b.dataset)this.test();else if('hs8Install'in b.dataset)HS8PWA.install();else UIEngine.render();});window.addEventListener('online',()=>{if(AppState.currentView==='engineering')UIEngine.render();});window.addEventListener('offline',()=>{if(AppState.currentView==='engineering')UIEngine.render();});const start=()=>HS8PWA.setup();if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();}
      };
      const hs8Settings=UIEngine.renderSettingsView.bind(UIEngine);
      UIEngine.renderSettingsView=function(){return '<div class="h5-settings-tools"><button class="btn btn-outline" data-route="engineering">'+renderSvgIcon('settings',{width:17,height:17})+' Hệ thống &amp; đồng bộ</button></div>'+hs8Settings();};
      HS8Perf.install();HS8Engineering.bind();
      /* Phase 4: local-first education ecosystem; never changes class access or prior learning data. */
      const HS9=__createHS9({get escapeHtml(){return escapeHtml},get StorageService(){return StorageService},get AppState(){return AppState},get UIEngine(){return UIEngine},get todayISO(){return todayISO},get HS7(){return HS7},get HS6Navigation(){return HS6Navigation},get showToast(){return showToast},get showConfirm(){return showConfirm}});
      /* 6.6 — Google Sheets learning workspace. All original 6.4/6.5 views
         remain; this replaces only the local JSON classroom controller. */
      const HS9Cloud=__createHS9Cloud({get escapeHtml(){return escapeHtml},get LCModule(){return LCModule},get AppState(){return AppState},get UIEngine(){return UIEngine},get ClassroomTransport(){return ClassroomTransport},get DataService(){return DataService},get ClassAccess(){return ClassAccess},get HS9(){return HS9},get todayISO(){return todayISO},get HS7(){return HS7},get HS6Navigation(){return HS6Navigation},get showConfirm(){return showConfirm},get showToast(){return showToast}});
      HS9Cloud.init();
      HS9.html=()=>HS9Cloud.html();
      HS9Cloud.bind();

      /* 6.7 — enter only after an actual navigation or tab switch; preserve the native controls. */
      const h67Motion={
        key:null,
        panels(root){const page=root.querySelector('.hs6-hub,.h39-page,.study-shell,.h36-page,.h37-dictation,.hen2-lessons,.ex-shell');return page?[...page.children].filter(el=>el.matches('section,article,.hs6-review-summary,.hs9-grid,.hs6-card,.hs7-notebook-grid,.hs7-skill-grid,.dp-roadbook,.h39-book,.ex-notebook-wrap')):[...root.children].filter(el=>!el.matches('.hp-companion'));},
        tabKey(){const v=AppState.currentView;if(v==='ecosystem')return 'ec:'+HS9Cloud.tab;if(v==='flashcards')return 'fc:'+(AppState.flashcardState?.screen||'')+':'+(AppState.flashcardState?.mode||'');if(v==='course-detail')return 'course:'+StudyUI.lessonLayout;if(v==='mistake-notebook')return 'note:'+String(HS7.filter||'');return '';},
        after(root,previous){
          if(!root)return;const view=AppState.currentView,key=view+'|'+this.tabKey(),old=this.key;this.key=key;
          if(!old||old===key||!HenglishMotion.allowed()||['dictation','exercise-run','focus'].includes(view))return;
          const changed=previous!==view,els=this.panels(root);
          // The previous animation already handles the hero and course page-turn. Animate remaining sections only.
          const items=(changed?els.slice(1,5):els.filter(el=>!el.matches('.hs6-review-summary,.hs6-hub-head')).slice(0,4));
          items.forEach((el,i)=>{if(el.querySelector('video,iframe')||el.matches('.dp-roadbook,.h39-book'))return;HenglishMotion.animate(el,[{opacity:.65,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0)'}],260,{delay:Math.min(i,3)*36});});
        }
      };
      const h67Render=UIEngine.render.bind(UIEngine);
      UIEngine.render=function(){const root=document.getElementById('view-root'),previous=root?.dataset.view;if(HS68Shadow.active()&&AppState.currentView!=='listening-studio')HS68Shadow.cancel();const ret=h67Render();if(HS68Shadow.active()&&(HS7.studio.sentence!==HS68Shadow.run.sentence||HS68Shadow.target(HS7.studioSelection().s)!==HS68Shadow.run.target))HS68Shadow.cancel(true,true);h67Motion.after(root,previous);return ret;};
      // Keep the sliding rail measured after responsive changes or sidebar width transitions.
      const h67Rail=document.querySelector('#sidebar .top-nav-primary');
      if(h67Rail&&typeof ResizeObserver==='function'){let frame=0;const watcher=new ResizeObserver(()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>HenglishMotion.navIndicator());});watcher.observe(h67Rail);}
      document.addEventListener('toggle',e=>{const el=e.target;if(!(el instanceof HTMLDetailsElement)||!el.open||!el.closest('#view-root')||!HenglishMotion.allowed()||CSS.supports('selector(details::details-content)'))return;[...el.children].filter(n=>n.tagName!=='SUMMARY').slice(0,4).forEach(n=>HenglishMotion.animate(n,[{opacity:.55,transform:'translateY(-4px)'},{opacity:1,transform:'translateY(0)'}],200));},true);




      /* TOEIC Listening V3 integration. Dedicated overlay keeps legacy routing and audio UI untouched. */
      const LCModule=__createLCModule({get escapeHtml(){return escapeHtml},get ToeicListeningNav(){return ToeicListeningNav},get HS9Cloud(){return HS9Cloud},get LCLearning(){return LCLearning}});
      window.addEventListener('message',e=>LCModule.message(e));
      document.addEventListener('click',e=>{const el=e.target.closest('[data-hs-lc-open],[data-hs-lc-refresh],[data-hs-lc-test],[data-hs-lc-login]');if(!el)return;e.preventDefault();
        if(el.hasAttribute('data-hs-lc-test'))LCModule.launch(el.getAttribute('data-hs-lc-test'));
        else if(el.hasAttribute('data-hs-lc-login')){LCModule.close();Router.navigate('ecosystem')}
        else LCModule.open();
      });
      // TOEIC Listening is one section of the existing Exam Hub, with two nested views.
      // Keep the original listening-studio route internally (recorder, TTS, speech recognition, cleanup).
      const ToeicListeningNav=__createToeicListeningNav({get escapeHtml(){return escapeHtml},get LCModule(){return LCModule},get HS9Cloud(){return HS9Cloud},get Router(){return Router},get ExerciseUI(){return ExerciseUI},get LCLearning(){return LCLearning},get AppState(){return AppState},get UIEngine(){return UIEngine}});
      {const category=ExerciseUI.categoryLibrary;
       ExerciseUI.categoryLibrary=function(...args){const html=category.apply(this,args);
        if(this.activeCat!=='TOEIC'||!['ALL','Listening'].includes(this.activeSkill))return html;
        if(this.activeSkill==='Listening'&&!(args[0]||[]).some(t=>{const m=QuestionEngine.meta(t);return m.category==='TOEIC'&&String(m.skill).toLowerCase()==='listening';}))return ToeicListeningNav.testsOnly();
        // Insert below the existing skill selector and filter toolbar, not into the global hub.
        const panel=this.activeSkill==='Listening'?LCModule.entry():ToeicListeningNav.teaser();
        return html.replace(/(<section class="ex-toolbar">[\s\S]*?<\/section>)/,(_m,toolbar)=>toolbar+panel);
       };}
      {const render=UIEngine.render;UIEngine.render=function(...args){const result=render.apply(this,args);ToeicListeningNav.hydrate();return result;};}
      document.addEventListener('click',e=>{const el=e.target.closest('[data-toeic-listening],[data-toeic-start-test],[data-toeic-refresh]');if(!el)return;e.preventDefault();if(el.hasAttribute('data-toeic-start-test'))ToeicListeningNav.start(el.getAttribute('data-toeic-start-test'));else if(el.hasAttribute('data-toeic-refresh'))ToeicListeningNav.refresh();else ToeicListeningNav.navigate(el.getAttribute('data-toeic-listening'));});
      
      /* LC Learning Workspace — shared audio + source IDs + account-scoped progress. */
      const OriginalAudioEngine=__createOriginalAudioEngine({get AudioEngine(){return AudioEngine},get HS7(){return HS7},get AppState(){return AppState}});
      const LCLearning=__createLCLearning({get escapeHtml(){return escapeHtml},get LCModule(){return LCModule},get OriginalAudioEngine(){return OriginalAudioEngine},get AppState(){return AppState},get Router(){return Router},get ToeicListeningNav(){return ToeicListeningNav},get HS9Cloud(){return HS9Cloud}});
      // Original source is the default. The existing TTS, dictation and recording modules remain untouched.
      {const old=HS7.studioHTML.bind(HS7);HS7.studioHTML=function(){if(LCLearning.source==='lc')return LCLearning.html();return old().replace('</header>','</header>'+LCLearning.sourceBar());};}
      {const old=ToeicListeningNav.studioHeader.bind(ToeicListeningNav);ToeicListeningNav.studioHeader=function(){return old().replace('Phần này sử dụng giọng đọc TTS của thiết bị, tách biệt với audio đề thi.','Nguồn bài nghe cũ sử dụng giọng đọc TTS của thiết bị.');};}
      {const old=UIEngine.renderCourses;UIEngine.renderCourses=function(...args){if(LCLearning.dictationSource==='lc'){LCLearning.mode='dictation';return LCLearning.dictationHTML();}return '<section class="hs-toeic-teaser"><div><h2>Nguồn học liệu Dictation</h2>'+LCLearning.dictationTabs()+'</div></section>'+old.apply(this,args);};}
      {const old=UIEngine.renderDictation;UIEngine.renderDictation=function(...args){return (AppState.session?.sentences?.some(s=>s._lc)?'':'<div class="lcl-legacy-link"><button class="btn btn-outline btn-sm" type="button" data-lcl-act="dictation-entry">Dictation từ đề TOEIC</button></div>')+old.apply(this,args);};}
      {const old=UIEngine.render;UIEngine.render=function(...args){if(AppState.currentView!=='listening-studio'&&!LCLearning.dictationPage()&&LCLearning.token)LCLearning.leave();const out=old.apply(this,args);if(LCLearning.host())LCLearning.init();return out;};}
      {const old=HS9Cloud.clearSession;HS9Cloud.clearSession=function(...args){LCLearning.leave();const result=old.apply(this,args);LCLearning.render();return result;};}
      {const old=ToeicListeningNav.start;ToeicListeningNav.start=function(...args){LCLearning.leave();return old.apply(this,args);};}
      document.addEventListener('click',e=>{const el=e.target.closest('[data-lcl-act],[data-lcl-cue]');if(!el)return;const act=el.dataset.lclAct; e.preventDefault();if(el.hasAttribute('data-lcl-cue'))return LCLearning.selectCue(Number(el.dataset.lclCue));const L=LCLearning;
        if(['dictation-entry','dictation-lc','dictation-legacy'].includes(act)){
          if(L.saving)return;L.leave();L.target=null;L.dictationSource=act==='dictation-legacy'?'legacy':'lc';L.mode='dictation';L.filter='all';L.dictationKind='sentence';try{HS7.cleanupStudio();AudioEngine.stop();}catch(_){}if(AppState.currentView==='courses')UIEngine.render();else Router.navigate('courses');return;
        }
        if(act==='source-lc'||act==='source-legacy'){
          if(L.saving)return;L.leave();L.source=act==='source-legacy'?'legacy':'lc';if(act==='dictation-entry')L.mode='dictation';try{HS7.cleanupStudio();AudioEngine.stop();}catch(_){}if(AppState.currentView==='listening-studio')UIEngine.render();else ToeicListeningNav.navigate('studio');return;
        }
        if(act?.startsWith('mode-'))return L.switchMode(act.slice(5));if(act==='refresh')return L.init(true);if(act==='prev')return L.navCue(-1);if(act==='next')return L.navCue(1);if(act==='mark')return L.mark();if(act==='play'||act==='whole')return L.play(act==='whole');if(act==='stop'){L.stop();L.say('Đã dừng.');L.render();}if(act==='check'&&L.draft.trim())return L.save('dictation',L.draft);if(act==='reveal'){L.reveal=!L.reveal;L.render();}if(act==='retry'){L.resetCue();L.render();}if(act==='record-local')return L.recordLocal();if(act==='record-local-stop'&&L.recorder?.state==='recording')return L.recorder.stop();if(act==='recognize')return L.recognize();if(act==='rec-stop'&&L.recognizer){try{L.recognizer.stop();}catch(_){}}if(act==='self-done')return L.save('shadowing');if(act==='retry-save'&&L.savePending)return L.sendSave(L.savePending);
      });
      document.addEventListener('change',e=>{const key=e.target.dataset?.lclSelect,L=LCLearning,value=e.target.value;if(!key||L.saving||L.busy)return;if(key==='test')L.loadList(value);if(key==='part'){L.resetCue();L.part=value;L.group=null;L.progress={};L.render();}if(key==='group')L.openGroup(value);if(key==='filter')L.changeFilter(value);if(key==='dict-kind')L.changeKind(value);if(key==='rate'||key==='repeats'){L.stop();L[key]=Number(value);L.render();}});
      document.addEventListener('input',e=>{if(!e.target.hasAttribute('data-lcl-draft'))return;LCLearning.draft=e.target.value;const b=LCLearning.host()?.querySelector('[data-lcl-act="check"]');if(b)b.disabled=!e.target.value.trim()||LCLearning.saving;});
      window.addEventListener('pagehide',()=>{LCLearning.stop();LCLearning.releaseRecording();});
      document.addEventListener('play',e=>{if(e.target?.tagName==='AUDIO'&&LCLearning.host()?.contains(e.target)){LCLearning.stop();LCLearning.say('Đang nghe bản thu của bạn.');}},true);
      document.addEventListener('visibilitychange',()=>{if(document.hidden&&(OriginalAudioEngine.playing||LCLearning.recognizer||LCLearning.recorder||LCLearning.recordPending)){LCLearning.releaseRecording();LCLearning.stop();LCLearning.say('Đã tạm dừng khi chuyển tab.');LCLearning.render();}});

      /* One Dictation workspace for both legacy and LC sources. LC transcripts are fetched under the student's session, not copied into the public course catalog. */
      const LCNative=__createLCNative({get AppState(){return AppState},get LCModule(){return LCModule},get LCLearning(){return LCLearning},get HS9Cloud(){return HS9Cloud},get DictationEngine(){return DictationEngine},get showToast(){return showToast},get OriginalAudioEngine(){return OriginalAudioEngine},get AudioEngine(){return AudioEngine},get Hen2(){return Hen2},get escapeHtml(){return escapeHtml},get TimerManager(){return TimerManager}});
      {const previous=LCLearning.body;LCLearning.body=function(){const html=previous.call(this);if(this.mode!=='dictation'||!this.group||!this.cue())return html;
        const g=this.group,c=this.cue(),full=this.dictationKind==='full',rows=this.visibleCues(),label=g.part>=3?'hội thoại / bài nói':'nhóm câu';
        const base=html.slice(0,html.lastIndexOf('<div class="lcl-panel"><div class="lcl-title">'));return base+'<section class="lcl-panel"><h2>'+escapeHtml(this.label(g))+'</h2><p>'+ (full?'Chép toàn '+label:rows.length+' câu nghe · Chọn câu bắt đầu')+'</p>'+(full?'':'<label class="lcl-answer">Câu bắt đầu<select data-lcl-select="start-cue">'+this.options(rows.map(({c,i})=>[i,'Câu '+(i+1)+(c.speaker?' · '+c.speaker:'')+(c.letter?' · '+c.letter:'')]),this.cueIndex)+'</select></label>')+'<label class="lcl-answer">Chế độ Dictation<select data-lcl-select="native-difficulty">'+this.options([['basic','Basic'],['intermediate','Intermediate'],['vocab','Vocabulary'],['mistake','Mistake'],['advanced','Advanced'],['expert','Expert'],['blind','Blind']],AppState.settings.difficulty)+'</select></label><p class="lcl-muted">'+(c.source==='original'?'Audio gốc · Timestamps đã có trong LC':'TTS · Thiếu audio/timestamp phù hợp')+'</p><div class="lcl-actions">'+this.button('native-start','Bắt đầu / Tiếp tục',true,this.busy||this.saving)+this.button('native-restart','Bắt đầu lại',false,this.busy||this.saving)+'</div><p class="lcl-muted">Dùng chung giao diện Dictation: 7 chế độ, gợi ý, ghi chú, chấm câu, phím tắt, tự lưu và review.</p></section>';
      };}
      {const prior=DictationEngine.startSession.bind(DictationEngine);DictationEngine.startSession=function(config){if(config.sentences?.some(s=>s._lc)&&!LCNative.authorized()){showToast('Cần xác minh quyền truy cập','Mở lại nhóm câu trong TOEIC Dictation.','warning');return;}if(!config.sentences?.some(s=>s._lc)&&LCNative.context)LCNative.purge();return prior(config);};}
      {const prior=StorageService.saveActiveSession.bind(StorageService);StorageService.saveActiveSession=function(){if(AppState.session?.sentences?.some(s=>s._lc))return LCNative.saveDraft();return prior();};const clear=StorageService.clearSavedSession.bind(StorageService);StorageService.clearSavedSession=function(){if(LCNative.active()){LCNative.clearKey(LCNative.key(LCNative.context));return;}return clear();};}
      {const old=AudioEngine.stop.bind(AudioEngine);AudioEngine.stop=function(...args){if(OriginalAudioEngine.playing||OriginalAudioEngine.audio||OriginalAudioEngine.utterance)OriginalAudioEngine.stop();if(LCNative.context){if(!LCNative.mixLaunching){clearTimeout(LCNative.context.mixTimer);LCNative.context.mix=null;}LCNative.context.started=false;LCNative.paint(null,null);}return old(...args);};
        LCNative.tts=AudioEngine.speak.bind(AudioEngine);AudioEngine.speak=function(text,opts={}){if(LCNative.context&&!LCNative.authorized()&&['dictation','results','lesson-review'].includes(AppState.currentView)){LCNative.purge();return;}if(LCNative.authorized()&&['dictation','results','lesson-review'].includes(AppState.currentView)){const current=DictationEngine.getCurrentSentence(),candidates=LCNative.context.sentences,s=(current?._lc&&current.english===text?current:null)||candidates.find(x=>x.english===text);if(s)return LCNative.playback(s,opts);}return LCNative.tts(text,opts);};}
      {const old=ReviewPlayback.play.bind(ReviewPlayback);ReviewPlayback.play=function(owner,sent,opts={}){if(!sent?._lc)return old(owner,sent,opts);this.cancel();return LCNative.playback(sent,opts);};}
      {const old=AudioEngine.getVoiceShortLabel.bind(AudioEngine);AudioEngine.getVoiceShortLabel=function(){return LCNative.active()&&DictationEngine.getCurrentSentence()?._lc?.cue?.source==='original'?'Audio gốc TOEIC':old();};}
      {const prior=DictationEngine.checkCurrentAnswer.bind(DictationEngine);DictationEngine.checkCurrentAnswer=function(){const s=this.getCurrentSentence(),typed=s&&this.buildFullSentenceFromSlots(s),ret=prior();if(s?._lc&&LCNative.authorized()){const c=AppState.session.checked[s.id];if(c?.checkedOnce)LCNative.queue('lc.learn.save',s,{mode:'dictation',input:typed||'',difficulty:this.getDifficulty(),assisted:!!(c.everRevealed||c.hintsUsed||['intermediate','vocab','mistake'].includes(this.getDifficulty())),hints:c.hintsUsed||0});}return ret;};}
      {const prior=ReviewEngine.toggleBookmark.bind(ReviewEngine);ReviewEngine.toggleBookmark=function(id){const s=LCNative.meta(id)?.sentence,ret=prior(id);if(s)LCNative.queue('lc.learn.mark',s,{saved:!!AppState.bookmarks[id]});return ret;};}
      {const old=findSentenceMeta;findSentenceMeta=function(id){return old(id)||LCNative.meta(id);};}
      {const old=VocabularyEngine.getAllSheetVocab.bind(VocabularyEngine);VocabularyEngine.getAllSheetVocab=function(){const list=old();if(!LCNative.authorized())return list;const ctx=LCNative.context;for(const s of ctx.sentences)for(const phrase of s.vocab){const id=this.makeKey(s.id,phrase),saved=AppState.vocabulary[id];list.push({id,phrase,sentenceId:s.id,english:s.english,vietnamese:'',courseId:ctx.testId,courseName:ctx.name,lessonName:ctx.title,mastered:!!saved?.mastered,isSaved:!!saved});}return list;};}
      {const old=UIEngine.renderWorkspaceTopbarHTML.bind(UIEngine);UIEngine.renderWorkspaceTopbarHTML=function(){return old()+LCNative.info();};const feedback=UIEngine.buildFeedbackHTML.bind(UIEngine);UIEngine.buildFeedbackHTML=function(s){return feedback(s)+LCNative.transcript(s);};}
      {const old=Hen2.updatePlayer.bind(Hen2);Hen2.updatePlayer=function(){const ret=old();if(LCNative.authorized())LCNative.paint(LCNative.context.time,LCNative.context.activeCue);return ret;};}
      {const old=Hen2.reviewHTML.bind(Hen2);Hen2.reviewHTML=function(){let html=old();if(!LCNative.authorized())return html;const s=LCNative.context.sentences.find(s=>s._lc.full);if(s&&this.review?.ids?.includes(s.id)&&this.review.en&&['all','weak'].includes(this.review.tab))html+=LCNative.transcript(s,true);return html;};}
      {const old=Router.navigate.bind(Router);Router.navigate=function(view,params){const was=LCNative.context;const ret=old(view,params);if(was&&LCNative.context===was&&!['dictation','results','lesson-review'].includes(AppState.currentView)){LCNative.purge();}return ret;};}
      {const old=HS9Cloud.clearSession.bind(HS9Cloud);HS9Cloud.clearSession=function(...args){const active=LCNative.context;LCNative.purge();const ret=old(...args);if(active&&['dictation','results','lesson-review'].includes(AppState.currentView)){AppState.currentView='ecosystem';UIEngine.render();}return ret;};}
      {const old=ToeicListeningNav.start.bind(ToeicListeningNav);ToeicListeningNav.start=function(...args){LCNative.purge();return old(...args);};}
      document.addEventListener('click',e=>{if(e.target.closest('#ws-back-btn')&&LCNative.active()){e.preventDefault();e.stopImmediatePropagation();LCNative.back();return;}},true);
      document.addEventListener('click',e=>{const b=e.target.closest('[data-lcl-act="native-start"],[data-lcl-act="native-restart"],[data-lcn-sync],[data-lcn-back]');if(!b)return;e.preventDefault();if(b.hasAttribute('data-lcn-sync'))return LCNative.flush();if(b.hasAttribute('data-lcn-back'))return LCNative.back();LCNative.start(b.dataset.lclAct==='native-restart');});
      document.addEventListener('change',e=>{if(e.target.dataset?.lclSelect==='start-cue')LCLearning.selectCue(Number(e.target.value));if(e.target.dataset?.lclSelect==='native-difficulty'){AppState.settings.difficulty=e.target.value;StorageService.saveSettings();}});
      document.addEventListener('visibilitychange',()=>{if(document.hidden&&LCNative.context)AudioEngine.stop();});
      window.addEventListener('online',()=>LCNative.flush());
      setInterval(()=>{if(LCNative.context&&!LCNative.authorized()){LCNative.purge();if(['dictation','results','lesson-review'].includes(AppState.currentView)){AppState.currentView='ecosystem';UIEngine.render();}}},15000);

      /* P5: independent Reading V1; same Education session and API, no legacy workflow changed. */
      const RCModule=__createRCModule({get escapeHtml(){return escapeHtml},get HS9Cloud(){return HS9Cloud},get Router(){return Router}});
      RCModule.bind();
      {const previous=ExerciseUI.categoryLibrary;ExerciseUI.categoryLibrary=function(...args){
        const html=previous.apply(this,args);if(this.activeCat!=='TOEIC'||!['ALL','Reading'].includes(this.activeSkill))return html;
        const slot=RCModule.slot('catalog');const next=html.replace(/(<section class="ex-toolbar">[\s\S]*?<\/section>)/,(_m,toolbar)=>toolbar+slot);
        return next===html?slot+html:next;
      };}
      {const previous=HS9.html;HS9.html=function(...args){return previous.apply(this,args)+(HS9Cloud.session?RCModule.slot('assignments'):'');};}
      {const previous=UIEngine.renderStatistics;UIEngine.renderStatistics=function(...args){return previous.apply(this,args)+(HS9Cloud.session?RCModule.slot('analytics'):'');};}
      {const previous=UIEngine.render;UIEngine.render=function(...args){const out=previous.apply(this,args);RCModule.hydrate();return out;};}
      {const previous=HS9Cloud.clearSession;HS9Cloud.clearSession=function(...args){RCModule.reset();return previous.apply(this,args);};}

      window.addEventListener('storage',e=>{if(e.key!==HS9Cloud.rememberKey||HS9Cloud.session?.role!=='student'||!HS9Cloud.session?.remembered)return;let old=null,next=null;try{old=JSON.parse(e.oldValue||'null');next=JSON.parse(e.newValue||'null');}catch(_){}if(old?.token===HS9Cloud.session.token&&next?.token!==old.token){HS9Cloud.clearSession();HS9Cloud.notice='Đã đăng xuất hoặc đổi tài khoản ở tab khác.';DataService.load(false).catch(()=>{});UIEngine.render();}});
      setTimeout(()=>HS9Cloud.startup(),0);
      setInterval(()=>HS9Cloud.renewClassGrant(),5*60000);
      document.addEventListener('visibilitychange',()=>{if(!document.hidden)HS9Cloud.renewClassGrant();});
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
      } else {
        init();
      }
    })();
  