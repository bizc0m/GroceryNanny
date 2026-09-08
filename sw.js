const CACHE = 'grocerynanny-v1-20260908-brand2';
const ASSETS = ['./','./index.html','./css/app.css?v=2','./js/app.js','./js/api.js','./js/config.js','./js/demo.js','./js/i18n.js','./js/report.js','./assets/logo.png','./assets/icon-192.png','./assets/icon-512.png','./manifest.webmanifest'];
const allowed = new Set(ASSETS.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('grocerynanny-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
  // Cache only the public application shell. Never cache uploads, API requests or reports.
  if(event.request.method!=='GET'||!allowed.has(event.request.url))return;
  event.respondWith(fetch(event.request).then(response=>{
    if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(event.request,copy)));}
    return response;
  }).catch(()=>caches.match(event.request).then(cached=>cached||Response.error())));
});
