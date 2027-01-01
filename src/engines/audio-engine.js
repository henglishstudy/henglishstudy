// Factory: initialization and patch order are controlled by main.js.
export default function createAudioEngine(__hsDeps){
const AudioEngine = {
        supported: typeof window !== 'undefined' && 'speechSynthesis' in window,
        isIOS: typeof navigator !== 'undefined' && (/iP(hone|ad|od)/i.test(navigator.userAgent || '') || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)),
        currentVoice: null,
        _unlocked: false,
        _activeUtt: null,
        _speakTimer: null,
        _fallbackTimer: null,
        voiceScore(v) {
          const name=String(v.name||'')+' '+String(v.voiceURI||'');
          let score=0;
          if(/samantha|daniel|karen|serena|martha|arthur|ava|allison|nicky|aaron/i.test(name))score+=60;
          if(/natural|neural|premium|enhanced|chirp|wavenet/i.test(name))score+=100;
          if(/online|google|cloud/i.test(name)||v.localService===false)score+=25;
          if(/compact|espeak|festival|robot/i.test(name))score-=45;
          if(v.default)score+=1;
          return score;
        },
        accent() {
          const key=String(__hsDeps.AppState.settings.voiceURI||'');
          if(key.startsWith('auto:'))return key.slice(5);
          const chosen=__hsDeps.AppState.audio.voices.find(v=>v.voiceURI===key);
          return chosen&&chosen.lang||'en-US';
        },
        rankedVoices(accent, localOnly=false) {
          const lang=String(accent||'en-US').toLowerCase(), base=lang.split('-')[0];
          const voices=__hsDeps.AppState.audio.voices.filter(v=>!localOnly||v.localService!==false);
          const exact=voices.filter(v=>String(v.lang).toLowerCase()===lang);
          const candidates=exact.length?exact:voices;
          return candidates.slice().sort((a,b)=>(this.voiceScore(b)-this.voiceScore(a))||
            Number(String(b.lang).toLowerCase().startsWith(base))-Number(String(a.lang).toLowerCase().startsWith(base))||
            String(a.name).localeCompare(String(b.name)));
        },
        unlockIOS() {
          if (this._unlocked) return;
          this._unlocked = true;
          try {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (AC) {
              const ctx = new AC();
              const buf = ctx.createBuffer(1, 1, 22050);
              const src = ctx.createBufferSource();
              src.buffer = buf;
              src.connect(ctx.destination);
              if (src.start) src.start(0);
              if (ctx.state === 'suspended' && ctx.resume) ctx.resume().catch(() => {});
              setTimeout(() => { try { ctx.close && ctx.close(); } catch (e) {} }, 250);
            }
          } catch (e) {}
          try {
            if (this.supported && window.speechSynthesis.paused) window.speechSynthesis.resume();
          } catch (e) {}
        },
        init() {
          if (!this.supported) return;
          const loadVoices = () => {
            let all=[];
            try{all=window.speechSynthesis.getVoices()||[];}catch(e){}
            __hsDeps.AppState.audio.voices=all.filter(v=>v.lang&&/^en(?:[-_]|$)/i.test(v.lang));
            document.querySelectorAll('[data-setting-select="voiceURI"]').forEach(el=>{el.innerHTML=this.voiceOptions();});
            if(typeof __hsDeps.UIEngine !== 'undefined'&&__hsDeps.UIEngine.updateAudioStatusDOM)__hsDeps.UIEngine.updateAudioStatusDOM();
          };
          loadVoices();
          if(typeof window.speechSynthesis.addEventListener==='function')window.speechSynthesis.addEventListener('voiceschanged',loadVoices);
          else window.speechSynthesis.onvoiceschanged=loadVoices;
          // Pre-warm iOS audio session on very first touch/click
          const onceUnlock = () => {
            this.unlockIOS();
            loadVoices();
            window.removeEventListener('touchstart', onceUnlock);
            window.removeEventListener('pointerdown', onceUnlock);
          };
          window.addEventListener('touchstart', onceUnlock, { passive: true });
          window.addEventListener('pointerdown', onceUnlock, { passive: true });
        },
        voiceOptions() {
          const key=String(__hsDeps.AppState.settings.voiceURI||'');
          const valid=key===''||key==='auto:en-GB'||key==='auto:en-AU'||__hsDeps.AppState.audio.voices.some(v=>v.voiceURI===key);
          const options=[['','Tự chọn · Anh-Mỹ'],['auto:en-GB','Tự chọn · Anh-Anh'],['auto:en-AU','Tự chọn · Anh-Úc']];
          const list=options.map(([value,label])=>'<option value="'+(0,__hsDeps.escapeHtml)(value)+'" '+((valid?key:'')===value?'selected':'')+'>'+label+'</option>').join('');
          return list+(__hsDeps.AppState.audio.voices.length?'<optgroup label="Chọn giọng cụ thể">'+__hsDeps.AppState.audio.voices.slice().sort((a,b)=>this.voiceScore(b)-this.voiceScore(a)).map(v=>
            '<option value="'+(0,__hsDeps.escapeHtml)(v.voiceURI)+'" '+(key===v.voiceURI?'selected':'')+'>'+(0,__hsDeps.escapeHtml)(v.name+' ('+v.lang+')')+'</option>'
          ).join('')+'</optgroup>':'');
        },
        setPlayerStatus(status, isPlaying) {
          __hsDeps.AppState.audio.status = status || (isPlaying ? 'playing' : 'ready');
          __hsDeps.AppState.audio.isPlaying = !!isPlaying;
          if (typeof __hsDeps.UIEngine !== 'undefined' && __hsDeps.UIEngine.updateAudioStatusDOM) {
            __hsDeps.UIEngine.updateAudioStatusDOM();
          } else {
            const wf = document.getElementById('ws-waveform');
            if (wf) wf.classList.toggle('playing', !!isPlaying);
          }
        },
        stop(skipCancelIfIdle) {
          __hsDeps.AppState.audio.playToken = (__hsDeps.AppState.audio.playToken || 0) + 1;
          if (__hsDeps.AppState.audio.loopTimer) {
            clearTimeout(__hsDeps.AppState.audio.loopTimer);
            __hsDeps.AppState.audio.loopTimer = null;
          }
          if (this._speakTimer) { clearTimeout(this._speakTimer); this._speakTimer = null; }
          if (this._fallbackTimer) { clearTimeout(this._fallbackTimer); this._fallbackTimer = null; }
          this._activeUtt = null;
          __hsDeps.AppState.audio.remainingRepeats = 0;
          this.currentVoice=null;
          this.setPlayerStatus(__hsDeps.AppState.session.isPaused ? 'paused' : 'ready', false);
          if (this.supported) {
            try {
              if (!skipCancelIfIdle || window.speechSynthesis.speaking || window.speechSynthesis.pending) {
                window.speechSynthesis.cancel();
                return true;
              }
            } catch (e) {}
          }
          return false;
        },
        getSelectedVoice() {
          const uri=String(__hsDeps.AppState.settings.voiceURI||'');
          const picked = __hsDeps.AppState.audio.voices.find(v=>v.voiceURI===uri);
          if (picked) return picked;
          // On iOS Safari, prefer local voices first because cloud/remote voices can stay silent
          if (this.isIOS) return this.rankedVoices(this.accent(), true)[0] || this.rankedVoices(this.accent())[0] || null;
          return this.rankedVoices(this.accent())[0]||null;
        },
        getVoiceShortLabel() {
          const v=this.currentVoice||this.getSelectedVoice();
          if(!v)return this.accent();
          const name=String(v.name||'').replace(/Microsoft\s+|Google\s+/i,'').trim();
          return name.length>25?name.slice(0,24)+'…':name;
        },
        speak(text, options) {
          const cleanText = String(text || '').trim();
          if (!cleanText) return;
          if (!this.supported) {
            (0,__hsDeps.showToast)('Trình duyệt không hỗ trợ phát âm', 'Hãy dùng Chrome, Edge hoặc Safari phiên bản mới.', 'warning');
            if(options&&typeof options.onError==='function')options.onError('unsupported');return;
          }
          this.unlockIOS();
          const opts = options || {};
          if (!opts._fromPreviewSeq && typeof __hsDeps.FlashcardEngine !== 'undefined' && __hsDeps.FlashcardEngine.previewSeq && __hsDeps.FlashcardEngine.previewSeq.playing) {
            __hsDeps.FlashcardEngine.stopPreviewSeq(true);
          }
          // On iOS WebKit, calling cancel() when idle can drop the immediately following speak().
          const didCancel = this.stop(true);
          const token = __hsDeps.AppState.audio.playToken;

          const repeats = typeof opts.repeats === 'number' ? opts.repeats : 1;
          __hsDeps.AppState.audio.remainingRepeats = repeats === 0 ? 9999 : repeats;
          const rawRate = Number(opts.rate || __hsDeps.AppState.settings.rate || 1.0);
          const rateToUse = Math.max(0.5, Math.min(1.5, isNaN(rawRate) ? 1.0 : rawRate));
          __hsDeps.AppState.audio.lastRateUsed = rateToUse;

          const self = this;
          function playOnce() {
            if (token !== __hsDeps.AppState.audio.playToken) return;
            if (__hsDeps.AppState.audio.remainingRepeats <= 0) {
              self.setPlayerStatus(__hsDeps.AppState.session.isPaused ? 'paused' : 'ready', false);
              return;
            }
            let triedFallback=false, started=false, ended=false;
            try { if (window.speechSynthesis.paused) window.speechSynthesis.resume(); } catch (e) {}

            function launch(voice) {
              if (token !== __hsDeps.AppState.audio.playToken) return;
              if (self._fallbackTimer) { clearTimeout(self._fallbackTimer); self._fallbackTimer = null; }
              const utt = new SpeechSynthesisUtterance(cleanText);
              self._activeUtt = utt; // Prevent iOS GC from dropping utterance mid-playback
              self.currentVoice = voice || null;
              if (voice) {
                utt.voice = voice;
                utt.lang = voice.lang || self.accent();
              } else {
                utt.lang = opts.langOverride || self.accent();
              }
              utt.rate = rateToUse;
              utt.pitch = Math.max(0.7, Math.min(1.3, Number(__hsDeps.AppState.settings.pitch || 1.0)));
              utt.volume = 1.0;

              self.setPlayerStatus('playing', true);
              utt.onstart = function () {
                if (token !== __hsDeps.AppState.audio.playToken || self._activeUtt !== utt) return;
                started = true;
                if (typeof opts.onStarted === 'function') opts.onStarted();
                if (self._fallbackTimer) { clearTimeout(self._fallbackTimer); self._fallbackTimer = null; }
              };
              utt.onend = function () {
                if (token !== __hsDeps.AppState.audio.playToken || ended || self._activeUtt !== utt) return;
                ended = true;
                self._activeUtt = null;
                if (self._fallbackTimer) { clearTimeout(self._fallbackTimer); self._fallbackTimer = null; }
                __hsDeps.AppState.audio.remainingRepeats--;
                if (__hsDeps.AppState.audio.remainingRepeats > 0 && __hsDeps.AppState.currentView === 'dictation' && !__hsDeps.AppState.session.isPaused) {
                  const gapMs = Math.max(300, Math.min(2000, Number(__hsDeps.AppState.settings.repeatDelayMs || 650)));
                  __hsDeps.AppState.audio.loopTimer = setTimeout(playOnce, gapMs);
                } else {
                  self.setPlayerStatus(__hsDeps.AppState.session.isPaused ? 'paused' : 'ready', false);
                  if (typeof opts.onEnded === 'function') opts.onEnded();
                }
              };
              function failed(reason) {
                if (token !== __hsDeps.AppState.audio.playToken || ended || self._activeUtt !== utt) return;
                if (self._fallbackTimer) { clearTimeout(self._fallbackTimer); self._fallbackTimer = null; }
                if (!started && !triedFallback && reason !== 'not-allowed' && reason !== 'canceled' && reason !== 'interrupted' && voice) {
                  triedFallback = true;
                  // On iOS, falling back straight to voice=null lets Safari pick the native system English voice reliably
                  const alternative = self.isIOS ? null : (self.rankedVoices(opts.langOverride||self.accent(), true).find(v => v.voiceURI !== voice.voiceURI) || null);
                  launch(alternative);
                  return;
                }
                ended = true;
                self._activeUtt = null;
                self.setPlayerStatus(__hsDeps.AppState.session.isPaused ? 'paused' : 'ready', false);
                if(typeof opts.onError==='function')opts.onError(reason || 'unavailable');
                if (!opts.silentError && reason !== 'canceled' && reason !== 'interrupted') {
                  (0,__hsDeps.showToast)('Chưa thể phát âm thanh', self.isIOS ? 'Hãy tắt chế độ im lặng (công tắc bên hông iPhone) và bấm Nghe lại.' : 'Hãy nhấn nghe lại hoặc chọn giọng khác trong Cài đặt.', 'warning');
                }
              }
              utt.onerror = function (e) { failed(e && e.error); };
              // Safety watchdog on iOS: if a chosen voice silently never fires onstart, retry with system voice
              if (self.isIOS && voice && !triedFallback) {
                self._fallbackTimer = setTimeout(function () {
                  if (token === __hsDeps.AppState.audio.playToken && !started && !ended) {
                    self._activeUtt = null;
                    try { window.speechSynthesis.cancel(); } catch (e) {}
                    triedFallback = true;
                    setTimeout(function () { launch(null); }, 70);
                  }
                }, 950);
              }
              try {
                window.speechSynthesis.speak(utt);
              } catch (e) {
                failed('unavailable');
              }
            }
            launch(Object.prototype.hasOwnProperty.call(opts,'voiceOverride')?opts.voiceOverride:(opts.reviewSystemVoice ? null : self.getSelectedVoice()));
          }
          // If we had to cancel active speech on iOS, yield briefly so Safari doesn't drop the new utterance;
          // otherwise call synchronously so the iOS user-gesture requirement is satisfied 100%.
          if (didCancel && this.isIOS) {
            this._speakTimer = setTimeout(playOnce, 80);
          } else {
            playOnce();
          }
        },
        speakVocab(phrase) {
          const en = (0,__hsDeps.extractEnglishVocab)(phrase);
          if (!en) return;
          this.speak(en, { repeats: 1 });
        },
        speakSentence(isAutoPlay, customRate) {
          const sentence = __hsDeps.DictationEngine.getCurrentSentence();
          if (!sentence) return;
          const repeats = isAutoPlay ? Number(__hsDeps.AppState.settings.autoPlayCount) : 1;
          if (!isAutoPlay) {
            const checked = __hsDeps.AppState.session.checked[sentence.id] || {};
            checked.replayCount = (checked.replayCount || 0) + 1;
            __hsDeps.AppState.session.checked[sentence.id] = checked;

            const rec = __hsDeps.AppState.progress[sentence.id] || {
              sentenceId: sentence.id,
              attempts: 0,
              firstAttemptAccuracy: null,
              latestAccuracy: 0,
              replayCount: 0,
              hintsUsed: 0,
              revealedAnswer: false,
              assisted: false,
              isCompleted: false
            };
            rec.replayCount = (rec.replayCount || 0) + 1;
            __hsDeps.AppState.progress[sentence.id] = rec;
            __hsDeps.StorageService.saveProgress();
            if (typeof __hsDeps.UIEngine !== 'undefined' && __hsDeps.UIEngine.updateAudioStatusDOM) {
              __hsDeps.UIEngine.updateAudioStatusDOM();
            }
          }
          this.speak(sentence.english, { repeats: repeats, rate: customRate });
        },
        slowReplay() {
          this.speakSentence(false, 0.75);
        }
      };
return AudioEngine;
}
