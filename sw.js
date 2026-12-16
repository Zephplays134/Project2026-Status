/* P26 Status offline shell. Network-first for pages; cache-first for local static assets. */
const CACHE="p26-status-shell-v1";
const SHELL=["./","./index.html","./style.css","./safety.css","./safety-upgrade.css","./project2027.css","./safety-upgrade.js","./enhanced-center.js","./manifest.webmanifest","./assets/favicon.svg","./assets/favicon-32.png","./assets/apple-touch-icon.png"];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{
 const req=event.request;
 if(req.method!=="GET") return;
 const url=new URL(req.url);
 if(url.origin!==self.location.origin) return;
 if(url.pathname.endsWith(".json")||url.pathname.includes("/api/")) return;
 if(req.mode==="navigate"){
   event.respondWith(fetch(req).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put("./index.html",copy));}return response;}).catch(()=>caches.match("./index.html")));
   return;
 }
 event.respondWith(caches.match(req).then(cached=>cached||fetch(req).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(req,copy));}return response;})));
});
