'use strict';
// File locale indépendante. Aucune inscription locale n'est envoyée à Firebase.
(()=>{
 const KEY='djice-karaoke-local-queue-v1', SNAP='djice-karaoke-last-online-v1';
 const statuses=['en_attente','en_cours','chante'], clean=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
 const safeKey=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,128}$/.test(k)&&!['__proto__','constructor','prototype'].includes(k);
 function record(v){if(!v||typeof v!=='object')return null;const singer=clean(v.singer,200),song=clean(v.song,160),artist=clean(v.artist,160);if(!singer||!song||!artist)return null;return {singer,song,artist,time:clean(v.time,20),timestamp:Number.isFinite(Number(v.timestamp))?Number(v.timestamp):0,status:statuses.includes(v.status)?v.status:'en_attente'}}
 function sanitize(raw){const result=Object.create(null);if(!raw||typeof raw!=='object'||Array.isArray(raw))return result;for(const [k,v] of Object.entries(raw)){const e=record(v);if(safeKey(k)&&e)result[k]=e;}return result}
 function read(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
 function load(){return sanitize(read(KEY))}
 function save(records){localStorage.setItem(KEY,JSON.stringify(records));return load()}
 function unique(records){let id;do{id='local-'+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2))}while(Object.hasOwn(records,id));return id}
 function makeRef(onChange){
  const commit=mutator=>{const r=load();mutator(r);const saved=save(r);onChange(saved);return Promise.resolve()};
  return {
   push(entry){return commit(r=>{const value=record(entry);if(!value)throw Error('Inscription invalide');r[unique(r)]=value})},
   update(updates){return commit(r=>{for(const [path,status] of Object.entries(updates)){const [k,field,...rest]=path.split('/');if(!safeKey(k)||!r[k]||field!=='status'||rest.length||!statuses.includes(status))throw Error('Statut invalide');r[k].status=status}})},
   child(k){return {update(patch){return commit(r=>{if(!safeKey(k)||!r[k])throw Error('Inscription introuvable');const v=record({...r[k],...patch});if(!v)throw Error('Inscription invalide');r[k]=v})},remove(){return commit(r=>{if(safeKey(k))delete r[k]})}}}
  }
 }
 function rememberOnline(records,event){try{localStorage.setItem(SNAP,JSON.stringify({event:clean(event,60),at:Date.now(),records:sanitize(records)}));return true}catch{return false}}
 function lastOnline(){const d=read(SNAP);if(!d||!Number.isFinite(d.at))return null;return {at:d.at,event:clean(d.event,60),records:sanitize(d.records)}}
 function copyOnline(onChange){const existing=load();if(Object.keys(existing).length)throw Error('La file locale contient déjà des inscriptions. Aucune donnée n’a été remplacée.');const last=lastOnline();if(!last||!Object.keys(last.records).length)throw Error('Aucune file en ligne enregistrée sur cet appareil.');const r=save(last.records);onChange(r);return Object.keys(r).length}
 window.DJICEKaraokeLocal=Object.freeze({KEY,load,makeRef,rememberOnline,lastOnline,copyOnline});
})();
