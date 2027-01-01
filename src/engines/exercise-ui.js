// Factory: initialization and patch order are controlled by main.js.
export default function createExerciseUI(__hsDeps){
const ExerciseUI = {
        STORE_DRAFTS:'henglish_exam_drafts_v1',
        STORE_HISTORY:'henglish_exam_history_v1',
        STORE_QUEUE:'henglish_exam_review_queue_v1',
        STORE_PREFS:'henglish_exam_prefs_v1',
        CATEGORIES:[
          {key:'TOEIC',title:'TOEIC',sub:'Reading & Listening',pageTitle:'TOEIC Practice',icon:'headphones',skills:['ALL','Reading','Listening']},
          {key:'IELTS',title:'IELTS',sub:'Reading & Listening',pageTitle:'IELTS Practice',icon:'book-open',skills:['ALL','Reading','Listening']},
          {key:'TNTHPT',title:'THPT Quốc gia',sub:'Đề thi tổng hợp',pageTitle:'THPT Quốc gia',icon:'clipboard-list',skills:['ALL','Reading','Mixed']},
          {key:'GENERAL',title:'Chuyên đề',sub:'Grammar & Vocabulary',pageTitle:'Chuyên đề luyện tập',icon:'layers',skills:['ALL','Grammar','Vocabulary']}
        ],
        selectedId:null, session:null, resultFilter:'all', attemptTimer:null, resultReason:'',
        libraryView:'hub', categoryViewMode:'list', roadmapSelectedId:null,
        activeCat:'TOEIC', activeSkill:'ALL', activeSeries:'ALL', activeType:'all', activeStatus:'all', searchQuery:'',
        detailScope:'all', detailMode:'exam',
        docFilter:'all', navOpen:false, mobilePane:'passage',
        _lastQStart:0, _scrollMemo:new Map(), _selectionCtx:null, _lastResultRecord:null,
        _fsWasEntered:false, _fsExitCount:0, _fsFallbackAllowed:false, _fsUnsupported:false,

        isStrictExam(){
          return __hsDeps.AppState.currentView==='exercise-run'&&Boolean(this.session&&!this.session.finished&&!this.session.reviewMode&&this.session.mode==='exam');
        },
        isInReviewMode(){
          return __hsDeps.AppState.currentView==='exercise-run'&&Boolean(this.session&&this.session.finished&&this.session.reviewMode);
        },
        reviewResultOf(qId){
          const res=this.session?.score?.results;
          return Array.isArray(res)?(res.find(x=>x.q.id===qId)||null):null;
        },
        openReviewWorkspace(targetIndex=null){
          const s=this.session;if(!s||!s.finished||!s.score)return;
          s.reviewMode=true;
          if(Number.isInteger(targetIndex)&&targetIndex>=0&&targetIndex<s.entries.length){
            s.index=targetIndex;
          }else{
            const firstWrong=s.score.results.findIndex(x=>x.state==='wrong'||x.state==='blank');
            s.index=firstWrong>=0?firstWrong:0;
          }
          this.navOpen=false;this.docFilter='all';this.mobilePane='questions';
          this._fsFallbackAllowed=false;this._fsWasEntered=false;
          __hsDeps.Router.navigate('exercise-run');
          this.syncSecurityState();
          setTimeout(()=>{
            const card=document.getElementById('qe4-card-'+s.index);
            if(card&&card.scrollIntoView)card.scrollIntoView({block:'nearest',behavior:'auto'});
          },60);
        },
        nextWrongQuestion(){
          const s=this.session;if(!s||!s.score)return;
          const res=s.score.results;
          for(let offset=1;offset<=res.length;offset++){
            const idx=(s.index+offset)%res.length;
            if(res[idx].state==='wrong'||res[idx].state==='blank'){this.go(idx);return;}
          }
          (0,__hsDeps.showToast)('Tuyệt vời','Không còn câu sai hoặc bỏ trống nào!');
        },
        isLockedByFullscreen(){
          return this.isStrictExam()&&!this._fsFallbackAllowed&&!document.fullscreenElement;
        },
        syncSecurityState(){
          const strict=this.isStrictExam();
          document.body.classList.toggle('exam-no-select',strict);
          document.body.classList.toggle('exam-mode-strict',strict);
          if(strict){this.hideSelectionBar();this.closeLookup();}
          const lock=document.getElementById('ex-fullscreen-lock');
          if(!lock)return;
          const show=this.isLockedByFullscreen();
          lock.hidden=!show;
          if(show){
            const title=lock.querySelector('#ex-lock-title');
            const desc=lock.querySelector('#ex-lock-desc');
            const count=lock.querySelector('#ex-lock-count');
            const warn=lock.querySelector('#ex-lock-warn');
            const fallback=lock.querySelector('[data-ex-fs-fallback]');
            if(title)title.textContent=this._fsWasEntered?'Đã tạm khóa phòng thi thử':'Yêu cầu bật toàn màn hình';
            if(desc)desc.textContent=this._fsWasEntered?'Bạn vừa thoát khỏi chế độ toàn màn hình (hoặc nhấn Esc). Hãy mở lại toàn màn hình để tiếp tục làm bài. Đồng hồ vẫn tiếp tục chạy.':'Chế độ Thi thử yêu cầu duy trì toàn màn hình để mô phỏng điều kiện thi thật và hạn chế gián đoạn.';
            if(count){count.hidden=this._fsExitCount<1;count.textContent='Số lần thoát toàn màn hình: '+this._fsExitCount;}
            if(warn)warn.hidden=!this._fsUnsupported;
            if(fallback)fallback.hidden=!this._fsUnsupported;
            const timer=lock.querySelector('#ex-lock-timer');
            if(timer&&this.session)timer.textContent=this.timeText(this.session);
          }
        },
        onFullscreenChange(){
          if(!this.isStrictExam()){this.syncSecurityState();return;}
          if(document.fullscreenElement){
            this._fsWasEntered=true;
            this._fsUnsupported=false;
          }else if(this._fsWasEntered){
            this._fsExitCount++;
            this.hideSelectionBar();
          }
          this.syncSecurityState();
        },
        async reenterFullscreen(){
          const doc=document.documentElement;
          if(!doc||typeof doc.requestFullscreen!=='function'||document.fullscreenEnabled===false){
            this._fsUnsupported=true;
            this.syncSecurityState();
            return;
          }
          try{
            await doc.requestFullscreen();
            if(document.fullscreenElement){
              __hsDeps.ImmersiveUI.owner='exam';
              this._fsWasEntered=true;
              this._fsUnsupported=false;
              __hsDeps.ImmersiveUI.updateButtons();
            }else{
              this._fsUnsupported=true;
            }
          }catch(_){
            this._fsUnsupported=true;
          }
          this.syncSecurityState();
        },
        fullscreenLockMarkup(){
          const s=this.session;
          if(!s||s.mode!=='exam')return '';
          const show=this.isLockedByFullscreen();
          return '<div id="ex-fullscreen-lock" class="ex-fs-lock" role="alertdialog" aria-modal="true" aria-labelledby="ex-lock-title" '+(show?'':'hidden')+'>'+
            '<div class="ex-fs-lock-card">'+
              '<div class="ex-fs-lock-icon">'+this.icon('maximize-2',26)+'</div>'+
              '<h2 id="ex-lock-title">'+(this._fsWasEntered?'Đã tạm khóa phòng thi thử':'Yêu cầu bật toàn màn hình')+'</h2>'+
              '<p id="ex-lock-desc">'+(this._fsWasEntered?'Bạn vừa thoát khỏi chế độ toàn màn hình (hoặc nhấn Esc). Hãy mở lại toàn màn hình để tiếp tục làm bài. Đồng hồ vẫn tiếp tục chạy.':'Chế độ Thi thử yêu cầu duy trì toàn màn hình để mô phỏng điều kiện thi thật và hạn chế gián đoạn.')+'</p>'+
              '<div class="ex-fs-lock-timer"><span>Thời gian còn lại:</span><strong id="ex-lock-timer" class="tabular-nums">'+this.timeText(s)+'</strong></div>'+
              '<div id="ex-lock-count" class="ex-fs-lock-count" '+(this._fsExitCount>0?'':'hidden')+'>Số lần thoát toàn màn hình: '+this._fsExitCount+'</div>'+
              '<div id="ex-lock-warn" class="ex-fs-lock-warn" '+(this._fsUnsupported?'':'hidden')+'>Trình duyệt hoặc khung hiển thị này không cho phép bật toàn màn hình tự động. Bạn có thể tiếp tục trong cửa sổ hiện tại.</div>'+
              '<div class="ex-fs-lock-actions">'+
                '<button type="button" class="btn btn-primary" data-ex-fs-reenter>'+this.icon('maximize-2',16)+' Mở lại toàn màn hình để tiếp tục</button>'+
                '<button type="button" class="btn btn-outline" data-ex-fs-fallback '+(this._fsUnsupported?'':'hidden')+'>Tiếp tục trong cửa sổ này</button>'+
                '<div class="ex-fs-lock-sub">'+
                  '<button type="button" class="btn btn-outline btn-sm" data-route="exercises">Rời phòng thi</button>'+
                  '<button type="button" class="btn btn-outline btn-sm" data-qe-action="submit">Nộp bài ngay</button>'+
                '</div>'+
              '</div>'+
            '</div>'+
          '</div>';
        },

        icon(n,w=18){return (0,__hsDeps.renderSvgIcon)(n,{width:w,height:w});},
        esc(v){return (0,__hsDeps.escapeHtml)(v);},
        test(){return (__hsDeps.AppState.data.tests||[]).find(t=>t.id===this.selectedId)||null;},
        hasAccess(t){
          if(!t)return false;
          const st=String(t.status||'').toUpperCase();
          if(st==='DRAFT'||st==='ARCHIVED')return false;
          const isPriv=Boolean(t.isPrivate)||String(t.access||'').toUpperCase()==='PRIVATE';
          if(!isPriv)return true;
          return __hsDeps.ClassAccess.available()&&(__hsDeps.AppState.data.classes||[]).some(c=>(c.testIds||[]).includes(t.id)&&Number(c.expiresAt)>Date.now());
        },
        prefs(){
          const p=__hsDeps.StorageService.read(this.STORE_PREFS,{})||{};
          const rate=[0.8,1,1.25].includes(Number(p.audioRate))?Number(p.audioRate):1;
          return {autoNext:!!p.autoNext,splitRatio:Number.isFinite(Number(p.splitRatio))?Math.min(72,Math.max(28,Number(p.splitRatio))):50,audioRate:rate};
        },
        savePrefs(patch){
          const next=Object.assign({},this.prefs(),patch);
          __hsDeps.StorageService.write(this.STORE_PREFS,next);
          return next;
        },
        drafts(){return __hsDeps.StorageService.read(this.STORE_DRAFTS,{})||{};},
        saveDrafts(map){__hsDeps.StorageService.write(this.STORE_DRAFTS,map);},
        draftKey(testId,scopeKey,mode){return String(testId)+'::'+String(scopeKey||'all')+'::'+String(mode||'exam');},
        getDraft(testId,scopeKey='all',mode='exam'){
          const all=this.drafts();
          return all[this.draftKey(testId,scopeKey,mode)]||null;
        },
        anyDraftForTest(testId){
          const all=Object.values(this.drafts()).filter(d=>d&&d.testId===testId&&!d.finished);
          all.sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));
          return all[0]||null;
        },
        latestDraft(){
          const all=Object.values(this.drafts()).filter(d=>d&&!d.finished&&this.hasAccess((__hsDeps.AppState.data.tests||[]).find(t=>t.id===d.testId)));
          all.sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));
          return all[0]||null;
        },
        persistSession(activeViewFlag=null){
          const s=this.session;if(!s||s.isReviewSession)return;
          const all=this.drafts();
          const key=this.draftKey(s.test.id,s.scopeKey,s.mode);
          if(s.finished){
            delete all[key];
            if(all._activeKey===key)delete all._activeKey;
            this.saveDrafts(all);
            return;
          }
          const rec={
            key,testId:s.test.id,testName:s.test.name,scopeKey:s.scopeKey,scopeLabel:s.scopeLabel,
            mode:s.mode,index:s.index,answers:s.answers,checked:s.checked,
            marked:[...s.marked],highlights:s.highlights||{},
            startedAt:s.startedAt,deadline:s.deadline,
            elapsedBefore:Math.max(0,Math.floor((Date.now()-s.startedAt)/1000)),
            total:s.entries.length,
            answeredCount:s.entries.filter(e=>__hsDeps.QuestionEngine.complete(e.q,s.answers[e.q.id])).length,
            perQuestionTime:s.perQuestionTime||{},
            updatedAt:Date.now(),finished:false
          };
          all[key]=rec;
          if(activeViewFlag!==false)all._activeKey=key;
          else if(all._activeKey===key)delete all._activeKey;
          this.saveDrafts(all);
        },
        clearActiveDraftFlag(){
          const all=this.drafts();
          if(all._activeKey){delete all._activeKey;this.saveDrafts(all);}
        },
        discardDraft(key){
          const all=this.drafts();
          delete all[key];
          if(all._activeKey===key)delete all._activeKey;
          this.saveDrafts(all);
        },
        history(){
          const h=__hsDeps.StorageService.read(this.STORE_HISTORY,[]);
          return Array.isArray(h)?h:[];
        },
        saveHistory(list){
          __hsDeps.StorageService.write(this.STORE_HISTORY,list.slice(0,120));
        },
        testHistory(testId){
          return this.history().filter(x=>x&&x.testId===testId).sort((a,b)=>(b.finishedAt||0)-(a.finishedAt||0));
        },
        reviewQueue(){
          const q=__hsDeps.StorageService.read(this.STORE_QUEUE,[]);
          if(!Array.isArray(q))return [];
          return q.filter(x=>x&&x.testId&&x.qId).map(x=>({...x,box:Math.min(4,Math.max(1,Number(x.box)||1)),nextDueAt:Number(x.nextDueAt)||0,wrongCount:Math.max(1,Number(x.wrongCount)||1)}));
        },
        dueReviewQueue(){
          const now=Date.now();
          return this.reviewQueue().filter(x=>(__hsDeps.AppState.data.tests||[]).some(t=>t.id===x.testId&&this.hasAccess(t))&&(x.nextDueAt||0)<=now);
        },
        saveReviewQueue(list){__hsDeps.StorageService.write(this.STORE_QUEUE,list.slice(0,300));},
        pushWrongToQueue(test,wrongResults){
          if(!wrongResults.length)return;
          const now=Date.now();
          const map=new Map(this.reviewQueue().map(item=>[item.testId+'::'+item.qId,item]));
          wrongResults.forEach(r=>{
            const k=test.id+'::'+r.q.id;
            const prev=map.get(k);
            map.set(k,{
              testId:test.id,testName:test.name,qId:r.q.id,number:r.number,partLabel:r.partLabel,
              topic:r.q.topic||'',wrongCount:(prev?.wrongCount||0)+1,streak:0,box:1,
              lastWrongAt:now,nextDueAt:now
            });
          });
          this.saveReviewQueue([...map.values()].sort((a,b)=>(a.nextDueAt||0)-(b.nextDueAt||0)||b.wrongCount-a.wrongCount));
        },
        updateQueueAfterReview(results){
          const now=Date.now(),DAY=86400000;
          const intervals={1:0,2:1,3:3,4:7};
          const byQ=new Map(results.map(x=>[String(x._sourceTestId||'')+'::'+String(x.q.id),x.state]));
          const next=[];
          this.reviewQueue().forEach(item=>{
            const st=byQ.get(String(item.testId)+'::'+String(item.qId));
            if(!st){next.push(item);return;}
            if(st==='correct'){
              const nb=(item.box||1)+1;
              if(nb>=3&&item.wrongCount<=1)return;
              if(nb>=4)return;
              next.push({...item,box:nb,streak:(item.streak||0)+1,nextDueAt:now+(intervals[nb]||3)*DAY});
            }else{
              next.push({...item,box:1,streak:0,wrongCount:(item.wrongCount||1)+1,lastWrongAt:now,nextDueAt:now});
            }
          });
          this.saveReviewQueue(next);
        },
        testStatus(t){
          const d=this.anyDraftForTest(t.id);
          const hist=this.testHistory(t.id);
          if(d)return {state:'in_progress',label:'Đang làm',answered:d.answeredCount||0,total:d.total||__hsDeps.QuestionEngine.meta(t).total,draft:d,bestPct:hist.length?Math.max(...hist.map(h=>h.pct||0)):null};
          if(hist.length)return {state:'completed',label:'Đã hoàn thành',answered:hist[0].total||0,total:hist[0].total||__hsDeps.QuestionEngine.meta(t).total,draft:null,bestPct:Math.max(...hist.map(h=>h.pct||0)),attempts:hist.length,last:hist[0]};
          return {state:'not_started',label:'Chưa luyện',answered:0,total:__hsDeps.QuestionEngine.meta(t).total,draft:null,bestPct:null};
        },
        seriesStats(tests){
          const map=new Map();
          tests.forEach(t=>{
            const m=__hsDeps.QuestionEngine.meta(t);
            if(!map.has(m.series))map.set(m.series,{series:m.series,total:0,done:0,doing:0,pctSum:0,pctCount:0});
            const s=map.get(m.series),st=this.testStatus(t);
            s.total++;
            if(st.state==='completed')s.done++;
            else if(st.state==='in_progress')s.doing++;
            if(st.bestPct!=null){s.pctSum+=st.bestPct;s.pctCount++;}
          });
          return [...map.values()].map(s=>({...s,avgPct:s.pctCount?Math.round(s.pctSum/s.pctCount):null,progressPct:s.total?Math.round(s.done/s.total*100):0}));
        },
        maybeRestoreOnLoad(){
          const all=this.drafts();
          const key=all._activeKey;
          if(!key||!all[key])return;
          const draft=all[key];
          const t=(__hsDeps.AppState.data.tests||[]).find(x=>x.id===draft.testId);
          if(!t||!this.hasAccess(t)||draft.finished){this.clearActiveDraftFlag();return;}
          if(__hsDeps.AppState.currentView!=='home'&&__hsDeps.AppState.currentView!=='exercises')return;
          this.selectedId=t.id;
          this.resumeDraft(draft);
        },
        onPayload(){
          if(!this.selectedId)return;
          const test=this.test();
          if(!this.hasAccess(test)){
            const exerciseView=['exercise-detail','exercise-run','exercise-result'].includes(__hsDeps.AppState.currentView);
            this.clear();this.selectedId=null;
            if(exerciseView){__hsDeps.AppState.currentView='classes';(0,__hsDeps.showToast)('Đề không còn khả dụng','Kiểm tra dữ liệu hoặc xác minh lại quyền vào lớp.','warning');__hsDeps.UIEngine.render();}
          }
        },
        openCategory(catKey){
          this.activeCat=catKey;
          this.activeSkill='ALL';
          this.activeSeries='ALL';
          this.activeType='all';
          this.activeStatus='all';
          this.searchQuery='';
          this.libraryView='category';
          if(__hsDeps.AppState.currentView!=='exercises')__hsDeps.Router.navigate('exercises');
          else __hsDeps.UIEngine.render();
        },
        openHub(){
          this.libraryView='hub';
          if(__hsDeps.AppState.currentView!=='exercises')__hsDeps.Router.navigate('exercises');
          else __hsDeps.UIEngine.render();
        },
        open(id){
          const t=(__hsDeps.AppState.data.tests||[]).find(x=>x.id===id);
          if(!this.hasAccess(t)){(0,__hsDeps.showToast)('Không thể mở đề','Kiểm tra quyền truy cập lớp học.','warning');return;}
          this.clear();this.selectedId=id;
          this.detailScope='all';
          const d=this.anyDraftForTest(id);
          if(d){this.detailScope=d.scopeKey||'all';this.detailMode=d.mode||'exam';}
          __hsDeps.Router.navigate('exercise-detail');
        },
        timeMinutes(t,scopeKey='all'){
          const p=__hsDeps.QuestionEngine.plan(t,scopeKey);
          return __hsDeps.QuestionEngine.scopeDuration(t,scopeKey,p);
        },
        niceNumber(n){return Math.round(n*100)/100;},

        /* ==================== LIBRARY: HUB & CATEGORY ==================== */
        library(){
          const allTests=(__hsDeps.AppState.data.tests||[]).filter(t=>this.hasAccess(t));
          const notice=__hsDeps.AppState.data.exerciseNotice?'<div class="ex-notice-bar" role="status">'+this.icon('info',17)+'<span>'+this.esc(__hsDeps.AppState.data.exerciseNotice)+'</span></div>':'';
          if(this.libraryView==='category')return this.categoryLibrary(allTests,notice);
          return this.hubLibrary(allTests,notice);
        },
        hubLibrary(allTests,notice){
          const latest=this.latestDraft();
          const qQueue=this.reviewQueue().filter(x=>(__hsDeps.AppState.data.tests||[]).some(t=>t.id===x.testId&&this.hasAccess(t)));
          const totalTests=allTests.length;
          const doneTests=allTests.filter(t=>this.testStatus(t).state==='completed').length;
          const overallPct=totalTests?Math.round(doneTests/totalTests*100):0;

          const tones={
            TOEIC:['blue','headphones','check','TOEIC'],
            IELTS:['mint','book-open','sparkles','IELTS'],
            TNTHPT:['plum','clipboard-list','target','THPT'],
            GENERAL:['gold','layers','zap','TOPIC']
          };
          const cards=this.CATEGORIES.map(cat=>{
            const tests=allTests.filter(t=>__hsDeps.QuestionEngine.meta(t).category===cat.key);
            const done=tests.filter(t=>this.testStatus(t).state==='completed').length;
            const doing=tests.filter(t=>this.testStatus(t).state==='in_progress').length;
            const empty=!tests.length;
            const [tone,mainIcon,miniIcon,wmText]=tones[cat.key]||['blue','clipboard-list','check','TEST'];
            const segCount=Math.min(10,Math.max(tests.length,4));
            const doneSegs=tests.length?Math.round((done/tests.length)*segCount):0;
            const doingSegs=(!doneSegs&&doing)?1:(doing?Math.min(segCount-doneSegs,Math.max(1,Math.round((doing/tests.length)*segCount))):0);
            const segHtml=!empty?'<div class="ex-seg-bar" aria-hidden="true">'+Array.from({length:segCount},(_,i)=>'<i class="'+(i<doneSegs?'is-done':(i<doneSegs+doingSegs?'is-doing':''))+'"></i>').join('')+'</div><span class="ex-hub-prog-txt">'+done+'/'+tests.length+' đề đã xong'+(doing?' · '+doing+' đang làm':'')+'</span>':'';
            return '<div class="ex-hub-card-wrap" data-tone="'+tone+'">'+
              '<i class="ex-tape is-'+tone+'" aria-hidden="true"></i>'+
              '<button type="button" class="ex-hub-card '+(empty?'is-empty':'')+'" data-tone="'+tone+'" data-cat="'+cat.key+'" data-ex-cat="'+cat.key+'">'+
                '<span class="ex-wm" aria-hidden="true">'+wmText+'</span>'+
                '<div class="ex-hub-art h63-ex-art"><div class="ex-hub-art-main">'+__hsDeps.HS6Navigation.art(({TOEIC:'headphones',IELTS:'book',TNTHPT:'checklist',GENERAL:'map'})[cat.key]||'checklist')+'<span class="h63-ex-icon" aria-hidden="true">'+this.icon(mainIcon,20)+'</span></div><div class="ex-hub-art-mini">'+this.icon(miniIcon,14)+'</div></div>'+
                '<div class="ex-hub-body">'+
                  '<div class="ex-hub-body-top"><h3><span class="ex-hl-swipe">'+this.esc(cat.title)+'</span></h3><span class="ex-hub-meta-txt '+(empty?'':'is-ready')+'">'+(empty?'Chưa có đề':tests.length+' đề')+'</span></div>'+
                  '<p>'+this.esc(cat.sub)+'</p>'+
                  segHtml+
                '</div>'+
                '<div class="ex-hub-foot"><span class="ex-hub-foot-link">'+(empty?'Chưa mở':'Mở thư viện')+' '+this.icon('arrow-right',14)+'</span></div>'+
              '</button>'+
            '</div>';
          }).join('');

          const recentHist=this.history().filter(h=>h&&(__hsDeps.AppState.data.tests||[]).some(t=>t.id===h.testId&&this.hasAccess(t))).slice(0,3);
          const recentHtml=recentHist.length?
            '<div class="ex-section-title"><h2>Hoạt động gần đây<span class="ex-dot">.</span></h2><span>'+recentHist.length+' lượt mới nhất</span></div>'+
            '<div class="ex-recent-grid">'+recentHist.map(h=>{
              const low=(h.pct||0)<60;
              return '<button type="button" class="ex-recent-card" data-qe-open="'+this.esc(h.testId)+'">'+
                '<div class="ex-recent-info"><strong>'+this.esc(h.testName||'Đề thi')+'</strong><small>'+this.esc(h.scopeLabel||'Full')+' · '+(h.mode==='exam'?'Thi thử':'Luyện tập')+' · '+new Date(h.finishedAt).toLocaleDateString('vi-VN')+'</small></div>'+
                '<div class="ex-recent-score '+(low?'is-low':'')+'">'+Math.round(h.pct||0)+'%</div>'+
              '</button>';
            }).join('')+'</div>':'';

          const heroBtn=latest
            ?'<button type="button" class="ex-hero-btn" data-ex-resume="'+this.esc(latest.key)+'">'+this.icon('play',16)+' Tiếp tục: '+this.esc(latest.testName)+' '+this.icon('arrow-right',16)+'</button><button type="button" class="ex-hero-ghost" data-ex-discard="'+this.esc(latest.key)+'">Hủy bản nháp</button>'
            :'<button type="button" class="ex-hero-btn" data-ex-cat="TOEIC">'+this.icon('play',16)+' Bắt đầu luyện TOEIC '+this.icon('arrow-right',16)+'</button>';

          const now=Date.now();
          const dueCount=qQueue.filter(x=>(x.nextDueAt||0)<=now).length;
          const repeatCount=qQueue.filter(x=>(x.wrongCount||1)>=2).length;
          const srsPanel=qQueue.length?'<section class="ex-srs-card" aria-label="Ôn tập ngắt quãng câu sai">'+
            '<i class="ex-tape is-gold" aria-hidden="true"></i>'+
            '<div class="ex-srs-info">'+
              '<h3>Ôn câu sai thông minh (Spaced Repetition)</h3>'+
              '<div class="ex-srs-stats">'+
                '<span class="is-due">Cần ôn ngay: <b>'+dueCount+' câu</b></span>'+
                '<span>·</span><span>Tổng trong kho: <b>'+qQueue.length+' câu</b></span>'+
                (repeatCount?'<span>·</span><span>Sai lặp lại (≥2 lần): <b>'+repeatCount+'</b></span>':'')+
              '</div>'+
            '</div>'+
            '<div class="ex-srs-actions">'+
              (dueCount?'<button type="button" class="btn btn-primary btn-sm" data-ex-review-due>'+this.icon('rotate-ccw',14)+' Ôn '+dueCount+' câu đến hạn</button>':'')+
              '<button type="button" class="btn btn-outline btn-sm" data-ex-review-wrong>Ôn tất cả ('+qQueue.length+')</button>'+
              '<button type="button" class="btn btn-outline btn-sm" data-ex-clear-queue title="Xóa hàng đợi">Xóa kho</button>'+
            '</div>'+
          '</section>':'';

          return '<div class="ex-shell">'+notice+
            '<section class="ex-hero tone-mint">'+
              '<div class="ex-hero-main">'+
                '<div>'+
                  '<span class="ex-hero-eyebrow">LUYỆN ĐỀ HENGLISH</span>'+
                  '<h1>Thư viện <span class="ex-hero-hl">đề thi</span></h1>'+
                  '<p>Luyện tập theo mục tiêu TOEIC, IELTS, THPT Quốc gia và chuyên đề. Làm bài tập trung, chấm điểm tự động và xem lại từng câu ngay trên giao diện đề thi.</p>'+
                  '<div class="ex-hero-actions">'+heroBtn+'</div>'+
                '</div>'+
                '<div class="ex-hero-ring-wrap"><div class="ex-hero-ring" style="--goal:'+overallPct+'%"><div><strong>'+overallPct+'%</strong><small>tiến độ chung</small></div></div><span>'+doneTests+' / '+totalTests+' đề hoàn thành</span></div>'+
              '</div>'+
            '</section>'+
            srsPanel+
            '<div class="ex-section-title"><h2>Chọn mục tiêu luyện đề<span class="ex-dot">.</span></h2><span>'+totalTests+' đề khả dụng</span></div>'+
            '<section class="ex-hub-grid" aria-label="Danh mục đề thi">'+cards+'</section>'+
            recentHtml+
          '</div>';
        },
        categoryLibrary(allTests,notice){
          const cat=this.CATEGORIES.find(c=>c.key===this.activeCat)||this.CATEGORIES[0];
          const toneMap={TOEIC:'blue',IELTS:'mint',TNTHPT:'plum',GENERAL:'gold'};
          const tone=toneMap[cat.key]||'mint';
          const catTests=allTests.filter(t=>__hsDeps.QuestionEngine.meta(t).category===cat.key);
          const doneCount=catTests.filter(t=>this.testStatus(t).state==='completed').length;
          const doingCount=catTests.filter(t=>this.testStatus(t).state==='in_progress').length;
          const scores=catTests.map(t=>this.testStatus(t).bestPct).filter(x=>x!=null);
          const avgPct=scores.length?Math.round(scores.reduce((a,b)=>a+b,0)/scores.length):null;

          const skillScoped=this.activeSkill==='ALL'?catTests:catTests.filter(t=>__hsDeps.QuestionEngine.meta(t).skill.toLowerCase()===this.activeSkill.toLowerCase());
          const allSeries=this.seriesStats(skillScoped);
          const qNorm=(0,__hsDeps.henSearch)(this.searchQuery);

          const filtered=skillScoped.filter(t=>{
            const m=__hsDeps.QuestionEngine.meta(t),st=this.testStatus(t);
            if(this.activeSeries!=='ALL'&&m.series!==this.activeSeries)return false;
            if(this.activeType==='full'&&!m.isFull)return false;
            if(this.activeType==='part'&&m.isFull)return false;
            if(this.activeStatus!=='all'&&st.state!==this.activeStatus)return false;
            if(qNorm&&!(0,__hsDeps.henSearch)(t.name+' '+t.id+' '+m.series+' '+m.skill).includes(qNorm))return false;
            return true;
          });

          const skillTabs=cat.skills.map(sk=>{
            const label=sk==='ALL'?'Tất cả':sk;
            return '<button type="button" class="ex-skill-tab '+(this.activeSkill===sk?'is-active':'')+'" data-ex-skill="'+this.esc(sk)+'">'+this.esc(label)+'</button>';
          }).join('');

          const seriesOpts='<option value="ALL">Tất cả bộ đề</option>'+allSeries.map(s=>'<option value="'+this.esc(s.series)+'" '+(this.activeSeries===s.series?'selected':'')+'>'+this.esc(s.series)+' ('+s.total+')</option>').join('');

          const seriesTapes=['mint','blue','peach','plum'];
          const seriesWmTone=['is-mint','is-blue','is-peach','is-plum'];
          const seriesCardsHtml=allSeries.length>0?'<div class="ex-series-grid">'+allSeries.map((s,idx)=>{
            const code=String(s.series||'').replace(/[^A-Za-z0-9]/g,'').slice(0,5).toUpperCase()||('B'+String(idx+1).padStart(2,'0'));
            const tCls=seriesTapes[idx%seriesTapes.length];
            const wCls=seriesWmTone[idx%seriesWmTone.length];
            return '<button type="button" class="ex-series-card '+(this.activeSeries===s.series?'is-active':'')+'" data-idx="'+(idx%4)+'" data-ex-series="'+this.esc(this.activeSeries===s.series?'ALL':s.series)+'">'+
              '<i class="ex-tape is-'+tCls+'" aria-hidden="true"></i>'+
              '<div class="ex-series-card-inner">'+
                '<span class="ex-wm '+wCls+'" aria-hidden="true">'+this.esc(code)+'</span>'+
                '<div class="ex-series-card-top"><span class="ex-series-title">'+this.esc(s.series)+'</span><small>'+s.done+'/'+s.total+' xong</small></div>'+
                '<div class="bar"><i style="width:'+s.progressPct+'%"></i></div>'+
                '<small>'+(s.avgPct!=null?'Độ chính xác TB: '+s.avgPct+'%':(s.doing?s.doing+' đề đang làm':'Chưa bắt đầu'))+'</small>'+
              '</div>'+
            '</button>';
          }).join('')+'</div>':'';

          const rowsHtml=filtered.map((t,idx)=>{
            const m=__hsDeps.QuestionEngine.meta(t),p=__hsDeps.QuestionEngine.plan(t),st=this.testStatus(t);
            const num=String(idx+1).padStart(2,'0');
            const pct=st.total?Math.round((st.state==='completed'?(st.bestPct||0):((st.answered/st.total)*100))):0;
            const statusCls=st.state==='completed'?'is-done':st.state==='in_progress'?'is-doing':'';
            const typeLabel=m.isFull?'Full '+m.skill:'Part / Sampler';
            const progText=st.state==='completed'
              ?'Hoàn thành · Cao nhất '+st.bestPct+'%'
              :(st.state==='in_progress'?'Tiến độ: '+st.answered+'/'+st.total+' câu':'Chưa bắt đầu');
            const btnLabel=st.state==='in_progress'?'Tiếp tục':(st.state==='completed'?'Xem / Làm lại':'Mở đề');
            return '<article class="ex-test-row is-'+st.state.replace('_','-')+'">'+
              '<div class="ex-test-num">'+num+'</div>'+
              '<div class="ex-test-main">'+
                '<div class="ex-test-title-line"><h3>'+this.esc(t.name)+'</h3>'+(m.series!=='Khác'?'<span class="ex-tag is-series">'+this.esc(m.series)+'</span>':'')+(t.isPrivate?'<span class="ex-tag is-private">Lớp học</span>':'')+'<span class="ex-tag '+statusCls+'">'+this.esc(st.label)+'</span></div>'+
                '<div class="ex-test-meta"><span>'+this.esc(typeLabel)+'</span><span>·</span><span>'+p.available+' câu</span><span>·</span><span>'+this.timeMinutes(t)+' phút</span><span>·</span><span class="mono">'+this.esc(t.id)+'</span></div>'+
                '<div class="ex-test-progress"><div class="bar"><i style="width:'+pct+'%"></i></div><span>'+this.esc(progText)+'</span></div>'+
              '</div>'+
              '<div class="ex-test-actions">'+(st.draft?'<button type="button" class="btn btn-primary btn-sm" data-ex-resume="'+this.esc(st.draft.key)+'">Tiếp tục</button><button type="button" class="btn btn-outline btn-sm" data-qe-open="'+this.esc(t.id)+'">Chi tiết</button>':'<button type="button" class="btn '+(p.available?'btn-primary':'btn-outline')+' btn-sm" data-qe-open="'+this.esc(t.id)+'">'+btnLabel+' '+this.icon('arrow-right',14)+'</button>')+'</div>'+
            '</article>';
          }).join('');

          const emptyState=!catTests.length
            ?'<div class="ex-section-box" style="align-items:center;text-align:center;padding:38px 20px"><div>'+this.icon(cat.icon,32)+'</div><h3>Chưa có đề thi trong mục '+this.esc(cat.title)+'</h3><p style="color:var(--muted);max-width:460px;margin:0">Các đề mới khi được nhập vào hệ thống sẽ tự động hiển thị tại đây. Các mục khác vẫn hoạt động bình thường.</p><button type="button" class="btn btn-outline btn-sm" data-ex-hub>Quay lại Thư viện đề thi</button></div>'
            :'<div class="ex-section-box" style="align-items:center;text-align:center;padding:38px 20px"><div>'+this.icon('search',28)+'</div><h3>Không tìm thấy đề phù hợp</h3><p style="color:var(--muted);margin:0">Hãy thử đổi từ khóa tìm kiếm hoặc bỏ bớt bộ lọc hiện tại.</p><button type="button" class="btn btn-outline btn-sm" data-ex-reset-filters>Xóa bộ lọc</button></div>';

          const viewSwitch='<div class="ex-view-switch" role="tablist" aria-label="Kiểu hiển thị">'+
            '<button type="button" class="'+(this.categoryViewMode!=='roadmap'?'is-active':'')+'" data-ex-view-mode="list">Danh sách</button>'+
            '<button type="button" class="'+(this.categoryViewMode==='roadmap'?'is-active':'')+'" data-ex-view-mode="roadmap">Lộ trình sổ tay</button>'+
          '</div>';
          const mainContent=!filtered.length?emptyState:(this.categoryViewMode==='roadmap'?this.roadmapPanel(filtered,cat):'<div class="ex-test-list">'+rowsHtml+'</div>');

          return '<div class="ex-shell">'+notice+
            '<section class="ex-hero tone-'+tone+'">'+
              '<div class="ex-hero-main">'+
                '<div>'+
                  '<button type="button" class="ex-hero-back" data-ex-hub>'+this.icon('arrow-left',14)+' Thư viện đề thi</button>'+
                  '<h1>'+this.esc(cat.pageTitle)+'</h1>'+
                  '<p>'+this.esc(cat.sub)+' · Chọn đề Full Test hoặc tự động tách riêng từng Part để luyện sâu.</p>'+
                '</div>'+
                '<div class="ex-hero-kpis">'+
                  '<div class="ex-hero-kpi"><strong>'+catTests.length+'</strong><span>Tổng số đề</span></div>'+
                  '<div class="ex-hero-kpi"><strong>'+doneCount+'</strong><span>Đã xong</span></div>'+
                  '<div class="ex-hero-kpi"><strong>'+(avgPct!=null?avgPct+'%':'—')+'</strong><span>TB điểm</span></div>'+
                '</div>'+
              '</div>'+
            '</section>'+
            '<section class="ex-toolbar">'+
              '<div class="ex-skill-tabs" role="tablist" aria-label="Kỹ năng">'+skillTabs+'</div>'+
              '<div class="ex-filter-bar">'+
                '<div class="ex-search-wrap">'+this.icon('search',15)+'<input type="search" id="ex-search-input" placeholder="Tìm theo tên hoặc mã đề..." value="'+this.esc(this.searchQuery)+'" aria-label="Tìm đề thi"></div>'+
                '<select id="ex-series-select" aria-label="Lọc theo bộ đề">'+seriesOpts+'</select>'+
                '<select id="ex-type-select" aria-label="Loại đề"><option value="all" '+(this.activeType==='all'?'selected':'')+'>Tất cả dạng đề</option><option value="full" '+(this.activeType==='full'?'selected':'')+'>Full Test</option><option value="part" '+(this.activeType==='part'?'selected':'')+'>Part Practice</option></select>'+
                '<select id="ex-status-select" aria-label="Trạng thái"><option value="all" '+(this.activeStatus==='all'?'selected':'')+'>Mọi trạng thái</option><option value="not_started" '+(this.activeStatus==='not_started'?'selected':'')+'>Chưa làm</option><option value="in_progress" '+(this.activeStatus==='in_progress'?'selected':'')+'>Đang làm</option><option value="completed" '+(this.activeStatus==='completed'?'selected':'')+'>Đã hoàn thành</option></select>'+
              '</div>'+
            '</section>'+
            (seriesCardsHtml?'<div class="ex-section-title"><h2>Tiến độ theo bộ đề<span class="ex-dot">.</span></h2><span>'+allSeries.length+' nhóm</span></div>'+seriesCardsHtml:'')+
            '<div class="ex-section-title" style="align-items:center"><h2>'+(this.categoryViewMode==='roadmap'?'Lộ trình luyện đề':'Danh sách đề luyện')+'<span class="ex-dot">.</span></h2><div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><span>'+filtered.length+' đề</span>'+viewSwitch+'</div></div>'+
            mainContent+
          '</div>';
        },
        roadmapPanel(tests,cat){
          const firstActive=tests.find(t=>this.testStatus(t).state==='in_progress')||tests.find(t=>this.testStatus(t).state==='not_started')||tests[0];
          const selTest=tests.find(t=>t.id===this.roadmapSelectedId)||firstActive;
          const selIdx=Math.max(0,tests.findIndex(t=>t.id===selTest.id));
          const selMeta=__hsDeps.QuestionEngine.meta(selTest),selPlan=__hsDeps.QuestionEngine.plan(selTest),selSt=this.testStatus(selTest);
          const doneTotal=tests.filter(t=>this.testStatus(t).state==='completed').length;

          // Group nodes into serpentine rows of 4 (even rows LTR, odd rows RTL)
          const items=tests.map((t,i)=>({t,i,st:this.testStatus(t)}));
          const rows=[];
          for(let k=0;k<items.length;k+=4)rows.push(items.slice(k,k+4));
          const lastRow=rows[rows.length-1]||[];
          const addGoalInline=lastRow.length<4;

          const nodeBtn=({t,i,st})=>{
            const isSel=t.id===selTest.id;
            const isNext=t.id===firstActive.id&&st.state!=='completed';
            const cls=st.state==='completed'?'is-completed':(st.state==='in_progress'?'is-in-progress':'');
            const sub=st.state==='completed'?(st.bestPct+'%'):(st.state==='in_progress'?(st.answered+'/'+st.total):__hsDeps.QuestionEngine.plan(t).available+' câu');
            return '<button type="button" class="ex-nb-node '+cls+(isSel?' is-selected':'')+'" data-ex-nb-node="'+this.esc(t.id)+'">'+
              (isNext?'<span class="ex-nb-node-pill">'+(st.state==='in_progress'?'Đang làm →':'Bắt đầu →')+'</span>':'')+
              '<span class="ex-nb-circle">'+(st.state==='completed'?this.icon('check',24):(i+1))+'</span>'+
              '<span class="ex-nb-label">'+this.esc(t.name)+'</span>'+
              '<span class="ex-nb-sub">'+this.esc(sub)+'</span>'+
            '</button>';
          };
          const goalNode='<div class="ex-nb-node is-goal hp-route-goal '+(doneTotal===tests.length?'hp-goal-achieved':'')+'" style="cursor:default" role="group" aria-label="Đích đến chặng luyện đề">'+
            '<span class="ex-nb-circle">'+this.icon('award',24)+'</span>'+
            '<span class="ex-nb-label">'+(doneTotal===tests.length?'Đã về đích!':'Đích đến')+'</span>'+
            '<span class="ex-nb-sub">'+doneTotal+'/'+tests.length+' đề</span>'+
          '</div>';

          const rowsHtml=rows.map((rItems,rIdx)=>{
            const isLast=rIdx===rows.length-1;
            const rev=rIdx%2===1;
            return '<div class="ex-nb-row '+(rev?'is-rev':'')+'">'+rItems.map(nodeBtn).join('')+(isLast&&addGoalInline?goalNode:'')+'</div>';
          }).join('')+(!addGoalInline?'<div class="ex-nb-row '+(rows.length%2===1?'is-rev':'')+'">'+goalNode+'</div>':'');

          const pctNow=tests.length?Math.round(doneTotal/tests.length*100):0;
          const milestones=cat.key==='TOEIC'
            ?[['Nền tảng (500+)',25],['Tự tin (700+)',60],['Thành thạo (900+)',100]]
            :[['Khởi động chặng',25],['Tăng tốc',60],['Chinh phục toàn bộ',100]];
          const msHtml=milestones.map(([lbl,target])=>'<div class="ex-nb-ms-row '+(pctNow>=target?'is-hit':'')+'"><span>'+(pctNow>=target?'✓ ':'○ ')+this.esc(lbl)+'</span><span>'+target+'%</span></div>').join('');

          const ringsHtml=Array.from({length:12},()=>'<i class="ex-nb-ring" aria-hidden="true"></i>').join('');

          return '<div class="ex-notebook-wrap"><div class="ex-notebook">'+
            '<div class="ex-nb-left">'+
              '<div class="ex-nb-head"><h3>Chặng '+this.esc(cat.title)+'<span style="color:var(--p)">.</span></h3><span>'+doneTotal+'/'+tests.length+' đề hoàn thành · '+(tests.length-doneTotal)+' đề còn lại</span></div>'+
              '<div class="ex-nb-rows">'+rowsHtml+'</div>'+
            '</div>'+
            '<div class="ex-nb-spine" aria-hidden="true">'+ringsHtml+'</div>'+
            '<aside class="ex-nb-right">'+
              '<div class="ex-nb-preview-top">'+
                '<div class="ex-nb-badge"><small>ĐỀ</small><strong>'+(selIdx+1)+'</strong></div>'+
                '<div><h4>'+this.esc(selTest.name)+'</h4><p>'+this.esc(selMeta.series)+' · '+this.esc(selSt.label)+'</p></div>'+
              '</div>'+
              '<div class="ex-nb-stats">'+
                '<div class="ex-nb-stat"><strong>'+selPlan.available+'</strong><small>Câu hỏi</small></div>'+
                '<div class="ex-nb-stat"><strong>'+this.timeMinutes(selTest)+'′</strong><small>Thời gian</small></div>'+
                '<div class="ex-nb-stat"><strong>'+(selSt.bestPct!=null?selSt.bestPct+'%':'—')+'</strong><small>Điểm cao nhất</small></div>'+
                '<div class="ex-nb-stat"><strong>'+(selSt.state==='in_progress'?(selSt.answered+'/'+selSt.total):(selSt.attempts||0))+'</strong><small>'+(selSt.state==='in_progress'?'Tiến độ nháp':'Số lần làm')+'</small></div>'+
              '</div>'+
              (selSt.draft
                ?'<button type="button" class="btn btn-primary" data-ex-resume="'+this.esc(selSt.draft.key)+'">Tiếp tục làm bài '+this.icon('arrow-right',15)+'</button>'
                :'<button type="button" class="btn btn-primary" data-qe-open="'+this.esc(selTest.id)+'">'+(selSt.state==='completed'?'Xem & Làm lại đề':'Mở đề ngay')+' '+this.icon('arrow-right',15)+'</button>')+
              '<div class="ex-nb-milestones"><h5>Mốc mục tiêu chặng</h5>'+msHtml+'</div>'+
            '</aside>'+
          '</div></div>';
        },

        /* ==================== TEST DETAIL (AUTO PART SPLITTING) ==================== */
        detail(){
          const t=this.test();
          if(!this.hasAccess(t))return '<div class="ex-shell">'+__hsDeps.StudyUI.info('Đề không còn khả dụng.',' <button class="btn btn-outline" data-route="exercises">Về thư viện</button>')+'</div>';
          const m=__hsDeps.QuestionEngine.meta(t);
          const toneMap={TOEIC:'blue',IELTS:'mint',TNTHPT:'plum',GENERAL:'gold'};
          const tone=toneMap[m.category]||'mint';
          const fullPlan=__hsDeps.QuestionEngine.plan(t,'all');
          const parts=__hsDeps.QuestionEngine.parts(t);
          if(this.detailScope!=='all'&&!parts.some(p=>p.key===this.detailScope))this.detailScope='all';
          const scopedPlan=__hsDeps.QuestionEngine.plan(t,this.detailScope);
          const scopedMins=__hsDeps.QuestionEngine.scopeDuration(t,this.detailScope,scopedPlan);
          const selectedPart=parts.find(p=>p.key===this.detailScope);
          const scopeLabel=this.detailScope==='all'?('Full '+m.skill):selectedPart.label;
          const matchingDraft=this.getDraft(t.id,this.detailScope,this.detailMode);
          const validation=__hsDeps.QuestionEngine.validateTest(t);
          const hist=this.testHistory(t.id);

          const scopeButtons='<button type="button" class="ex-scope-btn '+(this.detailScope==='all'?'is-selected':'')+'" data-ex-scope="all"><strong>Full '+this.esc(m.skill)+' – '+fullPlan.available+' câu</strong><small>Toàn bộ đề · '+this.timeMinutes(t,'all')+' phút</small></button>'+
            (parts.length>1?parts.map(p=>{
              const pMins=__hsDeps.QuestionEngine.scopeDuration(t,p.key,{total:p.count,available:p.available});
              const range=(p.firstNum!=null&&p.lastNum!=null)?('Câu '+p.firstNum+(p.lastNum>p.firstNum?'–'+p.lastNum:'')):'';
              return '<button type="button" class="ex-scope-btn '+(this.detailScope===p.key?'is-selected':'')+'" data-ex-scope="'+this.esc(p.key)+'"><strong>'+this.esc(p.label)+' – '+p.available+' câu</strong><small>'+(range?range+' · ':'')+pMins+' phút</small></button>';
            }).join(''):'');

          const histHtml=hist.length?'<section class="ex-section-box"><h2>Lịch sử làm đề này</h2><div style="overflow-x:auto"><table class="ex-history-table"><thead><tr><th>Thời gian</th><th>Phạm vi</th><th>Chế độ</th><th>Đúng/Tổng</th><th>Điểm</th><th>Thời lượng</th></tr></thead><tbody>'+
            hist.slice(0,8).map(h=>'<tr><td>'+new Date(h.finishedAt).toLocaleString('vi-VN',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})+'</td><td>'+this.esc(h.scopeLabel||'Full')+'</td><td>'+(h.mode==='exam'?'Thi thử':'Luyện tập')+'</td><td class="tabular-nums">'+h.correct+'/'+h.total+'</td><td class="tabular-nums"><strong>'+h.pct+'%</strong></td><td class="tabular-nums">'+(0,__hsDeps.formatDuration)(h.elapsedSec||0)+'</td></tr>').join('')+
          '</tbody></table></div></section>':'';

          const valHtml=(validation.errors.length||validation.warnings.length)?'<details class="ex-val-box"><summary>Kiểm tra dữ liệu đề ('+validation.errors.length+' lỗi, '+validation.warnings.length+' cảnh báo)</summary><ul>'+
            validation.errors.map(e=>'<li><b>Lỗi:</b> '+this.esc(e)+'</li>').join('')+
            validation.warnings.map(w=>'<li><b>Lưu ý:</b> '+this.esc(w)+'</li>').join('')+
          '</ul></details>':'';

          return '<div class="ex-shell">'+
            '<section class="ex-hero tone-'+tone+'">'+
              '<div class="ex-hero-main">'+
                '<div>'+
                  '<button type="button" class="ex-hero-back" data-ex-cat="'+this.esc(m.category)+'">'+this.icon('arrow-left',14)+' Quay lại '+this.esc(m.category)+'</button>'+
                  '<div class="ex-hero-eyebrow">'+this.esc(m.category)+' '+this.esc(m.skill)+(m.series!=='Khác'?' · '+this.esc(m.series):'')+(t.isPrivate?' · Lớp học':'')+' · '+this.esc(t.id)+'</div>'+
                  '<h1>'+this.esc(t.name)+'</h1>'+
                  (t.description?'<p>'+this.esc(t.description)+'</p>':'<p>Chọn luyện toàn bộ đề hoặc tách riêng từng phần thi theo mục tiêu của bạn.</p>')+
                '</div>'+
                '<div class="ex-hero-kpis">'+
                  '<div class="ex-hero-kpi"><strong>'+fullPlan.available+'</strong><span>Câu hỏi</span></div>'+
                  '<div class="ex-hero-kpi"><strong>'+this.timeMinutes(t,'all')+'′</strong><span>Thời gian</span></div>'+
                  '<div class="ex-hero-kpi"><strong>'+parts.length+'</strong><span>Phần thi</span></div>'+
                '</div>'+
              '</div>'+
            '</section>'+
            valHtml+
            '<section class="ex-section-box is-paper"><i class="ex-tape is-sand" aria-hidden="true"></i><h2>Phạm vi luyện tập</h2><div class="ex-scope-grid">'+scopeButtons+'</div></section>'+
            '<section class="ex-section-box"><h2>Chế độ làm bài</h2><div class="ex-mode-grid">'+
              '<button type="button" class="ex-mode-card '+(this.detailMode==='exam'?'is-selected':'')+'" data-mode="exam" data-ex-mode="exam">'+
                '<i class="ex-tape is-peach" aria-hidden="true"></i>'+
                '<span class="ex-wm is-peach" aria-hidden="true">EXAM</span>'+
                '<div class="ex-mode-card-top"><span class="ex-mode-card-title">'+this.icon('clock',20)+'<strong>Thi thử</strong></span><span class="ex-mode-radio" aria-hidden="true">'+this.icon('check',14)+'</span></div>'+
                '<p>Mô phỏng áp lực phòng thi thật, tự động chấm và khóa sao chép trong lúc làm.</p>'+
                '<div class="ex-mode-chips"><span class="ex-mode-chip">'+this.icon('clock',13)+' Giới hạn '+scopedMins+' phút</span><span class="ex-mode-chip">'+this.icon('maximize-2',13)+' Khóa toàn màn hình (Esc sẽ tạm khóa)</span><span class="ex-mode-chip">'+this.icon('lock',13)+' Xem đúng / sai chi tiết sau khi nộp</span></div>'+
              '</button>'+
              '<button type="button" class="ex-mode-card '+(this.detailMode==='practice'?'is-selected':'')+'" data-mode="practice" data-ex-mode="practice">'+
                '<i class="ex-tape is-blue" aria-hidden="true"></i>'+
                '<span class="ex-wm is-blue" aria-hidden="true">STUDY</span>'+
                '<div class="ex-mode-card-top"><span class="ex-mode-card-title">'+this.icon('book-open',20)+'<strong>Luyện tập</strong></span><span class="ex-mode-radio" aria-hidden="true">'+this.icon('check',14)+'</span></div>'+
                '<p>Học chủ động theo tốc độ riêng, hỗ trợ highlight và sổ tay từ vựng.</p>'+
                '<div class="ex-mode-chips"><span class="ex-mode-chip">'+this.icon('check-circle-2',13)+' Kiểm tra đáp án ngay từng câu</span><span class="ex-mode-chip">'+this.icon('edit-3',13)+' Bôi đen đoạn văn để highlight</span><span class="ex-mode-chip">'+this.icon('bookmark',13)+' Tra nghĩa & lưu từ vào Flashcards</span></div>'+
              '</button>'+
            '</div></section>'+
            '<section class="ex-launch-bar">'+
              '<div class="ex-launch-summary">Phạm vi đang chọn: <strong>'+this.esc(scopeLabel)+' ('+scopedPlan.available+' câu · '+scopedMins+' phút)</strong> · <strong>'+(this.detailMode==='exam'?'Thi thử':'Luyện tập')+'</strong></div>'+
              '<div class="ex-launch-actions">'+
                (matchingDraft?'<button type="button" class="btn btn-outline" data-qe-start="'+this.detailMode+'" data-ex-fresh="1">Làm lại từ đầu</button><button type="button" class="btn btn-primary" data-ex-resume="'+this.esc(matchingDraft.key)+'">Tiếp tục ('+matchingDraft.answeredCount+'/'+matchingDraft.total+') '+this.icon('arrow-right',15)+'</button>'
                  :'<button type="button" class="btn btn-primary" data-qe-start="'+this.detailMode+'" '+(!scopedPlan.available?'disabled':'')+'>Bắt đầu làm bài '+this.icon('arrow-right',15)+'</button>')+
              '</div>'+
            '</section>'+
            histHtml+
          '</div>';
        },

        /* ==================== START / RESUME / LIFECYCLE ==================== */
        start(mode,scopeKey=null,fresh=false){
          const t=this.test();if(!this.hasAccess(t)||!['practice','exam'].includes(mode))return;
          const sc=scopeKey||this.detailScope||'all';
          const p=__hsDeps.QuestionEngine.plan(t,sc);if(!p.available)return;
          if(!fresh){
            const existing=this.getDraft(t.id,sc,mode);
            if(existing&&!existing.finished){this.resumeDraft(existing);return;}
          }else{
            this.discardDraft(this.draftKey(t.id,sc,mode));
          }
          this.clear();
          const m=__hsDeps.QuestionEngine.meta(t),parts=__hsDeps.QuestionEngine.parts(t),selPart=parts.find(x=>x.key===sc);
          const mins=__hsDeps.QuestionEngine.scopeDuration(t,sc,p);
          const now=Date.now();
          this.session={
            attemptId:'ex_'+now.toString(36)+Math.random().toString(36).slice(2,7),
            test:t,plan:p,entries:p.entries,mode,scopeKey:sc,scopeLabel:sc==='all'?('Full '+m.skill):(selPart?.label||sc),
            index:0,answers:Object.create(null),checked:Object.create(null),marked:new Set(),
            highlights:{},perQuestionTime:{},
            startedAt:now,deadline:mode==='exam'?now+mins*60000:null,
            finished:false,score:null,elapsed:0,isReviewSession:false
          };
          this._lastQStart=now;this._scrollMemo.clear();
          this._fsWasEntered=false;this._fsExitCount=0;this._fsFallbackAllowed=false;this._fsUnsupported=false;
          this.resultFilter='all';this.resultReason='';this.navOpen=false;this.mobilePane='passage';this.docFilter='all';
          this.persistSession(true);
          this.attemptTimer=setInterval(()=>this.tick(),500);
          __hsDeps.Router.navigate('exercise-run');
          if(mode==='exam'){
            this.syncSecurityState();
            this.reenterFullscreen();
          }else{
            this.syncSecurityState();
            __hsDeps.ImmersiveUI.request('exam');
          }
        },
        resumeDraft(draft){
          const t=(__hsDeps.AppState.data.tests||[]).find(x=>x.id===draft.testId);
          if(!t||!this.hasAccess(t)){(0,__hsDeps.showToast)('Không thể tiếp tục','Đề không còn khả dụng.','warning');return;}
          const p=__hsDeps.QuestionEngine.plan(t,draft.scopeKey||'all');
          if(!p.available){this.discardDraft(draft.key);(0,__hsDeps.showToast)('Đề đã thay đổi','Không thể khôi phục bản nháp cũ.','warning');return;}
          this.clear();
          this.selectedId=t.id;
          const now=Date.now();
          const restoredStart=draft.mode==='exam'?(draft.startedAt||now):(now-(draft.elapsedBefore||0)*1000);
          this.session={
            attemptId:'ex_'+now.toString(36)+Math.random().toString(36).slice(2,7),
            test:t,plan:p,entries:p.entries,mode:draft.mode==='exam'?'exam':'practice',
            scopeKey:draft.scopeKey||'all',scopeLabel:draft.scopeLabel||'Full Test',
            index:Math.min(p.entries.length-1,Math.max(0,Number(draft.index)||0)),
            answers:Object.assign(Object.create(null),draft.answers||{}),
            checked:Object.assign(Object.create(null),draft.checked||{}),
            marked:new Set(Array.isArray(draft.marked)?draft.marked:[]),
            highlights:draft.highlights&&typeof draft.highlights==='object'?draft.highlights:{},
            perQuestionTime:draft.perQuestionTime&&typeof draft.perQuestionTime==='object'?draft.perQuestionTime:{},
            startedAt:restoredStart,
            deadline:draft.mode==='exam'?(Number(draft.deadline)||now+this.timeMinutes(t,draft.scopeKey)*60000):null,
            finished:false,score:null,elapsed:0,isReviewSession:false
          };
          this._lastQStart=now;this._scrollMemo.clear();
          this._fsWasEntered=false;this._fsExitCount=0;this._fsFallbackAllowed=false;this._fsUnsupported=false;
          this.resultFilter='all';this.resultReason='';this.navOpen=false;this.mobilePane='passage';this.docFilter='all';
          if(this.session.deadline&&Date.now()>=this.session.deadline){this.finish('timeout');return;}
          this.persistSession(true);
          this.attemptTimer=setInterval(()=>this.tick(),500);
          __hsDeps.Router.navigate('exercise-run');
          if(this.session.mode==='exam'){
            this.syncSecurityState();
            this.reenterFullscreen();
          }else{
            this.syncSecurityState();
            __hsDeps.ImmersiveUI.request('exam');
          }
        },
        startWrongReview(items=null){
          const pool=items||this.reviewQueue();
          const entries=[];
          pool.forEach(item=>{
            const t=(__hsDeps.AppState.data.tests||[]).find(x=>x.id===item.testId);
            if(!t||!this.hasAccess(t))return;
            const p=__hsDeps.QuestionEngine.plan(t,'all');
            const found=p.entries.find(e=>e.q.id===item.qId);
            if(found&&!entries.some(x=>x.q.id===found.q.id))entries.push({...found,index:entries.length,_sourceTestId:item.testId});
          });
          if(!entries.length){(0,__hsDeps.showToast)('Chưa có câu sai','Hãy làm bài để tạo danh sách ôn tập.','info');return;}
          this.clear();
          const fakeTest={id:'REVIEW_WRONG',name:'Ôn tập câu sai ('+entries.length+' câu)',category:'GENERAL',skill:'Mixed',groups:[]};
          const now=Date.now();
          this.session={
            attemptId:'rev_'+now.toString(36),test:fakeTest,
            plan:{entries,total:entries.length,fullTotal:entries.length,skipped:{type:0,data:0,media:0},available:entries.length,scopeKey:'review'},
            entries,mode:'practice',scopeKey:'review',scopeLabel:'Ôn câu sai',
            index:0,answers:Object.create(null),checked:Object.create(null),marked:new Set(),
            highlights:{},perQuestionTime:{},startedAt:now,deadline:null,finished:false,score:null,elapsed:0,isReviewSession:true
          };
          this._lastQStart=now;this.navOpen=false;this.mobilePane='questions';
          this.attemptTimer=setInterval(()=>this.tick(),500);
          __hsDeps.Router.navigate('exercise-run');
          __hsDeps.ImmersiveUI.request('exam');
        },
        recordTimeSpent(){
          const s=this.session;if(!s||s.finished||!this._lastQStart)return;
          const cur=s.entries[s.index];
          if(cur){
            const delta=Math.max(0,Math.min(180000,Date.now()-this._lastQStart));
            s.perQuestionTime[cur.q.id]=(s.perQuestionTime[cur.q.id]||0)+delta;
          }
          this._lastQStart=Date.now();
        },
        clear(){
          this.hideSelectionBar();this.closeLookup();
          this.stopAudio();clearInterval(this.attemptTimer);this.attemptTimer=null;this.session=null;
          this._fsWasEntered=false;this._fsExitCount=0;this._fsFallbackAllowed=false;this._fsUnsupported=false;
          document.body.classList.remove('exam-no-select','exam-mode-strict');
        },
        stopAudio(){
          const a=document.getElementById('qe-audio');
          if(a&&a.pause)a.pause();
          if(typeof __hsDeps.AudioEngine!=='undefined')__hsDeps.AudioEngine.stop();
        },
        tick(){
          const s=this.session;if(!s||s.finished)return;
          if(!s.isReviewSession&&!this.hasAccess(this.test())){this.onPayload();return;}
          if(s.deadline&&Date.now()>=s.deadline){this.finish('timeout');return;}
          const tStr=this.timeText(s);
          const el=document.getElementById('qe-time');
          if(el){
            el.textContent=tStr;
            const wrap=el.closest('.qe-time-wrap');
            if(wrap)wrap.classList.toggle('is-low',Boolean(s.deadline&&(s.deadline-Date.now())<=300000));
          }
          const lockT=document.getElementById('ex-lock-timer');
          if(lockT)lockT.textContent=tStr;
        },
        timeText(s){
          const secs=s.deadline?Math.max(0,Math.ceil((s.deadline-Date.now())/1000)):Math.max(0,Math.floor((Date.now()-s.startedAt)/1000));
          return String(Math.floor(secs/60)).padStart(2,'0')+':'+String(secs%60).padStart(2,'0');
        },
        beforeNavigate(view,params){
          const s=this.session;
          if(__hsDeps.AppState.currentView==='exercise-run'&&view!=='exercise-run'&&s&&!s.finished){
            this.recordTimeSpent();
            if(!s.isReviewSession){
              this.persistSession(false);
              if(s.mode==='practice'){
                this.clear();
                (0,__hsDeps.showToast)('Đã lưu tiến độ','Bạn có thể tiếp tục bài luyện tập này bất cứ lúc nào.');
                return true;
              }
            }
            (0,__hsDeps.showConfirm)('Rời bài thi thử?','Đồng hồ vẫn tiếp tục chạy và đáp án đã được lưu tự động. Bạn có thể quay lại tiếp tục trước khi hết giờ.',()=>{
              this.persistSession(false);this.clear();__hsDeps.Router.navigate(view,params);
            },'Rời phòng thi');
            return false;
          }
          if(['exercise-result','exercise-detail'].includes(__hsDeps.AppState.currentView)&&!['exercise-run','exercise-result','exercise-detail'].includes(view)){this.clear();this.selectedId=null;}
          return true;
        },
        current(){const s=this.session;return s&&s.entries[s.index];},
        active(){
          const s=this.session;
          if(!s)return false;
          if(s.reviewMode&&s.finished)return true;
          if(s.finished)return false;
          if(!s.isReviewSession&&!this.hasAccess(this.test())){this.onPayload();return false;}
          if(s.deadline&&Date.now()>=s.deadline){this.finish('timeout');return false;}
          return true;
        },
        finish(reason){
          const s=this.session;if(!s||s.finished)return;
          if(!s.isReviewSession&&!this.hasAccess(this.test())){this.onPayload();return;}
          this.recordTimeSpent();
          s.finished=true;
          s.elapsed=Math.floor(Math.max(0,(Math.min(Date.now(),s.deadline||Infinity)-s.startedAt))/1000);
          s.score=__hsDeps.QuestionEngine.score(s.entries,s.answers);
          this.resultReason=reason;
          clearInterval(this.attemptTimer);this.attemptTimer=null;this.stopAudio();this.resultFilter='all';
          this.hideSelectionBar();this.closeLookup();
          if(!s.isReviewSession){
            this.persistSession(false);
            const r=s.score,m=__hsDeps.QuestionEngine.meta(s.test);
            const hist=this.history();
            if(!hist.some(x=>x.id===s.attemptId)){
              const rec={
                id:s.attemptId,testId:s.test.id,testName:s.test.name,series:m.series,category:m.category,skill:m.skill,
                scopeKey:s.scopeKey,scopeLabel:s.scopeLabel,mode:s.mode,startedAt:s.startedAt,finishedAt:Date.now(),
                elapsedSec:s.elapsed,reason,total:s.entries.length,pct:r.pct,earned:r.earned,possible:r.possible,
                correct:r.correct,partial:r.partial,wrong:r.wrong,blank:r.blank,
                avgTimeSec:s.entries.length?Math.round(s.elapsed/s.entries.length):0,
                partStats:r.partStats,topicStats:r.topicStats
              };
              hist.unshift(rec);this.saveHistory(hist);
              this._lastResultRecord=rec;
            }
            const wrongs=r.results.filter(x=>x.state==='wrong'||(reason==='timeout'&&x.state==='blank'));
            this.pushWrongToQueue(s.test,wrongs);
          }else{
            this.updateQueueAfterReview(s.score.results);
          }
          const confirm=document.getElementById('confirm-modal');if(confirm)confirm.classList.add('hidden');
          __hsDeps.Router.navigate('exercise-result');
        },
        image(raw,alt){
          const src=__hsDeps.QuestionEngine.media(raw,'image');
          return src?'<div class="qe-media-img"><img src="'+this.esc(src)+'" alt="'+this.esc(alt||'Hình minh họa bài tập')+'" loading="lazy" referrerpolicy="no-referrer"><small class="qe-media-error" hidden>Không tải được ảnh. Hãy kiểm tra đường dẫn dữ liệu.</small></div>':'';
        },

        /* ==================== RESULT DASHBOARD & REVIEW ==================== */
        result(){
          const s=this.session;if(!s||!s.finished||!s.score)return '<div class="ex-shell">'+__hsDeps.StudyUI.info('Chưa có kết quả.',' <button class="btn btn-outline" data-route="exercises">Về thư viện</button>')+'</div>';
          const r=s.score,filtered=r.results.filter(x=>this.resultFilter==='all'||x.state===this.resultFilter);
          const grouped=new Map();filtered.forEach(x=>{if(!grouped.has(x.g.id))grouped.set(x.g.id,[]);grouped.get(x.g.id).push(x);});
          const avgSec=s.entries.length?Math.round(s.elapsed/s.entries.length):0;
          const prevAttempts=s.isReviewSession?[]:this.testHistory(s.test.id);
          const wrongCount=r.wrong;
          const testVocab=this.collectSessionVocab(s);

          const weakestPart=(!s.isReviewSession&&r.partStats&&r.partStats.length>1)?[...r.partStats].sort((a,b)=>a.pct-b.pct||b.wrong-a.wrong)[0]:null;
          const partBarsHtml=(r.partStats&&r.partStats.length)?'<section class="ex-section-box"><i class="ex-tape is-mint" aria-hidden="true"></i><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap"><h2>Kết quả theo từng Part</h2>'+(weakestPart&&weakestPart.pct<100?'<button type="button" class="btn btn-outline btn-sm" data-ex-practice-part="'+this.esc(weakestPart.key)+'">Luyện riêng '+this.esc(weakestPart.label)+' →</button>':'')+'</div><div class="ex-part-bars">'+
            r.partStats.map(p=>'<div class="ex-part-bar-row"><div class="ex-part-bar-head"><strong>'+this.esc(p.label)+'</strong><span>'+p.correct+'/'+p.total+' ('+p.pct+'%)</span></div><div class="bar"><i style="width:'+p.pct+'%"></i></div></div>').join('')+
          '</div></section>':'';

          const topicHtml=(r.topicStats&&r.topicStats.length)?'<section class="ex-section-box"><i class="ex-tape is-gold" aria-hidden="true"></i><h2>Chủ điểm cần chú ý</h2><div class="ex-topic-list">'+
            r.topicStats.slice(0,6).map(t=>'<div class="ex-topic-row"><strong>'+this.esc(t.topic)+'</strong><span class="'+(t.pct<70?'is-weak':'is-ok')+'">'+t.correct+'/'+t.total+' ('+t.pct+'%)</span></div>').join('')+
          '</div></section>':'';

          const slowest=r.results
            .map(x=>({x,sec:Math.round((s.perQuestionTime&&s.perQuestionTime[x.q.id])||0)}))
            .filter(item=>item.sec>=3)
            .sort((a,b)=>b.sec-a.sec)
            .slice(0,4);
          const paceStateLabel={correct:'✓ Đúng',wrong:'✕ Sai',blank:'— Bỏ trống',partial:'~ Một phần'};
          const paceHtml=slowest.length?'<section class="ex-section-box"><i class="ex-tape is-blue" aria-hidden="true"></i><div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px;flex-wrap:wrap"><h2>Câu tốn nhiều thời gian nhất</h2><span style="font-size:12.5px;color:var(--muted);font-weight:650">TB '+avgSec+' giây/câu</span></div><div class="ex-pace-grid">'+
            slowest.map(({x,sec})=>'<button type="button" class="ex-pace-card" data-ex-open-review="'+x.index+'"><strong>Câu '+x.number+'</strong><small>'+sec+' giây suy nghĩ</small><span class="ex-pace-state '+x.state+'">'+(paceStateLabel[x.state]||x.state)+'</span></button>').join('')+
          '</div></section>':'';

          const qMapHtml='<section class="ex-section-box is-paper"><i class="ex-tape is-sand" aria-hidden="true"></i>'+
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap"><div><h2>Bản đồ đúng / sai từng câu</h2><p style="font-size:13px;color:var(--muted);margin:3px 0 0">Bấm vào bất kỳ số câu nào để mở lại đúng giao diện làm bài và xem đáp án trong ngữ cảnh.</p></div><div class="ex-qmap-legend"><span><i class="correct"></i>Đúng ('+r.correct+')</span><span><i class="wrong"></i>Sai ('+r.wrong+')</span><span><i class="blank"></i>Bỏ trống ('+r.blank+')</span></div></div>'+
            '<div class="ex-qmap-grid">'+r.results.map(x=>'<button type="button" class="ex-qmap-btn '+x.state+'" data-ex-open-review="'+x.index+'" title="Xem lại câu '+x.number+'">'+x.number+'</button>').join('')+'</div>'+
          '</section>';

          const estScore=s.isReviewSession?null:__hsDeps.QuestionEngine.estimateScore(s.test,r,s.scopeKey);
          const trendSvg=(()=>{
            if(prevAttempts.length<2)return '';
            const pts=[...prevAttempts].slice(0,8).reverse();
            const W=520,H=165,pL=38,pR=20,pT=22,pB=30;
            const cW=W-pL-pR,cH=H-pT-pB;
            const xAt=i=>pts.length===1?pL+cW/2:pL+(i/(pts.length-1))*cW;
            const yAt=v=>pT+cH-(Math.max(0,Math.min(100,v))/100)*cH;
            const line=pts.map((h,i)=>(i===0?'M':'L')+xAt(i).toFixed(1)+','+yAt(h.pct||0).toFixed(1)).join(' ');
            const area=line+' L'+xAt(pts.length-1).toFixed(1)+','+(pT+cH)+' L'+xAt(0).toFixed(1)+','+(pT+cH)+' Z';
            return '<div class="ex-trend-wrap"><svg class="ex-trend-svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Biểu đồ tiến bộ qua các lần làm">'+
              [0,50,100].map(v=>'<line class="ex-trend-grid" x1="'+pL+'" y1="'+yAt(v)+'" x2="'+(W-pR)+'" y2="'+yAt(v)+'"></line><text class="ex-trend-axis" x="'+(pL-8)+'" y="'+(yAt(v)+4)+'" text-anchor="end">'+v+'%</text>').join('')+
              '<path class="ex-trend-area" d="'+area+'"></path>'+
              '<path class="ex-trend-line" d="'+line+'"></path>'+
              pts.map((h,i)=>{
                const cx=xAt(i).toFixed(1),cy=yAt(h.pct||0).toFixed(1);
                const dLbl=i===pts.length-1?'Mới nhất':new Date(h.finishedAt).toLocaleDateString('vi-VN',{day:'2-digit',month:'2-digit'});
                return '<circle class="ex-trend-dot" cx="'+cx+'" cy="'+cy+'" r="4.5"><title>'+dLbl+': '+h.pct+'%</title></circle>'+
                  '<text class="ex-trend-val" x="'+cx+'" y="'+(Math.max(12,Number(cy)-9))+'" text-anchor="middle">'+h.pct+'%</text>'+
                  '<text class="ex-trend-axis" x="'+cx+'" y="'+(H-8)+'" text-anchor="middle">'+dLbl+'</text>';
              }).join('')+
            '</svg></div>';
          })();

          const compareHtml=(prevAttempts.length>1)?'<section class="ex-section-box"><i class="ex-tape is-blue" aria-hidden="true"></i><h2>Biểu đồ & lịch sử các lần làm trước</h2>'+trendSvg+'<div style="overflow-x:auto"><table class="ex-history-table"><thead><tr><th>Lần làm</th><th>Phạm vi</th><th>Đúng/Tổng</th><th>Độ chính xác</th><th>Thời gian</th></tr></thead><tbody>'+
            prevAttempts.slice(0,5).map((h,i)=>'<tr><td>'+(i===0?'<strong>Vừa xong</strong>':'Lần trước')+' · '+new Date(h.finishedAt).toLocaleDateString('vi-VN')+'</td><td>'+this.esc(h.scopeLabel)+'</td><td class="tabular-nums">'+h.correct+'/'+h.total+'</td><td class="tabular-nums"><strong>'+h.pct+'%</strong></td><td class="tabular-nums">'+(0,__hsDeps.formatDuration)(h.elapsedSec||0)+'</td></tr>').join('')+
          '</tbody></table></div></section>':'';

          return '<div class="ex-shell">'+
            '<section class="ex-hero tone-mint">'+
              '<div class="ex-hero-main">'+
                '<div>'+
                  '<span class="ex-hero-eyebrow">'+(s.mode==='exam'?'Thi thử':'Luyện tập')+' · '+this.esc(s.scopeLabel)+' · '+(this.resultReason==='timeout'?'Hết giờ – đã tự nộp':'Đã nộp bài')+'</span>'+
                  '<h1>'+this.esc(s.test.name)+'</h1>'+
                  '<p>Hoàn thành '+s.entries.length+' câu trong '+(0,__hsDeps.formatDuration)(s.elapsed)+' · Trung bình '+avgSec+' giây/câu · '+this.niceNumber(r.earned)+'/'+this.niceNumber(r.possible)+' điểm</p>'+
                  (estScore?'<div class="ex-est-score"><span>'+this.esc(estScore.label)+':</span><strong>'+this.esc(estScore.value)+'</strong><small>· '+this.esc(estScore.note)+'</small></div>':'')+
                  '<div class="ex-hero-actions" style="margin-top:16px">'+
                    '<button type="button" class="ex-hero-btn" data-ex-open-review="">'+this.icon('eye',16)+' Xem lại trên giao diện đề thi '+this.icon('arrow-right',16)+'</button>'+
                    (wrongCount?'<button type="button" class="ex-hero-ghost" data-ex-retry-wrong>'+this.icon('rotate-ccw',15)+' Ôn '+wrongCount+' câu sai</button>':'')+
                    (testVocab.length?'<button type="button" class="ex-hero-ghost" data-ex-open-flashcards>'+this.icon('layers',15)+' Flashcards ('+testVocab.length+' từ)</button>':'')+
                    (!s.isReviewSession?'<button type="button" class="ex-hero-ghost" data-route="exercise-detail">Làm lại đề</button>':'')+
                    '<button type="button" class="ex-hero-ghost" data-route="exercises">Về thư viện</button>'+
                  '</div>'+
                '</div>'+
                '<div class="ex-hero-ring-wrap"><div class="ex-hero-ring" style="--goal:'+r.pct+'%"><div><strong>'+r.pct+'%</strong><small>độ chính xác</small></div></div><span>'+r.correct+' đúng · '+r.wrong+' sai · '+r.blank+' trống</span></div>'+
              '</div>'+
            '</section>'+
            qMapHtml+
            paceHtml+
            (partBarsHtml||topicHtml?'<div class="ex-analytics-grid">'+partBarsHtml+topicHtml+'</div>':'')+
            compareHtml+
            '<section class="ex-section-box"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap"><h2>Review nhanh đáp án</h2><div class="study-test-tabs">'+[['all','Tất cả ('+r.results.length+')'],['correct','Đúng ('+r.correct+')'],['wrong','Sai ('+r.wrong+')'],['blank','Bỏ trống ('+r.blank+')']].map(([key,label])=>'<button class="btn btn-outline btn-sm '+(this.resultFilter===key?'active':'')+'" data-qe-filter="'+key+'">'+label+'</button>').join('')+'</div></div>'+
            (filtered.length?[...grouped.values()].map(items=>{
              const ctx=this.context(items[0],true);
              return '<div style="display:flex;flex-direction:column;gap:10px;margin-top:8px"><h3 style="font-size:15px;color:var(--muted)">'+this.esc(items[0].g.section||'Câu hỏi')+'</h3>'+(ctx?'<details class="card qe-review-context"><summary>Xem đoạn văn / tài liệu</summary>'+ctx+'</details>':'')+
                items.map(e=>this.reviewCard(e)).join('')+'</div>';
            }).join(''):__hsDeps.StudyUI.info('Không có câu ở bộ lọc này.'))+'</section></div>';
        },
        reviewCard(e){
          const q=e.q,stateLabels={correct:'Trả lời đúng',wrong:'Trả lời sai',partial:'Đúng một phần',blank:'Bỏ trống'};
          const opts=(['MCQ','ERROR','TFNG','YNNG','MULTIPLE'].includes(q.type))?__hsDeps.QuestionEngine.optionEntries(q):[];
          const correctSet=new Set(__hsDeps.QuestionEngine.alternatives(q).map(x=>__hsDeps.QuestionEngine.norm(x)));
          const userSet=new Set((q.type==='MULTIPLE'?__hsDeps.QuestionEngine.list(e.value):[e.value]).filter(Boolean).map(x=>__hsDeps.QuestionEngine.norm(x)));
          const vocabList=__hsDeps.QuestionEngine.extractVocab(q,e.g);
          const optHtml=opts.length?'<div class="ex-review-options">'+opts.map(o=>{
            const isRight=correctSet.has(__hsDeps.QuestionEngine.norm(o.key));
            const isUser=userSet.has(__hsDeps.QuestionEngine.norm(o.key));
            const cls=isRight?' is-right':(isUser?' is-user-wrong':'');
            const badge=isRight?'Đáp án đúng':(isUser?'Đáp án của bạn':'');
            return '<div class="ex-review-opt'+cls+'"><span class="ex-opt-key">'+this.esc(q.type==='TFNG'||q.type==='YNNG'?'✓':__hsDeps.QuestionEngine.labelFor(o.key))+'</span><span>'+this.esc(o.text)+'</span><small>'+badge+'</small></div>';
          }).join('')+'</div>':'<p style="font-size:13.5px"><b>Đáp án của bạn:</b> '+this.esc(__hsDeps.QuestionEngine.answerText(q,e.value))+'<br><b>Đáp án đúng:</b> '+this.esc(__hsDeps.QuestionEngine.correctText(q))+'</p>';

          const vocabHtml=vocabList.length?'<div class="ex-review-vocab"><strong style="font-size:12px;color:var(--muted)">Từ vựng trọng tâm:</strong>'+
            vocabList.map(v=>{
              const saved=this.isExamWordSaved(v.term);
              return '<button type="button" class="ex-vocab-chip '+(saved?'is-saved':'')+'" data-ex-save-word="'+this.esc(v.term)+'" data-ex-save-meaning="'+this.esc(v.meaning)+'" data-ex-save-context="'+this.esc(q.text||'')+'">'+this.icon(saved?'check':'plus',13)+'<span>'+this.esc(v.term)+(v.meaning?' — '+this.esc(v.meaning):'')+'</span></button>';
            }).join('')+
          '</div>':'';

          const qPrompt=String(q.text||'').trim()||('Chọn phương án phù hợp cho chỗ trống '+e.number+'.');
          return '<article class="ex-review-card is-'+e.state+'">'+
            '<div class="qe-question-top"><strong>Question '+e.number+(q.topic?' · <span style="font-weight:600;color:var(--muted)">'+this.esc(q.topic)+'</span>':'')+'</strong><div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><button type="button" class="ex-vocab-chip" data-ex-open-review="'+e.index+'" title="Mở trong giao diện làm bài">'+this.icon('eye',13)+' Xem trong đề</button>'+(String(q.text||'').trim()?'<button type="button" class="ex-vocab-chip" data-ex-speak="'+this.esc(q.text)+'" title="Nghe câu">'+this.icon('volume-2',13)+' Nghe</button>':'')+'<span class="ex-review-status '+e.state+'">'+stateLabels[e.state]+'</span></div></div>'+
            '<div style="font-size:15.5px;font-weight:650;line-height:1.55;color:var(--ink)">'+this.esc(qPrompt)+'</div>'+
            (q.image?this.image(q.image,'Hình câu hỏi'):'')+
            optHtml+
            (q.explanation?'<div class="ex-review-explain"><strong>Giải thích đáp án</strong><span>'+this.esc(q.explanation)+'</span></div>':'')+
            vocabHtml+
          '</article>';
        },
        collectSessionVocab(s){
          const list=[],seen=new Set();
          s.entries.forEach(e=>{
            __hsDeps.QuestionEngine.extractVocab(e.q,e.g).forEach(v=>{
              const k=v.term.toLowerCase();if(seen.has(k))return;seen.add(k);
              list.push({id:'exam::'+s.test.id+'::'+k,phrase:v.meaning?(v.term+' — '+v.meaning):v.term,sentenceId:'exam_'+e.q.id,english:e.q.text||'',vietnamese:v.meaning||'',courseId:s.test.id,courseName:s.test.name,lessonName:e.partLabel||'',mastered:false,isSaved:this.isExamWordSaved(v.term)});
            });
          });
          return list;
        },
        isExamWordSaved(term){
          const k=String(term||'').trim().toLowerCase();
          return Object.values(__hsDeps.AppState.vocabulary||{}).some(v=>(0,__hsDeps.extractEnglishVocab)(v.phrase||'').toLowerCase()===k);
        },
        saveExamWord(term,meaning='',context=''){
          const clean=String(term||'').trim();if(!clean)return;
          const key='exam::'+clean.toLowerCase();
          const testName=this.session?.test?.name||'Đề thi HENGLISH';
          const testId=this.session?.test?.id||'exam';
          if(__hsDeps.AppState.vocabulary[key]){
            delete __hsDeps.AppState.vocabulary[key];
            __hsDeps.StorageService.saveVocabulary();
            (0,__hsDeps.showToast)('Đã bỏ lưu từ vựng','"'+clean+'" đã được gỡ khỏi sổ tay.');
          }else{
            __hsDeps.AppState.vocabulary[key]={
              id:key,phrase:meaning?(clean+' — '+meaning):clean,
              sentenceId:'exam_'+testId,english:context||clean,vietnamese:meaning||'',
              courseId:testId,courseName:testName,lessonName:'Từ vựng đề thi',
              mastered:false,savedAt:new Date().toISOString()
            };
            __hsDeps.StorageService.saveVocabulary();
            (0,__hsDeps.showToast)('Đã lưu vào Sổ tay từ vựng','Đã thêm "'+clean+'" (dùng được ngay trong Flashcards & Recall).');
          }
          if(typeof __hsDeps.UIEngine.updateSidebarBadges==='function')__hsDeps.UIEngine.updateSidebarBadges();
          if(__hsDeps.AppState.currentView==='exercise-result')__hsDeps.UIEngine.render();
        },
        openExamFlashcards(){
          const s=this.session;if(!s)return;
          const items=this.collectSessionVocab(s);
          if(!items.length){(0,__hsDeps.showToast)('Chưa có từ vựng trọng tâm','Bạn có thể bôi đen từ trong Practice Mode để lưu vào sổ tay.','info');return;}
          __hsDeps.Router.navigate('flashcards');
          __hsDeps.FlashcardEngine.openDeck('exam:'+s.test.id,s.test.name,'Từ vựng từ đề thi '+s.test.name,items);
        },

        /* ==================== AUDIO, ANSWERS & GROUP ENGINE ==================== */
        listen(){if(!this.active())return;const e=this.current(),audio=__hsDeps.QuestionEngine.audioInfo(e.q,e.g);if(audio.transcript){this.stopAudio();__hsDeps.AudioEngine.speak(audio.transcript,{repeats:1});}},
        entry(id){const s=this.session;return s&&(id!=null?s.entries.find(e=>e.q.id===String(id)):this.current());},
        profile(e){return __hsDeps.QuestionEngine.profile(this.session.test,e.g);},
        viewEntries(e=this.current()){
          if(!e)return [];
          const s=this.session,p=this.profile(e),individualAudio=s.entries.some(x=>x.g.id===e.g.id&&__hsDeps.QuestionEngine.audioInfo(x.q,x.g).scope==='question');
          return p.grouped&&!individualAudio?s.entries.filter(x=>x.g.id===e.g.id):[e];
        },
        setAnswer(value,id,fromUser=true){
          if(!this.active()||this.isInReviewMode())return;const s=this.session,e=this.entry(id);if(!e||s.checked[e.q.id])return;
          const q=e.q,v=String(value??'');
          if(!['FILL','MULTIPLE','ORDERING','MATCHING'].includes(q.type)&&v&&!__hsDeps.QuestionEngine.optionEntries(q).some(o=>o.key===v))return;
          const changed=s.answers[q.id]!==v;
          s.answers[q.id]=v;s.index=e.index;
          this.persistSession(true);
          this.syncControls();
          if(fromUser&&changed&&this.prefs().autoNext&&['MCQ','ERROR','TFNG','YNNG','DROPDOWN'].includes(q.type)&&__hsDeps.QuestionEngine.complete(q,v)){
            setTimeout(()=>{if(this.session===s&&!s.finished&&s.index===e.index&&s.index<s.entries.length-1)this.go(s.index+1);},220);
          }
        },
        multi(id,key,selected){
          const e=this.entry(id);if(!this.active()||this.isInReviewMode()||!e||e.q.type!=='MULTIPLE'||this.session.checked[id])return;
          const q=e.q,arr=__hsDeps.QuestionEngine.list(this.session.answers[id]);
          if(!__hsDeps.QuestionEngine.optionEntries(q).some(o=>o.key===key))return;
          if(selected&&!arr.includes(key)){
            if(arr.length>=__hsDeps.QuestionEngine.selectCount(q)){(0,__hsDeps.showToast)('Đã chọn đủ','Bỏ chọn một phương án trước khi chọn phương án khác.','warning');this.syncControls();return;}
            arr.push(key);
          }else if(!selected&&arr.includes(key))arr.splice(arr.indexOf(key),1);
          this.setAnswer(arr.join('|'),id);
        },
        match(id,left,right){
          if(!this.active()||this.isInReviewMode())return;const s=this.session,e=this.entry(id);
          if(!e||e.q.type!=='MATCHING'||s.checked[id])return;
          const spec=__hsDeps.QuestionEngine.matchingSpec(e.q),obj=__hsDeps.QuestionEngine.matchValue(e.q,s.answers[id]);
          if(!spec.left.some(l=>l.id===left)||right&&!spec.right.some(r=>r.id===right))return;
          if(right&&!spec.reuse){
            const duplicate=Object.keys(obj).some(k=>k!==left&&obj[k]===right)||spec.shared&&s.entries.some(x=>x.g.id===e.g.id&&x.q.id!==id&&x.q.type==='MATCHING'&&__hsDeps.QuestionEngine.matchingSpec(x.q).shared&&Object.values(__hsDeps.QuestionEngine.matchValue(x.q,s.answers[x.q.id])).includes(right));
            if(duplicate){(0,__hsDeps.showToast)('Phương án đã dùng','Hãy bỏ lựa chọn trước đó hoặc sử dụng phương án khác.','warning');this.syncControls();return;}
          }
          if(right)obj[left]=right;else delete obj[left];
          this.setAnswer(Object.keys(obj).length?JSON.stringify(obj):'',id);
        },
        order(id,item,action){
          if(!this.active()||this.isInReviewMode())return;const e=this.entry(id),s=this.session;if(!e||e.q.type!=='ORDERING'||s.checked[id])return;
          const pool=__hsDeps.QuestionEngine.orderingSpec(e.q),arr=__hsDeps.QuestionEngine.list(s.answers[id]).filter(x=>pool.some(i=>i.id===x)),pos=arr.indexOf(item);
          if(action==='reset')arr.length=0;
          else if(action==='add'&&pos<0&&pool.some(x=>x.id===item))arr.push(item);
          else if(action==='remove'&&pos>=0)arr.splice(pos,1);
          else if(action==='up'&&pos>0)[arr[pos-1],arr[pos]]=[arr[pos],arr[pos-1]];
          else if(action==='down'&&pos>=0&&pos<arr.length-1)[arr[pos+1],arr[pos]]=[arr[pos],arr[pos+1]];
          this.setAnswer(arr.join('|'),id);this.refreshCard(id);
        },
        status(e){
          const s=this.session,v=s.answers[e.q.id];
          if(s.reviewMode&&s.score){
            const r=this.reviewResultOf(e.q.id);
            return r?r.state:'blank';
          }
          if(s.mode==='practice'&&s.checked[e.q.id])return s.checked[e.q.id].state;
          return __hsDeps.QuestionEngine.complete(e.q,v)?'answered':__hsDeps.QuestionEngine.answered(v)?'incomplete':'blank';
        },
        refreshCard(id){
          const e=this.entry(id);if(!e)return;
          const el=document.getElementById('qe4-card-'+e.index);if(el)el.innerHTML=this.cardContent(e);
          this.syncControls();
        },
        syncControls(){
          const s=this.session;if(!s)return;
          document.querySelectorAll('[data-qe-choice-id]').forEach(el=>{
            const e=this.entry(el.getAttribute('data-qe-choice-id'));if(!e)return;
            const v=s.answers[e.q.id]||'',key=el.getAttribute('data-qe-key'),sel=e.q.type==='MULTIPLE'?__hsDeps.QuestionEngine.list(v).includes(key):v===key;
            el.classList.toggle('selected',sel);
            if(el.tagName==='BUTTON')el.setAttribute('aria-pressed',String(sel));
            const input=el.querySelector&&el.querySelector('input');if(input)input.checked=sel;
          });
          document.querySelectorAll('[data-qe-fill-id]').forEach(el=>{
            const e=this.entry(el.getAttribute('data-qe-fill-id'));if(!e)return;
            const value=s.answers[e.q.id]||'';if(el.value!==value)el.value=value;
            el.disabled=!!s.checked[e.q.id]||!!s.reviewMode;
          });
          document.querySelectorAll('[data-qe-select-id]').forEach(el=>{const id=el.getAttribute('data-qe-select-id');el.value=s.answers[id]||'';el.disabled=!!s.checked[id]||!!s.reviewMode;});
          document.querySelectorAll('[data-qe-match-id]').forEach(el=>{
            const id=el.getAttribute('data-qe-match-id'),e=this.entry(id),left=el.getAttribute('data-qe-left');if(!e)return;
            const spec=__hsDeps.QuestionEngine.matchingSpec(e.q),obj=__hsDeps.QuestionEngine.matchValue(e.q,s.answers[id]),v=obj[left]||'';
            el.value=v;el.disabled=!!s.checked[id]||!!s.reviewMode;
            if(el.options)Array.from(el.options).forEach(o=>{const k=o.value;if(!k)return;
              const other=Object.keys(obj).some(l=>l!==left&&obj[l]===k)||spec.shared&&s.entries.some(x=>x.g.id===e.g.id&&x.q.id!==id&&x.q.type==='MATCHING'&&__hsDeps.QuestionEngine.matchingSpec(x.q).shared&&Object.values(__hsDeps.QuestionEngine.matchValue(x.q,s.answers[x.q.id])).includes(k));
              o.disabled=!spec.reuse&&other&&k!==v;
            });
          });
          document.querySelectorAll('[data-qe-slot-display]').forEach(el=>{
            const id=el.getAttribute('data-qe-slot-display'),e=this.entry(id);if(!e)return;const v=s.answers[id]||'';
            if(s.reviewMode){
              const rr=this.reviewResultOf(id);
              const badge=rr?.state==='correct'?' ✓':(rr?.state==='wrong'?' ✕':'');
              el.textContent=__hsDeps.QuestionEngine.answered(v)?(e.number+'. '+__hsDeps.QuestionEngine.answerText(e.q,v)+badge):(e.number+'. _____');
              el.classList.add('selected');
            }else{
              el.textContent=__hsDeps.QuestionEngine.answered(v)?(e.number+'. '+__hsDeps.QuestionEngine.answerText(e.q,v)):(e.number+'. _____');
              el.classList.toggle('selected',__hsDeps.QuestionEngine.answered(v));
            }
            el.classList.toggle('current',e.index===s.index);
          });
          document.querySelectorAll('[data-qe-multi-count]').forEach(el=>{const e=this.entry(el.getAttribute('data-qe-multi-count'));if(e)el.textContent=__hsDeps.QuestionEngine.list(s.answers[e.q.id]).length+'/'+__hsDeps.QuestionEngine.selectCount(e.q)+' đã chọn';});
          document.querySelectorAll('[data-qe-check-id]').forEach(el=>{const e=this.entry(el.getAttribute('data-qe-check-id'));if(e)el.disabled=!!s.reviewMode||!!s.checked[e.q.id]||!__hsDeps.QuestionEngine.complete(e.q,s.answers[e.q.id]);});
          document.querySelectorAll('[data-qe-flag-id]').forEach(el=>{const id=el.getAttribute('data-qe-flag-id'),on=s.marked.has(id);el.classList.toggle('active',on);el.setAttribute('aria-pressed',String(on));el.textContent=on?'Đã đánh dấu':'Đánh dấu';});
          document.querySelectorAll('[data-qe-jump]').forEach(el=>{
            const i=Number(el.getAttribute('data-qe-jump')),item=s.entries[i];if(!item)return;
            el.className='qe-number '+this.status(item)+(s.reviewMode?' is-rev':'')+(i===s.index?' current':'')+(s.marked.has(item.q.id)?' flagged':'');
            el.setAttribute('aria-label','Câu '+item.number+(s.marked.has(item.q.id)?', đã đánh dấu':''));
            if(i===s.index)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');
          });
          document.querySelectorAll('[data-qe-card-index]').forEach(el=>el.classList.toggle('qe4-active-card',Number(el.getAttribute('data-qe-card-index'))===s.index));
          document.querySelectorAll('[data-qe-map-choice]').forEach(el=>{
            const key=el.getAttribute('data-qe-map-key'),e=this.current();
            const v=e&&e.q.type==='MATCHING'?Object.values(__hsDeps.QuestionEngine.matchValue(e.q,s.answers[e.q.id])):[];
            el.classList.toggle('chosen',v.includes(key));
          });
          const curItem=s.entries[s.index];
          const n=s.entries.filter(e=>__hsDeps.QuestionEngine.complete(e.q,s.answers[e.q.id])).length,done=document.getElementById('qe-answered'),progress=document.getElementById('qe-progress'),cur=document.getElementById('qe4-current'),kicker=document.getElementById('ex-ws-cur-kicker');
          if(done)done.textContent=s.reviewMode?('Đúng '+s.score.correct+' · Sai '+s.score.wrong+' · Trống '+s.score.blank):(n+'/'+s.entries.length+' câu đã làm');
          if(progress)progress.style.width=(s.reviewMode?s.score.pct:Math.round(n/s.entries.length*100))+'%';
          if(cur)cur.textContent=(s.index+1)+'/'+s.entries.length+' câu · Đang xem câu '+curItem.number;
          if(kicker)kicker.textContent=(curItem.partLabel||curItem.g.section)+' · Câu '+curItem.number;
          const back=document.querySelector('[data-qe-action="question-prev"]'),next=document.querySelector('[data-qe-action="question-next"]'),navBtn=document.querySelector('.exam-review-open-label');
          if(back)back.disabled=s.index===0;
          if(next)next.textContent=s.index===s.entries.length-1?(s.reviewMode?'Tổng quan kết quả':'Nộp bài'):'Câu tiếp theo →';
          if(navBtn)navBtn.textContent=s.reviewMode?('Danh sách câu ('+s.score.correct+'/'+s.entries.length+' đúng)'):('Danh sách câu ('+n+'/'+s.entries.length+')');
        },
        saveScrollMemo(){
          const cur=this.current();if(!cur)return;
          const lp=document.querySelector('.ex-split-left');
          if(lp)this._scrollMemo.set(cur.g.id,lp.scrollTop);
        },
        restoreScrollMemo(groupId){
          const lp=document.querySelector('.ex-split-left');
          if(lp&&this._scrollMemo.has(groupId))lp.scrollTop=this._scrollMemo.get(groupId);
        },
        go(i,scroll=true){
          if(!this.active())return;const s=this.session;if(!Number.isInteger(i)||i<0||i>=s.entries.length)return;
          if(!s.reviewMode)this.recordTimeSpent();
          this.saveScrollMemo();
          const same=this.viewEntries().some(e=>e.index===i);
          if(!same){this.stopAudio();this.docFilter='all';}
          s.index=i;s.mapTarget=null;
          if(!s.reviewMode)this.persistSession(true);
          if(!same){
            __hsDeps.UIEngine.render();
            this.restoreScrollMemo(this.current().g.id);
          }
          this.syncControls();
          const card=document.getElementById('qe4-card-'+i);
          if(scroll&&card&&card.scrollIntoView)card.scrollIntoView({block:'nearest',behavior:'auto'});
          const activeSlot=document.querySelector('.qe4-gap-button.current');
          if(activeSlot&&activeSlot.scrollIntoView)activeSlot.scrollIntoView({block:'nearest',behavior:'auto'});
        },
        groupGo(direction){
          const view=this.viewEntries();if(!view.length)return;
          const i=direction<0?view[0].index-1:view[view.length-1].index+1;
          if(i>=this.session.entries.length){
            if(this.session.reviewMode)__hsDeps.Router.navigate('exercise-result');
            else this.submit();
          }else if(i>=0)this.go(i);
        },
        check(id){
          if(!this.active()||this.isInReviewMode())return;const s=this.session,e=this.entry(id);if(!e||s.mode!=='practice'||s.checked[e.q.id]||!__hsDeps.QuestionEngine.complete(e.q,s.answers[e.q.id]))return;
          s.checked[e.q.id]=__hsDeps.QuestionEngine.check(e.q,s.answers[e.q.id]);s.index=e.index;
          this.persistSession(true);this.refreshCard(e.q.id);
        },
        flag(id){
          if(!this.active()||this.isInReviewMode())return;const s=this.session,e=this.entry(id);if(!e)return;
          s.index=e.index;if(s.marked.has(e.q.id))s.marked.delete(e.q.id);else s.marked.add(e.q.id);
          this.persistSession(true);this.syncControls();
        },
        submit(){
          if(!this.active()||this.isInReviewMode())return;const s=this.session,n=s.entries.filter(e=>!__hsDeps.QuestionEngine.complete(e.q,s.answers[e.q.id])).length;
          (0,__hsDeps.showConfirm)('Nộp bài?',n?'Còn '+n+' câu chưa trả lời đủ. Bạn vẫn có thể nộp ngay.':'Bạn đã hoàn tất tất cả câu hỏi. Nộp bài để xem kết quả và giải thích chi tiết.',()=>this.finish('submitted'),'Nộp bài');
        },

        /* ==================== HIGHLIGHTING & QUICK LOOKUP ==================== */
        applyHighlights(escapedHtml,groupId){
          const list=(this.session?.highlights||{})[groupId];
          if(!Array.isArray(list)||!list.length)return escapedHtml;
          const parts=String(escapedHtml).split(/(<[^>]+>)/g);
          let inMark=0;
          const out=parts.map(chunk=>{
            if(!chunk)return chunk;
            if(chunk.charAt(0)==='<'){
              if(/^<mark\b/i.test(chunk))inMark++;
              else if(/^<\/mark>/i.test(chunk))inMark=Math.max(0,inMark-1);
              return chunk;
            }
            if(inMark>0)return chunk;
            let text=chunk;
            list.forEach((phrase,idx)=>{
              const escP=this.esc(phrase);
              if(!escP||escP.length<2)return;
              const subParts=text.split(/(<mark\b[^>]*>[\s\S]*?<\/mark>)/gi);
              let wrapped=false;
              text=subParts.map(sp=>{
                if(wrapped||/^<mark\b/i.test(sp))return sp;
                const pos=sp.indexOf(escP);
                if(pos<0)return sp;
                wrapped=true;
                return sp.slice(0,pos)+'<mark class="ex-mark" data-ex-hl-idx="'+idx+'" data-ex-hl-group="'+this.esc(groupId)+'" title="Bấm để bỏ highlight">'+escP+'</mark>'+sp.slice(pos+escP.length);
              }).join('');
            });
            return text;
          });
          return out.join('');
        },
        addHighlight(groupId,text){
          const s=this.session;if(!s)return;
          const clean=String(text||'').trim().replace(/\s+/g,' ').slice(0,220);
          if(clean.length<2)return;
          if(!s.highlights)s.highlights={};
          if(!Array.isArray(s.highlights[groupId]))s.highlights[groupId]=[];
          if(!s.highlights[groupId].includes(clean)){
            s.highlights[groupId].push(clean);
            this.persistSession(true);
            this.saveScrollMemo();
            __hsDeps.UIEngine.render();
            this.restoreScrollMemo(this.current().g.id);
          }
          this.hideSelectionBar();
        },
        removeHighlight(groupId,idx){
          const s=this.session;if(!s||!s.highlights||!Array.isArray(s.highlights[groupId]))return;
          s.highlights[groupId].splice(idx,1);
          this.persistSession(true);
          this.saveScrollMemo();
          __hsDeps.UIEngine.render();
          this.restoreScrollMemo(this.current().g.id);
        },
        clearGroupHighlights(groupId){
          const s=this.session;if(!s||!s.highlights)return;
          delete s.highlights[groupId];
          this.persistSession(true);
          this.saveScrollMemo();
          __hsDeps.UIEngine.render();
          this.restoreScrollMemo(this.current().g.id);
        },
        hideSelectionBar(){
          document.getElementById('ex-sel-bar')?.remove();
          this._selectionCtx=null;
        },
        showSelectionBar(text,rect,groupId){
          this.hideSelectionBar();
          const s=this.session;if(!s)return;
          const bar=document.createElement('div');
          bar.id='ex-sel-bar';bar.className='ex-sel-bar';
          bar.style.left=Math.max(90,Math.min(window.innerWidth-90,rect.left+rect.width/2))+'px';
          bar.style.top=Math.max(76,rect.top)+'px';
          const isPractice=s.mode==='practice';
          bar.innerHTML='<button type="button" data-ex-sel-act="highlight">Highlight</button>'+
            (isPractice?'<button type="button" data-ex-sel-act="lookup">Tra từ</button><button type="button" data-ex-sel-act="save">Lưu từ</button>':'');
          this._selectionCtx={text,groupId};
          document.body.appendChild(bar);
        },
        lookupWord(term){
          if(!this.session||this.session.mode!=='practice')return;
          this.closeLookup();
          const clean=String(term||'').trim();if(!clean)return;
          let meaning='';
          const needle=clean.toLowerCase();
          for(const v of Object.values(__hsDeps.AppState.vocabulary||{})){
            const g=(0,__hsDeps.splitVocabGloss)(v.phrase||'');
            if(g.en.toLowerCase()===needle&&g.vi){meaning=g.vi;break;}
          }
          if(!meaning&&typeof __hsDeps.VocabularyEngine!=='undefined'){
            for(const v of __hsDeps.VocabularyEngine.getAllSheetVocab()){
              const g=(0,__hsDeps.splitVocabGloss)(v.phrase||'');
              if(g.en.toLowerCase()===needle&&g.vi){meaning=g.vi;break;}
            }
          }
          const card=document.createElement('aside');
          card.id='ex-lookup-card';card.className='ex-lookup-card';
          const url='https://translate.google.com/?sl=en&tl=vi&text='+encodeURIComponent(clean)+'&op=translate';
          card.innerHTML='<div class="ex-lookup-head"><strong>'+this.esc(clean)+'</strong><button type="button" class="icon-btn" data-ex-lookup-close aria-label="Đóng">×</button></div>'+
            '<p>'+this.esc(meaning||'Chưa có nghĩa sẵn trong kho từ vựng HENGLISH.')+'</p>'+
            '<div class="ex-lookup-actions"><button type="button" class="btn btn-outline btn-sm" data-ex-speak="'+this.esc(clean)+'">Nghe</button><button type="button" class="btn btn-primary btn-sm" data-ex-save-word="'+this.esc(clean)+'" data-ex-save-meaning="'+this.esc(meaning)+'">Lưu từ vựng</button><a class="btn btn-outline btn-sm" href="'+this.esc(url)+'" target="_blank" rel="noopener noreferrer">Google Translate ↗</a></div>';
          document.body.appendChild(card);
        },
        closeLookup(){document.getElementById('ex-lookup-card')?.remove();},

        /* ==================== PASSAGE, SLOTS & LAYOUTS ==================== */
        slotEntry(g,id){
          const entries=this.session.entries.filter(e=>e.g.id===g.id),found=entries.find(e=>String((e.q.data||{}).slotId||'').replace(/^\[|\]$/g,'')===String(id));
          if(found)return found;
          const def=((g.data||{}).slots||[]);const slot=Array.isArray(def)?def.find(x=>x&&String(x.id).replace(/^\[|\]$/g,'')===String(id)):null;
          return slot?entries.find(e=>Number(e.q.questionNumber||e.q.order)===Number(slot.order)||Number(e.q.order)===Number(slot.order)||Number(e.number)===Number(slot.order)):null;
        },
        slotIds(g){
          const d=g.data||{},str=[g.passage,d.text,...(Array.isArray(d.steps)?d.steps:[]),...(Array.isArray(d.rows)?d.rows.flat():[]),...(Array.isArray(d.documents)?d.documents.map(x=>x?.text||x?.content||''):[])].join(' '),ids=new Set();
          for(const m of str.matchAll(/\[([A-Za-z0-9_-]+)\]/g))if(this.slotEntry(g,m[1]))ids.add(m[1]);
          if(Array.isArray(d.fields))d.fields.forEach(x=>{if(x&&this.slotEntry(g,x.slotId))ids.add(String(x.slotId));});
          return ids;
        },
        embedded(e){if(!['FILL','DROPDOWN'].includes(e.q.type)||!this.profile(e).grouped)return false;return [...this.slotIds(e.g)].some(id=>this.slotEntry(e.g,id)?.q.id===e.q.id);},
        slot(g,id,review=false){
          const e=this.slotEntry(g,id);if(!e)return '<span class="qe4-gap-empty">['+this.esc(id)+']</span>';
          const q=e.q,v=this.session.answers[q.id]||'',locked=!!this.session.checked[q.id]||!!this.session.reviewMode,isCur=e.index===this.session.index;
          if(review)return '<span class="qe4-gap-review">'+e.number+'. '+this.esc(__hsDeps.QuestionEngine.answered(v)?__hsDeps.QuestionEngine.answerText(q,v):'_____')+'</span>';
          if(this.session.reviewMode){
            const rr=this.reviewResultOf(q.id);
            const revCls=rr?(' is-rev-'+rr.state):'';
            const badge=rr?.state==='correct'?' ✓':(rr?.state==='wrong'?' ✕':'');
            const label=__hsDeps.QuestionEngine.answered(v)?(e.number+'. '+__hsDeps.QuestionEngine.answerText(q,v)+badge):(e.number+'. _____');
            return '<button type="button" class="qe4-gap-button selected'+revCls+(isCur?' current':'')+'" data-qe-slot-display="'+this.esc(q.id)+'" data-qe-slot-jump="'+e.index+'">'+this.esc(label)+'</button>';
          }
          if(q.type==='FILL')return '<span class="qe4-inline-slot"><span class="qe4-slot-num">'+e.number+'</span><input data-qe-fill-id="'+this.esc(q.id)+'" data-qe-embedded="'+this.esc(q.id)+'" aria-label="Câu '+e.number+'" placeholder="..." value="'+this.esc(v)+'" autocomplete="off" spellcheck="false" '+(locked?'disabled':'')+'></span>';
          if(q.type==='DROPDOWN')return '<span class="qe4-inline-slot"><span class="qe4-slot-num">'+e.number+'</span>'+this.dropdown(e,v,locked,true)+'</span>';
          return '<button type="button" class="qe4-gap-button '+(v?'selected':'')+(isCur?' current':'')+'" data-qe-slot-display="'+this.esc(q.id)+'" data-qe-slot-jump="'+e.index+'">'+this.esc(v?(e.number+'. '+__hsDeps.QuestionEngine.answerText(q,v)):(e.number+'. _____'))+'</button>';
        },
        slotsText(text,g,review=false){
          const tokens=String(text||'').split(/(\[[A-Za-z0-9_-]+\])/g);
          const html=tokens.map(t=>/^\[[A-Za-z0-9_-]+\]$/.test(t)&&this.slotEntry(g,t.slice(1,-1))?this.slot(g,t.slice(1,-1),review):this.esc(t)).join('');
          return review?html:this.applyHighlights(html,g.id);
        },
        layout(g,review=false){
          const d=g.data||{},parts=[],esc=v=>this.esc(v);
          if(typeof d.text==='string'&&d.text)parts.push('<div class="qe4-completion-text qe-passage">'+this.slotsText(d.text,g,review)+'</div>');
          if(Array.isArray(d.documents)){
            const docs=d.documents.filter(x=>x&&typeof x==='object');
            const filterIdx=(!review&&this.docFilter!=='all')?Number(this.docFilter):-1;
            const switcher=(!review&&docs.length>1)?'<div class="ex-doc-bar" role="tablist" aria-label="Chuyển đổi văn bản">'+
              '<button type="button" class="ex-doc-tab '+(this.docFilter==='all'?'is-active':'')+'" data-ex-doc="all">Tất cả ('+docs.length+')</button>'+
              docs.map((_,i)=>'<button type="button" class="ex-doc-tab '+(filterIdx===i?'is-active':'')+'" data-ex-doc="'+i+'">Document '+(i+1)+'</button>').join('')+
              (((this.session?.highlights||{})[g.id]||[]).length?'<button type="button" class="ex-hl-clear" data-ex-hl-clear="'+esc(g.id)+'">Xóa highlight</button>':'')+
            '</div>':'';
            const visible=filterIdx>=0&&docs[filterIdx]?[{doc:docs[filterIdx],i:filterIdx}]:docs.map((doc,i)=>({doc,i}));
            parts.push(switcher+'<div class="qe4-documents">'+visible.map(({doc,i})=>{
              const docText=doc.text||doc.content||'';
              const docImg=doc.image?this.image(doc.image,doc.title||('Document '+(i+1))):'';
              const docType=doc.type?'<span class="ex-doc-type-tag">'+esc(doc.type)+'</span>':'';
              return '<article class="qe4-document"><header><span>'+esc(doc.title||('Document '+(i+1)))+'</span>'+docType+'</header>'+(docText?'<div class="qe-passage">'+this.slotsText(docText,g,review)+'</div>':'')+docImg+'</article>';
            }).join('')+'</div>');
          }
          if(Array.isArray(d.fields))parts.push('<div class="qe4-form">'+d.fields.filter(x=>x&&typeof x==='object').map(x=>'<div class="qe4-form-row"><strong>'+esc(x.label||'')+'</strong><div>'+this.slot(g,x.slotId,review)+'</div></div>').join('')+'</div>');
          if(Array.isArray(d.headers)&&Array.isArray(d.rows))parts.push('<div class="qe-table-scroll qe4-table"><table><thead><tr>'+d.headers.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+d.rows.filter(Array.isArray).map(r=>'<tr>'+r.map(x=>'<td>'+this.slotsText(x,g,review)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>');
          if(Array.isArray(d.steps))parts.push('<ol class="qe4-flow">'+d.steps.map(x=>'<li>'+this.slotsText(x,g,review)+'</li>').join('')+'</ol>');
          return parts.join('');
        },
        map(g,review=false){
          const labels=__hsDeps.QuestionEngine.mapLabels(g),src=__hsDeps.QuestionEngine.media(g.image,'image'),gd=g.data||{};
          if(!labels.length&&!src)return '';
          return '<div class="qe4-map-wrap"><div class="qe4-map-head"><strong>Plan / Map</strong><span>'+(!src?'Sơ đồ tọa độ mẫu · chưa có ảnh nền':'Chọn vị trí trên sơ đồ hoặc trong danh sách')+'</span></div><div class="qe4-map '+(!src?'schematic':'')+'">'+
            (src?'<img src="'+this.esc(src)+'" alt="Sơ đồ vị trí" class="qe4-map-image" referrerpolicy="no-referrer">':'<span class="qe4-map-north">N ↑</span><span class="qe4-map-base">Sơ đồ vị trí</span>')+
            labels.map(l=>'<button type="button" class="qe4-map-marker" style="left:'+l.x+'%;top:'+l.y+'%" '+(review?'disabled':'data-qe-map-choice="'+this.esc(g.id)+'" data-qe-map-key="'+this.esc(l.id)+'"')+' aria-label="Vị trí '+this.esc(l.id)+'">'+this.esc(l.id)+'</button>').join('')+'</div>'+
            (Array.isArray(gd.matchingChoices)?'<div class="qe4-map-key">'+__hsDeps.QuestionEngine.items(gd.matchingChoices).map(r=>'<span><b>'+this.esc(r.id)+'</b> '+this.esc(r.text)+'</span>').join('')+'</div>':'')+
            (!review?'<p class="qe-subtle">Chọn dòng ghép tương ứng, sau đó bấm vị trí trên sơ đồ.</p>':'')+'</div>';
        },
        mapChoose(groupId,key){
          if(!this.active()||this.isInReviewMode())return;const s=this.session,e=s.mapTarget&&s.mapTarget.id===this.current().q.id?this.entry(s.mapTarget.id):this.current();
          if(!e||e.g.id!==groupId||e.q.type!=='MATCHING'||s.checked[e.q.id])return;
          const spec=__hsDeps.QuestionEngine.matchingSpec(e.q),left=s.mapTarget&&s.mapTarget.id===e.q.id?s.mapTarget.left:spec.left[0]?.id;
          if(left)this.match(e.q.id,left,key);
        },
        audioPanel(e,review=false){
          const a=__hsDeps.QuestionEngine.audioInfo(e.q,e.g);
          if(!a.url&&!a.transcript)return '';
          if(review)return a.transcript&&a.scope==='group'?'<details class="qe-transcript"><summary>Transcript</summary><div class="qe-passage">'+this.esc(a.transcript)+'</div></details>':'';
          const s=this.session,allowTools=!s||s.mode!=='exam'||s.reviewMode;
          const rate=this.prefs().audioRate||1;
          const markers=Object.entries((s&&s.audioMarkers)||{})
            .filter(([qId])=>s.entries.some(x=>x.q.id===qId&&x.g.id===e.g.id))
            .map(([qId,sec])=>{const ent=s.entries.find(x=>x.q.id===qId);return ent?{num:ent.number,sec:Number(sec)||0}:null;})
            .filter(Boolean).sort((x,y)=>x.sec-y.sec);
          const fmtT=sec=>String(Math.floor(sec/60)).padStart(2,'0')+':'+String(Math.floor(sec%60)).padStart(2,'0');
          const toolsHtml=(a.url&&allowTools)?'<div class="ex-audio-tools">'+
            '<button type="button" class="ex-audio-btn" data-ex-audio-seek="-5" title="Tua lùi 5 giây">−5s</button>'+
            '<button type="button" class="ex-audio-btn" data-ex-audio-seek="5" title="Tua tới 5 giây">+5s</button>'+
            '<span class="ex-audio-sep" aria-hidden="true"></span>'+
            [0.8,1,1.25].map(r=>'<button type="button" class="ex-audio-btn '+(rate===r?'is-active':'')+'" data-ex-audio-rate="'+r+'">'+r+'×</button>').join('')+
            '<span class="ex-audio-sep" aria-hidden="true"></span>'+
            '<button type="button" class="ex-audio-btn" data-ex-audio-mark="'+this.esc(e.q.id)+'" title="Đánh dấu mốc thời gian cho câu hiện tại">Lưu mốc câu '+e.number+'</button>'+
            (markers.length?'<div class="ex-audio-markers">'+markers.map(mk=>'<button type="button" class="ex-marker-chip" data-ex-audio-jump="'+mk.sec.toFixed(1)+'">Câu '+mk.num+' · '+fmtT(mk.sec)+'</button>').join('')+'</div>':'')+
          '</div>':'';
          return '<section class="qe4-audio-bar card"><div class="qe4-audio-label"><span class="qe4-audio-icon">'+this.icon('headphones',24)+'</span><div><strong>'+this.esc(e.g.section||'Listening')+'</strong><small>'+(a.scope==='question'?'Audio câu hiện tại':'Audio chung của cả phần')+'</small></div></div><div class="qe4-audio-controls">'+
            (a.url?'<audio id="qe-audio" controls preload="metadata" src="'+this.esc(a.url)+'"></audio><small id="qe-audio-error" hidden>Chưa thể phát bản thu. Hãy thử lại hoặc dùng giọng đọc thay thế (nếu có).</small>':'')+
            (a.transcript?'<button class="btn btn-outline btn-sm" data-qe-action="listen">'+this.icon('volume-2',17)+' '+(a.url?'Giọng đọc thay thế':'Nghe bài')+'</button>':'')+
            '<button class="btn btn-outline btn-sm" data-qe-action="stop">'+this.icon('square',15)+' Dừng</button>'+
            toolsHtml+'</div>'+
            (a.transcript&&!a.url?'<small class="qe4-audio-note">Giọng đọc mô phỏng</small>':'')+'</section>';
        },
        context(e,review=false){
          const s=this.session,g=e.g,ref=__hsDeps.QuestionEngine.contextGroup(s.test,g)||g,gd=g.data||{},rd=ref.data||{},map=['map','diagram','plan'].includes(gd.layout);
          let body='';
          const hasDocs=Array.isArray(gd.documents)&&gd.documents.length>1;
          const hlCount=((s.highlights||{})[g.id]||[]).length;
          if(!review&&!hasDocs&&hlCount&&s.mode==='practice')body+='<div class="ex-doc-bar"><button type="button" class="ex-hl-clear" data-ex-hl-clear="'+this.esc(g.id)+'">Xóa highlight ('+hlCount+')</button></div>';
          if(ref.passage)body+='<div class="qe-passage qe4-reading-text ex-passage-sheet" data-ex-passage-group="'+this.esc(ref.id)+'">'+this.slotsText(ref.passage,ref,review)+'</div>';
          if(g!==ref&&g.passage)body+='<div class="qe-passage ex-passage-sheet" data-ex-passage-group="'+this.esc(g.id)+'">'+this.slotsText(g.passage,g,review)+'</div>';
          if(ref!==g)body+=this.layout(ref,review);
          body+='<div data-ex-passage-group="'+this.esc(g.id)+'">'+this.layout(g,review)+'</div>';
          if(map)body+=this.map(g,review);
          else if(g.image)body+=this.image(g.image,'Hình minh họa nhóm câu hỏi');
          if(review)body+=this.audioPanel(e,true);
          if(!body)return '';
          const hint=!review&&(s.mode==='practice'||s.reviewMode)?'<p class="ex-passage-hint">Bôi đen đoạn văn để Highlight, tra từ nhanh hoặc lưu từ vựng.</p>':'';
          return '<div class="qe-context-head"><strong>'+this.esc(ref.section||g.section||'Tài liệu')+'</strong>'+(rd.title?'<h3>'+this.esc(rd.title)+'</h3>':'')+'</div>'+hint+body;
        },

        /* ==================== QUESTION RENDERERS ==================== */
        dropdown(e,v,locked,embedded=false){
          return '<select class="qe4-select" data-qe-select-id="'+this.esc(e.q.id)+'" '+(embedded?'data-qe-embedded="'+this.esc(e.q.id)+'"':'')+' aria-label="Chọn đáp án câu '+e.number+'" '+(locked?'disabled':'')+'><option value="">Chọn đáp án</option>'+
            __hsDeps.QuestionEngine.optionEntries(e.q).map(o=>'<option value="'+this.esc(o.key)+'" '+(v===o.key?'selected':'')+'>'+this.esc(o.text)+'</option>').join('')+'</select>';
        },
        underline(q,v,locked){
          const ranges=__hsDeps.QuestionEngine.underlineRanges(q);let str='',pos=0;
          for(const r of ranges){str+=this.esc(q.text.slice(pos,r.start))+'<button type="button" class="qe-underline '+(v===r.key?'selected':'')+'" data-qe-choice-id="'+this.esc(q.id)+'" data-qe-key="'+this.esc(r.key)+'" aria-pressed="'+(v===r.key)+'" '+(locked?'disabled':'')+'><u>'+this.esc(r.text)+'</u><small>'+__hsDeps.QuestionEngine.labelFor(r.key)+'</small></button>';pos=r.end;}
          return str+this.esc(q.text.slice(pos));
        },
        options(e,v,r){
          const q=e.q,multi=q.type==='MULTIPLE',tf=q.type==='TFNG'||q.type==='YNNG',locked=!!r,opts=__hsDeps.QuestionEngine.optionEntries(q),chosen=multi?__hsDeps.QuestionEngine.list(v):[v],answers=r?__hsDeps.QuestionEngine.alternatives(q):[];
          return (multi?'<div class="qe4-choice-limit"><span>Chọn '+__hsDeps.QuestionEngine.selectCount(q)+' đáp án</span><span data-qe-multi-count="'+this.esc(q.id)+'">'+chosen.length+'/'+__hsDeps.QuestionEngine.selectCount(q)+' đã chọn</span></div>':'')+
            '<div class="qe-options '+(tf?'qe4-boolean':multi?'qe4-multi':'')+(q.data&&q.data.optionLabelsOnly?' qe4-labels-only':'')+'" role="'+(multi?'group':'radiogroup')+'" aria-label="Câu '+e.number+'">'+opts.map(o=>{
              const sel=chosen.includes(o.key),right=r&&(tf?__hsDeps.QuestionEngine.norm(q.answer)===__hsDeps.QuestionEngine.norm(o.key):answers.includes(o.key)),cls=right?' correct':r&&sel?' wrong':'';
              return '<label class="qe-option '+(sel?'selected':'')+cls+'" data-qe-choice-id="'+this.esc(q.id)+'" data-qe-key="'+this.esc(o.key)+'"><input type="'+(multi?'checkbox':'radio')+'" name="qe4-choice-'+e.index+'" data-qe-radio-id="'+this.esc(q.id)+'" value="'+this.esc(o.key)+'" '+(sel?'checked':'')+' '+(locked?'disabled':'')+'>'+
                (tf?'': '<span class="qe-letter">'+this.esc(multi?'✓':__hsDeps.QuestionEngine.labelFor(o.key))+'</span>')+'<span>'+this.esc(o.text)+'</span></label>';
            }).join('')+'</div>';
        },
        matchBank(items){return '<div class="qe4-match-bank"><strong>Phương án ghép</strong>'+items.map(o=>'<div><b>'+this.esc(o.id)+'</b><span>'+this.esc(o.text)+'</span></div>').join('')+'</div>';},
        matching(e,v,r){
          const q=e.q,spec=__hsDeps.QuestionEngine.matchingSpec(q),obj=__hsDeps.QuestionEngine.matchValue(q,v),correct=r?__hsDeps.QuestionEngine.object(q.answer):{};
          const id=this.esc(q.id);
          const shared=spec.shared&&this.viewEntries().filter(x=>x.q.type==='MATCHING'&&__hsDeps.QuestionEngine.matchingSpec(x.q).shared).length>1;
          return '<div class="qe4-matching '+(spec.layout==='headings'?'headings':'')+'">'+(shared?'':this.matchBank(spec.right))+'<div class="qe4-match-rows">'+spec.left.map(l=>{
            const value=obj[l.id]||'',cls=r?(value===String(correct[l.id])?' correct':' wrong'):'';
            const dup=k=>!spec.reuse&&(Object.keys(obj).some(id2=>id2!==l.id&&obj[id2]===k)||spec.shared&&this.session.entries.some(x=>x.g.id===e.g.id&&x.q.id!==q.id&&x.q.type==='MATCHING'&&__hsDeps.QuestionEngine.matchingSpec(x.q).shared&&Object.values(__hsDeps.QuestionEngine.matchValue(x.q,this.session.answers[x.q.id])).includes(k)));
            return '<label class="qe4-match-row'+cls+'"><span>'+this.esc(l.text)+'</span><select class="qe4-select" data-qe-match-id="'+id+'" data-qe-left="'+this.esc(l.id)+'" aria-label="'+this.esc(l.text)+'" '+(r?'disabled':'')+'><option value="">Chọn…</option>'+spec.right.map(o=>'<option value="'+this.esc(o.id)+'" '+(value===o.id?'selected':'')+' '+(dup(o.id)&&value!==o.id?'disabled':'')+'>'+this.esc(o.id)+' · '+this.esc(o.text)+'</option>').join('')+'</select></label>';
          }).join('')+'</div><small class="qe-subtle">'+(spec.reuse?'Có thể dùng lại phương án.':'Mỗi phương án chỉ dùng một lần'+(spec.shared?' trong nhóm này.':'.'))+'</small></div>';
        },
        ordering(e,v,r){
          const q=e.q,items=__hsDeps.QuestionEngine.orderingSpec(q),chosen=__hsDeps.QuestionEngine.list(v).filter(id=>items.some(x=>x.id===id)),pool=items.filter(x=>!chosen.includes(x.id)),id=this.esc(q.id),disabled=r?'disabled':'';
          const btn=(key,action,label,disabled2=false)=>'<button type="button" class="qe4-order-btn" data-qe-order-id="'+id+'" data-qe-order-item="'+this.esc(key)+'" data-qe-order-action="'+action+'" title="'+label+'" aria-label="'+label+'" '+(r||disabled2?'disabled':'')+'>'+({'up':'↑','down':'↓','remove':'×'}[action]||label)+'</button>';
          return '<div class="qe4-ordering"><div class="qe4-order-bank"><strong>Ngân hàng mục chưa chọn</strong><div class="qe4-order-pool">'+(pool.length?pool.map(x=>'<button type="button" class="qe4-order-item" data-qe-order-id="'+id+'" data-qe-order-item="'+this.esc(x.id)+'" data-qe-order-action="add" '+disabled+'><b>'+this.esc(x.id)+'</b><span>'+this.esc(x.text)+'</span><span>＋</span></button>').join(''):'<span class="qe-subtle">Đã chọn đủ.</span>')+'</div></div><div class="qe4-order-board"><div class="qe4-order-head"><strong>Thứ tự của bạn</strong>'+btn('','reset','Xóa thứ tự')+'</div><ol>'+chosen.map((k,i)=>'<li><span class="qe4-order-num">'+(i+1)+'</span><span>'+this.esc(items.find(o=>o.id===k).text)+'</span><div>'+btn(k,'up','Lên trên',i===0)+btn(k,'down','Xuống dưới',i===chosen.length-1)+btn(k,'remove','Bỏ mục')+'</div></li>').join('')+'</ol>'+(!chosen.length?'<div class="qe4-order-empty">Chọn các mục theo thứ tự đúng.</div>':'')+'</div></div>';
        },
        feedback(q,r){
          const names={correct:'Chính xác!',wrong:'Chưa chính xác',partial:'Đúng một phần',blank:'Chưa trả lời'};
          return '<div class="qe-feedback '+r.state+'" role="status"><strong>'+names[r.state]+' · '+this.niceNumber(r.earned)+'/'+__hsDeps.QuestionEngine.points(q)+' điểm</strong>'+
            (r.reason?'<p>'+this.esc(r.reason)+'</p>':'')+'<p class="qe4-answer-review"><b>Đáp án:</b> '+this.esc(__hsDeps.QuestionEngine.correctText(q))+'</p>'+
            (q.explanation?'<p><b>Giải thích:</b> '+this.esc(q.explanation)+'</p>':'')+'</div>';
        },
        question(e){
          const s=this.session,q=e.q,v=s.answers[q.id]||'',r=s.checked[q.id],lock=!!r,d=q.data||{},embed=this.embedded(e);
          const qText=String(q.text||'').trim();
          let title=q.type==='ERROR'?this.underline(q,v,lock):(qText?this.esc(qText):'<span style="color:var(--muted);font-weight:600">Chọn phương án phù hợp cho chỗ trống '+e.number+'.</span>'),answer='';
          if(q.type==='FILL'){
            answer=embed?'<button type="button" class="btn btn-outline btn-sm" data-qe-focus-slot="'+this.esc(q.id)+'">Đi tới ô trống trong tài liệu</button>':'<div class="qe-fill"><label>Câu trả lời</label><input data-qe-fill-id="'+this.esc(q.id)+'" aria-label="Câu '+e.number+'" class="text-input" type="text" autocomplete="off" spellcheck="false" value="'+this.esc(v)+'" placeholder="Nhập đáp án..." '+(lock?'disabled':'')+'></div>';
            if(Number(d.maxWords)>0)answer+='<p class="qe-subtle">Tối đa '+Number(d.maxWords)+' từ'+(d.ignoreCase===false?' · Phân biệt hoa/thường':'')+'</p>';
          }else if(q.type==='DROPDOWN'){
            if(embed)answer='<button class="btn btn-outline btn-sm" data-qe-focus-slot="'+this.esc(q.id)+'">Đi tới ô chọn trong tài liệu</button>';
            else if(/_{3,}/.test(q.text)){const i=q.text.search(/_{3,}/),match=q.text.slice(i).match(/^_{3,}/)[0];title=this.esc(q.text.slice(0,i))+this.dropdown(e,v,lock)+this.esc(q.text.slice(i+match.length));}
            else answer=this.dropdown(e,v,lock);
          }else if(q.type==='MATCHING')answer=this.matching(e,v,r);
          else if(q.type==='ORDERING')answer=this.ordering(e,v,r);
          else answer=this.options(e,v,r);
          return '<div class="qe-question-text">'+title+'</div>'+
            (q.image?this.image(q.image,'Hình minh họa câu hỏi'):'')+(q.type==='ERROR'?'<p class="qe-subtle">Chọn cụm từ gạch chân hoặc phương án tương ứng.</p>':'')+answer+(r?this.feedback(q,r):'');
        },
        cardContent(e){
          const s=this.session,q=e.q,r=s.checked[q.id],id=this.esc(q.id),flag=s.marked.has(q.id);
          if(s.reviewMode&&s.score){
            const rr=this.reviewResultOf(q.id)||{state:'blank',value:''};
            const stateLabels={correct:'Đúng',wrong:'Sai',partial:'Đúng một phần',blank:'Bỏ trống'};
            const qText=String(q.text||'').trim()||('Chọn phương án phù hợp cho chỗ trống '+e.number+'.');
            const opts=(['MCQ','ERROR','TFNG','YNNG','MULTIPLE'].includes(q.type))?__hsDeps.QuestionEngine.optionEntries(q):[];
            const correctSet=new Set(__hsDeps.QuestionEngine.alternatives(q).map(x=>__hsDeps.QuestionEngine.norm(x)));
            const userSet=new Set((q.type==='MULTIPLE'?__hsDeps.QuestionEngine.list(rr.value):[rr.value]).filter(Boolean).map(x=>__hsDeps.QuestionEngine.norm(x)));
            const optHtml=opts.length?'<div class="qe-options">'+opts.map(o=>{
              const isRight=correctSet.has(__hsDeps.QuestionEngine.norm(o.key));
              const isUser=userSet.has(__hsDeps.QuestionEngine.norm(o.key));
              const cls=isRight?' is-rev-right':(isUser?' is-rev-wrong':'');
              const tag=isRight?'<span class="ex-opt-tag right">✓ Đáp án đúng</span>':(isUser?'<span class="ex-opt-tag wrong">✕ Bạn đã chọn</span>':'');
              return '<div class="qe-option'+cls+'" style="cursor:default"><span class="qe-letter">'+this.esc(q.type==='TFNG'||q.type==='YNNG'?'✓':__hsDeps.QuestionEngine.labelFor(o.key))+'</span><span>'+this.esc(o.text)+'</span>'+tag+'</div>';
            }).join('')+'</div>':'<div style="font-size:14px;line-height:1.7;padding:12px 14px;border-radius:10px;background:var(--bg);border:1px solid var(--line)"><div><b>Đáp án của bạn:</b> '+this.esc(__hsDeps.QuestionEngine.answerText(q,rr.value))+'</div><div><b>Đáp án đúng:</b> <span style="color:#2a8559;font-weight:700">'+this.esc(__hsDeps.QuestionEngine.correctText(q))+'</span></div></div>';
            const vocabList=__hsDeps.QuestionEngine.extractVocab(q,e.g);
            const vocabHtml=vocabList.length?'<div class="ex-review-vocab" style="margin-top:12px"><strong style="font-size:12px;color:var(--muted)">Từ vựng trọng tâm:</strong>'+
              vocabList.map(v=>{
                const saved=this.isExamWordSaved(v.term);
                return '<button type="button" class="ex-vocab-chip '+(saved?'is-saved':'')+'" data-ex-save-word="'+this.esc(v.term)+'" data-ex-save-meaning="'+this.esc(v.meaning)+'" data-ex-save-context="'+this.esc(q.text||'')+'">'+this.icon(saved?'check':'plus',13)+'<span>'+this.esc(v.term)+(v.meaning?' — '+v.meaning:'')+'</span></button>';
              }).join('')+'</div>':'';
            return '<header class="qe4-card-top"><span class="qe4-qnum">Question '+e.number+(q.topic?' · '+this.esc(q.topic):'')+'</span><span class="ex-review-status '+rr.state+'">'+stateLabels[rr.state]+'</span></header>'+
              '<div class="qe-question-text">'+this.esc(qText)+'</div>'+
              (q.image?this.image(q.image,'Hình minh họa câu hỏi'):'')+
              optHtml+
              (q.explanation?'<div class="ex-rev-explain"><strong>Giải thích đáp án</strong><span>'+this.esc(q.explanation)+'</span></div>':'')+
              vocabHtml;
          }
          return '<header class="qe4-card-top"><span class="qe4-qnum">Question '+e.number+'</span><button class="ex-ws-flag-btn '+(flag?'active':'')+'" data-qe-flag-id="'+id+'" aria-pressed="'+flag+'">'+(flag?'Đã đánh dấu':'Đánh dấu')+'</button></header>'+this.question(e)+
            (s.mode==='practice'&&!r?'<div class="qe4-check-row"><button class="btn btn-primary btn-sm" data-qe-check-id="'+id+'" '+(!__hsDeps.QuestionEngine.complete(q,s.answers[q.id])?'disabled':'')+'>Kiểm tra câu '+e.number+'</button></div>':'');
        },

        /* ==================== WORKSPACE SHELL & SPLIT PANE ==================== */
        header(e,profile){
          const s=this.session,n=s.entries.filter(x=>__hsDeps.QuestionEngine.complete(x.q,s.answers[x.q.id])).length;
          if(s.reviewMode&&s.score){
            const wrongLeft=s.score.wrong+s.score.blank;
            return '<header class="qe4-header card"><div class="qe4-header-main">'+
              '<button type="button" class="icon-btn" data-route="exercise-result" aria-label="Quay lại tổng quan kết quả">'+this.icon('arrow-left',18)+'</button>'+
              '<div class="qe4-title"><div class="qe4-kicker"><span class="ex-ws-meta-pill" id="ex-ws-cur-kicker">'+this.esc(e.partLabel||profile.name)+' · Câu '+e.number+'</span><span class="ex-review-pill-hdr">Chế độ xem lại · '+s.score.correct+'/'+s.entries.length+' đúng ('+s.score.pct+'%)</span></div><h1>'+this.esc(s.test.name)+'</h1></div>'+
              (wrongLeft?'<button type="button" class="qe4-fullscreen-btn" data-ex-next-wrong>Câu sai tiếp →</button>':'')+
              '<button type="button" class="btn btn-outline btn-sm" style="background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.32);color:#fff" data-route="exercise-result">Tổng quan kết quả</button>'+
              (!s.isReviewSession?'<button type="button" class="btn btn-primary" data-route="exercise-detail">Làm lại đề</button>':'<button type="button" class="btn btn-primary" data-route="exercises">Về thư viện</button>')+
            '</div>'+
            '<div class="qe-progress-row"><span id="qe4-current">'+(s.index+1)+'/'+s.entries.length+' câu · Đang xem câu '+e.number+'</span><div class="bar"><i id="qe-progress" style="width:'+s.score.pct+'%"></i></div><span id="qe-answered">Đúng '+s.score.correct+' · Sai '+s.score.wrong+' · Trống '+s.score.blank+'</span></div></header>';
          }
          const low=Boolean(s.deadline&&(s.deadline-Date.now())<=300000);
          const autoNext=this.prefs().autoNext;
          return '<header class="qe4-header card"><div class="qe4-header-main">'+
            '<button class="icon-btn" data-route="exercises" aria-label="Thoát về thư viện">'+this.icon('arrow-left',18)+'</button>'+
            '<div class="qe4-title"><div class="qe4-kicker"><span class="ex-ws-meta-pill" id="ex-ws-cur-kicker">'+this.esc(e.partLabel||profile.name)+' · Câu '+e.number+'</span><span>'+(s.mode==='exam'?'Thi thử':'Luyện tập')+' · '+this.esc(s.scopeLabel)+'</span>'+(s.mode==='exam'?'<span class="ex-lock-pill">Toàn màn hình bắt buộc</span>':'')+'</div><h1>'+this.esc(s.test.name)+'</h1></div>'+
            '<button type="button" class="ex-autonext-btn '+(autoNext?'is-on':'')+'" data-ex-toggle-autonext title="Tự chuyển câu sau khi chọn đáp án">Auto Next: '+(autoNext?'Bật':'Tắt')+'</button>'+
            '<div class="qe-time-wrap '+(low?'is-low':'')+'"><span class="qe-subtle">'+(s.mode==='exam'?'Còn lại':'Thời gian')+'</span><strong id="qe-time" class="tabular-nums">'+this.timeText(s)+'</strong></div>'+
            (s.mode==='exam'?'':'<button type="button" id="exam-fullscreen-btn" class="qe4-fullscreen-btn" data-immersive="exam" aria-label="Toàn màn hình">'+(document.fullscreenElement?'Thu nhỏ':'Toàn màn hình')+'</button>')+
            '<button class="btn btn-primary" data-qe-action="submit">Nộp bài</button></div>'+
            '<div class="qe-progress-row"><span id="qe4-current">'+(s.index+1)+'/'+s.entries.length+' câu · Đang xem câu '+e.number+'</span><div class="bar"><i id="qe-progress" style="width:'+Math.round(n/s.entries.length*100)+'%"></i></div><span id="qe-answered">'+n+'/'+s.entries.length+' câu đã làm</span></div></header>';
        },
        groupHeader(e,view){
          const shared=view.filter(x=>x.q.type==='MATCHING'&&__hsDeps.QuestionEngine.matchingSpec(x.q).shared);
          const bank=shared.length>1?this.matchBank(__hsDeps.QuestionEngine.matchingSpec(shared[0].q).right):'';
          return '<header class="qe4-group-head"><div><span class="qe4-kicker">'+this.esc(e.g.section||'Phần hiện tại')+'</span><h2>'+(view.length>1?'Questions '+view[0].number+'–'+view[view.length-1].number:'Question '+e.number)+'</h2></div></header>'+(e.g.instruction?'<div class="qe4-instruction">'+this.esc(e.g.instruction)+'</div>':'')+bank;
        },
        cardsInView(view){
          return view.map(e=>{
            const rr=this.session.reviewMode?this.reviewResultOf(e.q.id):null;
            const revCls=rr?(' is-rev-'+rr.state):'';
            return '<article class="qe4-q-card'+(e.index===this.session.index?' qe4-active-card':'')+revCls+'" id="qe4-card-'+e.index+'" data-qe-card-index="'+e.index+'">'+this.cardContent(e)+'</article>';
          }).join('');
        },
        splitPane(e,view,ctx){
          const ratio=this.prefs().splitRatio;
          return '<div class="ex-split-wrap qe4-split" style="--ex-split-left:'+ratio+'%">'+
            '<aside class="ex-split-left qe4-reading-pane" aria-label="Bài đọc"><div class="ex-pane-inner">'+(ctx||'<p class="qe-subtle">Không có bài đọc riêng cho nhóm này.</p>')+'</div></aside>'+
            '<div class="ex-splitter" id="ex-splitter" role="separator" aria-orientation="vertical" title="Kéo để chỉnh độ rộng (nhấp đúp để đặt lại 50/50)"></div>'+
            '<section class="ex-split-right qe4-question-pane"><div class="ex-pane-inner">'+this.groupHeader(e,view)+this.cardsInView(view)+'</div></section>'+
          '</div>';
        },
        readingIELTS(e,view,ctx){return this.splitPane(e,view,ctx);},
        listeningIELTS(e,view,ctx){
          const layout=(e.g.data||{}).layout||'default';
          if(['map','diagram','plan'].includes(layout))return this.audioPanel(e)+this.splitPane(e,view,ctx);
          return this.audioPanel(e)+'<section class="qe4-listening-sheet card">'+this.groupHeader(e,view)+(ctx?'<div class="qe4-stimulus">'+ctx+'</div>':'')+'<div class="qe4-listening-questions">'+this.cardsInView(view)+'</div></section>';
        },
        readingTOEIC(e,view,ctx,p){
          if(p.part===5||!ctx)return '<section class="ex-part5-card">'+this.groupHeader(e,view)+this.cardsInView(view)+'</section>';
          return this.splitPane(e,view,ctx);
        },
        listeningTOEIC(e,view,ctx,p){
          if(p.part===1)return this.audioPanel(e)+this.splitPane(e,view,ctx);
          if(p.part===2)return this.audioPanel(e)+'<section class="ex-part5-card">'+this.groupHeader(e,view)+this.cardsInView(view)+'</section>';
          return this.audioPanel(e)+'<section class="qe4-toeic-listening-group card">'+this.groupHeader(e,view)+(ctx?'<div class="qe4-stimulus">'+ctx+'</div>':'')+'<div class="qe4-listening-questions">'+this.cardsInView(view)+'</div></section>';
        },
        tnthpt(e,view,ctx){return ctx?this.splitPane(e,view,ctx):'<section class="ex-part5-card">'+this.groupHeader(e,view)+this.cardsInView(view)+'</section>';},
        general(e,view,ctx){return '<section class="ex-part5-card">'+this.groupHeader(e,view)+(ctx?'<div class="qe4-stimulus">'+ctx+'</div>':'')+this.cardsInView(view)+'</section>';},

        navigator(){
          const s=this.session,last=s.index===s.entries.length-1,groups=[];
          const n=s.entries.filter(x=>__hsDeps.QuestionEngine.complete(x.q,s.answers[x.q.id])).length;
          s.entries.forEach(e=>{
            const key=e.partKey||e.g.id,name=e.partLabel||e.g.section||'Phần';
            let g=groups.find(x=>x.key===key);if(!g){g={key,name,entries:[]};groups.push(g);}g.entries.push(e);
          });
          return '<footer class="qe4-navigator exam-navigator">'+
            '<div id="exam-review-panel" class="exam-review-panel" '+(this.navOpen?'':'hidden')+'>'+
              '<div class="exam-review-head"><strong>Danh sách câu hỏi</strong><button type="button" class="icon-btn" data-qe-action="review-toggle" aria-label="Đóng danh sách">×</button></div>'+
              '<div class="qe4-nav-groups">'+groups.map(g=>'<div class="qe4-nav-group"><small><strong>'+this.esc(g.name)+'</strong> ('+g.entries.length+' câu)</small><div class="qe4-number-grid">'+g.entries.map(x=>'<button class="qe-number '+this.status(x)+(s.reviewMode?' is-rev':'')+(x.index===s.index?' current':'')+(s.marked.has(x.q.id)?' flagged':'')+'" data-qe-jump="'+x.index+'" aria-label="Câu '+x.number+'">'+x.number+'</button>').join('')+'</div></div>').join('')+'</div>'+
              (s.reviewMode
                ?'<div class="ex-qmap-legend" style="margin-top:12px"><span><i class="correct"></i>Đúng ('+s.score.correct+')</span><span><i class="wrong"></i>Sai ('+s.score.wrong+')</span><span><i class="blank"></i>Bỏ trống ('+s.score.blank+')</span></div>'
                :'<div class="qe-legend" style="margin-top:12px"><span><i class="current"></i>Đang xem</span><span><i class="answered"></i>Đã làm</span><span><i class="flagged"></i>Đánh dấu</span><span><i></i>Chưa làm</span>'+(s.mode==='practice'?'<span><i class="correct"></i>Đúng</span><span><i class="wrong"></i>Sai</span>':'')+'</div>')+
              '<div class="ex-kbd-hint"><span><kbd>←</kbd><kbd>→</kbd> chuyển câu</span>'+(s.reviewMode?'':'<span><kbd>A–D</kbd> / <kbd>1–4</kbd> chọn</span><span><kbd>Enter</kbd> '+(s.mode==='practice'?'kiểm tra / tiếp':'câu tiếp')+'</span><span><kbd>F</kbd> đánh dấu</span>')+'<span><kbd>Esc</kbd> đóng</span></div>'+
            '</div>'+
            '<div class="exam-footer-bar">'+
              '<button class="exam-footer-btn" type="button" data-qe-action="question-prev" '+(s.index===0?'disabled':'')+'>← Câu trước</button>'+
              '<button class="exam-footer-btn exam-review-open" type="button" data-qe-action="review-toggle" aria-expanded="'+!!this.navOpen+'">'+this.icon('list',16)+' <span class="exam-review-open-label">'+(s.reviewMode?('Danh sách câu ('+s.score.correct+'/'+s.entries.length+' đúng)'):('Danh sách câu ('+n+'/'+s.entries.length+')'))+'</span></button>'+
              '<button class="exam-footer-btn exam-next-btn" type="button" data-qe-action="question-next">'+(last?(s.reviewMode?'Tổng quan kết quả':'Nộp bài'):'Câu tiếp theo →')+'</button>'+
            '</div></footer>';
        },
        toggleReview(){
          this.navOpen=!this.navOpen;const panel=document.getElementById('exam-review-panel'),btn=document.querySelector('.exam-review-open');
          if(panel)panel.hidden=!this.navOpen;if(btn)btn.setAttribute('aria-expanded',String(this.navOpen));
        },
        questionGo(step){
          if(!this.active())return;const next=this.session.index+step;
          if(next>=this.session.entries.length){
            if(this.session.reviewMode){__hsDeps.Router.navigate('exercise-result');return;}
            this.submit();
          }else if(next>=0){this.setMobilePane('questions');this.go(next);}
        },
        workspace(){
          const s=this.session;
          if(!s||(s.finished&&!s.reviewMode))return '<div class="ex-shell">'+__hsDeps.StudyUI.info('Không có bài đang làm.',' <button class="btn btn-outline" data-route="exercises">Về thư viện</button>')+'</div>';
          const strict=!s.reviewMode&&s.mode==='exam';
          document.body.classList.toggle('exam-no-select',strict);
          document.body.classList.toggle('exam-mode-strict',strict);
          const e=this.current(),p=this.profile(e),view=this.viewEntries(),ctx=this.context(e),method={'ielts-reading':'readingIELTS','ielts-listening':'listeningIELTS','toeic-reading':'readingTOEIC','toeic-listening':'listeningTOEIC','tnthpt':'tnthpt','general':'general'}[p.key];
          const content=this[method](e,view,ctx,p),split=content.includes('ex-split-wrap'),pane=this.mobilePane==='passage'?'passage':'questions';
          const switcher=split?'<div class="qe-mobile-switch"><button type="button" data-qe-mobile-pane="passage" aria-pressed="'+(pane==='passage')+'">Bài đọc</button><button type="button" data-qe-mobile-pane="questions" aria-pressed="'+(pane==='questions')+'">Câu hỏi</button></div>':'';
          return '<div class="qe-workspace qe4-workspace profile-'+p.key+(s.reviewMode?' is-review-mode':(s.mode==='exam'?' is-exam-mode':' is-practice-mode'))+'" id="qe-workspace" data-exam-profile="'+p.key+'" data-part="'+(p.part||'')+'">'+this.header(e,p)+switcher+'<div class="qe4-exam-scroll" data-pane="'+pane+'">'+content+'</div>'+this.navigator()+(s.reviewMode?'':this.fullscreenLockMarkup())+'</div>';
        },
        setMobilePane(pane){
          if(!['passage','questions'].includes(pane))return;this.mobilePane=pane;
          const scroll=document.querySelector('.qe4-exam-scroll');if(scroll)scroll.setAttribute('data-pane',pane);
          document.querySelectorAll('[data-qe-mobile-pane]').forEach(b=>b.setAttribute('aria-pressed',String(b.getAttribute('data-qe-mobile-pane')===pane)));
        },

        /* ==================== EVENTS, SPLITTER & SHORTCUTS ==================== */
        bind(){
          // Resizable split pane drag (save preference on pointerup for smooth dragging)
          let dragging=false,dragRatio=null;
          document.addEventListener('pointerdown',ev=>{
            const sp=ev.target.closest('#ex-splitter');if(!sp)return;
            dragging=true;dragRatio=null;sp.classList.add('is-dragging');
            try{sp.setPointerCapture(ev.pointerId);}catch(_){}
            ev.preventDefault();
          });
          document.addEventListener('pointermove',ev=>{
            if(!dragging)return;
            const wrap=document.querySelector('.ex-split-wrap');if(!wrap)return;
            const r=wrap.getBoundingClientRect();
            const pct=Math.min(72,Math.max(28,((ev.clientX-r.left)/Math.max(1,r.width))*100));
            dragRatio=Math.round(pct);
            wrap.style.setProperty('--ex-split-left',pct.toFixed(1)+'%');
          });
          const endDrag=()=>{if(!dragging)return;dragging=false;document.getElementById('ex-splitter')?.classList.remove('is-dragging');if(dragRatio!==null){this.savePrefs({splitRatio:dragRatio});dragRatio=null;}};
          document.addEventListener('pointerup',endDrag);
          document.addEventListener('pointercancel',endDrag);
          document.addEventListener('dblclick',ev=>{
            if(!ev.target.closest('#ex-splitter'))return;
            const wrap=document.querySelector('.ex-split-wrap');
            if(wrap)wrap.style.setProperty('--ex-split-left','50%');
            this.savePrefs({splitRatio:50});
          });

          // Click delegation
          document.addEventListener('click',ev=>{
            const t=ev.target;
            // Selection toolbar actions
            const selBtn=t.closest('[data-ex-sel-act]');
            if(selBtn&&this._selectionCtx){
              const act=selBtn.getAttribute('data-ex-sel-act'),ctx=this._selectionCtx;
              if(act==='highlight')this.addHighlight(ctx.groupId,ctx.text);
              else if(act==='lookup'){this.hideSelectionBar();this.lookupWord(ctx.text);}
              else if(act==='save'){this.saveExamWord(ctx.text,'',ctx.text);this.hideSelectionBar();}
              return;
            }
            if(!t.closest('#ex-sel-bar'))this.hideSelectionBar();

            // Close navigator on outside click
            if(this.navOpen&&!t.closest('#exam-review-panel')&&!t.closest('[data-qe-action="review-toggle"]')){
              this.toggleReview();
            }

            // Click highlight mark to remove
            const mark=t.closest('mark.ex-mark');
            if(mark&&this.session){
              this.removeHighlight(mark.getAttribute('data-ex-hl-group'),Number(mark.getAttribute('data-ex-hl-idx')));
              return;
            }

            // Fullscreen lock controls (Exam Mode)
            if(t.closest('[data-ex-fs-reenter]')){this.reenterFullscreen();return;}
            if(t.closest('[data-ex-fs-fallback]')){this._fsFallbackAllowed=true;this.syncSecurityState();return;}

            // Click on any Part 6 / Part 7 question card activates it & highlights its gap slot
            const qCard=t.closest('.qe4-q-card[data-qe-card-index]');
            if(qCard&&this.session&&__hsDeps.AppState.currentView==='exercise-run'&&!t.closest('button,input,select,textarea,a,label')){
              const idx=Number(qCard.getAttribute('data-qe-card-index'));
              if(Number.isInteger(idx)&&idx!==this.session.index&&this.session.entries[idx]){
                if(!this.session.reviewMode)this.recordTimeSpent();
                this.session.index=idx;this.syncControls();
              }
            }

            // Review Workspace triggers (from Result summary or inside Review header)
            const openRev=t.closest('[data-ex-open-review]');
            if(openRev){
              const rawIdx=openRev.getAttribute('data-ex-open-review');
              this.openReviewWorkspace(rawIdx!==''?Number(rawIdx):null);
              return;
            }
            if(t.closest('[data-ex-next-wrong]')){this.nextWrongQuestion();return;}
            const vmBtn=t.closest('[data-ex-view-mode]');
            if(vmBtn){this.categoryViewMode=vmBtn.getAttribute('data-ex-view-mode')||'list';__hsDeps.UIEngine.render();return;}
            const nbBtn=t.closest('[data-ex-nb-node]');
            if(nbBtn){this.roadmapSelectedId=nbBtn.getAttribute('data-ex-nb-node');__hsDeps.UIEngine.render();return;}
            const aSeek=t.closest('[data-ex-audio-seek]');
            if(aSeek){const aud=document.getElementById('qe-audio');if(aud){aud.currentTime=Math.max(0,Math.min(isFinite(aud.duration)?aud.duration:Infinity,(aud.currentTime||0)+Number(aSeek.getAttribute('data-ex-audio-seek'))));}return;}
            const aRate=t.closest('[data-ex-audio-rate]');
            if(aRate){const r=Number(aRate.getAttribute('data-ex-audio-rate'))||1;this.savePrefs({audioRate:r});const aud=document.getElementById('qe-audio');if(aud)aud.playbackRate=r;document.querySelectorAll('[data-ex-audio-rate]').forEach(b=>b.classList.toggle('is-active',Number(b.getAttribute('data-ex-audio-rate'))===r));return;}
            const aMark=t.closest('[data-ex-audio-mark]');
            if(aMark&&this.session){
              const aud=document.getElementById('qe-audio');
              const s=this.session,qId=aMark.getAttribute('data-ex-audio-mark');
              if(aud&&qId){
                if(!s.audioMarkers)s.audioMarkers={};
                s.audioMarkers[qId]=Math.round((aud.currentTime||0)*10)/10;
                const tools=aMark.closest('.ex-audio-tools');
                const cur=this.current?this.current():s.entries[s.index];
                if(tools&&cur){
                  const fmtT=sec=>String(Math.floor(sec/60)).padStart(2,'0')+':'+String(Math.floor(sec%60)).padStart(2,'0');
                  const markers=Object.entries(s.audioMarkers)
                    .filter(([id])=>s.entries.some(x=>x.q.id===id&&x.g.id===cur.g.id))
                    .map(([id,sec])=>{const ent=s.entries.find(x=>x.q.id===id);return ent?{num:ent.number,sec:Number(sec)||0}:null;})
                    .filter(Boolean).sort((x,y)=>x.sec-y.sec);
                  let box=tools.querySelector('.ex-audio-markers');
                  if(!box){box=document.createElement('div');box.className='ex-audio-markers';tools.appendChild(box);}
                  box.innerHTML=markers.map(mk=>'<button type="button" class="ex-marker-chip" data-ex-audio-jump="'+mk.sec.toFixed(1)+'">Câu '+mk.num+' · '+fmtT(mk.sec)+'</button>').join('');
                }
                (0,__hsDeps.showToast)('Đã lưu mốc nghe','Có thể bấm vào chip mốc để tua lại nhanh.');
              }
              return;
            }
            const aJump=t.closest('[data-ex-audio-jump]');
            if(aJump){const aud=document.getElementById('qe-audio');if(aud){aud.currentTime=Math.max(0,Number(aJump.getAttribute('data-ex-audio-jump'))||0);aud.play().catch(()=>{});}return;}
            if(t.closest('[data-ex-review-due]')){this.startWrongReview(this.dueReviewQueue());return;}
            const partBtn=t.closest('[data-ex-practice-part]');
            if(partBtn&&this.session?.test){
              this.selectedId=this.session.test.id;
              this.detailScope=partBtn.getAttribute('data-ex-practice-part')||'all';
              this.detailMode='practice';
              this.clear();
              __hsDeps.Router.navigate('exercise-detail');
              return;
            }

            const el=t.closest('[data-ex-hub],[data-ex-cat],[data-ex-skill],[data-ex-series],[data-ex-reset-filters],[data-ex-scope],[data-ex-mode],[data-ex-resume],[data-ex-discard],[data-ex-review-wrong],[data-ex-clear-queue],[data-ex-retry-wrong],[data-ex-open-flashcards],[data-ex-save-word],[data-ex-speak],[data-ex-lookup-close],[data-ex-toggle-autonext],[data-ex-doc],[data-ex-hl-clear],[data-qe-open],[data-qe-start],[data-qe-action],[data-qe-jump],[data-qe-group-jump],[data-qe-filter],button[data-qe-choice-id],[data-qe-check-id],[data-qe-flag-id],[data-qe-order-id],[data-qe-map-choice],[data-qe-slot-jump],[data-qe-focus-slot],[data-qe-mobile-pane]');
            if(!el||el.disabled)return;
            const get=k=>el.getAttribute(k);

            if(el.hasAttribute('data-ex-hub'))this.openHub();
            else if(el.hasAttribute('data-ex-cat'))this.openCategory(get('data-ex-cat'));
            else if(el.hasAttribute('data-ex-skill')){this.activeSkill=get('data-ex-skill');this.activeSeries='ALL';__hsDeps.UIEngine.render();}
            else if(el.hasAttribute('data-ex-series')){this.activeSeries=get('data-ex-series');__hsDeps.UIEngine.render();}
            else if(el.hasAttribute('data-ex-reset-filters')){this.activeSeries='ALL';this.activeType='all';this.activeStatus='all';this.searchQuery='';this.activeSkill='ALL';__hsDeps.UIEngine.render();}
            else if(el.hasAttribute('data-ex-scope')){this.detailScope=get('data-ex-scope');__hsDeps.UIEngine.render();}
            else if(el.hasAttribute('data-ex-mode')){this.detailMode=get('data-ex-mode');__hsDeps.UIEngine.render();}
            else if(el.hasAttribute('data-ex-resume')){const d=this.drafts()[get('data-ex-resume')];if(d)this.resumeDraft(d);}
            else if(el.hasAttribute('data-ex-discard')){this.discardDraft(get('data-ex-discard'));__hsDeps.UIEngine.render();}
            else if(el.hasAttribute('data-ex-review-wrong'))this.startWrongReview();
            else if(el.hasAttribute('data-ex-clear-queue')){(0,__hsDeps.showConfirm)('Xóa hàng đợi câu sai?','Danh sách câu sai đã lưu sẽ được làm trống.',()=>{this.saveReviewQueue([]);__hsDeps.UIEngine.render();},'Xóa');}
            else if(el.hasAttribute('data-ex-retry-wrong')){if(this.session?.score){const ws=this.session.score.results.filter(x=>x.state==='wrong'||x.state==='blank').map(x=>({testId:this.session.test.id,qId:x.q.id}));this.startWrongReview(ws);}}
            else if(el.hasAttribute('data-ex-open-flashcards'))this.openExamFlashcards();
            else if(el.hasAttribute('data-ex-save-word'))this.saveExamWord(get('data-ex-save-word'),get('data-ex-save-meaning')||'',get('data-ex-save-context')||'');
            else if(el.hasAttribute('data-ex-speak')){const txt=get('data-ex-speak');if(txt&&typeof __hsDeps.AudioEngine!=='undefined')__hsDeps.AudioEngine.speak(txt,{repeats:1});}
            else if(el.hasAttribute('data-ex-lookup-close'))this.closeLookup();
            else if(el.hasAttribute('data-ex-toggle-autonext')){const next=this.savePrefs({autoNext:!this.prefs().autoNext});el.classList.toggle('is-on',next.autoNext);el.textContent='Auto Next: '+(next.autoNext?'Bật':'Tắt');}
            else if(el.hasAttribute('data-ex-doc')){this.docFilter=get('data-ex-doc');this.saveScrollMemo();__hsDeps.UIEngine.render();this.restoreScrollMemo(this.current().g.id);}
            else if(el.hasAttribute('data-ex-hl-clear'))this.clearGroupHighlights(get('data-ex-hl-clear'));
            else if(el.hasAttribute('data-qe-open'))this.open(get('data-qe-open'));
            else if(el.hasAttribute('data-qe-start'))this.start(get('data-qe-start'),this.detailScope,el.hasAttribute('data-ex-fresh'));
            else if(el.hasAttribute('data-qe-jump')){if(this.navOpen)this.toggleReview();this.setMobilePane('questions');this.go(Number(get('data-qe-jump')));}
            else if(el.hasAttribute('data-qe-group-jump'))this.go(Number(get('data-qe-group-jump')));
            else if(el.hasAttribute('data-qe-filter')){this.resultFilter=get('data-qe-filter');__hsDeps.UIEngine.render();}
            else if(el.hasAttribute('data-qe-choice-id'))this.setAnswer(get('data-qe-key'),get('data-qe-choice-id'));
            else if(el.hasAttribute('data-qe-check-id'))this.check(get('data-qe-check-id'));
            else if(el.hasAttribute('data-qe-flag-id'))this.flag(get('data-qe-flag-id'));
            else if(el.hasAttribute('data-qe-order-id'))this.order(get('data-qe-order-id'),get('data-qe-order-item'),get('data-qe-order-action'));
            else if(el.hasAttribute('data-qe-map-choice'))this.mapChoose(get('data-qe-map-choice'),get('data-qe-map-key'));
            else if(el.hasAttribute('data-qe-mobile-pane'))this.setMobilePane(get('data-qe-mobile-pane'));
            else if(el.hasAttribute('data-qe-slot-jump')){this.setMobilePane('questions');this.go(Number(get('data-qe-slot-jump')));}
            else if(el.hasAttribute('data-qe-focus-slot')){this.setMobilePane('passage');const node=Array.from(document.querySelectorAll('[data-qe-embedded]')).find(x=>x.getAttribute('data-qe-embedded')===get('data-qe-focus-slot'));if(node){node.scrollIntoView({block:'nearest'});node.focus();}}
            else{const action=get('data-qe-action');if(!this.session)return;if(action==='review-toggle')this.toggleReview();if(action==='question-prev')this.questionGo(-1);if(action==='question-next')this.questionGo(1);if(action==='group-prev')this.groupGo(-1);if(action==='group-next')this.groupGo(1);if(action==='submit')this.submit();if(action==='listen')this.listen();if(action==='stop')this.stopAudio();}
          });

          // Block text selection, copy, cut, drag & context menu strictly in Exam Mode
          const isTypingEl=el=>el&&(el.tagName==='INPUT'||el.tagName==='TEXTAREA');
          ['selectstart','copy','cut','contextmenu','dragstart'].forEach(evtName=>{
            document.addEventListener(evtName,ev=>{
              if(!this.isStrictExam())return;
              if(evtName==='selectstart'||evtName==='contextmenu'||evtName==='copy'||evtName==='cut'){
                if(isTypingEl(ev.target))return;
              }
              ev.preventDefault();
            },true);
          });

          // Text selection inside reading pane for Highlight / Lookup / Save (Practice Mode & Review Mode)
          document.addEventListener('mouseup',ev=>{
            if(__hsDeps.AppState.currentView!=='exercise-run'||!this.session||(this.session.mode!=='practice'&&!this.session.reviewMode))return;
            if(ev.target.closest('#ex-sel-bar,#ex-lookup-card'))return;
            setTimeout(()=>{
              const sel=window.getSelection();
              const text=sel?String(sel.toString()||'').trim():'';
              if(text.length<2||text.length>180||!sel.rangeCount)return;
              const range=sel.getRangeAt(0);
              const container=range.commonAncestorContainer.nodeType===1?range.commonAncestorContainer:range.commonAncestorContainer.parentElement;
              const passageEl=container?.closest('[data-ex-passage-group]');
              if(!passageEl)return;
              this.showSelectionBar(text,range.getBoundingClientRect(),passageEl.getAttribute('data-ex-passage-group'));
            },10);
          });

          // Filter inputs
          document.addEventListener('input',ev=>{
            const t=ev.target;
            if(t.id==='ex-search-input'){
              this.searchQuery=t.value;
              const pos=t.selectionStart;
              __hsDeps.UIEngine.render();
              const nextEl=document.getElementById('ex-search-input');
              if(nextEl){nextEl.focus();try{nextEl.setSelectionRange(pos,pos);}catch(_){}}
              return;
            }
            if(t.hasAttribute('data-qe-fill-id'))this.setAnswer(t.value,t.getAttribute('data-qe-fill-id'),false);
          });

          document.addEventListener('change',ev=>{
            const el=ev.target;
            if(el.id==='ex-series-select'){this.activeSeries=el.value;__hsDeps.UIEngine.render();return;}
            if(el.id==='ex-type-select'){this.activeType=el.value;__hsDeps.UIEngine.render();return;}
            if(el.id==='ex-status-select'){this.activeStatus=el.value;__hsDeps.UIEngine.render();return;}
            if(el.hasAttribute('data-qe-radio-id')){const id=el.getAttribute('data-qe-radio-id');if(el.type==='checkbox')this.multi(id,el.value,el.checked);else this.setAnswer(el.value,id);}
            else if(el.hasAttribute('data-qe-select-id'))this.setAnswer(el.value,el.getAttribute('data-qe-select-id'));
            else if(el.hasAttribute('data-qe-match-id'))this.match(el.getAttribute('data-qe-match-id'),el.getAttribute('data-qe-left'),el.value);
          });

          document.addEventListener('focusin',ev=>{
            const t=ev.target;
            if(t.hasAttribute('data-qe-match-id')&&this.session){const e=this.entry(t.getAttribute('data-qe-match-id'));if(e){this.session.index=e.index;this.session.mapTarget={id:e.q.id,left:t.getAttribute('data-qe-left')};this.syncControls();}}
          });

          // Full keyboard shortcuts inside exercise-run
          document.addEventListener('keydown',ev=>{
            if(__hsDeps.AppState.currentView!=='exercise-run'||!this.session)return;
            if(this.session.finished&&!this.session.reviewMode)return;
            if(typeof __hsDeps.ContentGuard!=='undefined'&&__hsDeps.ContentGuard.active)return;
            const modalOpen=document.querySelector('#confirm-modal:not(.hidden),dialog[open]');
            if(modalOpen)return;

            const t=ev.target;
            const isTyping=t&&(t.tagName==='INPUT'&&t.type!=='radio'&&t.type!=='checkbox'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable);
            // Block copy/select-all/save/print shortcuts in Exam Mode
            if(this.isStrictExam()&&(ev.ctrlKey||ev.metaKey)&&!isTyping){
              const ck=String(ev.key||'').toLowerCase();
              if(['c','x','a','s','p'].includes(ck)){ev.preventDefault();return;}
            }
            // Ignore all exam shortcuts while fullscreen lock screen is active
            if(this.isLockedByFullscreen())return;
            if(ev.key==='Escape'){
              if(this.navOpen){ev.preventDefault();this.toggleReview();}
              this.hideSelectionBar();this.closeLookup();
              return;
            }
            if(isTyping){
              if(t.hasAttribute('data-qe-fill-id')&&ev.key==='Enter'&&this.session.mode==='practice'&&!this.session.reviewMode){ev.preventDefault();this.check(t.getAttribute('data-qe-fill-id'));}
              return;
            }
            if(ev.ctrlKey||ev.metaKey||ev.altKey)return;
            const key=String(ev.key||'').toLowerCase();
            const cur=this.current();if(!cur)return;

            if(key==='arrowleft'){ev.preventDefault();this.questionGo(-1);return;}
            if(key==='arrowright'){ev.preventDefault();this.questionGo(1);return;}
            if(this.session.reviewMode)return;
            if(key==='f'){ev.preventDefault();this.flag(cur.q.id);return;}
            if(key==='enter'){
              ev.preventDefault();
              if(this.session.mode==='practice'&&!this.session.checked[cur.q.id]&&__hsDeps.QuestionEngine.complete(cur.q,this.session.answers[cur.q.id])){
                this.check(cur.q.id);
              }else{
                this.questionGo(1);
              }
              return;
            }
            const optMap={a:0,b:1,c:2,d:3,'1':0,'2':1,'3':2,'4':3};
            if(Object.prototype.hasOwnProperty.call(optMap,key)&&['MCQ','ERROR','TFNG','YNNG'].includes(cur.q.type)&&!this.session.checked[cur.q.id]){
              const opts=__hsDeps.QuestionEngine.optionEntries(cur.q);
              const chosen=opts[optMap[key]];
              if(chosen){ev.preventDefault();this.setAnswer(chosen.key,cur.q.id);}
            }
          });

          document.addEventListener('play',ev=>{if(ev.target.id==='qe-audio'){if(__hsDeps.AudioEngine.supported)__hsDeps.AudioEngine.stop();const allowTools=!this.session||this.session.mode!=='exam'||this.session.reviewMode;ev.target.playbackRate=allowTools?(this.prefs().audioRate||1):1;}},true);
          document.addEventListener('error',ev=>{const t=ev.target;if(t.id==='qe-audio'){const msg=document.getElementById('qe-audio-error');if(msg)msg.hidden=false;}else if(t.tagName==='IMG'&&t.closest('.qe-media-img')){t.hidden=true;const msg=t.parentElement.querySelector('.qe-media-error');if(msg)msg.hidden=false;}else if(t.tagName==='IMG'&&t.classList.contains('qe4-map-image')){t.hidden=true;t.parentElement.classList.add('schematic');}},true);
          document.addEventListener('play',e=>{if(e.target?.tagName==='AUDIO'&&__hsDeps.LCLearning.host()?.contains(e.target)){__hsDeps.LCLearning.stop();__hsDeps.LCLearning.say('Đang nghe bản thu của bạn.');}},true);
      document.addEventListener('visibilitychange',()=>{if(document.hidden&&this.session&&!this.session.finished&&!this.session.isReviewSession){this.recordTimeSpent();this.persistSession(__hsDeps.AppState.currentView==='exercise-run');}});
          window.addEventListener('beforeunload',ev=>{
            if(this.session&&!this.session.finished&&!this.session.isReviewSession&&__hsDeps.AppState.currentView==='exercise-run'){
              this.recordTimeSpent();this.persistSession(true);
            }
            const inExam=typeof __hsDeps.FlashcardEngine!=='undefined'&&__hsDeps.AppState.currentView==='flashcards'&&__hsDeps.FlashcardEngine.hasUnsavedExamProgress();
            if(inExam){ev.preventDefault();ev.returnValue='';}
          });
        }
      };
return ExerciseUI;
}
