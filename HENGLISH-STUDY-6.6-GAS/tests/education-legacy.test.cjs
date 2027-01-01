const fs=require('fs'),vm=require('vm'),assert=require('assert/strict')
const h=fs.readFileSync(require('path').join(__dirname,'../static/index.html'),'utf8')
const mod=h.slice(h.indexOf('      const HS7 = {'),h.indexOf('      HS6Navigation.review=()=>HS7.reviewHTML();'))
const home=h.slice(h.indexOf('        tile(',h.indexOf('const Hen38={')),h.indexOf('        active:null, timer:0,pinned:false,',h.indexOf('const Hen38={')))
const hubs=h.slice(h.indexOf('      const HS6Navigation={'),h.indexOf('      Hen33.guide[2]',h.indexOf('      const HS6Navigation={')))
const now=Date.now(),today=new Date(),iso=today.getFullYear()+'-'+String(today.getMonth()+1).padStart(2,'0')+'-'+String(today.getDate()).padStart(2,'0')
const sentence={id:'s1',english:'The test transcript',vietnamese:'Bản dịch'},lesson={id:'l1',name:'Lesson one',sentences:[sentence,{id:'s2',english:'Second sentence'}]},course={id:'c1',name:'Course & one',lessons:[lesson]}
const meta=new Map(lesson.sentences.map(s=>[s.id,{sentence:s,lesson,course}]))
let vocab=new Map([['v1',{id:'v1',phrase:'example <unsafe>',courseName:'Words'}]]),queue=[{testId:'t1',qId:'q1',testName:'Test',wrongCount:2,nextDueAt:now-50,lastWrongAt:now-100,number:1},{testId:'restricted',qId:'q1',wrongCount:5,nextDueAt:now-50}],store={},render=0,lastAction
const escapeHtml=v=>String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')
const A={data:{source:'ready',courses:[course],tests:[{id:'t1'},{id:'restricted'}],classes:[]},settings:{dailyGoal:20},progress:{s1:{attempts:2,latestAccuracy:80,firstAttemptAccuracy:50}},review:{s1:{nextReviewAt:new Date(now-100).toISOString()}},mistakes:{s1:{count:3,wrongWords:{test:2},lastAt:new Date(now).toISOString()}},vocabSRS:{v1:{dueAt:now-100,lastReviewedAt:now,lapses:2,phase:'review'}},vocabMastery:{},currentView:'listening-studio'}
const ctx=vm.createContext({Map,Set,AppState:A,escapeHtml,Date,Math,Intl,todayISO:()=>iso,findSentenceMeta:id=>meta.get(id),renderSvgIcon:i=>'<svg data-i="'+i+'"></svg>',StorageService:{read:(k,d)=>structuredClone(store[k]??d),write:(k,v)=>{store[k]=structuredClone(v);return true},loadSavedSession:()=>null},Hen4:{read:()=>({name:'Han',goal:'toeic',minutes:30}),label:()=>'TOEIC',image:()=>'<img alt="">'},Hen3:{dueRows:f=>f==='upcoming'?[]:[{id:'s1',due:now-100,mistake:true},{id:'s2',due:now+50000,mistake:true}],next:()=>({title:'Lesson',sub:'Course',label:'Start',action:'data-route="courses"'}),insights:()=>''},FlashcardEngine:{getAllAvailableItemsMap:()=>vocab,getDueItems:()=>[...vocab.values()],getDueCount:()=>vocab.size,state:()=>({}),startRecallSession:i=>lastAction=['vocab',i],syncEnhancements:()=>{}},ExerciseUI:{hasAccess:t=>t.id!=='restricted',reviewQueue:()=>queue,history:()=>[{testId:'t1',finishedAt:now,total:10,correct:6,blank:1,category:'TOEIC',skill:'Listening',partStats:[{key:'1',label:'Part 1',total:5,correct:2}],topicStats:[{topic:'Office',total:5,correct:4}]}],startWrongReview:i=>lastAction=['exam',i]},ReviewEngine:{getDueSentenceIds:()=>A.review.s1?['s1']:[],getBookmarkSentenceIds:()=>[]},StatisticsEngine:{getTodayPracticedCount:()=>1,getSummary:()=>({todayPracticed:1})},StudyUI:{dataNotice:()=>''},Router:{navigate:(...a)=>lastAction=a},UIEngine:{render:()=>render++,getLessonStats:()=>({total:2,completed:0,status:'notstarted'})},DictationEngine:{startSession:a=>lastAction=['sentence',a]},showToast:()=>{},showConfirm:()=>{},Hen5:{reportDay:()=>({focus:0}),avatarHTML:()=>''},Hen33:{checked:()=>[],week:()=>[],streak:()=>0},Hen2:{recentHTML:()=>''},StudyPlanner:{read:()=>({view:'week'}),weekBoard:()=>'',goalPanel:()=>'',timerPanel:()=>''},VocabularyEngine:{getAllSheetVocab:()=>[]},setTimeout,clearTimeout})

