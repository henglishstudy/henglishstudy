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
    const raw=e&&e.postData&&e.postData.contents;
    if(typeof raw!=='string'||raw.length>350000)return out({error:'Request failed'});
    const b=JSON.parse(raw);
    if(!b||typeof b!=='object'||Array.isArray(b))return out({error:'Request failed'});
    const secret=PropertiesService.getScriptProperties().getProperty('HENGLISH_PROXY_SECRET');
    if(!secret||typeof b.secret!=='string'||b.secret.length>512||!safeEqual_(b.secret,secret))return out({error:'Unauthorized'});
    const a=Array.isArray(b.args)?b.args:[];
    if(b.name==='proxyHealth')return out({ok:true,service:'henglish-classroom',apiVersion:1});
    if(b.name==='getLearningData') return out(getLearningData(a[0]));
    if(b.name==='enrollClass') return out(enrollClass(a[0],a[1],a[2]===true));
    if(b.name==='ecRpc') return out(ecRpc(a[0],a[1],a[2]));
    return out({error:'Invalid action'});
  } catch(e) {return out({error:'Request failed'});}
}



/* ======================================================================
 * HENGLISH STUDY 6.6 — Phase 4 Education Ecosystem, Google Sheets backend
 * Keep all existing DATA / CLASSES / exam APIs and access rules.
 * Only editor-only setup/rotation helpers end in "_". ecRpc is public
 * but EVERY data operation checks a signed, role-specific credential.
 * ====================================================================== */
const EC_SCHEMA = {
  EDU_STUDENTS:['Student ID','Class ID','Name','Status','Credential Hash','Created At'],
  EDU_QUIZZES:['Quiz ID','Title','Created At','Status'],
  EDU_QUESTIONS:['Question ID','Quiz ID','Order','Prompt','Option A','Option B','Option C','Option D','Correct Index','Explanation','Status'],
  EDU_ASSIGNMENTS:['Assignment ID','Class ID','Title','Due Date','Instructions','Created At','Student IDs','Status'],
  EDU_ASSIGNMENT_QUESTIONS:['Question ID','Assignment ID','Order','Prompt','Option A','Option B','Option C','Option D','Correct Index','Explanation'],
  EDU_SUBMISSIONS:['Assignment ID','Student ID','State','Revision','Answers','Updated At','Submitted At','Correct','Total','Late','Receipt ID']
};
const EC_LIMIT = {studentsPerClass:100,questions:40,quizzes:200,assignments:500,classes:100,sessionMs:8*3600000,rememberMs:30*86400000};
function ecRandom_(){return Utilities.getUuid().replace(/-/g,'')+Utilities.getUuid().replace(/-/g,'');}
function ecId_(){return 'E'+Utilities.getUuid().replace(/-/g,'');}
function ecProps_(){return PropertiesService.getScriptProperties();}
function ecDigest_(value){const s=ecProps_().getProperty('HENGLISH_EDU_SECRET_V1');if(!s)throw new Error('Chưa chạy setupEducationEcosystem_ trong Apps Script.');return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(String(value),s)).replace(/=+$/,'');}
function ecFail_(message){const err=new Error(message);err.ecSafe=true;throw err;}
function ecText_(v,max,required){if(typeof v!=='string')v='';v=v.trim();if(v.length>max||required&&!v)ecFail_('Nội dung không hợp lệ hoặc vượt giới hạn '+max+' ký tự.');return v;}
function ecValidId_(v){return typeof v==='string'&&v.length>=1&&v.length<=160&&!/[\x00-\x1f]/.test(v);}
function ecJson_(raw, fallback){try{return JSON.parse(raw);}catch(_){return fallback;}}
function ecCell_(v){const s=String(v==null?'':v);return /^[\s]*[=+\-@]/.test(s)||s.startsWith("'")?"'"+s:s;}
function ecWriteMany_(sh,row,rows){if(!rows.length)return;const last=row+rows.length-1,capacity=sh.getMaxRows();if(last>capacity)sh.insertRowsAfter(capacity,Math.max(last-capacity,100));const range=sh.getRange(row,1,rows.length,rows[0].length);range.setNumberFormat('@');range.setValues(rows.map(cols=>cols.map(ecCell_)));}
function ecWrite_(sh,row,cols){ecWriteMany_(sh,row,[cols]);}
function ecTable_(ss,name){
  const headers=EC_SCHEMA[name],sh=ss.getSheetByName(name);
  if(!sh||!headers)ecFail_('Chưa có sheet '+name+'. Chạy lại hàm setupEducationEcosystem_.');
  const values=sh.getDataRange().getDisplayValues(),head=values[0]||[];
  if(head.length<headers.length||headers.some((h,i)=>h!==head[i]))ecFail_('Sai tiêu đề sheet '+name+'. Không đổi thứ tự cột chuẩn.');
  const rows=values.slice(1).map((v,i)=>({row:i+2,v:v.slice(0,headers.length)})).filter(r=>r.v.some(v=>v!==''));
  return {sh,headers,rows,append(v){ecWrite_(sh,sh.getLastRow()+1,v);},appendMany(v){ecWriteMany_(sh,sh.getLastRow()+1,v);},set(row,v){ecWrite_(sh,row,v);}};
}
function ecLock_(fn){const lock=LockService.getScriptLock();if(!lock.tryLock(12000))ecFail_('Máy chủ đang bận, hãy thử lại.');try{return fn();}finally{try{SpreadsheetApp.flush();}finally{lock.releaseLock();}}}

/** Run ONCE from editor. Re-running is idempotent; existing sheets untouched.
 *  The first run returns/logs one teacher secret. Copy to password manager.
 */
