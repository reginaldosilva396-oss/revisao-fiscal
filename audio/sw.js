// Só guarda a página de áudio. As faixas baixadas ficam em outro cache, controlado pelo botão "Baixar".
const CACHE='rf-audio-pagina-v10',A=['./','./audio.css?v=3','./audio.js?v=4','../duvida.js?v=6','../voltar.js?v=1','../duvida.css?v=3','./manifest.webmanifest','./faixas/index.json','../icon-192.png','../icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('rf-audio-pagina-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const nav=e.request.mode==='navigate';if(!nav&&!A.some(a=>new URL(a,self.registration.scope).href===u.href))return;
 if(nav||u.pathname.endsWith('/index.json')){e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(CACHE).then(c=>c.put(nav?'./':e.request,k));}return r;}).catch(()=>caches.match(nav?new URL('./',self.registration.scope).href:e.request)));return;}
 e.respondWith(caches.match(e.request).then(c=>c||fetch(e.request)));});
