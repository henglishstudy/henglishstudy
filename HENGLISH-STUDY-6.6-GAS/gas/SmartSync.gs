/**
 * HENGLISH STUDY 6.2 optional encrypted cloud snapshot adapter.
 * Add as a NEW Apps Script file. Do not replace Code.gs / doGet / class endpoints.
 * The client supplies only a ciphertext envelope. The server never receives
 * the sync passphrase or plaintext. Requires authenticated active == effective user.
 */
const HEN_SYNC_FILE_PROPERTY_ = 'HENGLISH_SYNC_DRIVE_FILE_62';
const HEN_SYNC_MAX_CIPHER_ = 2700000;

function henglishSyncStatus() {
  return henSyncGuard_(function () {
    const r = henSyncReadRecord_();
    return {ok:true, revision:r ? r.revision : 0, updatedAt:r ? r.updatedAt : null};
  });
}
function henglishSyncRead() {
  return henSyncGuard_(function () {
    const r = henSyncReadRecord_();
    return r ? {ok:true, revision:r.revision, updatedAt:r.updatedAt, envelope:r.envelope}
             : {ok:true, revision:0, updatedAt:null, envelope:null};
  });
}
function henglishSyncWrite(request) {
  return henSyncGuard_(function () {
    if (!request || !Number.isSafeInteger(request.expectedRevision) || request.expectedRevision < 0 ||
        !henSyncValidEnvelope_(request.envelope)) return {ok:false, error:'INVALID_REQUEST'};
    const old = henSyncReadRecord_();
    const revision = old ? old.revision : 0;
    if (request.expectedRevision !== revision) return {ok:false, conflict:true, revision:revision};
    const e = request.envelope;
    const record = {format:1,revision:revision+1,updatedAt:new Date().toISOString(),
      envelope:{v:1,salt:e.salt,iv:e.iv,cipher:e.cipher}};
    const props = PropertiesService.getUserProperties();
    const id = props.getProperty(HEN_SYNC_FILE_PROPERTY_);
    const serialized = JSON.stringify(record);
    if (id) {
      // Read already validated ownership and format. Do not recreate silently.
      henSyncOwnedFile_(id).setContent(serialized);
    } else {
      const file = DriveApp.createFile('HENGLISH-Study-encrypted-sync.json', serialized, MimeType.PLAIN_TEXT);
      props.setProperty(HEN_SYNC_FILE_PROPERTY_, file.getId());
    }
    return {ok:true, revision:record.revision, updatedAt:record.updatedAt};
  });
}
function henSyncGuard_(fn) {
  // No fallback to anonymous IDs, provided email, or script-owner credentials.
  const active=String(Session.getActiveUser().getEmail()||'').trim().toLowerCase();
  const effective=String(Session.getEffectiveUser().getEmail()||'').trim().toLowerCase();
  if (!active || active!==effective) return {ok:false,error:'AUTH_REQUIRED'};
  const lock=LockService.getUserLock();
  if (!lock.tryLock(10000)) return {ok:false,error:'BUSY'};
  try { return fn(); }
  catch (_) { return {ok:false,error:'SYNC_UNAVAILABLE'}; }
  finally { lock.releaseLock(); }
}
function henSyncOwnedFile_(id) {
  const f=DriveApp.getFileById(id), owner=f.getOwner();
  const email=String(Session.getActiveUser().getEmail()||'').trim().toLowerCase();
  if (!owner || String(owner.getEmail()||'').trim().toLowerCase()!==email || f.isTrashed()) throw Error('Not owned');
  if (f.getSize()>HEN_SYNC_MAX_CIPHER_+4096) throw Error('Oversize');
  return f;
}
function henSyncReadRecord_() {
  const id=PropertiesService.getUserProperties().getProperty(HEN_SYNC_FILE_PROPERTY_);
  if (!id) return null;
  const r=JSON.parse(henSyncOwnedFile_(id).getBlob().getDataAsString('UTF-8'));
  if (!r || r.format!==1 || !Number.isSafeInteger(r.revision) || r.revision<1 ||
      !Number.isFinite(Date.parse(r.updatedAt)) || !henSyncValidEnvelope_(r.envelope)) throw Error('Invalid sync record');
  return r;
}
function henSyncValidEnvelope_(e) {
  const base64=/^[A-Za-z0-9+/]+={0,2}$/;
  return !!e && e.v===1 && typeof e.salt==='string' && e.salt.length===24 && base64.test(e.salt) &&
    typeof e.iv==='string' && e.iv.length===16 && base64.test(e.iv) &&
    typeof e.cipher==='string' && e.cipher.length>=24 && e.cipher.length<=HEN_SYNC_MAX_CIPHER_ && base64.test(e.cipher);
}