function setupEducationEcosystem_(){
  const ss=SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  // Initialise the old class-signing secret outside the new write lock.
  secret_();
  return ecLock_(()=>{
    if(!ss.getSheetByName(CONFIG.CLASSES_SHEET))setupClassesSheet_();
    const created=[];
    Object.keys(EC_SCHEMA).forEach(name=>{
      if(ss.getSheetByName(name)){ecTable_(ss,name);return;}
      const sh=ss.insertSheet(name),h=EC_SCHEMA[name];sh.getRange(1,1,1,h.length).setValues([h]).setBackground('#285C49').setFontColor('#ffffff').setFontWeight('bold');
      sh.setFrozenRows(1);sh.getRange(2,1,Math.max(1,sh.getMaxRows()-1),h.length).setNumberFormat('@');created.push(name);
    });
    const props=ecProps_();if(!props.getProperty('HENGLISH_EDU_SECRET_V1'))props.setProperty('HENGLISH_EDU_SECRET_V1',ecRandom_());
    let code=null;
    if(!props.getProperty('HENGLISH_EDU_TEACHER_HASH_V1')){code='T-'+ecRandom_();props.setProperty('HENGLISH_EDU_TEACHER_HASH_V1',ecDigest_('teacher|'+code));}
    const result={created,teacherCode:code,message:code?'Lưu mã giáo viên bí mật ngay; không chia sẻ cho học viên.':'Đã thiết lập. Mã giáo viên cũ vẫn có hiệu lực.'};
    Logger.log(JSON.stringify(result));return result;
  });
}
function rotateEducationTeacherCode_(){
  return ecLock_(()=>{const code='T-'+ecRandom_();ecProps_().setProperty('HENGLISH_EDU_TEACHER_HASH_V1',ecDigest_('teacher|'+code));Logger.log('Mã giáo viên mới (các phiên cũ mất hiệu lực): '+code);return code;});
}
function ecClassRows_(ss){return readClasses_(ss).classes;}
function ecClassWrite_(ss,id,update){
  const sh=ss.getSheetByName(CONFIG.CLASSES_SHEET);if(!sh)ecFail_('Chưa có CLASSES.');
  const vals=sh.getDataRange().getDisplayValues(),head=vals[0]||[],idx=CLASS_HEADERS.map(h=>head.findIndex(x=>String(x).trim().toLowerCase()===h.toLowerCase()));
  if(idx.some(i=>i<0))ecFail_('CLASSES thiếu cột bắt buộc.');
  if(id){const row=vals.findIndex((r,i)=>i>0&&r[idx[0]]===id);if(row<0)ecFail_('Không tìm thấy lớp.');
    // Only the class name is editable here. Never clear course/test assignments or keys.
    const cell=sh.getRange(row+1,idx[1]+1);cell.setNumberFormat('@');cell.setValue(ecCell_(update.name));return;
  }
  const c=update,cols=Array(head.length).fill(''),fields=[c.id,c.name,c.key,'ACTIVE','','','','Lớp tạo từ Education Ecosystem'];idx.forEach((i,j)=>cols[i]=fields[j]);ecWrite_(sh,sh.getLastRow()+1,cols);
}
function ecStudent_(r){return {id:r.v[0],classId:r.v[1],name:r.v[2],status:r.v[3],hash:r.v[4],createdAt:r.v[5],row:r.row};}
function ecStudents_(ss){return ecTable_(ss,'EDU_STUDENTS').rows.map(ecStudent_);}
function ecStudentCode_(id){return 'S-'+id+'.'+ecRandom_();}
function ecToken_(role,id,hash,remember=false,expiresLimit=Infinity){
  const remembered=role==='student'&&remember===true;
  const exp=Math.min(Date.now()+(remembered?EC_LIMIT.rememberMs:EC_LIMIT.sessionMs),expiresLimit);
  const body=encode_(JSON.stringify({role,id,exp,nonce:Utilities.getUuid(),...(remembered?{remembered:true}:{})}));
  return {token:body+'.'+ecDigest_('session|'+body+'|'+hash),expiresAt:exp,remembered};
}
function ecAuthenticate_(ss,token){
  if(typeof token!=='string'||token.length>1000)ecFail_('Phiên đăng nhập hết hạn. Hãy đăng nhập lại.');
  try{
    const [body,signature,...rest]=token.split('.');if(rest.length||!body||!signature||!/^[-_a-zA-Z0-9]+$/.test(body)||!/^[-_a-zA-Z0-9]+$/.test(signature))throw Error();
    const b=JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(body+'='.repeat((4-body.length%4)%4))).getDataAsString('UTF-8'));
    if(!Number.isFinite(b.exp)||b.exp<=Date.now()||b.exp>Date.now()+(b.role==='student'&&b.remembered===true?EC_LIMIT.rememberMs:EC_LIMIT.sessionMs)+1000)throw Error();
    if(b.role==='teacher'&&b.id==='teacher'){
      const hash=ecProps_().getProperty('HENGLISH_EDU_TEACHER_HASH_V1');if(!hash||!safeEqual_(signature,ecDigest_('session|'+body+'|'+hash)))throw Error();return {role:'teacher',id:'teacher',name:'Giáo viên',expiresAt:b.exp};
    }
    if(b.role==='student'&&ecValidId_(b.id)){
      const st=ecStudents_(ss).find(s=>s.id===b.id&&s.status==='ACTIVE');if(!st||!st.hash||!safeEqual_(signature,ecDigest_('session|'+body+'|'+st.hash)))throw Error();
      const cls=ecClassRows_(ss).find(c=>c.id===st.classId&&activeClass_(c));if(!cls)throw Error();return {role:'student',id:st.id,name:st.name,classId:st.classId,cls,expiresAt:b.exp,remembered:b.remembered===true};
    }
  }catch(_){}
  ecFail_('Phiên đăng nhập đã hết hạn hoặc quyền truy cập đã bị thu hồi.');
}
function ecGrant_(cls,exp){const expiresAt=Math.min(exp,Date.now()+30*60000,cls.expires),body=encode_(JSON.stringify({id:cls.id,exp:expiresAt,nonce:Utilities.getUuid()}));return {token:body+'.'+signature_(body,cls),classId:cls.id,expiresAt};}
function ecLogin_(ss,code,remember=false){
  if(typeof code!=='string'||code.length>180)ecFail_('Mã đăng nhập không hợp lệ.');
  code=code.trim();const cache=CacheService.getScriptCache(),bucket='HENGLISH_EDU_LOGIN_FAIL_V1';
  // High-entropy codes plus bounded invalid-attempt traffic. Valid logins do not reset the shared bucket.
  if(Number(cache.get(bucket)||0)>=120)ecFail_('Quá nhiều lần thử. Vui lòng thử lại sau vài phút.');
  let result=null;
  if(/^T-[0-9a-f]{64}$/i.test(code)){
    const hash=ecProps_().getProperty('HENGLISH_EDU_TEACHER_HASH_V1');
    if(hash&&safeEqual_(hash,ecDigest_('teacher|'+code)))result=Object.assign({role:'teacher',id:'teacher',name:'Giáo viên'},ecToken_('teacher','teacher',hash));
  }else{
    const match=code.match(/^S-(E[0-9a-f]{32})\.([0-9a-f]{64})$/i);
    if(match){const st=ecStudents_(ss).find(v=>v.id===match[1]&&v.status==='ACTIVE'),cls=st&&ecClassRows_(ss).find(c=>c.id===st.classId&&activeClass_(c));
      if(st&&cls&&safeEqual_(st.hash,ecDigest_('student|'+code))){
        result=Object.assign({role:'student',id:st.id,name:st.name,classId:st.classId},ecToken_('student',st.id,st.hash,remember,cls.expires));
        result.classGrant=ecGrant_(cls,result.expiresAt);}
    }
  }
  if(!result){ecLock_(()=>cache.put(bucket,String(Number(cache.get(bucket)||0)+1),300));ecFail_('Mã đăng nhập không đúng hoặc lớp/học viên đã ngừng hoạt động.');}
  return result;
}
function ecQuestion_(q){
  if(!q||!Array.isArray(q.options)||q.options.length!==4||!Number.isInteger(q.key)||q.key<0||q.key>3)ecFail_('Câu hỏi cần đúng 4 phương án và một đáp án.');
  const prompt=ecText_(q.prompt,1200,true),options=q.options.map(o=>ecText_(o,500,true)),explanation=ecText_(q.explanation,1200,false);
  if(new Set(options.map(s=>s.toLowerCase())).size!==4)ecFail_('4 phương án phải khác nhau.');
  return {prompt,options,key:q.key,explanation};
}
function ecQuestionRow_(r){const v=r.v;return {id:v[0],ownerId:v[1],order:Number(v[2]),prompt:v[3],options:v.slice(4,8),key:Number(v[8]),explanation:v[9],status:v[10]||'ACTIVE',row:r.row};}
function ecGroupQuestions_(rows,activeOnly){
  const grouped=new Map();rows.map(ecQuestionRow_).forEach(q=>{if(activeOnly&&q.status!=='ACTIVE')return;if(!grouped.has(q.ownerId))grouped.set(q.ownerId,[]);grouped.get(q.ownerId).push(q);});
  grouped.forEach((v,id)=>grouped.set(id,v.sort((a,b)=>a.order-b.order).map(({id,prompt,options,key,explanation})=>({id,prompt,options,key,explanation}))));
  return grouped;
}
function ecQuizList_(ss){
  const grouped=ecGroupQuestions_(ecTable_(ss,'EDU_QUESTIONS').rows,true);
  return ecTable_(ss,'EDU_QUIZZES').rows.filter(r=>r.v[3]==='ACTIVE').map(r=>({id:r.v[0],title:r.v[1],questions:grouped.get(r.v[0])||[]}));
}
function ecAssignments_(ss){
  const grouped=ecGroupQuestions_(ecTable_(ss,'EDU_ASSIGNMENT_QUESTIONS').rows,false);
  return ecTable_(ss,'EDU_ASSIGNMENTS').rows.filter(r=>r.v[7]==='ACTIVE').map(r=>({id:r.v[0],classId:r.v[1],title:r.v[2],due:r.v[3],instructions:r.v[4],createdAt:r.v[5],studentIds:ecJson_(r.v[6],[]),questions:grouped.get(r.v[0])||[]}));
}
function ecSubmission_(r){const v=r.v;return {id:v[0],studentId:v[1],state:v[2],revision:Number(v[3]),answers:ecJson_(v[4],[]),updatedAt:v[5],submittedAt:v[6],correct:Number(v[7]),total:Number(v[8]),late:v[9]==='TRUE',receiptId:v[10],row:r.row};}
function ecReport_(r){return {id:r.id,studentId:r.studentId,correct:r.correct,total:r.total,submittedAt:Date.parse(r.submittedAt),late:r.late,receiptId:r.receiptId,answers:r.answers};}
function ecClassSummary_(c){return {id:c.id,name:c.name,status:c.status,active:activeClass_(c),courseCount:c.courseNames.length,testCount:c.testIds.length,expiresAt:Number.isFinite(c.expires)?c.expires:null};}
function ecSnapshot_(ss,auth,p){
  const classes=ecClassRows_(ss),assigns=ecAssignments_(ss),subs=ecTable_(ss,'EDU_SUBMISSIONS').rows.map(ecSubmission_),prefs=p||{};
  if(auth.role==='teacher'){
    const students=ecStudents_(ss),studentMap=new Map(students.map(st=>[st.id,st])),cls=classes.map(c=>({...ecClassSummary_(c),students:students.filter(st=>st.classId===c.id&&st.status==='ACTIVE').map(st=>({id:st.id,name:st.name}))}));
    const quizzes=ecQuizList_(ss),qId=(quizzes.find(q=>q.id===prefs.quizId)||quizzes[0])?.id||'',aId=(assigns.find(a=>a.id===prefs.assignmentId)||assigns[0])?.id||'';
    return {role:'teacher',name:'Giáo viên',classes:cls,quizId:qId,assignmentId:aId,
      quizzes:quizzes.map(q=>({id:q.id,title:q.title,questionCount:q.questions.length,detailLoaded:q.id===qId,questions:q.id===qId?q.questions:[]})),
      assignments:assigns.map(a=>({id:a.id,classId:a.classId,className:classes.find(c=>c.id===a.classId)?.name||a.classId,title:a.title,due:a.due,instructions:a.instructions,detailLoaded:a.id===aId,studentCount:a.studentIds.length,questions:a.id===aId?a.questions:[],students:a.id===aId?a.studentIds.map(id=>({id,name:studentMap.get(id)?.name||id})):[]})),
      reportCount:subs.filter(s=>s.state==='SUBMITTED').length,reports:subs.filter(s=>s.state==='SUBMITTED'&&s.id===aId).map(ecReport_)};
  }
  // Only the learner's assigned metadata, plus one selected question set. No key or answer explanation.
  const allowed=assigns.filter(a=>a.classId===auth.classId&&a.studentIds.includes(auth.id)),selected=(allowed.find(a=>a.id===prefs.inboxId)||allowed[0])?.id||'',own=new Map(subs.filter(r=>r.studentId===auth.id).map(r=>[r.id,r]));
  return {role:'student',name:auth.name,classId:auth.classId,className:auth.cls.name,inboxId:selected,classGrant:ecGrant_(auth.cls,auth.expiresAt),inbox:allowed.map(a=>{
    const sub=own.get(a.id),done=sub?.state==='SUBMITTED',detail=a.id===selected;
    return {id:a.id,localId:a.id,title:a.title,className:auth.cls.name,due:a.due,instructions:detail?a.instructions:'',detailLoaded:detail,questions:detail?a.questions.map(q=>({id:q.id,prompt:q.prompt,options:q.options})):[],answers:detail?(sub?sub.answers:Array(a.questions.length).fill(null)):[],revision:sub?.revision||0,submittedAt:done?Date.parse(sub.submittedAt):0,correct:done?sub.correct:null,total:a.questions.length,late:done?sub.late:false,receiptId:done?sub.receiptId:''};
  })};
}
function ecTeacherAction_(ss,action,p){
  const cls=()=>ecClassRows_(ss),now=new Date().toISOString();
  if(action==='createClass'){
    const name=ecText_(p.name,180,true);if(cls().length>=EC_LIMIT.classes)ecFail_('Đã đạt giới hạn lớp.');
    const c={id:ecId_(),name,key:'CLASS-'+ecRandom_().slice(0,24).toUpperCase()};ecClassWrite_(ss,null,c);return {id:c.id,classCode:c.key};
  }
  if(action==='renameClass'){if(!ecValidId_(p.classId))ecFail_('Lớp không hợp lệ.');ecClassWrite_(ss,p.classId,{name:ecText_(p.name,180,true)});return {};}
  if(['addStudent','removeStudent','resetStudent'].includes(action)){
    const classObj=cls().find(c=>c.id===p.classId);if(!classObj)ecFail_('Không tìm thấy lớp.');
    const t=ecTable_(ss,'EDU_STUDENTS'),students=t.rows.map(ecStudent_);
    if(action==='addStudent'){
      if(!activeClass_(classObj))ecFail_('Chỉ thêm học viên vào lớp ACTIVE còn hạn và có mã lớp hợp lệ.');
      if(students.filter(st=>st.classId===p.classId&&st.status==='ACTIVE').length>=EC_LIMIT.studentsPerClass)ecFail_('Lớp đã đủ 100 học viên.');
      const name=ecText_(p.name,80,true),id=ecId_(),code=ecStudentCode_(id);t.append([id,p.classId,name,'ACTIVE',ecDigest_('student|'+code),now]);return {id,studentCode:code};
    }
    const st=students.find(s=>s.id===p.studentId&&s.classId===p.classId&&s.status==='ACTIVE');if(!st)ecFail_('Không tìm thấy học viên đang hoạt động.');
    if(action==='removeStudent'){t.set(st.row,[st.id,st.classId,st.name,'REMOVED',st.hash,st.createdAt]);return {};}
    const code=ecStudentCode_(st.id);t.set(st.row,[st.id,st.classId,st.name,'ACTIVE',ecDigest_('student|'+code),st.createdAt]);return {studentCode:code};
  }
  if(action==='createQuiz'||action==='importQuiz'){
    const t=ecTable_(ss,'EDU_QUIZZES'),title=ecText_(p.title,180,true);
    if(t.rows.length>=EC_LIMIT.quizzes)ecFail_('Đã đạt giới hạn bài soạn.');
    const id=ecId_(),questions=action==='importQuiz'?p.questions:[];if(!Array.isArray(questions)||questions.length>EC_LIMIT.questions)ecFail_('Tối đa 40 câu/bài.');
    const q=questions.map(ecQuestion_),qt=ecTable_(ss,'EDU_QUESTIONS');qt.appendMany(q.map((x,i)=>[ecId_(),id,i+1,x.prompt,...x.options,x.key,x.explanation,'ACTIVE']));t.append([id,title,now,'ACTIVE']);return {id};
  }
  if(action==='setQuestion'||action==='deleteQuestion'){
    const quiz=ecQuizList_(ss).find(q=>q.id===p.quizId);if(!quiz)ecFail_('Không tìm thấy bài soạn.');
    const t=ecTable_(ss,'EDU_QUESTIONS'),all=t.rows.map(ecQuestionRow_),existing=p.questionId?all.find(q=>q.id===p.questionId&&q.ownerId===p.quizId&&q.status==='ACTIVE'):null;
    if(p.questionId&&!existing)ecFail_('Câu đã thay đổi. Tải lại bài soạn.');
    if(action==='deleteQuestion'){if(!existing)ecFail_('Không tìm thấy câu.');t.set(existing.row,[existing.id,existing.ownerId,existing.order,existing.prompt,...existing.options,existing.key,existing.explanation,'DELETED']);return {};}
    const q=ecQuestion_(p.question);if(!existing&&quiz.questions.length>=EC_LIMIT.questions)ecFail_('Tối đa 40 câu/bài.');
    const order=existing?existing.order:Math.max(0,...all.filter(x=>x.ownerId===p.quizId).map(x=>x.order))+1,row=[existing?.id||ecId_(),p.quizId,order,q.prompt,...q.options,q.key,q.explanation,'ACTIVE'];if(existing)t.set(existing.row,row);else t.append(row);return {};
  }
  if(action==='assign'){
    const c=cls().find(c=>c.id===p.classId&&activeClass_(c)),q=ecQuizList_(ss).find(q=>q.id===p.quizId);
    const roster=ecStudents_(ss).filter(st=>st.classId===p.classId&&st.status==='ACTIVE');
    if(!c||!q||!q.questions.length||!roster.length)ecFail_('Chọn lớp ACTIVE có học viên và bài có câu hỏi.');
    const selected=Array.isArray(p.studentIds)?[...new Set(p.studentIds)]:roster.map(st=>st.id);
    if(!selected.length||selected.length>EC_LIMIT.studentsPerClass||selected.some(id=>!roster.some(st=>st.id===id)))ecFail_('Danh sách học viên không hợp lệ.');
    const due=ecText_(p.due,10,true),end=expiryMillis_(due,ss.getSpreadsheetTimeZone());
    if(!Number.isFinite(end)||end<Date.now())ecFail_('Hạn nộp không hợp lệ hoặc đã qua.');
    const instructions=ecText_(p.instructions,600,false),at=ecTable_(ss,'EDU_ASSIGNMENTS');if(at.rows.length>=EC_LIMIT.assignments)ecFail_('Đã đạt giới hạn bài giao.');
    const id=ecId_(),qt=ecTable_(ss,'EDU_ASSIGNMENT_QUESTIONS');
    // Commit header LAST: partial writes cannot expose incomplete assignment.
    qt.appendMany(q.questions.map((raw,i)=>{const x=ecQuestion_(raw);return [ecId_(),id,i+1,x.prompt,...x.options,x.key,x.explanation];}));
    at.append([id,c.id,q.title,due,instructions,now,JSON.stringify(selected),'ACTIVE']);return {id};
  }
  ecFail_('Thao tác giáo viên không hợp lệ.');
}
function ecStudentAction_(ss,auth,action,p){
  if(!['draft','submit'].includes(action))ecFail_('Học viên không có quyền thực hiện thao tác này.');
  const a=ecAssignments_(ss).find(a=>a.id===p.assignmentId&&a.classId===auth.classId&&a.studentIds.includes(auth.id));if(!a||!a.questions.length)ecFail_('Không tìm thấy bài tập được giao.');
  const answers=p.answers;if(!Array.isArray(answers)||answers.length!==a.questions.length||answers.some(v=>!(v===null||Number.isInteger(v)&&v>=0&&v<4)))ecFail_('Bài làm không hợp lệ.');
  if(action==='submit'&&answers.some(v=>v===null))ecFail_('Hãy trả lời đầy đủ trước khi nộp.');
  const t=ecTable_(ss,'EDU_SUBMISSIONS'),old=t.rows.map(ecSubmission_).find(s=>s.id===a.id&&s.studentId===auth.id);
  if(old?.state==='SUBMITTED'){
    if(action==='submit'&&JSON.stringify(old.answers)===JSON.stringify(answers))return {submitted:true,correct:old.correct,total:old.total,receiptId:old.receiptId,revision:old.revision};
    ecFail_('Bài đã nộp và không thể sửa.');
  }
  if(!Number.isInteger(p.revision)||p.revision!==(old?.revision||0))ecFail_('Bài nháp đã thay đổi ở thiết bị khác. Hãy tải lại trước khi lưu/nộp.');
  const revision=(old?.revision||0)+1,now=new Date().toISOString(),submitted=action==='submit',correct=submitted?a.questions.reduce((n,q,i)=>n+Number(q.key===answers[i]),0):'',late=submitted&&Date.now()>expiryMillis_(a.due,ss.getSpreadsheetTimeZone()),receipt=submitted?ecId_():'';
  const row=[a.id,auth.id,submitted?'SUBMITTED':'DRAFT',revision,JSON.stringify(answers),now,submitted?now:'',correct,a.questions.length,late?'TRUE':'FALSE',receipt];
  if(old)t.set(old.row,row);else t.append(row);
  return {submitted,revision,correct:submitted?correct:null,total:a.questions.length,receiptId:receipt};
}
/** Public GAS RPC. Never grant teacher access based on browser flags or supplied IDs. */
function ecRpc(action,token,payload){
  try{
    if(typeof action!=='string'||action.length>40)ecFail_('Yêu cầu không hợp lệ.');
    const p=payload&&typeof payload==='object'&&!Array.isArray(payload)?payload:{};
    if(JSON.stringify(p).length>300000)ecFail_('Yêu cầu quá lớn.');
    const ss=SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
    if(!ecProps_().getProperty('HENGLISH_EDU_SECRET_V1'))ecFail_('Chưa thiết lập Education Ecosystem. Giáo viên hãy chạy setupEducationEcosystem_.');
    if(action==='login')return {ok:true,...ecLogin_(ss,p.code,p.remember===true)};
    if(!ecProps_().getProperty('HENGLISH_CLASS_SECRET_V1'))secret_();
    if(action==='coach'){const auth=ecAuthenticate_(ss,token);return ecCoach_(auth,p);}
    return ecLock_(()=>{const auth=ecAuthenticate_(ss,token);
      if(action==='session.remember'){
        if(auth.role!=='student')ecFail_('Chỉ ghi nhớ tài khoản học viên.');
        if(auth.remembered) return {ok:true,token,expiresAt:auth.expiresAt,remembered:true};
        const st=ecStudents_(ss).find(v=>v.id===auth.id&&v.status==='ACTIVE');
        if(!st||!st.hash)ecFail_('Phiên đăng nhập đã hết hạn.');
        return {ok:true,...ecToken_('student',st.id,st.hash,true,auth.cls.expires)};
      }
      if(action==='session.grant'){if(auth.role!=='student')ecFail_('Chỉ cấp quyền lớp cho học viên.');return {ok:true,classGrant:ecGrant_(auth.cls,auth.expiresAt)};}
      if(action==='snapshot')return {ok:true,data:ecSnapshot_(ss,auth,p)};
      if(action.startsWith('lc.'))return {ok:true,...lcRpc_(ss,auth,action,p)};
      const data=auth.role==='teacher'?ecTeacherAction_(ss,action,p):ecStudentAction_(ss,auth,action,p);
      return {ok:true,...data};
    });
  }catch(e){return {ok:false,message:e?.ecSafe?e.message:'Không thể xử lý yêu cầu. Kiểm tra cấu hình Education Ecosystem và thử lại.',code:e?.ecSafe&&/Phiên đăng nhập/.test(e.message)?'AUTH':'FAILED'};}
}
/* Optional real AI. Enable only with Script Properties; server session required. */
function ecCoach_(auth,p){
  const props=ecProps_(),key=props.getProperty('HS9_OPENAI_KEY'),model=props.getProperty('HS9_OPENAI_MODEL');
  if(props.getProperty('HS9_AI_ENABLED')!=='true'||!key||!model)ecFail_('AI chưa được quản trị viên cấu hình. Hani ngoại tuyến vẫn dùng được.');
  const question=ecText_(p.question,500,true),m=p.metrics||{},num=(n,max)=>Number.isFinite(n)?Math.max(0,Math.min(max,Math.round(n))):0,evidence=x=>x&&Number.isFinite(x.n)&&Number.isFinite(x.score)?{score:num(x.score,100),n:num(x.n,100000)}:null;
  const context={question,metrics:{due:{vocab:num(m.due?.vocab,100000),sentence:num(m.due?.sentence,100000),exam:num(m.due?.exam,100000)},weak:evidence(m.weak),part:evidence(m.part)},minutes:num(p.minutes,60),priority:['balanced','vocab','sentence','exam','dictation','listen'].includes(p.priority)?p.priority:'balanced'};
  ecLock_(()=>{const day=Utilities.formatDate(new Date(),'Asia/Ho_Chi_Minh','yyyy-MM-dd'),k='HENGLISH_EDU_AI_QUOTA',raw=ecJson_(props.getProperty(k)||'',{}),q=raw.day===day&&raw.users?raw:{day,total:0,users:{}},id=ecDigest_('quota|'+auth.id);
    if(q.total>=50||(q.users[id]||0)>=5)ecFail_('Đã đạt giới hạn AI trong ngày.');q.total++;q.users[id]=(q.users[id]||0)+1;props.setProperty(k,JSON.stringify(q));});
  try{const res=UrlFetchApp.fetch('https://api.openai.com/v1/responses',{method:'post',contentType:'application/json',headers:{Authorization:'Bearer '+key},payload:JSON.stringify({model,store:false,max_output_tokens:1000,instructions:'You are Hani, an English study coach. Reply in Vietnamese unless requested otherwise. Give concise actionable advice from provided aggregate statistics. Do not invent scores or request identifying information.',input:JSON.stringify(context)}),muteHttpExceptions:true});
    if(res.getResponseCode()<200||res.getResponseCode()>=300)ecFail_('Dịch vụ AI chưa trả lời. Hãy kiểm tra model và hạn mức.');
    const raw=JSON.parse(res.getContentText()),text=(Array.isArray(raw.output)?raw.output:[]).flatMap(x=>Array.isArray(x.content)?x.content:[]).filter(x=>x.type==='output_text'&&typeof x.text==='string').map(x=>x.text).join('\n').trim();if(!text)ecFail_('AI chưa trả về nội dung.');return {ok:true,text:text.slice(0,5000)};
  }catch(e){if(e.ecSafe)throw e;ecFail_('Không thể kết nối dịch vụ AI.');}
}

