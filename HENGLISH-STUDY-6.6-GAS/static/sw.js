/* HENGLISH STUDY 6.6: cache ONLY the static shell and bundled icon/manifest. */
'use strict';
const scope = new URL(self.registration.scope);
const PREFIX = 'henglish-shell-'+encodeURIComponent(scope.pathname)+'-';
const CACHE = PREFIX+'6.6.0';
const shell = new URL('index.html', scope).href;
const assets = ['index.html','manifest.webmanifest','icon-192.png','icon-512.png'].map(x=>new URL(x,scope).href);
const allowed = new Set(assets);
self.addEventListener('install', e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(assets))));
self.addEventListener('activate', e=>e.waitUntil((async()=>{
  const names=await caches.keys();
  // Only clear this app version's caches inside the same hosting origin.
  await Promise.all(names.filter(x=>x.startsWith(PREFIX)&&x!==CACHE).map(x=>caches.delete(x)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const req=e.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==scope.origin||url.search||url.hash)return;
  const nav=req.mode==='navigate'&&(url.href===scope.href||url.href===shell);
  // Never cache /api, data.json, authentication, class resources, or external media.
  if(!nav&&!allowed.has(url.href))return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    if(nav){
      try{
        const res=await fetch(req,{cache:'no-cache'});
        if(res.ok&&res.type==='basic'&&res.headers.get('content-type')?.includes('text/html')&&!res.redirected&&[scope.href,shell].includes(res.url)&&!/(private|no-store)/i.test(res.headers.get('cache-control')||'')){
          await c.put(shell,res.clone());
        }
        return res;
      }catch(_){return await c.match(shell)||Response.error();}
    }
    return await c.match(req.url)||await fetch(req);
  })());
});
