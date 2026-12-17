const cacheName='dapa-start-v9';
const assets=['./arrival-1.webp','./arrival-2.webp','./arrival-3.webp','./checklist/','./talk/','./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(assets)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys()) if(key.startsWith('dapa-start-') && key!==cacheName) await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||!assets.some(path=>new URL(path,self.registration.scope).href===event.request.url))return;
 event.respondWith((async()=>{
 const cache=await caches.open(cacheName);
 try{
 const response=await fetch(event.request,{cache:"no-cache"});
 if(response.ok)await cache.put(event.request,response.clone());
 return response;
 }catch(error){return await cache.match(event.request)||Response.error()}
 })());
});
