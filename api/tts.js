'use strict';
const {createHash}=require('node:crypto');
const VOICES=new Set(['en-US-JennyNeural','en-US-GuyNeural','en-GB-SoniaNeural','en-GB-RyanNeural']);
const xml=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const timeout=(url,opts={})=>fetch(url,{...opts,signal:AbortSignal.timeout(5500)});
const VERSION='2023-11-03';
function blobURL(container,name){const u=new URL(container);u.pathname=u.pathname.replace(/\/$/,'')+'/'+name;return u.toString();}
async function readBlob(container,name){return timeout(blobURL(container,name),{headers:{'x-ms-version':VERSION}});}
async function putBlob(container,name,body,type,condition){return timeout(blobURL(container,name),{method:'PUT',headers:{'x-ms-version':VERSION,'x-ms-blob-type':'BlockBlob','Content-Type':type,...condition},body});}
// ETag compare-and-swap reservation: budget is shared between all function instances.
// A failed synthesis keeps its reservation, intentionally conservative.
async function reserve(container,cost,limit){
 const name='usage/'+new Date().toISOString().slice(0,7)+'.json';
 for(let i=0;i<7;i++){
  const old=await readBlob(container,name); let used=0,condition;
  if(old.status===404)condition={'If-None-Match':'*'};
  else if(old.ok){const etag=old.headers.get('etag');if(!etag)throw Error('missing etag');const data=await old.json();used=data.used;if(!Number.isSafeInteger(used)||used<0)throw Error('bad quota record');condition={'If-Match':etag};}
  else throw Error('quota storage unavailable');
  if(used+cost>limit)return false;
  const written=await putBlob(container,name,JSON.stringify({used:used+cost}),'application/json',condition);
  if(written.ok)return true;
  if(![409,412].includes(written.status))throw Error('quota write failed');
  await new Promise(r=>setTimeout(r,35+Math.random()*80));
 }
 throw Error('quota contention');
}
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({error:'Method not allowed'});}
 // Same-origin browser requests only; this is NOT authentication for non-browser clients.
 const origin=req.headers.origin;
 if(origin){try{if(new URL(origin).host!==req.headers.host)return res.status(403).json({error:'Forbidden'});}catch{return res.status(403).json({error:'Forbidden'});}}
 let body=req.body;
 if(typeof body==='string'){if(body.length>12000)return res.status(413).end();try{body=JSON.parse(body);}catch{return res.status(400).json({error:'Invalid JSON'});}}
 const {text,voice,pitch=100}=body||{};
 if(typeof text!=='string'||!text.trim()||text.length>1500||/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(text)||!VOICES.has(voice)||!Number.isInteger(pitch)||pitch<70||pitch>130||pitch%5!==0)return res.status(400).json({error:'Invalid speech request'});
 const region=process.env.AZURE_SPEECH_REGION||'',key=process.env.AZURE_SPEECH_KEY,container=process.env.AZURE_TTS_CACHE_CONTAINER_URL;
 if(!key||!container||!(/^[a-z0-9-]{2,40}$/).test(region))return res.status(503).json({error:'Azure TTS is not configured'});
 try{
  const u=new URL(container);
  if(u.protocol!=='https:'||!u.hostname.endsWith('.blob.core.windows.net')||!u.searchParams.has('sig')||!/^\/[^/]+\/?$/.test(u.pathname))return res.status(503).json({error:'Invalid cache configuration'});
  const clean=text.trim(),name='audio/'+createHash('sha256').update(JSON.stringify(['v1',voice,pitch,clean])).digest('hex')+'.mp3';
  const send=(bytes,cache)=>{res.setHeader('Content-Type','audio/mpeg');res.setHeader('X-TTS-Cache',cache);res.setHeader('Cache-Control','private, max-age=31536000, immutable');return res.status(200).send(bytes);};
  const cached=await readBlob(container,name);
  if(cached.ok)return send(Buffer.from(await cached.arrayBuffer()),'HIT');
  if(cached.status!==404)throw Error('cache unavailable');
  const limit=Math.max(0,Math.min(450000,Number(process.env.AZURE_TTS_MONTHLY_CHAR_LIMIT||400000)||0));
  // Count conservatively, including a fixed margin per generation; cached replays cost zero.
  if(!await reserve(container,clean.length+20,limit))return res.status(429).json({error:'Monthly synthesis budget reached'});
  const lang=voice.slice(0,5),diff=pitch-100;
  const ssml='<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="'+lang+'"><voice name="'+voice+'"><prosody pitch="'+(diff>=0?'+':'')+diff+'%">'+xml(clean)+'</prosody></voice></speak>';
  const speech=await timeout('https://'+region+'.tts.speech.microsoft.com/cognitiveservices/v1',{method:'POST',headers:{'Ocp-Apim-Subscription-Key':key,'Content-Type':'application/ssml+xml','X-Microsoft-OutputFormat':'audio-24khz-48kbitrate-mono-mp3','User-Agent':'HenglishStudy'},body:ssml});
  if(!speech.ok)throw Error('speech unavailable');
  const bytes=Buffer.from(await speech.arrayBuffer());if(!bytes.length||bytes.length>4000000)throw Error('bad speech audio');
  const saved=await putBlob(container,name,bytes,'audio/mpeg',{'If-None-Match':'*'});
  if(!saved.ok&&![409,412].includes(saved.status))throw Error('cache write failed');
  return send(bytes,'MISS');
 }catch{return res.status(502).json({error:'Cloud voice temporarily unavailable'});}
};