const handlers={};
ctx.document={addEventListener:(k,f)=>(handlers[k]??=[]).push(f),querySelector:()=>({focus:()=>{}})};
ctx.window={addEventListener:()=>{}};
const eco=h.slice(h.indexOf('      const HS9={'),h.indexOf('      const HS9Cloud='));
vm.runInContext(mod+'\n'+hubs+'\n'+eco+'\nHS7.bind(); HS9.bind(); globalThis.t={HS7,HS9,HS6Navigation};',ctx);
const {HS7:m,HS9:e,HS6Navigation:n}=ctx.t;
const before=m.plan(),actual=JSON.stringify(m.actual()),count=render;
handlers.click[0]({target:{closest:()=>({dataset:{hs7Regenerate:''},disabled:false})}});
assert(render>count);assert(m.planHTML().includes('Đã cập nhật lúc'));assert.equal(JSON.stringify(m.actual()),actual);
const c=e.createClass('Class A'),st=e.addStudent(c.id,'Student 1'),q=e.createQuiz('Quiz 1');
e.renameClass(c.id,'Class new');e.setQuestion(q.id,{prompt:'Pick & choose <script>',options:['a','b','c','d'],key:1,explanation:'Explanation'},-1);
assert.throws(()=>e.setQuestion(q.id,{prompt:'Bad',options:['a','a','b','c'],key:0},-1));
const a=e.assign(c.id,q.id,iso,'Do this');const packet=e.packet(a,st.id);
assert.equal(packet.questions[0].key,undefined);assert.equal(packet.questions[0].explanation,undefined);assert(!JSON.stringify(packet).includes('Student 1'));
assert.equal(a.className,'Class new');e.removeStudent(c.id,st.id);assert.equal(e.read().assignments[0].students.length,1);
e.setQuestion(q.id,{prompt:'Changed',options:['a','b','c','d'],key:0},0);assert.equal(e.read().assignments[0].questions[0].key,1);
const item=e.importFile(packet);assert.throws(()=>e.importFile(packet));assert(e.studentHTML(e.read()).includes('&lt;script&gt;'));
const data=e.read(),entry=data.inbox[0];entry.answers=[1];entry.submittedAt=Date.now();e.save(data);
const report=e.response(entry);report.score=100;const graded=e.importFile(report);assert.equal(graded.correct,1);assert.throws(()=>e.importFile(report));assert.throws(()=>e.importResponse({...report,studentId:'unknown'}));
assert(e.teacherHTML(e.read()).includes('1/1 đúng'));e.tab='studio';assert(e.html().includes('Content Studio'));e.importFile({kind:'henglish-quiz',version:1,title:'Imported',questions:a.questions});assert.equal(e.read().quizzes.length,2);
e.setPrefs({priority:'listen',minutes:'45',target:'Goal',date:iso});const plan=m.plan();assert.equal(plan.minutes,45);assert(plan.tasks.find(t=>t.kind==='listen').reason.includes('Ưu tiên cá nhân'));assert.equal(plan.tasks.reduce((n,t)=>n+t.minutes,0),45);
assert(e.coachHTML().includes('Còn 0 ngày'));assert(e.coachHTML().includes('ngoại tuyến'));assert(n.personal().includes('ecosystem'));
console.log('PASS: regenerate click and status, teacher roster, immutable quiz snapshot, key-free packet, import duplicate validation, canonical grading, AI disclosure, priority affects real plan');
