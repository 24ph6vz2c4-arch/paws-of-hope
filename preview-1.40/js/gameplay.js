
const E=id=>document.getElementById(id), cap=n=>Math.max(0,Math.min(100,n));
const personalityDefs=[['calm','Spokojny','Calm','Lubi rutynę, ciszę i spokojną obecność.','Prefers routine, quiet and calm company.'],['playful','Wesoły','Playful','Najbardziej buduje więź przez zabawę i spacery.','Builds trust fastest through play and walks.'],['shy','Nieśmiały','Shy','Potrzebuje delikatności i czasu, zanim w pełni zaufa.','Needs gentleness and time before fully trusting.'],['curious','Ciekawski','Curious','Chce odkrywać świat i szybko reaguje na nowości.','Loves exploring and quickly reacts to new things.'],['gentle','Czuły','Gentle','Najbardziej ceni bliskość, ciepło i miękkie posłanie.','Values closeness, warmth and a soft bed most.']];
const personalityLabel=d=>{let p=personalityDefs[d.personality??0];return lang==='pl'?p[1]:p[2]};
const personalityHint=d=>{let p=personalityDefs[d.personality??0];return lang==='pl'?p[3]:p[4]};
const bondScore=d=>Math.round(Math.max(0,Math.min(100,d.bond??(d.trust*.6+(special(d)?d.comfort:72)*.25+d.health*.15))));
const moodInfo=d=>{let low=Math.min(d.food,d.water,d.clean,d.health,d.trust,special(d)?d.comfort:100);if(d.health<45)return ['😷',lang==='pl'?'Wrażliwy':'Fragile'];if(d.water<35)return ['💧',lang==='pl'?'Spragniony':'Thirsty'];if(d.food<40)return ['🥣',lang==='pl'?'Głodny':'Hungry'];if(special(d)&&d.comfort<45)return ['🛏',lang==='pl'?'Zmęczony':'Tired'];if(d.trust<40)return ['🌫️',lang==='pl'?'Niepewny':'Unsure'];if(low>82&&bondScore(d)>78)return ['✨',lang==='pl'?'Spokojny i szczęśliwy':'Calm & happy'];if((d.personality??0)===1&&d.trust>62)return ['🎾',lang==='pl'?'Gotowy do zabawy':'Ready to play'];if((d.personality??0)===3&&d.trust>60)return ['🐾',lang==='pl'?'Ciekawy świata':'Curious'];return ['🙂',lang==='pl'?'Stabilny':'Settled'];};
function ensureDogState(d){if(!Number.isFinite(d.water))d.water=65;if(!Number.isFinite(d.comfort))d.comfort=45;if(!d.condition)d.condition=null;if(!Number.isFinite(d.careDay))d.careDay=0;if(!Number.isInteger(d.personality)||d.personality<0||d.personality>=personalityDefs.length)d.personality=(d.id+d.p)%personalityDefs.length;if(!Number.isFinite(d.bond))d.bond=Math.round(Math.max(25,Math.min(100,d.trust*.65+((d.senior||d.condition||d.forever)?d.comfort:70)*.25+d.health*.10)));if(!d.favoriteCare)d.favoriteCare=['pet','walk','comfort','feed','clean'][d.personality%5];} 
const profiles=[['Tobi','Yorkshire Terrier',0x51423c,0xc19c71],['Fado','Mieszaniec',0xb87943,0xf2d0a0],['Luna','Labrador',0xd5b176,0xf4dfb2],['Pola','Terier',0x817a72,0xddd2bb],['Milo','Mieszaniec',0x955b43,0xe8c099],['Nela','Spaniel',0x694934,0xd9b090],['Niko','Husky',0x55585c,0xe4dfd3]];
const make=id=>({id,p:(id-1)%profiles.length,food:65,water:65,clean:65,health:65,trust:45,days:0,vet:false,senior:id%6===3,comfort:45,forever:false,condition:null,careDay:0,personality:id%personalityDefs.length,bond:48,favoriteCare:['pet','walk','comfort','feed','clean'][id%5]});function fresh(){return {day:1,money:250,time:12,adopted:0,vol:false,fund:false,nextId:4,dogs:[make(1),make(2),make(3)]}}const saveStore=PawsSave.create(()=>localStorage), loadedSave=saveStore.load();
let hadSave=!!loadedSave.state, s=loadedSave.state||fresh(), saveStatus=loadedSave.status;
let explicitReplacement=false, saveBlocked=saveStatus==='damaged';
for(const d of s.dogs)ensureDogState(d);let selected=s.dogs[0]?.id;const name=d=>isBruno(d)?'Bruno':profiles[d.p][0], dog=()=>s.dogs.find(d=>d.id===selected), say=t=>{t=tr(t);E('msg').textContent=t;E('notice').textContent=t;clearTimeout(window.noticeTimer);window.noticeTimer=setTimeout(()=>E('notice').textContent='',3500)};const special=d=>!!(d.senior||d.condition||d.forever);function ready(d){return PawsManagement.ready(d)}function meter(n,v){return '<div class="meter">'+n+' · '+v+'%<div class="bar"><div class="fill" style="width:'+v+'%;background:'+(v<45?'#ca8257':'#65996e')+'"></div></div></div>'}function select(id){selected=id;if(!PawsRoster.rows(s.dogs,activeNeeds,rosterFilter).some(row=>row.dog.id===id))rosterFilter='all';render()}
let canCare=()=>true;
function careBonus(d,k){let id=d.personality??0,b=0;if(k==='pet'){if(id===4)b+=10;if(id===2)b+=d.trust<55?-3:4;if(id===1)b+=4;}if(k==='walk'){if(id===1||id===3)b+=8;if(id===0)b+=2;}if(k==='comfort'){if(id===0||id===4)b+=8;if(id===2)b+=4;}if(k==='clean'&&id===0)b+=3;if(k==='feed'&&id===1)b+=2;return b}
function applyBondShift(d,k,bonus){let delta=(k==='pet'||k==='walk'?7:k==='comfort'?6:k==='feed'||k==='water'?3:2)+Math.max(0,Math.round(bonus/3));if(k===d.favoriteCare)delta+=3;d.bond=cap(bondScore(d)+delta);if(k==='pet'||k==='comfort')d.trust=cap(d.trust+Math.max(0,Math.round(delta/3)))}
let petScooby=()=>say('Scooby jest Twoim wiernym towarzyszem.');E('scooby').onclick=()=>petScooby(); E('closePanel').onclick=()=>E('panel').hidden=true; E('manage').onclick=()=>{E('panel').hidden=!E('panel').hidden;if(!E('panel').hidden)E('panel').scrollTop=0}; E('interact').onclick=()=>E('panel').hidden=false;
const acts={water:[0,'water',40,'ma świeżą wodę'],feed:[8,'food',35,'zjadł posiłek'],clean:[0,'clean',40,'ma czysty kojec'],pet:[0,'trust',25,'cieszy się głaskaniem'],vet:[25,'health',35,'otrzymał opiekę weterynaryjną'],walk:[0,'trust',35,'wrócił ze spokojnego spaceru'],comfort:[0,'comfort',30,'odpoczywa na miękkim posłaniu']};function specialCare(){let d=dog();if(!d||!d.condition||!d.vet||d.careDay===s.day||s.time<1)return;if(!canCare(d.id)){say('Podejdź bliżej do '+name(d)+'.');return;}s.time--;d.careDay=s.day;d.comfort=cap(d.comfort+20);d.health=Math.max(d.health,Math.min(75,d.health+8));d.bond=cap(bondScore(d)+6);say(name(d)+' — '+(d.condition==='mobility'?'odbył spokojną rehabilitację':'otrzymał zaleconą opiekę')+'.');render();document.dispatchEvent(new CustomEvent('care',{detail:{id:d.id,k:'comfort'}}))}function actionCost(k){return PawsManagement.actionCost(s,k,acts[k]?.[0]||0)}
function canPayCare(k){return PawsManagement.canPay(s,k,acts[k]?.[0]||0)}
function feedLabel(){return PawsManagement.stock(s)>0?storyText('🥣 Karma · z magazynu','🥣 Food · from stock'):storyText('🥣 Karma · 8 zł','🥣 Food · 8 zł')}
function care(k){if(k==='vet'&&window.openClinic){window.openClinic(selected);return;}if(k==="pet" && isBruno(dog()) && startQuietVisit){startQuietVisit(dog());return} applyCare(k)} function applyCare(k){let d=dog(),a=acts[k];if(!d||!a||s.time<1||!canPayCare(k))return;if(d[a[1]]>=(k==='vet'&&special(d)?75:100)&&(k!=='vet'||d.vet))return;if(!canCare(d.id)){say('Podejdź bliżej do '+name(d)+'.');return;}let trustBefore=d.trust,bonus=careBonus(d,k)+PawsShelter.careBonus(s,k);if(!PawsManagement.payForCare(s,k,a[0]))return;s.time--;d[a[1]]=Math.max(d[a[1]],Math.min(k==='vet'&&special(d)?75:100,cap(d[a[1]]+a[2]+bonus)));if(k==='vet')d.vet=true;if(isBruno(d)&&k==='pet')s.bruno.quietVisits=(s.bruno.quietVisits||0)+1;applyBondShift(d,k,bonus);say(isBruno(d)&&k==='pet'?storyText('Bruno przyzwyczaja się do Twojej obecności.','Bruno is getting used to your presence.'):name(d)+' — '+a[3]+(bonus>=8?storyText(' To dokładnie to, czego dziś potrzebował.',' It was exactly what they needed today.'):bonus<=-2?storyText(' Wymagał dziś bardziej spokojnego podejścia.',' A calmer approach would suit them better today.'):'.'));render();document.dispatchEvent(new CustomEvent('care',{detail:{id:d.id,k,trustBefore}}))}

