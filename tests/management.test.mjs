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
