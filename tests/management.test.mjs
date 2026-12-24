import test from 'node:test';
import assert from 'node:assert/strict';
await import('../js/shelter.js');
await import('../js/management.js');
const M=PawsManagement;
const game=()=>({day:3,money:20,time:4,dogs:[{water:70,clean:80},{water:64,clean:70}]});
test('daily care goals reflect all residents, no empty-shelter rewards',()=>{
 const s=game();assert.equal(M.goal(s,'water').canClaim,false);assert.equal(M.goal(s,'clean').canClaim,true);
 assert.equal(M.claim(s,'water'),false);assert.equal(M.goal({...s,dogs:[]},'clean').canClaim,false);
});
test('goal reward is explicit and exactly once per day, new day resets',()=>{
 const s=game();assert.equal(M.claim(s,'clean'),true);assert.equal(s.money,30);assert.equal(s.time,4);
 assert.equal(M.claim(s,'clean'),false);assert.equal(s.money,30);s.day++;assert.equal(M.claim(s,'clean'),true);
 assert.equal(M.valid(s),true);assert.equal(M.valid({...s,goals:{clean:s.day+1}}),false);
 assert.equal(M.valid({...s,goals:{unknown:1}}),false);
});

test('bulk supply purchase is atomic, bounded and discounted',()=>{
 const s={...game(),money:90};assert.equal(M.buyFood(s),true);assert.deepEqual([s.money,s.time,s.foodStock],[60,3,5]);
 const full={...s,foodStock:26};assert.equal(M.buyFood(full),false);assert.equal(full.foodStock,26);
 assert.equal(M.valid({...s,foodStock:31}),false);assert.equal(M.valid({...s,foodStock:-1}),false);
});
test('feeding consumes stock before money; task estimates allocate stock only once',()=>{
 const s={...game(),money:1,foodStock:2};assert.equal(M.actionCost(s,'feed',8),0);
 assert.equal(M.taskCost(s,[{action:'feed'},{action:'feed'},{action:'feed'},{action:'vet'}],k=>k==='feed'?8:25),33);
 assert.equal(M.payForCare(s,'feed',8),true);assert.deepEqual([s.money,s.foodStock],[1,1]);
 assert.equal(M.payForCare(s,'feed',8),true);assert.equal(M.payForCare(s,'feed',8),false);assert.equal(s.money,1);
 assert.equal(M.canPay({...s,money:-5},'water',0),true);
});

test('adoption threshold is identical to established readiness rules',()=>{
 const d={days:1,vet:true,food:70,water:60,clean:70,health:80,trust:75,comfort:30};
 assert.equal(M.ready(d),true);assert.equal(M.readiness(d).length,7);
 for(const key of ['days','food','water','clean','health','trust'])assert.equal(M.ready({...d,[key]:d[key]-1}),false,key);
 assert.equal(M.ready({...d,vet:false}),false);
 const senior={...d,senior:true,health:65,comfort:70};assert.equal(M.ready(senior),true);
 assert.equal(M.readiness(senior).length,8);assert.equal(M.ready({...senior,comfort:69}),false);
});

test('adoption album preserves facts and validates records',()=>{
 const d={id:2,p:1,days:3,senior:true},s={day:5,dogs:[d],nextId:3,adopted:1};
 assert.equal(M.recordAdoption(s,d),true);assert.equal(M.recordAdoption(s,d),false);
 s.dogs=[];assert.equal(M.validAlbum(s),true);assert.equal(s.adoptionLog[0].special,true);
 assert.equal(M.validAlbum({...s,dogs:[d]}),false);assert.equal(M.validAlbum({...s,adopted:0}),false);
 assert.equal(M.validAlbum({...s,adoptionLog:[{...s.adoptionLog[0],day:6}]}),false);
});

test('resident directions follow camera axes and use actual distance',()=>{
 const from={x:0,z:0};
 assert.equal(M.direction(from,{x:0,z:-5},0).arrow,'↑');
 assert.equal(M.direction(from,{x:5,z:0},0).arrow,'→');
 assert.equal(M.direction(from,{x:5,z:0},Math.PI/2).arrow,'↓');
 assert.equal(M.direction(from,{x:1,z:1},0).near,true);
 assert.equal(M.direction(from,{x:3,z:4},0).distance,5);
});

test('tomorrow preview and real day decay agree, including chronic care and bedding',()=>{
 const d={id:1,days:2,food:50,water:45,clean:40,trust:65,bond:55,health:70,comfort:60,senior:true,condition:'chronic',careDay:3};
 const s={day:4,dogs:[d],shelter:{beds:true}};
 const before=structuredClone(s),predicted=M.forecastDog(s,d);
 assert.deepEqual(s,before);
 assert.deepEqual(predicted,{days:3,food:30,water:20,clean:25,trust:55,bond:50,health:56,comfort:53});
 s.day++;M.advanceResidents(s,4);assert.deepEqual(s.dogs[0],{...before.dogs[0],...predicted});
 assert.equal(M.forecastDog({...before}, {...before.dogs[0],careDay:4}).health,60);
});