const needDefs=[['food','🥣','Głód',70,40,'feed','Nakarm psa odpowiednią karmą.'],['water','💧','Pragnienie',65,40,'water','Zapewnij świeżą wodę.'],['clean','🧹','Czystość',70,35,'clean','Posprzątaj miejsce odpoczynku.'],['health','🩺','Zdrowie',80,45,'vet','Poproś weterynarza o ocenę zdrowia.'],['trust','♥','Bliskość',75,35,'pet','Spędź spokojnie czas z psem, szanując jego granice.'],['comfort','🛏','Komfort',70,35,'comfort','Zapewnij miękkie, ciepłe posłanie i odpoczynek.']];
function needsFor(d){let out=needDefs.filter(a=>a[0]!=='comfort'||special(d)).map(a=>{let [field,icon,label,target,urgent,action,advice]=a;if(field==='health'&&special(d))target=65;let v=d[field];return {field,icon,label,target,v,action,advice,level:v<urgent?2:v<target?1:0}});if(!d.vet)out.push({field:'vet',icon:'🩺',label:'Kontrola weterynaryjna',action:'vet',advice:'Poproś weterynarza o ocenę zdrowia.',level:1});if(d.condition&&d.vet&&d.careDay!==s.day)out.push({field:'plan',icon:'🐾',label:'Opieka na dziś',action:'plan',advice:'Wykonaj opiekę zaleconą przez weterynarza.',level:1});return out;}
function activeNeeds(d){return needsFor(d).filter(n=>n.level>0).sort((a,b)=>b.level-a.level||((a.v??55)-(b.v??55)));}
const needButtons={feed:'🥣 Karma · 8 zł',water:'💧 Woda',clean:'🧹 Sprzątaj',pet:'❤️ Głaskaj',vet:'🩺 Wet. · 25 zł',comfort:'🛏 Ciepłe posłanie'};
function drawNeeds(d){if(!d)return;let div=document.createElement('div');div.className='needsCard';div.innerHTML='<h3>'+tr('Potrzeby i opieka')+'</h3>'+needsFor(d).map(n=>'<div class="needRow"><div><b>'+n.icon+' '+tr(n.label)+(n.v===undefined?'':' · '+n.v+'%')+'</b><p class="'+(n.level===2?'needUrgent':n.level===0?'needGood':'needSub')+'">'+tr(n.level===2?'Pilne':n.level===1?'Warto zadbać':'Dobry stan')+'</p>'+(n.level?'<p class="needSub">'+tr(n.advice)+'</p>':'')+'</div>'+(n.level?'<button data-need-action="'+n.action+'" '+(s.time<1||!canPayCare(n.action)?'disabled':'')+'>'+tr(n.action==='plan'?(d.condition==='mobility'?'🐾 Rehabilitacja':'💊 Leki wg zaleceń'):n.action==='feed'?feedLabel():needButtons[n.action])+'</button>':'')+'</div>').join('')+'<p class="needSub">'+tr('Psy nie muszą mieć idealnych statystyk, aby być szczęśliwe. Seniorzy potrzebują spokojnego tempa.')+'</p>';E('detail').prepend(div);div.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(!canCare(d.id)){say('Podejdź do psa, aby wykonać zadanie.');return}if(b.dataset.needAction==='plan')specialCare();else care(b.dataset.needAction)});}
function drawTasks(){let tasks=s.dogs.flatMap(d=>{let seen=new Set();return activeNeeds(d).filter(n=>{if(seen.has(n.action))return false;seen.add(n.action);return true}).map(n=>({...n,id:d.id,dogName:name(d)}))}).sort((a,b)=>b.level-a.level);let cost=PawsManagement.taskCost(s,tasks,k=>acts[k]?.[0]||0);E('taskSummary').textContent=tr('Szacowany koszt zadań w grze')+': '+cost+' zł · '+tr('Czas potrzebny na zadania')+': '+tasks.length;E('taskList').innerHTML=tasks.length?tasks.map(n=>'<div class="needRow"><div><b>'+n.icon+' '+n.dogName+' — '+tr(n.label)+'</b><p class="'+(n.level===2?'needUrgent':'needSub')+'">'+tr(n.level===2?'Pilne':'Warto zadbać')+'</p></div><button data-task="'+n.id+'">'+tr('Zobacz potrzeby')+'</button></div>').join(''):'<p class="needGood">'+tr('Wszystkie bieżące potrzeby są zaspokojone.')+'</p>';E('taskList').querySelectorAll('button').forEach(b=>b.onclick=()=>{select(+b.dataset.task);E('dogCard').scrollIntoView({block:'start'});if(!canCare(selected))say('Podejdź do psa, aby wykonać zadanie.')});}
document.querySelectorAll('.externalHelp').forEach(a=>a.addEventListener('click',e=>{if(!confirm(tr('Otwórz kontakt z organizacją?')))e.preventDefault()}));


