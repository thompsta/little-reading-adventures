import test from "node:test";
import assert from "node:assert/strict";
import { content } from "../src/engine.js";
import { KEY } from "../src/storage.js";
// Exercise actual application state/event handlers in a minimal DOM adapter.
// This is not a visual or real-browser test.
test("sentence round, mode switching, review, hints, settings and reload work",async()=>{
  const memory=new Map(),handlers={};
  const root={innerHTML:"",style:{setProperty(){}},addEventListener:(name,fn)=>handlers[name]=fn,querySelector:()=>null};
  globalThis.document={getElementById:id=>id==="app"?root:null,querySelector:()=>null};
  globalThis.window={localStorage:{getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)},isSecureContext:false};
  globalThis.confirm=()=>true;
  await import("../src/app.js");
  const state=()=>JSON.parse(memory.get(KEY));
  const click=dataset=>handlers.click({target:{closest:()=>({dataset,disabled:false})}});
  const action=action=>click({action});
  const change=(id,checked)=>handlers.change({target:{id,checked}});
  assert.match(root.innerHTML,/I read it!/);
  action("reveal");assert.match(root.innerHTML,/choices/);
  let s=state().sessions.sentences,item=content("sentences",s.entries[0].id);
  click({choice:(s.entries[0].options.indexOf(item.answer)+1)%3});assert.match(root.innerHTML,/Good try/);
  assert.equal(state().sessions.sentences.index,0);assert.equal(state().sessions.sentences.solved,false);
  click({mode:"words"});action("hint");assert.match(root.innerHTML,/context-text/);
  const reviewId=state().sessions.words.entries[0].id;
  action("practice");assert.deepEqual(state().review,[reviewId]);
  click({mode:"sentences"});assert.equal(state().sessions.sentences.revealed,true);
  for(let i=0;i<8;i++){
    s=state().sessions.sentences;
    if(!s.revealed)action("reveal");
    item=content("sentences",s.entries[s.index].id);
    click({choice:s.entries[s.index].options.indexOf(item.answer)});
    assert.match(root.innerHTML,/Excellent reading/);action("next");
  }
  assert.match(root.innerHTML,/Amazing reading!/);assert.equal(state().history.length,1);
  click({mode:"words"});assert.equal(state().sessions.words.index,1);
  for(let i=1;i<8;i++)action("known");
  assert.match(root.innerHTML,/Great work/);assert.match(root.innerHTML,/Practice review words/);
  action("review");assert.equal(state().sessions.words.entries.length,1);
  action("known");assert.deepEqual(state().review,[]);assert.equal(state().history.length,3);
  action("settings");change("track",true);change("audio",false);
  click({key:"first",color:"#3984db"});click({key:"second",color:"#efa139"});
  click({level:"meaning"});action("apply-level");
  assert.equal(state().settings.level,"meaning");assert.equal(state().settings.track,true);assert.equal(state().settings.audio,false);
  assert.equal(state().sessions.sentences,null);assert.equal(state().sessions.words.index,0);
  click({mode:"sentences"});action("reveal");const snapshot=state();
  await import("../src/app.js?reload");
  assert.deepEqual(state(),snapshot);assert.match(root.innerHTML,/tracked/);assert.doesNotMatch(root.innerHTML,/data-action="listen"/);
});
