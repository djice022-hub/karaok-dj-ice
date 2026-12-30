'use strict';
// Same-origin helpers, used only for the DJ ICE games. No network or user data transmission.
(()=>{
 const p=new URLSearchParams(location.search), embedded=p.get('gcFrame')==='1'&&parent!==window, isPublic=p.get('projection')==='1';
 const key='djice-game-center-teams-v8';
 const get=()=>{try{const d=JSON.parse(localStorage.getItem(key));if(d&&Number.isFinite(d.revision)&&Array.isArray(d.teams)&&d.teams.length===2&&d.teams.every(t=>typeof t.name==='string'&&t.name.length<=35&&/^#[0-9a-f]{6}$/i.test(t.color)))return d}catch{}return null};
 function apply(game,callback){
   if(isPublic)return;
   const d=get();if(!d)return;
   try{const k=key+'-'+game;if(Number(localStorage.getItem(k))>=d.revision)return;
     // Keep the game data and only rename existing positions, never reset scores.
     if(callback(d.teams)!==false)localStorage.setItem(k,String(d.revision))
   }catch{}
 }
 function color(name,index){const d=get();return d?.teams.find(t=>t.name===name)?.color||d?.teams[index]?.color||''}
 function paint(el,name,index){if(!el)return;const c=color(name,index);if(c){el.style.setProperty('border-color',c,'important');el.style.setProperty('box-shadow','inset 4px 0 '+c+'55','important')}}
 function open(){if(embedded&&parent.DJICEGameCenter){parent.DJICEGameCenter.showActive();parent.DJICEGameCenter.openPublic();return true}return false}
 function home(){if(embedded&&parent.DJICEGameCenter){parent.DJICEGameCenter.goHome();return true}return false}
 window.DJICEBridge=Object.freeze({embedded,isPublic,get,apply,color,paint,open,home});
 if(embedded){
   document.documentElement.classList.add('gc-embedded',isPublic?'gc-public':'gc-host');
   // Catch internal "return to hub" links before existing navigation can load a nested hub.
   if(!isPublic)document.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;let u;try{u=new URL(a.href,location.href)}catch{return}if(u.origin!==location.origin||!(/\/game-center\/(?:index\.html)?$/.test(u.pathname)))return;e.preventDefault();e.stopImmediatePropagation();home()},true)
 }
})();
