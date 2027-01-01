// Factory: initialization and patch order are controlled by main.js.
export default function createDataService(__hsDeps){
const DataService = {
        requestId:0,
        async load(forceRefresh){
          const request=++this.requestId, inGas=!!(window.google&&window.google.script&&window.google.script.run);
          const first=__hsDeps.AppState.data.source==='loading'||__hsDeps.AppState.data.source==='error';
          const hasGrants=__hsDeps.ClassAccess.tokens().length>0;
          __hsDeps.AppState.data.syncing=true;__hsDeps.AppState.data.slow=false;__hsDeps.AppState.data.error=null;
          if(first)__hsDeps.AppState.data.source='loading';
          const active=()=>request===this.requestId;
          const paint=()=>{if(!active())return;if(['dictation','results','exercise-run','exercise-result'].includes(__hsDeps.AppState.currentView)&&!first){__hsDeps.UIEngine.updateSidebarBadges();return;}if(['dictation','results','exercise-run','exercise-result'].includes(__hsDeps.AppState.currentView)){__hsDeps.UIEngine.updateSidebarBadges();return;}if(__hsDeps.AppState.currentView==='flashcards'&&__hsDeps.AppState.flashcardState.screen!=='catalog'){__hsDeps.UIEngine.updateSidebarBadges();return;}__hsDeps.UIEngine.render();};
          const commit=(p,source)=>{if(!active()||!p)return false;this.applyPayload(p,source);paint();return true;};
          const slow=setTimeout(()=>{if(active()){__hsDeps.AppState.data.slow=true;if(__hsDeps.AppState.data.source==='loading')paint();else __hsDeps.UIEngine.updateSidebarBadges();}},4500);
          paint();
          let snapshot=null,cached=null,backend=null;
          // Static public content can load in parallel with Apps Script, without exposing a gated class.
          const staticTask=!inGas?__hsDeps.PublicSnapshot.fetch().catch(()=>null):Promise.resolve(null);
          const backendTask=__hsDeps.ClassAccess.available()?__hsDeps.ClassAccess.rpc('getLearningData',__hsDeps.ClassAccess.tokens()).then(x=>x&&Array.isArray(x.courses)?x:null).catch(()=>null):Promise.resolve(null);
          try{
            if(!inGas&&first){
              cached=__hsDeps.PublicSnapshot.sanitize(await Promise.race([__hsDeps.PublicSnapshot.get(),new Promise(r=>setTimeout(()=>r(null),350))])||__hsDeps.StorageService.read('henglish_public_cache_v2',null));
              if(cached&&active())commit(cached,'cache');
            }
            const publicTask=staticTask.then(p=>{snapshot=p;if(p&&active()){__hsDeps.PublicSnapshot.put(__hsDeps.PublicSnapshot.sanitize(p));if(!backend&&(first||(!hasGrants&&__hsDeps.AppState.data.source==='cache'))&&__hsDeps.AppState.data.source!=='gas')commit(p,'github');}return p;});
            backend=await backendTask;
            if(!active())return __hsDeps.AppState.data;
            if(backend){commit(backend,'gas');}
            else{
              await publicTask;
              if(!active())return __hsDeps.AppState.data;
              if(snapshot){if(__hsDeps.AppState.data.source!=='github'||!first)commit(snapshot,'github');}
              else if(!inGas){
                cached=__hsDeps.PublicSnapshot.sanitize(cached||await Promise.race([__hsDeps.PublicSnapshot.get(),new Promise(r=>setTimeout(()=>r(null),500))])||__hsDeps.StorageService.read('henglish_public_cache_v2',null));
                if(!cached&&['github','cache'].includes(__hsDeps.AppState.data.source))cached=__hsDeps.PublicSnapshot.sanitize(__hsDeps.AppState.data);
                if(cached)commit(cached,'cache');
                else commit({courses:[],tests:[],classes:[],privateCourseIds:__hsDeps.ClassAccess.knownPrivate()},'error');
              }else commit({courses:[],tests:[],classes:[],privateCourseIds:__hsDeps.ClassAccess.knownPrivate()},'error');
            }
            if(forceRefresh&&active()&&['gas','github'].includes(__hsDeps.AppState.data.source))(0,__hsDeps.showToast)('Đã làm mới dữ liệu','Nội dung học tập đã được cập nhật.');
          }catch(err){
            if(active()&&__hsDeps.AppState.data.source==='loading')commit({courses:[],tests:[],classes:[],privateCourseIds:__hsDeps.ClassAccess.knownPrivate()},'error');
          }finally{
            clearTimeout(slow);
            if(active()){__hsDeps.AppState.data.syncing=false;__hsDeps.AppState.data.slow=false;if(__hsDeps.AppState.data.source==='error')__hsDeps.AppState.data.error=__hsDeps.LearnerMessages.learningUnavailable;paint();}
          }
          return __hsDeps.AppState.data;
        },
        validateCourses(courses){
          const entries=[], counts=new Map(),ids=new Set(),issues=[];
          const hash=t=>{let h=2166136261;for(const ch of t){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return (h>>>0).toString(36);};
          courses.forEach(c=>(c.lessons||[]).forEach(l=>(l.sentences||[]).forEach((sent,i)=>{
            const original=String(sent._henOriginalId||sent.id||'');entries.push({c,l,sent,i,original});counts.set(original,(counts.get(original)||0)+1);ids.add(original);
          })));
          const remaining=new Map(counts); let duplicates=0;
          for(const {c,l,sent,i,original} of entries){
            const left=remaining.get(original)-1;remaining.set(original,left);
            if(!original||left>0){let id=(original||'sentence')+'~'+hash([c.id,l.id,i,sent.image||''].join('|'));while(ids.has(id))id+='x';ids.add(id);sent._henOriginalId=original;sent.id=id;duplicates++;}
            else sent.id=original;
            delete sent._henReview;
          }
          let incomplete=0;
          courses.forEach(c=>(c.lessons||[]).forEach(l=>{
            const arr=l.sentences||[], part=/\bpart\s*1\b/i.test(c.name)?'part1':/\bpart\s*2\b/i.test(c.name)?'part2':'';
            if(!part)return;
            const orderFallback=part==='part2'&&arr.length%4===0&&arr.length>0&&arr.every((sent,i)=>!__hsDeps.DictationGroupReview.getGroupCode(sent)&&(i%4!==0||/\?\s*$/.test(sent.english||'')));
            if(orderFallback){for(let i=0;i<arr.length;i++)arr[i]._henReview={id:c.id+'|'+l.id+'|'+Math.floor(i/4)*4,mode:part,order:i%4,len:4,image:'',code:''};return;}
            const keyOf=sent=>part==='part1'?(__hsDeps.DictationGroupReview.getGroupCode(sent)||__hsDeps.DictationGroupReview.getImageKey(sent)):__hsDeps.DictationGroupReview.getGroupCode(sent).toLowerCase();
            for(let i=0;i<arr.length;){const key=keyOf(arr[i]);if(!key){if(part==='part1')incomplete++;i++;continue;}let end=i+1;while(end<arr.length&&keyOf(arr[end])===key)end++;
              for(let a=i;a<end;a+=4){const len=Math.min(4,end-a);if(len!==4)incomplete++;
                if(len>=2)for(let j=0;j<len;j++)arr[a+j]._henReview={id:c.id+'|'+l.id+'|'+a,mode:part,order:j,len,image:part==='part1'?__hsDeps.DictationGroupReview.getImageKey(arr[a]):'',code:part==='part2'?key:''};
              }i=end;
            }
          }));
          if(duplicates)issues.push(duplicates+' ID câu trùng/thiếu đã được tách an toàn.');
          if(incomplete)issues.push(incomplete+' nhóm TOEIC chưa đủ 4 câu; không bổ sung đáp án giả.');
          __hsDeps.AppState.data.validation=issues;
        },
        applyPayload(payload,source){
          const oldIndex=__hsDeps.AppState.sentenceIndexMap,oldCourse=__hsDeps.AppState.currentCourse;
          const oldPrivate=new Set(__hsDeps.ClassAccess.knownPrivate());
          const courses=payload.courses||[];this.validateCourses(courses);const privateIds=Array.from(new Set([...(payload.privateCourseIds||[]),...oldPrivate,...courses.filter(c=>c.isPrivate).map(c=>c.id)]));
          const allowed=new Set(courses.map(c=>c.id));
          __hsDeps.StorageService.write(__hsDeps.ClassAccess.knownKey,privateIds);
          __hsDeps.AppState.data.courses=courses;__hsDeps.AppState.data.exerciseNotice='';__hsDeps.AppState.data.tests=(Array.isArray(payload.tests)?payload.tests:[]).filter(t=>source==='gas'||!t.isPrivate);__hsDeps.AppState.data.classes=Array.isArray(payload.classes)?payload.classes:[];__hsDeps.AppState.data.exerciseNotice=__hsDeps.LearnerMessages.exerciseNotice(payload.exerciseNotice,__hsDeps.AppState.data.tests);
          __hsDeps.AppState.data.classesConfigured=!!payload.classesConfigured;__hsDeps.AppState.data.privateCourseIds=privateIds;
          __hsDeps.AppState.data.totalCourses=courses.length;__hsDeps.AppState.data.totalLessons=courses.reduce((n,c)=>n+(c.lessons||[]).length,0);
          __hsDeps.AppState.data.totalSentences=courses.reduce((n,c)=>n+(c.lessons||[]).reduce((m,l)=>m+(l.sentences||[]).length,0),0);
          __hsDeps.AppState.data.source=source;__hsDeps.AppState.data.error=null;
          if(source==='gas'||source==='github'){__hsDeps.AppState.data.lastSyncAt=new Date().toISOString();__hsDeps.StorageService.saveSyncMeta();}
          if(source==='gas')__hsDeps.ClassAccess.prune(__hsDeps.AppState.data.classes);
          const indexMap=new Map();courses.forEach(c=>(c.lessons||[]).forEach(l=>(l.sentences||[]).forEach((s,i)=>indexMap.set(s.id,{sentence:s,lesson:l,course:c,index:i}))));__hsDeps.AppState.sentenceIndexMap=indexMap;
          if(oldCourse)__hsDeps.AppState.currentCourse=courses.find(c=>c.id===oldCourse.id)||null;
          const invalid=__hsDeps.AppState.session.sentences.some(s=>{const prev=oldIndex&&oldIndex.get(s.id);return prev&&(prev.course.isPrivate||privateIds.includes(prev.course.id))&&!allowed.has(prev.course.id);});
          const invalidCourse=__hsDeps.AppState.currentView==='course-detail'&&oldCourse&&!allowed.has(oldCourse.id);
          if(invalid){__hsDeps.DictationGroupReview.stopSeq();__hsDeps.AppState.ui.groupReview=null;clearTimeout(__hsDeps.AppState.ui.autoNextTimer);__hsDeps.AudioEngine.stop();__hsDeps.TimerManager.stop();__hsDeps.StorageService.flushSaveActiveSession();__hsDeps.AppState.session.sentences=[];__hsDeps.AppState.session.checked={};__hsDeps.AppState.session.answers={};__hsDeps.AppState.focusMode=false;document.body.classList.remove('focus-mode');}
          if((invalid&&['dictation','results'].includes(__hsDeps.AppState.currentView))||invalidCourse){__hsDeps.AppState.currentView='classes';(0,__hsDeps.showToast)('Cần xác minh lại','Quyền truy cập khóa học này không còn hiệu lực.','warning');__hsDeps.UIEngine.render();}
          __hsDeps.ExerciseUI.onPayload();
        }
      };
return DataService;
}
