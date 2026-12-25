const VERSION=12,CACHE='dompilot-v'+VERSION
const files=['./','index.html','setup.html','app.js','commands.js','content.js','model.js','skrot.html','skrot.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','icon-maskable-512.png']
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(files.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>/^dompilot-v\d+$/.test(k)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 const r=e.request
 if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return
 e.respondWith(caches.open(CACHE).then(c=>c.match(r,{ignoreSearch:true})).then(saved=>saved||fetch(r)))
})
