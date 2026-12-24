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
  function valid(s){
    if(s.foodStock!==undefined&&(!Number.isSafeInteger(s.foodStock)||s.foodStock<0||s.foodStock>30))return false;
    return s.goals===undefined || (!!s.goals&&typeof s.goals==='object'&&!Array.isArray(s.goals)&&
      Object.entries(s.goals).every(([key,day])=>own(goals,key)&&Number.isSafeInteger(day)&&day>=1&&day<=s.day));
  }
  globalThis.PawsManagement=Object.freeze({goals,goal,claim,valid,stock,canBuyFood,buyFood,actionCost,canPay,payForCare,taskCost,readiness,ready});
})();
