import test from 'node:test';
import assert from 'node:assert/strict';
await import('../js/shelter.js');
await import('../js/finance.js');
await import('../js/management.js');
await import('../js/save.js');
const {KEY,BACKUP,DAMAGED,parse,decode,encode,create}=globalThis.PawsSave;
const game=(day=1)=>({day,money:250,time:12,adopted:0,vol:false,fund:false,nextId:2,dogs:[{id:1,p:0,food:65,water:65,clean:65,health:65,trust:45,days:0,vet:false,senior:false,comfort:45}]});
function memory(initial={}) {
  const values=new Map(Object.entries(initial));let denied=null;
  return {values,deny:key=>{denied=key;},getItem:key=>values.get(key)??null,setItem(key,value){if(key===denied)throw new Error('quota');values.set(key,value);}};
}

test('existing save key and full clinic / Bruno data round-trip',()=>{
  const state=game();state.dogs[0].medicalHistory=[{day:1,before:65,after:100,followup:false,checks:['weight'],findings:[{test:'weight',result:'Game weight: 4.3 kg'}]}];state.bruno={dogId:1,quietVisits:2};
  assert.deepEqual(decode(encode(state)),state);
  assert.deepEqual(decode(JSON.stringify(state)),state);
  const m=memory({[KEY]:JSON.stringify(state)}), store=create(()=>m);
  assert.deepEqual(store.load(),{state,status:'ok'});assert.equal(store.write(state),'ok');assert.equal(m.getItem(BACKUP),null);
});

test('legacy save may lack added dog fields; migration retains progress',()=>{
  const state=game(5);delete state.dogs[0].water;delete state.dogs[0].comfort;
  const m=memory({'paws-3d-test-v117':JSON.stringify(state)}),store=create(()=>m);
  assert.deepEqual(store.load(),{state,status:'migrated'});
  assert.equal(store.write(state),'ok');assert.deepEqual(parse(m.getItem(KEY)),state);
});

test('backup of previous progress rotates on changes, not repeated renders',()=>{
  const m=memory(),store=create(()=>m);assert.equal(store.load().status,'fresh');
  assert.equal(store.write(game()),'ok');assert.equal(m.getItem(BACKUP),null);
  assert.equal(store.write(game(2)),'ok');assert.equal(store.write(game(2)),'ok');
  assert.deepEqual(store.backup(),game());assert.deepEqual(parse(m.getItem(KEY)),game(2));
});

test('corrupted current save is preserved and previous copy recovered',()=>{
  const m=memory({[KEY]:'{broken',[BACKUP]:JSON.stringify(game(3))}),store=create(()=>m);
  assert.deepEqual(store.load(),{state:game(3),status:'recovered'});
  assert.equal(m.getItem(DAMAGED),'{broken');assert.equal(store.write(game(3)),'ok');
  assert.deepEqual(parse(m.getItem(KEY)),game(3));assert.deepEqual(store.backup(),game(3));
});

test('unrecoverable current save cannot be wiped without explicit replacement',()=>{
  const m=memory({[KEY]:'{broken'}),store=create(()=>m);
  assert.equal(store.load().status,'damaged');assert.equal(store.write(game()),'blocked');
  assert.equal(m.getItem(KEY),'{broken');assert.equal(store.write(game(),{replace:true}),'ok');
  assert.equal(m.getItem(DAMAGED),'{broken');assert.deepEqual(parse(m.getItem(KEY)),game());
});

test('quota failure leaves current valid state intact and returns warning',()=>{
  const m=memory({[KEY]:JSON.stringify(game(2))}),store=create(()=>m);store.load();
  m.deny(BACKUP);assert.equal(store.write(game(3)),'unavailable');assert.deepEqual(parse(m.getItem(KEY)),game(2));
  m.deny(KEY);assert.equal(store.write(game(3)),'unavailable');assert.deepEqual(parse(m.getItem(KEY)),game(2));
});

test('cannot overwrite corrupt save if preserving it fails',()=>{
  const m=memory({[KEY]:'broken',[BACKUP]:JSON.stringify(game())}),store=create(()=>m);m.deny(DAMAGED);
  assert.equal(store.load().status,'blocked');assert.equal(store.write(game(3),{replace:true}),'unavailable');assert.equal(m.getItem(KEY),'broken');
});

test('denied browser storage still permits portable exports',()=>{
  const store=create(()=>{throw Error('disabled')});assert.equal(store.load().status,'unavailable');
  assert.equal(store.write(game()),'unavailable');assert.deepEqual(decode(encode(game())),game());
});

test('concurrent tab edits are not silently overwritten',()=>{
  const m=memory({[KEY]:JSON.stringify(game())}),a=create(()=>m),b=create(()=>m);a.load();b.load();
  assert.equal(a.write(game(2)),'ok');assert.equal(b.write(game(3)),'conflict');assert.deepEqual(parse(m.getItem(KEY)),game(2));
});

test('malformed, unsupported and unsafe payloads are rejected',()=>{
  const invalid=[null,{},[],{...game(),money:'<img onerror=alert(1)>'},{...game(),dogs:[{...game().dogs[0],p:99}]},{...game(),dogs:[{...game().dogs[0],food:'<img>'}]},{...game(),dogs:[{...game().dogs[0],id:5}]},{...game(),dogs:[game().dogs[0],game().dogs[0]]},{...game(),bruno:{dogId:99}}];
  for(const s of invalid)assert.equal(decode(JSON.stringify(s)),null);
  assert.equal(decode('{"format":"paws-of-hope-save","version":2,"state":{}}'),null);
  assert.equal(decode('X'.repeat(1024*1024+1)),null);
});
