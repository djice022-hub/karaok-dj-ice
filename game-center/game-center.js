'use strict';
(()=>{
 const KEY='djice-game-center-v1', PREF='djice-game-center-control-v8', TEAMS='djice-game-center-teams-v8';
 const $=id=>document.getElementById(id), q=new URLSearchParams(location.search), isPublic=q.get('ecran')==='1';
 const games={
  karaoke:{name:'Karaoké',host:'../?regie=1',public:'../?projection=1'},
  'master-quiz':{name:'Master Quiz',host:'master-quiz/#host-window',public:'master-quiz/?projection=1'},
  'blind-test':{name:'Blind Test',host:'blind-test/#host-window',public:'blind-test/?projection=1'},
  emoji:{name:'Quiz des emojis',host:'party-games/?game=emoji',public:'party-games/?game=emoji&projection=1'},
  word:{name:'Le Mot mystère',host:'party-games/?game=word',public:'party-games/?game=word&projection=1'}
 };
 const validGame=key=>Object.prototype.hasOwnProperty.call(games,key);
 const launcherEmbedded=(()=>{try{return !isPublic&&q.get('launcher')==='1'&&parent!==window&&parent.location.origin===location.origin}catch{return false}})();
 const sidebarCommands=(()=>{try{return launcherEmbedded&&parent.document.documentElement.classList.contains('launcher-game-commands')}catch{return false}})();
 if(launcherEmbedded){
   document.documentElement.classList.add('launcher-embedded');
   if(sidebarCommands)document.documentElement.classList.add('launcher-sidebar-commands');
   // Remove only redundant host chrome, never the projected or standalone screens.
   $('host-frame').addEventListener('load',()=>{
     try{
       const doc=$('host-frame').contentDocument;
       if(!active||!doc?.head||doc.getElementById('launcher-scrollbar-style'))return;
       const style=doc.createElement('style');style.id='launcher-scrollbar-style';
       let css='html,body{scrollbar-width:none!important}html::-webkit-scrollbar,body::-webkit-scrollbar{display:none!important}';
       if(active==='karaoke'){
         css+='#regie>header.top{display:none!important}';
         // The lock is still available in the existing settings card.
         const lock=doc.getElementById('lock'), pin=doc.getElementById('change-pin');
         if(lock&&pin?.parentElement)pin.parentElement.append(lock);
       }else if(active==='master-quiz'){
         if(sidebarCommands){
           css+='header.mq-header{display:none!important} #host-tabs-container{flex-wrap:wrap;align-self:flex-start;margin:0 0 16px;max-width:100%}';
           // These are actual game navigation tabs, not a duplicate header.
           const tabs=doc.getElementById('host-tabs-container'), main=doc.getElementById('main-container');
           if(tabs&&main)main.prepend(tabs);
         }else{
           // Older cached launchers retain essential quiz buttons until refreshed.
           css+='.mq-header-brand{display:none!important}';
         }
       }else if(active==='blind-test'){
         css+='header.top{display:none!important}';
       }else if(active==='emoji'||active==='word'){
         css+='header.topbar{display:none!important}';
       }
       style.textContent=css;doc.head.append(style);
       tellLauncher();
     }catch{}
   });
 }

 let lastLauncherState;
 function getControls(){
   let masterEffects=null;
   if(active==='master-quiz')try{
     const pressed=$('host-frame').contentDocument?.getElementById('bgm-btn')?.getAttribute('aria-pressed');
     if(pressed==='true'||pressed==='false')masterEffects=pressed==='true';
   }catch{}
   return {game:active,waiting:!!active&&state.mode!==active,masterEffects};
 }
 function tellLauncher(){
   if(!launcherEmbedded)return;
   const controls=getControls(), signature=JSON.stringify(controls);
   if(lastLauncherState===signature)return;
   lastLauncherState=signature;
   try{parent.postMessage({type:'DJICE_LAUNCHER_GAME',...controls},location.origin)}catch{}
 }

 const clean=(v,max=60)=>typeof v==='string'?v.trim().slice(0,max):'';
 let storageOK=true, toastTimer, active=null, publicGame=null, audioCtx=null;
 function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{storageOK=false;return fallback}}
 function save(key,data){try{localStorage.setItem(key,JSON.stringify(data));return true}catch{storageOK=false;return false}}
 function normalize(value){const s=value&&typeof value==='object'&&!Array.isArray(value)?value:{};return {...s,event:clean(s.event)||'Soirée DJ ICE',mode:validGame(s.mode)?s.mode:'home',waiting:clean(s.waiting,140)||'Les jeux vont bientôt commencer !'}}
 let state=normalize(read(KEY,{})), prefs=read(PREF,{});
 if(!prefs||typeof prefs!=='object')prefs={};
 let bus=null;try{bus=new BroadcastChannel(KEY)}catch{}
 function notify(message){$('toast').hidden=false;$('toast').textContent=message;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,4200)}
 function publish(patch){state=normalize({...normalize(read(KEY,state)),...patch});if(!save(KEY,state)&&!isPublic)notify('Stockage local indisponible : la reprise des parties peut être impossible.');try{bus?.postMessage(state)}catch{}render()}
 function receive(raw){state=normalize(raw);render()}
 if(bus)bus.onmessage=e=>receive(e.data);
 addEventListener('storage',e=>{if(e.key===KEY)receive(read(KEY,{}))});
 function gameUrl(key,which,tab){const u=new URL(games[key][which],location.href);u.searchParams.set('from','game-center');u.searchParams.set('gcFrame','1');u.searchParams.set('v',launcherEmbedded&&key==='karaoke'&&which==='host'?'launcher21':key==='master-quiz'?'masterreset1':'karaoffline1');if(tab)u.searchParams.set('gcTab',tab);return u.href}
 function render(){
   if(isPublic){
     $('display-event').textContent=state.event;$('waiting-text').textContent=state.waiting;
     const key=validGame(state.mode)?state.mode:null;
     $('welcome-panel').hidden=!!key;$('public-frame').hidden=!key;
     if(publicGame!==key){publicGame=key;if(key){$('public-frame').src=gameUrl(key,'public');$('public-frame').title='Écran public – '+games[key].name}else $('public-frame').src='about:blank';}
     document.body.classList.toggle('live-public',!!key);
     return;
   }
   if(document.activeElement!==$('event-name'))$('event-name').value=state.event;
   $('waiting-message').value=state.waiting;
   $('live-label').textContent=validGame(state.mode)?games[state.mode].name:'Écran d’attente';
   $('home-panel').hidden=!!active;$('control-panel').hidden=!active;
   $('resume-game').hidden=!validGame(prefs.lastGame);
   $('resume-game').textContent=validGame(prefs.lastGame)?'Reprendre · '+games[prefs.lastGame].name:'Reprendre';
   $('broadcast-game').disabled=!active||state.mode===active;
   // The top action restores the game after the waiting screen, replacing the hidden toolbar button.
   if(launcherEmbedded){
     const resume=!!active&&state.mode!==active;
     $('show-waiting').textContent=resume?'Diffuser le jeu':'Écran d’attente';
     $('show-waiting').title=resume?'Réafficher le jeu sur l’écran public':'Afficher l’écran d’attente sur le vidéoprojecteur';
   }

   for(const b of document.querySelectorAll('[data-switch]')){const on=b.dataset.switch===active;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))}
   $('game-select').value=active||'';
   tellLauncher();
 }
 // The Launcher opens its integrated projection. Old versions use the local preview.
 let publicReturnFocus=null;
 function openPublic(){
   if(isPublic)return;
   if(launcherEmbedded)try{
     if(typeof parent.DJICELauncherPublic?.open==='function'){parent.DJICELauncherPublic.open();return;}
   }catch{}
   if(!$('gc-public-preview').hidden)return;
   publicReturnFocus=document.activeElement;
   const url=new URL('./',location.href);url.searchParams.set('ecran','1');url.searchParams.set('v','vinyl2');
   $('gc-preview-frame').src=url.href;$('gc-public-preview').hidden=false;$('gc-public-back').focus();
 }
 function closePublic(){
   $('gc-public-preview').hidden=true;$('gc-preview-frame').src='about:blank';
   publicReturnFocus?.focus();publicReturnFocus=null;
 }
 function launch(key,tab=''){
   if(!validGame(key))return;
   if(active===key&&!tab){publish({mode:key});return}
   active=key;prefs.lastGame=key;save(PREF,prefs);
   $('active-title').textContent=games[key].name;$('host-frame').title='Régie – '+games[key].name;
   $('host-frame').src=gameUrl(key,'host',tab);
   publish({mode:key});window.scrollTo(0,0);
 }
 function goHome(){active=null;$('host-frame').src='about:blank';publish({mode:'home'});window.scrollTo(0,0)}
 function showWaiting(){publish({mode:'home'});notify('Écran d’attente affiché. La régie reste ouverte.')}
 function showActive(){if(active){publish({mode:active});notify('Jeu affiché sur l’écran public.')}}
 // Bridge for the existing, same-origin game controls, without opening new projections.
 function selectGame(key){if(key===null){if(active!==null)goHome();return;}if(validGame(key)&&active!==key)launch(key);}
 function command(name){
   const ids={waiting:'show-waiting',public:'open-display',fullscreen:'fullscreen',questions:'questions-dialog',teams:'team-dialog',settings:'settings-dialog'};
   if(name==='rename'||name==='effects'){
     if(active==='master-quiz')try{
       $('host-frame').contentDocument?.getElementById(name==='rename'?'game-title-display':'bgm-btn')?.click();
       tellLauncher();
     }catch{}
     return;
   }
   if(!Object.prototype.hasOwnProperty.call(ids,name))return;
   if(['questions','teams','settings'].includes(name))document.querySelector('[data-dialog="'+ids[name]+'"]')?.click();
   else $(ids[name]).click();
 }
 window.DJICEGameCenter=Object.freeze({openPublic,goHome,showActive,notify,selectGame,command,getControls});
 function onMessage(e){if(e.origin!==location.origin||e.source!==$('host-frame').contentWindow)return;if(e.data?.type==='djice-home')goHome()}
 addEventListener('message',onMessage);
 async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notify('Utilise F11 pour le plein écran.')}}
 $('fullscreen').onclick=fullscreen;
 document.addEventListener('fullscreenchange',()=>{$('fullscreen').querySelector('.fs-label').textContent=document.fullscreenElement?'Quitter le plein écran':'Plein écran'});
 document.body.classList.toggle('public-mode',isPublic);
 if(isPublic){
   document.title='Écran public | DJ ICE Game Center';document.querySelector('.brand').href='?ecran=1&v=vinyl2';render();return;
 }
 $('event-form').onsubmit=e=>{e.preventDefault();const name=clean($('event-name').value);if(name){publish({event:name});notify('Nom de l’événement enregistré.')}};
 $('waiting-form').onsubmit=e=>{e.preventDefault();const text=clean($('waiting-message').value,140);if(!text)return;publish({waiting:text});notify('Message d’attente enregistré.')};
 $('gc-public-back').onclick=closePublic;
 $('open-display').onclick=openPublic;$('home-open-display').onclick=()=>{publish({mode:'home'});openPublic();};$('show-waiting').onclick=()=>{if(launcherEmbedded&&active&&state.mode!==active)showActive();else showWaiting();};$('broadcast-game').onclick=showActive;
 $('home-nav').onclick=goHome;$('hub-brand').onclick=e=>{e.preventDefault();goHome()};
 $('resume-game').onclick=()=>launch(prefs.lastGame);
 $('game-select').onchange=e=>{if(e.target.value)launch(e.target.value)};
 document.querySelectorAll('[data-switch]').forEach(b=>b.onclick=()=>launch(b.dataset.switch,b.dataset.prepare||''));
 document.querySelectorAll('[data-launch]').forEach(a=>a.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();launch(a.dataset.launch)});
 function showDialog(id){const d=$(id);if(!d.open)d.showModal()}
 document.querySelectorAll('[data-dialog]').forEach(b=>b.onclick=()=>{const id=b.dataset.dialog;const parentDialog=b.closest('dialog');if(parentDialog&&parentDialog.id!==id)parentDialog.close();if(id==='team-dialog')fillTeams();showDialog(id)});
 document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$(b.dataset.close).close());
 document.querySelectorAll('[data-prepare]').forEach(b=>b.addEventListener('click',()=>$('questions-dialog').close()));
 function fillTeams(){
   const t=read(TEAMS,null), rows=Array.isArray(t?.teams)?t.teams:[{name:'Équipe A',color:'#87bfdc'},{name:'Équipe B',color:'#e0a0c9'}];
   const parent=$('team-fields');parent.replaceChildren();
   for(let i=0;i<2;i++){const row=document.createElement('label');row.className='team-field';const name=document.createElement('input'),color=document.createElement('input'),label=document.createElement('span');label.textContent='Équipe '+(i+1);name.id='team-name-'+i;name.maxLength=35;name.required=true;name.value=clean(rows[i]?.name,35)||'Équipe '+(i===0?'A':'B');name.setAttribute('aria-label','Nom de l’équipe '+(i+1));color.id='team-color-'+i;color.type='color';color.value=/^#[0-9a-f]{6}$/i.test(rows[i]?.color)?rows[i].color:(i===0?'#87bfdc':'#e0a0c9');color.setAttribute('aria-label','Couleur de l’équipe '+(i+1));row.append(label,name,color);parent.append(row)}
 }
 $('team-form').onsubmit=e=>{e.preventDefault();const teams=[0,1].map(i=>({name:clean($('team-name-'+i).value,35),color:$('team-color-'+i).value}));if(teams.some(t=>!t.name)||teams[0].name.toLowerCase()===teams[1].name.toLowerCase()){$('team-status').textContent='Deux noms différents sont nécessaires.';return}const prior=read(TEAMS,{});if(!save(TEAMS,{revision:Math.max(Date.now(),Number(prior?.revision||0)+1),teams})){$('team-status').textContent='Impossible d’enregistrer sur cet appareil.';return}$('team-dialog').close();notify('Équipes enregistrées. Les jeux les appliqueront à leur prochaine ouverture, sans remettre les points à zéro.')};
 // Original one-shot cues, only played on the DJ device when explicitly pressed.
 function tone(type){
   if(!prefs.sound){notify('Active d’abord les effets sonores.');return}if(Number(prefs.volume)===0)return;
   try{audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();audioCtx.resume();const t=audioCtx.currentTime;
   if(type==='applause'){const length=Math.floor(audioCtx.sampleRate*1.3),b=audioCtx.createBuffer(1,length,audioCtx.sampleRate),d=b.getChannelData(0);for(let i=0;i<length;i++){const k=i/audioCtx.sampleRate;d[i]=(Math.random()*2-1)*Math.pow(Math.max(0,Math.sin(k*57+Math.random()*2)),5)*(1-k/1.3)*.45}const src=audioCtx.createBufferSource(),filter=audioCtx.createBiquadFilter(),gain=audioCtx.createGain();src.buffer=b;filter.type='bandpass';filter.frequency.value=1800;filter.Q.value=.75;gain.gain.value=(prefs.volume??.35);src.connect(filter).connect(gain).connect(audioCtx.destination);src.start();return}
   const shapes={buzzer:[[210,0,.26,'square']],error:[[140,0,.33,'triangle'],[88,.12,.27,'triangle']],correct:[[760,0,.17,'sine']],win:[[520,0,.15,'sine'],[660,.15,.15,'sine'],[880,.3,.28,'sine']]};
   for(const [hz,offset,duration,wave] of shapes[type]||[]){const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=wave;o.frequency.value=hz;g.gain.setValueAtTime(.0001,t+offset);g.gain.exponentialRampToValueAtTime(Math.max(.001,(prefs.volume??.35)*.16),t+offset+.015);g.gain.exponentialRampToValueAtTime(.0001,t+offset+duration);o.connect(g).connect(audioCtx.destination);o.start(t+offset);o.stop(t+offset+duration+.01)}
   }catch{notify('Sortie audio indisponible.')}
 }
 $('sound-enable').checked=prefs.sound===true;$('sound-volume').value=Math.round((prefs.volume??.35)*100);
 $('sound-enable').onchange=e=>{prefs.sound=e.target.checked;save(PREF,prefs)};
 $('sound-volume').oninput=e=>{prefs.volume=Number(e.target.value)/100;save(PREF,prefs)};
 document.querySelectorAll('[data-sound]').forEach(b=>b.onclick=()=>tone(b.dataset.sound));
 const offlineStatus=$('offline-status'),offlineBtn=$('offline-prepare');
 function onlineStatus(){document.getElementById('network-status').textContent=navigator.onLine?'En ligne':'Hors connexion';document.getElementById('network-status').classList.toggle('offline',!navigator.onLine)}
 addEventListener('online',onlineStatus);addEventListener('offline',onlineStatus);onlineStatus();
 async function prepareOffline(){
   if(!('serviceWorker' in navigator)||!('caches' in window)){offlineStatus.textContent='Ce navigateur ne permet pas la préparation hors connexion.';return}
   offlineBtn.disabled=true;offlineStatus.textContent='Téléchargement des jeux et de leurs ressources…';
   try{await window.DJICEOffline.prepare(false);
     prefs.offlineReady=true;save(PREF,prefs);offlineStatus.textContent='Jeux préparés. Fais un essai sans Internet avant ta prestation. Le karaoké est disponible en mode local ; le QR code nécessite Internet.';
   }catch(err){prefs.offlineReady=false;save(PREF,prefs);offlineStatus.textContent='Préparation incomplète. Réessaie en ligne. '+err.message}
   finally{offlineBtn.disabled=false}
 }
 offlineBtn.onclick=prepareOffline;if(prefs.offlineReady)offlineStatus.textContent='Préparation enregistrée sur ce navigateur. Tu peux la renouveler avant une soirée.';
 function renderHealth(){if(!storageOK)notify('Stockage local bloqué. Les parties ne pourront pas être reprises.')}
 render();renderHealth();
})();



