const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const source=fs.readFileSync(path.join(__dirname,'../static/sw.js'),'utf8'),handlers={}, cached=new Map(),deleted=[];
const cache={addAll:async list=>{for(const u of list)cached.set(u,{source:'cached',url:u});},match:async u=>cached.get(u),put:async(u,r)=>cached.set(u,r)};
let offline=false,fetched=0;
const context=vm.createContext({URL,Set,Promise,Response:{error:()=>({error:true})},self:{registration:{scope:'https://example.test/henglish/'},clients:{claim:async()=>{}},addEventListener:(type,fn)=>handlers[type]=fn},caches:{open:async()=>cache,keys:async()=>['henglish-shell-%2Fhenglish%2F-6.1','henglish-shell-%2Fother%2F-6.1','other-app'],delete:async k=>{deleted.push(k);return true;}},fetch:async req=>{fetched++;if(offline)throw Error('offline');return {source:'network',ok:true,type:'basic',redirected:false,url:req.url,headers:{get:k=>k==='content-type'?'text/html':''},clone(){return this}}}});
vm.runInContext(source,context);
const wait=async type=>{let p;handlers[type]({waitUntil:x=>p=x});await p;};
const request=async(url,method='GET',mode='navigate')=>{let p;handlers.fetch({request:{url,method,mode},respondWith:x=>p=x});return p?await p:undefined;};
(async()=>{
 await wait('install');assert.equal(cached.size,4);assert(![...cached.keys()].some(x=>x.includes('data.json')));
 await wait('activate');assert.deepEqual(deleted,['henglish-shell-%2Fhenglish%2F-6.1']);
 const url='https://example.test/henglish/index.html';assert.equal((await request(url)).source,'network');
 offline=true;assert.equal((await request(url)).source,'network'); // last successful response cached
 assert.equal(await request('https://example.test/henglish/data.json'),undefined);
 assert.equal(await request('https://example.test/api/classroom','POST'),undefined);
 assert.equal(await request('https://example.test/henglish/index.html?class=private'),undefined);
 assert.equal(await request('https://elsewhere.test/henglish/index.html'),undefined);
 console.log('PASS: offline shell, scope isolation, cache exclusion for data/API/private query/external');
})().catch(e=>{console.error(e);process.exitCode=1});
