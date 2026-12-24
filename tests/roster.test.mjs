import test from 'node:test';
import assert from 'node:assert/strict';
await import('../js/roster.js');
const dogs=[{id:1},{id:2,senior:true},{id:3,condition:'chronic'},{id:4,forever:true}];
const needs=d=>d.id===1?[{level:2}]:d.id===3?[{level:2},{level:2},{level:1}]:[];
test('urgent roster sorts by urgency and full roster retains admission order',()=>{
  const before=structuredClone(dogs);
  assert.deepEqual(PawsRoster.rows(dogs,needs,'all').map(r=>r.dog.id),[1,2,3,4]);
  assert.deepEqual(PawsRoster.rows(dogs,needs,'urgent').map(r=>r.dog.id),[3,1]);
  assert.deepEqual(PawsRoster.rows(dogs,needs,'special').map(r=>r.dog.id),[2,3,4]);
  assert.deepEqual(dogs,before);
});
test('empty filter is safe and reports zero rows',()=>assert.deepEqual(PawsRoster.rows(dogs,()=>[],'urgent'),[]));
