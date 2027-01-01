// Factory: initialization and patch order are controlled by main.js.
export default function createHen2(__hsDeps){
const Hen2 = {
        historyKey:'henglish_attempt_history_v2', recentKey:'henglish_recent_lessons_v2',
        review:null, playing:false, token:0, timer:null, activeIndex:-1,cursor:0,loop:false, reviewRate:1, playMessage:'',resumeAt:null, settingsTab:'appearance',
        scrolls:{}, lessonFilters:{},
        icon(n,size=20){return (0,__hsDeps.renderSvgIcon)(n,{width:size,height:size});},
        key(c,l){return encodeURIComponent(JSON.stringify([c,l]));},
        parse(v){try{return JSON.parse(decodeURIComponent(v));}catch(_){return [];}},
        lookup(c,l){const course=__hsDeps.AppState.data.courses.find(x=>x.id===c),lesson=course?.lessons.find(x=>x.id===l);return course&&lesson?{course,lesson}:null;},
        readHistory(){const a=__hsDeps.StorageService.read(this.historyKey,[]);return Array.isArray(a)?a:[];},
        classify(sent,checked){
          const c=checked?.[sent.id];
          if(!c||(!c.checkedOnce&&!c.result&&!c.revealed&&!c.everRevealed&&typeof c.accuracy!=='number'))return 'unattempted';
          if(c.everRevealed||c.revealed)return 'revealed';
          if(c.firstAccuracy===100&&!(Number(c.firstHintsUsed??c.hintsUsed)>0))return 'first';
          if(c.result?.isPerfect||c.accuracy===100)return 'fixed';
          return 'wrong';
        },
        statusText(k){return {first:'Đúng lần đầu',fixed:'Đúng sau khi sửa',revealed:'Đã xem đáp án',wrong:'Chưa đúng',unattempted:'Chưa làm'}[k]||'Chưa làm';},
        summarize(s){
          const stats={first:0,fixed:0,revealed:0,wrong:0,unattempted:0,total:s.sentences.length,acc:null,listen:0,checked:0,seconds:Math.max(0,Number(s.elapsedTime)||0)};
          let acc=0;for(const x of s.sentences){stats[this.classify(x,s.checked)]++;const c=s.checked[x.id];if(c&&Number.isFinite(c.accuracy)){acc+=c.accuracy;stats.checked++;}stats.listen+=Number(c?.replayCount)||0;}
          stats.acc=stats.checked?Math.round(acc/stats.checked):null;stats.need=stats.total-stats.first;return stats;
        },
        record(s){
          if(!s.sentences.length)return;
          const stats=this.summarize(s);const id=String(s.startedAt||Date.now())+'|'+(s.lessonId||s.mode);
          const row={id,courseId:s.courseId,lessonId:s.lessonId,mode:s.mode,at:Date.now(),...stats};
          const rows=this.readHistory().filter(x=>x.id!==id);rows.unshift(row);__hsDeps.StorageService.write(this.historyKey,rows.slice(0,300));
          if(s.courseId&&s.lessonId)this.touch(s.courseId,s.lessonId);
        },
        touch(c,l){if(!this.lookup(c,l))return;const old=__hsDeps.StorageService.read(this.recentKey,[]);const rows=(Array.isArray(old)?old:[]).filter(x=>x.courseId!==c||x.lessonId!==l);rows.unshift({courseId:c,lessonId:l,at:Date.now()});__hsDeps.StorageService.write(this.recentKey,rows.slice(0,30));},
        recentHTML(){
          let rows=__hsDeps.StorageService.read(this.recentKey,[]);if(!Array.isArray(rows))rows=[];
          // Existing learners get a recent list from already recorded progress, without invented attempts.
          const seen=new Set(rows.map(x=>this.key(x.courseId,x.lessonId)));
          for(const c of __hsDeps.AppState.data.courses)for(const l of c.lessons){const k=this.key(c.id,l.id);if(seen.has(k))continue;const at=l.sentences.reduce((t,s)=>Math.max(t,Date.parse(__hsDeps.AppState.progress[s.id]?.lastStudiedAt||'')||0),0);if(at)rows.push({courseId:c.id,lessonId:l.id,at});}
          rows=rows.filter(x=>this.lookup(x.courseId,x.lessonId)).sort((a,b)=>b.at-a.at).slice(0,3);
          if(!rows.length)return '';
          return '<section class="study-section hen2-recent"><div class="study-section-head"><h2>Học gần đây</h2></div><div class="hen2-recent-grid">'+rows.map(x=>{const {course,lesson}=this.lookup(x.courseId,x.lessonId),st=__hsDeps.UIEngine.getLessonStats(lesson),state=this.lessonState(course,lesson,st),k=this.key(course.id,lesson.id);return '<article class="hen2-recent-item"><div class="hen2-art hen2-art-'+this.artIndex(course)+'" aria-hidden="true"></div><div class="hen2-grow"><small>'+(0,__hsDeps.escapeHtml)(course.name)+'</small><strong>'+(0,__hsDeps.escapeHtml)(lesson.name)+'</strong><div class="bar"><i style="width:'+st.pct+'%"></i></div><div class="hen2-recent-actions"><button class="btn btn-outline btn-sm" data-hen2-review="'+k+'">Review</button><button class="btn btn-primary btn-sm" data-start-lesson="'+(0,__hsDeps.escapeHtml)(course.id)+'|'+(0,__hsDeps.escapeHtml)(lesson.id)+'|'+(state.finished?'0':'1')+'">'+(state.finished?'Làm lại':'Tiếp tục')+'</button></div></div></article>';}).join('')+'</div></section>';
        },
        artIndex(c){const n=String(c?.name||'');if(/TOEIC/i.test(n))return /ONE PERSON/i.test(n)?1:/MANY PEOPLE/i.test(n)?3:0;if(/IELTS/i.test(n))return 2;return __hsDeps.CourseArt.pick(c?.id||'')%4;},
        lessonState(c,l,st,history){
          const done=st.pct>=100&&st.total>0,attempted=l.sentences.some(x=>__hsDeps.AppState.progress[x.id]?.attempts),allAttempted=l.sentences.length>0&&l.sentences.every(x=>__hsDeps.AppState.progress[x.id]?.attempts);
          const finished=done||allAttempted||(history||this.readHistory()).some(x=>x.courseId===c.id&&x.lessonId===l.id&&x.mode==='lesson'&&x.total>0&&x.unattempted===0);
          const active=finished||attempted||!!__hsDeps.StorageService.loadLessonDraft(c.id,l.id);
          return {done,finished,active,status:finished?'completed':active?'learning':'unstarted'};
        },
        historyHTML(courseId,lessonId){
          const rows=this.readHistory().filter(x=>x.courseId===courseId&&x.lessonId===lessonId&&x.mode==='lesson').slice(0,8).reverse();
          if(!rows.length)return '<section class="hen2-panel"><h3>Lịch sử luyện tập</h3><p class="hen2-muted">Kết quả từng phiên sẽ xuất hiện sau khi bạn hoàn thành bài luyện từ bản này.</p></section>';
          return '<section class="hen2-panel hen2-history"><div class="hen2-section-title"><h3>Lịch sử luyện tập</h3><span>'+rows.length+' phiên gần nhất</span></div><div class="hen2-history-chart" role="list" aria-label="Độ chính xác qua các phiên">'+rows.map((x,i)=>'<div role="listitem" class="hen2-chart-col"><strong>'+(x.acc==null?'-':Math.max(0,Math.min(100,Number(x.acc)||0))+'%')+'</strong><div class="hen2-chart-track"><i style="height:'+Math.max(0,Math.min(100,Number(x.acc)||0))+'%"></i></div><small>'+new Date(x.at).toLocaleDateString('vi-VN',{day:'numeric',month:'numeric'})+'</small></div>').join('')+'</div><div class="hen2-history-list">'+rows.slice().reverse().slice(0,3).map(x=>'<div><span>'+new Date(x.at).toLocaleString('vi-VN',{dateStyle:'short',timeStyle:'short'})+'</span><span>'+(Number(x.first)||0)+'/'+(Number(x.total)||0)+' đúng lần đầu</span><strong>'+(x.acc==null?'-':Math.max(0,Math.min(100,Number(x.acc)||0))+'%')+'</strong></div>').join('')+'</div></section>';
        },
        board(id,icon,title,desc,tone,extra=''){return '<button type="button" class="hen2-action '+tone+'" '+(id?'id="'+id+'" ':'')+extra+'><span class="hen2-action-icon">'+this.icon(icon,23)+'</span><span class="hen2-grow"><strong>'+(0,__hsDeps.escapeHtml)(title)+'</strong><small>'+(0,__hsDeps.escapeHtml)(desc)+'</small></span>'+this.icon('arrow-right',18)+'</button>';},
        result(){
          const s=__hsDeps.AppState.session,st=this.summarize(s),c=this.lookup(s.courseId,s.lessonId);
          const next=c&&c.course.lessons[c.course.lessons.indexOf(c.lesson)+1], pct=st.acc==null?0:Math.min(100,Math.max(0,st.acc));
          const suggested=st.unattempted>0?'Hoàn thành các câu chưa làm trước khi chuyển bài.':st.need>0?'Ôn lại '+st.need+' câu chưa thành thạo để củng cố kỹ năng nghe.':next?'Bạn đã sẵn sàng cho bài tiếp theo.':'Bạn đã hoàn thành bài luyện. Hãy ôn lại để ghi nhớ lâu hơn.';
          const statusKeys=['first','fixed','revealed','wrong','unattempted'];
          const colors={first:'var(--p)',fixed:'#C3A25E',revealed:'#9A88B8',wrong:'#C38172',unattempted:'var(--line)'};
          const freq={};for(const x of s.sentences){const w=s.checked[x.id]?.result?.wrongWords;if(Array.isArray(w))for(const word of w)if(word)freq[String(word).toLowerCase()]=(freq[String(word).toLowerCase()]||0)+1;}
          return '<div class="hen2-results"><div class="hen2-result-hero"><div class="hen2-result-main"><span class="hen2-result-tag">'+this.icon('check-circle-2',18)+' Kết thúc phiên học</span><h1>'+(0,__hsDeps.escapeHtml)(s.title)+'</h1><p>'+(0,__hsDeps.escapeHtml)(s.subtitle||'Dictation')+'</p><div class="hen2-recommend"><span>'+this.icon('compass',20)+'</span><div><strong>Gợi ý bước tiếp theo</strong><p>'+(0,__hsDeps.escapeHtml)(suggested)+'</p></div></div></div><div class="hen2-score"><div class="hen2-score-ring" style="--pct:'+pct+'%"><strong>'+(st.acc==null?'-':st.acc+'%')+'</strong><small>Độ chính xác</small></div><span>'+st.checked+'/'+st.total+' câu đã chấm</span></div><div class="hen2-hero-art hen2-art hen2-art-0" aria-hidden="true"></div></div>'+
          '<div class="hen2-stat-grid">'+[['target','Đúng lần đầu',st.first+'/'+st.total],['clock','Thời gian',(0,__hsDeps.formatDuration)(st.seconds)],['headphones','Lượt nghe lại',st.listen],['rotate-ccw','Cần củng cố',st.need]].map(([i,l,v])=>'<div class="hen2-stat">'+this.icon(i,22)+'<span>'+l+'</span><strong>'+v+'</strong></div>').join('')+'</div>'+
          '<section class="hen2-panel"><div class="hen2-section-title"><h3>Phân bố kết quả</h3><span>'+st.total+' câu</span></div><div class="hen2-stack" role="img" aria-label="'+statusKeys.map(k=>this.statusText(k)+': '+st[k]).join(', ')+'">'+statusKeys.filter(k=>st[k]).map(k=>'<i style="width:'+(st.total?st[k]/st.total*100:0)+'%;background:'+colors[k]+'"></i>').join('')+'</div><div class="hen2-legend">'+statusKeys.map(k=>'<span><i style="background:'+colors[k]+'"></i>'+this.statusText(k)+' <strong>'+st[k]+'</strong></span>').join('')+'</div>'+(Object.keys(freq).length?'<div class="hen2-wrong"><strong>Từ cần chú ý</strong><div>'+Object.entries(freq).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([word,n])=>'<button class="vocab-action-btn" data-speak-word="'+(0,__hsDeps.escapeHtml)(word)+'">'+this.icon('volume-2',15)+' '+(0,__hsDeps.escapeHtml)(word)+' ('+n+')</button>').join('')+'</div></div>':'')+'</section>'+
          '<section><div class="hen2-section-title"><h2>Bước học tiếp theo</h2></div><div class="hen2-action-grid">'+
          (st.need?this.board('res-review-wrong-btn','rotate-ccw','Luyện câu cần củng cố',st.need+' câu chưa đúng lần đầu','sand'):'')+
          (st.unattempted?this.board('','play-circle','Luyện câu chưa làm',st.unattempted+' câu chưa kiểm tra','sage','data-hen2-unattempted'):'')+
          this.board('','book-open','Review bài học','Transcript, ngữ pháp & từ vựng','sage','data-hen2-review-result')+
          this.board('hen-result-vocab','layers','Flashcards','Ôn từ vựng của phiên vừa học','blue')+
          this.board('','headphones','Listening Playlist','Nghe liên tục theo thứ tự','plum','data-hen2-play-result')+
          this.board('res-retry-lesson-btn','refresh-cw','Làm lại bài học','Bắt đầu một phiên luyện mới','plain')+'</div></section>'+
          (c?this.historyHTML(s.courseId,s.lessonId):'')+
          '<footer class="hen2-result-footer"><button class="btn btn-outline" data-hen2-back>'+this.icon('arrow-left',16)+' Về danh sách bài</button>'+(next?'<button class="btn btn-primary" data-start-lesson="'+(0,__hsDeps.escapeHtml)(s.courseId)+'|'+(0,__hsDeps.escapeHtml)(next.id)+'|1">Bài tiếp theo '+this.icon('arrow-right',17)+'</button>':'<button class="btn btn-primary" data-route="courses">Khám phá khóa học</button>')+'</footer></div>';
        },
        remember(){
          const v=__hsDeps.AppState.currentView;
          if(v==='courses'||v==='course-detail'||v==='home'){
            const k=v==='course-detail'?'lesson:'+__hsDeps.AppState.currentCourse?.id:v;
            this.scrolls[k]=window.scrollY||document.getElementById('main-content')?.scrollTop||0;
            if(v==='course-detail'&&__hsDeps.AppState.currentCourse)this.lessonFilters[__hsDeps.AppState.currentCourse.id]={search:__hsDeps.AppState.lessonSearch,filter:__hsDeps.AppState.courseFilter,sort:__hsDeps.AppState.courseSort,layout:__hsDeps.StudyUI.lessonLayout};
          }
        },
        restoreScroll(){
          const v=__hsDeps.AppState.currentView,k=v==='course-detail'?'lesson:'+__hsDeps.AppState.currentCourse?.id:v;
          if(v==='courses'||v==='course-detail'||v==='home'){const y=this.scrolls[k]||0;requestAnimationFrame(()=>{if(__hsDeps.AppState.currentView===v){window.scrollTo({top:y,behavior:'auto'});const m=document.getElementById('main-content');if(m&&m.scrollHeight>m.clientHeight)m.scrollTop=y;}});}
        },
        open(c,l,preview=false){
          const meta=this.lookup(c,l);if(!meta){(0,__hsDeps.showToast)('Bài học không khả dụng','Hãy kiểm tra quyền truy cập lớp.','warning');return;}
          this.remember();this.stop();this.cursor=0;this.loop=false;this.review={courseId:c,lessonId:l,ids:meta.lesson.sentences.map(x=>x.id),tab:preview?'preview':'all',en:true,vi:false,page:0,back:['home','learning-roadmap'].includes(__hsDeps.AppState.currentView)?__hsDeps.AppState.currentView:'course-detail',checked:null};if(!preview)this.touch(c,l);
          __hsDeps.Router.navigate('lesson-review');
        },
        openResult(play=false){
          const s=__hsDeps.AppState.session;this.stop();this.cursor=0;this.loop=false;this.review={courseId:s.courseId,lessonId:s.lessonId,ids:s.sentences.map(x=>x.id),checked:s.checked,tab:'all',en:!play,vi:false,page:0,back:'results'};__hsDeps.Router.navigate('lesson-review');if(play)this.playAll();
        },
        entries(){
          const r=this.review;if(!r)return [];if(r.courseId&&r.lessonId&&!this.lookup(r.courseId,r.lessonId))return [];
          return r.ids.map((id,i)=>({sent:(0,__hsDeps.findSentenceMeta)(id)?.sentence,i})).filter(x=>x.sent);
        },
        status(x){const r=this.review;if(r.checked)return this.classify(x.sent,r.checked);const p=__hsDeps.AppState.progress[x.sent.id];if(!p||!p.attempts)return 'unattempted';if(p.revealedAnswer)return 'revealed';if(p.firstAttemptAccuracy===100&&!p.assisted)return 'first';if(p.isCompleted)return 'fixed';return 'wrong';},
        filtered(){return this.entries().filter(x=>this.review.tab!=='weak'||['wrong','revealed','fixed'].includes(this.status(x)));},
        groups(entries){
          const groups=[];for(const x of entries){const src=x.sent._henReview;const key=src?src.id:'single:'+x.i;let g=groups.at(-1);if(!g||g.key!==key){g={key,meta:src,list:[]};groups.push(g);}g.list.push(x);}return groups;
        },
        reviewHTML(){
          const r=this.review,all=this.entries();if(!r||!all.length)return '<div class="hen2-panel"><h2>Bài học không còn khả dụng</h2><p>Vui lòng mở khóa học phù hợp hoặc xác minh lại lớp.</p><button class="btn btn-outline" data-hen2-back>Quay lại</button></div>';
          const meta=this.lookup(r.courseId,r.lessonId),name=r.title||meta?.lesson.name||__hsDeps.AppState.session.title||'Review bài luyện',sub=meta?.course.name||'Dictation';
          const st=meta?__hsDeps.UIEngine.getLessonStats(meta.lesson):null;
          const tabs=[['all','Transcript'],['weak','Câu cần ôn'],['grammar','Grammar'],['vocab','Vocabulary'],['history','Lịch sử']];
          const controls='<div class="hen2-review-controls"><div class="h322-play-controls"><button class="btn btn-primary" data-hen2-play>'+this.icon(this.playing?'square':'play',17)+' '+(this.playing?'Dừng nghe':this.resumeAt!==null?'Nghe tiếp':'Nghe liên tục')+'</button><button class="icon-btn" data-hen2-skip="-1" aria-label="Câu trước" title="Câu trước">'+this.icon('skip-back',17)+'</button><button class="icon-btn" data-hen2-skip="1" aria-label="Câu sau" title="Câu sau">'+this.icon('skip-forward',17)+'</button><button class="btn btn-outline btn-sm '+(this.loop?'active':'')+'" aria-pressed="'+this.loop+'" data-hen2-loop>'+this.icon('repeat',16)+' Lặp</button></div><div class="h322-review-options"><button class="btn btn-outline" data-hen2-en aria-pressed="'+r.en+'">'+this.icon(r.en?'eye-off':'eye',16)+' '+(r.en?'Ẩn':'Hiện')+' tiếng Anh</button><button class="btn btn-outline" data-hen2-vi aria-pressed="'+r.vi+'">'+this.icon(r.vi?'eye-off':'eye',16)+' '+(r.vi?'Ẩn':'Hiện')+' tiếng Việt</button><label class="hen2-rate">Tốc độ <select id="hen2-rate" class="select-input">'+[.75,.85,1,1.1,1.25].map(v=>'<option value="'+v+'" '+(this.reviewRate===v?'selected':'')+'>'+v+'×</option>').join('')+'</select></label></div><span id="hen2-play-status" class="hen2-muted" role="status">'+(0,__hsDeps.escapeHtml)(this.playMessage||'Sẵn sàng nghe')+'</span></div>';
          let body='';
          if(r.tab==='preview'){
            body='<div class="hen2-panel"><div class="hen2-preview"><div><h2>Trước khi bắt đầu</h2><p>'+all.length+' câu luyện nghe'+(st?' · '+st.pct+'% đã hoàn thành':'')+'</p><p>Luyện nghe bằng TTS, chép chính tả, xem ngữ pháp và từ vựng ở chế độ Review.</p><button class="btn btn-primary" data-start-lesson="'+(0,__hsDeps.escapeHtml)(r.courseId)+'|'+(0,__hsDeps.escapeHtml)(r.lessonId)+'|1">Bắt đầu / Tiếp tục '+this.icon('arrow-right',17)+'</button> <button class="btn btn-outline" data-hen2-tab="all">Xem transcript</button> <button class="btn btn-outline" data-hen2-play>'+this.icon('headphones',17)+' Nghe liên tục</button></div><div class="hen2-art hen2-art-1"></div></div></div>';
          }else if(r.tab==='history'){
            body=r.back==='personal-review'?__hsDeps.Hen3.insights():this.historyHTML(r.courseId,r.lessonId);
          }else if(r.tab==='vocab'){
            const words=new Map();for(const {sent} of all)for(const x of sent.vocab||[]){const gloss=(0,__hsDeps.splitVocabGloss)(x);if(!words.has(gloss.en))words.set(gloss.en,{...gloss,sent});}
            body='<div class="hen2-panel"><div class="hen2-section-title"><h3>'+words.size+' từ và cụm từ trọng tâm</h3><button class="btn btn-primary btn-sm" data-hen2-review-vocab>Học Flashcards</button></div><div class="hen2-vocab-grid">'+[...words.values()].map(w=>'<div class="hen2-word"><button class="icon-btn" data-speak-word="'+(0,__hsDeps.escapeHtml)(w.en)+'" aria-label="Nghe từ">'+this.icon('volume-2',18)+'</button><div><strong>'+(0,__hsDeps.escapeHtml)(w.en)+'</strong><p>'+(0,__hsDeps.escapeHtml)(w.vi||'')+'</p><small>'+(0,__hsDeps.escapeHtml)(w.sent.english)+'</small></div></div>').join('')+'</div></div>';
          }else if(r.tab==='grammar'){
            body='<div class="hen2-panel">'+(__hsDeps.AppState.settings.showGrammarAnalysis?all.map(({sent,i})=>'<article class="hen2-grammar"><small>Câu '+(i+1)+'</small><h3>'+(0,__hsDeps.escapeHtml)(sent.english)+'</h3>'+(__hsDeps.GrammarAnalysis.render(sent,new Set())||'<p class="hen2-muted">Chưa có phân tích ngữ pháp cho câu này.</p>')+(sent.grammarNote?'<p>'+(0,__hsDeps.escapeHtml)(sent.grammarNote)+'</p>':'')+'</article>').join(''):'<p>Phân tích ngữ pháp đang tắt trong Cài đặt.</p><button class="btn btn-outline" data-route="settings">Mở cài đặt</button>')+'</div>';
          }else{
            const groups=this.groups(this.filtered()),per=8,pages=Math.max(1,Math.ceil(groups.length/per));r.page=Math.max(0,Math.min(pages-1,r.page));
            body=controls+'<div class="hen2-review-groups">'+groups.slice(r.page*per,(r.page+1)*per).map(g=>{
              const img=g.meta?.mode==='part1'?(0,__hsDeps.normalizeImageUrl)(g.list[0].sent.image):(!g.meta?(0,__hsDeps.normalizeImageUrl)(g.list[0].sent.image):'');
              const rows=g.list.map(({sent,i})=>{const label=g.meta?(g.meta.mode==='part2'?['Question','A','B','C'][sent._henReview.order]:['A','B','C','D'][sent._henReview.order]):String(i+1);return '<article class="hen2-review-row '+(this.activeIndex===i?'is-playing':'')+'" data-hen2-row="'+i+'"><span class="hen2-row-label">'+label+'</span><button class="icon-btn" data-hen2-speak="'+i+'" aria-label="Nghe câu '+(i+1)+'">'+this.icon('volume-2',19)+'</button><div class="hen2-grow"><div class="hen2-review-en" '+(r.en?'':'hidden')+'>'+(0,__hsDeps.escapeHtml)(sent.english)+'</div><div class="hen2-review-vi" '+(r.vi?'':'hidden')+'>'+(0,__hsDeps.escapeHtml)(sent.vietnamese||'')+'</div><span class="hen2-masked" '+(r.en||r.vi?'hidden':'')+'>Nghe và tự đối chiếu</span><div class="h3-review-rating">'+__hsDeps.Hen3.rating(sent.id)+'</div></div>'+__hsDeps.Hen3.bookmark(sent.id)+'<button type="button" class="icon-btn" data-h5-note-sentence="'+(0,__hsDeps.escapeHtml)(sent.id)+'" aria-label="Ghi chú câu">'+__hsDeps.Hen3.icon('edit-3',16)+'</button><span class="hen2-row-status '+this.status({sent})+'">'+this.statusText(this.status({sent}))+'</span></article>';}).join('');
              return '<section class="hen2-panel hen2-review-group '+(img?'with-photo':'')+'">'+(img?'<div class="hen2-review-photo"><img src="'+(0,__hsDeps.escapeHtml)(img)+'" loading="lazy" alt="Ảnh bài nghe" data-lightbox-src="'+(0,__hsDeps.escapeHtml)(img)+'" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><p hidden class="hen2-muted">Ảnh chưa tải được</p></div>':'')+'<div class="hen2-group-body">'+rows+'</div></section>';}).join('')+'</div>'+(!groups.length?'<div class="hen2-panel">Chưa có câu cần ôn trong bài này.</div>':'')+(pages>1?'<div class="hen2-pagination"><button class="btn btn-outline" data-hen2-page="-1" '+(!r.page?'disabled':'')+'>Trang trước</button><span>'+ (r.page+1)+' / '+pages+'</span><button class="btn btn-outline" data-hen2-page="1" '+(r.page===pages-1?'disabled':'')+'>Trang sau</button></div>':'');
          }
          return '<div class="hen2-review"><div class="hen2-review-head"><div><button class="btn btn-outline btn-sm" data-hen2-back>'+this.icon('arrow-left',16)+' Quay lại</button><p class="hen2-muted">'+(0,__hsDeps.escapeHtml)(sub)+'</p><h1>'+(0,__hsDeps.escapeHtml)(name)+'</h1><span>'+all.length+' câu · '+(r.tab==='preview'?'Xem trước':'Review không tính điểm')+'</span></div><div class="hen2-art hen2-art-2"></div></div><div class="hen2-tabs" role="group" aria-label="Nội dung review">'+tabs.map(([k,l])=>'<button class="'+(r.tab===k?'active':'')+'" aria-pressed="'+(r.tab===k)+'" data-hen2-tab="'+k+'">'+l+'</button>').join('')+'</div>'+body+'</div>';
        },
        stop(){this.token++;this.playing=false;clearTimeout(this.timer);this.timer=null;this.activeIndex=-1;this.playMessage='';this.resumeAt=null;__hsDeps.ReviewPlayback.cancel('hen2');__hsDeps.AudioEngine.stop();},
        updatePlayer(){
          const el=document.querySelector('[data-hen2-play]');if(el)el.innerHTML=this.icon(this.playing?'square':'play',17)+' '+(this.playing?'Dừng nghe':this.resumeAt!==null?'Nghe tiếp':'Nghe liên tục');
          const status=document.getElementById('hen2-play-status');if(status)status.textContent=this.playMessage||'Sẵn sàng nghe';
          document.querySelectorAll('[data-hen2-row]').forEach(x=>x.classList.toggle('is-playing',Number(x.dataset.hen2Row)===this.activeIndex));
        },
        speakOne(i){
          this.stop();const x=this.entries().find(x=>x.i===i);if(!x)return;
          this.activeIndex=i;this.cursor=i;this.playMessage='Đang phát câu '+(i+1);this.updatePlayer();const token=this.token;
          __hsDeps.ReviewPlayback.play('hen2',x.sent,{rate:this.reviewRate,onError:()=>{if(token===this.token){this.stop();this.playMessage='Chưa phát được câu '+(i+1)+'. Hãy thử lại.';this.updatePlayer();}},onEnded:()=>{if(token===this.token){this.activeIndex=-1;this.playMessage='';this.updatePlayer();}}});
        },
        playAll(){
          if(this.playing){const resume=this.cursor;this.stop();this.resumeAt=resume;this.playMessage='Đã dừng · có thể nghe tiếp';this.updatePlayer();return;}
          const resume=this.resumeAt;this.stop();if(!this.review)return;
          this.review.tab=['all','weak'].includes(this.review.tab)?this.review.tab:'all';
          const list=this.filtered();if(!list.length){__hsDeps.UIEngine.render();return;}
          const groups=this.groups(list),pages=new Map();groups.forEach((g,j)=>g.list.forEach(x=>pages.set(x.i,Math.floor(j/8))));
          const token=this.token;let pos=resume===null?0:Math.max(0,list.findIndex(x=>x.i===resume));
          this.playing=true;this.review.page=pages.get(list[pos].i)||0;this.playMessage='Chuẩn bị nghe '+list.length+' câu';__hsDeps.UIEngine.render();
          const step=()=>{
            if(token!==this.token||__hsDeps.AppState.currentView!=='lesson-review')return;
            if(pos>=list.length){
              if(this.loop)pos=0;else{this.stop();this.playMessage='Đã nghe hết '+list.length+'/'+list.length+' câu';this.updatePlayer();return;}
            }
            const x=list[pos];this.activeIndex=x.i;this.cursor=x.i;
            this.playMessage='Đang phát '+(pos+1)+'/'+list.length+' câu';
            const p=pages.get(x.i)||0;if(p!==this.review.page){this.review.page=p;__hsDeps.UIEngine.render();}
            this.updatePlayer();
            (0,__hsDeps.followPlaybackRow)(document.querySelector('[data-hen2-row="'+x.i+'"]'),()=>token===this.token&&this.playing&&this.activeIndex===x.i);
            __hsDeps.ReviewPlayback.play('hen2',x.sent,{rate:this.reviewRate,
              onEnded:()=>{if(token!==this.token)return;pos++;this.timer=setTimeout(step,Math.max(350,Number(__hsDeps.AppState.settings.repeatDelayMs)||650));},
              onError:reason=>{if(token!==this.token)return;
                this.stop();this.resumeAt=x.i;this.playMessage=reason==='empty'?'Câu '+(x.i+1)+' chưa có nội dung tiếng Anh.':'Chưa phát được câu '+(x.i+1)+'. Nhấn Nghe tiếp để thử lại.';this.updatePlayer();
              }
            });
          };step();
        },
        back(){const r=this.review;this.stop();if(__hsDeps.AppState.currentView==='lesson-review'&&r?.back==='results'){__hsDeps.Router.navigate('results');return;}if(__hsDeps.AppState.currentView==='lesson-review'&&['home','learning-roadmap'].includes(r?.back)){__hsDeps.Router.navigate(r.back);return;}const c=(__hsDeps.AppState.currentView==='lesson-review'?r?.courseId:__hsDeps.AppState.session.courseId)||__hsDeps.AppState.currentCourse?.id;if(c&&__hsDeps.AppState.data.courses.some(x=>x.id===c))__hsDeps.Router.navigate('course-detail',{courseId:c});else __hsDeps.Router.navigate('courses');},
        lessonPage(){
          const course=__hsDeps.AppState.currentCourse;if(!course)return __hsDeps.StudyUI.catalog();
          const q=(0,__hsDeps.henSearch)(__hsDeps.AppState.lessonSearch),filter=__hsDeps.AppState.courseFilter||'all',sort=__hsDeps.AppState.courseSort||'sheet',cs=__hsDeps.UIEngine.getCourseStats(course);
          let history=this.readHistory(),rows=course.lessons.map((lesson,i)=>{const st=__hsDeps.UIEngine.getLessonStats(lesson);return {lesson,i,st,state:this.lessonState(course,lesson,st,history)};}).filter(x=>(!q||(0,__hsDeps.henSearch)(x.lesson.name).includes(q))&&(filter==='all'||x.state.status===filter));if(sort==='progress')rows.sort((a,b)=>b.st.pct-a.st.pct);
          return '<div class="hen2-lessons"><div class="hen2-course-head"><div><button class="btn btn-outline btn-sm" data-route="courses">'+this.icon('arrow-left',16)+' Khóa học</button><h1>'+(0,__hsDeps.escapeHtml)(course.name)+'</h1><p>'+course.lessons.length+' bài học · '+cs.completed+'/'+cs.total+' câu thành thạo</p><div class="hen2-course-progress"><div class="bar"><i style="width:'+cs.pct+'%"></i></div><strong>'+cs.pct+'%</strong></div></div><div class="hen2-art hen2-art-'+this.artIndex(course)+'"></div></div><div class="hen2-lessons-filters"><div class="hen2-tabs">'+[['all','Tất cả'],['unstarted','Chưa học'],['learning','Đang học'],['completed','Đã hoàn thành']].map(([k,l])=>'<button class="'+(filter===k?'active':'')+'" data-lesson-filter="'+k+'">'+l+'</button>').join('')+'</div><input id="lesson-search-input" class="text-input" type="search" placeholder="Tìm bài học..." value="'+(0,__hsDeps.escapeHtml)(__hsDeps.AppState.lessonSearch||'')+'"><select id="lesson-sort-select" class="select-input"><option value="sheet" '+(sort==='sheet'?'selected':'')+'>Thứ tự bài học</option><option value="progress" '+(sort==='progress'?'selected':'')+'>Theo tiến độ</option></select><div class="hen2-tabs"><button data-lesson-layout="trail" class="'+(__hsDeps.StudyUI.lessonLayout==='trail'?'active':'')+'">Thẻ</button><button data-lesson-layout="list" class="'+(__hsDeps.StudyUI.lessonLayout==='list'?'active':'')+'">Danh sách</button></div></div>'+
          '<div class="hen2-lesson-grid '+(__hsDeps.StudyUI.lessonLayout==='list'?'is-list':'')+'">'+rows.map(({lesson,i,st,state})=>{const {done,active,finished}=state,k=this.key(course.id,lesson.id);return '<article class="hen2-lesson-card '+(done?'is-done':active?'in-progress':'')+'"><div class="hen2-lesson-top"><span class="hen2-lesson-num">'+(done?this.icon('check',20):String(i+1).padStart(2,'0'))+'</span><span class="hen2-state">'+(done?'Đã thành thạo':finished?'Đã luyện · cần ôn':active?'Đang học':'Chưa học')+'</span></div><h3 class="h37-lesson-title">'+__hsDeps.Hen37.lessonIcon(lesson,i)+'<span>'+(0,__hsDeps.escapeHtml)(lesson.name)+'</span></h3><div class="hen2-course-progress"><div class="bar"><i style="width:'+st.pct+'%"></i></div><small>'+st.completed+'/'+st.total+' câu</small></div><div class="hen2-lesson-buttons"><button class="btn btn-outline btn-sm" '+(finished||active?'data-hen2-review':'data-hen2-preview')+'="'+k+'">'+this.icon(finished||active?'book-open':'eye',15)+' '+(finished||active?'Review':'Xem trước')+'</button><button class="btn btn-primary btn-sm" data-start-lesson="'+(0,__hsDeps.escapeHtml)(course.id)+'|'+(0,__hsDeps.escapeHtml)(lesson.id)+'|'+(finished?'0':'1')+'">'+(finished?'Làm lại':active?'Tiếp tục':'Bắt đầu')+' '+this.icon('arrow-right',15)+'</button></div></article>';}).join('')+'</div>'+(!rows.length?'<div class="hen2-panel">Không có bài phù hợp. <button class="btn btn-outline" data-empty-action="clear-lesson-filter">Bỏ lọc</button></div>':'')+'</div>';
        },
        navGrid(){
          const s=__hsDeps.AppState.session,limit=40,chunk=Math.floor(s.sentenceIndex/limit),start=chunk*limit,arr=s.sentences.slice(start,start+limit);
          return '<details class="hen2-nav-grid" '+(this.navOpen?'open':'')+'><summary>'+this.icon('grid',17)+' Điều hướng câu hỏi <span>'+ (s.sentenceIndex+1)+'/'+s.sentences.length+'</span></summary><div class="hen2-nav-cells">'+arr.map((x,i)=>{const idx=start+i,k=this.classify(x,s.checked);return '<button type="button" class="hen2-q '+k+(idx===s.sentenceIndex?' current':'')+'" data-hen2-jump="'+idx+'" aria-label="Câu '+(idx+1)+' · '+this.statusText(k)+'" title="'+this.statusText(k)+'">'+(idx+1)+'</button>';}).join('')+'</div><div class="hen2-nav-foot"><span>● Thành thạo · ◐ Cần ôn · ○ Chưa làm</span>'+(s.sentences.length>limit?'<button class="btn btn-outline btn-sm" id="hen2-all-questions">Tất cả câu</button>':'')+'</div></details>';
        },
        bind(){
          document.addEventListener('click',e=>{
            const t=e.target.closest('[data-hen2-review],[data-hen2-preview],[data-hen2-tab],[data-hen2-en],[data-hen2-vi],[data-hen2-play],[data-hen2-speak],[data-hen2-page],[data-hen2-back],[data-hen2-review-result],[data-hen2-play-result],[data-hen2-review-vocab],[data-hen2-loop],[data-hen2-skip],[data-hen2-setting],[data-hen2-jump],[data-hen2-unattempted],#hen2-all-questions');
            if(!t)return;
            if(t.hasAttribute('data-hen2-review')||t.hasAttribute('data-hen2-preview')){const preview=t.hasAttribute('data-hen2-preview');const [c,l]=this.parse(t.getAttribute(preview?'data-hen2-preview':'data-hen2-review'));this.open(c,l,preview);}
            else if(t.hasAttribute('data-hen2-back'))this.back();
            else if(t.hasAttribute('data-hen2-review-result'))this.openResult(false);
            else if(t.hasAttribute('data-hen2-play-result'))this.openResult(true);
            else if(t.hasAttribute('data-hen2-unattempted')){const s=__hsDeps.AppState.session;__hsDeps.DictationEngine.startSession({mode:'custom',title:'Câu chưa làm',subtitle:s.title,sentences:s.sentences.filter(x=>this.classify(x,s.checked)==='unattempted')});}
            else if(t.hasAttribute('data-hen2-setting')){this.settingsTab=t.dataset.hen2Setting;__hsDeps.UIEngine.render();}
            else if(t.hasAttribute('data-hen2-jump'))__hsDeps.DictationEngine.goToSentence(Number(t.dataset.hen2Jump));
            else if(t.id==='hen2-all-questions')__hsDeps.UIEngine.openDrawer();
            else if(this.review&&__hsDeps.AppState.currentView==='lesson-review'){
              if(t.hasAttribute('data-hen2-tab')){this.stop();this.review.tab=t.dataset.hen2Tab;this.review.page=0;__hsDeps.UIEngine.render();}
              else if(t.hasAttribute('data-hen2-en')||t.hasAttribute('data-hen2-vi')){const k=t.hasAttribute('data-hen2-en')?'en':'vi';this.review[k]=!this.review[k];document.querySelectorAll('.hen2-review-'+k).forEach(el=>el.hidden=!this.review[k]);document.querySelectorAll('.hen2-masked').forEach(el=>el.hidden=this.review.en||this.review.vi);t.setAttribute('aria-pressed',this.review[k]);t.innerHTML=this.icon(this.review[k]?'eye-off':'eye',16)+' '+(this.review[k]?'Ẩn':'Hiện')+' tiếng '+(k==='en'?'Anh':'Việt');}
              else if(t.hasAttribute('data-hen2-page')){this.stop();this.review.page+=Number(t.dataset.hen2Page);__hsDeps.UIEngine.render();}
              else if(t.hasAttribute('data-hen2-play'))this.playAll();
              else if(t.hasAttribute('data-hen2-loop')){this.loop=!this.loop;t.classList.toggle('active',this.loop);t.setAttribute('aria-pressed',String(this.loop));}
              else if(t.hasAttribute('data-hen2-skip')){const list=this.filtered(),i=list.findIndex(x=>x.i===this.cursor),x=list[Math.max(0,Math.min(list.length-1,i+Number(t.dataset.hen2Skip)))];if(x){this.review.page=Math.max(0,Math.floor(this.groups(list).findIndex(g=>g.list.some(y=>y.i===x.i))/8));this.stop();__hsDeps.UIEngine.render();this.speakOne(x.i);}}
              else if(t.hasAttribute('data-hen2-speak'))this.speakOne(Number(t.dataset.hen2Speak));
              else if(t.hasAttribute('data-hen2-review-vocab')){const ids=new Set(this.entries().map(x=>x.sent.id)),items=__hsDeps.VocabularyEngine.getAllSheetVocab().filter(x=>ids.has(x.sentenceId));if(!items.length){(0,__hsDeps.showToast)('Chưa có từ vựng','Bài học chưa có từ vựng trọng tâm.','warning');return;}const name=this.lookup(this.review.courseId,this.review.lessonId)?.lesson.name||'Review';this.stop();__hsDeps.Router.navigate('flashcards');__hsDeps.FlashcardEngine.openDeck('review:'+this.review.lessonId,name,'Từ vựng của bài học',items);}
            }
          });
          document.addEventListener('toggle',e=>{if(e.target.classList?.contains('hen2-nav-grid'))this.navOpen=e.target.open;},true);
          document.addEventListener('change',e=>{if(e.target.id==='hen2-rate')this.reviewRate=Number(e.target.value)||1;});
        }
      };
return Hen2;
}
