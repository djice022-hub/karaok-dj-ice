'use strict';
(()=>{
const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search);
if(query.get('game')==='months'){
const retiredQuery=new URLSearchParams(location.search);
const retiredPublic=retiredQuery.get('projection')==='1';
try{const k='djice-game-center-v1',previous=JSON.parse(localStorage.getItem(k));if(previous&&['bingo','months'].includes(previous.mode)){const next={...previous,mode:'home'};localStorage.setItem(k,JSON.stringify(next));try{const c=new BroadcastChannel(k);c.postMessage(next);c.close();}catch{}}}catch{}
location.replace(new URL('../?'+(retiredPublic?'ecran=1&':'')+'v=trim1',location.href).href);
return;
}
const modes=['emoji','word'],game=modes.includes(query.get('game'))?query.get('game'):'emoji',isPublic=query.get('projection')==='1',fromHub=query.get('from')==='game-center';
const HUB='djice-game-center-v1',STATE='djice-party-'+game+'-public-v1',PREF='djice-party-'+game+'-host-v1';
const months=['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
const defaultMonths=[
['Janvier','Un objet bleu','Envoyer un message de bonne année aux hôtes.'],
['Février','Une serviette en papier propre','Faire un joli compliment aux hôtes.'],
['Mars','Un stylo prêté par un invité','Partager une bonne blague.'],
['Avril','Un objet en forme de cœur','Proposer un goûter ensemble.'],
['Mai','Une fleur en papier ou en tissu','Offrir un petit mot gentil.'],
['Juin','Une carte en papier','Organiser une balade si vous en avez envie.'],
['Juillet','Une photo souvenir de la soirée, avec accord','Envoyer une photo souvenir aux hôtes.'],
['Août','Un objet couleur or','Partager une idée de sortie.'],
['Septembre','Un mouchoir en papier neuf','Proposer un café ou un thé ensemble.'],
['Octobre','Un objet orange','Partager une anecdote amusante.'],
['Novembre','Un objet avec un motif à rayures','Envoyer un message pour prendre des nouvelles.'],
['Décembre','Un objet avec une étoile','Souhaiter de belles fêtes aux hôtes.']
];
const defaultEmoji=[
['Objets','🦷 🪥','Brosse à dents'],['Expressions','🐘 🧠','Une mémoire d’éléphant'],['Cuisine','🥔 🍟','Frites'],['Expressions','🐈 👅','Donner sa langue au chat'],['Métiers','👩‍🚒 🔥 🚒','Pompier'],['Nature','🌧️ ☀️ 🌈','Arc-en-ciel'],['Fêtes','🎂 🕯️ 🎁','Anniversaire'],['Cuisine','🍅 🧀 🍞','Pizza'],['Sports','🏃 🏁 🏅','Course à pied'],['Expressions','🦋 💓','Avoir des papillons dans le ventre'],['Cuisine','🍎 🥧','Tarte aux pommes'],['Voyage','🚂 🧳 🎫','Voyage en train'],['Métiers','👩‍🍳 🍲','Cuisinier'],['Loisirs','🎤 🎶 👏','Karaoké'],['Nature','🐝 🌼 🍯','Miel'],['Expressions','🐟 💧','Être comme un poisson dans l’eau'],['Cuisine','🌽 🍿 🎬','Pop-corn'],['Métiers','📸 💡 👰','Photographe'],['Nature','❄️ ⛄ 🥕','Bonhomme de neige'],['Sports','🏓 🏓','Tennis de table'],['Loisirs','🎲 🎲 🎯','Jeu de dés'],['Objets','⏰ 🛏️ 🌅','Réveil'],['Voyage','🗼 🥐 🇫🇷','Paris'],['Fêtes','💍 👰 🤵','Mariage'],['Expressions','🌙 ⭐ 😴','Faire de beaux rêves'],['Cuisine','🥞 🍯','Crêpes'],['Métiers','🎧 🎚️ 🎵','DJ'],['Culture','📚 🤫 🪑','Bibliothèque'],['Voyage','🏖️ ☀️ 🕶️','Vacances à la plage'],['Nature','🌱 💧 ☀️','Une plante qui pousse']
];
// DJ ICE : 20 énigmes supplémentaires, intégrées sans écraser les listes personnalisées.
const emojiPack20261230=[
["Expressions","🧑 ☁️ ☁️","Avoir la tête dans les nuages"],
["Cuisine","🍫 ☕ 🔥","Chocolat chaud"],
["Métiers","🐶 🐱 🩺","Vétérinaire"],
["Voyage","🗽 🍎 🏙️","New York"],
["Expressions","🧍 ⬇️ 🍎","Tomber dans les pommes"],
["Sports","🏀 ⛹️ 🏆","Basket-ball"],
["Fêtes","🌙 🍯 💍","Lune de miel"],
["Nature","🌋 🔥 🪨","Volcan"],
["Cuisine","🍓 🍦","Glace à la fraise"],
["Expressions","💧 ➡️ 🍷","Mettre de l'eau dans son vin"],
["Loisirs","⛺ 🌲 🔥","Camping"],
["Métiers","🦷 👨‍⚕️ 🪥","Dentiste"],
["Voyage","🇪🇬 🐪 🏜️","Égypte"],
["Expressions","⚡ ❤️","Coup de foudre"],
["Cuisine","🥕 🥔 🥣","Soupe de légumes"],
["Sports","✈️ 🪂","Parachutisme"],
["Fêtes","👩‍👧‍👦 💐 💝","Fête des mères"],
["Nature","☀️ 🌑 🌘","Éclipse solaire"],
["Expressions","🐔 🦷 ⏳","Quand les poules auront des dents"],
["Loisirs","🗺️ ❌ 💰","Chasse au trésor"]
];
defaultEmoji.push(...emojiPack20261230);
const defaultWords=[
['Musique','On le fait tourner pour diffuser une chanson.','VINYLE'],['Fête','Il accompagne souvent un anniversaire.','GÂTEAU'],['Objet','On s’en sert pour prendre une photo.','APPAREIL PHOTO'],['Nature','Il apparaît parfois après la pluie.','ARC-EN-CIEL'],['Cuisine','Une spécialité souvent garnie de fromage fondu.','PIZZA'],['Musique','Il règle les volumes de plusieurs sources sonores.','MIXEUR'],['Métier','Il fait danser les invités.','ANIMATEUR'],['Vacances','On la remplit avant de partir en voyage.','VALISE'],['Fête','On les gonfle pour décorer la salle.','BALLONS'],['Jeu','On le tient pour répondre le plus vite possible.','BUZZER'],['Nature','Elle brille la nuit dans le ciel.','ÉTOILE'],['Musique','On chante sur une piste instrumentale.','KARAOKÉ'],['Cuisine','Une pâtisserie fine que l’on retourne dans la poêle.','CRÊPE'],['Sport','On y envoie une balle à l’aide d’une raquette.','TENNIS'],['Fête','On le lance parfois pour célébrer les mariés.','CONFETTI'],['Objet','Il indique l’heure.','HORLOGE'],['Voyage','Un moyen de transport sur des rails.','TRAIN'],['Fête','Un moment unique à garder en mémoire.','SOUVENIR'],['Art','On y projette des films sur un grand écran.','CINÉMA'],['Musique','Instrument à cordes que l’on gratte.','GUITARE'],['Nature','Il est composé de flocons.','NEIGE'],['Cuisine','Il se boit souvent au petit déjeuner.','CHOCOLAT CHAUD'],['Fête','Elle réunit des amis autour de la musique.','SOIRÉE'],['Objet','Il permet de garder les mains libres au téléphone.','CASQUE'],['Loisirs','On la fait pour s’amuser sur la piste.','DANSE'],['Musique','Les personnes réunies chantent au même moment.','CHORALE'],['Cuisine','Le fruit vert et crémeux utilisé pour le guacamole.','AVOCAT'],['Nature','Un arbre dont les fruits sont des pommes.','POMMIER'],['Fête','Un ensemble de fleurs offert en cadeau.','BOUQUET'],['Loisirs','Une activité où l’on assemble des pièces.','PUZZLE']
];
// DJ ICE : vingt mots supplémentaires et leurs indices.
const wordPack20261230=[
["Musique","L’animateur parle dedans pour que sa voix soit entendue dans toute la salle.","MICROPHONE"],
["Nature","Une montagne qui peut cracher de la lave.","VOLCAN"],
["Cuisine","Une viennoiserie en forme de lune, souvent dégustée au petit déjeuner.","CROISSANT"],
["Sport","On avance dans l’eau à la force des bras et des jambes.","NATATION"],
["Objet","Elle permet de changer de chaîne sans se lever du canapé.","TÉLÉCOMMANDE"],
["Fête","On le célèbre chaque année à la date de sa naissance.","ANNIVERSAIRE"],
["Métier","Il prépare le pain et les viennoiseries très tôt le matin.","BOULANGER"],
["Voyage","Un document d’identité indispensable pour entrer dans de nombreux pays.","PASSEPORT"],
["Musique","Un instrument à vent en métal, très utilisé dans le jazz.","SAXOPHONE"],
["Loisirs","On lance une grosse boule pour faire tomber dix quilles.","BOWLING"],
["Nature","Avant de voler avec ses ailes colorées, il était une chenille.","PAPILLON"],
["Cuisine","Un plat italien composé de couches de pâtes, de sauce et de fromage.","LASAGNES"],
["Fête","Une cérémonie au cours de laquelle deux personnes s’unissent.","MARIAGE"],
["Voyage","Ce moyen de transport décolle d’une piste et traverse les nuages.","AVION"],
["Métier","Il fait des tours et donne l’illusion que l’impossible devient possible.","MAGICIEN"],
["Musique","On frappe cet instrument à percussion avec des baguettes ou les mains.","TAMBOUR"],
["Loisirs","On dort sous une tente au milieu de la nature.","CAMPING"],
["Sport","Le but est de faire passer le ballon dans un panier placé en hauteur.","BASKET-BALL"],
["Décoration","Suspendue au mur, elle peut être lumineuse ou composée de fanions.","GUIRLANDE"],
["Fête","Les invités posent devant elle et repartent avec une photo souvenir.","BORNE PHOTO"]
];
defaultWords.push(...wordPack20261230);
const configs={
months:{title:'Le jeu des 12 mois',titleHTML:'Le jeu des <em>12 mois.</em>',poster:'Le jeu des 12 mois',tag:'SUR PLACE · 12 MANCHES',desc:'Treize participants, douze défis et un grand gagnant.',welcome:'Retrouvez les objets, revenez à votre place et remportez la dernière manche !',art:'months',rules:[
['13','1. Choisissez les participants','Treize volontaires et douze chaises. À chaque manche, le DJ annonce un objet à retrouver dans la salle.'],
['⌕','2. Retrouvez l’objet','À votre rythme, trouvez l’objet demandé. Demandez toujours l’accord de la personne avant d’emprunter un objet.'],
['↳','3. Revenez vous asseoir','La personne qui reste debout est éliminée. Le DJ lui attribue le mois et un petit gage, puis retire une chaise.'],
['★','4. Le dernier remporte le jeu','Après douze manches, le dernier participant gagne. Les gages sont des propositions amusantes, toujours facultatives.']
],note:'On joue sans courir, sans se bousculer et sans prendre d’objets personnels sans autorisation.',bank:defaultMonths,duration:45,tip:'Installe 12 chaises pour 13 volontaires. Prévois des objets faciles et sans risque. Conserve les objets des invités avec leur accord et propose les gages sans obligation.'},
emoji:{title:'Quiz des emojis',titleHTML:'Quiz des <em>emojis.</em>',poster:'Quiz des emojis',tag:'QUIZ · ÉQUIPES',desc:'Devine les expressions, métiers, objets et lieux à partir des emojis.',welcome:'Observez les emojis, trouvez ce qu’ils représentent et marquez des points !',art:'emojis',rules:[
['☺','1. Formez vos équipes','Choisissez un nom d’équipe. Le DJ affiche une série d’emojis et, si nécessaire, sa catégorie.'],
['🔍','2. Déchiffrez les emojis','Les emojis forment une expression, un objet, un lieu ou une autre idée. Réfléchissez ensemble avant de répondre.'],
['⏱','3. Répondez avant la fin','Le DJ lance le chronomètre. L’équipe qui trouve la bonne réponse reçoit un point après validation.'],
['★','4. Remportez la partie','Les scores sont affichés au fil des manches. L’équipe avec le plus de points gagne. En cas d’égalité, le DJ peut proposer une question supplémentaire.']
],note:'Écoutez les réponses des autres et laissez le DJ valider chaque point.',bank:defaultEmoji,duration:25,tip:'Alterner les catégories entretient le rythme. Tu peux modifier les questions ou créer tes propres indices emoji avant la partie.'},
word:{title:'Le Mot mystère',titleHTML:'Le Mot <em>mystère.</em>',poster:'Le Mot mystère',tag:'MOTS · ÉQUIPES',desc:'Fais découvrir les lettres, utilise les indices et trouve le mot caché.',welcome:'Des lettres cachées, un indice… Trouvez le mot avant les autres équipes !',art:'word',rules:[
['?','1. Découvrez l’indice','Le DJ affiche un indice, une catégorie et le nombre de lettres. Les espaces et tirets sont déjà visibles.'],
['A','2. Proposez une lettre','À tour de rôle, proposez une lettre. Si elle est présente, toutes ses occurrences s’affichent. Les accents ne changent pas la lettre.'],
['⏱','3. Devinez le mot','Vous pouvez proposer le mot complet à tout moment. Attention au chronomètre : le DJ décide de la fin de la manche.'],
['★','4. Marquez des points','Un mot trouvé vaut un point pour l’équipe qui le découvre. Le DJ révèle ensuite le mot et lance la manche suivante.']
],note:'Les mauvaises lettres sont affichées. À toi de trouver le mot avant la révélation !',bank:defaultWords,duration:40,tip:'Les mots composés sont possibles. Les accents sont ignorés pour la recherche de lettres, mais conservés à l’affichage. Le DJ arbitre les propositions à voix haute.'}
};
const cfg=configs[game],isMonths=game==='months',isEmoji=game==='emoji',isWord=game==='word';
const clean=(s,max=120)=>typeof s==='string'?s.trim().slice(0,max):'';
const N=(v,min,max,f)=>Number.isFinite(Number(v))&&v!==''?Math.max(min,Math.min(max,Math.round(Number(v)))):f;
const node=(tag,cls='',txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=String(txt);return x;};
const makeButton=(txt,fn,cls='button small')=>{const b=node('button',cls,txt);b.type='button';b.addEventListener('click',fn);return b;};
const get=(key,fallback=null)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
const save=(key,v)=>{try{localStorage.setItem(key,JSON.stringify(v));return true;}catch{return false;}};
const channel=name=>{try{return new BroadcastChannel(name);}catch{return null;}};
const bus=channel(STATE),hub=channel(HUB);
const send=(c,data)=>{try{c?.postMessage(data);}catch{}};
const baseNames=()=>isMonths?Array.from({length:13},(_,i)=>'Joueur '+(i+1)):['Équipe A','Équipe B'];
const bankCopy=()=>cfg.bank.map(x=>[...x]);
const fold=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/Œ/g,'OE').replace(/œ/g,'oe').toUpperCase();
const alpha='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const lettersOf=s=>[...fold(s)].filter(c=>alpha.includes(c));
const parsedBank=raw=>{if(!Array.isArray(raw))return null;const arr=raw.map(x=>Array.isArray(x)?[clean(x[0],60),clean(x[1],160),clean(x[2],isMonths?180:isWord?40:100)]:[]);if(arr.length<(isMonths?12:2)||arr.length>(isMonths?12:100)||arr.some(x=>x.length!==3||x.some(y=>!y)))return null;if(isWord&&arr.some(x=>lettersOf(x[2]).length<2||!/^[-'’ A-Za-zÀ-ÖØ-öø-ÿŒœ]+$/u.test(x[2])))return null;return arr.map((x,i)=>isMonths?[months[i],x[1],x[2]]:isWord?[x[0],x[1],x[2].toLocaleUpperCase('fr')]:x);};
const parsedNames=raw=>{if(!Array.isArray(raw))return null;const a=raw.map(s=>clean(s,35));if(a.some(s=>!s)||new Set(a.map(s=>s.toLocaleLowerCase('fr'))).size!==a.length)return null;return isMonths?(a.length===13?a:null):(a.length>=2&&a.length<=6?a:null);};
const readHubEvent=()=>clean(get(HUB)?.event,60)||'Soirée DJ ICE';
// Rétablir les 50 énigmes, y compris pour les appareils qui avaient reçu la liste à 48.
const restoredEmojiQuestions = [["Expressions","🧍 ⬇️ 🍎","Tomber dans les pommes"],["Nature","☀️ 🌑 🌘","Éclipse solaire"]];
function installEmojiPack(r){
 if(!isEmoji||r.order.length)return;
 const key=x=>fold(x[2]).trim().replace(/[.!?]+$/, '').trim();
 const merge=questions=>{
  const known=new Set(r.bank.map(key));
  const additions=questions.filter(row=>!known.has(key(row))).slice(0,Math.max(0,100-r.bank.length));
  r.bank=[...r.bank,...additions.map(row=>[...row])];
 };
 if(!r.emojiPack20261230Installed){
  merge(emojiPack20261230);
  r.emojiPack20261230Installed=true;
 }
 if(!r.emojiBank50Applied){
  const restoredKeys=new Set(restoredEmojiQuestions.map(key));
  const formerDefault=defaultEmoji.filter(row=>!restoredKeys.has(key(row)));
  if(JSON.stringify(r.bank)===JSON.stringify(formerDefault))r.bank=bankCopy();
  else merge(restoredEmojiQuestions);
  r.emojiBank50Applied=true;
 }
}
function installWordPack(r){
 if(!isWord||r.order.length||r.wordPack20261230Applied)return;
 const key=x=>fold(x[2]).trim();
 const known=new Set(r.bank.map(key));
 const additions=wordPack20261230.filter(row=>!known.has(key(row))).slice(0,Math.max(0,100-r.bank.length));
 r.bank=[...r.bank,...additions.map(row=>[...row])];
 r.wordPack20261230Applied=true;
}
function installQuestionPacks(r){
 installEmojiPack(r);
 installWordPack(r);
}
function initial(){return {event:readHubEvent(),bank:bankCopy(),names:baseNames(),duration:cfg.duration,shuffle:false,order:[],index:0,phase:'ready',remaining:cfg.duration*1000,until:0,letters:[],wrong:[],points:baseNames().map(()=>0),eliminated:[],awarded:[],view:'welcome',stamp:0};}
function restore(){const d=get(PREF),r=initial();if(!d||typeof d!=='object'){installQuestionPacks(r);return r;}if(isEmoji){r.emojiPack20261230Installed=d.emojiPack20261230Installed===true;r.emojiBank50Applied=d.emojiBank50Applied===true;}if(isWord)r.wordPack20261230Applied=d.wordPack20261230Applied===true;r.event=clean(d.event,60)||r.event;r.bank=parsedBank(d.bank)||r.bank;r.names=parsedNames(d.names)||r.names;r.duration=N(d.duration,10,180,cfg.duration);r.shuffle=!isMonths&&d.shuffle===true;r.remaining=r.duration*1000;if(Array.isArray(d.order)&&d.order.length===r.bank.length&&new Set(d.order).size===r.bank.length&&d.order.every(i=>Number.isInteger(i)&&i>=0&&i<r.bank.length)){
r.order=d.order;r.index=N(d.index,0,r.order.length-1,0);r.phase=['ready','playing','paused','timeup','revealed','finished'].includes(d.phase)?d.phase:'ready';r.until=N(d.until,0,Date.now()+180000,0);r.remaining=N(d.remaining,0,r.duration*1000,r.duration*1000);if(r.phase==='playing'){r.remaining=Math.max(0,Math.min(r.duration*1000,r.until-Date.now()));r.phase=r.remaining?'paused':'timeup';r.until=0;}
r.letters=Array.isArray(d.letters)?[...new Set(d.letters.filter(x=>typeof x==='string'&&x.length===1&&alpha.includes(x)))]:[];r.wrong=Array.isArray(d.wrong)?[...new Set(d.wrong.filter(x=>typeof x==='string'&&x.length===1&&alpha.includes(x)))]:[];
r.points=r.names.map((_,i)=>N(d.points?.[i],0,999,0));r.awarded=Array.isArray(d.awarded)?[...new Set(d.awarded.filter(i=>Number.isInteger(i)&&i>=0&&i<r.order.length))]:[];
if(isMonths&&Array.isArray(d.eliminated)){const seen=new Set();r.eliminated=d.eliminated.filter((x,i)=>x&&Number.isInteger(x.player)&&x.player>=0&&x.player<13&&!seen.has(x.player)&&x.round===i&&(seen.add(x.player)||true)).slice(0,12);if(r.eliminated.length!==r.index+(r.phase==='revealed'||r.phase==='finished'?1:0)){r.order=[];r.index=0;r.phase='ready';r.eliminated=[];r.remaining=r.duration*1000;}}
}
r.view=['welcome','rules','game','final'].includes(d.view)?d.view:'welcome';r.stamp=N(d.stamp,0,Date.now()+60000,0);installQuestionPacks(r);return r;}
let s=isPublic?null:restore();
if(s&&fromHub)s.event=readHubEvent();
if(s&&fromHub)window.DJICEBridge?.apply(game,preset=>{const names=preset.map(t=>t.name),extra=s.names.slice(2);if(extra.some(x=>names.some(y=>x.toLowerCase()===y.toLowerCase())))return false;s.names=[...names,...extra];});
let pub=get(STATE)||{event:readHubEvent(),view:'welcome',phase:'ready',duration:cfg.duration,remaining:cfg.duration*1000,until:0,index:0,total:cfg.bank.length,stamp:0};
let selectedTab='play',lastPublicSig='',lastPublicTimer='',storageOK=true;
const current=()=>s.bank[s.order[s.index]??s.index]||s.bank[0];
const active=()=>s.names.map((name,i)=>({name,i})).filter(x=>!s.eliminated.some(e=>e.player===x.i));
const remaining=()=>s.phase==='playing'?Math.max(0,Math.min(s.duration*1000,s.until-Date.now())):s.remaining;
const lock=()=>s.order.length>0;
const canShow=()=>s.phase!=='ready'&&s.phase!=='finished';
const monthResult=()=>isMonths?s.eliminated.find(e=>e.round===s.index):null;
function publicData(){const r=current(),visible=canShow()||s.phase==='finished',revealed=s.phase==='revealed'||s.phase==='finished',res=monthResult();s.stamp=Math.max(Date.now(),s.stamp+1);return {game,event:s.event,view:s.view,phase:s.phase,index:s.index,total:s.bank.length,duration:s.duration,remaining:s.remaining,until:s.until,category:visible?r[0]:'',prompt:visible?r[1]:'',answer:revealed&&!isMonths?r[2]:'',word:isWord&&visible?maskedWord(r[2],s.letters,revealed):null,wrong:isWord?s.wrong:[],roundResult:res?{name:s.names[res.player],task:r[2],month:r[0]}:null,names:s.names,points:s.points,eliminated:isMonths?s.eliminated.map(e=>({name:s.names[e.player],month:s.bank[s.order[e.round]??e.round][0],task:s.bank[s.order[e.round]??e.round][2]})):[],stamp:s.stamp};}
function maskedWord(word,guessed,revealed){return [...word].map(c=>{const f=fold(c),letter=lettersOf(c).length>0;return {type:c===' '?'space':letter?'letter':'punct',char:!letter||revealed||[...f].every(x=>guessed.includes(x))?c:null};});}
function status(msg='',kind=''){$('status').textContent=msg;$('status').className='status '+kind;}
function notify(id,msg='',kind=''){$(id).textContent=msg;$(id).className='status '+kind;}
function hubMode(mode){const d=get(HUB)||{};const next={...d,event:s?.event||clean(d.event,60)||'Soirée DJ ICE',mode};save(HUB,next);send(hub,next);}
function goBack(e){e?.preventDefault();hubMode('home');location.href='../?v=trim1';}
function exitPublic(d){if(window.DJICEBridge?.embedded||!isPublic||!fromHub||!d||d.mode===game)return;if(['home','wheel','scores','master-quiz','blind-test','karaoke','bingo',...modes].includes(d.mode)){location.replace(new URL('../?ecran=1&v=trim1',location.href).href);}}
function publish(){const data=publicData();storageOK=save(PREF,s)&&save(STATE,data);send(bus,{kind:'state',data});renderHost();if(!storageOK&&!bus)status('La sauvegarde locale est indisponible. Garde cette page ouverte.','error');}
function setView(v){if(['welcome','rules','game','final'].includes(v)){s.view=v;publish();}}
function shuffleArray(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function begin(){if(s.phase==='finished'||s.phase==='revealed')return;if(!lock()){s.order=s.bank.map((_,i)=>i);if(s.shuffle&&!isMonths)shuffleArray(s.order);}if(s.phase==='ready'){s.remaining=s.duration*1000;s.letters=[];s.wrong=[];}if(s.phase==='timeup'){s.remaining=s.duration*1000;}if(s.phase==='playing')return;s.until=Date.now()+s.remaining;s.phase='playing';s.view='game';status(isMonths?'Annonce l’objet à retrouver.':'La manche est lancée.','ok');publish();}
function pause(){if(s.phase==='playing'){s.remaining=remaining();s.until=0;s.phase=s.remaining?'paused':'timeup';publish();status('Chronomètre arrêté.');}else if(s.phase==='paused'){begin();}}
function finishTime(){if(s.phase!=='playing')return;s.remaining=0;s.until=0;s.phase='timeup';publish();status(isMonths?'Temps écoulé : choisis le participant éliminé.':'Temps écoulé. Révèle la réponse quand tu es prêt.');}
function reveal(){if(!lock()||!canShow()||s.phase==='revealed')return;if(isMonths){if(s.phase==='playing'){s.remaining=remaining();s.until=0;}s.phase='timeup';s.view='game';status('Sélectionne le participant qui reste debout.');publish();return;}s.remaining=0;s.until=0;s.phase='revealed';s.view='game';status('Réponse révélée. Attribue le point à l’équipe gagnante.','ok');publish();}
function nextRound(){if(s.phase!=='revealed')return;if(s.index>=s.bank.length-1){s.phase='finished';s.view='final';s.remaining=0;s.until=0;status('Partie terminée !','ok');publish();return;}s.index++;s.phase='ready';s.view='game';s.remaining=s.duration*1000;s.until=0;s.letters=[];s.wrong=[];status('Prêt pour la manche suivante.');publish();}
function assignMonth(i){if(!isMonths||!s.order.length||s.phase==='ready'||s.phase==='revealed'||s.phase==='finished'||!active().some(x=>x.i===i))return;if(s.eliminated.length!==s.index)return;s.eliminated.push({player:i,round:s.index});s.phase='revealed';s.remaining=0;s.until=0;s.view='game';status(s.names[i]+' reçoit le mois de '+current()[0]+'.','ok');publish();}
function award(i){if(isMonths||s.phase!=='revealed'||s.awarded.includes(s.index)||!Number.isInteger(i)||i<0||i>=s.names.length)return;s.points[i]=Math.min(999,s.points[i]+1);s.awarded.push(s.index);status('Point attribué à '+s.names[i]+'.','ok');publish();}
function adjust(i,delta){if(isMonths||!s.names[i])return;s.points[i]=Math.max(0,Math.min(999,s.points[i]+delta));publish();}
function guess(letter){if(!isWord||!lock()||!canShow()||s.phase==='revealed'||s.letters.includes(letter)||s.wrong.includes(letter)||!alpha.includes(letter))return;const all=lettersOf(current()[2]);if(all.includes(letter)){s.letters.push(letter);if(all.every(c=>s.letters.includes(c))){s.phase='revealed';s.remaining=0;s.until=0;status('Mot complet ! Attribue le point à l’équipe qui a trouvé.','ok');}else status('La lettre '+letter+' est présente.','ok');}else{s.wrong.push(letter);status('La lettre '+letter+' n’est pas présente.');}s.view='game';publish();}
function reset(){if(!confirm('Recommencer cette partie ? Les noms, questions et réglages seront conservés. Les scores et la progression seront remis à zéro.'))return;s.order=[];installQuestionPacks(s);s.index=0;s.phase='ready';s.remaining=s.duration*1000;s.until=0;s.letters=[];s.wrong=[];s.points=s.names.map(()=>0);s.eliminated=[];s.awarded=[];s.view='welcome';status('Nouvelle partie prête.','ok');publish();fillSettings();}
function wordBoard(data){const board=node('div','word-board');let group=node('div','word-group');for(const t of Array.isArray(data)?data:[]){if(t?.type==='space'){if(group.childElementCount)board.append(group);board.append(node('span','word-gap'));group=node('div','word-group');continue;}if(!t||!['letter','punct'].includes(t.type))continue;const tile=node('span','word-tile'+(t.type==='punct'?' punct':!t.char?' hidden-letter':''),t.char||'·');group.append(tile);}if(group.childElementCount)board.append(group);return board;}
function metric(label,value){const x=node('div','metric');x.append(node('small','',label),node('strong','',value));return x;}
function fillSelect(sel,options){const before=sel.value;sel.replaceChildren();for(const x of options){const o=node('option','',x.name);o.value=x.i;sel.append(o);}if(options.some(x=>String(x.i)===before))sel.value=before;}
function showNames(){const list=$('roster');list.replaceChildren();const l=node('div','roster-list');s.names.forEach((name,i)=>{const e=s.eliminated.find(e=>e.player===i),p=node('div','person'+(e?' out':''));window.DJICEBridge?.paint(p,name,i);p.append(node('span','',name));if(isMonths)p.append(node('strong','',e?months[e.round]:'En jeu'));else{const controls=node('div','mini-actions');controls.append(makeButton('−',()=>adjust(i,-1)),node('strong','',s.points[i]),makeButton('+',()=>adjust(i,1)));controls.firstElementChild.setAttribute('aria-label','Retirer un point à '+name);controls.lastElementChild.setAttribute('aria-label','Ajouter un point à '+name);p.append(controls);}l.append(p);});list.append(l);}
function renderMonthHistory(){const el=$('history');el.replaceChildren();if(!s.eliminated.length){el.append(node('div','empty','Aucun mois attribué.'));return;}const l=node('div','history-list');s.eliminated.forEach(e=>{const p=node('div','history-entry'),r=s.bank[s.order[e.round]];const col=node('div');col.append(node('strong','',r[0]+' · '+s.names[e.player]),node('p','muted',r[2]));p.append(col);l.append(p);});el.append(l);}
function renderSpecial(){const el=$('special-controls');el.replaceChildren();if(!isWord)return;const kb=node('div','keyboard');for(const letter of alpha){const b=makeButton(letter,()=>guess(letter),'button');b.disabled=!lock()||!canShow()||s.phase==='revealed'||s.letters.includes(letter)||s.wrong.includes(letter);if(s.letters.includes(letter))b.classList.add('hit');if(s.wrong.includes(letter))b.classList.add('miss');kb.append(b);}el.append(kb);if(s.wrong.length)el.append(node('p','hint','Lettres absentes : '+s.wrong.join(' · ')));}
function setupResult(){const el=$('result-controls');el.replaceChildren();const row=node('form','assign-row');const sel=node('select');sel.id=isMonths?'eliminated-player':'award-team';sel.setAttribute('aria-label',isMonths?'Participant éliminé':'Équipe gagnante');fillSelect(sel,isMonths?active():s.names.map((name,i)=>({name,i})));const button=node('button','button gold',isMonths?'Attribuer le mois':'Attribuer +1 point');button.type='submit';button.id=isMonths?'assign-month':'award-point';row.append(sel,button);row.onsubmit=e=>{e.preventDefault();if(isMonths)assignMonth(Number(sel.value));else award(Number(sel.value));};el.append(row);}
function renderResult(){const sel=$(isMonths?'eliminated-player':'award-team'),button=$(isMonths?'assign-month':'award-point');fillSelect(sel,isMonths?active():s.names.map((name,i)=>({name,i})));const allowed=isMonths?lock()&&canShow()&&s.phase!=='revealed'&&s.eliminated.length===s.index:s.phase==='revealed'&&!s.awarded.includes(s.index);sel.disabled=button.disabled=!allowed;if(isMonths)renderMonthHistory();else{$('history').replaceChildren(node('p','hint',s.awarded.includes(s.index)?'Point déjà attribué pour cette manche.':'Un point maximum par manche. Les scores peuvent être corrigés à droite.'));}}
function phaseLabel(phase){return ({ready:'EN ATTENTE',playing:'EN COURS',paused:'PAUSE',timeup:'TEMPS ÉCOULÉ',revealed:'RÉVÉLÉ',finished:'TERMINÉ'})[phase]||'EN ATTENTE';}
function tickHost(){const ms=remaining(),clock=$('clock');clock.textContent=s.phase==='ready'?'—':Math.ceil(ms/1000);$('progress').style.width=(s.phase==='ready'?100:Math.max(0,Math.min(100,ms/(s.duration*1000)*100)))+'%';if(s.phase==='playing'&&ms===0)finishTime();}
function renderHost(){const r=current(),revealed=s.phase==='revealed'||s.phase==='finished';$('metrics').replaceChildren(metric('Manche',Math.min(s.index+1,s.bank.length)+' / '+s.bank.length),metric(isMonths?'Participants en jeu':'Équipes',isMonths?active().length:s.names.length),metric(isMonths?'Mois attribués':'Points attribués',isMonths?s.eliminated.length:s.points.reduce((a,b)=>a+b,0)));
$('phase').textContent=phaseLabel(s.phase);$('round-label').textContent='MANCHE '+(s.index+1)+' / '+s.bank.length;$('category').textContent=r[0];const prompt=$('prompt');prompt.className=isEmoji?'emoji-clue':'';prompt.replaceChildren();if(isWord){prompt.append(wordBoard(maskedWord(r[2],s.letters,revealed)));prompt.append(node('p','muted',r[1]));}else prompt.textContent=r[1];const answer=$('host-answer');answer.replaceChildren(node('span','',isMonths?'Gage prévu : ':isWord?'Mot à trouver : ':'Réponse : '),node('strong','',r[2]));
$('start').disabled=['playing','revealed','finished'].includes(s.phase);$('start').textContent=s.phase==='paused'?'▶ Reprendre':s.phase==='timeup'?'▶ Relancer le chrono':'▶ Lancer la manche';$('pause').disabled=!['playing','paused'].includes(s.phase);$('pause').textContent=s.phase==='paused'?'Reprendre':'Pause';$('reveal').disabled=!lock()||!canShow()||s.phase==='revealed'||(isMonths&&s.phase==='timeup');$('reveal').textContent=isMonths?'Arrêter le chrono':isWord?'Révéler le mot':'Révéler la réponse';$('next').disabled=s.phase!=='revealed';$('next').textContent=s.index===s.bank.length-1?'Afficher les résultats →':'Suivante →';$('reset').disabled=!lock()&&!s.points.some(Boolean);
document.querySelectorAll('[data-view]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.view===s.view)));for(const id of ['bank-input','save-bank','default-bank','names','duration','shuffle','save-settings'])$(id).disabled=lock();renderSpecial();renderResult();showNames();tickHost();}
function fillSettings(){const rows=s.bank.map(x=>isMonths?x.slice(1).join(' | '):x.join(' | '));$('bank-input').value=rows.join('\n');$('names').value=s.names.join('\n');$('duration').value=s.duration;$('shuffle').checked=s.shuffle;}
function parseBankText(){const rows=$('bank-input').value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).map(x=>x.split('|').map(v=>v.trim()));return parsedBank(isMonths?rows.map((x,i)=>x.length===2?[months[i],...x]:[]):rows);}
function setTab(tab){selectedTab=tab;$('play-tab').hidden=tab!=='play';$('prepare-tab').hidden=tab!=='prepare';document.querySelectorAll('[data-tab]').forEach(x=>{x.classList.toggle('active',x.dataset.tab===tab);x.setAttribute('aria-pressed',String(x.dataset.tab===tab));});if(tab==='prepare'){fillSettings();notify('bank-status',lock()?'Recommence la partie pour modifier la liste.':'');notify('settings-status',lock()?'Recommence la partie pour modifier les réglages.':'');}}
function fullscreen(){if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.().catch(()=>{});}
function openPublic(){if(window.DJICEBridge?.open()){publish();return;}publish();hubMode(game);const u=new URL(location.href);u.search='?game='+game+'&projection=1&from=game-center&v=party3';u.hash='';const w=window.open(u.href,'djice-game-center-public');if(w){try{w.opener=null;w.focus();}catch{}status('Écran public ouvert. Place la fenêtre sur le vidéoprojecteur.','ok');}else status('Autorise les fenêtres de ce site dans le navigateur.','error');}
function art(){const v=$('welcome-art');const grid=node('div','poster-'+cfg.art);if(isMonths){months.forEach((m,i)=>{const a=node('span');a.append(node('b','',String(i+1).padStart(2,'0')),node('small','',m==='Juin'?'Juin':m==='Juillet'?'Juil':m.slice(0,3)));grid.append(a);});}else if(isEmoji){['🎤','🧠','🎉','🔍'].forEach(x=>grid.append(node('span','',x)));}else ['M','?','T','?','I','C','E','?','★'].forEach(x=>grid.append(node('span','',x)));v.append(grid);}
function initPublic(){document.title=cfg.title+' · Écran public DJ ICE';$('public').hidden=false;$('welcome-title').textContent=cfg.poster;$('welcome-desc').textContent=cfg.welcome;$('rules-game').textContent=cfg.title+' DJ ICE';$('rule-note').textContent=cfg.note;for(const [icon,title,desc] of cfg.rules){const card=node('article','rule'),copy=node('div');copy.append(node('h3','',title),node('p','',desc));card.append(node('span','rule-icon',icon),copy);$('rule-grid').append(card);}art();$('public-full').onclick=fullscreen;renderPublic(true);if(fromHub)exitPublic(get(HUB));if(bus){bus.onmessage=e=>{if(e.data?.kind==='state')acceptPublic(e.data.data);};send(bus,{kind:'request'});}if(hub)hub.onmessage=e=>exitPublic(e.data);window.addEventListener('storage',e=>{if(e.key===STATE)acceptPublic(get(STATE));if(e.key===HUB)exitPublic(get(HUB));});setInterval(()=>{if(!bus){acceptPublic(get(STATE));if(fromHub)exitPublic(get(HUB));}tickPublic();},160);}
function acceptPublic(d){if(!d||d.game!==game||!Number.isFinite(d.stamp)||d.stamp<(pub.stamp||0))return;pub=d;renderPublic();}
function pubRoster(d){const e=$('public-roster');e.replaceChildren();if(isMonths){const n=(d.names||baseNames()).length-(d.eliminated?.length||0);const a=node('div','public-person');a.append(node('span','','Participants encore en jeu'),node('b','',n));e.append(a);}else{(d.names||baseNames()).forEach((name,i)=>{const a=node('div','public-person');window.DJICEBridge?.paint(a,name,i);a.append(node('span','',name),node('b','',N(d.points?.[i],0,999,0)));e.append(a);});}}
function finalRender(d){const res=$('final-results');res.replaceChildren();if(isMonths){const done=(d.eliminated||[]).length===12,remainingNames=(d.names||baseNames()).filter(n=>!(d.eliminated||[]).some(e=>e.name===n));$('winner-title').textContent=done?'Félicitations !':'Les résultats';$('winner-subtitle').textContent=done?(remainingNames[0]||'')+' remporte le jeu !':remainingNames.length+' participant(s) encore en jeu';(d.eliminated||[]).forEach(e=>{const r=node('div','final-result');r.append(node('b','',e.month+' · '+e.name),node('span','',e.task));res.append(r);});}else{const ranked=(d.names||baseNames()).map((name,i)=>({name,points:N(d.points?.[i],0,999,0)})).sort((a,b)=>b.points-a.points);const winners=ranked.filter(x=>x.points===ranked[0]?.points);$('winner-title').textContent=d.phase==='finished'?'Bravo !':'Classement';$('winner-subtitle').textContent=winners.length===1?winners[0].name+' · '+winners[0].points+' point(s)':'Égalité · '+winners.map(x=>x.name).join(' et ');ranked.forEach((x,i)=>{const r=node('div','final-result');window.DJICEBridge?.paint(r,x.name);r.append(node('b','',x.name),node('span','',x.points+' point(s)'));res.append(r);});}}
function tickPublic(){const d=pub,duration=N(d.duration,10,180,cfg.duration),ms=d.phase==='playing'?Math.max(0,Math.min(duration*1000,N(d.until,0,Date.now()+180000,0)-Date.now())):N(d.remaining,0,duration*1000,duration*1000);const value=d.phase==='ready'?'—':String(Math.ceil(ms/1000));if(value!==lastPublicTimer){$('public-clock').textContent=value;lastPublicTimer=value;}$('public-progress').style.width=(d.phase==='ready'?100:ms/(duration*1000)*100)+'%';if(d.phase==='playing'&&ms===0)$('pub-phase').textContent='TEMPS ÉCOULÉ';}
function renderPublic(force=false){const d=pub,sig=JSON.stringify(d);if(!force&&sig===lastPublicSig)return;lastPublicSig=sig;const view=['welcome','rules','game','final'].includes(d.view)?d.view:'welcome';for(const v of ['welcome','rules','game','final'])$('pub-'+v).hidden=v!==view;$('welcome-event').textContent=clean(d.event,60)||'Soirée DJ ICE';$('pub-event').textContent=(clean(d.event,60)||'DJ ICE')+' · '+cfg.title;$('pub-round').textContent='Manche '+(N(d.index,0,99,0)+1)+' / '+N(d.total,1,100,cfg.bank.length);$('pub-phase').textContent=phaseLabel(d.phase);
const p=$('pub-prompt'),sub=$('pub-subtitle');p.className='';p.replaceChildren();$('pub-category').textContent=d.phase==='ready'?'À VOUS DE JOUER':clean(d.category,60);sub.textContent='';
if(d.phase==='ready'){p.textContent='Préparez-vous !';sub.textContent=isMonths?'Attendez le signal du DJ.':'La prochaine question arrive.';}
else if(isMonths){p.textContent=clean(d.prompt,160)||'Retrouvez l’objet !';sub.textContent=d.roundResult?'Bravo, la manche est terminée.':'Retrouvez l’objet demandé, sans courir.';}
else if(isWord){p.append(wordBoard(d.word));sub.textContent=(d.phase==='revealed'||d.phase==='finished')?('Réponse : '+clean(d.answer,40)):clean(d.prompt,160);}
else{p.className='emoji-clue';p.textContent=clean(d.prompt,160)||'?';sub.textContent=(d.phase==='revealed'||d.phase==='finished')?('Réponse : '+clean(d.answer,100)):'Quel est le mot ou l’idée représentée ?';}
const results=$('public-results');results.replaceChildren();if(isMonths&&d.roundResult)results.append(node('div','public-callout',d.roundResult.name+' · '+d.roundResult.month+' — '+d.roundResult.task));if(isWord&&d.wrong?.length)results.append(node('p','public-callout','Lettres absentes : '+d.wrong.join(' · ')));pubRoster(d);finalRender(d);tickPublic();}
function initHost(){document.title=cfg.title+' | DJ ICE Game Center';$('host').hidden=false;$('brand-game').textContent=cfg.title.toUpperCase()+' · RÉGIE';$('host-title').innerHTML=cfg.titleHTML;$('host-desc').textContent=cfg.desc;$('stage-heading').textContent=isMonths?'Défi du mois':isEmoji?'Question emoji':'Mot à découvrir';$('stage-subtitle').textContent=isMonths?'Lance le chronomètre puis attribue le mois au participant éliminé.':isEmoji?'Affiche les indices, révèle la réponse et valide le point.':'Clique sur les lettres proposées ou révèle le mot.';$('result-heading').textContent=isMonths?'Attribuer un mois':'Attribuer le point';$('result-description').textContent=isMonths?'Sélectionne le participant éliminé à cette manche.':'Choisis l’équipe qui a trouvé la bonne réponse.';$('roster-heading').textContent=isMonths?'Participants':'Classement';$('roster-desc').textContent=isMonths?'Les joueurs éliminés reçoivent leur mois.':'Corrige les points si nécessaire.';$('bank-heading').textContent=isMonths?'Objets et gages des 12 mois':isEmoji?'Questions emoji':'Mots et indices';$('bank-help').textContent=isMonths?'Une ligne par mois, de janvier à décembre. Tu peux personnaliser les douze défis.':'Une question par ligne. Ajoute, supprime ou modifie les questions avant de commencer.';$('bank-label').textContent=isMonths?'Objet | Gage':isEmoji?'Catégorie | Emojis | Réponse':'Catégorie | Indice | Mot';$('bank-example').textContent=isMonths?'Exemple : Un objet bleu | Envoyer un message aux hôtes':isEmoji?'Exemple : Nature | 🌧️ ☀️ 🌈 | Arc-en-ciel':'Exemple : Fête | On souffle dessus au dessert. | BOUGIE';$('names-label').textContent=isMonths?'Les 13 participants (un nom par ligne)':'Noms des équipes (un par ligne)';$('names-help').textContent=isMonths?'13 participants pour 12 manches : le dernier gagne.':'Entre 2 et 6 équipes. Les noms doivent être différents.';$('shuffle-label').hidden=isMonths;$('tip').textContent=cfg.tip;$('event-name').value=s.event;setupResult();fillSettings();
$('start').onclick=begin;$('pause').onclick=pause;$('reveal').onclick=reveal;$('next').onclick=nextRound;$('reset').onclick=reset;$('open-display').onclick=openPublic;$('host-full').onclick=fullscreen;$('brand-back').onclick=$('back').onclick=goBack;
document.querySelectorAll('[data-view]').forEach(x=>x.onclick=()=>setView(x.dataset.view));document.querySelectorAll('[data-tab]').forEach(x=>x.onclick=()=>setTab(x.dataset.tab));
$('event-form').onsubmit=e=>{e.preventDefault();s.event=clean($('event-name').value,60)||readHubEvent();$('event-name').value=s.event;publish();hubMode(game);status('Événement enregistré.','ok');};
$('bank-form').onsubmit=e=>{e.preventDefault();if(lock())return;const a=parseBankText();if(!a){notify('bank-status',isMonths?'Entre exactement 12 lignes contenant un objet et un gage, séparés par |.':isWord?'Entre de 2 à 100 lignes au format indiqué. Le mot doit contenir au moins deux lettres (sans chiffres).':'Entre de 2 à 100 lignes au format catégorie | emojis | réponse.','error');return;}s.bank=a;s.index=0;s.phase='ready';s.letters=[];s.wrong=[];s.awarded=[];publish();fillSettings();notify('bank-status',a.length+' manche(s) enregistrée(s).','ok');};
$('default-bank').onclick=()=>{if(lock())return;if(!confirm('Remplacer la liste personnalisée par les questions par défaut ?'))return;s.bank=bankCopy();s.index=0;publish();fillSettings();notify('bank-status','Liste par défaut restaurée.','ok');};
$('settings-form').onsubmit=e=>{e.preventDefault();if(lock())return;const names=parsedNames($('names').value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean));if(!names){notify('settings-status',isMonths?'Entre 13 noms différents.':'Entre 2 à 6 noms différents.','error');return;}s.names=names;s.points=names.map(()=>0);s.duration=N($('duration').value,10,180,cfg.duration);s.remaining=s.duration*1000;s.shuffle=!isMonths&&$('shuffle').checked;publish();fillSettings();notify('settings-status','Réglages enregistrés.','ok');};
if(bus)bus.onmessage=e=>{if(e.data?.kind==='request'){const saved=get(STATE);send(bus,{kind:'state',data:saved||publicData()});}};publish();if(fromHub)hubMode(game);setInterval(tickHost,150);setTab(query.get('gcTab')==='prepare'?'prepare':'play');
}
if(isPublic)initPublic();else initHost();
})();

