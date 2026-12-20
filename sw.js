// SPDX-License-Identifier: LicenseRef-MITNC-1.0
const prefix='douge:'+self.registration.scope+':'
const version=prefix+'3'
const modelCache='douge-ai-v1:'+self.registration.scope
const modelPaths=['subject.js','ort.wasm.min.js','ort-wasm-simd-threaded.mjs','ort-wasm-simd-threaded.wasm','u2netp.onnx'].map(file=>new URL(file,self.registration.scope).href)
const assets=['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','maskable.png']
const paths=assets.map(file=>new URL(file,self.registration.scope).href)
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(version)
  await cache.addAll(paths.map(url=>new Request(url,{cache:'reload'})))
  await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys()){
    if(name.startsWith(prefix)&&name!==version)await caches.delete(name)
  }
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  const request=event.request
  if(request.method!=='GET')return
  const url=new URL(request.url)
  url.search=''
  const key=url.href===self.registration.scope?paths[0]:url.href
  if(modelPaths.includes(key)){
    event.respondWith((async()=>{
      const cache=await caches.open(modelCache)
      const saved=await cache.match(key)
      if(saved)return saved
      const response=await fetch(request)
      if(response.ok&&!response.redirected)await cache.put(key,response.clone()).catch(()=>{})
      return response
    })())
    return
  }
  if(!paths.includes(key))return
  event.respondWith((async()=>{
    const cache=await caches.open(version)
    try{
      const response=await fetch(request,{cache:'no-cache'})
      if(response.ok&&!response.redirected){
        await cache.put(key,response.clone()).catch(()=>{})
        return response
      }
      return await cache.match(key)||response
    }catch(error){
      const saved=await cache.match(key)
      if(saved)return saved
      throw error
    }
  })())
})
