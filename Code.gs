/** HENGLISH STUDY — Phase 5 · New 4-Sheet Exam Schema (Google Apps Script)
 * Keep Spreadsheet private; deploy Web App as owner. Only authorized class
 * courses and tests are returned to the GAS UI. The default GET export is public-only.
 *
 * New exam sheets: TESTS, TEST_GROUPS, TEST_DOCUMENTS, TEST_QUESTIONS
 * Legacy fallback: QUESTION_GROUPS, QUESTIONS (read-only compatibility for older tests)
 */
const CONFIG = {
  SPREADSHEET_ID: '1o8VhwjWGJ7xYZIpS5aNxtH_WMdtsWe_-b2dKdOEhPb4',
  SHEET_NAME: 'DATA',
  APP_NAME: 'HENGLISH STUDY',
  CLASSES_SHEET: 'CLASSES',
  TESTS_SHEET: 'TESTS',
  GROUPS_SHEET: 'TEST_GROUPS',
  DOCUMENTS_SHEET: 'TEST_DOCUMENTS',
  QUESTIONS_SHEET: 'TEST_QUESTIONS',
  LEGACY_GROUPS_SHEET: 'QUESTION_GROUPS',
  LEGACY_QUESTIONS_SHEET: 'QUESTIONS',
  ACCESS_HOURS: 12
};

const CLASS_HEADERS = ['Class ID','Class Name','Enrollment Key','Status','Expires At','Dictation Courses','Test IDs','Description'];

const EXAM_HEADERS = {
  TESTS: [
    'Test ID','Category','Skill','Series','Test Name','Level','Duration',
    'Total Questions','Start Number','Status','Access','Description'
  ],
  TEST_GROUPS: [
    'Group ID','Test ID','Order','Part','Section','Title','Layout',
    'Instruction','Passage','Audio','Image','Transcript','Group Data'
  ],
  TEST_DOCUMENTS: [
    'Document ID','Group ID','Order','Doc Type','Title','Content',
    'Image','Audio','Doc Data'
  ],
  TEST_QUESTIONS: [
    'Question ID','Group ID','Question No','Order','Question Type','Slot ID',
    'Question Text','Option 1','Option 2','Option 3','Option 4',
    'Correct Answer','Explanation','Vocabulary','Topic','Points','Image','Audio','Question Data'
  ]
};

function doGet(e) {
  if (e && e.parameter && e.parameter.view === 'app') {
    return HtmlService.createHtmlOutputFromFile('index').setTitle(CONFIG.APP_NAME)
      .addMetaTag('viewport', 'width=device-width, initial-scale=1.0');
  }
  // Deliberately ignore any URL token. Static exports never contain private courses, private tests or class keys.
  return ContentService.createTextOutput(JSON.stringify(buildLearningData_([]), null, 2))
    .setMimeType(ContentService.MimeType.JSON);
}

/** Called from the GAS UI. Old callers without tokens get only public content. */
function getLearningData(tokens) {
  return buildLearningData_(Array.isArray(tokens) ? tokens.slice(0, 20) : []);
}

/** Editor-only helper. Run once if CLASSES is not present. Does not overwrite existing data. */
function setupClassesSheet_() {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  if (ss.getSheetByName(CONFIG.CLASSES_SHEET)) return;
  const sh = ss.insertSheet(CONFIG.CLASSES_SHEET);
  sh.getRange(1,1,1,CLASS_HEADERS.length).setValues([CLASS_HEADERS]);
  sh.setFrozenRows(1);
  sh.getRange(1,1,1,CLASS_HEADERS.length).setBackground('#285C49').setFontColor('#ffffff').setFontWeight('bold');
  sh.getRange(2,1,sh.getMaxRows()-1,3).setNumberFormat('@');
  sh.getRange(2,5,sh.getMaxRows()-1,1).setNumberFormat('@');
  sh.getRange(2,4,sh.getMaxRows()-1,1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['DRAFT','ACTIVE','CLOSED'],true).setAllowInvalid(false).build());
  [150,260,210,105,140,420,220,360].forEach((width,i)=>sh.setColumnWidth(i+1,width));
  sh.getRange(2,1,1,8).setValues([['CLASS-DEMO','Lớp mẫu HENGLISH','','DRAFT','','','','Thay tên, nhập mã riêng và gán khóa học trước khi bật ACTIVE.']]);
}

/** Editor-only helper. Creates missing exam sheets with headers, formatting, freeze row, and dropdowns.
 * Never deletes or overwrites existing sheets or data.
 */
