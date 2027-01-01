// Factory: initialization and patch order are controlled by main.js.
export default function createLCNative(__hsDeps){
const LCNative={
        context:null,sending:false,pending:[],notice:'',version:1,
        active(){const ctx=this.context;return !!(ctx&&this.authorized()&&__hsDeps.AppState.session?.sentences?.some(s=>s._lc?.groupId===ctx.group.id));},
        authorized(){return !!(this.context&&__hsDeps.LCModule.session()?.token===this.context.token);},
        id(actor,t,v,g,c){return 'lc:'+JSON.stringify([actor,t,v,g,c]);},
        key(ctx){return 'henglish_lc_dictation_draft_v2:'+JSON.stringify([ctx.actor,ctx.testId,ctx.version,ctx.group.id,ctx.kind,ctx.filter]);},
        queueKey(ctx){return 'henglish_lc_dictation_outbox_v2:'+ctx.actor;},
        read(key,fallback){try{return JSON.parse(localStorage.getItem(key)||'null')??fallback;}catch(_){return fallback;}},
        write(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true;}catch(_){return false;}},
        clearKey(key){try{localStorage.removeItem(key);}catch(_){}},
        setNotice(text){this.notice=text;document.querySelectorAll('[data-lcn-status]').forEach(el=>{el.textContent=text;});},
        makeSentence(ctx,c){
          const g=ctx.group,full=c.id==='__group__',words=(g.vocab||[]).filter(v=>full||c.text.toLowerCase().includes(v.word.replace(/\s*\([^)]*\)\s*$/,'').toLowerCase()));
          const vocab=words.map(v=>v.word+(v.meaning?' — '+v.meaning:''));
          return {id:this.id(ctx.actor,ctx.testId,ctx.version,g.id,c.id),english:c.text,vietnamese:'',image:g.image||'',vocab,grammarNote:'',_lc:{testId:ctx.testId,version:ctx.version,groupId:g.id,cueId:c.id,cue:c,full,speaker:c.speaker||'',label:c.letter?'('+c.letter+')':c.kind==='question'&&c.q?'Question '+c.q:c.speaker||''}};
        },
        meta(id){if(!this.authorized())return null;const ctx=this.context,s=ctx.sentences.find(s=>s.id===id);return s?{sentence:s,index:ctx.sentences.indexOf(s),lesson:{id:ctx.group.id,name:ctx.title,sentences:ctx.sentences},course:{id:ctx.testId,name:ctx.name,isPrivate:true}}:null;},
        async start(restart=false){
          const L=__hsDeps.LCLearning;if(L.busy||L.saving||!L.group||L.mode!=='dictation')return;const token=L.session()?.token;if(!token)return;
          const choice={testId:L.testId,version:L.list.version,groupId:L.group.id,kind:L.dictationKind,filter:L.filter,cueId:L.cue()?.id,part:L.part,preferred:L.target?.cueId||L.cue()?.id,name:L.tests.find(t=>t.id===L.testId)?.name||'TOEIC Listening',back:__hsDeps.AppState.currentView};
          L.stop();L.busy=true;L.status='Đang xác minh học liệu…';L.render();
          try{
            const r=await __hsDeps.HS9Cloud.rpc('lc.learn.open',{testId:choice.testId,version:choice.version,groupId:choice.groupId});
            if(L.session()?.token!==token||!L.host()||L.testId!==choice.testId||L.group?.id!==choice.groupId)return;
            if(!r.actor?.id)throw Error('Cần cập nhật Code.gs lên phiên bản mới.');
            const ctx={...choice,actor:r.actor.id,token,group:r.group,progress:r.progress||{},fullProgress:r.fullProgress||{},title:L.label(r.group),sentences:[]};
            const mark=L.list.groups.find(g=>g.id===choice.groupId),cs=choice.kind==='full'?[r.group.full].filter(Boolean):r.group.cues.filter(c=>choice.filter!=='saved'||mark?.bookmarked||r.progress?.[c.id]?.saved);
            if(!cs.length)throw Error('Không có câu nghe phù hợp bộ lọc.');
            ctx.sentences=cs.map(c=>this.makeSentence(ctx,c));this.context=ctx;
            const queued=this.read(this.queueKey(ctx),[]);this.pending=(Array.isArray(queued)?queued:[]).filter(x=>x&&x.actor===ctx.actor&&x.payload?.eventId).slice(-200);this.notice='';
            for(const s of ctx.sentences){const data=s._lc.full?ctx.fullProgress:ctx.progress[s._lc.cueId];if(data?.saved)__hsDeps.AppState.bookmarks[s.id]=new Date().toISOString();else delete __hsDeps.AppState.bookmarks[s.id];if(data?.d&&!__hsDeps.AppState.progress[s.id])__hsDeps.AppState.progress[s.id]={sentenceId:s.id,attempts:data.d,firstAttemptAccuracy:null,latestAccuracy:data.ds||0,replayCount:0,hintsUsed:data.hints||0,revealedAnswer:false,assisted:!!data.assisted,isCompleted:data.dclean===true,lastStudiedAt:null};}
            const key=this.key(ctx),draft=restart?null:this.read(key,null);if(restart)this.clearKey(key);
            const valid=draft&&draft.sentenceIds?.length===ctx.sentences.length&&draft.sentenceIds.every((id,i)=>id===ctx.sentences[i].id);
            const startIndex=Math.max(0,ctx.sentences.findIndex(s=>s._lc.cueId===choice.preferred));
            __hsDeps.AppState.currentCourse=null;__hsDeps.AppState.currentLesson=null;
            // Shared engine: difficulty selection, smart word input, hints, keyboard, notes, auto-play/next, saved drafts and result screen are the same implementations as General.
            __hsDeps.DictationEngine.startSession({mode:'lc-dictation',title:ctx.title+(choice.kind==='full'?' · Toàn nhóm':''),subtitle:ctx.name,sentences:ctx.sentences,startIndex:valid?draft.sentenceIndex:startIndex,...(valid?{answers:draft.answers,rawAnswersByMode:draft.rawAnswersByMode,checked:draft.checked,slotReveals:draft.slotReveals,mistakeSlotIndices:draft.mistakeSlotIndices,answerModes:draft.answerModes,elapsedTime:draft.elapsedTime,difficulty:draft.difficulty,activeSlotIndex:draft.activeSlotIndex}:{})});
            this.flush();
          }catch(err){if(L.session()?.token===token&&L.host()){L.status=err.message;L.render();}}finally{L.busy=false;if(L.host())L.render();}
        },
        saveDraft(){if(!this.active()||!__hsDeps.AppState.settings.autoSave||__hsDeps.AppState.session.isCompleted)return;const s=__hsDeps.AppState.session,ctx=this.context;const ok=this.write(this.key(ctx),{sentenceIndex:s.sentenceIndex,sentenceIds:s.sentences.map(s=>s.id),answers:s.answers,rawAnswersByMode:s.rawAnswersByMode,checked:s.checked,slotReveals:s.slotReveals,mistakeSlotIndices:s.mistakeSlotIndices,answerModes:s.answerModes,elapsedTime:s.elapsedTime,difficulty:__hsDeps.AppState.settings.difficulty,activeSlotIndex:__hsDeps.AppState.ui.activeSlotIndex});if(!ok)this.setNotice('Không lưu được bản nháp trên trình duyệt.');},
        queue(action,s,extra){
          if(!this.authorized()||!s?._lc)return;const ctx=this.context,lc=s._lc;
          this.pending.push({actor:ctx.actor,action,payload:{testId:lc.testId,version:lc.version,groupId:lc.groupId,cueId:lc.cueId,...(lc.full?{scope:'group'}:{}),eventId:__hsDeps.LCLearning.eventId(),...extra}});
          this.write(this.queueKey(ctx),this.pending);this.flush();
        },
        async flush(){if(this.sending||!this.authorized()||!this.pending.length)return;const ctx=this.context,token=ctx.token;this.sending=true;this.setNotice('Đang đồng bộ tiến độ…');
          try{while(this.context===ctx&&this.authorized()&&this.pending.length){const item=this.pending[0];try{await __hsDeps.HS9Cloud.rpc(item.action,item.payload,token);}catch(err){if(this.context===ctx)this.setNotice('Chưa đồng bộ: '+err.message+' · bấm Đồng bộ lại.');return;}if(this.context!==ctx||!this.authorized())return;this.pending.shift();this.write(this.queueKey(ctx),this.pending);}
            if(this.context===ctx)this.setNotice('Đã đồng bộ tiến độ.');
          }finally{this.sending=false;if(this.context&&this.context!==ctx&&this.pending.length)this.flush();}
        },
        playback(sentence,opts={}){
          if(!this.authorized()){this.purge();(0,__hsDeps.showToast)('Phiên không còn hiệu lực','Đăng nhập lại để nghe audio đề.','warning');return;}
          const lc=sentence._lc,g=this.context.group,c=lc.cue;
          if(c.source!=='original'&&lc.full&&g.cues.some(v=>(c.cueIds||[]).includes(v.id)&&v.source==='original'))return this.playMixed(sentence,opts);
          if(c.source!=='original'){
            // Native TTS retains the voice, accent, pitch and repeat settings when no usable alignment exists.
            return this.tts(sentence.english,opts);
          }
          const cues=lc.full?g.cues.filter(v=>(c.cueIds||[]).includes(v.id)):[c],ctx=this.context;
          __hsDeps.OriginalAudioEngine.play({group:g,cues,range:lc.full?c:null,rate:opts.rate||__hsDeps.AppState.settings.rate,repeats:opts.repeats??1,gap:Number(__hsDeps.AppState.settings.repeatDelayMs)||650,
            onState:status=>{if(this.context===ctx){__hsDeps.AudioEngine.setPlayerStatus('playing',true);this.setAudioNotice(status);}},
            onTick:(time,id)=>{if(this.context===ctx){this.paint(time,id);if(time!=null&&!ctx.started){ctx.started=true;opts.onStarted?.();}}},
            onDone:()=>{if(this.context===ctx){ctx.started=false;this.paint(null,null);__hsDeps.AudioEngine.setPlayerStatus('ready',false);this.setAudioNotice('Đã phát xong');opts.onEnded?.();}},
            onError:msg=>{if(this.context===ctx){ctx.started=false;this.paint(null,null);__hsDeps.AudioEngine.setPlayerStatus('ready',false);this.setAudioNotice(msg);(0,__hsDeps.showToast)('Chưa phát được audio gốc',msg,'warning');opts.onError?.(msg);}}});
        },
        playMixed(sentence,opts){
          const ctx=this.context,g=ctx.group,cues=g.cues.filter(c=>(sentence._lc.cue.cueIds||[]).includes(c.id));__hsDeps.AudioEngine.stop();const job={index:0,round:0};ctx.mix=job;
          const live=()=>this.context===ctx&&this.authorized()&&ctx.mix===job;
          const run=()=>{if(!live())return;if(job.index>=cues.length){job.index=0;if(++job.round>=(opts.repeats===0?Infinity:opts.repeats||1)){ctx.mix=null;__hsDeps.AudioEngine.setPlayerStatus('ready',false);this.paint(null,null);opts.onEnded?.();return;}}
            const c=cues[job.index++];this.mixLaunching=true;try{__hsDeps.OriginalAudioEngine.play({group:g,cues:[c],rate:opts.rate||__hsDeps.AppState.settings.rate,onState:msg=>{if(live()){this.setAudioNotice((c.source==='original'?'Audio gốc · ':'TTS · ')+msg);__hsDeps.AudioEngine.setPlayerStatus('playing',true);}},onTick:(t,id)=>{if(live())this.paint(t,id);},onDone:()=>{if(live())ctx.mixTimer=setTimeout(run,Math.max(0,Number(__hsDeps.AppState.settings.repeatDelayMs)||180));},onError:msg=>{if(live()){ctx.mix=null;__hsDeps.AudioEngine.setPlayerStatus('ready',false);this.setAudioNotice(msg);opts.onError?.(msg);}}});}finally{this.mixLaunching=false;}};
          run();
        },
        setAudioNotice(text){document.querySelectorAll('[data-lcn-audio]').forEach(el=>{el.textContent=text;});},
        paint(time,id){const ctx=this.context;if(!ctx)return;ctx.activeCue=id;ctx.time=time;
          document.querySelectorAll('[data-lcn-cue]').forEach(el=>{const hit=el.dataset.lcnCue===id,changed=hit&&!el.classList.contains('sounding');el.classList.toggle('sounding',hit);if(changed)el.scrollIntoView?.({block:'nearest',behavior:'auto'});});
          document.querySelectorAll('[data-lcn-clock]').forEach(el=>{el.textContent=time==null?'':time.toFixed(2)+' s';});
          if(__hsDeps.AppState.currentView==='lesson-review'&&__hsDeps.Hen2.review?.ids)document.querySelectorAll('[data-hen2-row]').forEach(el=>{const sent=ctx.sentences.find(s=>s.id===__hsDeps.Hen2.review.ids[Number(el.dataset.hen2Row)]),c=sent?._lc?.cue,hit=!!id&&!!c&&(sent._lc.full?(c.cueIds||[]).includes(id):c.id===id);el.classList.toggle('is-playing',hit);});
        },
        info(){const s=__hsDeps.DictationEngine.getCurrentSentence(),ctx=this.context;if(!this.active()||!s?._lc)return '';const c=s._lc.cue,source=c.source==='original'?'Audio gốc · '+c.start.toFixed(2)+'–'+c.end.toFixed(2)+' s':(s._lc.full&&ctx.group.cues.some(v=>(c.cueIds||[]).includes(v.id)&&v.source==='original')?'Audio gốc + TTS (mốc chưa đủ)':'TTS · thiếu audio hoặc timestamp');return '<div class="lcn-info"><span>'+(0,__hsDeps.escapeHtml)(source)+(s._lc.label?' · '+(0,__hsDeps.escapeHtml)(s._lc.label):'')+'</span><span data-lcn-clock></span><span data-lcn-audio></span><span data-lcn-status role="status">'+(0,__hsDeps.escapeHtml)(this.notice)+'</span><button class="btn btn-outline btn-sm" type="button" data-lcn-sync>Đồng bộ lại</button><button class="btn btn-outline btn-sm" type="button" data-lcn-back>Kho TOEIC</button></div>';},
        transcript(sentence,force=false){if(!this.authorized()||!sentence?._lc)return '';const c=sentence._lc.cue,check=__hsDeps.AppState.session.checked[sentence.id];if(!force&&!check?.revealed&&!check?.result?.isPerfect&&!(check?.result&&__hsDeps.AppState.settings.revealAfterWrong))return '';
          const cues=sentence._lc.full?this.context.group.cues.filter(v=>(c.cueIds||[]).includes(v.id)):[c];return '<div class="lcn-transcript" aria-label="Transcript đồng bộ">'+cues.map(v=>'<div data-lcn-cue="'+(0,__hsDeps.escapeHtml)(v.id)+'" data-speaker="'+(0,__hsDeps.escapeHtml)(v.speaker||'')+'" class="lcn-line'+(this.context.activeCue===v.id?' sounding':'')+'"><span>'+(0,__hsDeps.escapeHtml)(v.speaker||v.letter||'')+'</span><span>'+(0,__hsDeps.escapeHtml)(v.text)+'</span><small>'+ (v.source==='original'?v.start.toFixed(2)+'s':'TTS')+'</small></div>').join('')+'</div>';
        },
        back(){if(!this.context)return;const c=this.context;this.saveDraft();const target={testId:c.testId,first:c.group.first,cueId:__hsDeps.DictationEngine.getCurrentSentence()?._lc?.cueId||'',mode:'dictation'};__hsDeps.LCLearning.fromReview(target.testId,target.first,target.cueId,'dictation');__hsDeps.LCLearning.filter=c.filter;__hsDeps.LCLearning.dictationKind=c.kind;},
        purge(){if(!this.context)return;const ctx=this.context;this.saveDraft();clearTimeout(ctx.mixTimer);ctx.mix=null;this.context=null;this.pending=[];__hsDeps.AudioEngine.stop();__hsDeps.AudioEngine.setPlayerStatus('ready',false);clearTimeout(__hsDeps.AppState.ui.autoNextTimer);__hsDeps.TimerManager.stop();if(__hsDeps.AppState.session?.sentences?.some(s=>s._lc)){__hsDeps.AppState.session.sentences=[];__hsDeps.AppState.session.checked={};__hsDeps.AppState.session.answers={};__hsDeps.AppState.session.rawAnswersByMode={};__hsDeps.AppState.ui.groupReview=null;__hsDeps.AppState.focusMode=false;document.body.classList.remove('focus-mode');}if(__hsDeps.Hen2.review?.ids?.some(id=>ctx.sentences.some(s=>s.id===id)))__hsDeps.Hen2.review=null;}
      };
return LCNative;
}
