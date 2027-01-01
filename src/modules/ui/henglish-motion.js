// Factory: initialization and patch order are controlled by main.js.
export default function createHenglishMotion(__hsDeps){
const HenglishMotion = {
        key:'henglish_motion_5', defaults:{mode:'full', intensity:70, flip:true, spark:true, sound:true},
        prefs:null, reduced:matchMedia('(prefers-reduced-motion: reduce)'), lowPower:typeof navigator!=='undefined'&&((navigator.deviceMemory>0&&navigator.deviceMemory<=2)||(navigator.hardwareConcurrency>0&&navigator.hardwareConcurrency<=2)), animations:new Set(), previous:null,
        wordState:null, sourceRect:null, haniPositions:new Map(), milestoneSession:null, milestones:new Set(), pendingSwipe:0,
        training(){return __hsDeps.AppState.currentView==='dictation';},
        allowed(feature='general'){
          if(!this.prefs||this.prefs.mode==='minimal'||this.prefs.intensity===0||this.reduced.matches||document.hidden)return false;
          if(document.body.classList.contains('exam-immersive')||document.getElementById('hs-focus-minimal'))return false;
          if(this.training()&&!__hsDeps.PaperDictation.prefs.motion)return false;
          if(feature==='flip')return this.prefs.flip;
          if(feature==='spark')return this.prefs.spark&&this.prefs.mode==='full'&&!this.lowPower;
          return true;
        },
        strength(){return Math.max(.15,this.prefs.intensity/100)*((this.prefs.mode==='balanced'||this.lowPower) ? .65 : 1);},
        load(){
          this.prefs={...this.defaults};
          try{const raw=JSON.parse(localStorage.getItem(this.key)||'{}');if(['minimal','balanced','full'].includes(raw.mode))this.prefs.mode=raw.mode;
            if(Number.isFinite(raw.intensity))this.prefs.intensity=Math.max(0,Math.min(100,raw.intensity));
            for(const k of ['flip','spark','sound'])if(typeof raw[k]==='boolean')this.prefs[k]=raw[k];
          }catch(_){}this.apply();
        },
        save(){try{localStorage.setItem(this.key,JSON.stringify(this.prefs));}catch(_){}this.apply();},
        apply(){
          const h=document.documentElement;h.dataset.hmMode=this.prefs.mode;
          h.classList.toggle('hm-reduced',this.reduced.matches||this.prefs.intensity===0);
          h.classList.toggle('hm-no-flip',!this.prefs.flip);
          h.classList.toggle('hm-no-spark',!this.prefs.spark||this.prefs.mode!=='full');
          h.style.setProperty('--hm-strength',this.strength());h.style.setProperty('--hm-duration',(.18+.16*this.strength())+'s');
          if(this.prefs.mode==='minimal'||this.prefs.intensity===0||this.reduced.matches){for(const a of this.animations)a.cancel();this.animations.clear();document.querySelectorAll('.hm-transient').forEach(e=>e.remove());}
        },
        animate(el,frames,ms=300,options={}){
          if(!el||!this.allowed(options.feature||'general')||!el.animate||(this.lowPower&&this.animations.size>=8))return null;
          try{
            const a=el.animate(frames,{duration:Math.round(ms*(.75+.35*this.strength())),easing:'cubic-bezier(.2,.75,.22,1)',fill:'none',...options});
            this.animations.add(a);const cleanup=()=>this.animations.delete(a);a.addEventListener('finish',cleanup,{once:true});a.addEventListener('cancel',cleanup,{once:true});return a;
          }catch(_){return null;}
        },
        fade(el,delay=0){return this.animate(el,[{opacity:.38,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],270,{delay});},
        flip(el,direction=1){
          if(!el||!this.allowed())return;
          if(!this.allowed('flip')){this.fade(el);return;}
          const d=direction<0?-1:1, mag=12*this.strength();
          this.animate(el,[{transform:'perspective(1100px) rotateY('+(-mag*d)+'deg) translateX('+(-16*d)+'px)',opacity:.35,filter:'brightness(.96)'},{transform:'perspective(1100px) rotateY(0deg) translateX(0)',opacity:1,filter:'brightness(1)'}],415,{feature:'flip'});
          this.curl(el,d);
        },
        curl(el,d){
          // Decorative only; never capture pointer clicks or replace focused inputs.
          if(!this.allowed('flip')||!el?.isConnected)return;
          const layer=document.createElement('span');layer.className='hm-page-curl hm-transient '+(d<0?'reverse':'');layer.setAttribute('aria-hidden','true');el.appendChild(layer);
          const a=this.animate(layer,[{opacity:.7,transform:'scaleX(1)'},{opacity:0,transform:'scaleX(.04)'}],390,{feature:'flip'});
          if(a)a.addEventListener('finish',()=>layer.remove(),{once:true});setTimeout(()=>layer.remove(),570);
        },
        burst(host,large=false){
          if(!this.allowed('spark')||!host?.isConnected)return;
          host.classList.add('hm-effect-host');const box=document.createElement('div');box.className='hm-burst hm-transient';box.setAttribute('aria-hidden','true');
          const count=large?28:13,colors=['#79b99d','#e8bd67','#8fb8d9','#bc9acb','#e7a28d'];
          for(let i=0;i<count;i++){
            const p=document.createElement('i'),angle=i*2.399963,r=(large?84:42)+(i%5)*(large?27:15);
            p.style.cssText='--hm-x:'+Math.round(Math.cos(angle)*r)+'px;--hm-y:'+Math.round(Math.sin(angle)*r-18)+'px;--hm-c:'+colors[i%5]+';--hm-rot:'+(i*63)+'deg;animation-delay:'+(i%5*22)+'ms';
            box.appendChild(p);
          }
          host.appendChild(box);setTimeout(()=>box.remove(),1150);
        },
        ripple(host){
          if(!this.allowed()||!host?.isConnected)return;
          host.classList.add('hm-effect-host');const ring=document.createElement('span');ring.className='hm-success-ripple hm-transient';ring.setAttribute('aria-hidden','true');host.appendChild(ring);
          setTimeout(()=>ring.remove(),700);
        },
        say(host,message,pose='star'){
          if(!host?.isConnected||!__hsDeps.HenglishPaper.prefs.mascot||!this.allowed())return;
          host.querySelector('.hm-hani-popup')?.remove();
          host.classList.add('hm-effect-host');const box=document.createElement('div');box.className='hm-hani-popup hm-transient';box.setAttribute('role','status');
          box.innerHTML=__hsDeps.HenglishPaper.mascot(pose)+'<span>'+(0,__hsDeps.escapeHtml)(message)+'</span>';
          host.appendChild(box);this.fade(box);setTimeout(()=>box.remove(),2600);
        },
        sentenceSuccess(){
          const stage=document.getElementById('dictation-stage'),answer=stage?.querySelector('.phase2-answer')||stage?.querySelector('#word-canvas')||stage?.querySelector('.expert-input-wrap');
          if(!stage||!this.allowed())return;
          this.animate(answer,[{filter:'brightness(1)'},{filter:'brightness(1.07)',textShadow:'0 0 18px #78c6a770'},{filter:'brightness(1)',textShadow:'none'}],550);
          this.ripple(stage);
          const session=__hsDeps.AppState.session;if(this.milestoneSession!==session){this.milestoneSession=session;this.milestones.clear();}
          const combo=__hsDeps.PaperDictation.combo();
          if(combo>=5&&(combo===5||combo%10===0)&&!this.milestones.has(combo)){
            this.milestones.add(combo);this.burst(stage,true);this.say(stage,combo+' câu đúng liên tiếp! Tuyệt lắm!');
            this.animate(document.querySelector('.dp-combo'),[{transform:'scale(1)'},{transform:'scale(1.14)'},{transform:'scale(1)'}],420);
          }
        },
        reveal(){
          const host=document.getElementById('stage-feedback-holder');if(!host)return;
          const pieces=host.querySelectorAll('.grammar-segment,.phase2-plain-answer');
          pieces.forEach((el,i)=>this.fade(el,Math.min(i,10)*25));
          this.fade(host.querySelector('.phase2-translation'),Math.min(pieces.length,10)*25+55);
        },
        wordSnapshot(){
          const sent=__hsDeps.DictationEngine.getCurrentSentence(),diff=__hsDeps.DictationEngine.getDifficulty();
          if(!sent||__hsDeps.DictationEngine.isFreeTypeMode(diff)||!__hsDeps.AppState.settings.liveFeedback||__hsDeps.AppState.ui.groupReview)return null;
          const slots=__hsDeps.DictationEngine.getEditableSlots(sent),typed=__hsDeps.DictationEngine.getTypedSlotsArray(sent);
          const norm=s=>__hsDeps.AnswerEngine.normalizeText(s||'',__hsDeps.AppState.settings.strictMode,__hsDeps.AppState.settings.ignoreCase);
          return {sid:sent.id,session:__hsDeps.AppState.session,values:slots.map((slot,i)=>{
            const v=norm(typed[i]),target=norm(slot.raw);return {v,correct:!!v&&v===target,wrong:!!v&&!target.startsWith(v)};
          })};
        },
        words(event){
          if(!this.training()||event.isComposing||__hsDeps.AppState.ui.isComposing||event.inputType==='insertFromPaste')return;
          const next=this.wordSnapshot(),old=this.wordState;this.wordState=next;if(!next||!old||next.session!==old.session||next.sid!==old.sid)return;
          let chime=false;
          next.values.forEach((state,i)=>{
            const prev=old.values[i],el=document.querySelector('#word-canvas [data-edit-slot="'+i+'"]');if(!el)return;
            el.classList.toggle('hm-ink-correct',state.correct);
            if(state.correct&&!prev?.correct){chime=true;this.animate(el,[{transform:'scale(.98)'},{transform:'scale(1.07)'},{transform:'scale(1)'}],250);}
            else if(state.wrong&&!prev?.wrong)this.animate(el,[{transform:'translateX(0)'},{transform:'translateX(-2px)'},{transform:'translateX(2px)'},{transform:'translateX(0)'}],180);
          });
          if(chime)__hsDeps.PaperDictation.sound('word');
        },
        current(){
          const fc=__hsDeps.AppState.flashcardState||{}, rc=fc.recall, view=__hsDeps.AppState.currentView;
          const road=view==='course-detail'?__hsDeps.PaperDictation.page:view==='learning-roadmap'?__hsDeps.Hen39.page:null;
          return {view,source:__hsDeps.AppState.data.source,course:__hsDeps.AppState.currentCourse?.id||'',road,roadCourse:view==='learning-roadmap'?__hsDeps.Hen39.courseId:'',selected:view==='course-detail'?__hsDeps.PaperDictation.selected:view==='learning-roadmap'?__hsDeps.Hen39.lessonIndex:null,
            screen:fc.screen,fcIndex:fc.index,recallIndex:rc?.index,recallQuality:rc?.quality,recallDone:!!rc&&rc.index>=rc.queue?.length,
            resultKey:view==='results'?(__hsDeps.AppState.session?.title+'|'+__hsDeps.AppState.session?.sentences?.length):view==='exercise-result'?String(__hsDeps.ExerciseUI.session?.test?.id||'result'):''};
        },
        enter(root,previous,now){
          if(!this.allowed()||!root||now.view==='focus'&&document.getElementById('hs-focus-minimal'))return;
          const top=[...root.children].filter(e=>!e.matches('.hp-companion'));
          const hero=root.querySelector('.h37-lead,.h39-atlas-head,.hen2-course-head,.study-heading,.ex-hero,.fc-top-header,.h5-page-hero,.h38-greeting-row');
          if(previous&&previous.view!==now.view){
            if(this.sourceRect&&hero&&now.view==='course-detail'&&performance.now()-this.sourceRect.at<1500&&this.allowed('flip')){
              // Small, safe shared-card-style expansion, without cloning text or changing layout.
              const r=hero.getBoundingClientRect(),p=this.sourceRect;
              const dx=Math.max(-65,Math.min(65,p.x-r.x)),dy=Math.max(-38,Math.min(38,p.y-r.y));
              this.animate(hero,[{transform:'translate('+dx+'px,'+dy+'px) scale(.96)',opacity:.5},{transform:'translate(0,0) scale(1)',opacity:1}],345);
            }else if(now.view==='course-detail')this.flip(root.querySelector('.dp-roadbook')||hero,1);
            else if(now.view!=='dictation'&&now.view!=='exercise-run'&&now.view!=='focus')this.fade(top[0]||root);
          }
          if(!previous||previous.view!==now.view||previous.course!==now.course||(previous.source==='loading'&&now.source!=='loading')){
            const cards=root.querySelectorAll('.h37-level-card,.h37-topic-row,.h38-tile,.h36-folio,.ex-hub-card,.ex-series-card,.fc-lesson-card,.h5-report-card,.h39-kpi,.hen2-stat');
            [...cards].slice(0,12).forEach((el,i)=>this.fade(el,Math.min(i,7)*28));
            this.stats(root);
          }
          if(now.view==='course-detail'||now.view==='learning-roadmap'){
            const changed=previous?.view===now.view&&(previous.road!==now.road||previous.roadCourse!==now.roadCourse||previous.course!==now.course);
            if(changed){
              this.flip(root.querySelector(now.view==='course-detail'?'.dp-road-page':'.h39-map-page'),now.road<(previous.road||0)?-1:1);
            }else if(previous?.view===now.view&&previous.selected!==now.selected)this.fade(root.querySelector('.dp-selected-card,.h39-book-page'));
          }
          if(now.view==='flashcards'){
            const scene=root.querySelector('.fc-flip-scene'),card=root.querySelector('.srs-prompt-card,.fc-stage-card');
            if(scene&&previous?.view==='flashcards'&&previous.screen==='flip'&&previous.fcIndex!==now.fcIndex){
              const direction=this.pendingSwipe||((now.fcIndex||0)>=(previous.fcIndex||0)?1:-1);
              this.animate(scene,[{transform:'translateX('+(-direction*28)+'px) rotate('+(-direction*2)+'deg)',opacity:.3},{transform:'translateX(0) rotate(0)',opacity:1}],320);
            }else if(card&&previous?.recallIndex!==now.recallIndex){
              this.animate(card,[{transform:'translateX('+(-this.pendingSwipe*22)+'px)',opacity:.45},{transform:'translateX(0)',opacity:1}],260);
            }
            this.pendingSwipe=0;
            if(now.recallDone&&!previous?.recallDone){this.burst(card,true);this.say(card,'Đã hoàn thành phiên ôn!');}
          }
          if(['results','exercise-result'].includes(now.view)&&previous?.view!==now.view){
            const result=root.querySelector('.hen2-result-hero,.ex-result-hero,.qe-result-header,.card')||root;
            this.stats(root);this.burst(result,true);this.say(result,'Hoàn thành phiên luyện tập!');
          }
        },
        stats(root){
          if(!root||!this.allowed())return;
          [...root.querySelectorAll('.h39-kpi strong,.kpi-value,.h5-metrics strong,.hen2-stat strong,.h39-atlas-progress>strong,.srs-stat-card>strong,.h38-streak b')].slice(0,22).forEach(el=>{
            const original=el.textContent.trim();if(!/^\d{1,5}(?:[.,]\d{1,2})?%?$/.test(original)||el.children.length)return;
            const number=Number(original.replace('%','').replace(',','.'));if(!Number.isFinite(number)||number===0)return;
            const ending=original.endsWith('%')?'%':'',decimal=original.includes('.')||original.includes(',');
            const token=Symbol();el._hmCounter=token;let start=performance.now();
            const tick=t=>{if(!el.isConnected||el._hmCounter!==token)return;if(!this.allowed()){el.textContent=original;return;}
              const p=Math.min(1,(t-start)/500),v=number*(1-Math.pow(1-p,3));el.textContent=p===1?original:(decimal?v.toFixed(1):Math.round(v))+ending;if(p<1)requestAnimationFrame(tick);};
            requestAnimationFrame(tick);
          });
          [...root.querySelectorAll('.h39-bars i,.h5-mini-bars i,.h5-report-card .bar i,.h5-report-card .h3-chart i,.h39-ring,.stats-chart-card svg,.h5-heat-cell')].slice(0,100).forEach((el,i)=>{
            if(el.matches('.h5-heat-cell'))this.fade(el,Math.min(i,18)*12);
            else if(el.matches('i'))this.animate(el,[{transform:'scaleY(.05)',transformOrigin:'bottom'},{transform:'scaleY(1)',transformOrigin:'bottom'}],420,{delay:Math.min(i,8)*22});
            else this.animate(el,[{opacity:.25,clipPath:'inset(0 95% 0 0)'},{opacity:1,clipPath:'inset(0 0% 0 0)'}],475);
          });
          const streak=root.querySelector('.h38-streak>span');this.animate(streak,[{transform:'scale(.9)'},{transform:'scale(1.16)'},{transform:'scale(1)'}],550);
        },
        mapMark(map){
          if(!map?.isConnected)return;
          const node=map.querySelector('.dp-map-node.selected,.h39-node.chosen,.ex-nb-node.is-selected')||map.querySelector('.h39-node.next,.ex-nb-node.is-in-progress');
          let marker=map.querySelector(':scope > .hm-map-hani');
          if(!node||!__hsDeps.HenglishPaper.prefs.mascot){marker?.remove();return;}
          const badge=node.querySelector('.dp-node-medal,.h39-node-medal,.ex-nb-circle');if(!badge)return;
          if(!marker){marker=document.createElement('span');marker.className='hm-map-hani';marker.setAttribute('aria-hidden','true');marker.innerHTML=__hsDeps.HenglishPaper.mascot('book');map.appendChild(marker);}
          const r=badge.getBoundingClientRect(),base=map.getBoundingClientRect();
          const x=Math.max(0,Math.min(map.clientWidth-40,r.right-base.left-20)),y=Math.max(0,r.top-base.top-18);
          const identifier=(map.classList.contains('dp-map')?'dp':map.classList.contains('h39-road')?'atlas':'exam')+'|'+(__hsDeps.AppState.currentCourse?.id||__hsDeps.Hen39.courseId||'')+'|'+(__hsDeps.AppState.currentView==='course-detail'?__hsDeps.PaperDictation.page:__hsDeps.Hen39.page);
          const previous=this.haniPositions.get(identifier);this.haniPositions.set(identifier,{x,y});if(this.haniPositions.size>30)this.haniPositions.delete(this.haniPositions.keys().next().value);
          marker.style.left=x+'px';marker.style.top=y+'px';
          if(previous&&(Math.abs(previous.x-x)+Math.abs(previous.y-y)>8))this.animate(marker,[{transform:'translate('+(previous.x-x)+'px,'+(previous.y-y)+'px)'},{transform:'translate(0,0)'}],370);
        },
        // Draw along the measured path, stroke by stroke, rather than sweeping a fixed rectangular track.
        roadDraw(map,original){
          original(map);this.mapMark(map);
          const canvas=map._hpCanvas,nodes=map._hpNodes||[];
          if(!canvas||nodes.length<2||!this.allowed()||map._hmDrawn)return;
          map._hmDrawn=true;
          const w=map.clientWidth,h=map.clientHeight,base=map.getBoundingClientRect();
          if(!w||!h)return;
          const ctx=canvas.getContext('2d');if(!ctx)return;
          let pts=nodes.map(n=>{const b=n.querySelector('.dp-node-medal,.h39-node-medal,.ex-nb-circle');if(!b)return null;const r=b.getBoundingClientRect();return {x:r.left-base.left-map.clientLeft+r.width/2,y:r.top-base.top-map.clientTop+r.height/2};});
          const segs=[],steps=18,one=Number(map.dataset.hpCols)===1;
          for(let j=1;j<pts.length;j++){
            const a=pts[j-1],b=pts[j];if(!a||!b)continue;
            const same=nodes[j-1].style.gridRow===nodes[j].style.gridRow,done=nodes[j-1].matches('.done,.is-completed')&&nodes[j].matches('.done,.is-completed,.hp-goal-achieved');
            let p=[a];if(same||one)p.push(b);else{
              const right=Number(nodes[j-1].style.gridRow)%2===1,room=right?w-12-Math.max(a.x,b.x):Math.min(a.x,b.x)-12;
              const bend=Math.max(0,Math.min(46,room)),edge=right?Math.max(a.x,b.x)+bend:Math.min(a.x,b.x)-bend;
              const mid={x:edge,y:(a.y+b.y)/2},turn=Math.min(Math.abs(b.y-a.y)*.28,36);
              const cubic=(a,c,d,b,t)=>({x:(1-t)**3*a.x+3*(1-t)**2*t*c.x+3*(1-t)*t*t*d.x+t**3*b.x,y:(1-t)**3*a.y+3*(1-t)**2*t*c.y+3*(1-t)*t*t*d.y+t**3*b.y});
              for(let k=1;k<=steps;k++)p.push(cubic(a,{x:edge,y:a.y},{x:edge,y:a.y+turn},mid,k/steps));
              for(let k=1;k<=steps;k++)p.push(cubic(mid,{x:edge,y:b.y-turn},{x:edge,y:b.y},b,k/steps));
            }
            let len=0;for(let k=1;k<p.length;k++)len+=Math.hypot(p[k].x-p[k-1].x,p[k].y-p[k-1].y);
            segs.push({p,len,done});
          }
          const total=segs.reduce((n,s)=>n+s.len,0);if(!total)return;
          const start=performance.now(),dark=document.documentElement.classList.contains('dark'),duration=Math.min(820,350+30*nodes.length);
          const width=canvas.width,height=canvas.height;let token=Symbol();map._hmRoadToken=token;
          const frame=time=>{
            if(!map.isConnected||map._hmRoadToken!==token)return;
            if(!this.allowed()||map.clientWidth!==w||map.clientHeight!==h||canvas.width!==width||canvas.height!==height){original(map);return;}
            const progress=Math.min(1,(time-start)/duration);
            let remaining=total*(1-(1-progress)**2);
            ctx.setTransform(width/w,0,0,height/h,0,0);ctx.clearRect(0,0,w,h);ctx.lineCap='round';ctx.lineJoin='round';
            for(const seg of segs){if(remaining<=0)break;let budget=remaining;ctx.beginPath();ctx.moveTo(seg.p[0].x,seg.p[0].y);
              for(let i=1;i<seg.p.length;i++){const a=seg.p[i-1],b=seg.p[i],d=Math.hypot(b.x-a.x,b.y-a.y);if(budget>=d){ctx.lineTo(b.x,b.y);budget-=d;}else{const t=d?budget/d:0;ctx.lineTo(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t);break;}}
              ctx.setLineDash([]);ctx.lineWidth=one?9:12;ctx.strokeStyle=seg.done?(dark?'#619b82':'#8bc5a9'):(dark?'#45666d':'#b8d5dc');ctx.stroke();
              ctx.lineWidth=1.6;ctx.strokeStyle=dark?'#d3e3e4':'#f9fdfc';ctx.setLineDash([5,6]);ctx.stroke();remaining-=seg.len;
            }
            if(progress<1)requestAnimationFrame(frame);else original(map);
          };requestAnimationFrame(frame);
        },
        button(small=false){
          const b=document.createElement('button');b.type='button';b.className='hm-studio-btn '+(small?'hm-studio-small':'btn btn-outline');b.dataset.hmOpen='';b.title='Motion Studio';b.setAttribute('aria-label','Mở cài đặt hiệu ứng');b.innerHTML=(0,__hsDeps.renderSvgIcon)('sparkles',{width:17,height:17})+'<span>Motion Studio</span>';return b;
        },
        decorate(){
          const root=document.getElementById('view-root'),sidebar=document.getElementById('sidebar');
          if(sidebar&&!sidebar.querySelector('[data-hm-open]')){const anchor=sidebar.querySelector('.hp-rail-help');if(anchor)anchor.after(this.button(true));}
          if(__hsDeps.AppState.currentView==='settings'&&root&&!root.querySelector('[data-hm-open]')){
            const panel=document.createElement('section');panel.className='hm-settings-card';panel.innerHTML='<div><h2>Motion Studio</h2><p>Hiệu ứng chuyển cảnh, âm thanh phản hồi và Hani đồng hành.</p></div>';panel.appendChild(this.button());root.prepend(panel);
          }
          if(__hsDeps.AppState.currentView==='dictation'){const right=document.querySelector('#ws-topbar-holder .workspace-top-right');if(right&&!right.querySelector('[data-hm-open]'))right.appendChild(this.button(true));}
          // Stack depth tracks actual remaining cards, while the original 3D flip uses its own logic.
          const scene=root?.querySelector('.fc-flip-scene');if(scene){const st=__hsDeps.AppState.flashcardState;scene.dataset.hmDepth=String(Math.min(3,Math.max(0,(st.items?.length||0)-(st.index||0)-1)));}
          if(__hsDeps.AppState.currentView==='focus'&&root&&!root.querySelector('.hm-focus-hani')&&__hsDeps.HenglishPaper.prefs.mascot){
            const room=root.querySelector('.focus-room-header-actions');if(room){const h=document.createElement('div');h.className='hm-focus-hani';h.setAttribute('aria-hidden','true');h.innerHTML=__hsDeps.HenglishPaper.mascot('book');room.appendChild(h);}
          }
        },
        open(){
          const d=document.getElementById('hm-studio');if(!d||d.open)return;
          if(document.querySelector('dialog[open]'))return;
          this.refreshDialog();d.showModal();d.querySelector('[data-hm-mode="'+this.prefs.mode+'"]')?.focus({preventScroll:true});
        },
        refreshDialog(){
          const d=document.getElementById('hm-studio');if(!d)return;
          d.innerHTML='<div class="hm-dialog-head"><div><h2 id="hm-studio-title">Motion Studio</h2><p>Cá nhân hóa chuyển động và phản hồi khi học.</p></div><button type="button" class="icon-btn" data-hm-close aria-label="Đóng">'+(0,__hsDeps.renderSvgIcon)('x',{width:20,height:20})+'</button></div>'+
            '<div class="hm-modes" role="group" aria-label="Chế độ chuyển động">'+[['minimal','Tối giản','Không chuyển động trang trí'],['balanced','Cân bằng','Chuyển động tinh tế'],['full','Sống động','Trải nghiệm cuốn sổ đầy đủ']].map(([k,t,sub])=>'<button type="button" data-hm-mode="'+k+'" aria-pressed="'+(this.prefs.mode===k)+'"><strong>'+t+'</strong><small>'+sub+'</small></button>').join('')+'</div>'+
            '<div class="hm-sliders"><label for="hm-intensity">Cường độ chuyển động <output id="hm-intensity-label">'+this.prefs.intensity+'%</output></label><input type="range" id="hm-intensity" min="0" max="100" step="10" value="'+this.prefs.intensity+'"></div>'+
            [['flip','Lật trang và cuốn sách','Chuyển câu, chuyển trang lộ trình'],['spark','Hiệu ứng ăn mừng','Confetti và các mốc thành tích'],['sound','Âm thanh tương tác','Không ảnh hưởng giọng đọc tiếng Anh'],['mascot','Hani đồng hành','Mascot trong các khu vực học tập']].map(([k,t,sub])=>'<label class="hm-switch-row"><span><b>'+t+'</b><small>'+sub+'</small></span><input type="checkbox" data-hm-toggle="'+k+'" '+((k==='mascot'?__hsDeps.HenglishPaper.prefs.mascot:this.prefs[k])?'checked':'')+'></label>').join('')+
            (this.reduced.matches?'<p class="hm-system-note">Thiết bị đang bật giảm chuyển động. Hiệu ứng hình ảnh sẽ tự giảm.</p>':this.lowPower?'<p class="hm-system-note">Thiết bị có tài nguyên hạn chế. HENGLISH giảm hiệu ứng nặng để ưu tiên thao tác học.</p>':'')+
            '<div class="hm-dialog-footer"><button class="btn btn-outline" data-hm-reset>Khôi phục mặc định</button><button class="btn btn-primary" data-hm-close>Hoàn tất</button></div>';
        },
        bind(){
          const d=document.createElement('dialog');d.id='hm-studio';d.setAttribute('aria-labelledby','hm-studio-title');document.body.appendChild(d);
          d.addEventListener('keydown',e=>e.stopPropagation());
          d.addEventListener('close',()=>{if(this.training()&&!__hsDeps.ShortcutManager.isAnyModalOpen())requestAnimationFrame(()=>__hsDeps.UIEngine.focusDictationInput());});
          d.addEventListener('click',e=>{
            if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}
            const b=e.target.closest('button');if(!b)return;
            if(b.hasAttribute('data-hm-close'))d.close();
            else if(b.hasAttribute('data-hm-mode')){this.prefs.mode=b.dataset.hmMode;this.save();d.querySelectorAll('[data-hm-mode]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));}
            else if(b.hasAttribute('data-hm-reset')){this.prefs={...this.defaults};__hsDeps.HenglishPaper.prefs.mascot=true;__hsDeps.HenglishPaper.save();this.save();this.refreshDialog();d.querySelector('[data-hm-mode="full"]')?.focus();}
          });
          d.addEventListener('input',e=>{if(e.target.id==='hm-intensity'){this.prefs.intensity=Number(e.target.value);d.querySelector('#hm-intensity-label').textContent=this.prefs.intensity+'%';this.save();}});
          d.addEventListener('change',e=>{const k=e.target.dataset.hmToggle;if(!k)return;if(k==='mascot'){__hsDeps.HenglishPaper.prefs.mascot=e.target.checked;__hsDeps.HenglishPaper.save();this.decorate();for(const m of __hsDeps.HenglishLayout.maps)this.mapMark(m);}else if(['flip','spark','sound'].includes(k)){this.prefs[k]=e.target.checked;this.save();}});
          document.addEventListener('click',e=>{
            const b=e.target.closest('button');if(!b)return;
            if(b.hasAttribute('data-hm-open')){e.preventDefault();e.stopImmediatePropagation();this.open();return;}
            if(b.matches('[data-open-course]')){const r=b.getBoundingClientRect();this.sourceRect={x:r.x,y:r.y,at:performance.now()};}
            if(b.matches('[data-fc-grade],[data-srs-grade],[data-srs-next]')){this.pendingSwipe=b.dataset.fcGrade==='no'||Number(b.dataset.srsGrade)<=2?-1:1;
              if(b.matches('[data-srs-grade]'))this.animate(b,[{transform:'scale(.96)'},{transform:'scale(1.04)'},{transform:'scale(1)'}],220);}
            if(b.matches('[data-bookmark-sentence],[data-save-word],[data-toggle-vocab],[data-hen2-bookmark],[data-fav-toggle]'))this.animate(b,[{transform:'translateY(-5px)'},{transform:'translateY(0)'}],300);
          },true);
          document.addEventListener('beforeinput',e=>{if(e.target.id==='smart-master-input'&&this.training())this.wordState=this.wordSnapshot();},true);
          document.addEventListener('input',e=>{if(e.target.id==='smart-master-input')this.words(e);});
          document.addEventListener('compositionend',e=>{if(e.target.id==='smart-master-input')this.words(e);});
          this.reduced.addEventListener?.('change',()=>this.apply());
        }
      };
return HenglishMotion;
}
