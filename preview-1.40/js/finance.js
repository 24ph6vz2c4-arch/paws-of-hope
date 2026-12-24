/* Day-opening forecast and bounded, auditable history. No wall-clock progression. */
(() => {
  'use strict';
  function forecast(s) {
    const coordinator=PawsShelter.has(s,'coordinator');
    const before=s.money,baseIncome=30,adoptionIncome=s.adopted*3,baseCost=10,dogCost=s.dogs.length*3,staffCost=coordinator?6:0;
    const projected=before+baseIncome+adoptionIncome-baseCost-dogCost-staffCost;
    const aid=projected<8?30:0;
    return {day:s.day+1,before,baseIncome,adoptionIncome,baseCost,dogCost,staffCost,aid,after:projected+aid,time:(s.vol?15:12)+(coordinator?2:0)};
  }
  function advance(s) {
    const report=forecast(s);
    s.day=report.day;s.money=report.after;s.time=report.time;s.fund=false;
    s.financeHistory=[...(s.financeHistory??[]),report].slice(-7);
    return report;
  }
  function valid(s) {
    const history=s.financeHistory;
    if(history===undefined)return true;
    if(!Array.isArray(history)||history.length>7)return false;
    let last=0;
    return history.every(r=>{
      if(!r||typeof r!=='object'||Array.isArray(r)||Object.keys(r).length!==10||
        !Number.isSafeInteger(r.day)||r.day<2||r.day<=last||r.day>s.day||
        !Number.isFinite(r.before)||!Number.isFinite(r.after)||
        r.baseIncome!==30||r.baseCost!==10||
        !Number.isSafeInteger(r.adoptionIncome)||r.adoptionIncome<0||r.adoptionIncome%3!==0||
        !Number.isSafeInteger(r.dogCost)||r.dogCost<0||r.dogCost>24||r.dogCost%3!==0||
        ![0,6].includes(r.staffCost)||![0,30].includes(r.aid)||![12,14,15,17].includes(r.time))return false;
      const projected=r.before+r.baseIncome+r.adoptionIncome-r.baseCost-r.dogCost-r.staffCost;
      if(r.aid!==(projected<8?30:0)||r.after!==projected+r.aid)return false;
      last=r.day;return true;
    });
  }
  globalThis.PawsFinance=Object.freeze({forecast,advance,valid});
})();
