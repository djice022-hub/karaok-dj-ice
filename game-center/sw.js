'use strict';
const CACHE='djice-game-center-offline-regie8';
const scope=new URL(self.registration.scope);
const assets=[
 './','./index.html','./game-center.css?v=vinyl2','./game-center.js?v=masterreset1','./game-bridge.js?v=regie8',
 './master-quiz/','./master-quiz/index.html','./blind-test/','./blind-test/index.html',
 './party-games/','./party-games/index.html','./party-games/party-games.css?v=party1','./party-games/party-games.js?v=regie8',
 'https://djice022-hub.github.io/dj-ice/logo.webp',
 'https://cdn.tailwindcss.com/','https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
 'https://fonts.googleapis.com/css2?family=Teko:wght@600;700&family=Montserrat:wght@500;700;800;900&family=Share+Tech+Mono&display=swap'
];
const own=u=>u.origin===scope.origin&&u.pathname.startsWith(scope.pathname);
const external=u=>['cdn.tailwindcss.com','cdnjs.cloudflare.com','fonts.googleapis.com','fonts.gstatic.com'].includes(u.hostname);
const key=u=>own(u)?new URL(u.pathname,scope.origin).href:u.href;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{await clients.claim();for(const k of await caches.keys())if(k.startsWith('djice-game-center-offline-')&&k!==CACHE)await caches.delete(k)})()));
async function prepare(){
 const cache=await caches.open(CACHE),failed=[];
 await Promise.all(assets.map(async path=>{const u=new URL(path,scope);try{const req=new Request(u.href,external(u)?{mode:'no-cors',cache:'reload'}:{cache:'reload'});const response=await fetch(req);if(!response.ok&&response.type!=='opaque')throw Error('HTTP '+response.status);await cache.put(key(u),response)}catch{failed.push(u.pathname=== '/'?u.hostname:u.pathname.split('/').filter(Boolean).slice(-1)[0]||u.hostname)}}));
 return {ok:failed.length===0,failed};
}
self.addEventListener('message',e=>{if(e.data?.type==='prepare')e.waitUntil(prepare().then(result=>e.ports[0]?.postMessage(result)))});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const u=new URL(e.request.url),logo=u.origin===scope.origin&&u.pathname==='/dj-ice/logo.webp';
 if(!own(u)&&!external(u)&&!logo)return;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const k=key(u);
  try{const freshHub=own(u)&&/\/game-center\/(?:index\.html|game-center\.(?:js|css)|master-quiz\/(?:index\.html)?)?$/.test(u.pathname);const response=await fetch(e.request,freshHub?{cache:'no-store'}:undefined);if(response.ok||response.type==='opaque'){try{await cache.put(k,response.clone())}catch{}}return response}catch{
   const hit=await cache.match(k);if(hit)return hit;
   if(own(u)&&e.request.mode==='navigate'){const alias=u.pathname.endsWith('/')?u.pathname+'index.html':u.pathname.endsWith('/index.html')?u.pathname.slice(0,-10):null;if(alias){const fallback=await cache.match(new URL(alias,scope.origin).href);if(fallback)return fallback}}
   return Response.error();
  }
 })());
});

