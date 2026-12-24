/* A view of residents, not a new game-state field. */
(() => {
  'use strict';
  function rows(dogs,needs,filter='all'){
    const list=dogs.map((dog,index)=>{
      const active=needs(dog);
      return {dog,index,urgent:active.filter(n=>n.level===2).length,active:active.length,special:!!(dog.senior||dog.condition||dog.forever)};
    });
    if(filter==='urgent')return list.filter(r=>r.urgent).sort((a,b)=>b.urgent-a.urgent||b.active-a.active||a.index-b.index);
    if(filter==='special')return list.filter(r=>r.special);
    return list;
  }
  globalThis.PawsRoster=Object.freeze({rows});
})();
