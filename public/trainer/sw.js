const prefix='voice-class-trainer-';
const cacheName=prefix+'v5';
const base=self.registration.scope;
const urls=['./','./index.html','./studio.css','./studio.js','./music.js','./pitch.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'].map(file=>new URL(file,base).href);
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(urls)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(prefix)&&key!==cacheName).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||!event.request.url.startsWith(base))return;
  if(event.request.mode==='navigate'){
    event.respondWith(fetch(event.request).catch(()=>caches.open(cacheName).then(cache=>cache.match(base))));
  } else if(urls.includes(event.request.url)){
    event.respondWith(caches.open(cacheName).then(async cache=>(await cache.match(event.request))||fetch(event.request)));
  }
});
