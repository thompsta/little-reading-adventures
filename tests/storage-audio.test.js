import test from "node:test";
import assert from "node:assert/strict";
import { defaults, restore, persist, KEY } from "../src/storage.js";
import { createSession, rateWord } from "../src/engine.js";
import { speakLocal } from "../src/audio.js";
const storage=()=>{const map=new Map();return {getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)}};
test("settings, both independent sessions and review words restore",()=>{
  const data=defaults(),store=storage();
  data.settings.first="#3984db";data.settings.second="#efa139";data.settings.track=true;
  data.sessions.sentences={...createSession("sentences","simple"),index:1,revealed:true,solved:true};
  const result=rateWord(createSession("words","simple"),[],false);
  data.sessions.words=result.session;data.review=result.review;data.mode="words";
  assert.equal(persist(store,data),true);assert.deepEqual(restore(store),data);
});
test("malformed storage resets safely and invalid content is rejected",()=>{
  const store=storage();store.setItem(KEY,"invalid");assert.deepEqual(restore(store),defaults());
  assert.deepEqual(restore(null),defaults());assert.equal(persist(null,defaults()),false);
  const data=defaults();data.settings.first="<script>";data.settings.level="unknown";
  data.sessions.words=createSession("words","simple");data.sessions.words.entries[0].id="forged";
  data.review=["<script>","missing"];store.setItem(KEY,JSON.stringify(data));
  assert.deepEqual(restore(store),defaults());
});
test("local English voice only; no remote fallback or recording",()=>{
  const calls=[],utterance=class {constructor(text){this.text=text;}};
  const remote={localService:false,lang:"en-US"},foreign={localService:true,lang:"fr-FR"},local={localService:true,lang:"en-GB"};
  const api={getVoices:()=>[remote,foreign],cancel:()=>calls.push("cancel"),speak:u=>calls.push(u)};
  assert.equal(speakLocal("cat",api,utterance),false);assert.equal(calls.length,0);
  api.getVoices=()=>[remote,foreign,local];
  assert.equal(speakLocal("cat",api,utterance),true);assert.equal(calls[1].voice,local);assert.equal(calls[1].text,"cat");
  assert.equal(speakLocal("cat",null,utterance),false);
});
