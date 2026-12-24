import test from 'node:test';
import assert from 'node:assert/strict';
await import('../js/shelter.js');
await import('../js/finance.js');
await import('../js/management.js');
await import('../js/save.js');
import {homeBounds,decideDog} from '../js/dog-behavior.mjs';
const S=globalThis.PawsShelter;
const dog=id=>({id,p:0,days:0,food:65,water:65,clean:65,health:65,trust:45,senior:false});
const game=()=>({day:1,money:250,time:12,adopted:0,nextId:9,dogs:Array.from({length:6},(_,i)=>dog(i+1))});
test('construction is atomic, increases capacity once and costs money/time',()=>{
  const s=game();assert.equal(S.capacity(s),6);
  assert.equal(S.purchase(s,'unknown'),false);
  assert.equal(S.purchase(s,'expansion'),true);
  assert.deepEqual([s.money,s.time,S.capacity(s)],[130,10,8]);
  const copy=structuredClone(s);
  assert.equal(S.purchase(s,'expansion'),false);assert.deepEqual(s,copy);
});
test('cannot purchase with inadequate funds or time',()=>{
  for(const [money,time] of [[119,12],[250,1]]){
    const s={...game(),money,time},copy=structuredClone(s);
    assert.equal(S.purchase(s,'expansion'),false);assert.deepEqual(s,copy);
  }
});
test('save validates expansion and resident limits',()=>{
  const s=game();assert.ok(PawsSave.parse(JSON.stringify(s)));
  s.dogs.push(dog(7));assert.equal(PawsSave.parse(JSON.stringify(s)),null);
  S.purchase(s,'expansion');s.dogs.push(dog(8));assert.deepEqual(PawsSave.decode(PawsSave.encode(s)),s);
  s.shelter.expansion='true';assert.equal(PawsSave.parse(JSON.stringify(s)),null);
  s.shelter={expansion:true,unknown:true};assert.equal(PawsSave.parse(JSON.stringify(s)),null);
  s.shelter={expansion:true};s.nextId=10;s.dogs.push(dog(9));assert.equal(PawsSave.parse(JSON.stringify(s)),null);
});
test('expansion provides valid distinct north and garden homes',()=>{
  const s=game();S.purchase(s,'expansion');s.dogs.push(dog(7),dog(8));
  for(const d of s.dogs.slice(6)){
    const home=S.home(s,d),bounds=homeBounds(home);
    assert.equal(home.key,'north');assert.ok(home.z>=bounds.minZ&&home.z<=bounds.maxZ);
    const decision=decideDog({...d,water:10},{home,position:home,player:{x:10,z:10}});
    assert.ok(decision.target.z>=bounds.minZ&&decision.target.z<=bounds.maxZ);
  }
  s.dogs.forEach(d=>d.senior=true);
  const a=S.home(s,s.dogs[6]),b=S.home(s,s.dogs[7]);
  assert.equal(a.key,'garden6');assert.equal(b.key,'garden7');assert.ok(b.x-a.x>2.4);
});
test('bedding and enrichment are independent, persistent and purchased once',()=>{
  const s=game();assert.equal(S.comfortLoss(s),12);assert.equal(S.careBonus(s,'walk'),0);
  assert.equal(S.purchase(s,'beds'),true);assert.equal(S.comfortLoss(s),7);assert.equal(S.careBonus(s,'walk'),0);
  assert.equal(S.purchase(s,'yard'),true);assert.equal(S.careBonus(s,'walk'),5);
  assert.equal(S.careBonus(s,'pet'),0);assert.deepEqual([s.money,s.time],[105,9]);
  assert.equal(S.purchase(s,'yard'),false);assert.deepEqual(PawsSave.decode(PawsSave.encode(s)),s);
});
