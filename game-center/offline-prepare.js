'use strict';
(()=>{
 const rootWorker=new URL('../sw.js?v=karaoffline1',document.currentScript.src);
 const oldScope=new URL('./',document.currentScript.src).href;
 function active(reg){const worker=reg.installing||reg.waiting||reg.active;if(!worker)throw Error('Service indisponible');if(worker.state==='activated')return Promise.resolve(worker);return new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('Activation trop longue')),25000);function check(){if(worker.state==='activated'||worker.state==='redundant'){clearTimeout(timeout);worker.removeEventListener('statechange',check);worker.state==='activated'?resolve(worker):reject(Error('Activation impossible'))}}worker.addEventListener('statechange',check);check()})}
 async function prepare(onlyKaraoke=false){
  if(!('serviceWorker' in navigator)||!('caches' in window))throw Error('Ce navigateur ne permet pas la préparation hors connexion.');
  const reg=await navigator.serviceWorker.register(rootWorker.href),worker=await active(reg);
  const result=await new Promise((resolve,reject)=>{const ctx=new MessageChannel(),timer=setTimeout(()=>{ctx.port1.close();reject(Error('Délai dépassé'))},90000);ctx.port1.onmessage=e=>{clearTimeout(timer);ctx.port1.close();resolve(e.data)};worker.postMessage({type:onlyKaraoke?'prepare-karaoke':'prepare'},[ctx.port2])});
  if(!result?.ok)throw Error('Ressources manquantes : '+(result?.failed||[]).join(', '));
  // Once all games have been cached, retire the former narrower scope so one worker covers them all.
  if(!onlyKaraoke){for(const r of await navigator.serviceWorker.getRegistrations()){const w=r.active||r.waiting||r.installing;if(r.scope===oldScope&&w&&new URL(w.scriptURL).pathname.endsWith('/game-center/sw.js'))await r.unregister()}}
  return true;
 }
 window.DJICEOffline=Object.freeze({prepare});
})();
