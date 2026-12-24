/* Local save compatibility and recovery for Paws of Hope 1.27. */
(() => {
  'use strict';
  const KEY = 'paws-3d-test-v124';
  const BACKUP = KEY + '.backup';
  const DAMAGED = KEY + '.damaged';
  const LEGACY = ['v117','v10','v09','v08','v05','v04'].map(v => 'paws-3d-test-' + v);
  const MAX = 1024 * 1024;
  const object = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const integer = (v, min = 0) => Number.isSafeInteger(v) && v >= min;
  const percent = v => Number.isFinite(v) && v >= 0 && v <= 100;
  const optional = (v, test) => v == null || test(v);
  const bool = v => typeof v === 'boolean';
  const historyOK = v => Array.isArray(v) && v.every(r =>
    object(r) && integer(r.day, 1) && percent(r.before) && percent(r.after) &&
    optional(r.followup, bool) &&
    optional(r.checks, a => Array.isArray(a) && a.every(x => typeof x === 'string')) &&
    optional(r.findings, a => Array.isArray(a) && a.every(x => object(x) &&
      typeof x.test === 'string' && typeof x.result === 'string')));
  function valid(s) {
    if (!object(s) || !integer(s.day,1) || !Number.isFinite(s.money) ||
        !integer(s.time) || !integer(s.adopted) || !integer(s.nextId,1) ||
        !optional(s.vol,bool) || !optional(s.fund,bool) ||
        !Array.isArray(s.dogs) || !PawsShelter.valid(s) || !PawsFinance.valid(s) || !PawsManagement.valid(s) || s.dogs.length > PawsShelter.capacity(s)) return false;
    const ids = new Set();
    for (const d of s.dogs) {
      if (!object(d) || !integer(d.id,1) || ids.has(d.id) || d.id >= s.nextId ||
          !integer(d.p) || d.p > 6 || !integer(d.days) ||
          !['food','clean','health','trust'].every(k => percent(d[k])) ||
          !['water','comfort','bond'].every(k => optional(d[k],percent)) ||
          !['vet','senior','forever'].every(k => optional(d[k],bool)) ||
          !optional(d.personality,v => integer(v) && v < 5) ||
          !optional(d.careDay,integer) ||
          !optional(d.condition,v => ['mobility','chronic',''].includes(v)) ||
          !optional(d.favoriteCare,v => ['pet','walk','comfort','feed','clean'].includes(v)) ||
          !optional(d.medicalHistory,historyOK)) return false;
      ids.add(d.id);
    }
    const b=s.bruno;
    if (b != null && (!object(b) || !integer(b.dogId,1) || b.dogId>=s.nextId ||
        !optional(b.quietVisits,integer) || !optional(b.meet,bool) ||
        !optional(b.reconsider,bool) || !optional(b.adoptedDay,v=>integer(v,1)&&v<=s.day) ||
        (!b.adoptedDay && !ids.has(b.dogId)))) return false;
    return true;
  }
  function parse(raw) {
    if (typeof raw !== 'string' || raw.length > MAX) return null;
    try {
      const state=JSON.parse(raw);
      return valid(state) ? state : null;
    } catch { return null; }
  }
  // Accept the existing plain JSON format, plus our portable envelope.
  function decode(raw) {
    if (typeof raw !== 'string' || raw.length > MAX) return null;
    try {
      const v=JSON.parse(raw);
      if (v?.format === 'paws-of-hope-save') return v.version===1 && valid(v.state) ? v.state : null;
      return valid(v) ? v : null;
    } catch { return null; }
  }
  function encode(state) {
    if (!valid(state)) throw new Error('Invalid save');
    return JSON.stringify({format:'paws-of-hope-save',version:1,state},null,2);
  }
  function create(getStorage) {
    let store=null, expected=null, blocked=false;
    const read = key => store.getItem(key);
    function load() {
      try {
        store=getStorage();
        expected=read(KEY);
        const current=parse(expected);
        if (current) return {state:current,status:'ok'};
        let found=null, source='';
        for (const key of [BACKUP,...LEGACY]) {
          const raw=read(key);
          if (raw!==null && !found) {
            found=parse(raw);
            if (found) source=key;
          }
        }
        // Never silently replace an unreadable save without preserving its raw data.
        if (expected !== null) {
          if (found) {
            try { store.setItem(DAMAGED,expected); }
            catch { blocked=true; return {state:found,status:'blocked'}; }
          } else {
            blocked=true;
            return {state:null,status:'damaged'};
          }
        }
        if (found) return {state:found,status:source===BACKUP?'recovered':'migrated'};
        return {state:null,status:'fresh'};
      } catch {
        store=null;
        return {state:null,status:'unavailable'};
      }
    }
    function write(state,{replace=false}={}) {
      if (!store) return 'unavailable';
      if (!valid(state)) return 'invalid';
      try {
        const raw=JSON.stringify(state);
        if (raw.length > MAX) return 'unavailable';
        const now=read(KEY);
        // A second tab must not silently overwrite progress it did not load.
        if (now!==expected) return 'conflict';
        if (blocked) {
          if (!replace) return 'blocked';
          if (now!==null) store.setItem(DAMAGED,now);
          blocked=false;
        }
        if (raw===now) return 'ok';
        if (parse(now)) {
          // Write backup first; on failure leave the current valid save intact.
          store.setItem(BACKUP,now);
        }
        store.setItem(KEY,raw);
        expected=raw;
        return 'ok';
      } catch { return 'unavailable'; }
    }
    function backup() { try { return store ? parse(read(BACKUP)) : null; } catch { return null; } }
    return {load,write,backup};
  }
  globalThis.PawsSave=Object.freeze({KEY,BACKUP,DAMAGED,MAX,parse,decode,encode,create});
})();
