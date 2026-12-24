const cacheName='dompilot-v1'
const assets=['./','index.html','app.js','commands.js','DomPilot.js','manifest.webmanifest','180.png','192.png','512.png']
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(assets))))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('dompilot-')&&k!==cacheName).map(k=>caches.delete(k))))))
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(cacheName).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))
})
