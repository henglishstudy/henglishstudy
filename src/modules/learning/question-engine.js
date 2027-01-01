// Factory: initialization and patch order are controlled by main.js.
export default function createQuestionEngine(__hsDeps){
const QuestionEngine = {
        supported:new Set(['MCQ','FILL','ERROR','TFNG','YNNG','MULTIPLE','MATCHING','ORDERING','DROPDOWN']),
        labels:{MCQ:'Multiple choice',FILL:'Completion / Short answer',ERROR:'Error identification',TFNG:'True / False / Not Given',YNNG:'Yes / No / Not Given',MULTIPLE:'Multiple answers',MATCHING:'Matching',ORDERING:'Ordering',DROPDOWN:'Dropdown'},
        norm(value,ignoreCase=true){let t=String(value??'').normalize('NFC').trim().replace(/\s+/g,' ');return ignoreCase?t.toLowerCase():t;},
        alternatives(q){return String(q.answer??'').split('|').map(x=>x.trim()).filter(Boolean);},
        list(value){return Array.isArray(value)?value.map(x=>String(x)):String(value??'').split('|').map(x=>x.trim()).filter(Boolean);},
        object(value){try{const parsed=typeof value==='string'?JSON.parse(value):value;return parsed&&typeof parsed==='object'&&!Array.isArray(parsed)?parsed:{};}catch(e){return {};}},
        items(raw){
          return (Array.isArray(raw)?raw:[]).map((x,i)=>x&&typeof x==='object'?{id:String(x.id??i+1),text:String(x.text??x.label??'').trim()}:{id:String(i+1),text:String(x??'').trim()}).filter(x=>x.id&&x.text);
        },
        unique(items){return items.length>0&&new Set(items.map(x=>x.id)).size===items.length;},
        optionEntries(q){
          if(q.type==='TFNG'||q.type==='YNNG')return (q.type==='TFNG'?['TRUE','FALSE','NOT GIVEN']:['YES','NO','NOT GIVEN']).map(x=>({key:x,text:x}));
          const d=q.data||{},source=Array.isArray(d.options)&&d.options.length?d.options:q.options;
          return this.items(source).map(x=>({key:x.id,text:x.text}));
        },
        labelFor(key){return /^\d+$/.test(key)&&Number(key)>=1&&Number(key)<=26?String.fromCharCode(64+Number(key)):key;},
        matchingSpec(q,g){
          if(q._match)return q._match;
          const d=q.data||{},gd=(g&&g.data)||{};
          const left=this.items(d.left),right=this.items(d.right&&d.right.length?d.right:gd.matchingChoices&&gd.matchingChoices.length?gd.matchingChoices:(gd.mapLabels||[]).map(x=>({id:x.id,text:x.id})));
          return {left,right,reuse:d.reuseRight!==false,shared:d.rightSource==='group',layout:String(d.layout||'')};
        },
        orderingSpec(q){return this.items((q.data||{}).items);},
        selectCount(q){const n=Number((q.data||{}).selectCount);return Number.isInteger(n)&&n>0?n:this.alternatives(q).length;},
        matchValue(q,v){const spec=this.matchingSpec(q),obj=this.object(v),clean=Object.create(null);for(const l of spec.left){const val=Object.prototype.hasOwnProperty.call(obj,l.id)?String(obj[l.id]??''):'';if(spec.right.some(r=>r.id===val))clean[l.id]=val;}return clean;},
        answered(value){return String(value??'').trim().length>0&&String(value)!=='{}'&&String(value)!=='[]';},
        complete(q,v){
          if(!this.answered(v))return false;
          if(q.type==='MULTIPLE'){const a=this.list(v);return a.length===this.selectCount(q)&&new Set(a).size===a.length&&a.every(k=>this.optionEntries(q).some(o=>o.key===k));}
          if(q.type==='ORDERING'){const a=this.list(v),items=this.orderingSpec(q);return a.length===items.length&&new Set(a).size===a.length&&a.every(k=>items.some(o=>o.id===k));}
          if(q.type==='MATCHING'){const spec=this.matchingSpec(q),obj=this.matchValue(q,v),keys=Object.values(obj);return keys.length===spec.left.length&&(spec.reuse||new Set(keys).size===keys.length);}
          if(q.type==='FILL')return true;
          return this.optionEntries(q).some(o=>o.key===String(v));
        },
        points(q){const n=Number(q.points);return Number.isFinite(n)&&n>0?n:1;},
        check(q,value){
          if(!this.answered(value))return {state:'blank',earned:0};
          const d=q.data||{},points=this.points(q);let right=false,reason='',earned=0;
          if(q.type==='FILL'){
            const ignore=d.ignoreCase!==false,normalized=this.norm(value,ignore),limit=Number(d.maxWords);
            if(limit>0&&normalized.split(/\s+/).length>limit)reason='Vượt quá giới hạn số từ.';
            else right=this.alternatives(q).some(a=>this.norm(a,ignore)===normalized);
          }else if(q.type==='MULTIPLE'){
            const selected=this.list(value),target=this.alternatives(q);
            right=this.complete(q,value)&&selected.length===target.length&&target.every(x=>selected.includes(x));
            if(!this.complete(q,value))reason='Chưa chọn đủ số phương án yêu cầu.';
          }else if(q.type==='ORDERING'){
            const selected=this.list(value),target=this.alternatives(q);
            right=this.complete(q,value)&&selected.length===target.length&&selected.every((x,i)=>x===target[i]);
            if(!this.complete(q,value))reason='Chưa sắp xếp đủ các mục.';
          }else if(q.type==='MATCHING'){
            const spec=this.matchingSpec(q),given=this.matchValue(q,value),target=this.object(q.answer);
            const used=new Set();let hits=0;
            spec.left.forEach(l=>{const ans=given[l.id];if(ans&&(!spec.reuse&&used.has(ans)))return;if(ans)used.add(ans);if(ans&&ans===String(target[l.id]))hits++;});
            right=spec.left.length>0&&hits===spec.left.length&&this.complete(q,value);
            reason=hits+'/'+spec.left.length+' cặp đúng.';
            if(!right&&hits>0&&d.scoreMode!=='allOrNothing')earned=points*hits/spec.left.length;
          }else if(q.type==='TFNG'||q.type==='YNNG')right=this.norm(value)===this.norm(q.answer);
          else right=String(value)===String(q.answer).trim();
          if(right)earned=points;
          return {state:right?'correct':earned>0?'partial':'wrong',earned,reason};
        },
        media(value,kind){
          const raw=String(value||'').trim();
          if(!raw||/^media\/demo\//i.test(raw.replace(/^\.\//,'')))return '';
          if(/^https?:\/\//i.test(raw))return kind==='image'?(0,__hsDeps.normalizeImageUrl)(raw):raw;
          if(/^(?:\.\/)?[\w-]+(?:\/[\w.%-]+)+$/i.test(raw)&&!raw.includes('..'))return raw;
          return '';
        },
        mapLabels(g){return (Array.isArray((g.data||{}).mapLabels)?g.data.mapLabels:[]).filter(x=>x&&x.id!=null&&Number.isFinite(Number(x.x))&&Number.isFinite(Number(x.y))&&Number(x.x)>=0&&Number(x.x)<=100&&Number(x.y)>=0&&Number(x.y)<=100).map(x=>({id:String(x.id),x:Number(x.x),y:Number(x.y)}));},
        underlineRanges(q){
          const text=String(q.text||''),out=[];
          for(const o of this.optionEntries(q)){
            let start=text.indexOf(o.text);
            while(start>=0&&out.some(r=>start<r.end&&start+o.text.length>r.start))start=text.indexOf(o.text,start+1);
            if(start<0)return [];
            out.push({start,end:start+o.text.length,key:o.key,text:o.text});
          }
          return out.sort((a,b)=>a.start-b.start);
        },
        contextGroup(test,g){
          const seen=new Set();let c=g;
          while(c&&c.data&&c.data.passageRef){
            if(seen.has(c.id))return null;seen.add(c.id);
            c=(test.groups||[]).find(x=>x.id===c.data.passageRef);
          }
          return c||null;
        },
        audioInfo(q,g){
          const d=q.data||{},transcript=String(d.transcript||g.transcript||''),url=this.media(q.audio||g.audio,'audio');
          return {url,transcript,scope:q.audio||d.transcript?'question':'group'};
        },
        hasValidSlot(q,g){
          if(!q||!g)return false;
          const d=q.data||{},gd=g.data||{};
          const slotId=String(d.slotId||'').replace(/^\[|\]$/g,'').trim();
          const sec=String(g.part||g.section||'');
          const isCloze=/\bpart\s*6\b/i.test(sec)||gd.layout==='cloze';
          if(!isCloze||q.type!=='MCQ')return false;
          const docsText=Array.isArray(gd.documents)?gd.documents.map(x=>String(x?.text||x?.content||'')).join('\n'):'';
          const combined=[g.passage,gd.text,docsText].filter(Boolean).join('\n');
          if(slotId&&(combined.includes('['+slotId+']')||(Array.isArray(gd.slots)&&gd.slots.some(s=>s&&String(s.id)===slotId))))return true;
          if(Array.isArray(gd.slots)&&gd.slots.some(s=>s&&(Number(s.order)===Number(q.questionNumber||q.order))))return true;
          return false;
        },
        reason(q,g,test){
          if(!this.supported.has(q.type))return 'type';
          const hasText=String(q.text||'').trim().length>0||this.hasValidSlot(q,g);
          if(q.invalidData||g.invalidData||!hasText||!String(q.answer??'').trim()||!this.contextGroup(test,g))return 'data';
          if(q.type==='FILL'){
            const max=Number((q.data||{}).maxWords);
            if(!this.alternatives(q).length||(max>0&&!this.alternatives(q).some(x=>x.split(/\s+/).length<=max)))return 'data';
          }else if(q.type==='MATCHING'){
            const spec=this.matchingSpec(q,g),a=this.object(q.answer);
            if(!this.unique(spec.left)||!this.unique(spec.right)||Object.keys(a).length!==spec.left.length||!spec.left.every(l=>Object.prototype.hasOwnProperty.call(a,l.id)&&spec.right.some(r=>r.id===String(a[l.id])))||(!spec.reuse&&new Set(Object.values(a).map(String)).size!==spec.left.length))return 'data';
          }else if(q.type==='ORDERING'){
            const items=this.orderingSpec(q),a=this.alternatives(q);
            if(!this.unique(items)||items.length<2||a.length!==items.length||new Set(a).size!==a.length||!a.every(x=>items.some(i=>i.id===x)))return 'data';
          }else{
            const opts=this.optionEntries(q),a=this.alternatives(q);
            if(opts.length<2||new Set(opts.map(o=>o.key)).size!==opts.length)return 'data';
            if(q.type==='MULTIPLE'){
              if(a.length!==this.selectCount(q)||new Set(a).size!==a.length||!a.every(k=>opts.some(o=>o.key===k)))return 'data';
            }else if(!opts.some(o=>q.type==='TFNG'||q.type==='YNNG'?this.norm(o.key)===this.norm(q.answer):o.key===String(q.answer).trim()))return 'data';
            if(q.type==='ERROR'&&this.underlineRanges(q).length!==opts.length)return 'data';
          }
          const map=['map','diagram','plan'].includes((g.data||{}).layout)&&this.mapLabels(g).length>0;
          if(((q.image||(q.data||{}).imagePlaceholder)&&!this.media(q.image,'image'))||(!map&&(g.image||(g.data||{}).imagePlaceholder)&&!this.media(g.image,'image')))return 'media';
          if(String(test.skill||'').toLowerCase()==='listening'){
            const a=this.audioInfo(q,g);if(!a.url&&!a.transcript)return 'media';
          }
          return '';
        },
        meta(test){
          const catRaw=String(test.category||'GENERAL').toUpperCase();
          const category=['TOEIC','IELTS','TNTHPT','GENERAL'].includes(catRaw)?catRaw:'GENERAL';
          const skill=String(test.skill||'Mixed').trim()||'Mixed';
          const name=String(test.name||'');
          const seriesMatch=name.match(/\b(ETS\s*20\d{2}|Cambridge\s*\d+|IELTS\s*\d+|Hackers\s*\d+|YBM\s*\d+|Economy\s*\d+)\b/i);
          const series=String(test.series||(seriesMatch?seriesMatch[1].replace(/\s+/g,' '):'')).trim()||'Khác';
          const total=(test.groups||[]).reduce((s,g)=>s+((g.questions||[]).length),0);
          const isFull=Boolean(test.isFullTest)||(category==='TOEIC'&&total>=100)||(category==='IELTS'&&total>=40)||(category==='TNTHPT'&&total>=40);
          return {category,skill,series,total,isFull,code:String(test.id||'')};
        },
        partInfo(test,g){
          const sec=String(g.part||g.section||'').trim();
          const pm=sec.match(/\bpart\s*(\d+)/i);
          if(pm){const num=Number(pm[1]);return {key:'part-'+num,label:'Part '+num,order:num};}
          const sm=sec.match(/\bsection\s*(\d+)/i);
          if(sm){const num=Number(sm[1]);return {key:'section-'+num,label:'Section '+num,order:num};}
          const passM=sec.match(/\bpassage\s*(\d+)/i);
          if(passM){const num=Number(passM[1]);return {key:'passage-'+num,label:'Passage '+num,order:num};}
          const cleanKey=sec?sec.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''):('group-'+(g.order||1));
          return {key:cleanKey||'group-1',label:sec||'Phần '+(g.order||1),order:Number(g.order)||99};
        },
        questionNumber(test,g,raw,seqNum,totalCount){
          const d=(raw&&raw.data)||{};
          const explicit=Number(raw?.questionNumber??raw?.questionNo??raw?.displayNumber??d.questionNumber??d.questionNo??d.number??0);
          if(Number.isInteger(explicit)&&explicit>0)return explicit;
          const baseStart=Number(test?.startNumber||test?.data?.startNumber||0);
          if(Number.isInteger(baseStart)&&baseStart>0)return baseStart+seqNum-1;
          const isToeicReading=String(test?.category||'').toUpperCase()==='TOEIC'&&String(test?.skill||'').toLowerCase()==='reading';
          if(isToeicReading&&totalCount>=100)return 100+seqNum;
          return seqNum;
        },
        parts(test){
          const map=new Map();
          let seq=0;
          const totalCount=(test.groups||[]).reduce((s,g)=>s+(g.questions||[]).length,0);
          for(const g of (test.groups||[])){
            const info=this.partInfo(test,g);
            if(!map.has(info.key))map.set(info.key,{key:info.key,label:info.label,order:info.order,count:0,available:0,firstNum:null,lastNum:null,groupIds:[]});
            const p=map.get(info.key);
            if(!p.groupIds.includes(g.id))p.groupIds.push(g.id);
            for(const raw of (g.questions||[])){
              seq++;
              const num=this.questionNumber(test,g,raw,seq,totalCount);
              p.count++;
              if(p.firstNum===null||num<p.firstNum)p.firstNum=num;
              if(p.lastNum===null||num>p.lastNum)p.lastNum=num;
              const q=raw.type==='MATCHING'?{...raw,_match:this.matchingSpec(raw,g)}:raw;
              if(!this.reason(q,g,test))p.available++;
            }
          }
          return [...map.values()].sort((a,b)=>a.order-b.order);
        },
        scopeDuration(test,scopeKey,plan){
          const baseMin=(()=>{const n=Number(String(test.duration||'').replace(',','.'));return Number.isFinite(n)&&n>0&&n<=600?n:15;})();
          if(!scopeKey||scopeKey==='all')return baseMin;
          const meta=this.meta(test);
          if(meta.category==='TOEIC'&&meta.skill.toLowerCase()==='reading'&&meta.total>=100){
            if(scopeKey==='part-5')return 20;
            if(scopeKey==='part-6')return 12;
            if(scopeKey==='part-7')return 43;
          }
          const ratio=meta.total>0?(plan.total||plan.available)/meta.total:1;
          return Math.max(5,Math.round(baseMin*ratio));
        },
        extractVocab(q,g){
          const out=[],seen=new Set();
          const add=(term,meaning='')=>{
            const clean=String(term||'').trim();
            if(!clean||clean.length<2)return;
            const k=clean.toLowerCase();if(seen.has(k))return;seen.add(k);
            out.push({term:clean,meaning:String(meaning||'').trim()});
          };
          const d=(q&&q.data)||{};
          if(Array.isArray(d.vocab)){
            d.vocab.forEach(item=>{
              if(typeof item==='string'){const [t,m]=item.split(/\s*[—–\-:]\s*/);add(t,m||'');}
              else if(item&&typeof item==='object')add(item.term||item.word||item.en,item.meaning||item.vi||item.def||'');
            });
          }
          return out.slice(0,8);
        },
        validateTest(test){
          const errors=[],warnings=[];
          const groups=Array.isArray(test?.groups)?test.groups:[];
          const seenQ=new Set(),seenNums=new Set(),partCounts={};
          const meta=this.meta(test||{});
          let total=0,seq=0;
          const totalCount=groups.reduce((s,g)=>s+((g.questions||[]).length),0);
          for(const g of groups){
            const info=this.partInfo(test,g);
            const gqs=Array.isArray(g.questions)?g.questions:[];
            if(!gqs.length)warnings.push('Nhóm '+g.id+' chưa có câu hỏi.');
            if(g.data?.passageRef&&!this.contextGroup(test,g))errors.push('Nhóm '+g.id+' lỗi liên kết passageRef.');
            const isPart6=info.key==='part-6'||g.data?.layout==='cloze',isPart7=info.key==='part-7';
            const docsCombined=Array.isArray(g.data?.documents)?g.data.documents.map(d=>String(d?.text||d?.content||'')).join('\n'):'';
            const passageText=[String(g.passage||g.data?.text||''),docsCombined].filter(Boolean).join('\n');
            if(isPart7&&!passageText.trim()){
              errors.push('Nhóm Part 7 ('+g.id+') thiếu nội dung văn bản.');
            }
            for(const raw of gqs){
              total++;seq++;
              partCounts[info.key]=(partCounts[info.key]||0)+1;
              if(!raw.id)errors.push('Câu #'+seq+' thiếu Question ID.');
              else if(seenQ.has(raw.id))errors.push('Trùng Question ID: '+raw.id);
              else seenQ.add(raw.id);
              const qNum=this.questionNumber(test,g,raw,seq,totalCount);
              if(seenNums.has(qNum))errors.push('Trùng số câu: '+qNum);
              else seenNums.add(qNum);
              if(raw.type==='MCQ'){
                const opts=this.optionEntries(raw);
                if(opts.length!==4)warnings.push('Câu '+qNum+' có '+opts.length+' phương án (chuẩn MCQ: 4).');
                if(!['1','2','3','4'].includes(String(raw.answer||'').trim())&&!opts.some(o=>o.key===String(raw.answer||'').trim()))errors.push('Câu '+qNum+' đáp án không hợp lệ ('+raw.answer+').');
              }
              if(isPart6&&raw.data?.slotId){
                const sid=String(raw.data.slotId).replace(/^\[|\]$/g,'').trim();
                if(sid&&!passageText.includes('['+sid+']'))warnings.push('Part 6 câu '+qNum+' thiếu chỗ trống ['+sid+'] trong đoạn văn.');
              }
              const why=this.reason(raw.type==='MATCHING'?{...raw,_match:this.matchingSpec(raw,g)}:raw,g,test);
              if(why==='data')errors.push('Câu '+qNum+' ('+(raw.id||'')+') dữ liệu chưa hợp lệ.');
              else if(why==='media')warnings.push('Câu '+qNum+' ('+(raw.id||'')+') thiếu media/audio.');
            }
          }
          if(meta.category==='TOEIC'&&meta.skill.toLowerCase()==='reading'&&total>=100){
            if(total!==100)errors.push('Đề TOEIC Full Reading cần đúng 100 câu (hiện có '+total+').');
            if((partCounts['part-5']||0)!==30)warnings.push('Part 5 nên có 30 câu (hiện có '+(partCounts['part-5']||0)+').');
            if((partCounts['part-6']||0)!==16)warnings.push('Part 6 nên có 16 câu (hiện có '+(partCounts['part-6']||0)+').');
            if((partCounts['part-7']||0)!==54)warnings.push('Part 7 nên có 54 câu (hiện có '+(partCounts['part-7']||0)+').');
            const missing=[];for(let n=101;n<=200;n++)if(!seenNums.has(n))missing.push(n);
            if(missing.length)warnings.push('Thiếu số câu TOEIC Reading: '+missing.slice(0,8).join(', ')+(missing.length>8?'…':''));
          }
          return {valid:errors.length===0,total,errors,warnings,partCounts};
        },
        plan(test,scopeKey='all'){
          const entries=[],skipped={type:0,data:0,media:0};let seq=0,scopedTotal=0;
          const totalCount=(test.groups||[]).reduce((s,g)=>s+(g.questions||[]).length,0);
          for(const g of (test.groups||[])){
            const pInfo=this.partInfo(test,g);
            const inScope=!scopeKey||scopeKey==='all'||pInfo.key===scopeKey;
            for(const raw of (g.questions||[])){
              seq++;
              const displayNum=this.questionNumber(test,g,raw,seq,totalCount);
              if(!inScope)continue;
              scopedTotal++;
              const q=raw.type==='MATCHING'?{...raw,_match:this.matchingSpec(raw,g)}:raw;
              const why=this.reason(q,g,test);
              if(why)skipped[why]++;
              else entries.push({q,g,number:displayNum,seqNumber:seq,partKey:pInfo.key,partLabel:pInfo.label,index:entries.length});
            }
          }
          return {entries,total:scopedTotal,fullTotal:totalCount,skipped,available:entries.length,scopeKey:scopeKey||'all'};
        },
        score(entries,answers){
          let possible=0,earned=0,correct=0,partial=0,wrong=0,blank=0;
          const partMap=new Map(),topicMap=new Map();
          const results=entries.map(e=>{
            const value=answers[e.q.id]??'',r=this.check(e.q,value);possible+=this.points(e.q);earned+=r.earned;
            if(r.state==='correct')correct++;else if(r.state==='partial')partial++;else if(r.state==='wrong')wrong++;else blank++;
            const pk=e.partKey||'part',pl=e.partLabel||e.g.section||'Phần';
            if(!partMap.has(pk))partMap.set(pk,{key:pk,label:pl,total:0,correct:0,partial:0,wrong:0,blank:0,earned:0,possible:0});
            const pm=partMap.get(pk);pm.total++;pm.earned+=r.earned;pm.possible+=this.points(e.q);pm[r.state]++;
            const topic=String(e.q.topic||'').trim()||'Chung';
            if(!topicMap.has(topic))topicMap.set(topic,{topic,total:0,correct:0,wrong:0,blank:0,partial:0});
            const tm=topicMap.get(topic);tm.total++;tm[r.state]++;
            return {...e,...r,value};
          });
          const partStats=[...partMap.values()].map(p=>({...p,pct:p.total?Math.round(p.correct/p.total*100):0}));
          const topicStats=[...topicMap.values()].map(t=>({...t,pct:t.total?Math.round(t.correct/t.total*100):0})).sort((a,b)=>a.pct-b.pct||b.wrong-a.wrong);
          return {results,possible,earned,correct,partial,wrong,blank,pct:possible?Math.round(earned/possible*100):0,partStats,topicStats};
        },
        answerText(q,value){
          if(!this.answered(value))return 'Chưa trả lời';
          if(q.type==='FILL')return String(value);
          if(q.type==='TFNG'||q.type==='YNNG')return String(value).toUpperCase();
          if(q.type==='MATCHING'){const spec=this.matchingSpec(q),a=this.object(value);return spec.left.map(l=>l.text+' → '+(spec.right.find(r=>r.id===String(a[l.id]))?.text||'-')).join('\n');}
          if(q.type==='ORDERING'){const items=this.orderingSpec(q);return this.list(value).map((id,i)=>(i+1)+'. '+(items.find(x=>x.id===id)?.text||id)).join('\n');}
          return this.list(value).map(k=>{const o=this.optionEntries(q).find(x=>x.key===k);return o?this.labelFor(k)+'. '+o.text:k;}).join(' / ');
        },
        correctText(q){return q.type==='FILL'?this.alternatives(q).join(' / '):this.answerText(q,q.answer);},
        profile(test,g){
          const cat=String(test.category||'').toUpperCase(),skill=String(test.skill||'').toLowerCase(),part=Number((String(g.section||'').match(/\bpart\s*(\d+)/i)||[])[1]);
          if(cat==='IELTS'&&skill==='reading')return {key:'ielts-reading',name:'IELTS Reading',grouped:true,part};
          if(cat==='IELTS'&&skill==='listening')return {key:'ielts-listening',name:'IELTS Listening',grouped:true,part};
          if(cat==='TOEIC'&&skill==='reading')return {key:'toeic-reading',name:'TOEIC Reading',grouped:part!==5,part};
          if(cat==='TOEIC'&&skill==='listening')return {key:'toeic-listening',name:'TOEIC Listening',grouped:part!==1&&part!==2,part};
          if(cat==='TNTHPT')return {key:'tnthpt',name:'TN THPT',grouped:true,part};
          return {key:'general',name:'General Practice',grouped:false,part};
        },
        estimateScore(test,r,scopeKey='all'){
          if(!test||!r||!r.possible)return null;
          const m=this.meta(test),pct=Math.max(0,Math.min(100,Number(r.pct)||0));
          const isPartial=scopeKey&&scopeKey!=='all';
          const round5=n=>Math.max(5,Math.min(495,Math.round(n/5)*5));
          if(m.category==='TOEIC'){
            if(m.skill.toLowerCase()==='listening'){
              const est=pct<=5?5:pct>=96?495:round5(pct*4.9+15);
              return {label:'Listening ước tính',value:est+' / 495',note:isPartial?'Quy đổi tham khảo từ phần lẻ':'Thang điểm chuẩn TOEIC'};
            }
            const est=pct<=5?5:pct>=97?495:round5(pct*4.95);
            return {label:'Reading ước tính',value:est+' / 495',note:isPartial?'Quy đổi tham khảo từ phần lẻ':'Thang điểm chuẩn TOEIC'};
          }
          if(m.category==='IELTS'){
            const table=[[97,9.0],[92,8.5],[87,8.0],[80,7.5],[74,7.0],[66,6.5],[57,6.0],[47,5.5],[38,5.0],[30,4.5],[22,4.0],[15,3.5],[8,3.0]];
            let band=2.5;
            for(const [minPct,b] of table){if(pct>=minPct){band=b;break;}}
            return {label:'Band ước tính',value:band.toFixed(1)+' / 9.0',note:isPartial?'Tham khảo từ phần luyện':'IELTS '+m.skill};
          }
          if(m.category==='TNTHPT'){
            const s10=(Math.round((pct/10)*4)/4).toFixed(2).replace(/\.00$/,'');
            return {label:'Điểm ước tính',value:s10+' / 10',note:isPartial?'Quy đổi từ phần lẻ':'Thang điểm THPT'};
          }
          return null;
        }
      };
return QuestionEngine;
}
