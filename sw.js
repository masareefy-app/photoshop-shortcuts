const V="ps-shortcuts-v6";
const FILES=["./","./index.html","./manifest.webmanifest"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).catch(()=>{}).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const put=(req,res)=>{if(res&&res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(req,cp)).catch(()=>{})}};
self.addEventListener("fetch",e=>{
  const req=e.request;
  if(req.method!=="GET")return;
  const acc=(req.headers.get("accept")||"");
  const isHTML=req.mode==="navigate"||acc.indexOf("text/html")>-1;
  if(isHTML){
    e.respondWith(fetch(req).then(res=>{put(req,res);return res}).catch(()=>caches.match(req,{ignoreSearch:true}).then(hit=>hit||caches.match("./index.html",{ignoreSearch:true}))));
    return;
  }
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(hit=>hit||fetch(req).then(res=>{put(req,res);return res})));
});
