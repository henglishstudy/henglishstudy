const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),crypto=require('crypto');
const g=fs.readFileSync(process.argv[2]||require('path').join(__dirname,'../gas/Code.gs'),'utf8');
const store=new Map(),sheets=new Map(),cache=new Map();let lock=false,calls=0;
class Range{constructor(sh,r,c,n=1,m=1){Object.assign(this,{sh,r,c,n,m})}getDisplayValues(){return Array.from({length:this.n},(_,i)=>Array.from({length:this.m},(_,j)=>this.sh.rows[this.r+i-1]?.[this.c+j-1]??''));}
setValues(v){for(let i=0;i<v.length;i++){const row=this.sh.rows[this.r+i-1]??(this.sh.rows[this.r+i-1]=[]);for(let j=0;j<v[i].length;j++){let s=String(v[i][j]??'');if(s.startsWith("'"))s=s.slice(1);else if(/^\s*=/.test(s))throw Error('Unexpected formula '+s);row[this.c+j-1]=s;}}return this;}
setValue(v){return this.setValues([[v]])}setNumberFormat(){return this}setBackground(){return this}setFontColor(){return this}setFontWeight(){return this}setDataValidation(){return this}}
class Sheet{constructor(name){this.name=name;this.rows=[]}getRange(...args){return new Range(this,...args)}getDataRange(){return this.getRange(1,1,Math.max(1,this.rows.length),Math.max(1,...this.rows.map(r=>r.length)))}getLastRow(){return this.rows.length}setFrozenRows(){}getMaxRows(){return 1000}setColumnWidth(){}}
const ss={getSheetByName:n=>sheets.get(n)||null,insertSheet:n=>{assert(!sheets.has(n));const s=new Sheet(n);sheets.set(n,s);return s},getSpreadsheetTimeZone:()=> 'Asia/Ho_Chi_Minh'};
const blob=b=>({getBytes:()=>Buffer.from(b),getDataAsString:()=>Buffer.from(b).toString('utf8')});
const dateFmt=d=>new Date(d.getTime()+7*3600000).toISOString().slice(0,10);
const ctx=vm.createContext({console,Date,JSON,Map,Set,Number,Math,Array,String,Error,PropertiesService:{getScriptProperties:()=>({getProperty:k=>store.get(k)||null,setProperty:(k,v)=>store.set(k,v)})},CacheService:{getScriptCache:()=>({get:k=>cache.get(k)||null,put:(k,v)=>cache.set(k,v)})},SpreadsheetApp:{openById:()=>ss,flush(){},newDataValidation:()=>({requireValueInList:()=>({setAllowInvalid:()=>({build:()=>({})})})})},LockService:{getScriptLock:()=>({tryLock:()=>{if(lock)return false;lock=true;return true},waitLock:()=>{assert(!lock);lock=true},releaseLock:()=>{assert(lock);lock=false}})},Utilities:{getUuid:()=>crypto.randomUUID(),base64EncodeWebSafe:x=>Buffer.from(x).toString('base64url'),base64DecodeWebSafe:x=>Buffer.from(x,'base64url'),newBlob:blob,computeHmacSha256Signature:(a,k)=>crypto.createHmac('sha256',k).update(a).digest(),parseDate:s=>new Date(s.replace(' ','T')+'+07:00'),formatDate:dateFmt},Logger:{log:()=>{}},UrlFetchApp:{fetch:()=>{calls++;return {getResponseCode:()=>200,getContentText:()=>JSON.stringify({output:[{content:[{type:'output_text',text:'Advice'}]}]})}}}});
vm.runInContext(g+'\nglobalThis.test={setupEducationEcosystem_,rotateEducationTeacherCode_,ecRpc,readClasses_,verifyToken_,EC_SCHEMA};',ctx);
const {setupEducationEcosystem_:setup,rotateEducationTeacherCode_:rotate,ecRpc:rpc,readClasses_:readClasses,verifyToken_:verify}=ctx.test;
const create=setup(),teacherCode=create.teacherCode;assert(teacherCode.startsWith('T-'));assert.equal(create.created.length,6);assert.equal(setup().teacherCode,null);
const result=(a,t,p)=>{const r=rpc(a,t,p);assert(r.ok,JSON.stringify(r));return r;};
const denied=(a,t,p)=>assert.equal(rpc(a,t,p).ok,false);
const auth=result('login','',{code:teacherCode}),T=auth.token;
denied('snapshot','',{});denied('createClass','fake',{name:'x'});assert.equal(rpc('login','',{code:'wrong'}).ok,false);
const c1=result('createClass',T,{name:'=Class A'}),c2=result('createClass',T,{name:'Class B'});
assert.equal(readClasses(ss).classes.find(c=>c.id===c1.id).name,'=Class A');
const before=sheets.get('CLASSES').rows.find(r=>r[0]===c1.id).slice();result('renameClass',T,{classId:c1.id,name:'Class A renamed'});const after=sheets.get('CLASSES').rows.find(r=>r[0]===c1.id);assert.equal(after[2],before[2]);
const s1=result('addStudent',T,{classId:c1.id,name:'Student 1'}),s2=result('addStudent',T,{classId:c1.id,name:'Student 2'}),s3=result('addStudent',T,{classId:c2.id,name:'Student 3'});
const S1=result('login','',{code:s1.studentCode}),S2=result('login','',{code:s2.studentCode}),S3=result('login','',{code:s3.studentCode});
assert(verify(S1.classGrant.token,readClasses(ss).classes));assert(!JSON.stringify(sheets.get('EDU_STUDENTS').rows).includes(s1.studentCode));
denied('createQuiz',S1.token,{title:'No'});denied('addStudent',S1.token,{classId:c1.id,name:'No'});
const q=result('createQuiz',T,{title:'Quiz'}),question={prompt:'What is 1+1?',options:['one','two','three','four'],key:1,explanation:'Right'};
result('setQuestion',T,{quizId:q.id,question});const teacherData=result('snapshot',T,{}).data,qid=teacherData.quizzes[0].questions[0].id;
const due='2099-01-01',a=result('assign',T,{classId:c1.id,quizId:q.id,due,instructions:'Try it'});
const selected=result('assign',T,{classId:c1.id,quizId:q.id,due,studentIds:[s1.id]});
result('setQuestion',T,{quizId:q.id,questionId:qid,question:{...question,key:0}});
const data1=result('snapshot',S1.token,{}).data,data2=result('snapshot',S2.token,{}).data,data3=result('snapshot',S3.token,{}).data;
assert.equal(data1.inbox.length,2);assert.equal(data2.inbox.length,1);assert.equal(data3.inbox.length,0);
assert(!JSON.stringify(data1).includes('"key"'));assert(!JSON.stringify(data1).includes('"explanation"'));assert(!JSON.stringify(data1).includes('Student 2'));
denied('submit',S3.token,{assignmentId:a.id,answers:[1],revision:0});denied('submit',S2.token,{assignmentId:selected.id,answers:[1],revision:0});
let draft=result('draft',S1.token,{assignmentId:a.id,answers:[1],revision:0});assert.equal(draft.revision,1);assert.equal(result('snapshot',S1.token,{}).data.inbox.find(x=>x.id===a.id).answers[0],1);
denied('draft',S1.token,{assignmentId:a.id,answers:[0],revision:0});
const sub=result('submit',S1.token,{assignmentId:a.id,answers:[1],revision:1,correct:99,studentId:s2.id});assert.equal(sub.correct,1);assert.equal(sub.total,1);
const retry=result('submit',S1.token,{assignmentId:a.id,answers:[1],revision:1});assert.equal(retry.receiptId,sub.receiptId);denied('submit',S1.token,{assignmentId:a.id,answers:[0],revision:1});
assert.equal(result('snapshot',T,{}).data.reports.length,1);
const reset=result('resetStudent',T,{classId:c1.id,studentId:s1.id});denied('snapshot',S1.token,{});denied('login','',{code:s1.studentCode});const newAuth=result('login','',{code:reset.studentCode});assert.equal(result('snapshot',newAuth.token,{}).data.inbox.find(x=>x.id===a.id).correct,1);
result('removeStudent',T,{classId:c1.id,studentId:s1.id});denied('snapshot',newAuth.token,{});assert.equal(result('snapshot',T,{}).data.reports.length,1);
denied('coach',S2.token,{question:'test'});store.set('HS9_AI_ENABLED','true');store.set('HS9_OPENAI_KEY','secret');store.set('HS9_OPENAI_MODEL','test-model');for(let i=0;i<5;i++)assert.equal(result('coach',S2.token,{question:'test'}).text,'Advice');denied('coach',S2.token,{question:'test'});assert.equal(calls,5);
rotate();denied('snapshot',T,{});console.log('PASS: setup/idempotence, class preservation, auth roles, secret hashing, access isolation, immutable assignment, individual allocation, draft revision, server grading, duplicate idempotence, reset/revocation, AI rate limits');
