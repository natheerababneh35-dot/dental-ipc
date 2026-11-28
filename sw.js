// غيّر الرقم عند رفع تحديث
const CACHE='ipc-v1';
const LOCAL=['./','index.html','manifest.json','icon-192.png','icon-512.png','apple-touch-icon.png'];
const PDF='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
const FONT='https://fonts.googleapis.com/css2?family=Alexandria:wght@600;800&family=IBM+Plex+Sans+Arabic:wght@400;500;700&display=swap';
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  await c.addAll(LOCAL);
  await Promise.allSettled([c.add(PDF),(async()=>{
    const r=await fetch(FONT);if(!r.ok)return;
    await c.put(FONT,r.clone());
    const urls=[...(await r.text()).matchAll(/url\((https:[^)]+)\)/g)].map(m=>m[1]);
    await Promise.allSettled(urls.map(u=>c.add(u)));
  })()]);
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('ipc-')&&k!==CACHE)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const same=new URL(e.request.url).origin===location.origin;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    const hit=()=>c.match(e.request,{ignoreSearch:same,ignoreVary:true});
    if(!same){const m=await hit();if(m)return m}
    try{const r=await fetch(e.request);if(r.ok)await c.put(e.request,r.clone());return r}
    catch(x){const m=await hit();if(m)return m;throw x}
  })());
});
