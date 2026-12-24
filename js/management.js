/* Optional operations and care progression; no real-world payments. */
(() => {
  'use strict';
  const goals=Object.freeze({
    water:Object.freeze({field:'water',target:65,reward:10,pl:'Świeża woda',en:'Fresh water'}),
    clean:Object.freeze({field:'clean',target:70,reward:10,pl:'Czyste schronisko',en:'Clean shelter'})
  });
  const own=(o,k)=>Object.hasOwn(o,k);
  function goal(s,key){
    if(!own(goals,key))return null;
    const g=goals[key],total=s.dogs.length,done=s.dogs.filter(d=>d[g.field]>=g.target).length,claimed=s.goals?.[key]===s.day;
    return {...g,total,done,claimed,canClaim:total>0&&done===total&&!claimed};
  }
  function claim(s,key){
    const g=goal(s,key);
    if(!g?.canClaim)return false;
    s.goals={...s.goals,[key]:s.day};s.money+=g.reward;return true;
  }
  const stock=s=>s.foodStock??0;
  const canBuyFood=s=>stock(s)<=25&&s.money>=30&&s.time>=1;
  function buyFood(s){
    if(!canBuyFood(s))return false;
    s.foodStock=stock(s)+5;s.money-=30;s.time--;return true;
  }
  const actionCost=(s,key,base=0)=>key==='feed'&&stock(s)>0?0:base;
  const canPay=(s,key,base=0)=>actionCost(s,key,base)===0||s.money>=actionCost(s,key,base);
  function payForCare(s,key,base=0){
    if(!canPay(s,key,base))return false;
    if(key==='feed'&&stock(s)>0)s.foodStock=stock(s)-1;else s.money-=base;
    return true;
  }
  function taskCost(s,tasks,baseCost){
    let portions=stock(s),total=0;
    for(const task of tasks){if(task.action==='feed'&&portions>0)portions--;else total+=baseCost(task.action);}
    return total;
  }
  function readiness(d){
    const special=!!(d.senior||d.condition||d.forever);
    const field=(key,min)=>({key,value:d[key],min,ok:d[key]>=min});
    return [field('days',1),{key:'vet',value:!!d.vet,min:true,ok:!!d.vet},
      field('food',70),field('water',60),field('clean',70),field('health',special?65:80),
      field('trust',75),...(special?[field('comfort',70)]:[])];
  }
  const ready=d=>!!d&&readiness(d).every(r=>r.ok);
  function recordAdoption(s,d,bruno=false){
    if((s.adoptionLog??[]).some(r=>r.id===d.id))return false;
    const record={id:d.id,p:d.p,day:s.day,days:d.days,bruno:!!bruno,special:!!(d.senior||d.condition||d.forever)};
    s.adoptionLog=[...(s.adoptionLog??[]),record].slice(-30);return true;
  }
  function validAlbum(s){
    const log=s.adoptionLog;
    if(log===undefined)return true;
    if(!Array.isArray(log)||log.length>30||log.length>s.adopted)return false;
    const ids=new Set(),residents=new Set(s.dogs.map(d=>d.id));let last=0;
    return log.every(r=>{
      if(!r||typeof r!=='object'||Array.isArray(r)||Object.keys(r).length!==6||
        !Number.isSafeInteger(r.id)||r.id<1||r.id>=s.nextId||ids.has(r.id)||residents.has(r.id)||
        !Number.isSafeInteger(r.p)||r.p<0||r.p>6||
        !Number.isSafeInteger(r.day)||r.day<1||r.day<last||r.day>s.day||
        !Number.isSafeInteger(r.days)||r.days<0||
        typeof r.bruno!=='boolean'||typeof r.special!=='boolean')return false;
      ids.add(r.id);last=r.day;return true;
    });
  }
  function direction(from,to,angle){
    const dx=to.x-from.x,dz=to.z-from.z,distance=Math.hypot(dx,dz);
    const x=dx*Math.cos(angle)-dz*Math.sin(angle),y=dx*Math.sin(angle)+dz*Math.cos(angle);
    const arrows=['↑','↗','→','↘','↓','↙','←','↖'];
    const sector=(Math.round(Math.atan2(x,-y)/(Math.PI/4))+8)%8;
    return {distance,arrow:arrows[sector],near:distance<2.25};
  }
  function forecastDog(s,d,day=s.day){
    const cap=n=>Math.max(0,Math.min(100,n)),special=!!(d.senior||d.condition||d.forever);
    const next={days:d.days+1,food:cap(d.food-20),water:cap(d.water-25),clean:cap(d.clean-15),trust:cap(d.trust-10),
      bond:cap(Math.round(cap(d.bond??(d.trust*.6+(special?d.comfort:72)*.25+d.health*.15)))-5),health:d.health};
    if(special)next.comfort=cap(d.comfort-PawsShelter.comfortLoss(s));
    if(d.condition&&d.careDay!==day)next.health=cap(next.health-4);
    if(next.food<35||next.water<25||next.clean<30)next.health=cap(next.health-10);
    return next;
  }
  function advanceResidents(s,previousDay){
    for(const d of s.dogs)Object.assign(d,forecastDog(s,d,previousDay));
  }
  function valid(s){
    if(!validAlbum(s))return false;
    if(s.foodStock!==undefined&&(!Number.isSafeInteger(s.foodStock)||s.foodStock<0||s.foodStock>30))return false;
    return s.goals===undefined || (!!s.goals&&typeof s.goals==='object'&&!Array.isArray(s.goals)&&
      Object.entries(s.goals).every(([key,day])=>own(goals,key)&&Number.isSafeInteger(day)&&day>=1&&day<=s.day));
  }
  globalThis.PawsManagement=Object.freeze({goals,goal,claim,valid,stock,canBuyFood,buyFood,actionCost,canPay,payForCare,taskCost,readiness,ready,recordAdoption,validAlbum,direction,forecastDog,advanceResidents});
})();
