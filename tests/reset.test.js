import test from "node:test";
import assert from "node:assert/strict";
import {KEY,defaults,resetState,restore} from "../src/storage.js";
import {createSession} from "../src/engine.js";
function fixture(){
  const d=defaults();d.settings={level:"descriptive",first:"#3984db",second:"#efa139",track:true,audio:false};d.mode="words";
  const words=createSession("words",d.settings.level,[]);
  d.sessions={sentences:{...createSession("sentences",d.settings.level,[]),revealed:true},words:{...words,index:1,ratings:[{id:words.entries[0].id,known:false}]}};
  d.review=[words.entries[0].id];d.history=[{id:"completed",mode:"sentences",level:"simple",count:8,reviewOnly:false,date:"2027-01-01"}];return d;
}
const current=d=>d.sessions[d.mode];
function fresh(s){assert.equal(s.index,0);assert.equal(s.solved,false);assert.equal(s.revealed,false);assert.deepEqual(s.ratings,[]);assert.ok(s.entries.length>0);}
test("reset scopes preserve intended preferences, history and content without mutating live state",()=>{
  const d=fixture(),before=structuredClone(d);
  let next=resetState(d,"round");fresh(current(next));assert.notEqual(current(next).id,current(d).id);assert.deepEqual(next.settings,d.settings);assert.deepEqual(next.history,d.history);assert.deepEqual(next.review,d.review);assert.deepEqual(next.sessions.sentences,d.sessions.sentences);
  next=resetState(d,"progress");fresh(current(next));assert.deepEqual(next.settings,d.settings);assert.deepEqual(next.history,[]);assert.deepEqual(next.review,[]);assert.equal(next.sessions.sentences,null);
  next=resetState(d,"defaults");fresh(current(next));assert.deepEqual(next.history,[]);assert.deepEqual(next.settings,defaults().settings);assert.equal(next.mode,"sentences");assert.equal(next.sessions.words,null);
  const review={...d,sessions:{...d.sessions,words:createSession("words",d.settings.level,d.review,{reviewOnly:true})}};
  assert.equal(current(resetState(review,"round")).reviewOnly,true);
  review.review=[];assert.equal(current(resetState(review,"round")).reviewOnly,false);
  assert.deepEqual(d,before);assert.equal(resetState(d,"unknown"),null);
});
test("parent reset event handlers: cancel, failed write, confirmed scopes, reload and unrelated storage",async()=>{
  const initial=fixture(),map=new Map([[KEY,JSON.stringify(initial)],["other-app-data","keep"]]),handlers={},confirmations=[];
  let accept=false,fail=false;
  const root={innerHTML:"",style:{setProperty(){}},querySelector:()=>null,addEventListener:(k,v)=>handlers[k]=v};
  globalThis.document={getElementById:()=>root,querySelector:()=>null};
  const storage={getItem:k=>map.get(k),setItem:(k,v)=>{if(fail)throw Error("Storage unavailable");assert.equal(k,KEY);map.set(k,v);}};
  globalThis.window={isSecureContext:false,localStorage:storage};
  globalThis.confirm=message=>{confirmations.push(message);return accept;};
  const click=dataset=>handlers.click({target:{closest:()=>({dataset,disabled:false})}}),action=action=>click({action}),state=()=>JSON.parse(map.get(KEY));
  try{
    await import("../src/app.js?reset-test");
    assert.deepEqual(state(),initial);action("reset-defaults");assert.equal(confirmations.length,0);
    action("settings");assert.match(root.innerHTML,/Reset progress/);
    
    for(const kind of ["round","progress","defaults"]){action("reset-"+kind);assert.deepEqual(state(),initial);}
    assert.equal(confirmations.length,3);
    accept=true;fail=true;action("reset-progress");assert.deepEqual(state(),initial);assert.match(root.innerHTML,/Reset could not be saved/);
    action("close-settings");action("settings");fail=false;click({level:"longer"});
    action("reset-round");let next=state();fresh(current(next));assert.notEqual(current(next).id,current(initial).id);
    assert.deepEqual(next.settings,initial.settings);assert.deepEqual(next.history,initial.history);assert.match(root.innerHTML,/Fresh round ready/);
    action("close-settings");await import("../src/app.js?reset-reopen");assert.deepEqual(state(),next);
    action("settings");action("reset-progress");next=state();fresh(current(next));assert.deepEqual(next.settings,initial.settings);
    assert.deepEqual(next.history,[]);assert.deepEqual(restore(storage),next);assert.match(root.innerHTML,/Learning progress cleared/);
    action("reset-defaults");next=state();fresh(current(next));assert.deepEqual(next.settings,defaults().settings);assert.deepEqual(next.history,[]);
    assert.deepEqual(restore(storage),next);assert.match(root.innerHTML,/original defaults/);
    
    action("close-settings");await import("../src/app.js?reset-final");assert.deepEqual(state(),next);
    assert.equal(map.get("other-app-data"),"keep");
  }finally{delete globalThis.window;delete globalThis.document;delete globalThis.confirm;}
});
