import test from 'node:test';
import assert from 'node:assert/strict';
await import('../js/shelter.js');
await import('../js/finance.js');
await import('../js/management.js');
await import('../js/save.js');
const F=PawsFinance,S=PawsShelter;
const game=()=>({day:1,money:250,time:12,adopted:0,nextId:1,dogs:[],vol:false,fund:true});
test('forecast preserves legacy morning economics and is pure',()=>{
  const s=game(),copy=structuredClone(s);
  assert.deepEqual(F.forecast(s),{day:2,before:250,baseIncome:30,adoptionIncome:0,baseCost:10,dogCost:0,staffCost:0,aid:0,after:270,time:12});
  assert.deepEqual(s,copy);F.advance(s);
  assert.deepEqual([s.day,s.money,s.time,s.fund],[2,270,12,false]);
  assert.deepEqual(PawsSave.decode(PawsSave.encode(s)),s);
});
test('coordinator charges recurring wage and adds time only on next day',()=>{
  const s=game();assert.equal(S.purchase(s,'coordinator'),true);
  assert.deepEqual([s.money,s.time],[150,10]);
  s.vol=true;const report=F.advance(s);
  assert.deepEqual([s.money,s.time,report.staffCost],[164,17,6]);
});
test('emergency aid is included once and settlements stay bounded',()=>{
  const s=game();s.money=-20;let report=F.advance(s);
  assert.deepEqual([report.aid,report.after],[30,30]);
  for(let i=0;i<10;i++)F.advance(s);
  assert.equal(s.financeHistory.length,7);assert.equal(s.financeHistory.at(-1).day,s.day);
  assert.ok(PawsSave.parse(JSON.stringify(s)));
});
test('corrupt report arithmetic and excessive history are rejected',()=>{
  const s=game();F.advance(s);s.financeHistory[0].after++;
  assert.equal(PawsSave.parse(JSON.stringify(s)),null);
  s.financeHistory=[];for(let i=0;i<8;i++)s.financeHistory.push(F.forecast(s));
  assert.equal(PawsSave.parse(JSON.stringify(s)),null);
});