function setupExamSheets_() {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  const created = [];
  const skipped = [];

  const ensureSheet = (name, headers, widths, setupFn) => {
    if (ss.getSheetByName(name)) {
      skipped.push(name);
      return;
    }
    const sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, headers.length).setValues([headers]);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, headers.length)
      .setBackground('#285C49')
      .setFontColor('#ffffff')
      .setFontWeight('bold')
      .setHorizontalAlignment('left')
      .setVerticalAlignment('middle');
    sh.setRowHeight(1, 34);
    widths.forEach((w, i) => sh.setColumnWidth(i + 1, w));
    if (typeof setupFn === 'function') setupFn(sh);
    created.push(name);
  };

  const listRule = (values, allowInvalid) =>
    SpreadsheetApp.newDataValidation()
      .requireValueInList(values, true)
      .setAllowInvalid(Boolean(allowInvalid))
      .build();

  ensureSheet(
    CONFIG.TESTS_SHEET,
    EXAM_HEADERS.TESTS,
    [170,110,110,130,260,95,90,120,105,110,105,360],
    sh => {
      const rows = Math.max(1, sh.getMaxRows() - 1);
      sh.getRange(2, 1, rows, 1).setNumberFormat('@'); // Test ID
      sh.getRange(2, 2, rows, 1).setDataValidation(listRule(['TOEIC','IELTS','TNTHPT','GENERAL'], false));
      sh.getRange(2, 3, rows, 1).setDataValidation(listRule(['Reading','Listening','Mixed','Grammar','Vocabulary'], false));
      sh.getRange(2, 10, rows, 1).setDataValidation(listRule(['DRAFT','PUBLISHED','ARCHIVED'], false));
      sh.getRange(2, 11, rows, 1).setDataValidation(listRule(['PUBLIC','PRIVATE'], false));
    }
  );

  ensureSheet(
    CONFIG.GROUPS_SHEET,
    EXAM_HEADERS.TEST_GROUPS,
    [150,160,75,110,180,220,145,280,340,220,220,260,220],
    sh => {
      const rows = Math.max(1, sh.getMaxRows() - 1);
      sh.getRange(2, 1, rows, 2).setNumberFormat('@'); // Group ID, Test ID
      sh.getRange(2, 7, rows, 1).setDataValidation(listRule([
        'standard','cloze','singlePassage','multiplePassages',
        'table','form','flow','map','diagram','plan'
      ], true));
    }
  );

  ensureSheet(
    CONFIG.DOCUMENTS_SHEET,
    EXAM_HEADERS.TEST_DOCUMENTS,
    [150,150,75,125,220,460,220,220,220],
    sh => {
      const rows = Math.max(1, sh.getMaxRows() - 1);
      sh.getRange(2, 1, rows, 2).setNumberFormat('@'); // Document ID, Group ID
      sh.getRange(2, 4, rows, 1).setDataValidation(listRule([
        'email','letter','notice','article','schedule','memo',
        'chat','table','advertisement','review','webpage','other'
      ], true));
    }
  );

  ensureSheet(
    CONFIG.QUESTIONS_SHEET,
    EXAM_HEADERS.TEST_QUESTIONS,
    [160,150,95,75,130,95,320,200,200,200,200,115,320,240,150,75,200,200,200],
    sh => {
      const rows = Math.max(1, sh.getMaxRows() - 1);
      sh.getRange(2, 1, rows, 2).setNumberFormat('@'); // Question ID, Group ID
      sh.getRange(2, 6, rows, 1).setNumberFormat('@'); // Slot ID
      sh.getRange(2, 12, rows, 1).setNumberFormat('@'); // Correct Answer (text to keep '1'..'4' clean)
      sh.getRange(2, 5, rows, 1).setDataValidation(listRule([
        'MCQ','FILL','ERROR','TFNG','YNNG','MULTIPLE','MATCHING','ORDERING','DROPDOWN'
      ], false));
      // Allow invalid = true so FILL/TFNG/MATCHING/ORDERING answers still work while guiding TOEIC MCQ to 1–4.
      sh.getRange(2, 12, rows, 1).setDataValidation(
        SpreadsheetApp.newDataValidation()
          .requireValueInList(['1','2','3','4'], true)
          .setAllowInvalid(true)
          .setHelpText('Với TOEIC MCQ: nhập 1, 2, 3 hoặc 4 (tương ứng A, B, C, D). Các dạng câu hỏi khác nhập theo chuẩn riêng.')
          .build()
      );
    }
  );

  const summary = {
    created,
    skipped,
    message: created.length
      ? 'Đã tạo: ' + created.join(', ') + (skipped.length ? ' · Giữ nguyên: ' + skipped.join(', ') : '')
      : 'Tất cả 4 sheet đề thi đã tồn tại. Không có dữ liệu nào bị ghi đè.'
  };
  Logger.log(JSON.stringify(summary, null, 2));
  return summary;
}

function normalizeKey_(value) { return String(value == null ? '' : value).normalize('NFKC').trim().replace(/[–—−]/g,'-').replace(/\s+/g,'').toUpperCase(); }
function text_(value) { return String(value == null ? '' : value).trim(); }
function splitPipe_(value) { return text_(value).split('|').map(text_).filter(Boolean); }
function sheetRows_(ss,name,required,optional) {
  const sh=ss.getSheetByName(name);
  if (!sh) { if(optional) return null; throw new Error('Không tìm thấy sheet '+name+'.'); }
  const v=sh.getDataRange().getDisplayValues();
  const headers=(v[0]||[]).map(x=>text_(x).toLowerCase());
  const map={};headers.forEach((h,i)=>{if(h)map[h]=i;});
  required.forEach(h=>{if(map[h.toLowerCase()]===undefined)throw new Error('Sheet '+name+' thiếu cột: '+h);});
  return {
    rows:v.slice(1),
    headers:map,
    has:(header)=>map[header.toLowerCase()]!==undefined,
    get:(row,header)=>map[header.toLowerCase()]===undefined?'':text_(row[map[header.toLowerCase()]]),
    getAny:(row,names)=>{
      for(let i=0;i<names.length;i++){
        const k=names[i].toLowerCase();
        if(map[k]!==undefined){const val=text_(row[map[k]]);if(val!=='')return val;}
      }
      return '';
    }
  };
}

// Expires At must be blank or yyyy-MM-dd (inclusive, spreadsheet timezone).
function expiryMillis_(value,tz) {
  if(!value) return Infinity;
  const local=String(value).match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/);
  if(local)value=local[3]+'-'+local[2].padStart(2,'0')+'-'+local[1].padStart(2,'0');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value)) return 0;
  try {
    const end=Utilities.parseDate(value+' 23:59:59',tz,'yyyy-MM-dd HH:mm:ss');
    return Utilities.formatDate(end,tz,'yyyy-MM-dd')===value?end.getTime()+999:0;
  }catch(e){return 0;}
}
function readClasses_(ss) {
  const t=sheetRows_(ss,CONFIG.CLASSES_SHEET,CLASS_HEADERS,true);
  const properties=PropertiesService.getScriptProperties();
  if(!t){if(properties.getProperty('HENGLISH_CLASSES_CONFIGURED_V1'))throw new Error('Sheet CLASSES đã được cấu hình nhưng hiện không tồn tại. Khôi phục sheet trước khi tải dữ liệu.');return {configured:false,classes:[]};}
  const ids=new Set(),keys=new Set();
  const result=[];
  t.rows.forEach(row=>{
    if(!row.some(x=>text_(x)))return;
    const get=h=>t.get(row,h),id=get('Class ID'),name=get('Class Name'),key=normalizeKey_(get('Enrollment Key'));
    if(!id||!name||ids.has(id))throw new Error('CLASSES: Class ID và Class Name phải có giá trị; ID phải duy nhất.');
    if(key&&keys.has(key))throw new Error('CLASSES: Enrollment Key trùng nhau.');
    ids.add(id);if(key)keys.add(key);
    const expires=expiryMillis_(get('Expires At'),ss.getSpreadsheetTimeZone());
    result.push({id,name,key,status:get('Status').toUpperCase(),expires,courseNames:splitPipe_(get('Dictation Courses')),testIds:splitPipe_(get('Test IDs')),description:get('Description')});
  });
  if(!properties.getProperty('HENGLISH_CLASSES_CONFIGURED_V1'))properties.setProperty('HENGLISH_CLASSES_CONFIGURED_V1','1');
  return {configured:true,classes:result};
}
function activeClass_(c) {return c.status==='ACTIVE' && c.key.length>=8 && c.expires>Date.now();}

