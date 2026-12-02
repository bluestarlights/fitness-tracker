// 앱 셸 캐시 (V8.7: 네트워크 우선)
// 온라인이면 항상 서버의 최신 파일을 쓰고(3초 안에 응답이 없으면 캐시), 오프라인일 때만 캐시를 쓴다.
// 예전 '캐시 우선' 방식은 업데이트 후 첫 실행에 옛 코드가 돌아 오늘 세트 수가 옛 기준으로 채워지는 문제가 있었다.
const CACHE="bp-v8-7-1-inbody-20261203";
const SHELL=["./index.html","./wife.html","./app.js","./app.css","./manifest.json","./manifest-wife.json","./icon.svg"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:"reload"})))));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(a=>Promise.all(a.filter(k=>k.startsWith("bp-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const req=e.request;
  if(req.method!=="GET")return;
  if(new URL(req.url).origin!==self.location.origin)return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const net=fetch(req,{cache:"no-cache"}).then(res=>{if(res.ok)cache.put(req,res.clone());return res});
    const timeout=new Promise(r=>setTimeout(()=>r(null),3000));
    try{
      const res=await Promise.race([net,timeout]);
      if(res)return res;
      const hit=await cache.match(req,{ignoreSearch:true});
      return hit||await net;
    }catch(err){
      const hit=await cache.match(req,{ignoreSearch:true});
      if(hit)return hit;
      throw err;
    }
  })());
});
