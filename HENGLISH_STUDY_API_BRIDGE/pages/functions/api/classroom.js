/**
 * HENGLISH STUDY Classroom API bridge — Cloudflare Workers / Pages Fetch runtime.
 * Env: GAS_EXEC_URL, HENGLISH_PROXY_SECRET, ALLOWED_ORIGINS (comma separated).
 * Never put the secret in index.html, public JS, URL, or Git.
 */
const MAX_REQUEST=350000, MAX_RESPONSE=30*1024*1024, WAIT_MS=48000;
const METHODS=new Set(['getLearningData','enrollClass','ecRpc']);
function config(env){
 const url=new URL(String(env.GAS_EXEC_URL||''));
 if(url.protocol!=='https:'||url.hostname!=='script.google.com'||url.port||url.username||url.password||url.search||url.hash||!/^\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url.pathname))throw Error('CONFIG_URL');
 const secret=String(env.HENGLISH_PROXY_SECRET||'');
 if(secret.length<32||secret.length>512)throw Error('CONFIG_SECRET');
 const origins=new Set();
 for(const value of String(env.ALLOWED_ORIGINS||'').split(',').map(x=>x.trim()).filter(Boolean)){
  const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw Error('CONFIG_ORIGIN');origins.add(u.origin);
 }
 return {url:url.href,secret,origins};
}
function headers(origin,allowed){
 const h=new Headers({'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store, private, max-age=0','Pragma':'no-cache','X-Content-Type-Options':'nosniff','Vary':'Origin','X-Robots-Tag':'noindex'});
 if(origin&&allowed){h.set('Access-Control-Allow-Origin',origin);h.set('Access-Control-Allow-Methods','GET, POST, OPTIONS');h.set('Access-Control-Allow-Headers','Content-Type');h.set('Access-Control-Max-Age','600');}
 return h;
}
function output(h,status,value){return new Response(JSON.stringify(value),{status,headers:h});}
function err(h,status,code){return output(h,status,{ok:false,transportCode:code});}
async function boundedText(body,max,length){
 if(length&&Number(length)>max)throw Error('TOO_LARGE');
 if(!body)return '';
 const reader=body.getReader(),decoder=new TextDecoder();let n=0,s='';
 try{while(true){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>max){await reader.cancel();throw Error('TOO_LARGE');}s+=decoder.decode(value,{stream:true});}return s+decoder.decode();}
 finally{reader.releaseLock();}
}
function validArgs(name,args){
 if(!METHODS.has(name)||!Array.isArray(args))return false;
 if(name==='getLearningData')return args.length===1&&Array.isArray(args[0])&&args[0].length<=20&&args[0].every(x=>typeof x==='string'&&x.length<=2000);
 if(name==='enrollClass')return args.length===3&&typeof args[0]==='string'&&args[0].length<=256&&Array.isArray(args[1])&&args[1].length<=20&&args[1].every(x=>typeof x==='string'&&x.length<=2000)&&typeof args[2]==='boolean';
 return args.length===3&&typeof args[0]==='string'&&args[0].length>0&&args[0].length<=40&&typeof args[1]==='string'&&args[1].length<=2000&&args[2]&&typeof args[2]==='object'&&!Array.isArray(args[2]);
}
async function upstream(c,name,args,fetcher,signal){
 // GAS ContentService normally replies with a 302 to script.googleusercontent.com.
 // Follow only that known content endpoint, by GET with no credentials or request body.
 let r=await fetcher(c.url,{method:'POST',redirect:'manual',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({name,args,secret:c.secret}),signal});
 for(let i=0;i<3&&[301,302,303].includes(r.status);i++){
  const location=r.headers.get('location');if(!location)throw Error('UPSTREAM_REDIRECT');
  const u=new URL(location,c.url);
  if(u.protocol!=='https:'||u.hostname!=='script.googleusercontent.com'||u.port||u.username||u.password)throw Error('GAS_ACCESS');
  await r.body?.cancel();
  r=await fetcher(u.href,{method:'GET',redirect:'manual',headers:{Accept:'application/json'},signal});
 }
 if(!r.ok)throw Error(r.status===401||r.status===403?'GAS_ACCESS':'UPSTREAM_HTTP');
 const type=r.headers.get('content-type')||'';
 if(!/application\/(?:json|[^;]+\+json)/i.test(type))throw Error('UPSTREAM_NON_JSON');
 const text=await boundedText(r.body,MAX_RESPONSE,r.headers.get('content-length'));
 let result;try{result=JSON.parse(text)}catch(_){throw Error('UPSTREAM_NON_JSON')}
 if(!result||typeof result!=='object'||Array.isArray(result))throw Error('UPSTREAM_NON_JSON');
 if(result.error==='Unauthorized')throw Error('GAS_SECRET');
 if(result.error)throw Error('GAS_REQUEST');
 return result;
}
export async function handleClassroom(request,env,fetcher=fetch){
 const u=new URL(request.url), origin=request.headers.get('Origin');let c;
 // Add CORS on configuration errors for the explicitly configured caller too.
 const provisional=new Set(String(env.ALLOWED_ORIGINS||'').split(',').map(x=>x.trim().replace(/\/$/,'')).filter(Boolean));
 const allowed0=!origin||origin===u.origin||provisional.has(origin),h0=headers(origin,allowed0);
 if(u.pathname!=='/api/classroom'&&u.pathname!=='/api/classroom/')return err(h0,404,'NO_ROUTE');
 if(!allowed0)return err(h0,403,'ORIGIN_DENIED');
 try{c=config(env)}catch(_){return err(h0,503,'BRIDGE_CONFIG')}
 const allowed=!origin||origin===u.origin||c.origins.has(origin),h=headers(origin,allowed);
 if(!allowed)return err(h,403,'ORIGIN_DENIED');
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers:h});
 if(request.method!=='GET'&&request.method!=='POST'){h.set('Allow','GET, POST, OPTIONS');return err(h,405,'METHOD');}
 let name='proxyHealth',args=[];
 if(request.method==='POST'){
  if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type')||''))return err(h,415,'CONTENT_TYPE');
  let body;
  try{body=JSON.parse(await boundedText(request.body,MAX_REQUEST,request.headers.get('content-length')));}catch(e){return err(h,e.message==='TOO_LARGE'?413:400,e.message==='TOO_LARGE'?'TOO_LARGE':'BAD_JSON');}
  if(!body||typeof body!=='object'||Array.isArray(body)||!validArgs(body.name,body.args))return err(h,400,'BAD_REQUEST');
  // Only name/args accepted; browser cannot choose an upstream, secret or arbitrary server function.
  name=body.name;args=body.args;
 }
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),WAIT_MS);
 try{
  const result=await upstream(c,name,args,fetcher,controller.signal);
  if(name==='proxyHealth'&&(result.ok!==true||result.service!=='henglish-classroom'))return err(h,502,'GAS_VERSION');
  return output(h,200,result);
 }catch(e){
  if(controller.signal.aborted)return err(h,504,'UPSTREAM_TIMEOUT');
  const code=['GAS_SECRET','GAS_ACCESS','UPSTREAM_NON_JSON','UPSTREAM_HTTP','UPSTREAM_REDIRECT','GAS_REQUEST','TOO_LARGE'].includes(e.message)?e.message:'UPSTREAM_UNAVAILABLE';
  return err(h,502,code);
 }finally{clearTimeout(timer);}
}
export function onRequest(context){return handleClassroom(context.request,context.env);}
