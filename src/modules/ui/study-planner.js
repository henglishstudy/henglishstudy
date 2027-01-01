// Factory: initialization and patch order are controlled by main.js.
export default function createStudyPlanner(__hsDeps){
const StudyPlanner = {
        key:'henglish_study_planner_v1', selected:'', editing:'', adding:false, goalOpen:false,
        skills:{dictation:'Dictation',ielts:'IELTS',toeic:'TOEIC',tnthpt:'TN THPT',vocab:'Từ vựng',general:'Bài tập',review:'Ôn tập',other:'Khác'},
        skillColors:{dictation:'#0F9D58',ielts:'#3F51B5',toeic:'#039BE5',tnthpt:'#E67C24',vocab:'#8E24AA',general:'#00897B',review:'#D81B60',other:'#607D8B'},
        routes:{dictation:'courses',ielts:'exercises',toeic:'exercises',tnthpt:'exercises',vocab:'vocabulary',general:'exercises',review:'review'},
        state:null,
        read(){
          if(!this.state){const d=__hsDeps.StorageService.read(this.key,{})||{};const dt=d.timer;const validDur=dt&&Number.isFinite(Number(dt.duration))&&Number(dt.duration)>=5&&Number(dt.duration)<=300;this.state={goal:typeof d.goal==='string'?d.goal:'',target:typeof d.target==='string'?d.target:'',sessionGoal:typeof d.sessionGoal==='string'?d.sessionGoal:'',chimeEnabled:d.chimeEnabled!==false,view:d.view==='month'?'month':'week',tasks:Array.isArray(d.tasks)?d.tasks.filter(t=>t&&typeof t.id==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(t.date)&&typeof t.title==='string'&&Object.prototype.hasOwnProperty.call(this.skills,t.skill)):[],scene:d.scene,customBg:typeof d.customBg==='string'?d.customBg:'',focusTask:d.focusTask,timer:validDur?{duration:Math.round(Number(dt.duration)),remain:Number(dt.remain)||0,end:Number(dt.end)||0,completed:Number(dt.completed)||0}:{duration:25,remain:1500,end:0,completed:0}};}
          if(!this.selected)this.selected=(0,__hsDeps.todayISO)();
          return this.state;
        },
        save(){__hsDeps.StorageService.write(this.key,this.read());},
        date(s){const [y,m,d]=String(s).split('-').map(Number);return new Date(y,m-1,d,12);},
        iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');},
        shift(s,n){const d=this.date(s);d.setDate(d.getDate()+n);return this.iso(d);},
        shiftMonth(s,delta){const d=this.date(s),day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+delta);const maxD=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();d.setDate(Math.min(day,maxD));return this.iso(d);},
        isoWeek(d){const t=new Date(d.getFullYear(),d.getMonth(),d.getDate(),12);t.setDate(t.getDate()+4-(t.getDay()||7));const ys=new Date(t.getFullYear(),0,1,12);return Math.ceil((((t-ys)/86400000)+1)/7);},
        week(s){const d=this.date(s);return Array.from({length:7},(_,i)=>this.shift(s,i-(d.getDay()+6)%7));},
        monthGrid(s){
          const d=this.date(s),y=d.getFullYear(),m=d.getMonth();
          const first=new Date(y,m,1,12),last=new Date(y,m+1,0,12);
          const start=new Date(first);start.setDate(first.getDate()-first.getDay());
          const end=new Date(last);end.setDate(last.getDate()+(6-last.getDay()));
          const weeks=[];const cur=new Date(start);
          while(cur<=end){
            const row=[];
            for(let i=0;i<7;i++){
              row.push({iso:this.iso(cur),date:new Date(cur),inMonth:cur.getMonth()===m});
              cur.setDate(cur.getDate()+1);
            }
            weeks.push(row);
          }
          return {year:y,month:m,weeks};
        },
        setView(v){const d=this.read();d.view=v==='month'?'month':'week';this.save();this.render();},
        skillColor(skill){return this.skillColors[skill]||'#28785F';},
        short(s){return this.date(s).toLocaleDateString('vi-VN',{day:'numeric',month:'numeric'});},
        task(id){return this.read().tasks.find(t=>t.id===id);},
        dayTasks(date){return this.read().tasks.filter(t=>t.date===date).sort((a,b)=>(a.time||'99:99').localeCompare(b.time||'99:99')||a.title.localeCompare(b.title));},
        render(){if(['home','focus'].includes(__hsDeps.AppState.currentView))__hsDeps.UIEngine.render();},
        selectDay(s){this.selected=s;this.editing='';this.adding=false;this.render();},
        begin(id){this.editing=id||'';this.adding=true;this.render();const el=document.getElementById('planner-title');if(el)el.focus();},
        toggle(id){const t=this.task(id);if(!t)return;t.done=!t.done;this.save();this.render();},
        remove(id){const t=this.task(id);if(!t)return;(0,__hsDeps.showConfirm)('Xóa lịch học?','Xóa '+t.title+' khỏi kế hoạch?',()=>{this.state.tasks=this.read().tasks.filter(x=>x.id!==id);if(this.editing===id){this.editing='';this.adding=false;}this.save();this.render();},'Xóa');},
        create(form){
          const get=n=>form.elements.namedItem(n).value.trim(),title=get('title'),skill=get('skill'),time=get('time'),mins=Number(get('minutes')),date=get('date');
          if(!title||title.length>100||!Object.prototype.hasOwnProperty.call(this.skills,skill)||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isInteger(mins)||mins<5||mins>300)return;
          const old=this.editing&&this.task(this.editing);
          if(old)Object.assign(old,{title,skill,time,mins,date});else this.read().tasks.push({id:'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),title,skill,time,mins,date,done:false});
          this.selected=date;this.editing='';this.adding=false;this.save();this.render();
        },
        launch(id){const t=this.task(id);if(!t)return;const route=this.routes[t.skill];if(!route)return;if(['ielts','toeic','tnthpt','general'].includes(t.skill)){__hsDeps.StudyUI.category=t.skill.toUpperCase();__hsDeps.StudyUI.skill='ALL';if(typeof __hsDeps.ExerciseUI!=='undefined'){__hsDeps.ExerciseUI.libraryView='category';__hsDeps.ExerciseUI.activeCat=t.skill.toUpperCase();__hsDeps.ExerciseUI.activeSkill='ALL';__hsDeps.ExerciseUI.activeSeries='ALL';}}__hsDeps.Router.navigate(route);},
        startFocus(id){
          const tk=this.task(id);if(!tk)return;
          const d=this.read(),t=d.timer;
          const mins=Math.max(5,Math.min(180,Math.round(Number(tk.mins)||25)));
          d.focusTask=tk.id;
          d.sessionGoal=tk.title;
          t.duration=mins;
          t.remain=mins*60;
          this.unlockAudioCtx();
          t.end=Date.now()+t.remain*1000;
          this.save();
          if(window.MiniWidget&&typeof window.MiniWidget.sync==='function')window.MiniWidget.sync();
          __hsDeps.Router.navigate('focus');
          (0,__hsDeps.showToast)('Đã vào Focus Timer',tk.title+' · '+mins+' phút');
        },
        timerRemaining(){const t=this.read().timer;return Math.max(0,t.end?Math.ceil((t.end-Date.now())/1000):Math.floor(Number(t.remain)||0));},
        _audioCtx:null,
        unlockAudioCtx(){
          try{
            const AC=window.AudioContext||window.webkitAudioContext;
            if(!AC)return null;
            if(!this._audioCtx)this._audioCtx=new AC();
            if(this._audioCtx.state==='suspended')this._audioCtx.resume().catch(()=>{});
            return this._audioCtx;
          }catch(e){return null;}
        },
        playFocusChime(){
          if(this.read().chimeEnabled===false)return;
          try{
            const ctx=this.unlockAudioCtx();
            if(!ctx)return;
            const now=ctx.currentTime;
            // Gentle warm two-note bell chime (no harsh high beep)
            [{freq:528,start:0,dur:1.55,peak:0.13},{freq:792,start:0.28,dur:1.8,peak:0.095}].forEach(n=>{
              const osc=ctx.createOscillator(),gain=ctx.createGain();
              osc.type='sine';
              osc.frequency.setValueAtTime(n.freq,now+n.start);
              gain.gain.setValueAtTime(0.0001,now+n.start);
              gain.gain.linearRampToValueAtTime(n.peak,now+n.start+0.025);
              gain.gain.exponentialRampToValueAtTime(0.0001,now+n.start+n.dur);
              osc.connect(gain);
              gain.connect(ctx.destination);
              osc.start(now+n.start);
              osc.stop(now+n.start+n.dur+0.04);
            });
          }catch(e){}
        },
        finishTimer(){const t=this.read().timer;if(t.end&&this.timerRemaining()<=0){t.end=0;t.remain=0;t.completed=Number(t.completed||0)+1;this.save();this.playFocusChime();if(typeof __hsDeps.HabitBuilder!=='undefined'&&__hsDeps.HabitBuilder.recordActivity)__hsDeps.HabitBuilder.recordActivity('focus',1);(0,__hsDeps.showToast)('Hoàn thành phiên tập trung','Bạn đã hoàn thành '+t.duration+' phút. Hãy nghỉ ngắn.');if(window.MiniWidget&&typeof window.MiniWidget.sync==='function')window.MiniWidget.sync();return true;}return false;},
        timerAction(action){
          const t=this.read().timer;this.finishTimer();
          if(action==='toggle'){if(t.end){t.remain=this.timerRemaining();t.end=0;}else{this.unlockAudioCtx();if(t.remain<=0)t.remain=t.duration*60;t.end=Date.now()+t.remain*1000;}}
          else if(action==='reset'){t.end=0;t.remain=t.duration*60;}
          else if(['10','15','25','30','45','60'].includes(action)&&!t.end){t.duration=Number(action);t.remain=t.duration*60;}
          this.save();this.render();
          if(window.MiniWidget&&typeof window.MiniWidget.sync==='function')window.MiniWidget.sync();
        },
        clockParts(dateObj){
          const d=dateObj||new Date(),h24=d.getHours(),ampm=h24>=12?'PM':'AM';
          const hh=String(h24%12||12).padStart(2,'0'),mm=String(d.getMinutes()).padStart(2,'0');
          return {hh,mm,ampm,sig:hh+':'+mm+' '+ampm};
        },
        clockInner(dateObj){
          const p=this.clockParts(dateObj);
          return '<div class="sb-pair"><span class="sb-tile">'+p.hh[0]+'</span><span class="sb-tile">'+p.hh[1]+'</span></div>'+
            '<span class="sb-colon" aria-hidden="true"><i></i><i></i></span>'+
            '<div class="sb-pair"><span class="sb-tile">'+p.mm[0]+'</span><span class="sb-tile">'+p.mm[1]+'</span></div>'+
            '<span class="sb-ampm">'+p.ampm+'</span>';
        },
        tick(){
          if(this.finishTimer()&&['home','focus'].includes(__hsDeps.AppState.currentView))this.render();
          __hsDeps.FocusMinimal.tick();
          if(__hsDeps.AppState.currentView==='flashcards'&&typeof __hsDeps.FlashcardEngine!=='undefined')__hsDeps.FlashcardEngine.tickExamTimer();
          const clock=document.getElementById('board-clock');
          if(clock){const now=new Date(),p=this.clockParts(now);if(clock.dataset.sig!==p.sig){clock.dataset.sig=p.sig;clock.innerHTML=this.clockInner(now);clock.setAttribute('aria-label',p.sig);}}
          const t=document.getElementById('board-timer');if(t){const rem=this.timerRemaining();t.textContent=(0,__hsDeps.formatDuration)(rem);const ring=document.getElementById('board-timer-ring');if(ring)ring.style.setProperty('--timer-pct',(1-rem/(this.read().timer.duration*60))*100+'%');const btn=document.getElementById('board-timer-btn');if(btn)btn.textContent=this.read().timer.end?'Tạm dừng':rem?'Bắt đầu':'Bắt đầu lại';}
          if(window.MiniWidget&&typeof window.MiniWidget.sync==='function')window.MiniWidget.sync();
        },
        weekBoard(){
          const d=this.read(),view=d.view==='month'?'month':'week',today=(0,__hsDeps.todayISO)(),selected=this.selected,items=this.dayTasks(selected),esc=__hsDeps.escapeHtml,ic=(n,w)=>__hsDeps.StudyUI.icon(n,w);
          const switcher='<div class="board-view-switch" role="group" aria-label="Chế độ xem lịch">'+
            '<button type="button" class="board-view-btn '+(view==='week'?'is-active':'')+'" data-plan-view="week" aria-pressed="'+(view==='week')+'">Tuần</button>'+
            '<button type="button" class="board-view-btn '+(view==='month'?'is-active':'')+'" data-plan-view="month" aria-pressed="'+(view==='month')+'">Tháng</button>'+
          '</div>';
          let title='',sub='',nav='',body='',progressHtml='';
          if(view==='month'){
            const grid=this.monthGrid(selected);
            const mPrefix=grid.year+'-'+String(grid.month+1).padStart(2,'0')+'-';
            const mTasks=d.tasks.filter(t=>t.date.startsWith(mPrefix));
            const mDone=mTasks.filter(t=>t.done);
            const total=mTasks.reduce((n,t)=>n+(Number(t.mins)||0),0),completed=mDone.reduce((n,t)=>n+(Number(t.mins)||0),0);
            title='Tháng '+(grid.month+1)+', '+grid.year;
            sub=mDone.length+'/'+mTasks.length+' việc hoàn thành trong tháng · '+completed+'/'+total+' phút';
            nav='<button class="board-today" type="button" data-plan-day="'+today+'">Hôm nay</button>'+
              '<button class="board-icon" type="button" data-plan-month="-1" aria-label="Tháng trước">‹</button>'+
              '<button class="board-icon" type="button" data-plan-month="1" aria-label="Tháng sau">›</button>'+
              switcher;
            const dows=[['CN','CN'],['THỨ 2','T2'],['THỨ 3','T3'],['THỨ 4','T4'],['THỨ 5','T5'],['THỨ 6','T6'],['THỨ 7','T7']];
            const head='<div class="gcal-row gcal-head"><div class="gcal-wk-head" aria-hidden="true"></div>'+
              dows.map(([full,sh])=>'<div class="gcal-dow"><span class="dow-full">'+full+'</span><span class="dow-short">'+sh+'</span></div>').join('')+'</div>';
            const rows=grid.weeks.map(row=>{
              const wkNum=this.isoWeek(row[1].date);
              const cells=row.map(cell=>{
                const tt=this.dayTasks(cell.iso);
                const isToday=cell.iso===today,isSel=cell.iso===selected;
                const dNum=cell.date.getDate();
                const dateLabel=dNum===1?(dNum+' thg '+(cell.date.getMonth()+1)):String(dNum);
                const visible=tt.slice(0,3),extra=tt.length-visible.length;
                const evs=visible.map(t=>{
                  const col=this.skillColor(t.skill);
                  return '<button type="button" class="gcal-ev '+(t.done?'is-done':'')+'" style="--ev-c:'+col+'" data-plan-day="'+cell.iso+'" title="'+esc((t.time?t.time+' · ':'')+t.title)+'">'+
                    '<span class="gcal-ev-dot"></span>'+
                    (t.time?'<span class="gcal-ev-time">'+esc(t.time)+'</span>':'')+
                    '<span class="gcal-ev-title">'+esc(t.title)+'</span>'+
                  '</button>';
                }).join('')+(extra>0?'<div class="gcal-more">+'+extra+' việc nữa</div>':'');
                const dots=tt.slice(0,4).map(t=>'<i class="'+(t.done?'is-done':'')+'" style="--ev-c:'+this.skillColor(t.skill)+'"></i>').join('');
                return '<div class="gcal-cell '+(cell.inMonth?'':'is-outside ')+(isToday?'is-today ':'')+(isSel?'is-selected':'')+'" data-plan-day="'+cell.iso+'" role="button" tabindex="0" aria-label="'+esc(cell.date.toLocaleDateString('vi-VN',{weekday:'long',day:'numeric',month:'long'}))+', '+tt.length+' việc">'+
                  '<div class="gcal-cell-top"><span class="gcal-date-num">'+esc(dateLabel)+'</span><button type="button" class="gcal-quick-add" data-plan-add-date="'+cell.iso+'" title="Thêm lịch ngày này" aria-label="Thêm lịch ngày '+dNum+'">＋</button></div>'+
                  '<div class="gcal-events">'+evs+'</div>'+
                  (tt.length?'<div class="gcal-dots-mobile">'+dots+'</div>':'')+
                '</div>';
              }).join('');
              return '<div class="gcal-row"><div class="gcal-wk-num" title="Tuần '+wkNum+'">'+wkNum+'</div>'+cells+'</div>';
            }).join('');
            const legend='<div class="gcal-legend">'+Object.entries(this.skills).slice(0,6).map(([k,lbl])=>'<span><i style="background:'+this.skillColor(k)+'"></i>'+esc(lbl)+'</span>').join('')+'</div>';
            body='<div class="gcal-wrap">'+head+rows+'</div>'+legend;
            progressHtml='<div class="board-week-progress"><span>'+completed+' / '+total+' phút kế hoạch tháng này đã xong</span><div class="bar"><i style="width:'+(total?Math.round(completed/total*100):0)+'%"></i></div></div>';
          }else{
            const week=this.week(selected),tasks=d.tasks.filter(t=>week.includes(t.date)),done=tasks.filter(t=>t.done);
            const total=tasks.reduce((n,t)=>n+(Number(t.mins)||0),0),completed=done.reduce((n,t)=>n+(Number(t.mins)||0),0);
            title='Kế hoạch tuần';
            sub=this.short(week[0])+' – '+this.short(week[6])+' · '+done.length+'/'+tasks.length+' việc hoàn thành';
            nav='<button class="board-icon" type="button" data-plan-week="-7" aria-label="Tuần trước">‹</button>'+
              '<button class="board-today" type="button" data-plan-day="'+today+'">Hôm nay</button>'+
              '<button class="board-icon" type="button" data-plan-week="7" aria-label="Tuần sau">›</button>'+
              switcher;
            body='<div class="board-week-days">'+week.map((s,i)=>{
              const tt=this.dayTasks(s),n=tt.filter(t=>t.done).length,isDoneAll=tt.length>0&&n===tt.length;
              const dots=tt.slice(0,3).map(t=>'<i style="background:'+this.skillColor(t.skill)+'"></i>').join('');
              return '<button type="button" data-plan-day="'+s+'" class="board-day '+(s===selected?'selected ':'')+(s===today?'today ':'')+(i>=5?'is-weekend ':'')+(tt.length?'has-tasks ':'')+(isDoneAll?'is-complete':'')+'" aria-pressed="'+(s===selected)+'">'+
                '<span class="board-day-label">'+['T2','T3','T4','T5','T6','T7','CN'][i]+'</span>'+
                '<strong>'+this.date(s).getDate()+'</strong>'+
                '<span class="board-day-dots">'+dots+'</span>'+
                '<small class="board-day-meta">'+(tt.length?(isDoneAll?'✓ '+n:n+'/'+tt.length):'–')+'</small>'+
              '</button>';
            }).join('')+'</div>';
            progressHtml='<div class="board-week-progress"><span>'+completed+' / '+total+' phút kế hoạch đã xong</span><div class="bar"><i style="width:'+(total?Math.round(completed/total*100):0)+'%"></i></div></div>';
          }
          return '<section class="board-card board-week'+(view==='month'?' is-month-view':'')+'"><div class="board-panel-head board-week-head"><div><h2>'+esc(title)+'</h2><p>'+esc(sub)+'</p></div><div class="board-week-controls">'+nav+'</div></div>'+
            body+progressHtml+
            '<div class="board-panel-head board-day-heading"><div><h3>'+esc(this.date(selected).toLocaleDateString('vi-VN',{weekday:'long',day:'numeric',month:'long'}))+'</h3><p>'+items.filter(t=>t.done).length+'/'+items.length+' việc hoàn thành</p></div><button type="button" class="btn btn-primary btn-sm" data-plan-add>＋ Thêm lịch</button></div>'+
            (this.adding?this.form():'')+
            '<div class="board-task-list">'+(items.length?items.map(t=>'<article class="board-task '+(t.done?'is-done':'')+'"><button class="board-task-check" type="button" data-plan-toggle="'+esc(t.id)+'" aria-pressed="'+!!t.done+'" aria-label="'+(t.done?'Bỏ đánh dấu':'Hoàn thành')+' '+esc(t.title)+'">'+(t.done?'✓':'')+'</button><div class="board-task-copy"><strong>'+esc(t.title)+'</strong><span><b class="board-tag" data-skill="'+esc(t.skill)+'">'+esc(this.skills[t.skill])+'</b> '+esc(t.time||'Linh hoạt')+' · '+esc(t.mins)+' phút</span></div><div class="board-task-actions">'+(!t.done?'<button class="board-icon board-focus-launch" type="button" data-plan-focus="'+esc(t.id)+'" title="Bắt đầu ngay trong Focus Timer ('+esc(t.mins)+' phút)" aria-label="Bắt đầu Focus Timer '+esc(t.mins)+' phút">'+ic('clock',14)+'</button>':'')+(this.routes[t.skill]&&!t.done?'<button class="board-icon board-launch" type="button" data-plan-launch="'+esc(t.id)+'" title="Mở bài học" aria-label="Mở bài học">▶</button>':'')+'<button class="board-icon" type="button" data-plan-edit="'+esc(t.id)+'" aria-label="Sửa lịch">✎</button><button class="board-icon" type="button" data-plan-remove="'+esc(t.id)+'" aria-label="Xóa lịch">×</button></div></article>').join(''):'<div class="board-empty"><span>'+ic('clock',25)+'</span><strong>Chưa có lịch học</strong><p>Chọn kỹ năng, thời gian và thêm việc cần làm.</p></div>')+'</div></section>';
        },
        form(){
          const t=this.task(this.editing)||{title:'',skill:'dictation',time:'',mins:25,date:this.selected},esc=__hsDeps.escapeHtml;
          return '<form id="planner-task-form" class="board-form"><label class="board-field wide">Nội dung học<input id="planner-title" name="title" required maxlength="100" placeholder="Ví dụ: IELTS Reading – Passage 1" value="'+esc(t.title)+'"></label><label class="board-field">Kỹ năng<select name="skill">'+Object.entries(this.skills).map(([k,v])=>'<option value="'+k+'" '+(k===t.skill?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label><label class="board-field">Ngày<input type="date" name="date" required value="'+esc(t.date)+'"></label><label class="board-field">Giờ bắt đầu<input type="time" name="time" value="'+esc(t.time||'')+'"></label><label class="board-field">Số phút<input type="number" name="minutes" min="5" max="300" required value="'+esc(t.mins)+'"></label><div class="board-form-actions wide"><button type="button" class="btn btn-outline btn-sm" data-plan-cancel>Hủy</button><button type="submit" class="btn btn-primary btn-sm">Lưu lịch</button></div></form>';
        },
        goalPanel(st,daily,pct){
          const d=this.read(),esc=__hsDeps.escapeHtml;const countdown=d.target?Math.round((this.date(d.target)-this.date((0,__hsDeps.todayISO)()))/86400000):null;
          let goalBody='';
          if(this.goalOpen){
            goalBody='<form id="planner-goal-form" class="board-goal-form"><label class="board-field">Mục tiêu<input name="goal" maxlength="100" placeholder="IELTS 7.0, TOEIC 850..." value="'+esc(d.goal)+'"></label><label class="board-field">Ngày mục tiêu (không bắt buộc)<input name="target" type="date" value="'+esc(d.target)+'"></label><div class="board-form-actions"><button type="button" class="btn btn-outline btn-sm" data-plan-goal>Hủy</button><button type="submit" class="btn btn-primary btn-sm">Lưu mục tiêu</button></div></form>';
          }else if(d.target){
            const isToday=countdown===0,isPast=countdown<0;
            const dayValue=isToday?'Hôm nay':String(Math.abs(countdown));
            const dayLabel=isToday?'đến hạn':isPast?'ngày đã qua':'ngày còn lại';
            goalBody='<div class="board-goal-note">'+
              '<div class="board-goal-countdown '+(isToday?'is-today':isPast?'is-past':'')+'">'+
                '<strong class="board-goal-days">'+dayValue+'</strong>'+
                '<span class="board-goal-days-label">'+dayLabel+'</span>'+
              '</div>'+
              '<div class="board-goal-copy">'+
                '<strong>'+esc(d.goal||'Mục tiêu học tiếng Anh')+'</strong>'+
                '<small>'+__hsDeps.StudyUI.icon('calendar',13)+' Hạn: '+esc(this.short(d.target))+'</small>'+
              '</div>'+
            '</div>';
          }else{
            goalBody='<div class="board-goal-note no-date"><span class="board-goal-icon">'+__hsDeps.StudyUI.icon('target',22)+'</span><div class="board-goal-copy"><strong>'+esc(d.goal||'Đặt mục tiêu học tiếng Anh')+'</strong><small>Thêm ngày mục tiêu để xem đếm ngược.</small></div></div>';
          }
          return '<section class="board-card board-vision"><div class="board-panel-head"><div><h2>Mục tiêu của tôi</h2><p>Biến mục tiêu lớn thành thói quen mỗi ngày.</p></div><button class="board-icon" type="button" data-plan-goal aria-label="Sửa mục tiêu">✎</button></div>'+
          goalBody+
          '<div class="board-daily-line"><span>Mục tiêu Dictation hôm nay</span><div><button id="daily-goal-dec" class="board-icon" type="button" aria-label="Giảm mục tiêu">−</button><button id="daily-goal-inc" class="board-icon" type="button" aria-label="Tăng mục tiêu">+</button></div></div><div class="board-goal-count"><strong>'+st.todayPracticed+'<small>/ '+daily+' câu</small></strong><span>'+pct+'%</span></div><div class="board-daily-bar"><i style="width:'+pct+'%"></i></div></section>';
        },
        SCENES: ['forest','twilight','ocean','rain','cafe','library'],
        focusScene(){const sc=this.read().scene;return this.SCENES.includes(sc)?sc:'forest';},
        chooseScene(scene){if(this.SCENES.includes(scene)){const d=this.read();d.scene=scene;d.customBg='';this.save();this.render();}},
        setCustomBg(url){const d=this.read();d.customBg=String(url||'').trim();this.save();this.render();},
        focusRoom(){
          this.finishTimer();const d=this.read(),t=d.timer,rem=this.timerRemaining(),pct=(1-rem/(t.duration*60))*100,esc=__hsDeps.escapeHtml,todayPending=this.dayTasks((0,__hsDeps.todayISO)()).filter(x=>!x.done),picked=d.focusTask?this.task(d.focusTask):null,selected=(picked&&!picked.done&&!todayPending.some(x=>x.id===picked.id))?[picked].concat(todayPending):todayPending,sc=this.focusScene();
          const chosen=selected.find(x=>x.id===d.focusTask)||selected[0],goal=String(d.goal||'').trim();
          const sessionGoalVal=d.sessionGoal||'';
          const sessionGoalPh=chosen?('Mục tiêu: '+chosen.title):'Nhập mục tiêu phiên học này...';
          const customBg=String(d.customBg||'').trim();
          const isSafeBg=customBg&&(/^(https?:\/\/|data:image\/)/i.test(customBg));
          const bgStyle=isSafeBg?' style="background-image:url(\''+esc(customBg.replace(/'/g,'%27'))+'\')"':'';
          const sceneList=[['forest','Góc thư viện'],['twilight','Bàn luyện đề'],['ocean','Góc nghe'],['rain','Đêm mưa'],['cafe','Café sách'],['library','Lớp học'],...__hsDeps.Hen5.sceneNames.map((n,i)=>['studio'+i,n])];
          const chimeOn=d.chimeEnabled!==false;
          return '<div class="focus-room scene-'+sc+(isSafeBg?' has-custom-bg':'')+'"'+bgStyle+'><header class="focus-room-header"><button class="focus-ghost" type="button" data-route="home" aria-label="Về tổng quan">← <span>Tổng quan</span></button><div class="focus-room-title"><span class="focus-status-dot"></span> Không gian tập trung</div><div class="focus-room-header-actions"><button class="focus-ghost" type="button" data-focus-minimal title="Chỉ hiển thị đồng hồ; chạm màn hình hoặc Esc để thoát">Tối giản</button><button class="focus-ghost" type="button" data-h5-cinema aria-pressed="'+__hsDeps.Hen5.cinema+'">'+(__hsDeps.Hen5.cinema?'Thoát toàn cảnh':'Toàn cảnh')+'</button><button class="focus-ghost focus-chime-btn '+(chimeOn?'':'is-muted')+'" type="button" data-plan-chime aria-pressed="'+chimeOn+'" title="'+(chimeOn?'Đang bật chuông báo hết giờ':'Đã tắt chuông báo hết giờ')+'" aria-label="'+(chimeOn?'Tắt chuông báo hết giờ':'Bật chuông báo hết giờ')+'">'+__hsDeps.StudyUI.icon(chimeOn?'bell':'bell-off',16)+'</button><button class="focus-ghost" type="button" data-immersive="'+(__hsDeps.ImmersiveUI.focusExpanded?'focus-close':'focus-open')+'">'+(__hsDeps.ImmersiveUI.focusExpanded?'↙ Thu nhỏ':'⛶ Toàn màn hình')+'</button></div></header>'+
            '<div class="focus-room-main"><section class="focus-primary"><div class="focus-session-mode"><span class="focus-wave"></span>'+ (t.end?'Đang tập trung':rem===0?'Hoàn thành phiên':'Sẵn sàng tập trung')+'</div>'+
            '<div class="focus-session-goal-box"><input id="focus-session-goal-input" class="focus-session-goal-input" type="text" maxlength="120" value="'+esc(sessionGoalVal)+'" placeholder="'+esc(sessionGoalPh)+'" aria-label="Mục tiêu của phiên học này" /></div>'+
            '<div class="focus-clock-ring" id="board-timer-ring" style="--timer-pct:'+pct+'%"><div class="focus-clock-face"><div class="focus-clock-display tabular-nums" id="board-timer">'+(0,__hsDeps.formatDuration)(rem)+'</div><span>'+t.duration+' phút · phiên tập trung</span></div></div>'+
            '<div class="focus-presets" aria-label="Thời lượng phiên">'+[...new Set([15,25,45,__hsDeps.Hen4.read()?.minutes||25])].sort((a,b)=>a-b).map(n=>'<button type="button" data-plan-timer="'+n+'" class="'+(t.duration===n?'active':'')+'" '+(t.end?'disabled':'')+'>'+n+' phút</button>').join('')+'</div>'+
            '<div class="focus-actions"><button id="board-timer-btn" type="button" data-plan-timer="toggle" class="focus-start">'+(t.end?'Tạm dừng':rem?'Bắt đầu':'Bắt đầu lại')+'</button><button type="button" data-plan-timer="reset" class="focus-ghost">Đặt lại</button></div>'+
            '<p class="focus-time-note">Đồng hồ tiếp tục chạy khi trở về trang chủ.</p></section>'+
            '<aside class="focus-side"><section class="focus-glass"><h2>Việc đang tập trung</h2>'+(selected.length?'<label class="focus-task-label" for="focus-task-select">Chọn việc từ lịch hôm nay</label><select id="focus-task-select">'+selected.map(v=>'<option value="'+esc(v.id)+'" '+(chosen&&chosen.id===v.id?'selected':'')+'>'+esc(v.title)+'</option>').join('')+'</select>'+(chosen?'<p class="focus-task-meta">'+esc(this.skills[chosen.skill])+' · '+esc(chosen.mins)+' phút · '+esc(chosen.time||'Linh hoạt')+'</p><button class="focus-complete" data-plan-toggle="'+esc(chosen.id)+'">✓ Đánh dấu hoàn thành</button>':''):'<p>Chưa có việc trong lịch hôm nay.</p><button class="focus-complete" data-route="home">Mở kế hoạch tuần →</button>')+'</section>'+
            '<section class="focus-glass"><h2>Mục tiêu</h2><strong class="focus-goal">'+esc(goal||'Học đều mỗi ngày')+'</strong>'+(d.target?'<p>Ngày mục tiêu: '+esc(this.short(d.target))+'</p>':'')+'<div class="focus-completed"><strong>'+Number(t.completed||0)+'</strong><span>phiên tập trung đã hoàn thành</span></div></section>'+
            '<section class="focus-glass"><h2>Không gian</h2><div class="focus-scenes">'+sceneList.map(v=>'<button type="button" class="scene-choice '+(!isSafeBg&&sc===v[0]?'active':'')+'" data-focus-scene="'+v[0]+'" aria-pressed="'+(!isSafeBg&&sc===v[0])+'"><span class="scene-swatch swatch-'+v[0]+'"><img alt="" src="'+(v[0].startsWith('studio')?__hsDeps.Hen5.scenes[Number(v[0].slice(6))]:__hsDeps.Hen4.art[['forest','twilight','ocean','cafe','rain','library'].indexOf(v[0])])+'" width="70" height="50" loading="lazy"></span>'+v[1]+'</button>').join('')+'</div>'+
            '<div class="focus-custom-bg"><form id="focus-bg-url-form" class="focus-custom-url-form"><input id="focus-bg-url-input" type="url" placeholder="Dán URL ảnh nền riêng..." value="'+(isSafeBg&&/^https?:/i.test(customBg)?esc(customBg):'')+'"><button type="submit" class="focus-custom-bg-btn" style="flex:0 0 auto">Áp dụng</button></form>'+
            '<div class="focus-custom-bg-row"><label class="focus-custom-bg-btn" style="cursor:pointer"><input id="focus-bg-file-input" type="file" accept="image/*" hidden>'+__hsDeps.StudyUI.icon('upload',13)+' Tải ảnh</label>'+(isSafeBg?'<button type="button" class="focus-custom-bg-btn" data-focus-bg-reset>Dùng cảnh mặc định</button>':'')+'</div></div></section>'+__hsDeps.Hen5.focusExtras()+'</aside></div></div>';
        },

        timerPanel(){
          this.finishTimer();const d=this.read(),t=d.timer,rem=this.timerRemaining(),pct=(1-rem/(t.duration*60))*100,chimeOn=d.chimeEnabled!==false;
          return '<section class="board-card board-focus"><div class="board-panel-head"><div style="flex:1;min-width:0"><h2>Focus timer</h2><div class="board-focus-goal-wrap"><input id="board-focus-goal-input" class="board-focus-goal-input" type="text" maxlength="120" value="'+(0,__hsDeps.escapeHtml)(d.sessionGoal||'')+'" placeholder="Gõ mục tiêu phiên học..." aria-label="Mục tiêu phiên học" /></div></div><div class="board-focus-actions"><button class="board-icon focus-chime-btn '+(chimeOn?'':'is-muted')+'" type="button" data-plan-chime aria-pressed="'+chimeOn+'" title="'+(chimeOn?'Đang bật chuông báo hết giờ':'Đã tắt chuông báo hết giờ')+'" aria-label="'+(chimeOn?'Tắt chuông báo hết giờ':'Bật chuông báo hết giờ')+'">'+__hsDeps.StudyUI.icon(chimeOn?'bell':'bell-off',16)+'</button><button class="board-icon" type="button" data-immersive="focus-open" aria-label="Mở không gian tập trung toàn màn hình" title="Phóng to">⛶</button></div></div><div class="board-focus-inner"><div id="board-timer-ring" class="board-timer-ring" style="--timer-pct:'+pct+'%"><div><strong id="board-timer" class="tabular-nums">'+(0,__hsDeps.formatDuration)(rem)+'</strong><small>phút : giây</small></div></div><div class="board-focus-controls"><div class="board-focus-presets">'+[...new Set([15,25,45,__hsDeps.Hen4.read()?.minutes||25])].sort((a,b)=>a-b).map(n=>'<button type="button" data-plan-timer="'+n+'" class="'+(t.duration===n?'active':'')+'" '+(t.end?'disabled':'')+'>'+n+'p</button>').join('')+'</div><button id="board-timer-btn" type="button" class="btn btn-primary" data-plan-timer="toggle">'+(t.end?'Tạm dừng':rem?'Bắt đầu':'Bắt đầu lại')+'</button><button type="button" class="btn btn-outline btn-sm" data-plan-timer="reset">Đặt lại</button></div></div></section>';
        },
        bind(){
          document.addEventListener('click',e=>{const t=e.target.closest('[data-plan-add-date],[data-plan-day],[data-plan-week],[data-plan-month],[data-plan-view],[data-plan-add],[data-plan-cancel],[data-plan-toggle],[data-plan-edit],[data-plan-remove],[data-plan-focus],[data-plan-launch],[data-plan-goal],[data-plan-timer],[data-plan-chime],[data-focus-scene],[data-focus-bg-reset]');if(!t||t.disabled)return;
            const v=n=>t.getAttribute(n);
            if(t.hasAttribute('data-plan-add-date')){this.selected=v('data-plan-add-date');this.begin('');}
            else if(t.hasAttribute('data-plan-day'))this.selectDay(v('data-plan-day'));
            else if(t.hasAttribute('data-plan-week'))this.selectDay(this.shift(this.selected,Number(v('data-plan-week'))));
            else if(t.hasAttribute('data-plan-month'))this.selectDay(this.shiftMonth(this.selected,Number(v('data-plan-month'))));
            else if(t.hasAttribute('data-plan-view'))this.setView(v('data-plan-view'));
            else if(t.hasAttribute('data-plan-add'))this.begin('');
            else if(t.hasAttribute('data-plan-cancel')){this.adding=false;this.editing='';this.render();}
            else if(t.hasAttribute('data-plan-toggle'))this.toggle(v('data-plan-toggle'));
            else if(t.hasAttribute('data-plan-edit'))this.begin(v('data-plan-edit'));
            else if(t.hasAttribute('data-plan-remove'))this.remove(v('data-plan-remove'));
            else if(t.hasAttribute('data-plan-focus'))this.startFocus(v('data-plan-focus'));
            else if(t.hasAttribute('data-plan-launch'))this.launch(v('data-plan-launch'));
            else if(t.hasAttribute('data-plan-goal')){this.goalOpen=!this.goalOpen;this.render();}
            else if(t.hasAttribute('data-plan-timer'))this.timerAction(v('data-plan-timer'));
            else if(t.hasAttribute('data-plan-chime')){const d=this.read();d.chimeEnabled=d.chimeEnabled===false;this.save();if(d.chimeEnabled)this.playFocusChime();this.render();}
            else if(t.hasAttribute('data-focus-scene'))this.chooseScene(v('data-focus-scene'));
            else if(t.hasAttribute('data-focus-bg-reset'))this.setCustomBg('');
          });
          document.addEventListener('keydown',e=>{
            if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.classList&&e.target.classList.contains('gcal-cell')){
              e.preventDefault();
              this.selectDay(e.target.getAttribute('data-plan-day'));
            }
          });
          document.addEventListener('input',e=>{
            if(e.target.id==='focus-session-goal-input'||e.target.id==='board-focus-goal-input'){
              const val=String(e.target.value||'').slice(0,120);
              this.read().sessionGoal=val;
              this.save();
            }
          });
          document.addEventListener('change',e=>{
            if(e.target.id==='focus-task-select'){this.read().focusTask=e.target.value;this.save();this.render();}
            else if(e.target.id==='focus-bg-file-input'&&e.target.files&&e.target.files[0]){
              const file=e.target.files[0];
              if(file.size>2.5*1024*1024){(0,__hsDeps.showToast)('Ảnh quá lớn','Hãy chọn ảnh nhỏ hơn 2.5MB để lưu mượt mà.','warning');return;}
              const reader=new FileReader();
              reader.onload=ev=>{this.setCustomBg(String(ev.target.result||''));(0,__hsDeps.showToast)('Đã đổi ảnh nền Focus Room');};
              reader.readAsDataURL(file);
            }
          });
          document.addEventListener('submit',e=>{
            if(e.target.id==='planner-task-form'){e.preventDefault();this.create(e.target);}
            else if(e.target.id==='planner-goal-form'){e.preventDefault();const d=this.read();d.goal=e.target.elements.namedItem('goal').value.trim().slice(0,100);d.target=e.target.elements.namedItem('target').value;this.goalOpen=false;this.save();this.render();}
            else if(e.target.id==='focus-bg-url-form'){e.preventDefault();const inp=document.getElementById('focus-bg-url-input');const u=inp?inp.value.trim():'';if(!u)return;if(!/^https?:\/\//i.test(u)){(0,__hsDeps.showToast)('URL chưa hợp lệ','Hãy nhập đường dẫn bắt đầu bằng https://','warning');return;}this.setCustomBg(u);(0,__hsDeps.showToast)('Đã áp dụng ảnh nền Focus Room');}
          });
          setInterval(()=>this.tick(),1000);
        }
      };
return StudyPlanner;
}
