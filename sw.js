// แกะเพลง Studio service worker: offline cache + cross-origin isolation (faster AI separation)
const V='kaephleng-app-v3';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('kaephleng-app-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
function isolate(r){
  if(!r||r.status===0||r.type==='opaque')return r;
  const h=new Headers(r.headers);
  h.set('Cross-Origin-Opener-Policy','same-origin');
  h.set('Cross-Origin-Embedder-Policy','credentialless');
  return new Response(r.body,{status:r.status,statusText:r.statusText,headers:h});
}
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);
  if(q.method!=='GET')return;
  if(u.origin===location.origin){
    if(q.mode==='navigate'){ // network first so updates arrive, cache when offline
      e.respondWith(fetch(q).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put('./index.html',c));}return isolate(r);})
        .catch(()=>caches.match('./index.html').then(isolate)));
      return;}
    e.respondWith(caches.match(q).then(h=>h||fetch(q).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put(q,c));}return r;})));
    return;}
  if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
    e.respondWith(caches.open(V).then(c=>c.match(q).then(h=>h||fetch(q).then(r=>{c.put(q,r.clone());return r;}))));}
});
