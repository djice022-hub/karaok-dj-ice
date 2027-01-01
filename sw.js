'use strict';
// Scope: this GitHub Pages repository only; cache static public resources, never Firebase data.
const CACHE='djice-game-center-offline-karaoke1';
const scope=new URL(self.registration.scope);
const karaoke=['./','./index.html','./game-center/game-bridge.js?v=regie8','./game-center/karaoke-local.js?v=karaoffline1','./game-center/offline-prepare.js?v=karaoffline1'];
const gameCenter=['./game-center/','./game-center/index.html','./game-center/game-center.css?v=vinyl2','./game-center/game-center.js?v=masterreset1','./game-center/master-quiz/','./game-center/master-quiz/index.html','./game-center/blind-test/','./game-center/blind-test/index.html','./game-center/party-games/','./game-center/party-games/index.html','./game-center/party-games/party-games.css?v=party1','./game-center/party-games/party-games.js?v=regie8'];
const logo=new URL('/dj-ice/logo.webp',scope.origin).href;
const styleAssets=['https://cdn.tailwindcss.com/','https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css','https://fonts.googleapis.com/css2?family=Teko:wght@600;700&family=Montserrat:wght@500;700;800;900&family=Share+Tech+Mono&display=swap'];
const sdk=['https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js','https://www.gstatic.com/firebasejs/9.23.0/firebase-database-compat.js'];
const staticPaths=new Set([...karaoke,...gameCenter].map(p=>new URL(p,scope).pathname));
const own=u=>u.origin===scope.origin&&staticPaths.has(u.pathname);
const external=u=>['cdn.tailwindcss.com','cdnjs.cloudflare.com','fonts.googleapis.com','fonts.gstatic.com'].includes(u.hostname)||sdk.includes(u.href);
const key=u=>own(u)?new URL(u.pathname,scope.origin).href:u.href;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
async function fetchAsset(cache,path,failed){
 const u=new URL(path,scope);try{const req=new Request(u.href,external(u)?{mode:'no-cors',cache:'reload'}:{cache:'reload'});const res=await fetch(req);if(!res.ok&&res.type!=='opaque')throw Error('HTTP '+res.status);await cache.put(key(u),res)}catch{if(failed)failed.push(u.pathname.split('/').filter(Boolean).slice(-1)[0]||u.hostname)}
}
async function prepare(onlyKaraoke){
 const cache=await caches.open(CACHE),failed=[];
 await Promise.all([...karaoke,...(onlyKaraoke?[]:[...gameCenter,...styleAssets]),logo].map(path=>fetchAsset(cache,path,failed)));
 // SDK is optional in local mode, and only its static JS (not database requests) may be cached.
 await Promise.all(sdk.map(path=>fetchAsset(cache,path,null)));
 return {ok:failed.length===0,failed};
}
self.addEventListener('message',e=>{if(['prepare','prepare-karaoke'].includes(e.data?.type))e.waitUntil(prepare(e.data.type==='prepare-karaoke').then(r=>e.ports[0]?.postMessage(r)))});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const u=new URL(e.request.url),isLogo=u.href===logo;if(!own(u)&&!external(u)&&!isLogo)return;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE),k=key(u);
  // Cached SDKs can load even when the network is down. Online database traffic is never intercepted.
  if(sdk.includes(u.href)){const saved=await cache.match(k);if(saved)return saved;}
  try{const freshHub=own(u)&&/\/game-center\/(?:index\.html|game-center\.(?:js|css)|master-quiz\/(?:index\.html)?)?$/.test(u.pathname);const response=await fetch(e.request,freshHub?{cache:'no-store'}:undefined);if(response.ok||response.type==='opaque'){try{await cache.put(k,response.clone())}catch{}}return response}catch{
   const hit=await cache.match(k);if(hit)return hit;
   if(own(u)&&e.request.mode==='navigate'){const alias=u.pathname.endsWith('/')?u.pathname+'index.html':u.pathname.endsWith('/index.html')?u.pathname.slice(0,-10):null;if(alias){const fallback=await cache.match(new URL(alias,scope.origin).href);if(fallback)return fallback}}
   return Response.error();
  }
 })());
});


