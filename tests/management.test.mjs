import test from 'node:test';
import assert from 'node:assert/strict';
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
