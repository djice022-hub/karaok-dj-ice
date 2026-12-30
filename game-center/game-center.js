'use strict';
(()=> {
  const KEY='djice-game-center-v1', MAX_TEAMS=12, MAX_POINTS=999999, SPIN_MS=3800;
  const DEFAULTS=['Invente un pas de danse','Fais deviner un animal en le mimant','Cite trois villes en cinq secondes','Défi applaudissements','Fais une pose photo originale','Cite trois instruments de musique','Défi danse en duo','Fais rire ton équipe'];
  const COLORS=['#8b6541','#794878','#35686c','#9a524c','#657441','#915d88','#4c577e','#986c44','#78525d','#3c7972','#8c784b','#5b507d'];
  const $=id=>document.getElementById(id);
  const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=String(value);return n};
  const button=(label,cls,fn)=>{const n=el('button','button '+cls,label);n.type='button';n.onclick=fn;return n};
  const isPublic=new URLSearchParams(location.search).get('ecran')==='1';
  const base=()=>({event:'Soirée DJ ICE',mode:'home',challenges:[...DEFAULTS],teams:[],rotation:0,spinEnd:0,chosen:''});
  const validText=(s,max)=>typeof s==='string'?s.trim().slice(0,max):'';
  function sanitize(raw){
    const s=base();if(!raw||typeof raw!=='object')return s;
    s.event=validText(raw.event,60)||s.event;if(['home','wheel','scores','master-quiz','blind-test','karaoke','bingo','months','emoji','word'].includes(raw.mode))s.mode=raw.mode;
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
  let state=read();
  if(isPublic && new URLSearchParams(location.search).get('jeu')==='master-quiz')state.mode='master-quiz';
  let toastTimer, spinTimer, lastPage='', lastNames='', lastEvent='', lastRotation=null, lastTeams='';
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
  function wheelBusy(){return state.spinEnd>Date.now()}
  function renderWheel(){
    const disc=$('wheel-disc'),labels=$('wheel-labels'),sig=JSON.stringify(state.challenges),count=state.challenges.length,step=360/count;
    if(sig!==lastNames){
      let segments=state.challenges.map((_,i)=>COLORS[i]+' '+(i*step)+'deg '+((i+1)*step)+'deg');
      disc.style.background='conic-gradient('+segments.join(',')+')';
      labels.replaceChildren();
      state.challenges.forEach((name,i)=>{const lab=el('div','wheel-label'),title=el('span','',name);lab.title=name;lab.style.transform='translateY(-50%) rotate('+((i+.5)*step-90)+'deg)';lab.append(title);labels.append(lab)});
      $('challenge-input').value=state.challenges.join('\n');
      lastNames=sig;
    }
    const busy=wheelBusy(), changed=lastRotation!==state.rotation;
    if(changed){
      const seconds=Math.max(0,Math.min(SPIN_MS,state.spinEnd-Date.now()))/1000;
      disc.style.transition=lastRotation===null||seconds===0?'none':'transform '+seconds+'s cubic-bezier(.12,.65,.14,1)';
      disc.style.transform='rotate('+state.rotation+'deg)';
      lastRotation=state.rotation;
    }
    $('wheel-result').textContent=busy?'La roue tourne…':state.chosen||'À qui le tour ?';
    $('spin').disabled=busy;$('challenge-input').disabled=busy;$('default-challenges').disabled=busy;
    $('wheel-form').querySelector('[type=submit]').disabled=busy;
    clearTimeout(spinTimer);
    if(busy)spinTimer=setTimeout(renderWheel,Math.max(30,state.spinEnd-Date.now()+30));
  }
  function rankTeams(){return [...state.teams].sort((a,b)=>b.points-a.points)}
  function renderTeams(){
    const sig=JSON.stringify(state.teams);if(lastTeams===sig)return;lastTeams=sig;
    const list=$('leaderboard'), ctl=$('team-controls');list.replaceChildren();ctl.replaceChildren();
    if(!state.teams.length){$('reset-scores').disabled=true;list.append(el('div','empty',isPublic?'Classement en attente.':'Aucune équipe pour le moment. Ajoute une équipe pour commencer.'));return;}
    let currentRank=1,previousPoints=null;
    rankTeams().forEach((team,i)=>{
      if(previousPoints!==null&&team.points!==previousPoints)currentRank=i+1;previousPoints=team.points;
      const row=el('div','leader-row');const rank=el('span','rank',currentRank),name=el('strong','team-title',team.name),points=el('span','points',team.points);
      points.setAttribute('aria-label',team.points+' points');row.append(rank,name,points);list.append(row);
    });
    for(const team of state.teams){
      const card=el('div','team-control'),head=el('div','team-control-head'),actions=el('div','score-buttons');
      head.append(el('strong','',team.name),el('small','',team.points+' pts'));
      for(const delta of [1,5,10,-1]){const b=button(delta>0?'+'+delta:String(delta),delta>0?'secondary':'secondary',()=>changeScore(team.id,delta));b.setAttribute('aria-label',(delta>0?'Ajouter ':'Retirer ')+Math.abs(delta)+' point(s) à '+team.name);b.disabled=delta<0&&team.points===0;actions.append(b);}
      const remove=button('Retirer','danger',()=>{if(!confirm('Retirer '+team.name+' et ses points ?'))return;state.teams=state.teams.filter(t=>t.id!==team.id);write();});actions.append(remove);
      card.append(head,actions);ctl.append(card);
    }
    $('reset-scores').disabled=!state.teams.some(t=>t.points>0);
  }
  function render(){
    const active=isPublic?(state.mode==='home'?'welcome':state.mode):(['master-quiz','blind-test','karaoke','bingo','months','emoji','word'].includes(state.mode)?'home':state.mode);
    if(lastPage!==active){
      for(const id of ['home','wheel','scores','welcome','master-quiz','blind-test','karaoke','bingo','months','emoji','word']){const panel=$(id+'-panel');if(panel)panel.hidden=id!==active;}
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
      if(isPublic&&active==='bingo'){
        location.replace(new URL('bingo-musical/?projection=1&from=game-center&v=party1',location.href).href);
        lastPage=active;return;
      }
      if(isPublic&&['months','emoji','word'].includes(active)){
        location.replace(new URL('party-games/?game='+active+'&projection=1&from=game-center&v=party1',location.href).href);
        lastPage=active;return;
      }
      lastPage=active;
    }
    document.querySelectorAll('.nav-button[data-page]').forEach(n=>{const on=n.dataset.page===(['master-quiz','blind-test','karaoke','bingo','months','emoji','word'].includes(state.mode)?'home':state.mode);n.classList.toggle('active',on);n.setAttribute('aria-current',on?'page':'false');});
    if(lastEvent!==state.event){$('event-name').value=state.event;$('display-event').textContent=state.event;lastEvent=state.event;}
    renderWheel();renderTeams();
  }
  function changeScore(id,delta){const team=state.teams.find(t=>t.id===id);if(!team)return;team.points=Math.max(0,Math.min(MAX_POINTS,team.points+delta));write();}
  function startSpin(){
    if(wheelBusy()||isPublic)return;
    const n=state.challenges.length,step=360/n;
    const index=Math.floor(Math.random()*n);
    const target=((360-(index+.5)*step)%360+360)%360,prior=state.rotation%360;
    const shift=(target-prior+360)%360;
    state.rotation+=360*5+shift;
    if(state.rotation>9e7)state.rotation%=360;
    state.chosen=state.challenges[index];state.spinEnd=Date.now()+SPIN_MS;write();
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
    $('launch-bingo')?.addEventListener('click',()=>{state.mode='bingo';write();});
    for(const mode of ['months','emoji','word'])$('launch-'+mode)?.addEventListener('click',()=>{state.mode=mode;write();});
    $('open-display').addEventListener('click',()=>{
      const u=new URL(location.href);u.search='?ecran=1&v=party1';u.hash='';
      const opened=window.open(u.href,'djice-game-center-public');if(opened){try{opened.opener=null;opened.focus()}catch{}announce('Écran public ouvert. Place-le sur le vidéoprojecteur.');}else announce('Le navigateur a bloqué l’ouverture. Autorise les fenêtres de ce site.');
    });
    $('spin').addEventListener('click',startSpin);
    $('wheel-form').addEventListener('submit',e=>{
      e.preventDefault();if(wheelBusy())return;
      const lines=$('challenge-input').value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
      if(lines.length<2||lines.length>12||lines.some(x=>x.length>60)){$('wheel-form-status').textContent='Il faut de 2 à 12 défis, chacun de 60 caractères maximum.';return;}
      if(new Set(lines.map(x=>x.toLocaleLowerCase('fr-FR'))).size!==lines.length){$('wheel-form-status').textContent='Chaque défi doit être différent.';return;}
      state.challenges=lines;state.chosen='';state.rotation=0;state.spinEnd=0;write();$('wheel-form-status').textContent='Défis enregistrés sur cet appareil.';
    });
    $('default-challenges').addEventListener('click',()=>{if(wheelBusy()||!confirm('Remplacer la liste par les défis par défaut ?'))return;state.challenges=[...DEFAULTS];state.chosen='';state.rotation=0;state.spinEnd=0;lastNames='';write();$('wheel-form-status').textContent='Liste par défaut restaurée.';});
    $('team-form').addEventListener('submit',e=>{
      e.preventDefault();const field=$('team-name'),name=validText(field.value,35),status=$('team-status');
      if(!name){status.textContent='Indique un nom d’équipe.';return;}
      if(state.teams.length>=MAX_TEAMS){status.textContent='12 équipes maximum.';return;}
      if(state.teams.some(t=>t.name.toLocaleLowerCase('fr-FR')===name.toLocaleLowerCase('fr-FR'))){status.textContent='Cette équipe existe déjà.';return;}
      const id=typeof crypto!=='undefined'&&typeof crypto.randomUUID==='function'?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2);
      state.teams.push({id,name,points:0});field.value='';status.textContent='Équipe ajoutée.';write();field.focus();
    });
    $('reset-scores').addEventListener('click',()=>{if(!confirm('Remettre tous les scores à zéro sans supprimer les équipes ?'))return;state.teams.forEach(t=>t.points=0);write();announce('Tous les scores sont à zéro.');});
  }
  $('fullscreen').addEventListener('click',async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else announce('Le plein écran n’est pas disponible sur cet appareil.');}
    catch{announce('Plein écran non disponible. Tu peux aussi utiliser la touche F11.');}
  });
  document.addEventListener('fullscreenchange',()=>{const on=!!document.fullscreenElement;$('fullscreen').setAttribute('aria-label',on?'Quitter le plein écran':'Activer le plein écran');$('fullscreen').querySelector('.fs-label').textContent=on?'Quitter le plein écran':'Plein écran'});
  render();
  if(!storageAvailable&&!isPublic)announce('Le stockage local est bloqué ou illisible. La session sera temporaire.');
})();