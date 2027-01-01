// Change the cache revision whenever a precached asset changes.
const CACHE="little-reading-adventures-v0.1.1", PREFIX="little-reading-adventures-";
const ASSETS=["./","./index.html","./src/styles.css","./src/app.js","./src/updates.js","./src/release.js","./src/curriculum.js","./src/engine.js","./src/storage.js","./src/audio.js","./manifest.webmanifest","./icons/icon-192.png","./icons/icon-512.png","./icons/apple-touch-icon.png"];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS.map(path=>new Request(new URL(path,self.registration.scope),{cache:"reload"}))))));
// Activate a fully installed worker only after an explicit parent action.
self.addEventListener("message",event=>{
  if(event.data?.type==="ACTIVATE_UPDATE"&&event.source?.url?.startsWith(self.registration.scope))
    event.waitUntil(self.skipWaiting());
});
self.addEventListener("activate",event=>event.waitUntil(Promise.all([
  caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(PREFIX)&&key!==CACHE).map(key=>caches.delete(key)))),
  self.clients.claim()
])));
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET"||new URL(event.request.url).origin!==self.location.origin)return;
  event.respondWith(caches.open(CACHE).then(cache=>cache.match(event.request.mode==="navigate"?"./index.html":event.request)).then(hit=>hit||fetch(event.request)));
});
