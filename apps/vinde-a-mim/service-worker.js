const CACHE_NAME="vinde-a-mim-v5";
const APP_SHELL=["./","./index.html","./style.css","./script.js","./manifest.json","./assets/vinde-a-mim-icon.png","./dados/vinde-volume-1.json","./dados/vinde-volume-2.json","./dados/samanta.json","./dados/caminhos-jose.json","./dados/uma-alianca-uma-graca-uma-historia.json"];
self.addEventListener("install",event=>{event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(APP_SHELL)));self.skipWaiting()});
self.addEventListener("activate",event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("vinde-a-mim-")&&k!==CACHE_NAME).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET")return;
  const url=new URL(event.request.url);
  if(url.origin!==self.location.origin)return;
  event.respondWith(caches.match(event.request).then(cached=>{
    const network=fetch(event.request).then(response=>{
      if(response&&response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put(event.request,copy))}
      return response;
    }).catch(()=>cached);
    return cached||network;
  }));
});