// Signed expiring bearer tokens. The key itself is never sent back to the client.
function secret_() {
  const p=PropertiesService.getScriptProperties();let s=p.getProperty('HENGLISH_CLASS_SECRET_V1');
  if(s)return s;
  const lock=LockService.getScriptLock();lock.waitLock(10000);
  try{s=p.getProperty('HENGLISH_CLASS_SECRET_V1');if(!s){s=Utilities.getUuid()+Utilities.getUuid();p.setProperty('HENGLISH_CLASS_SECRET_V1',s);}return s;}
  finally{lock.releaseLock();}
}
function safeEqual_(a,b) {
  a=String(a);b=String(b);let diff=a.length^b.length;const n=Math.max(a.length,b.length);
  for(let i=0;i<n;i++)diff|=(a.charCodeAt(i)||0)^(b.charCodeAt(i)||0);
  return diff===0;
}
function signature_(body,c){return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(body+'\n'+c.key,secret_())).replace(/=+$/,'');}
function encode_(s){return Utilities.base64EncodeWebSafe(Utilities.newBlob(s).getBytes()).replace(/=+$/,'');}
function issueToken_(c){
  const expiration=Math.min(Date.now()+CONFIG.ACCESS_HOURS*3600000,c.expires);
  const body=encode_(JSON.stringify({id:c.id,exp:expiration,nonce:Utilities.getUuid()}));
  return {token:body+'.'+signature_(body,c),classId:c.id,expiresAt:expiration};
}
function verifyToken_(token,classes){
  if(typeof token!=='string'||token.length>1000)return null;
  try{
    const parts=token.split('.');if(parts.length!==2||!parts.every(x=>/^[A-Za-z0-9_-]+$/.test(x)))return null;
    const body=JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(parts[0]+'='.repeat((4-parts[0].length%4)%4))).getDataAsString('UTF-8'));
    if(!body||typeof body.id!=='string'||!Number.isFinite(body.exp)||body.exp<=Date.now())return null;
    const c=classes.find(x=>x.id===body.id);
    if(!c||!activeClass_(c)||body.exp>c.expires||!safeEqual_(parts[1],signature_(parts[0],c)))return null;
    return {cls:c,expiresAt:body.exp};
  }catch(e){return null;}
}

/** Called by GAS UI only. Rate limit failed attempts; no class secrets in errors. */
function enrollClass(key,tokens,includeData) {
  const k=normalizeKey_(key);
  if(!k||k.length>128)return {ok:false,message:'Mã lớp không hợp lệ.'};
  const cache=CacheService.getScriptCache(),bucket='HENGLISH_CLASS_FAILURES_V1';
  if(Number(cache.get(bucket)||0)>=60)return {ok:false,message:'Đã có quá nhiều lần thử. Vui lòng thử lại sau vài phút.'};
  const ss=SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID),data=readClasses_(ss);
  if(!data.configured)return {ok:false,message:'Tính năng lớp học chưa được giáo viên cấu hình.'};
  const chosen=data.classes.find(c=>activeClass_(c)&&safeEqual_(k,c.key));
  if(!chosen){
    const lock=LockService.getScriptLock();lock.waitLock(5000);
    try{cache.put(bucket,String(Number(cache.get(bucket)||0)+1),300);}finally{lock.releaseLock();}
    return {ok:false,message:'Mã lớp không đúng, lớp chưa ACTIVE, mã dưới 8 ký tự hoặc đã hết hạn.'};
  }
  const res=Object.assign({ok:true,className:chosen.name},issueToken_(chosen));
  if(includeData===true){
    const existing=Array.isArray(tokens)?tokens.slice(0,19):[];
    res.payload=buildLearningData_([res.token,...existing],ss,data);
  }
  return res;
}

// Optional one-time migration. Run setupGrammarColumns_ from the Apps Script editor.
function setupGrammarColumns_() {
  const sheet=SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID).getSheetByName(CONFIG.SHEET_NAME);
  if (!sheet) throw new Error('Không tìm thấy sheet DATA.');
  const last=sheet.getLastColumn();
  if (last < 1) throw new Error('DATA phải có hàng tiêu đề trước khi bổ sung cột.');
  const headers=sheet.getRange(1,1,1,last).getDisplayValues()[0].map(h=>text_(h).toLowerCase());
  const missing=['Grammar Analysis','Grammar Note'].filter(h=>!headers.includes(h.toLowerCase()));
  if (!missing.length) return 'Hai cột ngữ pháp đã có sẵn.';
  if (last+missing.length>sheet.getMaxColumns()) sheet.insertColumnsAfter(sheet.getMaxColumns(),last+missing.length-sheet.getMaxColumns());
  sheet.getRange(1,last+1,1,missing.length).setValues([missing]);
  return 'Đã bổ sung: '+missing.join(', ');
}

