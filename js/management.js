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
  function valid(s){
    return s.goals===undefined || (!!s.goals&&typeof s.goals==='object'&&!Array.isArray(s.goals)&&
      Object.entries(s.goals).every(([key,day])=>own(goals,key)&&Number.isSafeInteger(day)&&day>=1&&day<=s.day));
  }
  globalThis.PawsManagement=Object.freeze({goals,goal,claim,valid});
})();
