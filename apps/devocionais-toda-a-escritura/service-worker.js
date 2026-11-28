const CACHE="toda-escritura-v2";
const CORE=["./","./index.html","./style.css","./script.js","./manifest.webmanifest","./dados/devocionais_toda_a_escritura.json","./icons/icon-192.png","./icons/icon-512.png","./icons/apple-touch-icon.png","./icons/capa-app.jpg"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE))));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("toda-escritura-")&&k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;e.respondWith(caches.match(e.request).then(cached=>cached||fetch(e.request).then(response=>{const copy=response.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return response}).catch(()=>cached)))});
