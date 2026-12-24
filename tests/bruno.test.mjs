import {test} from 'node:test';
import assert from 'node:assert/strict';
import {quietVisitPose} from '../js/bruno-visit.mjs';

test('initial visit starts resting and does not approach', () => {
  assert.deepEqual(quietVisitPose(0,false), {watch:0,relax:0,approach:0,rest:.94});
  assert.equal(quietVisitPose(30,false).approach,0);
});
test('experienced visit approaches only after warmup', () => {
  assert.equal(quietVisitPose(2.8,true).approach,0);
  assert.ok(quietVisitPose(3.5,true).approach > 0);
  assert.equal(quietVisitPose(4.3,true).approach,1);
});
test('pose weights and rest remain bounded', () => {
  for (const experienced of [false,true]) for(let t=0;t<=20;t+=.1)
    for (const w of Object.values(quietVisitPose(t,experienced)))
      assert.ok(w >= -1e-12 && w <= 1+1e-12); // Floating-point roundoff.
});
