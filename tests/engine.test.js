import test from "node:test";
import assert from "node:assert/strict";
import { LEVELS, PASSAGES, WORDS } from "../src/curriculum.js";
import { SESSION_SIZE, createSession, tokens, content, matchingWords, sentenceCorrect, advanceSentence, rateWord, recordCompletion, isComplete } from "../src/engine.js";
test("curriculum has 80 unique passages and 125 unique words, all with supported review links",()=>{
  assert.equal(PASSAGES.length,80);assert.equal(WORDS.length,125);
  assert.equal(new Set(PASSAGES.map(p=>p.id)).size,PASSAGES.length);
  assert.equal(new Set(PASSAGES.map(p=>p.text)).size,PASSAGES.length);
  assert.equal(new Set(WORDS.map(w=>w.word)).size,WORDS.length);
  for(const level of LEVELS){
    const passages=PASSAGES.filter(p=>p.level===level.id),words=WORDS.filter(w=>w.level===level.id);
    assert.equal(passages.length,16);assert.equal(words.length,25);
    const terms=new Set(passages.flatMap(p=>tokens(p.text)));
    for(const w of words){assert.ok(tokens(w.context).includes(w.word),w.word);assert.ok(terms.has(w.word),w.word);}
    for(const p of passages){assert.ok(p.text&&p.question&&p.answer);assert.equal(new Set([p.answer,...p.distractors]).size,3);assert.ok(p.text.length<=160);}
  }
});
test("sessions are unique, level-bounded, eight activities, and shuffled",()=>{
  assert.equal(SESSION_SIZE,8);
  const positions=new Set();
  for(const lvl of LEVELS)for(let j=0;j<150;j++)for(const mode of ["sentences","words"]){
    const s=createSession(mode,lvl.id);assert.equal(s.entries.length,8);
    assert.equal(new Set(s.entries.map(e=>e.id)).size,8);
    if(mode==="sentences"){const lengths=s.entries.map(e=>tokens(content(mode,e.id).text).length);assert.deepEqual(lengths,[...lengths].sort((a,b)=>a-b));}
    for(const e of s.entries){
      const item=content(mode,e.id);assert.equal(item.level,lvl.id);
      if(mode==="sentences"){assert.equal(e.options.length,3);assert.equal(new Set(e.options).size,3);positions.add(e.options.indexOf(item.answer));}
    }
  }
  assert.deepEqual([...positions].sort(),[0,1,2]);
});
test("every word can be reinforced in a sentence session at its own level",()=>{
  for(const w of WORDS)for(const random of [()=>0,()=>.999999,Math.random]){
    const s=createSession("sentences",w.level,[w.id],{random});
    assert.ok(s.entries.some(e=>matchingWords(content("sentences",e.id).text,[w.id]).length),w.word);
  }
  const dog=WORDS.find(w=>w.word==="dog");
  assert.deepEqual(matchingWords("dogs!",[dog.id]),[]);
});
test("incorrect answers cannot advance; correct answer after reading can",()=>{
  let s=createSession("sentences","simple",[],{id:"test"});
  const item=content("sentences",s.entries[0].id),index=s.entries[0].options.indexOf(item.answer);
  assert.equal(sentenceCorrect(s,index),false);assert.equal(advanceSentence(s),s);
  s={...s,revealed:true};assert.equal(sentenceCorrect(s,(index+1)%3),false);assert.equal(sentenceCorrect(s,index),true);
  s=advanceSentence({...s,solved:true});assert.equal(s.index,1);assert.equal(s.revealed,false);assert.equal(s.solved,false);
});
test("word ratings add and remove review words, review-only session capped at 8",()=>{
  const s=createSession("words","simple");
  const id=s.entries[0].id;
  const rated=rateWord(s,[],false);
  assert.deepEqual(rated.review,[id]);assert.equal(rated.session.index,1);
  assert.deepEqual(rated.session.ratings,[{id,known:false}]);
  const next=createSession("words","simple",rated.review,{reviewOnly:true});
  assert.deepEqual(next.entries,[{id}]);
  const known=rateWord(next,rated.review,true);assert.deepEqual(known.review,[]);assert.ok(isComplete(known.session));
  assert.equal(createSession("words","simple",WORDS.map(w=>w.id),{reviewOnly:true}).entries.length,8);
  assert.ok(createSession("words","simple",[id]).entries.some(e=>e.id===id));
});
test("history records only completed nonempty sessions, once per ID",()=>{
  const s=createSession("words","simple",[],{id:"test"});
  assert.deepEqual(recordCompletion([],s),[]);
  const done={...s,index:8},history=recordCompletion([],done);
  assert.equal(history.length,1);assert.equal(history[0].count,8);
  assert.equal(recordCompletion(history,done),history);
  assert.deepEqual(recordCompletion([],createSession("words","simple",[],{reviewOnly:true})),[]);
});
