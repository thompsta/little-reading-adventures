import { LEVELS, PASSAGES, WORDS } from "./curriculum.js";
export const SESSION_SIZE = 8;
export const MODES = ["sentences", "words"];
export const content = (mode,id) => (mode==="sentences"?PASSAGES:WORDS).find(item=>item.id===id);
export const levelTitle = id => LEVELS.find(level=>level.id===id)?.title ?? LEVELS[0].title;
export function tokens(text) { return (text.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g)||[]); }
export function matchingWords(text,review) {
  const set=new Set(tokens(text));
  return review.filter(id=>{const w=content("words",id);return w&&set.has(w.word.toLowerCase());});
}
export function shuffle(items,random=Math.random) {
  const result=[...items];
  for(let i=result.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}
  return result;
}
function choosePassages(level,review,random) {
  const pool=PASSAGES.filter(p=>p.level===level);
  // Ordered difficulty: warm-ups from the shorter half, then practice from the rest.
  const sorted=[...pool].sort((a,b)=>tokens(a.text).length-tokens(b.text).length);
  const warm=shuffle(sorted.slice(0,8),random).slice(0,2);
  const rest=pool.filter(p=>!warm.includes(p));
  // At most two deliberate review-word passages; prefer matching the most words.
  const priority=shuffle(rest.filter(p=>matchingWords(p.text,review).length),random)
    .sort((a,b)=>matchingWords(b.text,review).length-matchingWords(a.text,review).length).slice(0,2);
  const other=shuffle(rest.filter(p=>!priority.includes(p)),random).slice(0,SESSION_SIZE-warm.length-priority.length);
  const selected=[...priority,...other].sort((a,b)=>tokens(a.text).length-tokens(b.text).length);
  return [...warm,...selected].sort((a,b)=>tokens(a.text).length-tokens(b.text).length);
}
function chooseWords(level,review,random,reviewOnly) {
  const reviewPool=review.map(id=>content("words",id)).filter(Boolean);
  if(reviewOnly)return shuffle(reviewPool,random).slice(0,SESSION_SIZE);
  const pool=WORDS.filter(w=>w.level===level);
  const priority=shuffle(pool.filter(w=>review.includes(w.id)),random).slice(0,2);
  const fresh=shuffle(pool.filter(w=>!priority.includes(w)),random).slice(0,SESSION_SIZE-priority.length);
  return [...priority,...fresh].sort((a,b)=>a.word.length-b.word.length);
}
export function createSession(mode,level,review=[],{random=Math.random,reviewOnly=false,id=globalThis.crypto?.randomUUID?.()??`${Date.now()}-${random()}`}={}){
  if(!MODES.includes(mode)||!LEVELS.some(l=>l.id===level)||reviewOnly&&mode!=="words")throw Error("Invalid session options");
  const selected=mode==="sentences"?choosePassages(level,review,random):chooseWords(level,review,random,reviewOnly);
  return {id,mode,level,reviewOnly,index:0,revealed:false,solved:false,help:false,
    entries:selected.map(item=>mode==="sentences"?{id:item.id,options:shuffle([item.answer,...item.distractors],random)}:{id:item.id}),
    ratings:[]};
}
export function isComplete(session){return session.index===session.entries.length;}
export function sentenceCorrect(session,selected){
  const item=content("sentences",session.entries[session.index]?.id);
  return Boolean(item&&session.revealed&&session.entries[session.index].options[selected]===item.answer);
}
export function advanceSentence(session) {
  if(session.mode!=="sentences"||!session.solved||isComplete(session))return session;
  return {...session,index:session.index+1,revealed:false,solved:false,help:false};
}
export function rateWord(session,review,known) {
  if(session.mode!=="words"||isComplete(session)||typeof known!=="boolean")return {session,review};
  const id=session.entries[session.index].id;
  return {session:{...session,index:session.index+1,help:false,ratings:[...session.ratings,{id,known}]},
    review:known?review.filter(w=>w!==id):Array.from(new Set([...review,id]))};
}
export function recordCompletion(history,session,now=new Date()){
  if(!isComplete(session)||!session.entries.length||history.some(item=>item.id===session.id))return history;
  return [...history,{id:session.id,mode:session.mode,level:session.level,count:session.entries.length,date:now.toISOString(),reviewOnly:session.reviewOnly}].slice(-100);
}