let startQuietVisit=null, showBruno=null; const storyText = (pl, en) => lang === 'pl' ? pl : en;
const isBruno = d => d?.id === s.bruno?.dogId && !!s.bruno?.dogId;
const brunoCard = E('brunoStory');

function renderBruno() {
  const mission = s.bruno;
  const d = s.dogs.find(isBruno);
  const title = storyText('Dom dla Bruna', 'A home for Bruno');
  const intro = storyText(
    'Bruno ma 12 lat. Znaleziono go przy pustym domu. W schronisku chowa się przy legowisku i obserwuje ludzi z daleka.',
    'Bruno is twelve. He was found outside an empty house. At the shelter he huddles by his bed and watches people from a distance.'
  );
  let body = intro;
  let actions = '';
  if (!mission) {
    const full = s.dogs.length >= PawsShelter.capacity(s);
    const available = !full && s.time >= 1 && s.money >= 15;
    if (!available) body = full ? storyText('Zwolnij jedno miejsce w schronisku, aby przyjąć Bruna.', 'Free one shelter space to take in Bruno.') :
      storyText('Przyjęcie Bruna wymaga 15 zł i jednego punktu czasu.', 'Taking in Bruno requires 15 zł and one time point.');
    actions = '<button id="brunoIntake" class="primary"' + (available ? '' : ' disabled') + '>' +
      storyText('Przyjmij Bruna · 15 zł', 'Take in Bruno · 15 zł') + '</button>';
  } else if (mission.adoptedDay) {
    if (s.day > mission.adoptedDay) {
      body = storyText(
        'Wiadomość od Marty: „Bruno zasnął obok mojego fotela. Rano sam przyniósł mi smycz. Mamy już swoją krótką trasę wzdłuż ogrodu. Dziękuję, że daliście mu czas.”',
        'A message from Marta: “Bruno fell asleep beside my armchair. This morning he brought me his lead. We already have a little route along the garden. Thank you for giving him time.”'
      );
    } else {
      body = storyText('Bruno pojechał do Marty. Jutro zajrzyj tu po wiadomość z jego nowego domu.', 'Bruno has gone home with Marta. Check back here tomorrow for a message from his new home.');
    }
  } else if (d && mission.meet) {
    if (!ready(d) || s.time < 1) {
      body = storyText('Przywróć Brunowi gotowość do adopcji i zachowaj jeden punkt czasu na spotkanie.', 'Get Bruno ready for adoption again and keep one time point for the meeting.');
    } else {
      body = storyText('Bruno potrzebuje spokojnego domu, krótkich spacerów i miejsca, w którym sam zdecyduje, kiedy podejść.', 'Bruno needs a quiet home, short walks, and a space where he can choose when to approach.');
      actions = '<div class="brunoHomes"><article><h3>Marta</h3><p>' +
        storyText('Mieszka sama, pracuje z domu i opiekowała się już starszym psem. Ma cichy ogród i czas na krótkie spacery.', 'She lives alone, works from home, and has cared for an older dog before. She has a quiet garden and time for short walks.') +
        '</p><button id="brunoMatch" class="primary">' + storyText('Wybierz Martę', 'Choose Marta') +
        '</button></article><article><h3>Olek</h3><p>' +
        storyText('Często przyjmuje gości i szuka psa, który dotrzyma mu kroku na długich, górskich trasach.', 'He often has visitors and is looking for a dog to keep up with him on long mountain hikes.') +
        '</p><button id="brunoMismatch">' + storyText('Wybierz Olka', 'Choose Olek') + '</button></article></div>' +
        (mission.reconsider ? '<p role="status">' +
          storyText('Długie wyprawy i częste wizyty byłyby dla Bruna męczące. Możesz wybrać spokojniejszy dom.', 'Long hikes and frequent visits would tire Bruno. You can choose a quieter home.') + '</p>' : '');
    }
  } else if (d) {
    const progress = d.trust >= 75 ? storyText('Bruno sam podchodzi, kiedy jesteś blisko.', 'Bruno walks over on his own when you are nearby.') :
      d.trust >= 45 ? storyText('Bruno obserwuje Cię z legowiska i zaczyna się rozluźniać.', 'Bruno watches from his bed and is starting to relax.') : intro;
    let next;
    if (d.water < 60 || d.comfort < 70) next = storyText('Podejdź do ogrodu opieki. Daj mu wodę i przygotuj miękkie posłanie.', 'Go to the care garden. Give him water and prepare a soft bed.');
    else if (d.trust < 75) next = storyText('Wybierz „Posiedź obok”, żeby Bruno w swoim tempie przyzwyczaił się do Twojej obecności.', 'Choose “Sit nearby” so Bruno can get used to you at his own pace.');
    else if (!d.vet || d.health < 65 || d.food < 70 || d.clean < 70) next = storyText('Zadbaj o posiłek, czysty kojec i kontrolę u weterynarza.', 'Provide a meal, a clean kennel, and a vet check.');
    else if (d.days < 1) next = storyText('Daj Brunowi noc na odpoczynek. Jutro sprawdź jego potrzeby ponownie.', 'Give Bruno a night to rest. Check his needs again tomorrow.');
    else next = storyText('Bruno jest gotowy. Wybierz „Poznaj kandydatów” w jego karcie.', 'Bruno is ready. Choose “Meet the adopters” on his card.');
    body = progress + '</p><p>' + next;
    actions = '<button id="brunoFocus">' + storyText('Otwórz kartę Bruna', 'Open Bruno’s card') + '</button>';
  }
  if(d) actions += '<button id="findBruno">'+storyText('Pokaż Bruna','Show Bruno')+'</button>';
  const hasLetter=mission?.adoptedDay && s.day>mission.adoptedDay;
  if(hasLetter) { actions='<details id="brunoAlbum"><summary>'+storyText('Znalazły dom · Bruno','Found a home · Bruno')+'</summary><canvas width="480" height="240" style="width:100%;border-radius:12px" role="img" aria-label="'+storyText('Bruno śpi przy fotelu Marty','Bruno asleep beside Marta’s armchair')+'"></canvas><p>'+body+'</p></details>'; body=storyText('List od Marty jest już w albumie.','Marta’s letter is in the album.'); }
  const albumOpen=E('brunoAlbum')?.open;
  brunoCard.innerHTML = '<h2>' + title + '</h2><p>' + body + '</p>' + actions;
  if(hasLetter){E('brunoAlbum').open=!!albumOpen;paintBrunoAlbum(E('brunoAlbum').querySelector('canvas'));}
  if(d && E('findBruno')) E('findBruno').onclick=()=>{if(showBruno)showBruno(d);else say(storyText('Bruno mieszka w ogrodzie opieki.','Bruno lives in the care garden.'));};
  if (E('brunoIntake')) E('brunoIntake').onclick = () => {
    if (s.bruno || s.dogs.length >= PawsShelter.capacity(s) || s.time < 1 || s.money < 15) return;
    const d = Object.assign(make(s.nextId++), {p:3, senior:true, trust:25, water:35, comfort:30, food:55,personality:2,bond:25,favoriteCare:'comfort'});
    s.time--;
    s.money -= 15;
    s.bruno = {dogId:d.id,quietVisits:0};
    s.dogs.push(d);
    selected = d.id;
    render();
  };
  if (E('brunoFocus')) E('brunoFocus').onclick = () => {
    select(d.id);
    E('dogCard').scrollIntoView({block:'start'});
  };
  if (E('brunoMismatch')) E('brunoMismatch').onclick = () => {
    mission.reconsider = true;
    render();
    E('brunoMatch').focus();
  };
  if (E('brunoMatch')) E('brunoMatch').onclick = () => {
    if (!ready(d) || s.time < 1 || mission.adoptedDay) return;
    mission.adoptedDay = s.day;
    completeAdoption(d);
    brunoCard.scrollIntoView({block:'start'});
  };
}

