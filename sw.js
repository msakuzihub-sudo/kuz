self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.pathname.endsWith('admin.html'))return;
 if(u.pathname.includes('/storage/v1/object/public/')){
  e.respondWith((async()=>{
   const hit=await(await caches.open('kuz-vid')).match(r.url,{ignoreVary:true});if(!hit)return fetch(r);
   const m=/bytes=(\d+)-(\d*)/.exec(r.headers.get('range')||'');if(!m)return hit;
   const b=await hit.blob(),a=+m[1],z=m[2]?+m[2]:b.size-1;
   return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':b.type,'Content-Range':`bytes ${a}-${z}/${b.size}`,'Content-Length':z-a+1}})})());return}
 const shell=u.origin===location.origin||/jsdelivr|cdnjs|unpkg|fonts\./.test(u.host)||/\/rest\/v1\/(videos|profiles)/.test(u.pathname);
 if(!shell)return;
 e.respondWith(fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const c=res.clone();caches.open('kuz-app').then(x=>x.put(r,c))}return res})
  .catch(()=>caches.match(r,{ignoreVary:true})));
});
