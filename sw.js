/* Cache only build-time public resources, never user files. */
importScripts('./precache.js');
const prefix='pdf-unlock-static-'+encodeURIComponent(self.registration.scope)+'-';
const cacheName=prefix+self.BUILD_ID;
const allowed=new Set(self.ASSETS.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
const cache=await caches.open(cacheName);
await cache.addAll([...allowed].map(url=>new Request(url,{cache:'reload'})));
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name);
await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
const req=event.request;
if(req.method!=='GET')return;
const url=new URL(req.url);
if(url.origin!==self.location.origin)return;
const root=new URL('./',self.registration.scope).href;
const key=req.mode==='navigate'&&url.href===root?new URL('index.html',root).href:url.href;
if(!allowed.has(key))return;
event.respondWith((async()=>{const cache=await caches.open(cacheName);return await cache.match(key)||fetch(key)})());
});
self.addEventListener('message',event=>{
if(event.data==='offline-status')event.waitUntil((async()=>{
const cache=await caches.open(cacheName);
const results=await Promise.all([...allowed].map(url=>cache.match(url)));
event.ports[0]?.postMessage({ready:results.every(Boolean)});
})());
});
