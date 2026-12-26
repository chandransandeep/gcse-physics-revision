const CACHE='ocr-physics-revision-v20-20261226';
const FILES=['./','index.html','topic.html','module-sheet.html','progress.html','exam.html','review.html','help.html','waves.html','study.css','lessons.css','activities.css','progress.css','module-sheet.css','exam.css','v2.css','data.js','cards.js','common.js','labs.js','activities.js','activity-enhancements.js','activity-render.js','sheet-data.js','waves-integrated.js','topic.js','module-sheet.js','planner.js','progress.js','exam-data.js','study-engine.js','exam.js','review.js','offline.js','manifest.webmanifest','icon-192.png','icon-512.png','practical-data.js','past-papers.html','past-papers.css','past-paper-data.js','past-paper-store.js','past-papers.js','past-paper-offline.js','profile.html','profile.css','profile-config.js','profile-sync.js','profile-page.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(path=>new Request(new URL(path,self.registration.scope),{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('ocr-physics-revision-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const url=new URL(e.request.url),scope=new URL(self.registration.scope);if(e.request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
const localPDF=url.pathname.slice(scope.pathname.length);
if(/^__offline_papers__\/[0-9]+-[a-zA-Z0-9._-]+\.pdf$/.test(localPDF)){e.respondWith((async()=>{const cache=await caches.open('gcse-ocr-local-pdfs-v1');const saved=await cache.match(new URL(localPDF,self.registration.scope));return saved||new Response('This PDF is not saved on this device. Return to Past papers and add it again.',{status:404,headers:{'Content-Type':'text/plain;charset=utf-8'}})})());return}
e.respondWith((async()=>{const cache=await caches.open(CACHE);const cached=await cache.match(e.request,{ignoreSearch:true});try{const response=await fetch(e.request);if(response.ok&&response.type==='basic'&&FILES.some(p=>new URL(p,self.registration.scope).pathname===url.pathname)){await cache.put(new URL(url.pathname,url.origin),response.clone())}return response}catch(err){if(cached)return cached;if(e.request.mode==='navigate')return new Response('<h1>Not available offline</h1><p>Open the revision site online once to cache its pages.</p>',{headers:{'Content-Type':'text/html;charset=utf-8'}});throw err}})())});

// All nine modules use the same page templates, lesson datasets and scripts. Cache
// a single shared revision bundle and verify every required entry before saying ready.
const MODULES=new Set(['P1','P2','P3','P4','P5','P6','P7','P8','P9']);
const FILE_URLS=()=>FILES.map(path=>new URL(path,self.registration.scope).href);
async function cacheStatus(cache){
 const urls=FILE_URLS(),checks=await Promise.all(urls.map(async url=>{const response=await cache.match(url,{ignoreSearch:true});return !!response&&response.ok}));
 const missing=urls.filter((_,i)=>!checks[i]);return {ready:missing.length===0,saved:urls.length-missing.length,total:urls.length,missing};
}
let repairFlight=null;
async function saveOffline(){
 if(repairFlight)return repairFlight;
 repairFlight=(async()=>{const cache=await caches.open(CACHE);const before=await cacheStatus(cache);if(before.missing.length)await cache.addAll(before.missing.map(url=>new Request(url,{cache:'reload'})));return cacheStatus(cache)})();
 try{return await repairFlight}finally{repairFlight=null}
}
self.addEventListener('message',e=>{
 const data=e.data||{},port=e.ports&&e.ports[0];
 if(!port||!['OFFLINE_STATUS','OFFLINE_DOWNLOAD'].includes(data.type))return;
 if(data.type==='OFFLINE_DOWNLOAD'&&!MODULES.has(data.module)){port.postMessage({ok:false,error:'Unknown module.'});return}
 e.waitUntil((async()=>{try{const status=data.type==='OFFLINE_DOWNLOAD'?await saveOffline():await cacheStatus(await caches.open(CACHE));port.postMessage({ok:true,ready:status.ready,saved:status.saved,total:status.total})}catch(err){port.postMessage({ok:false,error:'Could not finish offline download. Reconnect and try again.'})}})());
});
