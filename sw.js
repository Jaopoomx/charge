const CACHE='charge-app-v5';
const CORE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  if(new URL(e.request.url).origin!==self.location.origin)return; /* database + fonts go straight to the network */
  const u=e.request.url,page=e.request.mode==='navigate'||u.endsWith('/')||u.includes('.html');
  if(page){
    /* the app page: always try the newest copy first, fall back to the saved copy when offline */
    const net=fetch(e.request,{cache:'no-store'}).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(CACHE).then(c=>{c.put(e.request,cp.clone());c.put('index.html',cp)})}return r});
    const slow=new Promise(res=>setTimeout(res,4000));
    e.respondWith(Promise.race([net,slow.then(()=>null)]).then(r=>r||caches.match('index.html')).catch(()=>caches.match('index.html')).then(r=>r||net));
    return;
  }
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>hit||fetch(e.request).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return r})));
});
