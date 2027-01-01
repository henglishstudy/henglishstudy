// Factory: initialization and patch order are controlled by main.js.
export default function createHen33(__hsDeps){
const Hen33={
        checkKey:'henglish_checkin_v1',tourKey:'henglish_walkthrough_v33',tourIndex:0,tourActive:false,tourTimer:null,tourFrame:null,priorFocus:null,
        icon(n,w=20){return __hsDeps.Hen3.icon(n,w);},
        dates(value){return [...new Set((Array.isArray(value)?value:[]).filter(x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&x<=(0,__hsDeps.todayISO)()))].sort().slice(-3000);},
        checked(){return this.dates(__hsDeps.StorageService.read(this.checkKey,[]));},
        checkIn(){const dates=this.checked(),today=(0,__hsDeps.todayISO)();if(dates.includes(today))return;__hsDeps.StorageService.write(this.checkKey,this.dates([...dates,today]));__hsDeps.UIEngine.render();(0,__hsDeps.showToast)('Đã điểm danh hôm nay','Bắt đầu một phiên học để ghi nhận tiến độ thực tế.');},
        streak(dates){const set=new Set(dates),today=__hsDeps.Hen5.date(0);let offset=set.has(today)?0:-1,n=0;while(set.has(__hsDeps.Hen5.date(offset))){n++;offset--;}return n;},
        week(){const now=new Date(),offset=-((now.getDay()+6)%7),set=new Set(this.checked());return Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()+offset+i);const iso=__hsDeps.Hen5.date(offset+i);return {iso,label:['T2','T3','T4','T5','T6','T7','CN'][i],day:d.getDate(),checked:set.has(iso),today:iso===(0,__hsDeps.todayISO)(),future:iso>(0,__hsDeps.todayISO)()};});},
        module(route,title,desc,detail,art,icon,tone,attr=''){
          return '<button type="button" class="h33-module h33-'+tone+'" '+(attr||'data-route="'+route+'"')+'><div class="h33-module-copy"><span class="h33-module-icon">'+this.icon(icon,20)+'</span><h3>'+(0,__hsDeps.escapeHtml)(title)+'</h3><p>'+(0,__hsDeps.escapeHtml)(desc)+'</p><span class="h33-module-meta">'+(0,__hsDeps.escapeHtml)(detail)+' '+this.icon('arrow-right',14)+'</span></div><div class="h33-module-art">'+__hsDeps.Hen4.image(art)+'</div></button>';
        },
        planRow(icon,title,desc,value,attr,done=false){
          return '<button class="h33-plan-row" '+attr+'><span class="h33-plan-icon">'+this.icon(icon,19)+'</span><span class="h33-plan-name"><strong>'+(0,__hsDeps.escapeHtml)(title)+'</strong><small>'+(0,__hsDeps.escapeHtml)(desc)+'</small></span><span class="h33-plan-value '+(done?'is-done':'')+'">'+(done?this.icon('check-circle-2',17):'')+(0,__hsDeps.escapeHtml)(value)+'</span>'+this.icon('chevron-right',17)+'</button>';
        },
        home(){
          const i=(n,w)=>this.icon(n,w),esc=__hsDeps.escapeHtml,now=new Date(),date=new Intl.DateTimeFormat('vi-VN',{weekday:'long',day:'numeric',month:'long'}).format(now);
          const profile=__hsDeps.Hen4.read(),first=profile?.name||'',h=now.getHours(),greet=h<12?'Chào buổi sáng':h<18?'Chào buổi chiều':'Chào buổi tối';
          const st=__hsDeps.StatisticsEngine.getSummary(),goal=Math.max(5,Number(__hsDeps.AppState.settings.dailyGoal)||20),pct=Math.min(100,Math.round(st.todayPracticed/goal*100)),due=__hsDeps.Hen3.dueRows().length,vocab=__hsDeps.FlashcardEngine.getDueCount(),saved=__hsDeps.ReviewEngine.getBookmarkSentenceIds().length;
          const courses=__hsDeps.AppState.data.courses||[],lessons=courses.flatMap(c=>c.lessons||[]),stats=lessons.map(l=>__hsDeps.UIEngine.getLessonStats(l)),done=stats.filter(x=>x.pct===100).length,visibleTotal=stats.reduce((n,x)=>n+(Number(x.total)||0),0),visibleDone=stats.reduce((n,x)=>n+(Number(x.completed)||0),0),completion=visibleTotal?Math.min(100,Math.round(visibleDone/visibleTotal*100)):0,testCount=(__hsDeps.AppState.data.tests||[]).length,next=__hsDeps.Hen3.next(),dates=this.checked(),checked=dates.includes((0,__hsDeps.todayISO)()),week=this.week(),streak=this.streak(dates),day=__hsDeps.Hen5.reportDay((0,__hsDeps.todayISO)()),minutes=profile?.minutes||25;
          const cards=[['courses','Dictation','Nghe và chép chính tả',courses.length+' khóa học',2,'headphones','mint'],['exercises','Practice Tests','Luyện đề theo mục tiêu',testCount+' bộ đề',1,'clipboard-list','sand'],['flashcards','Flashcards','Học và ôn từ vựng',vocab+' thẻ đến hạn',3,'layers','lilac'],['personal-review','Review Queue','Ôn câu cần nhớ',due+' câu đến hạn',0,'rotate-ccw','peach','data-h3-queue'],['focus','Focus Space','Tập trung đúng nhịp',day.focus+' phút hôm nay',4,'clock','blue'],['classes','Classes','Bài học và lớp của bạn',(__hsDeps.AppState.data.classes||[]).length+' lớp',5,'users','rose']];
          const weekHTML=week.map(x=>'<div class="h33-day '+(x.checked?'checked ':'')+(x.today?'today ':'')+(x.future?'future':'')+'" aria-label="'+esc(x.iso+(x.checked?' · đã điểm danh':x.today?' · hôm nay':' · chưa điểm danh'))+'"><span>'+x.label+'</span><b>'+x.day+'</b><span class="h33-day-mark">'+(x.checked?i('check',13):x.today?i('circle',10):'')+'</span></div>').join('');
          const plan=this.planRow('headphones','Luyện Dictation',st.todayPracticed+' / '+goal+' câu hôm nay',pct>=100?'Đạt mục tiêu':pct+'%',next.action==='data-route="continue"'&&pct<100?next.action:'data-route="courses"',pct>=100)
            +this.planRow('rotate-ccw','Ôn câu đến hạn',due?due+' câu đang chờ bạn':'Không có câu đến hạn',due?'Ôn ngay':'Mở Review','data-h3-queue')
            +this.planRow('layers','Ôn từ vựng',vocab?vocab+' thẻ cần ôn':'Không có thẻ đến hạn',vocab?'Ôn ngay':'Mở bộ thẻ','data-route="flashcards"')
            +this.planRow('clock','Phiên tập trung',day.focus+' / '+minutes+' phút Focus',day.focus>=minutes?'Đạt mục tiêu':'Bắt đầu','data-h4-focus',day.focus>=minutes);
          return '<div class="h33-home">'+__hsDeps.StudyUI.dataNotice()+
            '<header class="h33-greeting" data-h33-tour="welcome"><div class="h33-greet-main"><div class="h33-date">'+i('calendar',16)+' '+esc(date)+'</div><h1>'+esc(first?greet+', '+first+'!':greet+'!')+'</h1><p>'+esc(profile&&!profile.skipped?__hsDeps.Hen4.label(__hsDeps.Hen4.goals,profile.goal)+(profile.goalDetail?' · '+profile.goalDetail:''):'Sẵn sàng cho một buổi học tiếng Anh?')+'</p></div><div class="h33-greet-tools"><button class="btn btn-outline" data-h33-tour-start>'+i('info',17)+' Hướng dẫn</button><button class="btn btn-outline" data-h5-panel="profile" data-h33-tour="profile">'+__hsDeps.Hen5.avatarHTML('small')+' Hồ sơ</button></div></header>'+
            '<div class="h33-top-grid"><section class="h33-next" data-h33-tour="next"><div class="h33-next-copy"><span class="h33-subhead">'+i('play-circle',18)+' Tiếp nối hành trình</span><h2>'+esc(next.title)+'</h2><p>'+esc(next.sub)+'</p><div class="h33-next-actions"><button class="btn btn-primary" '+next.action+'>'+esc(next.label)+' '+i('arrow-right',17)+'</button><button class="btn btn-outline" data-h5-panel="quick">'+i('zap',16)+' Luyện nhanh</button></div></div><div class="h33-next-art">'+__hsDeps.Hen4.image(0,'',false)+'</div></section>'+
            '<section class="h33-week" data-h33-tour="checkin"><div class="h33-week-title"><div><span class="h33-subhead">'+i('flame',19)+' Chuỗi điểm danh</span><strong>'+streak+' <small>ngày</small></strong></div><span class="h33-week-count">'+week.filter(x=>x.checked).length+'/7 ngày tuần này</span></div><div class="h33-week-days">'+weekHTML+'</div><button class="btn '+(checked?'btn-outline':'btn-primary')+'" data-h33-checkin '+(checked?'disabled':'')+'>'+i(checked?'check-circle-2':'calendar',17)+' '+(checked?'Đã điểm danh':'Điểm danh hôm nay')+'</button><small>Chuỗi học thực tế: '+st.streak+' ngày</small></section></div>'+
            '<section class="h33-section" data-h33-tour="modules"><div class="h33-section-head"><h2>Không gian học tập</h2><button class="btn btn-outline btn-sm" data-h3-command>'+i('search',15)+' Tìm nhanh</button></div><div class="h33-module-grid">'+cards.map(x=>this.module(...x)).join('')+'</div></section>'+
            '<div class="h33-middle-grid"><section class="h33-panel h33-plan" data-h33-tour="plan"><div class="h33-section-head"><div><h2>Nhịp học hôm nay</h2><p>Tiến độ cập nhật từ hoạt động của bạn</p></div>'+i('target',23)+'</div><div class="h33-daily-progress"><div><strong>'+st.todayPracticed+' <small>/ '+goal+' câu</small></strong><span>'+pct+'%</span></div><div class="h3-progress"><i style="width:'+pct+'%"></i></div></div><div class="h33-plan-list">'+plan+'</div><button class="h33-textlink" data-h33-planner>'+i('calendar',16)+' Mở lịch và chỉnh mục tiêu '+i('arrow-down',16)+'</button></section>'+
            '<section class="h33-panel h33-road" data-h33-tour="roadmap"><div class="h33-section-head"><h2>Lộ trình của bạn</h2><button class="btn btn-outline btn-sm" data-route="courses">Khóa học '+i('arrow-right',14)+'</button></div><div class="h33-road-kpi"><div><strong>'+completion+'%</strong><small>Câu thành thạo</small></div><div><strong>'+done+'/'+lessons.length+'</strong><small>Bài thành thạo</small></div></div>'+__hsDeps.Hen3.roadmap()+'</section></div>'+
            '<section class="h33-shortcuts"><button data-route="my-library">'+i('bookmark',23)+'<span><strong>My Library</strong><small>'+saved+' câu đã lưu · ghi chú cá nhân</small></span>'+i('arrow-right',17)+'</button><button data-route="learning-report">'+i('bar-chart-3',23)+'<span><strong>Báo cáo học tập</strong><small>'+day.mins+' phút Dictation hôm nay</small></span>'+i('arrow-right',17)+'</button><button data-h5-panel="theme">'+i('palette',23)+'<span><strong>Theme Studio</strong><small>Cá nhân hóa không gian học</small></span>'+i('arrow-right',17)+'</button></section>'+
            __hsDeps.Hen2.recentHTML()+__hsDeps.Hen3.insights()+'<section class="h33-section" id="h33-planner"><div class="h33-section-head"><h2>Lịch học &amp; mục tiêu</h2></div><div class="board-primary-grid'+(__hsDeps.StudyPlanner.read().view==='month'?' is-month-view':'')+'">'+__hsDeps.StudyPlanner.weekBoard()+'<div class="board-side">'+__hsDeps.StudyPlanner.goalPanel(st,goal,pct)+__hsDeps.StudyPlanner.timerPanel()+'</div></div></section></div>';
        },
        guide:[
          ['welcome','Chào mừng đến không gian học','Hồ sơ học tập cá nhân hóa lời chào và gợi ý. Bạn có thể chỉnh tên, mục tiêu và giao diện bất cứ lúc nào.'],
          ['checkin','Điểm danh mỗi ngày','Nhấn Điểm danh để duy trì thói quen. Chuỗi điểm danh được lưu riêng với chuỗi ngày học thực tế.'],
          ['next','Tiếp tục từ đúng vị trí','Nút học tiếp đưa bạn về phiên đang dở hoặc bài phù hợp với mục tiêu. Luyện nhanh dành cho lúc chỉ có vài phút.'],
          ['modules','Chọn cách học của bạn','Dictation, Practice Tests, Flashcards, Review Queue, Focus Space và Classes đều mở trực tiếp từ đây.'],
          ['plan','Theo dõi hoạt động hôm nay','Số câu đã luyện, từ đến hạn và phút Focus được cập nhật từ dữ liệu học; bạn cũng có thể lập lịch riêng.'],
          ['roadmap','Nhìn thấy tiến bộ của mình','Chọn khóa học để xem các bài và mức độ thành thạo. Hồ sơ, sổ tay và báo cáo vẫn ở menu điều hướng.']
        ],
        modalOpen(){return !!document.querySelector('dialog[open]');},
        schedule(){
          if(this.tourActive||this.tourTimer||__hsDeps.AppState.currentView!=='home'||__hsDeps.AppState.data.source==='loading'||!__hsDeps.Hen4.read()?.done||__hsDeps.StorageService.read(this.tourKey,false))return;
          this.tourTimer=setTimeout(()=>{this.tourTimer=null;if(!this.modalOpen()&&__hsDeps.AppState.currentView==='home'&&__hsDeps.Hen4.read()?.done&&!__hsDeps.StorageService.read(this.tourKey,false))this.start();},450);
        },
        start(){
          if(this.modalOpen()||__hsDeps.AppState.currentView!=='home'||!document.querySelector('[data-h33-tour="welcome"]'))return;
          if(this.tourActive)this.end(false);
          this.tourActive=true;this.tourIndex=0;this.priorFocus=document.activeElement;
          const overlay=document.createElement('div');overlay.id='h33-tour';overlay.innerHTML='<div class="h33-tour-shade"></div><div class="h33-tour-ring" aria-hidden="true"></div><section class="h33-tour-card" role="dialog" aria-modal="true" aria-labelledby="h33-tour-title" tabindex="-1"></section>';document.body.appendChild(overlay);
          const app=document.getElementById('app');this.wasInert=!!app?.inert;if(app)app.inert=true;
          this.scrollStep();
        },
        scrollStep(){
          if(!this.tourActive)return;
          const step=this.guide[this.tourIndex],target=document.querySelector('[data-h33-tour="'+step[0]+'"]');if(!target){this.end(false);return;}
          target.scrollIntoView({block:'center',behavior:'instant'});this.drawTour();
        },
        drawTour(repositionOnly=false){
          if(!this.tourActive)return;
          const overlay=document.getElementById('h33-tour'),step=this.guide[this.tourIndex],target=document.querySelector('[data-h33-tour="'+step[0]+'"]');
          if(!overlay||!target||__hsDeps.AppState.currentView!=='home'){this.end(false);return;}
          const card=overlay.querySelector('.h33-tour-card'),ring=overlay.querySelector('.h33-tour-ring');
          if(!repositionOnly){card.innerHTML='<div class="h33-tour-top"><span>Hướng dẫn '+(this.tourIndex+1)+' / '+this.guide.length+'</span><button type="button" class="icon-btn" aria-label="Đóng hướng dẫn" data-h33-tour-end>'+this.icon('x',18)+'</button></div><div class="h33-tour-steps" aria-hidden="true">'+this.guide.map((_,j)=>'<i class="'+(j<=this.tourIndex?'active':'')+'"></i>').join('')+'</div><h2 id="h33-tour-title">'+(0,__hsDeps.escapeHtml)(step[1])+'</h2><p>'+(0,__hsDeps.escapeHtml)(step[2])+'</p><div class="h33-tour-actions"><button type="button" class="btn btn-outline btn-sm" data-h33-tour-end>Bỏ qua</button>'+(this.tourIndex?'<button type="button" class="btn btn-outline btn-sm" data-h33-tour-prev>Quay lại</button>':'')+'<button type="button" class="btn btn-primary" data-h33-tour-next>'+ (this.tourIndex===this.guide.length-1?'Bắt đầu học':'Tiếp theo')+' '+this.icon('arrow-right',16)+'</button></div>';card.focus({preventScroll:true});}
          const r=target.getBoundingClientRect(),vw=document.documentElement.clientWidth,vh=window.innerHeight,top=Math.max(5,r.top-5),left=Math.max(5,r.left-5),right=Math.min(vw-5,r.right+5),bottom=Math.min(vh-5,r.bottom+5);
          if(right<=left||bottom<=top){ring.style.display='none';overlay.classList.add('no-hole');}else{ring.style.display='block';overlay.classList.remove('no-hole');Object.assign(ring.style,{left:left+'px',top:top+'px',width:(right-left)+'px',height:(bottom-top)+'px'});}
          const w=card.offsetWidth,h=card.offsetHeight,below=bottom+12,above=top-h-12,x=Math.min(vw-w-10,Math.max(10,left+(right-left-w)/2)),y=below+h<=vh-10?below:above>=10?above:Math.max(10,vh-h-14);
          Object.assign(card.style,{left:Math.max(10,x)+'px',top:y+'px'});
        },
        end(mark=true){
          if(!this.tourActive)return;
          this.tourActive=false;if(mark)__hsDeps.StorageService.write(this.tourKey,true);
          document.getElementById('h33-tour')?.remove();const app=document.getElementById('app');if(app)app.inert=this.wasInert;
          if(this.priorFocus?.isConnected)this.priorFocus.focus({preventScroll:true});else document.querySelector('[data-h33-tour-start]')?.focus({preventScroll:true});
        },
        advance(dir){const n=this.tourIndex+dir;if(n>=this.guide.length){this.end(true);return;}this.tourIndex=Math.max(0,n);this.scrollStep();},
        refreshTour(){if(!this.tourActive||this.tourFrame)return;this.tourFrame=requestAnimationFrame(()=>{this.tourFrame=null;this.drawTour(true);});},
        previewVoice(btn){const key=document.querySelector('#h33-voice-select')?.value||'',accent=key.startsWith('auto:')?key.slice(5):__hsDeps.AppState.audio.voices.find(v=>v.voiceURI===key)?.lang||'en-US',voice=__hsDeps.AppState.audio.voices.find(v=>v.voiceURI===key)||(__hsDeps.AudioEngine.isIOS?__hsDeps.AudioEngine.rankedVoices(accent,true)[0]:null)||__hsDeps.AudioEngine.rankedVoices(accent)[0]||null;__hsDeps.Hen4.voicePreview=true;const reset=()=>{__hsDeps.Hen4.voicePreview=false;if(btn.isConnected)btn.innerHTML=this.icon('volume-2',17)+' Nghe thử';};btn.innerHTML=this.icon('volume-2',17)+' Đang đọc…';__hsDeps.AudioEngine.speak('Welcome to Henglish Study. Let’s practise a little English every day.',{voiceOverride:voice,langOverride:accent,rate:1,repeats:1,onEnded:reset,onError:reset});},
        bind(){
          document.addEventListener('click',e=>{const t=e.target.closest('[data-h33-checkin],[data-h33-tour-start],[data-h33-tour-next],[data-h33-tour-prev],[data-h33-tour-end],[data-h33-planner],[data-h33-voice-preview]');if(!t)return;
            if(t.hasAttribute('data-h33-checkin'))this.checkIn();else if(t.hasAttribute('data-h33-tour-start')){if(__hsDeps.AppState.currentView!=='home')__hsDeps.Router.navigate('home');setTimeout(()=>this.start(),80);}else if(t.hasAttribute('data-h33-tour-next'))this.advance(1);else if(t.hasAttribute('data-h33-tour-prev'))this.advance(-1);else if(t.hasAttribute('data-h33-tour-end'))this.end(true);else if(t.hasAttribute('data-h33-planner'))document.getElementById('h33-planner')?.scrollIntoView({behavior:'smooth',block:'start'});else if(t.hasAttribute('data-h33-voice-preview'))this.previewVoice(t);
          });
          document.addEventListener('keydown',e=>{if(!this.tourActive)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();this.end(true);}else if(e.key==='Tab'){const list=[...document.querySelectorAll('#h33-tour button')];if(!list.length)return;if(e.shiftKey&&(document.activeElement===list[0]||!list.includes(document.activeElement))){e.preventDefault();list.at(-1).focus();}else if(!e.shiftKey&&document.activeElement===list.at(-1)){e.preventDefault();list[0].focus();}e.stopImmediatePropagation();}else{e.stopImmediatePropagation();}},true);
          window.addEventListener('resize',()=>this.refreshTour());window.addEventListener('scroll',()=>this.refreshTour(),true);document.addEventListener('close',()=>this.schedule(),true);
        }
      };
return Hen33;
}