function paintBrunoAlbum(canvas){
 const c=canvas.getContext('2d');if(!c)return;
 const oval=(x,y,rx,ry,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*Math.PI);c.fill();};
 c.fillStyle='#ecdcc5';c.fillRect(0,0,480,240);c.fillStyle='#aa8061';c.fillRect(0,163,480,77);
 c.fillStyle='#fbf0d7';c.fillRect(32,22,98,103);c.fillStyle='#92babc';c.fillRect(40,30,82,87);
 c.fillStyle='#fbf0d7';c.fillRect(78,30,5,87);c.fillRect(40,69,82,5);
 oval(258,199,172,27,'#d0b78c');c.fillStyle='#674a38';c.fillRect(312,149,9,42);c.fillRect(420,149,9,42);
 oval(369,97,65,69,'#51746c');oval(370,143,65,30,'#688d81');oval(307,131,18,38,'#44665e');oval(432,131,18,38,'#44665e');
 oval(232,202,74,10,'#ae9273');oval(239,179,53,28,'#827b70');oval(211,193,35,12,'#bda88c');oval(200,177,28,24,'#a39481');
 oval(213,168,12,18,'#6e655c');oval(179,186,17,11,'#ded3bb');oval(166,181,6,4,'#483f38');
 c.strokeStyle='#493f36';c.lineWidth=2;c.beginPath();c.moveTo(182,174);c.quadraticCurveTo(187,178,192,174);c.stroke();
 }
function completeAdoption(d) {
  s.time--;
  s.adopted++;
  const dogName = name(d);
  PawsManagement.recordAdoption(s,d,isBruno(d));
  s.dogs = s.dogs.filter(x => x.id !== d.id);
  selected = s.dogs[0]?.id;
  say(dogName + ' znalazł nowy dom!');
  render();document.dispatchEvent(new Event('paws-adoption'));
}

function connectBrunoCard(d) {
  if (!isBruno(d)) return;
  const label = storyText('🪑 Posiedź obok', '🪑 Sit nearby');
  E('pet').textContent = label;
  E('detail').querySelector('[data-need-action="pet"]')?.replaceChildren(label);
  E('forever').hidden = true;
  E('adopt').textContent = storyText('🏡 Poznaj kandydatów', '🏡 Meet the adopters');
  E('adopt').onclick = () => {
    if (!ready(d) || s.time < 1) return;
    s.bruno.meet = true;
    render();
    brunoCard.scrollIntoView({block:'start'});
    E('brunoMatch')?.focus();
  };
}

