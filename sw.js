// NeoZ AI: isola a página (várias threads) e guarda página + biblioteca para abrir offline
const CACHE="neoz-v1";
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  const req=e.request, url=new URL(req.url);
  const keep=req.method==="GET" && (url.origin===location.origin || url.hostname==="cdn.jsdelivr.net");
  if(!keep) return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    let res;
    try{res=await fetch(req); if(res.ok) await cache.put(req,res.clone())}
    catch(err){res=await cache.match(req); if(!res) throw err}
    if(res.type==="opaque") return res;
    const h=new Headers(res.headers);
    h.set("Cross-Origin-Opener-Policy","same-origin");
    h.set("Cross-Origin-Embedder-Policy","credentialless");
    h.set("Cross-Origin-Resource-Policy","cross-origin");
    return new Response(res.body,{status:res.status,statusText:res.statusText,headers:h});
  })());
});
