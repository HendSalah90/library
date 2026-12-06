/* يخزّن ملفات التطبيق ليعمل بدون إنترنت ويفتح فورًا من المخزّن ثم يحدّث في الخلفية */
const V='library-v31';
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(FILES.map(f=>fetch(f,{cache:'reload'}).then(r=>{if(r.ok)return c.put(new Request(new URL(f,self.registration.scope).href.split('?')[0]),r)})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return; // طلبات المزامنة لا تُعترض
  const key=new Request(u.origin+u.pathname);
  e.respondWith(caches.match(key).then(m=>{
    const net=fetch(e.request).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(V).then(c=>c.put(key,cp))}return r}).catch(()=>m||caches.match(new Request(self.registration.scope+'index.html')));
    return m||net;
  }));
});