/* HENGLISH STUDY — TOEIC Listening Engine V3. Separate LC storage. */
const LC_SCHEMA = {
  "LC_TESTS": [
    "TEST_ID",
    "TEST_NAME",
    "SERIES",
    "YEAR",
    "TEST_NO",
    "CATEGORY",
    "SKILL",
    "TOTAL_QUESTIONS",
    "DURATION_MIN",
    "AUDIO_DURATION_S",
    "STATE",
    "ACCESS",
    "VERSION",
    "SCHEMA_VERSION",
    "DIRECTION_SET_ID",
    "BRAND",
    "AVATAR_URL",
    "LABEL",
    "ALIGNMENT_METHOD",
    "SOURCE_FILE",
    "ENGINE_TITLE"
  ],
  "LC_GROUPS": [
    "TEST_ID",
    "GROUP_ID",
    "PLAYLIST_ORDER",
    "PART",
    "START_Q",
    "END_Q",
    "PART_NAME",
    "AUDIO_URL",
    "DURATION_S",
    "IMAGE_URL",
    "IMAGE_Q_NO",
    "TRANSCRIPT_JSON"
  ],
  "LC_QUESTIONS": [
    "TEST_ID",
    "Q_NO",
    "PART",
    "GROUP_ID",
    "QUESTION_ID",
    "QUESTION_TYPE",
    "QUESTION",
    "OPTION_A",
    "OPTION_B",
    "OPTION_C",
    "OPTION_D",
    "ANSWER",
    "ANSWER_START_S",
    "LOCK_AT_S",
    "IMAGE_URL",
    "EXPLANATION",
    "PARAPHRASE",
    "EVIDENCE_IDS"
  ],
  "LC_TRANSCRIPTS": [
    "TEST_ID",
    "GROUP_ID",
    "CUE_ID",
    "CUE_ORDER",
    "KIND",
    "SPEAKER",
    "TURN_INDEX",
    "Q_NO",
    "LETTER",
    "START_S",
    "END_S",
    "TEXT"
  ],
  "LC_VOCABULARY": [
    "TEST_ID",
    "GROUP_ID",
    "VOCAB_ID",
    "ORDER",
    "WORD",
    "TYPE",
    "MEANING",
    "EXAMPLE"
  ],
  "LC_DIRECTIONS": [
    "DIRECTION_SET_ID",
    "PART",
    "PART_NAME",
    "PLAYLIST_ORDER",
    "START_Q",
    "END_Q",
    "GENERAL_TEXT",
    "DIRECTION_TEXT",
    "AUDIO_URL",
    "DURATION_S",
    "IMAGE_URL",
    "EXAMPLE_TEXT"
  ],
  "LC_ATTEMPTS": [
    "ATTEMPT_ID",
    "STUDENT_ID",
    "TEST_ID",
    "ASSIGNMENT_ID",
    "TEST_VERSION",
    "MODE",
    "PARTS",
    "STATE",
    "REVISION",
    "STARTED_AT",
    "UPDATED_AT",
    "SUBMITTED_AT",
    "CORRECT",
    "TOTAL",
    "INCORRECT",
    "UNANSWERED",
    "ELAPSED_S",
    "PROGRESS_JSON",
    "PART_RESULTS_JSON",
    "RECEIPT_ID"
  ],
  "LC_RESPONSES": [
    "ATTEMPT_ID",
    "Q_NO",
    "STUDENT_ANSWER",
    "IS_CORRECT",
    "ANSWERED_AT"
  ],
  "LC_BOOKMARKS": [
    "STUDENT_ID",
    "TEST_ID",
    "Q_NO",
    "GROUP_ID",
    "CREATED_AT",
    "NOTE",
    "STATE"
  ]
};
function lcFail_(msg){ecFail_(msg);}
function lcText_(v){return v==null?'':String(v).trim();}
function lcNum_(v,name){if(v===''||v==null||!Number.isFinite(Number(v)))lcFail_('Dữ liệu Listening không hợp lệ: '+name);return Number(v);}
function lcJson_(v,desc){try{return JSON.parse(String(v));}catch(e){lcFail_('Dữ liệu Listening không hợp lệ: '+desc);}}
function lcTable_(ss,name){
  const sh=ss.getSheetByName(name),heads=LC_SCHEMA[name];if(!sh||!heads)lcFail_('Thiếu bảng dữ liệu Listening '+name+'. Nhập workbook LC trước.');
  const vals=sh.getDataRange().getValues();
  if(heads.some((h,i)=>lcText_((vals[0]||[])[i])!==h))lcFail_('Sai tiêu đề dữ liệu Listening '+name+'. Không đổi thứ tự cột.');
  return {sh,heads,rows:vals.slice(1).map((a,i)=>({i:i+2,...Object.fromEntries(heads.map((h,j)=>[h,a[j]??'']))})).filter(x=>heads.some(h=>x[h]!=='')),
    append(o){ecWrite_(sh,sh.getLastRow()+1,heads.map(h=>o[h]??''));},set(i,o){ecWrite_(sh,i,heads.map(h=>o[h]??''));}};
}
function lcUnique_(rows,key,label){const s=new Set();for(const row of rows){const v=lcText_(row[key]);if(!v||s.has(v))lcFail_('ID trống hoặc trùng: '+label);s.add(v);}}
function lcVisible_(ss,auth,t,classes){
 const status=lcText_(t.STATE).toUpperCase(),access=lcText_(t.ACCESS).toUpperCase();
 if(auth.role==='teacher')return ['DRAFT','PUBLISHED'].includes(status);
 if(status!=='PUBLISHED'||!['PUBLIC','PRIVATE'].includes(access))return false;
 const id=lcText_(t.TEST_ID),linked=classes.some(c=>c.testIds.includes(id));
 return access==='PUBLIC'&&!linked||!!auth.cls?.testIds.includes(id);
}
function lcTest_(ss,auth,id){const rows=lcTable_(ss,'LC_TESTS').rows;lcUnique_(rows,'TEST_ID','TEST_ID');const t=rows.find(t=>t.TEST_ID===id);if(!t||!lcVisible_(ss,auth,t,ecClassRows_(ss)))lcFail_('Đề Listening không khả dụng cho tài khoản này.');return t;}
function lcMeta_(t){return {id:lcText_(t.TEST_ID),title:lcText_(t.ENGINE_TITLE)||'TOEIC Listening Test',series:lcText_(t.SERIES),test:'Test '+String(t.TEST_NO).padStart(2,'0'),label:lcText_(t.LABEL)||lcText_(t.TEST_NAME),brand:lcText_(t.BRAND)||'HENGLISH STUDY',schemaVersion:lcNum_(t.SCHEMA_VERSION,'SCHEMA_VERSION'),version:lcNum_(t.VERSION,'VERSION'),avatar:lcText_(t.AVATAR_URL),alignmentMethod:lcText_(t.ALIGNMENT_METHOD)};}
function lcURL_(v,required){const s=lcText_(v);if((s||required)&&!/^https:\/\//i.test(s))lcFail_('Tài nguyên Listening cần URL HTTPS hợp lệ.');return s||null;}
function lcDefinition_(ss,t,full){
 const id=t.TEST_ID, meta=lcMeta_(t);if(meta.schemaVersion!==3||!Number.isInteger(meta.version)||meta.version<1)lcFail_('Phiên bản Listening không hỗ trợ.');
 const gr=lcTable_(ss,'LC_GROUPS').rows.filter(r=>r.TEST_ID===id),qr=lcTable_(ss,'LC_QUESTIONS').rows.filter(r=>r.TEST_ID===id),dr=lcTable_(ss,'LC_DIRECTIONS').rows.filter(r=>r.DIRECTION_SET_ID===t.DIRECTION_SET_ID);
 lcUnique_(gr,'GROUP_ID','GROUP_ID');lcUnique_(qr,'QUESTION_ID','QUESTION_ID');lcUnique_(qr,'Q_NO','Q_NO');lcUnique_(dr,'PART','directions');
 if(gr.length!==54||qr.length!==100||dr.length!==4||Number(t.TOTAL_QUESTIONS)!==100)lcFail_('Đề TOEIC Listening cần đủ 100 câu, 54 nhóm và 4 directions.');
 const ranges=[[1,6],[7,31],[32,70],[71,100]],parts=[],playlist=[],questions={},key={},transcript={},evidence={},vocab={},paraphrase={},directions={};
 const byGroup=new Map(gr.map(g=>[g.GROUP_ID,g])), groupedQ=new Map(),cueRows=full?lcTable_(ss,'LC_TRANSCRIPTS').rows.filter(r=>r.TEST_ID===id):[],vocabRows=full?lcTable_(ss,'LC_VOCABULARY').rows.filter(r=>r.TEST_ID===id):[];
 qr.sort((a,b)=>Number(a.Q_NO)-Number(b.Q_NO)).forEach((q,i)=>{
   const n=lcNum_(q.Q_NO,'Q_NO'),part=lcNum_(q.PART,'PART'),g=byGroup.get(q.GROUP_ID);
   if(n!==i+1||!ranges[part-1]||n<ranges[part-1][0]||n>ranges[part-1][1]||!g||Number(g.PART)!==part)lcFail_('Sai liên kết câu hỏi '+n);
   const opts=[q.OPTION_A,q.OPTION_B,q.OPTION_C,...(part===2?[]:[q.OPTION_D])].map(lcText_), ans=lcText_(q.ANSWER).toUpperCase();
   if(!'ABCD'.slice(0,opts.length).includes(ans)||ans.length!==1||part>=3&&(!lcText_(q.QUESTION)||opts.some(x=>!x)))lcFail_('Sai nội dung/đáp án câu '+n);
   questions[n]={id:n,question:lcText_(q.QUESTION),options:opts};key[n]=ans;
   if(!groupedQ.has(g.GROUP_ID))groupedQ.set(g.GROUP_ID,[]);groupedQ.get(g.GROUP_ID).push(q);
   if(full){const refs=lcJson_(q.EVIDENCE_IDS||'[]','EVIDENCE_IDS');if(!Array.isArray(refs))lcFail_('EVIDENCE_IDS không hợp lệ.');evidence[n]={refs,explanation:lcText_(q.EXPLANATION)};if(q.PARAPHRASE)paraphrase[n]=lcText_(q.PARAPHRASE);}
 });
 for(const r of dr){const p=lcNum_(r.PART,'DIRECTION PART'),range=ranges[p-1];if(!range||Number(r.START_Q)!==range[0]||Number(r.END_Q)!==range[1])lcFail_('Sai phạm vi directions.');
 parts.push({id:p,first:range[0],last:range[1],name:lcText_(r.PART_NAME)});directions[p]={general:lcText_(r.GENERAL_TEXT),text:lcText_(r.DIRECTION_TEXT),example:lcText_(r.EXAMPLE_TEXT)};
 playlist.push({order:lcNum_(r.PLAYLIST_ORDER,'PLAYLIST_ORDER'),type:'directions',part:p,audio:lcURL_(r.AUDIO_URL,true),duration:lcNum_(r.DURATION_S,'DURATION_S'),image:lcURL_(r.IMAGE_URL,false)});}
 for(const g of gr){
 const part=lcNum_(g.PART,'PART'),first=lcNum_(g.START_Q,'START_Q'),last=lcNum_(g.END_Q,'END_Q'),qs=groupedQ.get(g.GROUP_ID)||[],ids=qs.map(q=>Number(q.Q_NO)),duration=lcNum_(g.DURATION_S,'DURATION_S');
 if(!ranges[part-1]||ids.length!==(part<=2?1:3)||ids[0]!==first||ids[ids.length-1]!==last||ids.some((n,i)=>n!==first+i))lcFail_('Sai nhóm câu từ '+first);
 const timing=qs.map(q=>({answerStart:lcNum_(q.ANSWER_START_S,'ANSWER_START_S'),lockAt:lcNum_(q.LOCK_AT_S,'LOCK_AT_S')}));
 if(timing.some((a,i)=>a.answerStart<0||a.lockAt<a.answerStart||a.lockAt>duration+.01||(i&&a.lockAt<timing[i-1].lockAt)))lcFail_('Sai timing nhóm '+first);
 const stage={order:lcNum_(g.PLAYLIST_ORDER,'PLAYLIST_ORDER'),type:'questions',part,first,last,ids,audio:lcURL_(g.AUDIO_URL,true),duration,timing,image:lcURL_(g.IMAGE_URL,false),cues:[]};
 if(full){
   transcript[first]=lcJson_(g.TRANSCRIPT_JSON,'TRANSCRIPT_JSON');
   const cs=cueRows.filter(c=>c.GROUP_ID===g.GROUP_ID).sort((a,b)=>Number(a.CUE_ORDER)-Number(b.CUE_ORDER));lcUnique_(cs,'CUE_ID','CUE_ID');
   let prev=-1;stage.cues=cs.map(c=>{const start=lcNum_(c.START_S,'START_S'),end=lcNum_(c.END_S,'END_S'),kind=lcText_(c.KIND);
     if(start<0||start<prev-.03||end<=start||end>duration+.01||!['sentence','option','prompt','question'].includes(kind)||!lcText_(c.TEXT))lcFail_('Sai transcript/timestamp nhóm '+first);
     prev=end;const v={id:lcText_(c.CUE_ID),kind,text:lcText_(c.TEXT),start,end};
     if(c.SPEAKER!=='')v.speaker=lcText_(c.SPEAKER);if(c.TURN_INDEX!=='')v.turn=lcNum_(c.TURN_INDEX,'TURN_INDEX');if(c.Q_NO!=='')v.q=lcNum_(c.Q_NO,'Q_NO');if(c.LETTER!=='')v.letter=lcText_(c.LETTER);return v;});
   if(!stage.cues.length||ids.some(n=>evidence[n].refs.some(ref=>!stage.cues.some(c=>c.id===ref))))lcFail_('Thiếu dẫn chứng transcript nhóm '+first);
   const words=vocabRows.filter(v=>v.GROUP_ID===g.GROUP_ID).sort((a,b)=>Number(a.ORDER)-Number(b.ORDER)).map(v=>lcText_(v.WORD)).filter(Boolean);if(words.length)vocab[first]=words;
 }
 playlist.push(stage);}
 parts.sort((a,b)=>a.id-b.id);playlist.sort((a,b)=>a.order-b.order);
 let p=0,seq=1;for(let i=0;i<playlist.length;i++){const s=playlist[i];if(s.order!==i+1||s.duration<=0)lcFail_('Sai thứ tự audio.');if(s.type==='directions'){if(s.part!==p+1)lcFail_('Sai thứ tự Part.');p=s.part;}else{if(s.part!==p||s.first!==seq)lcFail_('Sai trình tự câu hỏi.');seq=s.last+1;}delete s.order;}
 if(seq!==101||p!==4)lcFail_('Thiếu câu hoặc Part.');
 const data={questions,playlist,parts,avatar:meta.avatar,meta,directions,key,transcript,evidence,vocab,paraphrase};
 return {data,qr,gr};
}
function lcPublic_(def){const d=def.data;return {questions:d.questions,playlist:d.playlist.map(s=>({...s,cues:[]})),parts:d.parts,avatar:d.avatar,meta:d.meta,directions:d.directions,key:{},transcript:{},evidence:{},vocab:{},paraphrase:{}};}
function lcSelected_(def,parts,targets){return def.data.playlist.filter(s=>s.type==='questions'&&parts.includes(s.part)).flatMap(s=>s.ids).filter(n=>!targets||targets.includes(n));}
function lcPlan_(def,parts,targets){return def.data.playlist.map((s,i)=>parts.includes(s.part)&&(!targets||s.type==='questions'&&s.ids.some(n=>targets.includes(n)))?i:-1).filter(i=>i>=0);}
function lcParts_(p){const parts=Array.isArray(p)?[...new Set(p.filter(n=>Number.isInteger(n)&&n>=1&&n<=4))].sort():[];if(!parts.length||parts.length!==p.length)lcFail_('Chọn Part hợp lệ.');return parts;}
function lcProgress_(def,s,prior){
 const parts=prior.parts,targets=prior.targets||null,ids=lcSelected_(def,parts,targets),indices=lcPlan_(def,parts,targets);
 if(!s||!indices.includes(s.index)||typeof s.pos!=='number'||!Number.isFinite(s.pos)||s.pos<0||s.pos>def.data.playlist[s.index].duration+1.5||!s.answers||Array.isArray(s.answers)||typeof s.answers!=='object')lcFail_('Vị trí hoặc đáp án không hợp lệ.');
 const answers={};for(const [n,a] of Object.entries(s.answers)){if(!ids.includes(+n)||!def.data.questions[n]||typeof a!=='string'||a.length!==1||!'ABCD'.slice(0,def.data.questions[n].options.length).includes(a))lcFail_('Đáp án không hợp lệ.');answers[n]=a;}
 if(prior.mode==='actual'){
   if(s.index<prior.index||s.index===prior.index&&s.pos+1<prior.pos)lcFail_('Không thể quay lại audio trong Actual Test.');
   const old=def.data.playlist[prior.index];
   for(const i of indices){if(i>prior.index)break;const stage=def.data.playlist[i];if(stage.type!=='questions')continue;stage.ids.forEach((n,j)=>{if((i<prior.index||prior.pos>=stage.timing[j].lockAt-.03)&&((answers[n]||'')!==(prior.answers[n]||'')))lcFail_('Đáp án đã khóa. Tải lại bài làm.');});}
 }
 return {...prior,index:s.index,pos:Math.min(s.pos,def.data.playlist[s.index].duration),clipFinished:!!s.clipFinished,answers,autoAdvance:prior.mode==='actual'||!!prior.autoAdvance,status:'running'};
}
function lcAttempt_(table,auth,id,testId){const a=table.rows.find(r=>r.ATTEMPT_ID===id&&r.STUDENT_ID===auth.id&&r.TEST_ID===testId&&r.MODE!=='learning');if(!a)lcFail_('Không tìm thấy lần làm bài của bạn.');return a;}
function lcState_(a){const s=lcJson_(a.PROGRESS_JSON,'PROGRESS_JSON');return {...s,attemptId:a.ATTEMPT_ID,revision:Number(a.REVISION),status:a.STATE==='SUBMITTED'?'completed':'running',serverScore:a.STATE==='SUBMITTED'?lcJson_(a.PART_RESULTS_JSON,'PART_RESULTS_JSON'):null};}
function lcCheckVersion_(a,t){if(Number(a.TEST_VERSION)!==Number(t.VERSION))lcFail_('Đề đã cập nhật phiên bản. Liên hệ giáo viên để mở lại phiên bản cũ.');}
function lcScore_(def,s){const ids=lcSelected_(def,s.parts,s.targets),outcomes={},byPart={};let correct=0,blank=0;for(const n of ids){const outcome=!s.answers[n]?'blank':s.answers[n]===def.data.key[n]?'correct':'wrong';outcomes[n]=outcome;const p=def.data.parts.find(p=>n>=p.first&&n<=p.last).id,b=byPart[p]||(byPart[p]={correct:0,wrong:0,blank:0,total:0});b[outcome]++;b.total++;correct+=Number(outcome==='correct');blank+=Number(outcome==='blank');}
 return {rawCorrect:correct,total:ids.length,incorrect:ids.length-correct-blank,unanswered:blank,accuracy:Math.round(correct*100/ids.length),outcomes,byPart};}
function lcRpc_(ss,auth,action,p){
 if(action.startsWith('lc.learn.'))return lcLearnRpc_(ss,auth,action,p);
 if(action==='lc.catalog'){const classes=ecClassRows_(ss),tests=lcTable_(ss,'LC_TESTS').rows;lcUnique_(tests,'TEST_ID','TEST_ID');const attempts=lcTable_(ss,'LC_ATTEMPTS').rows.filter(a=>a.STUDENT_ID===auth.id);
 return {tests:tests.filter(t=>lcVisible_(ss,auth,t,classes)).map(t=>{const own=attempts.filter(a=>a.TEST_ID===t.TEST_ID&&Number(a.TEST_VERSION)===Number(t.VERSION)),done=own.filter(a=>a.STATE==='SUBMITTED');return {id:t.TEST_ID,name:t.TEST_NAME,series:t.SERIES,state:t.STATE,access:t.ACCESS,total:Number(t.TOTAL_QUESTIONS),duration:Number(t.DURATION_MIN),best:done.length?Math.max(...done.map(a=>Number(a.CORRECT)/Number(a.TOTAL)*100)):null,running:own.some(a=>a.STATE==='IN_PROGRESS'),attempts:done.length};}),role:auth.role};}
 const t=lcTest_(ss,auth,lcText_(p.testId)),at=lcTable_(ss,'LC_ATTEMPTS');
 if(action==='lc.open'){
  const def=lcDefinition_(ss,t,true),own=at.rows.filter(a=>a.STUDENT_ID===auth.id&&a.TEST_ID===t.TEST_ID&&Number(a.TEST_VERSION)===Number(t.VERSION)&&['IN_PROGRESS','SUBMITTED'].includes(a.STATE)).sort((a,b)=>String(b.UPDATED_AT).localeCompare(String(a.UPDATED_AT))||b.i-a.i);
  const marks=lcTable_(ss,'LC_BOOKMARKS').rows.filter(r=>r.STUDENT_ID===auth.id&&r.TEST_ID===t.TEST_ID&&r.STATE==='ACTIVE').map(r=>Number(r.Q_NO));
  return {data:lcPublic_(def),saved:own[0]?lcState_(own[0]):null,marks,actor:{id:auth.id,name:auth.name},preview:t.STATE==='DRAFT'};
 }
 if(action==='lc.start'){
  const def=lcDefinition_(ss,t,false);if(!/^[a-zA-Z0-9_-]{16,90}$/.test(p.attemptId||''))lcFail_('Mã lần làm bài không hợp lệ.');
  const prior=at.rows.find(a=>a.ATTEMPT_ID===p.attemptId);if(prior){if(prior.STUDENT_ID!==auth.id||prior.TEST_ID!==t.TEST_ID)lcFail_('Mã lần làm bài đã tồn tại.');lcCheckVersion_(prior,t);if(prior.STATE==='ABANDONED')lcFail_('Bài nháp đã được thay bằng lần làm mới.');return {state:lcState_(prior)};}
  if(Number(p.version)!==Number(t.VERSION))lcFail_('Đề đã đổi phiên bản. Mở lại thư viện.');
  const mode=p.mode==='actual'?'actual':p.mode==='practice'?'practice':null;if(!mode)lcFail_('Chế độ không hợp lệ.');
  const parts=lcParts_(p.parts);if(mode==='actual'&&parts.length!==4)lcFail_('Actual Test yêu cầu đủ 4 Part.');
  let targets=null,originId=null;
  if(p.originId){const old=lcAttempt_(at,auth,p.originId,t.TEST_ID);lcCheckVersion_(old,t);if(old.STATE!=='SUBMITTED'||mode!=='practice')lcFail_('Không thể luyện lại bài này.');const os=lcState_(old),scores=os.serverScore.outcomes;targets=Array.isArray(p.targets)?[...new Set(p.targets)].sort((a,b)=>a-b):null;if(!targets?.length||targets.some(n=>!Number.isInteger(n)||!['wrong','blank'].includes(scores[n])||!lcSelected_(def,parts,null).includes(n)))lcFail_('Danh sách câu luyện lại không hợp lệ.');originId=old.ATTEMPT_ID;}
  else if(p.targets)lcFail_('Luyện lại cần bài đã nộp.');
  const now=new Date().toISOString(),s={version:3,status:'running',mode,parts,targets,autoAdvance:mode==='actual'||!!p.autoAdvance,index:lcPlan_(def,parts,targets)[0],pos:0,clipFinished:false,answers:{},name:auth.name,startedAt:now,endedAt:null,originId};
  const row={ATTEMPT_ID:p.attemptId,STUDENT_ID:auth.id,TEST_ID:t.TEST_ID,TEST_VERSION:Number(t.VERSION),MODE:mode,PARTS:JSON.stringify(parts),STATE:'IN_PROGRESS',REVISION:0,STARTED_AT:now,UPDATED_AT:now,TOTAL:lcSelected_(def,parts,targets).length,PROGRESS_JSON:JSON.stringify(s)};
  at.append(row);for(const old of at.rows.filter(a=>a.STUDENT_ID===auth.id&&a.TEST_ID===t.TEST_ID&&Number(a.TEST_VERSION)===Number(t.VERSION)&&a.STATE==='IN_PROGRESS')){old.STATE='ABANDONED';old.UPDATED_AT=now;at.set(old.i,old);}return {state:lcState_(row)};
 }
 if(action==='lc.bookmark'){
  const q=lcTable_(ss,'LC_QUESTIONS').rows.find(r=>r.TEST_ID===t.TEST_ID&&Number(r.Q_NO)===Number(p.qNo));if(!q)lcFail_('Câu hỏi không tồn tại.');const bt=lcTable_(ss,'LC_BOOKMARKS'),old=bt.rows.find(r=>r.STUDENT_ID===auth.id&&r.TEST_ID===t.TEST_ID&&Number(r.Q_NO)===Number(p.qNo));
  const r={STUDENT_ID:auth.id,TEST_ID:t.TEST_ID,Q_NO:Number(p.qNo),GROUP_ID:q.GROUP_ID,CREATED_AT:old?.CREATED_AT||new Date().toISOString(),NOTE:old?.NOTE||'',STATE:p.saved===true?'ACTIVE':'REMOVED'};if(old)bt.set(old.i,r);else bt.append(r);return {saved:p.saved===true};
 }
 const a=lcAttempt_(at,auth,p.attemptId,t.TEST_ID);lcCheckVersion_(a,t);
 if(action==='lc.state')return {state:lcState_(a)};
 if(action==='lc.review'){
  if(a.STATE!=='SUBMITTED')lcFail_('Chỉ xem giải thích sau khi nộp bài.');
  const def=lcDefinition_(ss,t,true),s=lcState_(a),ids=new Set(lcSelected_(def,s.parts,s.targets)),groups=def.data.playlist.filter(x=>x.type==='questions'&&x.ids.some(n=>ids.has(n))),context=new Set(groups.flatMap(g=>g.ids));
  return {review:{key:Object.fromEntries(Object.entries(def.data.key).filter(([n])=>context.has(+n))),transcript:Object.fromEntries(groups.map(g=>[g.first,def.data.transcript[g.first]])),cues:Object.fromEntries(groups.map(g=>[g.first,g.cues])),evidence:Object.fromEntries(Object.entries(def.data.evidence).filter(([n])=>context.has(+n))),vocab:Object.fromEntries(groups.map(g=>[g.first,def.data.vocab[g.first]||[]])),paraphrase:Object.fromEntries(Object.entries(def.data.paraphrase).filter(([n])=>context.has(+n)))}};
 }
 if(!['lc.save','lc.submit'].includes(action))lcFail_('Yêu cầu Listening không hợp lệ.');
 if(a.STATE==='SUBMITTED'){if(action==='lc.submit')return {state:lcState_(a)};lcFail_('Bài Listening đã nộp.');}
 if(a.STATE!=='IN_PROGRESS')lcFail_('Bài nháp đã được thay bằng lần làm mới.');
 if(Number(p.revision)!==Number(a.REVISION))lcFail_('Bài làm đã thay đổi ở thiết bị khác. Mở lại để tải bản mới nhất.');
 const def=lcDefinition_(ss,t,false),prior=lcState_(a),s=lcProgress_(def,p.progress,prior),now=new Date().toISOString();delete s.attemptId;delete s.revision;delete s.serverScore;
 a.REVISION=Number(a.REVISION)+1;a.UPDATED_AT=now;a.PROGRESS_JSON=JSON.stringify(s);
 if(action==='lc.submit'){
  const score=lcScore_(def,s),ids=lcSelected_(def,s.parts,s.targets),rt=lcTable_(ss,'LC_RESPONSES'),old=new Map(rt.rows.filter(r=>r.ATTEMPT_ID===a.ATTEMPT_ID).map(r=>[Number(r.Q_NO),r]));
  // Idempotent final response rows; complete attempt last to recover safely after partial write.
  const missing=[];for(const n of ids){const r={ATTEMPT_ID:a.ATTEMPT_ID,Q_NO:n,STUDENT_ANSWER:s.answers[n]||'',IS_CORRECT:score.outcomes[n]==='correct'?'TRUE':'FALSE',ANSWERED_AT:s.answers[n]?now:''};if(old.has(n))rt.set(old.get(n).i,r);else missing.push(rt.heads.map(h=>r[h]??''));}
  if(missing.length)ecWriteMany_(rt.sh,rt.sh.getLastRow()+1,missing);
  s.status='completed';s.endedAt=now;a.STATE='SUBMITTED';a.SUBMITTED_AT=now;a.CORRECT=score.rawCorrect;a.TOTAL=score.total;a.INCORRECT=score.incorrect;a.UNANSWERED=score.unanswered;a.ELAPSED_S=Math.max(0,Math.round((Date.parse(now)-Date.parse(a.STARTED_AT))/1000));a.PART_RESULTS_JSON=JSON.stringify(score);a.RECEIPT_ID=ecId_();a.PROGRESS_JSON=JSON.stringify(s);
 }
 at.set(a.i,a);return {state:lcState_(a)};
}

/** Run manually in Apps Script editor after importing LC worksheets. Read-only. */
function validateListeningData_(){
 const ss=SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID),report={valid:true,sheets:{},tests:[],errors:[]};
 try{Object.keys(LC_SCHEMA).forEach(name=>{report.sheets[name]=lcTable_(ss,name).rows.length;});const tests=lcTable_(ss,'LC_TESTS').rows;lcUnique_(tests,'TEST_ID','TEST_ID');const classes=ecClassRows_(ss);
 for(const t of tests){try{const {data}=lcDefinition_(ss,t,true);report.tests.push({testId:t.TEST_ID,state:t.STATE,access:t.ACCESS,questions:Object.keys(data.questions).length,groups:data.playlist.filter(s=>s.type==='questions').length,directions:data.playlist.filter(s=>s.type==='directions').length,cues:data.playlist.reduce((n,s)=>n+(s.cues?.length||0),0),vocabulary:Object.values(data.vocab).reduce((n,v)=>n+v.length,0),assignedClasses:classes.filter(c=>c.testIds.includes(t.TEST_ID)).map(c=>c.id)});}catch(e){report.errors.push(t.TEST_ID+': '+e.message);}}
 }catch(e){report.errors.push(e.message);}report.valid=!report.errors.length;Logger.log(JSON.stringify(report,null,2));return report;
}

/* LC learning modes: reuse the nine LC sheets; learning rows never count as exam attempts. */
function lcLearnAccess_(ss,auth,t,at){
 const own=at.rows.filter(a=>a.STUDENT_ID===auth.id&&a.TEST_ID===t.TEST_ID&&Number(a.TEST_VERSION)===Number(t.VERSION));
 const groups=lcTable_(ss,'LC_GROUPS').rows.filter(g=>g.TEST_ID===t.TEST_ID).sort((a,b)=>Number(a.PLAYLIST_ORDER)-Number(b.PLAYLIST_ORDER));
 lcUnique_(groups,'GROUP_ID','Learning group');
 const allowed=new Set(),blocked=auth.role!=='teacher'&&own.some(a=>a.STATE==='IN_PROGRESS'&&a.MODE==='actual');
 if(!blocked){
  if(auth.role==='teacher')groups.forEach(g=>allowed.add(g.GROUP_ID));
  else for(const a of own.filter(a=>a.STATE==='SUBMITTED')){
   const s=lcJson_(a.PROGRESS_JSON,'PROGRESS_JSON');
   if(!Array.isArray(s.parts))continue;
   for(const g of groups)if(s.parts.includes(Number(g.PART))&&(!Array.isArray(s.targets)||s.targets.some(n=>n>=Number(g.START_Q)&&n<=Number(g.END_Q))))allowed.add(g.GROUP_ID);
  }
 }
 return {groups,allowed,blocked,own};
}
function lcLearnCues_(ss,t,g){
 const rows=lcTable_(ss,'LC_TRANSCRIPTS').rows.filter(r=>r.TEST_ID===t.TEST_ID&&r.GROUP_ID===g.GROUP_ID).sort((a,b)=>Number(a.CUE_ORDER)-Number(b.CUE_ORDER));
 lcUnique_(rows,'CUE_ID','Learning cue');
 const audio=/^https:\/\//i.test(lcText_(g.AUDIO_URL))?lcText_(g.AUDIO_URL):null,duration=Number(g.DURATION_S);
 let prev=-1;
 let cues=rows.filter(r=>lcText_(r.TEXT)).map(r=>{
  const start=Number(r.START_S),end=Number(r.END_S),timed=!!audio&&r.START_S!==''&&r.END_S!==''&&Number.isFinite(start)&&Number.isFinite(end)&&start>=0&&end>start&&end<=duration+.01&&start>=prev-.03;
  if(timed)prev=end;
  return {id:lcText_(r.CUE_ID),kind:lcText_(r.KIND),speaker:lcText_(r.SPEAKER),turn:r.TURN_INDEX===''?null:Number(r.TURN_INDEX),letter:lcText_(r.LETTER),q:Number(r.Q_NO)||null,text:lcText_(r.TEXT),start:timed?start:null,end:timed?end:null,source:timed?'original':'tts'};
 });
 if(!cues.length){
  // Older lessons can supply the transcript alone, never invent timing.
  const tr=ecJson_(lcText_(g.TRANSCRIPT_JSON),{}),add=(text,speaker,kind,letter)=>{if(typeof text==='string'&&text.trim())cues.push({id:'fallback-'+(cues.length+1),text:text.trim(),speaker:speaker||'',kind:kind||'sentence',letter:letter||'',q:null,start:null,end:null,source:'tts'});};
  if(tr.prompt)add(tr.prompt,'','prompt');if(Array.isArray(tr.options))tr.options.forEach((v,i)=>add(v,'','option','ABCD'[i]));
  const turns=tr.dialogue||tr.conversation||tr.turns;if(Array.isArray(turns))turns.forEach(v=>typeof v==='string'?add(v):add(v.text||v.line,v.speaker));
  if(tr.talk)add(tr.talk);
 }
 const vocab=lcTable_(ss,'LC_VOCABULARY').rows.filter(r=>r.TEST_ID===t.TEST_ID&&r.GROUP_ID===g.GROUP_ID).sort((a,b)=>Number(a.ORDER)-Number(b.ORDER)).map(v=>({word:lcText_(v.WORD),type:lcText_(v.TYPE),meaning:lcText_(v.MEANING),example:lcText_(v.EXAMPLE)})).filter(v=>v.word);
 return {audio,duration:Number.isFinite(duration)?duration:0,cues,vocab};
}
function lcLearnWords_(s){return String(s||'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/[^\p{L}\p{N}']+/gu,' ').trim().split(/\s+/).filter(Boolean);}
function lcLearnScore_(target,input){
 const a=lcLearnWords_(target),b=lcLearnWords_(input);let prev=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++){const row=[i];for(let j=1;j<=b.length;j++)row[j]=Math.min(row[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));prev=row;}
 return Math.max(0,Math.round(100*(1-prev[b.length]/Math.max(1,a.length))));
}
function lcLearnFull_(media,part){
 const cues=media.cues.filter(c=>Number(part)<3||c.kind!=='question');
 if(!cues.length)return null;
 const original=!!media.audio&&cues.every(c=>c.source==='original');
 return {id:'__group__',kind:'group',speaker:'',text:cues.map(c=>c.text).join(' '),cueIds:cues.map(c=>c.id),source:original?'original':'tts',start:original?cues[0].start:null,end:original?cues[cues.length-1].end:null};
}
function lcLearnMistakes_(own){
 const outcomes=new Map();
 const rows=own.filter(a=>a.STATE==='SUBMITTED').sort((a,b)=>String(b.SUBMITTED_AT||b.UPDATED_AT).localeCompare(String(a.SUBMITTED_AT||a.UPDATED_AT))||b.i-a.i);
 for(const a of rows){const score=ecJson_(a.PART_RESULTS_JSON,{});for(const [q,v] of Object.entries(score.outcomes||{}))if(!outcomes.has(Number(q)))outcomes.set(Number(q),v);}
 return new Set([...outcomes].filter(([q,v])=>v==='wrong'||v==='blank').map(([q])=>q));
}
function lcLearnRpc_(ss,auth,action,p){
 const t=lcTest_(ss,auth,lcText_(p.testId)),at=lcTable_(ss,'LC_ATTEMPTS'),access=lcLearnAccess_(ss,auth,t,at);
 if(action==='lc.learn.list'){
  const records=access.own.filter(a=>a.STATE==='LEARNING'&&a.MODE==='learning'),mistakes=lcLearnMistakes_(access.own),marks=lcTable_(ss,'LC_BOOKMARKS').rows.filter(r=>r.STUDENT_ID===auth.id&&r.TEST_ID===t.TEST_ID&&r.STATE==='ACTIVE');
  const groups=access.groups.map(g=>{
   const unlocked=access.allowed.has(g.GROUP_ID),r=records.find(a=>a.ASSIGNMENT_ID===g.GROUP_ID),v=r?ecJson_(r.PROGRESS_JSON,{}):{};
   const counts={listening:0,dictation:0,shadowing:0};if(unlocked)Object.values(v.cues||{}).forEach(c=>{if(c.l)counts.listening++;if(c.d)counts.dictation++;if(c.s)counts.shadowing++;});
   const saved=unlocked?Object.values(v.cues||{}).filter(c=>c.saved===true).length:0;
   const bookmarked=unlocked&&(marks.some(m=>m.GROUP_ID===g.GROUP_ID)||v.full?.saved===true);
   const wrong=unlocked?[...mistakes].filter(n=>n>=Number(g.START_Q)&&n<=Number(g.END_Q)).length:0;
   return {id:g.GROUP_ID,part:Number(g.PART),first:Number(g.START_Q),last:Number(g.END_Q),unlocked,counts,saved,bookmarked,wrong,full:unlocked?(v.full||{}):{}};
  });
  return {version:Number(t.VERSION),blocked:access.blocked,groups};
 }
 if(Number(p.version)!==Number(t.VERSION))lcFail_('Đề đã cập nhật phiên bản. Hãy mở lại thư viện luyện nghe.');
 const g=access.groups.find(g=>g.GROUP_ID===p.groupId);
 if(!g||!access.allowed.has(g.GROUP_ID))lcFail_(access.blocked?'Hãy nộp bài Actual Test trước khi mở transcript.':'Hãy nộp bài Listening có nhóm câu này trước khi luyện transcript.');
 const media=lcLearnCues_(ss,t,g),full=lcLearnFull_(media,g.PART),r=access.own.find(a=>a.STATE==='LEARNING'&&a.MODE==='learning'&&a.ASSIGNMENT_ID===g.GROUP_ID),progress=r?ecJson_(r.PROGRESS_JSON,{}):{};
 if(action==='lc.learn.open')return {actor:{id:auth.id,role:auth.role},group:{id:g.GROUP_ID,part:Number(g.PART),first:Number(g.START_Q),last:Number(g.END_Q),image:/^https:\/\//i.test(lcText_(g.IMAGE_URL))?lcText_(g.IMAGE_URL):null,...media,full},progress:progress.cues||{},fullProgress:progress.full||{}};
 if(!['lc.learn.save','lc.learn.mark'].includes(action))lcFail_('Yêu cầu luyện nghe không hợp lệ.');
 const isFull=p.scope==='group',marking=action==='lc.learn.mark',cue=isFull?full:media.cues.find(c=>c.id===p.cueId),mode=p.mode;
 if(!cue||(!marking&&!['listening','dictation','shadowing'].includes(mode))||(isFull&&!marking&&mode!=='dictation')||!/^[-a-zA-Z0-9_]{12,90}$/.test(p.eventId||''))lcFail_('Lượt luyện không hợp lệ.');
 const data=progress.cues||{},events=Array.isArray(progress.events)?progress.events:[],item={...(isFull?(progress.full||{}):(Object.prototype.hasOwnProperty.call(data,cue.id)?data[cue.id]:{}))};
 if(events.includes(p.eventId))return {progress:data,fullProgress:progress.full||{},duplicate:true};
 let score=null;
 if(marking){item.saved=p.saved===true;}
 else if(mode==='listening'){
  const ids=p.cueIds===undefined?[cue.id]:p.cueIds;
  if(!Array.isArray(ids)||!ids.length||ids.length>media.cues.length||new Set(ids).size!==ids.length||ids.some(id=>!media.cues.some(c=>c.id===id)))lcFail_('Danh sách câu nghe không hợp lệ.');
  for(const id of ids){const value={...(Object.prototype.hasOwnProperty.call(data,id)?data[id]:{})};value.l=(value.l||0)+1;Object.defineProperty(data,id,{value,enumerable:true,writable:true,configurable:true});}
 }
 if(!marking&&(mode==='dictation'||mode==='shadowing')){
  if(mode==='dictation'||p.input!==undefined){const input=ecText_(p.input,4000,false);score=lcLearnScore_(cue.text,input);}
  if(mode==='dictation'){item.d=(item.d||0)+1;item.db=Math.max(item.db||0,score);item.ds=score;if(['basic','intermediate','vocab','mistake','advanced','expert','blind'].includes(p.difficulty)){item.difficulty=p.difficulty;item.assisted=p.assisted===true;item.hints=Math.min(1000,Math.max(0,Number(p.hints)||0));item.dclean=!!item.dclean||(score===100&&!item.assisted&&!item.hints);}}
  else {item.s=(item.s||0)+1;if(score!==null){item.sb=Math.max(item.sb||0,score);item.ss=score;}}
 }
 if(!isFull&&(marking||mode!=='listening'))Object.defineProperty(data,cue.id,{value:item,enumerable:true,writable:true,configurable:true});
 const now=new Date().toISOString(),row=r||{ATTEMPT_ID:ecId_(),STUDENT_ID:auth.id,TEST_ID:t.TEST_ID,TEST_VERSION:Number(t.VERSION),ASSIGNMENT_ID:g.GROUP_ID,MODE:'learning',STATE:'LEARNING',STARTED_AT:now,REVISION:0};
 row.REVISION=Number(row.REVISION)+1;row.UPDATED_AT=now;row.PROGRESS_JSON=JSON.stringify({cues:data,full:isFull?item:(progress.full||{}),events:[...events.slice(-29),p.eventId]});
 if(r)at.set(r.i,row);else at.append(row);
 return {progress:data,fullProgress:isFull?item:(progress.full||{}),score};
}
