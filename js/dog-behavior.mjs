/* Living Dogs 1.28 — deterministic, presentation-only decisions.
 * All coordinates are local world X/Z; the shelter economy remains player-controlled.
 */
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const point=(x,z)=>({x,z});
const trait=d=>d.personality??0;
const special=d=>!!(d.senior||d.condition||d.forever);
export const ACTIVITY=Object.freeze({
  rest:['Odpoczywa','Resting'], watch:['Obserwuje','Watching'],
  retreat:['Szuka spokojnego miejsca','Seeking space'], greet:['Wita opiekuna','Greeting keeper'],
  water:['Szuka wody','Looking for water'], food:['Szuka karmy','Looking for food'],
  sniff:['Węszy','Sniffing'], play:['Bawi się','Playing'], social:['Poznaje innego psa','Socializing'],
  explore:['Odkrywa otoczenie','Exploring'], care:['Korzysta z opieki','Receiving care'],
  quiet:['Przyzwyczaja się do obecności','Getting used to company']
});
export function activityLabel(activity,lang) {
  const label=ACTIVITY[activity];
  return label?label[lang==='pl'?0:1]:'';
}
const garden=home=>typeof home.key==='string'&&home.kind!=='kennel';
const offset=home=>home.offsetZ??0;
export function homeBounds(home) {
  return garden(home)
    ? {minX:home.x-1.20,maxX:home.x+1.20,minZ:home.z-.80,maxZ:home.z+.80}
    : {minX:home.x-2.15,maxX:home.x+2.15,minZ:.38+offset(home),maxZ:2.86+offset(home)};
}
export function clampPoint(p,b) {
  return point(clamp(p.x,b.minX,b.maxX),clamp(p.z,b.minZ,b.maxZ));
}
export function homeIdentity(home) {return [home.key,home.x,home.z].join(':');}
function bed(home) {
  return garden(home)?point(home.x-.57,home.z+.36):point(home.x-1.56,.42+offset(home));
}
function bowl(home,kind) {
  const water=kind==='water';
  return garden(home)
    ? point(home.x+.72+(water?.40:0),home.z-.35-.30)
    : point(home.x+1.45+(water?.55:0),2.18-.48+offset(home));
}
function greetingTrust(d) {
  return [65,56,82,61,58][trait(d)]??65;
}
// Priority order is deliberate: medical rest for fragile dogs, immediate needs,
// frightened dogs' space, and only then social choices. No autonomous refilling.
export function priorityActivity(d,{home,player,bruno=false,quiet=false,care=null}) {
  if(quiet)return 'quiet';
  if(care)return 'care';
  if(bruno&&d.trust<75)return 'rest';
  if(d.health<30)return 'rest';
  if(d.water<38)return 'water';
  if(d.food<38)return 'food';
  if(d.health<55||(special(d)&&d.comfort<38))return 'rest';
  const near=distance(home,player)<3.15;
  if(near&&trait(d)===2&&d.trust<55)return 'retreat';
  if(near&&d.trust>=(bruno?75:greetingTrust(d)))return 'greet';
  if(near&&trait(d)===2)return 'watch';
  return null;
}
function fraction(id,seq,salt=0) {
  const n=Math.sin((id+1)*127.1+(seq+1)*311.7+salt*74.7)*43758.5453;
  return n-Math.floor(n);
}
export function decideDog(d,ctx) {
  const {home,position,player,friend=null,seq=0}=ctx,bounds=homeBounds(home);
  let activity=priorityActivity(d,ctx);
  const a=fraction(d.id,seq,1),b=fraction(d.id,seq,2);
  if(!activity){
    if(friend&&d.trust>=55&&(d.bond??50)>=45&&friend.trust>=55&&a>.66&&trait(d)!==2&&!special(d))activity='social';
    else if(special(d)&&a<.58)activity='rest';
    else if(trait(d)===0)activity=a<.56?'rest':a<.80?'watch':'sniff';
    else if(trait(d)===1)activity=a<.70?'play':a<.85?'sniff':'rest';
    else if(trait(d)===2)activity=a<.55?'watch':a<.82?'rest':'sniff';
    else if(trait(d)===3)activity=a<.55?'explore':a<.86?'sniff':'watch';
    else activity=a<.44?'rest':a<.75?'watch':'sniff';
  }
  let target=position,speed=.8,rest=0,duration=2.8+b*1.6,look=null;
  const heading=(seq*2.399963+d.id*1.8);
  const roam=(radius=.75)=>point(home.x+Math.cos(heading)*(garden(home)?home.rx:1.55)*radius,
                               home.z+Math.sin(heading)*(garden(home)?home.rz:.83)*radius);
  switch(activity){
    case 'quiet':case 'care': speed=0;duration=.5;break;
    case 'water':case 'food':target=bowl(home,activity); speed=.85;duration=2.3;look=point(target.x,target.z+.5);break;
    case 'rest':target=bed(home);rest=.95;speed=.62;duration=6+b*4;break;
    case 'retreat':{
      const dx=home.x-player.x,dz=home.z-player.z,len=Math.hypot(dx,dz)||1;
      target=point(home.x+dx/len*1.2,home.z+dz/len*.65);
      speed=.75;rest=.48;duration=1.2;look=player;break;
    }
    case 'greet':{
      const dx=position.x-player.x,dz=position.z-player.z,len=Math.hypot(dx,dz)||1;
      target=point(player.x+dx/len*.92,player.z+dz/len*.92);
      speed=trait(d)===1?1.18:.82;duration=.85;look=player;break;
    }
    case 'social':{
      const dx=position.x-friend.x,dz=position.z-friend.z,len=Math.hypot(dx,dz)||1;
      target=point(friend.x+dx/len*1.02,friend.z+dz/len*1.02);
      speed=.98;duration=1.55;look=friend;break;
    }
    case 'watch':rest=.64;duration=3.3+b*2.7;look=player;speed=.48;break;
    case 'sniff':target=roam(.65+b*.25);speed=.64;duration=3.2+b*1.7;break;
    case 'play':target=roam(.92);speed=1.42;duration=1.6+b*.9;break;
    case 'explore':target=roam(.65+b*.34);speed=1.0;duration=2.2+b*1.3;break;
  }
  // Old, unwell and mobility-limited dogs move gently regardless of character.
  if(special(d))speed=Math.min(speed,d.condition==='mobility'?.44:.65);
  if(d.health<55)speed=Math.min(speed,.48);
  return {activity,target:clampPoint(target,bounds),speed,rest,duration,look};
}

// Avoid obstacles and prevent centers of dogs from moving closer than their
// local separation limit. If a pair is already close, allow it to move apart.
export function safeStep(position,target,bounds,maxStep,blocked,neighbors=[]) {
  const dx=target.x-position.x,dz=target.z-position.z,dist=Math.hypot(dx,dz);
  if(!Number.isFinite(dist)||!Number.isFinite(maxStep)||dist<.012||maxStep<=0)return point(position.x,position.z);
  const heading=Math.atan2(dx,dz),step=Math.min(dist,maxStep);
  let best=null,score=Infinity;
  for(const off of [0,.45,-.45,.9,-.9,1.35,-1.35,1.8,-1.8]){
    const p=clampPoint(point(position.x+Math.sin(heading+off)*step,position.z+Math.cos(heading+off)*step),bounds);
    if(distance(p,position)<.001||blocked(p.x,p.z))continue;
    if(neighbors.some(n=>{
      const before=distance(position,n),after=distance(p,n);
      return after<n.gap&&after<before-.001;
    }))continue;
    if(off===0)return p; // Straight route is the shortest when it is safe.
    const cost=distance(p,target)+Math.abs(off)*.045;
    if(cost<score){best=p;score=cost;}
  }
  return best??point(position.x,position.z);
}