const saveText = (pl,en) => lang==='pl'?pl:en;
const saveMessages = {
  ok: saveText('Postęp zapisany lokalnie.','Progress saved on this device.'),
  fresh: saveText('Postęp zapisuje się lokalnie.','Progress is saved on this device.'),
  recovered: saveText('Odzyskano poprzednią kopię zapisu.','Recovered the previous save.'),
  migrated: saveText('Wczytano zapis starszej wersji.','Loaded a save from an earlier version.'),
  damaged: saveText('Zapis jest uszkodzony. Wczytaj kopię lub potwierdź nową grę.','The save is damaged. Import a backup or confirm a new game.'),
  blocked: saveText('Nie można bezpiecznie nadpisać zapisu. Wyeksportuj postęp.','Cannot safely replace the save. Export your progress.'),
  unavailable: saveText('Nie udało się zapisać. Wyeksportuj postęp z menu.','Could not save. Export your progress from the menu.'),
  conflict: saveText('Zapis zmienił się w innej karcie. Wyeksportuj postęp lub odśwież grę.','The save changed in another tab. Export progress or reload.'),
  invalid: saveText('Nieprawidłowy zapis. Postęp nie został nadpisany.','Invalid save. Progress has not been overwritten.')
};
function showSaveStatus(message) {
  E('saveStatus').textContent=message||saveMessages[saveStatus];
  const warning=['damaged','blocked','unavailable','conflict','invalid'].includes(saveStatus);
  E('saveWarning').hidden=!warning;
  E('saveWarning').textContent=warning?saveMessages[saveStatus]:'';
  E('continueGame').disabled=saveBlocked;
  E('exportSave').disabled=saveBlocked;
  E('restoreSave').disabled=!saveStore.backup();
}
function persistProgress() {
  if(saveBlocked) {showSaveStatus();return;}
  const result=saveStore.write(s,{replace:explicitReplacement});
  explicitReplacement=false;
  if(result!=='ok'||!['recovered','migrated'].includes(saveStatus))saveStatus=result;
  showSaveStatus();
}
function replaceProgress(state) {
  s=state;for(const d of s.dogs)ensureDogState(d);
  selected=s.dogs[0]?.id;rosterFilter='all';hadSave=true;saveBlocked=false;explicitReplacement=true;saveStatus='ok';
  render();document.dispatchEvent(new Event('paws-replace-save'));
}
E('saveToolsLabel').textContent=saveText('Zapis gry','Saved game');
E('exportSave').textContent=saveText('Eksportuj zapis','Export save');
E('importSave').textContent=saveText('Wczytaj zapis z pliku','Import save file');
E('restoreSave').textContent=saveText('Przywróć poprzednią kopię','Restore previous backup');
E('exportSave').onclick=()=>{
  try {
    const url=URL.createObjectURL(new Blob([PawsSave.encode(s)],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download='paws-of-hope-save-day-'+s.day+'.json';
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  } catch {showSaveStatus(saveText('Nie udało się wyeksportować zapisu.','Could not export the save.'));}
};
E('importSave').onclick=()=>E('saveFile').click();
E('saveFile').onchange=async()=>{
  const file=E('saveFile').files?.[0];E('saveFile').value='';
  if(!file)return;
  let state=null;
  try { if(file.size<=PawsSave.MAX)state=PawsSave.decode(await file.text()); } catch {}
  if(!state){showSaveStatus(saveText('Nieprawidłowy plik zapisu. Obecny postęp zachowano.','Invalid save file. Current progress was preserved.'));return;}
  if(!confirm(saveText('Wczytać zapis z dnia '+state.day+'? Zastąpi on obecny postęp.','Load day '+state.day+'? This replaces current progress.')))return;
  replaceProgress(state);
  E('continueGame').textContent=tr('▶ Kontynuuj');
};
E('restoreSave').onclick=()=>{
  const state=saveStore.backup();if(!state)return;
  if(!confirm(saveText('Przywrócić poprzednią kopię z dnia '+state.day+'?','Restore the previous backup from day '+state.day+'?')))return;
  replaceProgress(state);E('continueGame').textContent=tr('▶ Kontynuuj');
};

function renderBuilder(){
  E('builderTitle').textContent=storyText('Rozbudowa schroniska','Shelter development');
  E('buildSummary').textContent=storyText('Miejsca: ','Capacity: ')+s.dogs.length+' / '+PawsShelter.capacity(s);
  E('buildOptions').replaceChildren();
  for(const [key,item] of Object.entries(PawsShelter.catalog)){
    const row=document.createElement('div'),detail=document.createElement('p'),button=document.createElement('button');
    row.className='build-option';detail.className='muted';detail.textContent=storyText(item.descriptionPL,item.descriptionEN);
    button.id='build-'+key;button.type='button';button.textContent=storyText(item.pl,item.en)+(PawsShelter.has(s,key)?storyText(' · Gotowe',' · Built'):' · '+item.money+' zł / '+item.time+storyText(' czasu',' time'));
    button.disabled=!PawsShelter.canBuy(s,key);
    button.onclick=()=>{if(PawsShelter.purchase(s,key)){say(storyText('Zrealizowano inwestycję.','Investment completed.'));render()}};
    row.append(button,detail);E('buildOptions').append(row);
  }
}
function renderFinance(){
  E('financeTitle').textContent=storyText('Finanse schroniska','Shelter finances');
  const f=PawsFinance.forecast(s),money=n=>n+' zł';
  E('financeForecast').textContent=storyText('Prognoza na dzień ','Forecast for day ')+f.day+': '+money(f.after)+' · '+f.time+storyText(' punktów czasu',' time points');
  const panel=E('financeHistory');panel.replaceChildren();
  const lines=[
    [storyText('Aktualny budżet','Current budget'),money(f.before)],
    [storyText('Wsparcie wirtualne','Virtual support'),'+'+money(f.baseIncome)],
    [storyText('Premia za adopcje','Adoption bonus'),'+'+money(f.adoptionIncome)],
    [storyText('Utrzymanie obiektu','Facility upkeep'),'−'+money(f.baseCost)],
    [storyText('Opieka nad mieszkańcami','Resident care'),'−'+money(f.dogCost)],
    [storyText('Koordynator opieki','Care coordinator'),'−'+money(f.staffCost)]
  ];
  if(f.aid)lines.push([storyText('Wsparcie awaryjne','Emergency virtual support'),'+'+money(f.aid)]);
  const list=document.createElement('dl');list.className='finance-lines';
  for(const [label,value] of lines){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value;list.append(dt,dd)}
  panel.append(list);
  if(s.financeHistory?.length){
    const details=document.createElement('details'),summary=document.createElement('summary');summary.textContent=storyText('Ostatnie rozliczenia poranne','Recent morning settlements');details.append(summary);
    for(const row of [...s.financeHistory].reverse()){
      const p=document.createElement('p');p.className='muted';p.textContent=storyText('Dzień ','Day ')+row.day+': '+money(row.before)+' → '+money(row.after)+' · '+row.time+storyText(' czasu',' time');details.append(p);
    }
    panel.append(details);
  }
}
let rosterFilter='all';
function renderDogs(){
  E('dogFilterLabel').textContent=storyText('Pokaż podopiecznych','Show residents');
  const categories=[['all','Wszystkie psy','All dogs'],['urgent','Pilne potrzeby','Urgent needs'],['special','Ogród opieki','Care garden']];
  const filter=E('dogFilter');
  for(const [key,pl,en] of categories)filter.querySelector('option[value="'+key+'"]').textContent=storyText(pl,en);
  filter.value=rosterFilter;
  filter.onchange=()=>{rosterFilter=filter.value;renderDogs()};
  const rows=PawsRoster.rows(s.dogs,activeNeeds,rosterFilter),list=E('dogs');
  E('dogFilterSummary').textContent=rows.length+' / '+s.dogs.length+storyText(' widocznych psów',' dogs shown');
  list.replaceChildren();
  if(!rows.length){const p=document.createElement('p');p.className='muted';p.textContent=storyText('Brak psów w tej kategorii.','No dogs in this category.');list.append(p)}
  for(const row of rows){
    const d=row.dog,b=document.createElement('button'),label=document.createElement('span'),status=document.createElement('small');
    b.type='button';b.dataset.id=d.id;b.classList.toggle('selected',d.id===selected);b.setAttribute('aria-pressed',String(d.id===selected));
    label.textContent='🐾 '+name(d);
    status.textContent=row.urgent?storyText('Pilne: ','Urgent: ')+row.urgent:row.active?storyText('Potrzeby: ','Needs: ')+row.active:storyText('Dobry stan','Doing well');
    status.className=row.urgent?'roster-urgent':'roster-status';
    b.append(label,status);b.onclick=()=>select(d.id);list.append(b);
  }
}
function renderGoals(){
  const target=E('dailyGoals');target.replaceChildren();
  const heading=document.createElement('h3');heading.textContent=storyText('Cele dnia','Daily goals');target.append(heading);
  for(const key of Object.keys(PawsManagement.goals)){
    const g=PawsManagement.goal(s,key),row=document.createElement('div'),label=document.createElement('span'),button=document.createElement('button');
    row.className='goal-row';label.textContent=storyText(g.pl,g.en)+' · '+g.done+'/'+g.total+' ('+g.target+'%)';
    button.id='goal-'+key;button.type='button';button.textContent=g.claimed?storyText('Odebrano','Claimed'):'+'+g.reward+' zł';
    button.disabled=!g.canClaim;button.setAttribute('aria-label',storyText(g.pl,g.en)+' · '+button.textContent);
    button.onclick=()=>{if(PawsManagement.claim(s,key)){say(storyText('Cel dnia ukończony.','Daily goal completed.'));render()}};
    row.append(label,button);target.append(row);
  }
}
function renderSupplies(){
  E('supplyTitle').textContent=storyText('Magazyn karmy','Food supplies');
  E('supplyLevel').textContent=storyText('Porcje w magazynie: ','Portions in stock: ')+PawsManagement.stock(s)+' / 30';
  E('supplyInfo').textContent=storyText('Karmienie zużywa jedną porcję. Gdy zapas się skończy, posiłek kosztuje 8 zł.','Feeding uses one portion. When supplies run out, a meal costs 8 zł.');
  const b=E('buyFood');b.textContent=storyText('Kup 5 porcji · 30 zł / 1 czasu','Buy 5 portions · 30 zł / 1 time');
  b.disabled=!PawsManagement.canBuyFood(s);
  b.onclick=()=>{if(PawsManagement.buyFood(s)){say(storyText('Uzupełniono zapas karmy.','Food stock replenished.'));render()}};
}
function renderAdoptionPlan(d){
  if(!d)return;
  const labels={days:['Pobyt (dni)','Stay (days)'],vet:['Kontrola weterynaryjna','Vet check'],food:['Najedzenie','Food'],water:['Nawodnienie','Hydration'],clean:['Higiena','Cleanliness'],health:['Zdrowie','Health'],trust:['Zaufanie','Trust'],comfort:['Komfort','Comfort']};
  const rows=PawsManagement.readiness(d),details=document.createElement('details'),summary=document.createElement('summary'),list=document.createElement('ul');
  details.id='adoptionPlan';summary.id='adoptionSummary';list.id='adoptionChecklist';
  const met=rows.filter(r=>r.ok).length;
  summary.textContent=(d.forever?storyText('Dom na zawsze','Permanent care'):ready(d)?storyText('Gotowy do adopcji','Ready for adoption'):storyText('Jeszcze niegotowy','Not ready yet'))+' · '+met+'/'+rows.length;
  for(const row of rows){
    const li=document.createElement('li');li.dataset.requirement=row.key;li.dataset.met=String(row.ok);
    li.textContent=(row.ok?'✓ ':'○ ')+storyText(...labels[row.key])+(row.key==='vet'?' · '+(row.ok?storyText('wykonano','done'):storyText('do wykonania','pending')):' · '+row.value+' / '+row.min+(row.key==='days'?'':'%'));
    list.append(li);
  }
  details.append(summary,list);
  if(d.forever){const note=document.createElement('p');note.className='muted';note.textContent=storyText('Stała opieka to również dobry dom.','Permanent care is also a good home.');details.append(note)}
  const find=document.createElement('button');find.id='locateDog';find.type='button';find.textContent=storyText('📍 Pokaż psa w świecie','📍 Find dog in world');
  find.onclick=()=>document.dispatchEvent(new CustomEvent('paws-find-resident',{detail:{id:d.id}}));
  E('detail').querySelector('.buttons')?.before(find,details);
}
function renderAlbum(){
  E('albumTitle').textContent=storyText('Album adopcji','Adoption album');
  const log=s.adoptionLog??[],target=E('albumList');target.replaceChildren();
  E('albumCount').textContent=storyText('Wszystkie adopcje w grze: ','All in-game adoptions: ')+s.adopted;
  if(!log.length){const p=document.createElement('p');p.className='muted';p.textContent=storyText('Nowe adopcje pojawią się tutaj.','New adoptions will appear here.');target.append(p)}
  for(const rec of [...log].reverse()){
    const article=document.createElement('article'),title=document.createElement('strong'),meta=document.createElement('p');
    article.className='adoption-entry';article.dataset.adoptedId=String(rec.id);
    title.textContent='♥ '+(rec.bruno?'Bruno':profiles[rec.p][0])+' · '+profiles[rec.p][1];
    meta.className='muted';meta.textContent=storyText('Adopcja w grze: dzień ','In-game adoption: day ')+rec.day+' · '+rec.days+storyText(' dni opieki',' days of care')+' · '+(s.day-rec.day)+storyText(' dni od adopcji',' days since adoption');
    article.append(title,meta);target.append(article);
  }
  if(s.adopted>log.length){const p=document.createElement('p');p.className='muted';p.textContent=storyText('Starsze lub archiwalne adopcje bez szczegółów: ','Earlier or archived adoptions without details: ')+(s.adopted-log.length);target.append(p)}
}
function renderDayPreview(){
  const rows=s.dogs.map(d=>({d,next:PawsManagement.forecastDog(s,d)})),atRisk=rows.filter(r=>r.next.health<r.d.health),target=E('dayPreviewList');
  E('dayPreviewSummary').textContent=storyText('Jutro: ','Tomorrow: ')+atRisk.length+'/'+rows.length+storyText(' psów może stracić zdrowie',' dogs may lose health');
  target.replaceChildren();
  const note=document.createElement('p');note.className='muted';note.textContent=storyText('Prognoza przy zakończeniu dnia teraz. Przed snem zadbaj o pilne potrzeby.','Forecast if the day ends now. Attend to urgent needs before resting.');target.append(note);
  for(const {d,next} of atRisk){
    const p=document.createElement('p');p.className='risk-row';p.dataset.riskDog=String(d.id);
    p.textContent=name(d)+' · '+storyText('Zdrowie ','Health ')+d.health+' → '+next.health+'% · '+storyText('Karma ','Food ')+next.food+'% · '+storyText('Woda ','Water ')+next.water+'% · '+storyText('Higiena ','Clean ')+next.clean+'%';target.append(p);
  }
  if(!atRisk.length){const p=document.createElement('p');p.className='muted';p.textContent=storyText('Brak przewidywanych spadków zdrowia.','No predicted health declines.');target.append(p)}
}
function renderPanelNavigation(){
  const jump=E('panelJump');
  const sections=[['','Przejdź do sekcji…','Jump to section…'],['shelterNeeds','Zadania','Tasks'],['dogCard','Podopieczni','Residents'],['managementCard','Zarządzanie','Management'],['builder','Inwestycje','Investments'],['supplies','Magazyn','Supplies'],['finance','Finanse','Finances'],['adoptionAlbum','Album adopcji','Adoption album'],['brunoStory','Historia Bruna','Bruno’s story'],['permanentCare','Ogród opieki','Care garden']];
  jump.setAttribute('aria-label',storyText('Przejdź do sekcji','Jump to section'));
  for(const [id,pl,en] of sections)jump.querySelector('option[value="'+id+'"]').textContent=storyText(pl,en);
  jump.onchange=()=>{
    const target=jump.value&&E(jump.value);jump.value='';
    if(!target)return;
    target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:'instant'});
  };
  E('careGuideTitle').textContent=storyText('Jak zaplanować dzień?','How to plan your day?');
  const steps=[
    ['Najpierw zajmij się pilnymi potrzebami oznaczonymi w zadaniach.','Start with urgent needs shown in tasks.'],
    ['W karcie psa wybierz „Pokaż psa w świecie” i podejdź, aby wykonać opiekę.','Choose “Find dog in world” in a dog card and move closer to provide care.'],
    ['Karmę kupuj pojedynczo lub w magazynie. Bezpłatna opieka nie wymaga pieniędzy.','Buy individual meals or supplies in bulk. Free care requires no money.'],
    ['Sprawdź prognozę zdrowia i budżetu przed zakończeniem dnia. Adopcja nie jest jedynym celem.','Check health and budget forecasts before ending the day. Adoption is not the only goal.']
  ];
  const list=E('careGuideSteps');list.replaceChildren();
  for(const [pl,en] of steps){const li=document.createElement('li');li.textContent=storyText(pl,en);list.append(li)}
}
function render(){persistProgress();renderPanelNavigation();renderDayPreview();renderAlbum();renderGoals();renderSupplies();renderBuilder();renderFinance();E('stats').innerHTML=[['Dzień',s.day],['Budżet',s.money+' zł'],['Czas',s.time],['Adopcje',s.adopted]].map(x=>'<div class="stat"><small>'+x[0]+'</small><strong>'+x[1]+'</strong></div>').join('');renderDogs();let d=dog();E('detail').innerHTML=d?(function(){let mood=moodInfo(d),breed=profiles[d.p][1],pers=personalityLabel(d),hint=personalityHint(d);return '<p><b>'+name(d)+'</b> · '+breed+(d.senior?' · senior, 12 lat':'')+(d.condition?' · '+(d.condition==='mobility'?'ograniczona mobilność':'choroba przewlekła'):'')+(d.forever?' · Dom na zawsze':'')+'</p><p class="muted"><b>'+tr('Osobowość')+':</b> '+pers+' · <b>'+tr('Nastrój')+':</b> '+mood[0]+' '+mood[1]+'</p><p class="muted">'+hint+'</p>'+(special(d)?'<p class="muted">Celem jest komfort i stabilne zdrowie, nie wyleczenie za wszelką cenę.</p>':'')+'<div class="meters">'+meter('Najedzenie',d.food)+meter('Nawodnienie',d.water)+meter('Higiena',d.clean)+meter('Zdrowie',d.health)+meter('Zaufanie',d.trust)+meter('Więź',bondScore(d))+(special(d)?meter('Komfort',d.comfort):'')+'</div><div class="buttons"><button id="feed">'+feedLabel()+'</button><button id="water">💧 Woda</button><button id="clean">🧹 Sprzątaj</button><button id="pet">❤️ Głaskaj</button><button id="vet">🩺 Wet. · 25 zł</button><button id="walk">🦮 Spacer</button><button id="comfort" style="display:'+(special(d)?'block':'none')+'">🛏 Ciepłe posłanie</button><button id="adopt" class="primary">🏡 Adopcja</button></div>'})()+(special(d)?'<button id="forever" style="margin-top:8px;width:100%">'+(d.forever?'♥ Dom na zawsze · zmień decyzję':'♥ Zapewnij dom na zawsze')+'</button>':'')+(d.condition?'<p><b>Plan opieki</b></p><p>'+(!d.vet?'Najpierw kontrola weterynaryjna.':d.careDay===s.day?'Dzisiejsza opieka wykonana.':'Dzisiejsza opieka do wykonania.')+'</p><button id="specialCare">'+(d.condition==='mobility'?'🐾 Rehabilitacja':'💊 Leki wg zaleceń')+'</button>':'')+'<p class="muted">'+(ready(d)?'Gotowy do adopcji!':(special(d)?'Opieka specjalna: stabilne zdrowie ≥65, komfort ≥70, zaufanie ≥75, kontrola weterynaryjna, woda ≥60, jedzenie i higiena ≥70.':'Adopcja: min. 1 dzień, kontrola wet., woda ≥60, jedzenie i higiena ≥70, zdrowie ≥80, zaufanie ≥75.'))+'</p>':'<p>Przyjmij nowego psa.</p>';if(d){E('detail').querySelector('.meters')?.insertAdjacentHTML('beforebegin','<p id="dogActivity" class="muted" hidden></p>');for(const [k,a] of Object.entries(acts)){E(k).disabled=s.time<1||!canPayCare(k)||(d[a[1]]>=(k==='vet'&&special(d)?75:100)&&(k!=='vet'||d.vet));E(k).onclick=()=>care(k)}if(d.condition){E('specialCare').disabled=!d.vet||d.careDay===s.day||s.time<1;E('specialCare').onclick=specialCare}if(special(d))E('forever').onclick=()=>{d.forever=!d.forever;say(d.forever?name(d)+' ma tu bezpieczny dom na zawsze.':'Można ponownie szukać odpowiedniej rodziny.');render()};E('adopt').disabled=!ready(d)||s.time<1||d.forever;E('adopt').onclick=()=>{if(!ready(d)||s.time<1||d.forever)return;completeAdoption(d)}}E('rescue').disabled=s.dogs.length>=PawsShelter.capacity(s)||s.time<1||s.money<15;E('rescueHusky').disabled=E('rescue').disabled||s.dogs.some(d=>d.p===6);for(const id of ['rescueChronic','rescueMobility'])E(id).disabled=E('rescue').disabled;E('gardenCount').textContent=tr('Mieszkańcy ogrodu opieki: '+s.dogs.filter(special).length);E('foreverCount').textContent=tr('Stały dom w schronisku: '+s.dogs.filter(d=>d.forever).length);E('fund').disabled=s.fund||s.time<2;E('vol').disabled=s.vol||s.money<60||s.time<2;localize(E('stats'));localize(E('detail'));drawNeeds(d);renderAdoptionPlan(d);connectBrunoCard(d);renderBruno();drawTasks();document.dispatchEvent(new Event('update'))}
function admit(condition=null,profile=null){if(s.dogs.length>=PawsShelter.capacity(s)||s.time<1||s.money<15)return;s.time--;s.money-=15;let d=make(s.nextId++);if(profile!==null)d.p=profile;d.condition=condition;s.dogs.push(d);selected=d.id;say('Przyjęto psa: '+name(d));render();document.dispatchEvent(new CustomEvent('paws-rescue',{detail:{id:d.id}}))}E('rescue').onclick=()=>admit();E('rescueHusky').onclick=()=>{if(!s.dogs.some(d=>d.p===6))admit(null,6)};E('rescueChronic').onclick=()=>admit('chronic');E('rescueMobility').onclick=()=>admit('mobility');E('fund').onclick=()=>{if(s.fund||s.time<2)return;s.time-=2;s.fund=true;let a=35+s.adopted*5;s.money+=a;say('Wirtualna zbiórka: '+a+' zł');render()};E('vol').onclick=()=>{if(s.vol||s.money<60||s.time<2)return;s.money-=60;s.time-=2;s.vol=true;say('Od jutra +3 punkty czasu.');render()};E('next').onclick=()=>{const previousDay=s.day;for(const d of s.dogs)ensureDogState(d);PawsFinance.advance(s);PawsManagement.advanceResidents(s,previousDay);say('Rozpoczął się nowy dzień.');render()};E('reset').onclick=()=>{if(confirm(tr('Zresetować postęp testu 3D?'))){replaceProgress(fresh());say('Nowy początek.')}};render();

