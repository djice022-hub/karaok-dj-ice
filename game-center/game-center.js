'use strict';
(()=> {
  const KEY='djice-game-center-v1', MAX_TEAMS=12, MAX_POINTS=999999, SPIN_MS=3800;
  const DEFAULTS=['Invente un pas de danse','Fais deviner un animal en le mimant','Cite trois villes en cinq secondes','Défi applaudissements','Fais une pose photo originale','Cite trois instruments de musique','Défi danse en duo','Fais rire ton équipe'];
  const $=id=>document.getElementById(id);
  const isPublic=new URLSearchParams(location.search).get('ecran')==='1';
  const base=()=>({event:'Soirée DJ ICE',mode:'home',challenges:[...DEFAULTS],teams:[],rotation:0,spinEnd:0,chosen:''});
  const validText=(s,max)=>typeof s==='string'?s.trim().slice(0,max):'';
  function sanitize(raw){
    const s=base();if(!raw||typeof raw!=='object')return s;
    s.event=validText(raw.event,60)||s.event;if(['home','master-quiz','blind-test','karaoke','emoji','word'].includes(raw.mode))s.mode=raw.mode;
    const c=Array.isArray(raw.challenges)?raw.challenges.map(v=>validText(v,60)).filter(Boolean).slice(0,12):[];
    if(c.length>=2)s.challenges=c;
    if(Array.isArray(raw.teams)){s.teams=raw.teams.filter(x=>x&&typeof x.id==='string'&&validText(x.name,35)).slice(0,MAX_TEAMS).map(x=>({id:x.id.slice(0,80),name:validText(x.name,35),points:Number.isFinite(x.points)?Math.max(0,Math.min(MAX_POINTS,Math.round(x.points))):0}));}
    if(Number.isFinite(raw.rotation)&&raw.rotation>=0&&raw.rotation<1e8)s.rotation=raw.rotation;
    if(Number.isFinite(raw.spinEnd)&&raw.spinEnd>=0&&raw.spinEnd<=Date.now()+SPIN_MS+500)s.spinEnd=raw.spinEnd;
    if(s.challenges.includes(raw.chosen))s.chosen=raw.chosen;
    return s;
  }
  let storageAvailable=true;
  function read(){try{const raw=localStorage.getItem(KEY);return raw?sanitize(JSON.parse(raw)):base();}catch(e){storageAvailable=false;return base();}}
  try{const prior=JSON.parse(localStorage.getItem(KEY));if(prior&&['bingo','months','wheel','scores'].includes(prior.mode))localStorage.setItem(KEY,JSON.stringify({...prior,mode:'home'}));}catch{}
  let state=read();
  if(isPublic && new URLSearchParams(location.search).get('jeu')==='master-quiz')state.mode='master-quiz';
  let toastTimer, lastPage='', lastEvent='';
  let sync=null;
  try{if(typeof BroadcastChannel==='function')sync=new BroadcastChannel('djice-game-center-v1');}catch{}
  function announce(message){$('toast').hidden=false;$('toast').textContent=message;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{$('toast').hidden=true},3500)}
  function write(){
    try{localStorage.setItem(KEY,JSON.stringify(state));}
    catch(e){storageAvailable=false;announce('Sauvegarde locale indisponible : la session ne sera pas conservée après fermeture.');}
    try{sync?.postMessage(state)}catch{}
    render();
  }
  window.addEventListener('storage',e=>{if(e.key===KEY){state=read();render();}});
  if(sync)sync.onmessage=e=>{state=sanitize(e.data);render()};
  function page(id){if(isPublic)return;state.mode=id;write();window.scrollTo({top:0,behavior:'instant'});}
  function render(){
    const active=isPublic?(state.mode==='home'?'welcome':state.mode):(['master-quiz','blind-test','karaoke','emoji','word'].includes(state.mode)?'home':state.mode);
    if(lastPage!==active){
      for(const id of ['home','welcome','master-quiz','blind-test','karaoke','emoji','word']){const panel=$(id+'-panel');if(panel)panel.hidden=id!==active;}
      const quizScreen=isPublic&&active==='master-quiz';
      if(quizScreen){
        location.replace(new URL('master-quiz/?projection=1&from=game-center&v=party1',location.href).href);
        lastPage=active;return;
      }
      if(isPublic&&active==='blind-test'){
        location.replace(new URL('blind-test/?projection=1&from=game-center&v=party1',location.href).href);
        lastPage=active;return;
      }
      if(isPublic&&active==='karaoke'){
        location.replace(new URL('../?projection=1&from=game-center&v=party1',location.href).href);
        lastPage=active;return;
      }
      if(isPublic&&['emoji','word'].includes(active)){
        location.replace(new URL('party-games/?game='+active+'&projection=1&from=game-center&v=party3',location.href).href);
        lastPage=active;return;
      }
      lastPage=active;
    }
    document.querySelectorAll('.nav-button[data-page]').forEach(n=>{const on=n.dataset.page===(['master-quiz','blind-test','karaoke','emoji','word'].includes(state.mode)?'home':state.mode);n.classList.toggle('active',on);n.setAttribute('aria-current',on?'page':'false');});
    if(lastEvent!==state.event){$('event-name').value=state.event;$('display-event').textContent=state.event;lastEvent=state.event;}
  }
  document.body.classList.toggle('public-mode',isPublic);
  if(isPublic){document.title='Écran public | DJ ICE Game Center';document.querySelector('.brand').href='?ecran=1';}
  else{
    document.querySelectorAll('[data-page]').forEach(n=>n.addEventListener('click',()=>page(n.dataset.page)));
    $('event-form').addEventListener('submit',e=>{e.preventDefault();const name=validText($('event-name').value,60);if(!name){announce('Indique le nom de l’événement.');return;}state.event=name;write();announce('Événement enregistré.');});
    $('launch-master-quiz')?.addEventListener('click',()=>{
      state.mode='master-quiz';
      write();
    });
    $('launch-blind-test')?.addEventListener('click',()=>{
      state.mode='blind-test';write();
    });
    for(const mode of ['emoji','word'])$('launch-'+mode)?.addEventListener('click',()=>{state.mode=mode;write();});
    $('open-display').addEventListener('click',()=>{
      const u=new URL(location.href);u.search='?ecran=1&v=trim2';u.hash='';
      const opened=window.open(u.href,'djice-game-center-public');if(opened){try{opened.opener=null;opened.focus()}catch{}announce('Écran public ouvert. Place-le sur le vidéoprojecteur.');}else announce('Le navigateur a bloqué l’ouverture. Autorise les fenêtres de ce site.');
    });
  }
  $('fullscreen').addEventListener('click',async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else announce('Le plein écran n’est pas disponible sur cet appareil.');}
    catch{announce('Plein écran non disponible. Tu peux aussi utiliser la touche F11.');}
  });
  document.addEventListener('fullscreenchange',()=>{const on=!!document.fullscreenElement;$('fullscreen').setAttribute('aria-label',on?'Quitter le plein écran':'Activer le plein écran');$('fullscreen').querySelector('.fs-label').textContent=on?'Quitter le plein écran':'Plein écran'});
  render();
  if(!storageAvailable&&!isPublic)announce('Le stockage local est bloqué ou illisible. La session sera temporaire.');
})();