// Grammar Analysis: ROLE::phrase | ROLE::phrase. Do not guess missing grammar.
// Require complete, ordered coverage (including punctuation); optional metadata never blocks a lesson.
function parseGrammarSegments(raw,english,fallback) {
  const source=String(english||''),aliases={S:'S',SUBJECT:'S',SUBJ:'S','CHỦ NGỮ':'S',V:'V',VERB:'V','ĐỘNG TỪ':'V',O:'O',OBJECT:'O','TÂN NGỮ':'O',AUX:'AUX',AUXILIARY:'AUX','TRỢ ĐỘNG TỪ':'AUX',C:'C',COMPLEMENT:'C','BỔ NGỮ':'C',A:'A',ADV:'A',ADVERBIAL:'A','TRẠNG NGỮ':'A',M:'M',MODIFIER:'M',NEG:'NEG',NEGATION:'NEG',CONJ:'CONJ',CONJUNCTION:'CONJ',OI:'OI',IO:'OI',OD:'OD',DO:'OD',OTHER:'OTHER'};
  const role=x=>aliases[String(x||'').normalize('NFKC').trim().toUpperCase()]||'';
  let parts=[],invalid=0;
  const mapPart=x=>({role:role(x?.role??x?.type??x?.label),text:String(x?.text??x?.phrase??x?.value??'').trim()});
  if(Array.isArray(raw))parts=raw.map(mapPart);
  else if(String(raw||'').trim()){
    const value=String(raw).trim();
    if(value.startsWith('[')||value.startsWith('{')){try{const d=JSON.parse(value);parts=(Array.isArray(d)?d:Array.isArray(d.segments)?d.segments:Object.entries(d).map(([role,text])=>({role,text}))).map(mapPart);}catch(e){invalid++;}}
    else parts=value.split(/[|;\r\n]+/).filter(x=>x.trim()).map(item=>{
      let m=item.trim().match(/^(.+?)\s*(?:::|:|：|=)\s*(.+)$/);
      if(m){if(role(m[1]))return {role:role(m[1]),text:m[2].trim()};if(role(m[2]))return {role:role(m[2]),text:m[1].trim()};}
      m=item.trim().match(/^(.+?)\s*\(([^()]+)\)\s*$/);if(m&&role(m[2]))return {role:role(m[2]),text:m[1].trim()};
      return {role:'',text:''};
    });
  }else if(Array.isArray(fallback))parts=fallback.map(mapPart);
  const tokenise=s=>Array.from(String(s||'').matchAll(/[\p{L}\p{N}\p{M}]+(?:['’‘ʼ-][\p{L}\p{N}\p{M}]+)*/gu),m=>({key:m[0].normalize('NFKC').replace(/[’‘ʼ]/g,"'").toLowerCase(),start:m.index}));
  const words=tokenise(source),out=[];let cursor=0,found=0;
  for(const p of parts){
    const t=tokenise(p.text);if(!p.role||!t.length){invalid++;continue;}
    let at=-1;
    for(let i=cursor;i+t.length<=words.length;i++){if(t.every((w,j)=>words[i+j].key===w.key)){at=i;break;}}
    if(at<0){invalid++;continue;}
    if(at>cursor)out.push({role:'UNMARKED',start:cursor,end:at});
    out.push({role:p.role,start:at,end:at+t.length});found++;cursor=at+t.length;
  }
  if(cursor<words.length)out.push({role:'UNMARKED',start:cursor,end:words.length});
  if(!found)return {segments:[],invalid:invalid||((parts.length||String(raw||'').trim())?1:0),partial:false};
  const segments=out.map(p=>({role:p.role,text:source.slice(p.start===0?0:words[p.start].start,p.end===words.length?source.length:words[p.end].start).trim()})).filter(p=>p.text);
  return {segments,invalid,partial:segments.some(p=>p.role==='UNMARKED')};
}

function parseGrammarAnalysis_(raw,english){return parseGrammarSegments(raw,english).segments;}

// ==================== PHASE 5: EXAM HELPERS & NEW 4-SHEET READER ====================
function parseExerciseJson_(value) {
  if (!value) return {value:{},invalid:false};
  try {
    const data=JSON.parse(value);
    return data && typeof data==='object' && !Array.isArray(data)
      ? {value:data,invalid:false} : {value:{},invalid:true};
  } catch (e) { return {value:{},invalid:true}; }
}
function orderValue_(value,index) {
  const n=Number(value);
  return value!=='' && Number.isFinite(n) ? n : index+1;
}
function positiveInt_(value) {
  const n=Number(String(value==null?'':value).trim());
  return Number.isInteger(n) && n>0 ? n : 0;
}
function normalizeSlotId_(value) {
  return text_(value).replace(/^\[|\]$/g,'').trim();
}
function normalizePartLabel_(partVal,sectionVal) {
  const p=text_(partVal),s=text_(sectionVal);
  if (p) {
    if (/^\d+$/.test(p)) return 'Part '+p;
    return p;
  }
  return s;
}
function isPart6Label_(label) {
  return /\bpart\s*6\b/i.test(String(label||''));
}
function isPart7Label_(label) {
  return /\bpart\s*7\b/i.test(String(label||''));
}
function parseVocabList_(raw) {
  const s=text_(raw);
  if (!s) return [];
  if (s.startsWith('[')) {
    try {
      const arr=JSON.parse(s);
      if (Array.isArray(arr)) {
        return arr.map(item=>{
          if (typeof item==='string') {
            const parts=item.split(/\s*[—–\-:]\s*/);
            return {term:text_(parts[0]),meaning:text_(parts.slice(1).join(': '))};
          }
          if (item && typeof item==='object') {
            return {term:text_(item.term||item.word||item.en),meaning:text_(item.meaning||item.vi||item.def)};
          }
          return null;
        }).filter(x=>x&&x.term);
      }
    } catch (e) { /* fall through to pipe parser */ }
  }
  return s.split(/[|\r\n]+/).map(item=>{
    const clean=text_(item);
    if (!clean) return null;
    const m=clean.match(/^(.+?)\s*(?:::|—|–|:|\s-\s)\s*(.+)$/);
    if (m) return {term:text_(m[1]),meaning:text_(m[2])};
    return {term:clean,meaning:''};
  }).filter(x=>x&&x.term);
}
function buildGroupPresentation_(group,docs) {
  const data=Object.assign({},group.data||{});
  const sectionLabel=group.section||group.part||'';
  const explicitLayout=text_(group.layout||data.layout);
  const part6=isPart6Label_(sectionLabel)||explicitLayout==='cloze';
  const part7=isPart7Label_(sectionLabel)||explicitLayout==='singlePassage'||explicitLayout==='multiplePassages';

  // Documents from TEST_DOCUMENTS automatically populate data.documents
  if (docs && docs.length) {
    docs.sort((a,b)=>a.order-b.order);
    data.documents=docs.map((d,idx)=>{
      const out={
        id:d.id,
        title:d.title||('Document '+(idx+1)),
        text:d.text||'',
        type:d.type||'',
        order:d.order
      };
      if (d.image) out.image=d.image;
      if (d.audio) out.audio=d.audio;
      if (d.data && Object.keys(d.data).length) out.data=d.data;
      return out;
    });
    if (!explicitLayout) {
      if (part6) data.layout='cloze';
      else if (docs.length>1) data.layout='multiplePassages';
      else data.layout='singlePassage';
    } else {
      data.layout=explicitLayout;
    }
    // For Part 6 with a single document and empty Passage, mirror text cleanly for slot scanning
    if (part6 && !group.passage && docs.length===1 && docs[0].text) {
      group.passage=docs[0].text;
      delete data.documents;
    }
  } else if (explicitLayout) {
    data.layout=explicitLayout;
  } else if (part6) {
    data.layout='cloze';
  }

  if (group.title && !data.title) data.title=group.title;

  // Auto-build Part 6 / cloze slots array from linked Slot IDs (no manual JSON required)
  const slots=[];
  const seenSlots=new Set();
  group.questions.forEach(q=>{
    const sid=normalizeSlotId_(q.data && q.data.slotId);
    if (!sid || seenSlots.has(sid)) return;
    seenSlots.add(sid);
    slots.push({id:sid,order:q.questionNumber||q.order});
  });
  if (slots.length) {
    const existingSlots=Array.isArray(data.slots)?data.slots:[];
    const merged=existingSlots.slice();
    slots.forEach(s=>{
      if (!merged.some(x=>x&&String(x.id)===s.id)) merged.push(s);
    });
    data.slots=merged;
    if (part6 && !data.layout) data.layout='cloze';
  }

  if (part7 && !data.layout) {
    data.layout=(Array.isArray(data.documents)&&data.documents.length>1)?'multiplePassages':'singlePassage';
  }

  group.data=data;
}

function readExercises_(ss,privateIds,allowedIds) {
  const tt=sheetRows_(ss,CONFIG.TESTS_SHEET,['Test ID','Category','Skill','Test Name'],true);
  if (!tt) return {tests:[],exerciseNotice:'Chưa có sheet TESTS.'};

  const hasStatusCol=tt.has('Status');
  const hasAccessCol=tt.has('Access');
  const tests=[],allIds=new Set(),duplicateIds=new Set(),skippedDrafts=[];

  tt.rows.forEach(row=>{
    const id=tt.get(row,'Test ID');
    if(id){if(allIds.has(id))duplicateIds.add(id);allIds.add(id);}
  });

  // Read optional new sheets & legacy sheets
  let newGt=null,newDt=null,newQt=null,legGt=null,legQt=null;
  const notices=[];
  try { newGt=sheetRows_(ss,CONFIG.GROUPS_SHEET,['Group ID','Test ID'],true); }
  catch(e){ notices.push(String(e.message||e)); }
  try { newDt=sheetRows_(ss,CONFIG.DOCUMENTS_SHEET,['Document ID','Group ID'],true); }
  catch(e){ notices.push(String(e.message||e)); }
  try { newQt=sheetRows_(ss,CONFIG.QUESTIONS_SHEET,['Question ID','Group ID'],true); }
  catch(e){ notices.push(String(e.message||e)); }
  try { legGt=sheetRows_(ss,CONFIG.LEGACY_GROUPS_SHEET,['Group ID','Test ID','Order','Section','Instruction'],true); }
  catch(e){ /* ignore legacy errors if missing */ }
  try { legQt=sheetRows_(ss,CONFIG.LEGACY_QUESTIONS_SHEET,['Question ID','Group ID','Order','Question Type','Question Text','Correct Answer'],true); }
  catch(e){ /* ignore legacy errors if missing */ }

  if (!newGt && !legGt) return {tests:[],exerciseNotice:'Cần TEST_GROUPS (hoặc QUESTION_GROUPS cũ) để mở đề thi.'};
  if (!newQt && !legQt) return {tests:[],exerciseNotice:'Cần TEST_QUESTIONS (hoặc QUESTIONS cũ) để mở đề thi.'};

  // Track which Test IDs exist in the new TEST_GROUPS sheet
  const newSchemaTestIds=new Set();
  if (newGt) {
    newGt.rows.forEach(row=>{
      const tid=newGt.get(row,'Test ID');
      if (tid) newSchemaTestIds.add(tid);
    });
  }

  tt.rows.forEach(row=>{
    const id=tt.get(row,'Test ID'),name=tt.get(row,'Test Name');
    if (!id||!name||duplicateIds.has(id)) return;

    const rawStatus=tt.get(row,'Status').toUpperCase();
    const rawAccess=tt.get(row,'Access').toUpperCase();
    const usesNew=newSchemaTestIds.has(id);

    // Status gating: DRAFT and ARCHIVED are never exported.
    // Blank status on legacy tests remains PUBLISHED for smooth migration;
    // blank status on new-schema tests defaults to DRAFT when Status column exists.
    let status=rawStatus;
    if (!status) status=(hasStatusCol && usesNew) ? 'DRAFT' : 'PUBLISHED';
    if (status==='DRAFT' || status==='ARCHIVED') { skippedDrafts.push(id); return; }
    if (status!=='PUBLISHED') { skippedDrafts.push(id); return; }

    // Access gating: a test is PRIVATE if Access=PRIVATE OR linked to ANY class (including CLOSED/DRAFT).
    const isPrivate=(rawAccess==='PRIVATE') || privateIds.has(id);
    if (isPrivate && !allowedIds.has(id)) return;

    const startNumber=positiveInt_(tt.get(row,'Start Number'));
    const testObj={
      id,
      name,
      category:tt.get(row,'Category').toUpperCase(),
      skill:tt.get(row,'Skill'),
      series:tt.get(row,'Series'),
      level:tt.get(row,'Level'),
      duration:tt.get(row,'Duration'),
      description:tt.get(row,'Description'),
      status,
      access:isPrivate?'PRIVATE':(rawAccess||'PUBLIC'),
      isPrivate,
      groups:[],
      totalQuestions:0
    };
    if (startNumber) testObj.startNumber=startNumber;
    tests.push(testObj);
  });

  const byTest=new Map(tests.map(t=>[t.id,t]));
  const dupGroups=new Set(),dupDocs=new Set(),dupQuestions=new Set();
  const seenGroups=new Set(),seenDocs=new Set(),seenQuestions=new Set();

  // ---- Pass 1: New 4-sheet schema ----
  const newGroupMap=new Map();
  const docsByGroup=new Map();
  if (newGt && newQt) {
    newGt.rows.forEach(row=>{const id=newGt.get(row,'Group ID');if(id){if(seenGroups.has(id))dupGroups.add(id);seenGroups.add(id);}});
    if (newDt) newDt.rows.forEach(row=>{const id=newDt.get(row,'Document ID');if(id){if(seenDocs.has(id))dupDocs.add(id);seenDocs.add(id);}});
    newQt.rows.forEach(row=>{const id=newQt.get(row,'Question ID');if(id){if(seenQuestions.has(id))dupQuestions.add(id);seenQuestions.add(id);}});

    newGt.rows.forEach((row,index)=>{
      const id=newGt.get(row,'Group ID'),test=byTest.get(newGt.get(row,'Test ID'));
      if (!id||!test||dupGroups.has(id)) return;
      const json=parseExerciseJson_(newGt.get(row,'Group Data'));
      const part=newGt.get(row,'Part');
      const section=normalizePartLabel_(part,newGt.get(row,'Section'));
      const group={
        id,
        part:part||section,
        section,
        title:newGt.get(row,'Title'),
        layout:newGt.get(row,'Layout'),
        order:orderValue_(newGt.get(row,'Order'),index),
        instruction:newGt.get(row,'Instruction'),
        passage:newGt.get(row,'Passage'),
        audio:newGt.get(row,'Audio'),
        image:newGt.get(row,'Image'),
        transcript:newGt.get(row,'Transcript'),
        data:json.value,
        invalidData:json.invalid,
        questions:[]
      };
      test.groups.push(group);
      newGroupMap.set(id,{test,group});
    });

    if (newDt) {
      newDt.rows.forEach((row,index)=>{
        const id=newDt.get(row,'Document ID'),gid=newDt.get(row,'Group ID');
        if (!id||!newGroupMap.has(gid)||dupDocs.has(id)) return;
        const json=parseExerciseJson_(newDt.get(row,'Doc Data'));
        const doc={
          id,
          order:orderValue_(newDt.get(row,'Order'),index),
          type:newDt.getAny(row,['Doc Type','Type']),
          title:newDt.get(row,'Title'),
          text:newDt.getAny(row,['Content','Text','Passage']),
          image:newDt.get(row,'Image'),
          audio:newDt.get(row,'Audio'),
          data:json.value
        };
        if (!docsByGroup.has(gid)) docsByGroup.set(gid,[]);
        docsByGroup.get(gid).push(doc);
      });
    }

    newQt.rows.forEach((row,index)=>{
      const id=newQt.get(row,'Question ID'),owner=newGroupMap.get(newQt.get(row,'Group ID'));
      if (!owner||!id||dupQuestions.has(id)) return;
      const json=parseExerciseJson_(newQt.get(row,'Question Data'));
      const data=Object.assign({},json.value);
      const qNo=positiveInt_(newQt.getAny(row,['Question No','Question Number','No']));
      const slotId=normalizeSlotId_(newQt.getAny(row,['Slot ID','Slot']));
      if (qNo) data.questionNumber=qNo;
      if (slotId) data.slotId=slotId;
      const vocab=parseVocabList_(newQt.getAny(row,['Vocabulary','Vocab']));
      if (vocab.length) data.vocab=vocab;
      const points=Number(newQt.get(row,'Points').replace(',','.'));
      const opts=[
        newQt.getAny(row,['Option 1','Option A','A']),
        newQt.getAny(row,['Option 2','Option B','B']),
        newQt.getAny(row,['Option 3','Option C','C']),
        newQt.getAny(row,['Option 4','Option D','D'])
      ];
      const q={
        id,
        order:orderValue_(newQt.get(row,'Order'),qNo?qNo-1:index),
        type:newQt.get(row,'Question Type').trim().toUpperCase().replace(/[ -]+/g,'_'),
        text:newQt.get(row,'Question Text'),
        options:opts,
        answer:newQt.get(row,'Correct Answer'),
        explanation:newQt.get(row,'Explanation'),
        topic:newQt.get(row,'Topic'),
        image:newQt.get(row,'Image'),
        audio:newQt.get(row,'Audio'),
        data,
        invalidData:json.invalid,
        points:Number.isFinite(points)&&points>0?points:1
      };
      if (qNo) q.questionNumber=qNo;
      owner.group.questions.push(q);
      owner.test.totalQuestions++;
    });

    newGroupMap.forEach(({group},gid)=>{
      group.questions.sort((a,b)=>(a.questionNumber||a.order)-(b.questionNumber||b.order));
      buildGroupPresentation_(group,docsByGroup.get(gid)||[]);
      // Remove internal temp fields before JSON export
      delete group.layout;
      delete group.title;
    });
  }

  // ---- Pass 2: Legacy QUESTION_GROUPS + QUESTIONS fallback for older tests ----
  let legacyCount=0;
  if (legGt && legQt) {
    const legSeenG=new Set(),legDupG=new Set(),legSeenQ=new Set(),legDupQ=new Set();
    legGt.rows.forEach(row=>{const id=legGt.get(row,'Group ID');if(id){if(legSeenG.has(id))legDupG.add(id);legSeenG.add(id);}});
    legQt.rows.forEach(row=>{const id=legQt.get(row,'Question ID');if(id){if(legSeenQ.has(id))legDupQ.add(id);legSeenQ.add(id);}});
    const legGroups=new Map();

    legGt.rows.forEach((row,index)=>{
      const id=legGt.get(row,'Group ID'),tid=legGt.get(row,'Test ID');
      if (newSchemaTestIds.has(tid)) return; // Already managed by new schema
      const test=byTest.get(tid);
      if (!id||!test||legDupG.has(id)) return;
      const json=parseExerciseJson_(legGt.get(row,'Group Data'));
      const group={
        id,
        section:legGt.get(row,'Section'),
        order:orderValue_(legGt.get(row,'Order'),index),
        instruction:legGt.get(row,'Instruction'),
        passage:legGt.get(row,'Passage'),
        audio:legGt.get(row,'Audio'),
        image:legGt.get(row,'Image'),
        transcript:legGt.get(row,'Transcript'),
        data:json.value,
        invalidData:json.invalid,
        questions:[]
      };
      test.groups.push(group);
      legGroups.set(id,{test,group});
      legacyCount++;
    });

    legQt.rows.forEach((row,index)=>{
      const id=legQt.get(row,'Question ID'),owner=legGroups.get(legQt.get(row,'Group ID'));
      if (!owner||!id||legDupQ.has(id)) return;
      const json=parseExerciseJson_(legQt.get(row,'Question Data'));
      const points=Number(legQt.get(row,'Points').replace(',','.'));
      owner.group.questions.push({
        id,
        order:orderValue_(legQt.get(row,'Order'),index),
        type:legQt.get(row,'Question Type').trim().toUpperCase().replace(/[ -]+/g,'_'),
        text:legQt.get(row,'Question Text'),
        options:[1,2,3,4].map(i=>legQt.get(row,'Option '+i)),
        answer:legQt.get(row,'Correct Answer'),
        explanation:legQt.get(row,'Explanation'),
        topic:legQt.get(row,'Topic'),
        image:legQt.get(row,'Image'),
        audio:legQt.get(row,'Audio'),
        data:json.value,
        invalidData:json.invalid,
        points:Number.isFinite(points)&&points>0?points:1
      });
      owner.test.totalQuestions++;
    });

    if (legDupG.size) dupGroups.add('LEGACY_DUP');
    if (legDupQ.size) dupQuestions.add('LEGACY_DUP');
  }

  tests.forEach(t=>{
    t.groups.sort((a,b)=>a.order-b.order);
    t.groups.forEach(g=>g.questions.sort((a,b)=>(a.questionNumber||a.order)-(b.questionNumber||b.order)));
  });

  if (duplicateIds.size||dupGroups.size||dupDocs.size||dupQuestions.size) {
    notices.push('Có ID đề/nhóm/văn bản/câu bị trùng; các dòng có ID trùng đã được bỏ qua. Chạy validateExamData_() để xem chi tiết.');
  }
  return {tests,exerciseNotice:notices.join(' '),meta:{legacyGroups:legacyCount,skippedDrafts:skippedDrafts.length}};
}

/** Editor-only validator. Run validateExamData_() in Apps Script editor to inspect
 * ID integrity, missing question numbers (e.g. 101–200), Part 6 slot links, Part 7 docs,
 * answers, and Status/Access settings before publishing.
 */
function validateExamData_() {
  const ss=SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  const errors=[],warnings=[];
  const tt=sheetRows_(ss,CONFIG.TESTS_SHEET,['Test ID','Category','Skill','Test Name'],true);
  const gt=sheetRows_(ss,CONFIG.GROUPS_SHEET,['Group ID','Test ID'],true);
  const dt=sheetRows_(ss,CONFIG.DOCUMENTS_SHEET,['Document ID','Group ID'],true);
  const qt=sheetRows_(ss,CONFIG.QUESTIONS_SHEET,['Question ID','Group ID'],true);

  if (!tt) { errors.push('Chưa có sheet TESTS.'); return {valid:false,errors,warnings}; }
  const classData=readClasses_(ss);
  const assignedToClass=new Set();
  classData.classes.forEach(c=>c.testIds.forEach(id=>assignedToClass.add(id)));

  const tests=new Map(),seenTest=new Set();
  tt.rows.forEach((row,i)=>{
    const id=tt.get(row,'Test ID');
    if (!id) return;
    if (seenTest.has(id)) { errors.push('TESTS dòng '+(i+2)+': trùng Test ID "'+id+'".'); return; }
    seenTest.add(id);
    const status=tt.get(row,'Status').toUpperCase()||'BLANK';
    const access=tt.get(row,'Access').toUpperCase()||'PUBLIC';
    if (!['DRAFT','PUBLISHED','ARCHIVED','BLANK'].includes(status)) warnings.push('TESTS '+id+': Status không hợp lệ ('+status+').');
    if (!['PUBLIC','PRIVATE'].includes(access)) warnings.push('TESTS '+id+': Access không hợp lệ ('+access+').');
    if (access==='PRIVATE'&&!assignedToClass.has(id)) warnings.push('TESTS '+id+': đang đặt PRIVATE nhưng chưa được gán cho lớp nào trong CLASSES.');
    tests.set(id,{
      id,
      name:tt.get(row,'Test Name'),
      category:tt.get(row,'Category').toUpperCase(),
      skill:tt.get(row,'Skill'),
      status,
      access,
      groups:[],
      qNums:[],
      qCount:0
    });
  });

  if (!gt||!qt) {
    warnings.push('Chưa đủ TEST_GROUPS và TEST_QUESTIONS để kiểm định cấu trúc mới.');
    const rep={valid:errors.length===0,tests:tests.size,errors,warnings};
    Logger.log(JSON.stringify(rep,null,2));
    return rep;
  }

  const groups=new Map(),seenG=new Set();
  gt.rows.forEach((row,i)=>{
    const gid=gt.get(row,'Group ID'),tid=gt.get(row,'Test ID');
    if (!gid) return;
    if (seenG.has(gid)) { errors.push('TEST_GROUPS dòng '+(i+2)+': trùng Group ID "'+gid+'".'); return; }
    seenG.add(gid);
    if (!tests.has(tid)) { errors.push('TEST_GROUPS '+gid+': Test ID "'+tid+'" không tồn tại trong TESTS.'); return; }
    const section=normalizePartLabel_(gt.get(row,'Part'),gt.get(row,'Section'));
    const g={id:gid,testId:tid,section,layout:gt.get(row,'Layout'),passage:gt.get(row,'Passage'),docs:[],questions:[]};
    groups.set(gid,g);
    tests.get(tid).groups.push(g);
  });

  if (dt) {
    const seenD=new Set();
    dt.rows.forEach((row,i)=>{
      const did=dt.get(row,'Document ID'),gid=dt.get(row,'Group ID');
      if (!did) return;
      if (seenD.has(did)) { errors.push('TEST_DOCUMENTS dòng '+(i+2)+': trùng Document ID "'+did+'".'); return; }
      seenD.add(did);
      if (!groups.has(gid)) { errors.push('TEST_DOCUMENTS '+did+': Group ID "'+gid+'" không tồn tại trong TEST_GROUPS.'); return; }
      const content=dt.getAny(row,['Content','Text','Passage']);
      if (!content) warnings.push('TEST_DOCUMENTS '+did+': nội dung văn bản đang trống.');
      groups.get(gid).docs.push({id:did,title:dt.get(row,'Title'),text:content});
    });
  }

  const seenQ=new Set();
  qt.rows.forEach((row,i)=>{
    const qid=qt.get(row,'Question ID'),gid=qt.get(row,'Group ID');
    if (!qid) return;
    if (seenQ.has(qid)) { errors.push('TEST_QUESTIONS dòng '+(i+2)+': trùng Question ID "'+qid+'".'); return; }
    seenQ.add(qid);
    const g=groups.get(gid);
    if (!g) { errors.push('TEST_QUESTIONS '+qid+': Group ID "'+gid+'" không tồn tại trong TEST_GROUPS.'); return; }
    const test=tests.get(g.testId);
    const qNo=positiveInt_(qt.getAny(row,['Question No','Question Number','No']));
    const qType=qt.get(row,'Question Type').trim().toUpperCase().replace(/[ -]+/g,'_');
    const slotId=normalizeSlotId_(qt.getAny(row,['Slot ID','Slot']));
    const qText=qt.get(row,'Question Text');
    const ans=qt.get(row,'Correct Answer');
    const isP6=isPart6Label_(g.section)||g.layout==='cloze';
    if (!ans) errors.push('TEST_QUESTIONS '+qid+': thiếu Correct Answer.');
    if (qType==='MCQ') {
      if (test.category==='TOEIC' && !['1','2','3','4'].includes(ans)) {
        errors.push('TEST_QUESTIONS '+qid+': đáp án TOEIC MCQ phải từ 1–4 (hiện có: "'+ans+'").');
      }
      const opts=[1,2,3,4].map(n=>qt.getAny(row,['Option '+n,'Option '+String.fromCharCode(64+n)])).filter(Boolean);
      if (opts.length<2) errors.push('TEST_QUESTIONS '+qid+': MCQ cần ít nhất 2 phương án.');
      else if (opts.length!==4 && test.skill.toLowerCase()==='reading') warnings.push('TEST_QUESTIONS '+qid+': Reading MCQ có '+opts.length+' phương án (chuẩn: 4).');
    }
    if (!qText && !(isP6 && qType==='MCQ' && slotId)) {
      errors.push('TEST_QUESTIONS '+qid+': thiếu Question Text (chỉ MCQ Part 6 có Slot ID hợp lệ mới được để trống).');
    }
    if (isP6 && slotId) {
      const combined=[g.passage,...g.docs.map(d=>d.text)].join('\n');
      if (combined.indexOf('['+slotId+']')<0) {
        errors.push('TEST_QUESTIONS '+qid+': không tìm thấy chỗ trống ['+slotId+'] trong đoạn văn/tài liệu của nhóm '+gid+'.');
      }
    } else if (isP6 && !slotId) {
      warnings.push('TEST_QUESTIONS '+qid+': Part 6 nên có Slot ID (ví dụ Q131) để liên kết chỗ trống.');
    }
    g.questions.push({id:qid,qNo,slotId});
    test.qCount++;
    if (qNo) test.qNums.push(qNo);
  });

  groups.forEach(g=>{
    const isP7=isPart7Label_(g.section)||g.layout==='singlePassage'||g.layout==='multiplePassages';
    if (isP7 && !text_(g.passage) && !g.docs.some(d=>text_(d.text))) {
      errors.push('TEST_GROUPS '+g.id+': nhóm Part 7 chưa có Passage hoặc dòng nào trong TEST_DOCUMENTS.');
    }
    if (!g.questions.length) warnings.push('TEST_GROUPS '+g.id+': chưa có câu hỏi nào.');
  });

  tests.forEach(t=>{
    if (t.status==='PUBLISHED' && t.qCount===0) warnings.push('TESTS '+t.id+': đang PUBLISHED nhưng chưa có câu hỏi trong TEST_QUESTIONS.');
    const numSeen=new Set(),dups=[];
    t.qNums.forEach(n=>{if(numSeen.has(n))dups.push(n);numSeen.add(n);});
    if (dups.length) errors.push('TESTS '+t.id+': trùng số câu (Question No): '+Array.from(new Set(dups)).sort((a,b)=>a-b).join(', '));
    if (t.category==='TOEIC' && t.skill.toLowerCase()==='reading' && t.qCount>=100) {
      if (t.qCount!==100) errors.push('TESTS '+t.id+': TOEIC Full Reading cần đúng 100 câu (hiện có '+t.qCount+').');
      if (t.qNums.length) {
        const missing=[];
        for (let n=101;n<=200;n++) if (!numSeen.has(n)) missing.push(n);
        if (missing.length) warnings.push('TESTS '+t.id+': thiếu Question No '+missing.slice(0,12).join(', ')+(missing.length>12?'…':''));
      }
    }
  });

  const report={valid:errors.length===0,tests:tests.size,groups:groups.size,errors,warnings};
  Logger.log(JSON.stringify(report,null,2));
  return report;
}

function buildLearningData_(tokens,existingSheet,existingClassConfig){
  const ss=existingSheet||SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  const classConfig=existingClassConfig||readClasses_(ss),classes=classConfig.classes;
  const grants=new Map();
  tokens.forEach(token=>{const valid=verifyToken_(token,classes);if(valid&&(!grants.has(valid.cls.id)||grants.get(valid.cls.id).expiresAt<valid.expiresAt))grants.set(valid.cls.id,valid);});
  const privateNames=new Set(),privateTestIds=new Set(),allowedNames=new Set(),allowedTests=new Set();
  // Any course or test linked to ANY class is private, including CLOSED/DRAFT classes.
  // This prevents closing a class from accidentally making its content public.
  classes.forEach(c=>{c.courseNames.forEach(x=>privateNames.add(x));c.testIds.forEach(x=>privateTestIds.add(x));});
  grants.forEach(g=>{g.cls.courseNames.forEach(x=>allowedNames.add(x));g.cls.testIds.forEach(x=>allowedTests.add(x));});
  const t=sheetRows_(ss,CONFIG.SHEET_NAME,['Course','Lesson','English Sentence','Vietnamese Sentence','Image','Highlight Word/Vocab'],false);
  const existingNames=new Set(t.rows.map(row=>t.get(row,'Course')).filter(Boolean));
  if(Array.from(privateNames).some(name=>!existingNames.has(name)))throw new Error('CLASSES: Có tên khóa được gán nhưng không khớp với cột Course trong DATA. Kiểm tra chính tả và tên khóa trước khi tải dữ liệu.');
  const courseMap=new Map();let totalSentences=0,totalLessons=0;
  t.rows.forEach(row=>{
    const get=h=>t.get(row,h),course=get('Course'),lesson=get('Lesson'),english=get('English Sentence');
    if(!course||!lesson||!english||(privateNames.has(course)&&!allowedNames.has(course)))return;
    const courseId=createId_(course),lessonId=createId_(JSON.stringify([course,lesson]));
    if(!courseMap.has(course))courseMap.set(course,{id:courseId,name:course,lessons:new Map(),totalSentences:0,isPrivate:privateNames.has(course)});
    const current=courseMap.get(course);
    if(!current.lessons.has(lesson)){current.lessons.set(lesson,{id:lessonId,name:lesson,sentences:[]});totalLessons++;}
    current.lessons.get(lesson).sentences.push({id:createId_(JSON.stringify([course,lesson,english])),english,vietnamese:get('Vietnamese Sentence'),image:get('Image'),vocab:splitPipe_(get('Highlight Word/Vocab')),grammarAnalysis:get('Grammar Analysis'),grammarSegments:parseGrammarAnalysis_(get('Grammar Analysis'),english),grammarNote:get('Grammar Note')});
    current.totalSentences++;totalSentences++;
  });
  const courses=Array.from(courseMap.values()).map(c=>({id:c.id,name:c.name,isPrivate:c.isPrivate,totalSentences:c.totalSentences,totalLessons:c.lessons.size,lessons:Array.from(c.lessons.values()).map(l=>({id:l.id,name:l.name,totalSentences:l.sentences.length,sentences:l.sentences}))}));
  const exercise=readExercises_(ss,privateTestIds,allowedTests);
  const tests=exercise.tests;
  const joinedClasses=Array.from(grants.values()).map(g=>({id:g.cls.id,name:g.cls.name,description:g.cls.description,expiresAt:g.expiresAt,courseIds:g.cls.courseNames.map(createId_).filter(id=>courses.some(c=>c.id===id)),testIds:g.cls.testIds.filter(id=>tests.some(t=>t.id===id))}));
  return {schemaVersion:4,exerciseNotice:exercise.exerciseNotice,courses,totalCourses:courses.length,totalLessons,totalSentences,tests,classes:joinedClasses,classesConfigured:classConfig.configured,privateCourseIds:Array.from(privateNames).map(createId_)};
}
function createId_(text){
  const digest=Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,text,Utilities.Charset.UTF_8);
  return Utilities.base64EncodeWebSafe(digest).replace(/=+$/,'');
}

function doPost(e) {
  const out = x => ContentService.createTextOutput(JSON.stringify(x)).setMimeType(ContentService.MimeType.JSON);
  try {
    const b=JSON.parse(e.postData.contents);
    const secret=PropertiesService.getScriptProperties().getProperty('HENGLISH_PROXY_SECRET');
    if(!secret || !safeEqual_(b.secret||'',secret)) return out({error:'Unauthorized'});
    const a=Array.isArray(b.args)?b.args:[];
    if(b.name==='getLearningData') return out(getLearningData(a[0]));
    if(b.name==='enrollClass') return out(enrollClass(a[0],a[1],a[2]===true));
    return out({error:'Invalid action'});
  } catch(e) {return out({error:'Request failed'});}
}
