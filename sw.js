self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>{
 e.waitUntil((async()=>{
  let chaves=await caches.keys();
  await Promise.all(chaves.map(c=>caches.delete(c)));
  await self.registration.unregister();
  let clientes=await self.clients.matchAll({type:'window'});
  clientes.forEach(c=>c.navigate(c.url));
 })());
});