const startScreen=E('startScreen');let inMenu=true;E('continueGame').textContent=tr(hadSave?'▶ Kontynuuj':'▶ Rozpocznij przygodę');function closeStart(){hadSave=true;inMenu=false;startScreen.hidden=true;E('startInfo').hidden=true;document.dispatchEvent(new Event('paws-start'))}function openStart(){inMenu=true;startScreen.hidden=false;E('continueGame').textContent=tr('▶ Kontynuuj');E('panel').hidden=true;document.dispatchEvent(new Event('paws-menu'))}E('continueGame').onclick=closeStart;E('newGame').onclick=()=>{if((hadSave||saveBlocked)&&!confirm(storyText('Rozpocząć nową grę? Dotychczasowy zapis zostanie zastąpiony.','Start a new game? The current save will be replaced.')))return;replaceProgress(fresh());closeStart()};E('homeMenu').onclick=openStart;function showInfo(t){E('startInfoText').textContent=tr(t);E('startInfo').hidden=false}E('aboutGame').onclick=()=>showInfo('Dla Scooby’ego, który przypomina, że prawdziwa miłość nie oczekuje niczego w zamian. Paws of Hope ma uczyć troski o wszystkie psy, także starsze i chore. Docelowo środki netto mają wspierać zwierzęta, bez osobistych zysków założyciela.');E('helpGame').onclick=()=>showInfo('Pomagać można bez pieniędzy: zapytaj lokalne schronisko o potrzebne rzeczy, zostań wolontariuszem (dzieci razem z dorosłymi), szanuj przestrzeń przestraszonych zwierząt. Znalezionego obcego psa nie chwytaj samodzielnie — poproś dorosłego i odpowiednie służby o pomoc. Gra nie przyjmuje jeszcze darowizn.');E('closeInfo').onclick=()=>E('startInfo').hidden=true;
