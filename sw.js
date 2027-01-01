const AC='hb2-audio-v1';
const C='hoeren-b2-v9';
const F=['./','index.html','data.js','tx.js','txru.js','hdata.js','manifest.webmanifest','icon-192.png','icon-512.png'];
// cache:'reload' — брать файлы с сервера, а не старую копию из кэша браузера
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('hoeren-b2')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
 if(/\.mp3$/.test(u.pathname)){if(!e.request.headers.get('x-dl')&&e.request.cache!=='no-cache')e.respondWith(audio(e.request));return}
 if(u.origin!==self.location.origin){if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{const cp=n.clone();caches.open(C).then(c=>c.put(e.request,cp));return n})));return}
 // есть интернет — всегда свежая версия; нет — из памяти
 e.respondWith(fetch(e.request.url,{cache:'no-cache'}).then(n=>{if(n.ok){const cp=n.clone();caches.open(C).then(c=>c.put(e.request,cp))}return n}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});
// Скачанная запись — из памяти, с поддержкой перемотки (Range); остальное — из сети
async function audio(q){const c=await caches.open(AC),r=await c.match(q.url);if(!r)return fetch(q);
 const b=await r.blob(),m=/bytes=(\d*)-(\d*)/.exec(q.headers.get('range')||''),h={'Content-Type':'audio/mpeg','Accept-Ranges':'bytes'};
 if(!m)return new Response(b,{headers:{...h,'Content-Length':b.size}});
 let s,z;if(m[1]===''){s=Math.max(0,b.size-+m[2]);z=b.size-1}else{s=+m[1];z=m[2]?Math.min(+m[2],b.size-1):b.size-1}
 if(s>=b.size)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${b.size}`}});
 return new Response(b.slice(s,z+1),{status:206,headers:{...h,'Content-Length':z-s+1,'Content-Range':`bytes ${s}-${z}/${b.size}`}})}
