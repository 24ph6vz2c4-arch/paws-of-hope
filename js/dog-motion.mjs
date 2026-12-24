/* Paws of Hope 1.29 — pose and fetch math. No renderer or save dependencies. */
const TAU=Math.PI*2;
const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v));
const smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
const lerp=(a,b,t)=>a+(b-a)*t;
const wrap=v=>((v%1)+1)%1;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const point=(x,z)=>({x,z});
export const BALL_RADIUS=.095;
export function gaitProfile(rawSpeed) {
  const speed=Number.isFinite(rawSpeed)?Math.max(0,rawSpeed):0;
  const power=smooth(speed/.58),trot=smooth((speed-.65)/1.25);
  const cycle=lerp(.32,.68,trot);
  return {power,trot,cycle,duty:lerp(.70,.52,trot),stride:cycle*lerp(.70,.52,trot)};
}
export function advanceGait(phase,travel,scale,profile) {
  return phase+Math.max(0,travel)/Math.max(.05,scale)/profile.cycle*TAU;
}
export function pawCycle(phase,profile,front,side) {
  // At walk speed the four paws strike separately. At speed, diagonal
  // pairs synchronize. Interpolate around the circular phase, not across it.
  const walk=(front?0:.25)+(side>0?.5:0);
  const trot=(front?side>0:side<0)?.5:0;
  const offset=walk+(wrap(trot-walk+.5)-.5)*profile.trot;
  const p=wrap(phase/TAU+offset),stride=profile.stride*profile.power;
  if(p<profile.duty)return {step:stride*(.5-p/profile.duty),lift:0,tilt:0,stance:true};
  const u=(p-profile.duty)/(1-profile.duty);
  return {step:stride*(-.5+smooth(u)),lift:lerp(.085,.15,profile.trot)*Math.pow(Math.sin(Math.PI*u),1.25)*profile.power,
    tilt:.22*Math.sin(TAU*u)*profile.power,stance:false};
}
export function reactionTarget({activity,trust=75,pet=false,quiet=false,fetchPhase='idle',resting=0,moving=0}={}) {
  if(quiet)return {joy:0,caution:0,bow:0,relax:0};
  const caution=activity==='retreat'?1:pet&&trust<45?.75:activity==='watch'&&trust<45?.55:0;
  const joy=Math.max(0,Math.min(1,(pet?(trust<45?.5:.95):fetchPhase==='celebrate'?1:fetchPhase==='return'?.72:activity==='greet'?.72:activity==='play'?.55:0)-caution*.5));
  const bow=fetchPhase==='celebrate'&&moving<.15?.75:0;
  return {joy,caution,bow,relax:clamp(resting)};
}
export function blendReaction(previous,target,dt) {
  const blend=1-Math.exp(-Math.max(0,dt)*5.5);
  return Object.fromEntries(Object.keys(target).map(k=>[k,lerp(previous?.[k]??0,target[k],blend)]));
}
function pathClear(a,b,blocked,padding=0) {
  const steps=Math.max(1,Math.ceil(distance(a,b)/.16));
  for(let i=1;i<=steps;i++){
    const x=lerp(a.x,b.x,i/steps),z=lerp(a.z,b.z,i/steps);
    if(blocked(x,z)||padding&&[[-padding,0],[padding,0],[0,-padding],[0,padding]].some(([dx,dz])=>blocked(x+dx,z+dz)))return false;
  }
  return true;
}
export function chooseFetchTarget(keeper,dog,heading,blocked) {
  // Prefer a forward throw in an open area; never deliberately throw through a wall
  // or choose a destination the dog cannot initially reach on a clear route.
  for(const length of [2.8,2.25,1.8])for(const offset of [0,.5,-.5,1,-1,1.6,-1.6,Math.PI]){
    const a=heading+offset,target=point(keeper.x+Math.sin(a)*length,keeper.z+Math.cos(a)*length);
    if(distance(dog,target)<.7||!pathClear(keeper,target,blocked,.14)||!pathClear(dog,target,blocked,.23))continue;
    return target;
  }
  return null;
}
export function beginFetch(keeper,target) {
  const heading=Math.atan2(target.x-keeper.x,target.z-keeper.z);
  const origin={x:keeper.x+Math.sin(heading)*.32,z:keeper.z+Math.cos(heading)*.32,y:1.04};
  return {phase:'throw',elapsed:0,origin,target:{x:target.x,z:target.z},heading};
}
export function advanceFetch(state,dt,{dog,keeper}) {
  if(!state||['done','cancelled'].includes(state.phase))return state;
  const elapsed=state.elapsed+Math.max(0,dt);
  const next=phase=>({...state,phase,elapsed:0});
  if(state.phase==='throw'&&elapsed>=.92)return next('chase');
  if(state.phase==='chase'){
    if(distance(dog,state.target)<.28)return next('return');
    if(elapsed>8)return next('cancelled');
  }
  if(state.phase==='return'){
    if(distance(dog,keeper)<.98)return next('celebrate');
    if(elapsed>10)return next('cancelled');
  }
  if(state.phase==='celebrate'&&elapsed>=1.15)return next('done');
  return {...state,elapsed};
}
export function fetchBallPose(state) {
  if(!state||['celebrate','done','cancelled'].includes(state.phase))return null;
  if(state.phase==='return')return {carried:true};
  if(state.phase==='chase')return {...state.target,y:BALL_RADIUS,carried:false};
  const t=clamp((state.elapsed-.16)/.76);
  return {x:lerp(state.origin.x,state.target.x,t),z:lerp(state.origin.z,state.target.z,t),
    y:lerp(state.origin.y,BALL_RADIUS,t)+1.2*4*t*(1-t),carried:false};
}
export function throwGesture(elapsed) {
  const wind=smooth(elapsed/.16),release=smooth((elapsed-.16)/.26),settle=smooth((elapsed-.42)/.5);
  return {shoulder:lerp(lerp(.72,-1.50,release),0,settle)*wind,
    elbow:lerp(lerp(-1.1,-.12,release),-.16,settle),twist:(.28*wind-.48*release)*(1-settle)};
}
