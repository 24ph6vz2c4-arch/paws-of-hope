import test from 'node:test';
import assert from 'node:assert/strict';
import {gaitProfile,advanceGait,pawCycle,reactionTarget,blendReaction,BALL_RADIUS,chooseFetchTarget,beginFetch,advanceFetch,fetchBallPose,throwGesture} from '../js/dog-motion.mjs';
const TAU=Math.PI*2;
const keeper={x:0,z:6.4},dog={x:1,z:7.3};
test('gait progress depends on actual travel, not frame count or idle time',()=>{
 const g=gaitProfile(1);
 assert.equal(advanceGait(.2,0,.64,g),.2);
 const whole=advanceGait(0,.8,.64,g);
 let phased=0;for(let i=0;i<20;i++)phased=advanceGait(phased,.04,.64,g);
 assert.ok(Math.abs(whole-phased)<1e-8);
});
test('slow walk, fast diagonal trot and zero speed are bounded',()=>{
 const idle=gaitProfile(0),walk=gaitProfile(.55),run=gaitProfile(3);
 assert.equal(idle.power,0);assert.equal(walk.trot,0);assert.equal(run.trot,1);
 for(let i=0;i<32;i++){
   const phase=i/32*TAU;
   assert.deepEqual(pawCycle(phase,run,true,1),pawCycle(phase,run,false,-1));
   assert.deepEqual(pawCycle(phase,run,true,-1),pawCycle(phase,run,false,1));
   const idlePaw=pawCycle(phase,idle,true,1);
   assert.ok(Math.abs(idlePaw.step)<1e-9&&Math.abs(idlePaw.lift)<1e-9);
   for(const g of [walk,run,gaitProfile(1.0)])for(const front of [true,false])for(const side of [-1,1]){
     const p=pawCycle(phase,g,front,side);
     assert.ok(Number.isFinite(p.step)&&p.lift>=0&&p.lift<=.151&&Math.abs(p.step)<=.36);
   }
 }
 assert.notDeepEqual(pawCycle(TAU*.12,walk,true,-1),pawCycle(TAU*.12,walk,false,1));
});
test('paw trajectory joins swing and stance continuously',()=>{
 const g=gaitProfile(1.5),phase=g.duty*TAU;
 assert.ok(Math.abs(pawCycle(phase-1e-6,g,true,-1).step-pawCycle(phase+1e-6,g,true,-1).step)<1e-5);
 assert.ok(Math.abs(pawCycle(-1e-6,g,true,-1).step-pawCycle(1e-6,g,true,-1).step)<1e-5);
});
test('trusted petting, fearful retreat, rest and Bruno quiet poses differ gently',()=>{
 const joy=reactionTarget({pet:true,trust:90}),shy=reactionTarget({pet:true,trust:25}),retreat=reactionTarget({activity:'retreat',trust:20});
 assert.ok(joy.joy>shy.joy&&shy.caution>joy.caution&&retreat.caution===1);
 assert.deepEqual(reactionTarget({quiet:true,pet:true,trust:90}),{joy:0,caution:0,bow:0,relax:0});
 assert.equal(reactionTarget({resting:.9}).relax,.9);
 const blend=blendReaction(null,joy,.016);
 assert.ok(blend.joy>0&&blend.joy<joy.joy);
 assert.equal(reactionTarget({fetchPhase:'celebrate'}).bow,.75);
});
test('fetch target is reachable and avoids blocked space',()=>{
 const target=chooseFetchTarget(keeper,dog,0,()=>false);
 assert.ok(target.z>keeper.z&&Math.hypot(target.x-keeper.x,target.z-keeper.z)>=1.8);
 assert.equal(chooseFetchTarget(keeper,dog,0,()=>true),null);
 const wall=(x,z)=>z>7.55;
 const other=chooseFetchTarget(keeper,dog,0,wall);
 assert.ok(other&&other.z<=7.55);
});
test('fetch progresses through throw, chase, carry and return; ball is not visible after collection',()=>{
 const target={x:0,z:9.2},session=beginFetch(keeper,target);
 assert.equal(session.phase,'throw');
 assert.ok(fetchBallPose(session).y>1);
 const air=advanceFetch(session,.5,{dog,keeper});assert.ok(fetchBallPose(air).y>1);
 let s=advanceFetch(air,.5,{dog,keeper});
 assert.equal(s.phase,'chase');assert.equal(fetchBallPose(s).y,BALL_RADIUS);
 s=advanceFetch(s,.1,{dog:target,keeper});assert.equal(s.phase,'return');assert.equal(fetchBallPose(s).carried,true);
 s=advanceFetch(s,.1,{dog:{x:keeper.x+.8,z:keeper.z},keeper});assert.equal(s.phase,'celebrate');assert.equal(fetchBallPose(s),null);
 s=advanceFetch(s,1.2,{dog,keeper});assert.equal(s.phase,'done');
});
test('unreachable toy or moving keeper cannot leave a permanent stuck fetch',()=>{
 const state=beginFetch(keeper,{x:0,z:9.2});
 const chase=advanceFetch(state,1,{dog,keeper});
 assert.equal(advanceFetch(chase,9,{dog,keeper}).phase,'cancelled');
 const returning=advanceFetch(chase,.1,{dog:chase.target,keeper});
 assert.equal(advanceFetch(returning,11,{dog:chase.target,keeper}).phase,'cancelled');
 assert.equal(fetchBallPose({...returning,phase:'cancelled'}),null);
});
test('throw gesture winds up, releases and resets',()=>{
 const wind=throwGesture(.16),release=throwGesture(.42),end=throwGesture(.92);
 assert.ok(wind.shoulder>0&&release.shoulder<0&&Math.abs(end.shoulder)<.001);
});
