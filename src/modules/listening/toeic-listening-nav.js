// Factory: initialization and patch order are controlled by main.js.
export default function createToeicListeningNav(__hsDeps){
const ToeicListeningNav={
        tabs(active){
          return '<nav class="hs-toeic-tabs" aria-label="Chức năng TOEIC Listening">'+
            '<button type="button" class="hs-toeic-tab'+(active==='tests'?' is-active':'')+'" data-toeic-listening="tests"'+(active==='tests'?' aria-current="page"':'')+'><span data-icon="clipboard-list"></span><span>Đề thi Listening</span></button>'+
            '<button type="button" class="hs-toeic-tab'+(active==='studio'?' is-active':'')+'" data-toeic-listening="studio"'+(active==='studio'?' aria-current="page"':'')+'><span data-icon="headphones"></span><span>Listening Studio</span></button>'+
            '</nav>';
        },
        teaser(){
          return '<section class="hs-toeic-teaser"><div><h2>TOEIC Listening</h2><p>Thi thử, luyện Part và luyện nghe theo câu.</p></div><button type="button" class="btn btn-outline" data-toeic-listening="tests">Mở Listening <span aria-hidden="true">›</span></button></section>';
        },
        testsPanel(){
          return '<section class="hs-toeic-listening-panel" aria-label="TOEIC Listening">'+this.tabs('tests')+
            '<div class="hs-toeic-test-card"><div class="hs-toeic-test-icon" aria-hidden="true"><span data-icon="headphones"></span></div><div class="hs-toeic-copy"><h2>Thư viện đề TOEIC Listening</h2><p>Actual Test Mode, Practice Mode và Review Studio đồng bộ với audio đề thi.</p><div class="hs-toeic-meta"><span>Full Test 100 câu</span><span>4 Part</span><span>Transcript đồng bộ</span></div></div></div><div class="hs-toeic-catalog" data-toeic-lc-catalog aria-live="polite"><p>Đang kết nối thư viện đề…</p></div></section>';
        },
        studioHeader(){
          return '<header class="hs-toeic-studio-heading"><nav aria-label="Đường dẫn" class="hs-toeic-crumb"><button type="button" data-ex-hub>Luyện đề</button><span aria-hidden="true">›</span><button type="button" data-ex-cat="TOEIC">TOEIC</button><span aria-hidden="true">›</span><button type="button" data-toeic-listening="tests">Listening</button></nav><h1>TOEIC Listening</h1><p>Nghe chủ động, lặp câu và luyện shadowing từ kho bài nghe. Phần này sử dụng giọng đọc TTS của thiết bị, tách biệt với audio đề thi.</p>'+this.tabs('studio')+'</header>';
        },
        cache:null,pending:null,
        renderCatalog(host,res){
          if(!host?.isConnected)return;
          const esc=__hsDeps.escapeHtml;
          const cards=(res.tests||[]).map(t=>'<article class="hs-toeic-exam-row"><div class="hs-toeic-exam-info"><h3>'+esc(t.name||t.id)+'</h3><p>'+esc(t.series)+' · '+Number(t.total)+' câu · '+Number(t.duration)+' phút'+(t.running?' · Đang làm':'')+(t.state==='DRAFT'?' · Bản nháp (GV)':'')+(Number.isFinite(t.best)?' · Tốt nhất '+Math.round(t.best)+'%':'')+'</p></div><button type="button" class="btn btn-primary" data-toeic-start-test="'+esc(t.id)+'">'+(t.running?'Tiếp tục':'Mở đề')+' <span aria-hidden="true">›</span></button></article>').join('');
          host.innerHTML='<div class="hs-toeic-catalog-head"><h3>Danh sách đề ('+(res.tests||[]).length+')</h3><button type="button" class="btn btn-outline btn-sm" data-toeic-refresh>Làm mới</button></div>'+(cards||'<p class="hs-toeic-empty">Chưa có đề được xuất bản hoặc cấp quyền cho tài khoản này.</p>');
        },
        async hydrate(){
          const host=document.querySelector('[data-toeic-lc-catalog]');if(!host)return;
          const session=__hsDeps.LCModule.session();if(!session){host.innerHTML='<div class="hs-toeic-empty">Đăng nhập bằng mã học viên hoặc giáo viên để truy cập đề và lưu kết quả. <button type="button" class="btn btn-outline" data-route="ecosystem">Đăng nhập</button></div>';return}
          const token=session.token;
          if(this.cache?.token===token&&Date.now()-this.cache.time<30000){this.renderCatalog(host,this.cache.result);return}
          try{
            if(!this.pending||this.pending.token!==token){const req=__hsDeps.HS9Cloud.rpc('lc.catalog',{});const pending={token,req};this.pending=pending;req.finally(()=>{if(this.pending===pending)this.pending=null}).catch(()=>{});}
            const result=await this.pending.req;if(__hsDeps.LCModule.session()?.token!==token||!host.isConnected)return;
            this.cache={token,result,time:Date.now()};this.renderCatalog(host,result);
          }catch(e){if(host.isConnected)host.innerHTML='<div class="hs-toeic-empty">'+(0,__hsDeps.escapeHtml)(e.message||'Không tải được danh sách đề.')+' <button class="btn btn-outline" type="button" data-toeic-refresh>Thử lại</button></div>'}
        },
        refresh(){this.cache=null;this.hydrate()},
        start(id){if(!__hsDeps.LCModule.session()){__hsDeps.Router.navigate('ecosystem');return}if(__hsDeps.LCModule.busy||__hsDeps.LCModule.frame)return;__hsDeps.LCModule.mount();__hsDeps.LCModule.fromToeic=true;__hsDeps.LCModule.launch(id)},
        testsOnly(){
          return '<div class="ex-shell hs-toeic-only">'+
            '<header class="hs-toeic-studio-heading"><nav aria-label="Đường dẫn" class="hs-toeic-crumb"><button type="button" data-ex-hub>Luyện đề</button><span aria-hidden="true">›</span><button type="button" data-ex-cat="TOEIC">TOEIC</button><span aria-hidden="true">›</span><span>Listening</span></nav><h1>TOEIC Listening</h1><p>Chọn đề thi hoặc luyện nghe theo câu.</p></header>'+
            '<div class="ex-skill-tabs" role="group" aria-label="Kỹ năng"><button type="button" class="ex-skill-tab" data-ex-skill="ALL">Tất cả</button><button type="button" class="ex-skill-tab" data-ex-skill="Reading">Reading</button><button type="button" class="ex-skill-tab is-active" data-ex-skill="Listening" aria-current="page">Listening</button></div>'+this.testsPanel()+'</div>';
        },
        navigate(target){
          // Reset only library filters on entry; do not touch active attempt, history, or studio state.
          if(!['tests','studio'].includes(target))return;
          __hsDeps.ExerciseUI.activeCat='TOEIC';__hsDeps.ExerciseUI.activeSkill='Listening';
          __hsDeps.ExerciseUI.activeSeries='ALL';__hsDeps.ExerciseUI.activeType='all';__hsDeps.ExerciseUI.activeStatus='all';__hsDeps.ExerciseUI.searchQuery='';__hsDeps.ExerciseUI.libraryView='category';
          const view=target==='studio'?'listening-studio':'exercises';if(target==='studio'&&!__hsDeps.LCLearning.target&&__hsDeps.AppState.currentView!=='listening-studio'){__hsDeps.LCLearning.mode='listening';__hsDeps.LCLearning.filter='all';__hsDeps.LCLearning.dictationKind='sentence';}
          if(__hsDeps.AppState.currentView===view){__hsDeps.UIEngine.render();return;}__hsDeps.Router.navigate(view);
        }
      };
return ToeicListeningNav;
}
