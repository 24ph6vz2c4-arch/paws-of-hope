import test from 'node:test';
import assert from 'node:assert/strict';
import {ACTIVITY,activityLabel,priorityActivity,decideDog,homeBounds,homeIdentity,safeStep} from '../js/dog-behavior.mjs';
const dog=(overrides={})=>({id:1,personality:1,trust:65,food:80,water:80,health:90,comfort:80,bond:65,...overrides});
const home={x:0,z:1.3,rx:1.55,rz:.65,key:0};
const garden={x:3.2,z:7.8,rx:.68,rz:.35,key:'garden0'};
const context=(overrides={})=>({home,position:{x:0,z:1.3},player:{x:0,z:6.4},seq:0,...overrides});

test('hydration and hunger drive seeking actions without consuming resources',()=>{
  const d=dog({water:10,food:15}),before=JSON.stringify(d);
  const a=decideDog(d,context());
  assert.equal(a.activity,'water');assert.ok(a.target.x>1.8);
  assert.equal(decideDog(dog({food:15}),context()).activity,'food');
  assert.equal(JSON.stringify(d),before);
});

test('fragile dogs rest and mobility-limited dogs move gently',()=>{
  assert.equal(decideDog(dog({health:20,water:10}),context()).activity,'rest');
  const d=dog({senior:true,condition:'mobility',water:15});
  const a=decideDog(d,context({home:garden,position:garden}));
  assert.equal(a.activity,'water');assert.ok(a.speed<=.44);
  assert.equal(decideDog(dog({senior:true,comfort:20}),context({home:garden})).activity,'rest');
});

test('a shy dog backs off from a nearby keeper; trusted dogs approach safely',()=>{
  const c=context({player:{x:1.7,z:1.3}});
  const a=decideDog(dog({personality:2,trust:30}),c);
  assert.equal(a.activity,'retreat');assert.ok(a.target.x<0);
  const b=decideDog(dog({personality:2,trust:90}),c);
  assert.equal(b.activity,'greet');assert.ok(b.target.x>0&&b.target.x<c.player.x);
  assert.equal(decideDog(dog({personality:2,trust:65}),c).activity,'watch');
  assert.equal(decideDog(dog({personality:1,trust:65}),c).activity,'greet');
});

test('Bruno remains governed by his quiet-visit story and care overrides',()=>{
  const d=dog({personality:2,trust:25,water:15});
  assert.equal(priorityActivity(d,context({bruno:true})),'rest');
  assert.equal(priorityActivity(d,context({bruno:true,care:'water'})),'care');
  assert.equal(priorityActivity(d,context({bruno:true,care:'pet',quiet:true})),'quiet');
  assert.equal(priorityActivity(dog({personality:2,trust:75}),context({bruno:true,player:{x:0,z:2}})),'greet');
});

test('five personalities choose meaningfully different routines',()=>{
  const choices=p=>Array.from({length:40},(_,seq)=>decideDog(dog({personality:p}),context({seq})).activity);
  assert.ok(choices(0).filter(x=>x==='rest').length>10);
  assert.ok(choices(1).filter(x=>x==='play').length>15);
  assert.ok(choices(2).every(x=>['watch','rest','sniff'].includes(x)));
  assert.ok(choices(3).filter(x=>x==='explore').length>10);
  assert.ok(choices(4).every(x=>['watch','rest','sniff'].includes(x)));
});

test('social choice requires trust of both dogs and stays optional',()=>{
  const friendly=context({friend:{x:1,z:1.3,trust:80}});
  const seqs=Array.from({length:50},(_,seq)=>seq);
  assert.ok(seqs.some(seq=>decideDog(dog(),{...friendly,seq}).activity==='social'));
  assert.ok(seqs.every(seq=>decideDog(dog({trust:30}),{...friendly,seq}).activity!=='social'));
  assert.ok(seqs.every(seq=>decideDog(dog(),{...friendly,friend:{...friendly.friend,trust:30},seq}).activity!=='social'));
});

test('all decisions are deterministic and within the assigned area',()=>{
  for(const h of [home,garden])for(let personality=0;personality<5;personality++)for(let seq=0;seq<30;seq++){
    const d=dog({personality}),c=context({home:h,position:h,player:{x:20,z:20},seq});
    const a=decideDog(d,c),b=homeBounds(h);
    assert.deepEqual(a,decideDog(d,c));assert.ok(a.target.x>=b.minX&&a.target.x<=b.maxX&&a.target.z>=b.minZ&&a.target.z<=b.maxZ);
    assert.ok(ACTIVITY[a.activity]);assert.ok(activityLabel(a.activity,'pl'));assert.ok(activityLabel(a.activity,'en'));
  }
  assert.notEqual(homeIdentity(home),homeIdentity({...home,z:1.95}));
});

test('safe movement refuses walls and separates nearby dogs',()=>{
  const b=homeBounds(home),p={x:0,z:1.3};
  const moved=safeStep(p,{x:2,z:1.3},b,.1,()=>false);
  assert.ok(moved.x>0&&moved.x<=.10001);
  const wall=safeStep(p,{x:2,z:1.3},b,.1,()=>true);
  assert.deepEqual(wall,p);
  const avoided=safeStep(p,{x:2,z:1.3},b,.1,()=>false,[{x:.4,z:1.3,gap:.8}]);
  assert.ok(Math.hypot(avoided.x-.4,avoided.z-1.3)>=.399);
  const edge=safeStep({x:b.maxX,z:1.3},{x:9,z:1.3},b,.2,()=>false);
  assert.ok(edge.x<=b.maxX);
});
