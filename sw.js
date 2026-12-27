'use strict'
const prefix='island-party-'+self.registration.scope
const cacheName=prefix+'-flat-cloud1'
const files=['./','./index.html','./art.js','./island.js','./explore.js','./closet.js','./sea.js','./party.js','./game.js','./app.js','./social.js','./players.js','./cloud.js','./city.js','./water.js','./flat.js','./style.css','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable.png','./play-qr.png']
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files.map(f=>new Request(f,{cache:'reload'})))))
})
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys()){
      if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
    }
    await self.clients.claim()
  })())
})
self.addEventListener('fetch',event=>{
  const request=event.request
  if(request.method!=='GET'||!request.url.startsWith(self.registration.scope))return
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName)
    return (await cache.match(request,{ignoreSearch:true})) || fetch(request)
  })())
})
