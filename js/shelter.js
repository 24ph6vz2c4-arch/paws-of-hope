/* Shelter development: shared economy, validation and physical resident slots. */
(() => {
  'use strict';
  const catalog=Object.freeze({
    expansion:Object.freeze({money:120,time:2,pl:'Rozbuduj schronisko',en:'Expand shelter',descriptionPL:'Nowy kojec i dwa dodatkowe miejsca w ogrodzie. Pojemność: 8 psów.',descriptionEN:'One new kennel and two additional garden stations. Capacity: 8 dogs.'})
  });
  const special=d=>!!(d.senior||d.condition||d.forever);
  const has=(s,key)=>s.shelter?.[key]===true;
  const capacity=s=>has(s,'expansion')?8:6;
  function valid(s) {
    return s.shelter===undefined || (!!s.shelter && typeof s.shelter==='object' &&
      !Array.isArray(s.shelter) && Object.entries(s.shelter).every(([key,v])=>Object.hasOwn(catalog,key)&&typeof v==='boolean'));
  }
  function canBuy(s,key) {
    const item=Object.hasOwn(catalog,key)&&catalog[key];
    return !!item&&!has(s,key)&&s.money>=item.money&&s.time>=item.time;
  }
  function purchase(s,key) {
    if(!canBuy(s,key))return false;
    const item=catalog[key];
    s.money-=item.money;s.time-=item.time;
    s.shelter={...s.shelter,[key]:true};
    return true;
  }
  function home(s,d) {
    const i=s.dogs.filter(x=>special(x)===special(d)).findIndex(x=>x.id===d.id);
    if(special(d))return {x:i<6?3.2+(i%3)*3.3:-3+(i-6)*2.75,z:i<6?7.8+Math.floor(i/3)*1.9:9.4,rx:.68,rz:.35,key:'garden'+i};
    if(i>=6)return {x:0,z:-5.5+(i-6)*.65,rx:1.55,rz:.65,key:'north',kind:'kennel',offsetZ:-6.8};
    return {x:-6+(i%3)*6,z:1.3+(i>=3?.65:0),rx:1.55,rz:.65,key:-6+(i%3)*6};
  }
  globalThis.PawsShelter=Object.freeze({catalog,has,capacity,valid,canBuy,purchase,home});
})();
