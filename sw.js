const C='fila-v87';
const ARQ=['./','index.html','config.js','push.js','manifest.json','icon.svg','icon-192.png','icon-512.png','icon-maskable-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(ARQ.map(u=>c.add(u).catch(()=>{})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const q=e.request;
 if(q.method!=='GET'||q.headers.has('range')||new URL(q.url).origin!==location.origin)return;
 e.respondWith(fetch(q).then(r=>{
  /* só guarda respostas válidas do próprio site: erro 404/500 não sobrescreve o cache bom */
  if(r.ok&&r.type==='basic'){const x=r.clone();caches.open(C).then(c=>c.put(q,x))}
  return r;
 }).catch(()=>caches.match(q).then(m=>m||(q.mode==='navigate'?caches.match('./'):undefined)).then(m=>m||Response.error())));
});
self.addEventListener('notificationclick',e=>{e.notification.close();
 e.waitUntil(clients.matchAll({type:'window'}).then(l=>l.length?l[0].focus():clients.openWindow('./#/motorista')))});
/* push: mostra o aviso mesmo com o app fechado */
self.addEventListener('push',e=>{let d={};try{d=e.data.json().data||{}}catch(x){}
 e.waitUntil(self.registration.showNotification(d.titulo||'Fila de carregamento',{body:d.texto||'',icon:'icon-192.png',badge:'icon-192.png',vibrate:[400,200,400,200,600],requireInteraction:true,tag:'fila',renotify:true}))});
