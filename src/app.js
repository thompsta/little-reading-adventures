import {createUpdates,updatePanel} from "./updates.js";
import {RELEASE} from "./release.js";
import { LEVELS } from "./curriculum.js";
import { createSession, levelTitle, content, isComplete, sentenceCorrect, advanceSentence, rateWord, recordCompletion } from "./engine.js";
import { PALETTE, restore, persist, resetState } from "./storage.js";
import { speakLocal, stopAudio } from "./audio.js";

const root=document.getElementById("app");
let storage;try{storage=window.localStorage}catch{storage=null}
const data=restore(storage);
let screen="game",pick=-1,storageOK=true,pendingLevel=null,audioMessage="",resetStatus="";
const current=()=>data.sessions[data.mode];
const escape=value=>String(value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[ch]);
const save=()=>{storageOK=persist(storage,data)};
const updates=createUpdates({
  serviceWorker:window.isSecureContext?globalThis.navigator?.serviceWorker:null,
  canReload:()=>screen==="settings"||isComplete(current()),
  beforeApply:()=>{
    if(pendingLevel)return "Apply or cancel the pending level change before updating.";
    save();if(!storageOK)return "Progress could not be saved. Try again before updating.";
    return "";
  },
  reload:()=>window.location.reload(),
  onChange:state=>{
    const panel=root.querySelector("[data-app-updates]");
    if(panel)panel.innerHTML=updatePanel(state,RELEASE,panel.dataset.appUpdates==="notice");
  }
});
function appUpdates(notice=false){return `<div class="app-updates" data-app-updates="${notice?"notice":"settings"}">${updatePanel(updates.state(),RELEASE,notice)}</div>`;}
function ensureSession(mode){
  if(!data.sessions[mode])data.sessions[mode]=createSession(mode,data.settings.level,data.review);
}
function startSession(mode=data.mode,reviewOnly=false){
  const session=createSession(mode,data.settings.level,data.review,{reviewOnly});
  if(!session.entries.length)return;
  stopAudio();data.mode=mode;data.sessions[mode]=session;screen="game";pick=-1;audioMessage="";save();render();
}
function switchMode(mode){stopAudio();data.mode=mode;ensureSession(mode);pick=-1;audioMessage="";save();render();}
function storeSession(session){
  data.sessions[session.mode]=session;
  if(isComplete(session))data.history=recordCompletion(data.history,session);
  save();render();
}
function icon(name){
  if(name==="book")return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6c-3-3-6-3-10-2v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-4-1-7-1-10 2z"/><path d="M12 6v15"/></svg>';
  if(name==="sound")return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5zM15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12"/></svg>';
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.5"/><path d="m10 2-.5 2.5-2 1-2.2-1.4L2 8l2.3 1.7v2.6L2 14l3.3 4 2.2-1.4 2 .9.5 2.5h4l.5-2.5 2-.9 2.2 1.4 3.3-4-2.3-1.7V9.7L22 8l-3.3-4-2.2 1.4-2-.9L14 2Z" transform="translate(0 1)"/></svg>';
}
function header(){return `<header class="topbar"><div class="brand"><span class="logo">${icon("book")}</span><div>Little Reading<span> Adventures</span></div></div><button class="icon-button" data-action="${screen==="settings"?"close-settings":"settings"}" aria-label="${screen==="settings"?"Back to game":"Parent settings"}">${screen==="settings"?"✕":icon("settings")}</button></header>`}
function tabs(){return `<nav class="tabs" aria-label="Reading game mode"><button data-mode="sentences" aria-pressed="${data.mode==="sentences"}" class="${data.mode==="sentences"?"selected":""}"><span aria-hidden="true">📖</span> Sentences</button><button data-mode="words" aria-pressed="${data.mode==="words"}" class="${data.mode==="words"?"selected":""}"><span aria-hidden="true">⭐</span> Flashcards</button></nav>`;}
function progress(s){
  const done=s.index+Number(s.solved),count=s.entries.length;
  const title=s.reviewOnly?"Review words":levelTitle(s.level);
  return `<div class="progress-label"><span>${escape(title)}</span><strong>${s.mode==="sentences"?"Reading":"Word"} ${s.index+1} of ${count}</strong></div>
  <div class="progress" role="progressbar" aria-label="Activities completed" aria-valuemin="0" aria-valuemax="${count}" aria-valuenow="${done}" style="--count:${count}">${s.entries.map((_,i)=>`<i class="${i<done?"done":i===s.index?"active":""}"></i>`).join("")}</div>`;
}
function trackText(text,track){
  return track?text.split(" ").map((w,i)=>`<span class="tracked ${i%2===0?"first":"second"}">${escape(w)}</span>`).join(" "):escape(text);
}
function listenButton(label="Listen"){
  return data.settings.audio?`<button class="quiet listen" data-action="listen">${icon("sound")} ${label}</button>`:"";
}
function audioStatus(){return `<p class="audio-status" role="status">${escape(audioMessage)}</p>`;}
function sentenceScreen(s){
  const entry=s.entries[s.index], item=content("sentences",entry.id);
  return `<section class="game-card">
    ${progress(s)}
    <p class="instruction">Read the ${item.text.split(/[.!?]+/).filter(t=>t.trim()).length>1?"short story":"sentence"} out loud.</p>
    <div class="reading-panel sentence-panel"><p class="passage ${data.settings.track?"tracking":""}">${trackText(item.text,data.settings.track)}</p></div>
    <div class="tools"><label class="toggle"><input type="checkbox" id="track" ${data.settings.track?"checked":""}><span>Separate words</span></label>${listenButton()}</div>
    ${audioStatus()}
    ${!s.revealed?`<button class="primary" data-action="reveal">I read it! <span aria-hidden="true">→</span></button>`:`
      <h1 class="question">${escape(item.question)}</h1>
      <div class="choices">${entry.options.map((answer,i)=>{
        const correct=s.solved&&answer===item.answer,wrong=!s.solved&&pick===i;
        return `<button data-choice="${i}" class="choice ${correct?"correct":wrong?"wrong":""}" ${s.solved?"disabled":""}>${escape(answer)}${correct?' <span aria-hidden="true">✓</span>':""}</button>`;
      }).join("")}</div>
      ${s.solved?`<div class="feedback success" role="status">⭐ Excellent reading!</div><button class="primary" data-action="next">${s.index===s.entries.length-1?"Celebrate!":"Next reading"} <span aria-hidden="true">→</span></button>`:pick!==-1?'<div class="feedback retry" role="status">Good try! Read the sentence again and look for a clue.</div>':""}
      ${!s.solved?'<button class="quiet read-again" data-action="read-again">‹ Read again</button>':""}
    `}
  </section>`;
}
function wordScreen(s){
  const item=content("words",s.entries[s.index].id);
  return `<section class="game-card">
    ${progress(s)}
    <p class="instruction">Can you read this word?</p>
    <div class="reading-panel word-panel"><h1 class="flashword">${escape(item.word)}</h1>
      ${s.help?`<div class="context"><p>Try it in a sentence.</p><div class="context-text">${escape(item.context)}</div></div>`:""}
    </div>
    <div class="tools hint-tools"><button class="quiet hint" data-action="hint"><span aria-hidden="true">💡</span> ${s.help?"Hide hint":"Give me a hint"}</button>${listenButton("Hear word")}</div>
    ${audioStatus()}
    <div class="rating"><button class="secondary retry-button" data-action="practice">↻ Practice again</button><button class="primary got" data-action="known">✓ Got it!</button></div>
    <p class="note">Read it aloud. A grown-up can help choose your rating.</p>
    <p class="review-count">${data.review.length} word${data.review.length===1?"":"s"} in your practice list</p>
  </section>`;
}
function completion(s){
  const total=s.entries.length,words=s.mode==="words";
  const known=s.ratings.filter(r=>r.known).length;
  const missed=s.ratings.filter(r=>!r.known).map(r=>content("words",r.id));
  return `<section class="game-card completion">
    <div class="celebrate" aria-hidden="true"><span>✦</span>★<span>✦</span></div>
    <h1>${words?"Great work!":"Amazing reading!"}</h1>
    <p>${words?`You practiced ${total} word${total===1?"":"s"}. ${known} marked “Got it!”`:`You read all ${total} passages. Great job!`}</p>
    <div class="celebration-stars" aria-label="${total} activity stars">${"★".repeat(Math.min(total,4))}${total>4?"<br>"+ "★".repeat(total-4):""}</div>
    ${words&&missed.length?`<div class="review-summary"><h2>Keep practicing</h2><div class="chips">${missed.map(w=>`<span>${escape(w.word)}</span>`).join("")}</div></div>`:""}
    ${words&&data.review.length?'<button class="primary" data-action="review">Practice review words →</button>':""}
    <button class="${words&&data.review.length?"secondary":"primary"}" data-action="new">Start a new round</button>
    ${appUpdates(true)}
    <button class="secondary" data-mode="${words?"sentences":"words"}">${words?"Try sentences":"Try flashcards"}</button>
    <p class="note">A little practice goes a long way. Take a break whenever you like!</p>
  </section>`;
}
function resetPanel(){
  const name=data.mode==="sentences"?"Sentences":"Flashcards";
  return `<section class="reset-panel" aria-labelledby="reset-heading"><h2 id="reset-heading">Reset progress</h2>
    <p>Reset only this app on this device. No browser history or other apps are affected.</p>
    
    <button class="secondary" data-action="reset-round" >Restart current game</button>
    <p class="reset-note">${name}: Start a fresh round in the current mode; the other round, review words, history and preferences stay saved.</p>
    <button class="secondary reset-destructive" data-action="reset-progress" >Reset learning progress</button>
    <p class="reset-note">Clear both saved rounds, completion history and review words. Keep reading preferences.</p>
    <button class="secondary reset-destructive" data-action="reset-defaults" >Reset to defaults</button>
    <p class="reset-note">Clear learning progress and restore original learning level, tracking, colors and audio settings.</p>
    <p class="reset-status" role="status" aria-live="polite">${resetStatus}</p></section>`;
}
function performReset(kind){
  if(screen!=="settings")return;
  const message=kind==="round"?"Restart the current reading game with a fresh round? Your other round, review words, history and preferences stay saved.":
    kind==="progress"?"Clear ALL reading progress, review words and completion history on this device? Preferences stay saved. This cannot be undone.":"Clear ALL reading progress and restore the original preferences? This cannot be undone.";
  if(!confirm(message+(pendingLevel?" Your pending level choice will be discarded.":"")))return;
  const next=resetState(data,kind);if(!next)return;
  if(!persist(storage,next)){
    storageOK=false;resetStatus="Reset could not be saved. Your current progress and settings have not been changed. Try again.";render();return;
  }
  Object.assign(data,next);storageOK=true;stopAudio();pick=-1;pendingLevel=null;audioMessage="";
  resetStatus=kind==="round"?"Fresh round ready. Tap Back to game.":kind==="progress"?"Learning progress cleared. Your preferences are unchanged.":"Progress and preferences reset to their original defaults.";
  render();
}
function settings(){
  const level=pendingLevel||data.settings.level;
  const palette=key=>PALETTE.map(([name,color])=>`<button class="swatch ${data.settings[key]===color?"chosen":""}" data-color="${color}" data-key="${key}" style="--swatch:${color}" aria-label="${name} for ${key==="first"?"first":"second"} word color" aria-pressed="${data.settings[key]===color}">${data.settings[key]===color?"✓":""}</button>`).join("");
  return `<section class="game-card settings">
    <h1>Parent settings</h1>
    <h2>Reading level</h2><div class="level-list">${LEVELS.map((l,i)=>`<button class="level-option ${level===l.id?"selected":""}" data-level="${l.id}" aria-pressed="${level===l.id}"><span class="level-number">${i+1}</span><span><strong>${escape(l.title)}</strong><small>${escape(l.description)}</small></span><span class="level-check">${level===l.id?"✓":""}</span></button>`).join("")}</div>
    ${pendingLevel?'<p class="note">Changing levels starts fresh sessions in both modes. Your review words and history stay saved.</p><button class="primary" data-action="apply-level">Start this level</button>':""}
    <h2>Reading help</h2>
    <label class="setting-row"><span><strong>Separate words</strong><small>Color-code words with space around each one.</small></span><input type="checkbox" id="track" ${data.settings.track?"checked":""}></label>
    <label class="setting-row"><span><strong>Audio help</strong><small>Use an available local device voice on request.</small></span><input type="checkbox" id="audio" ${data.settings.audio?"checked":""}></label>
    <div class="setting-label">First word color</div><div class="palette">${palette("first")}</div>
    <div class="setting-label">Second word color</div><div class="palette">${palette("second")}</div>
    <div class="reading-panel preview"><p class="passage tracking">${trackText("I like to read.",true)}</p></div>
    <h2>Progress on this device</h2><div class="history"><div><strong>${data.history.filter(h=>h.mode==="sentences").length}</strong><span>Reading sessions</span></div><div><strong>${data.history.filter(h=>h.mode==="words").length}</strong><span>Flashcard sessions</span></div><div><strong>${data.review.length}</strong><span>Review words</span></div></div>
    ${data.review.length?`<div class="chips review-list">${data.review.map(id=>`<span>${escape(content("words",id).word)}</span>`).join("")}</div><button class="secondary" data-action="review">Practice review words (up to 8)</button>`:'<p class="note">Words marked “Practice again” appear here for later review.</p>'}
    ${resetPanel()}
    <details><summary>Install on iPhone</summary><p>Open in Safari, tap Share, then Add to Home Screen. Launch the installed app online once before playing offline. Audio requires an available local English voice.</p></details>
    ${appUpdates()}
    <button class="primary" data-action="close-settings">Back to game</button>
  </section>`;
}
function render(){
  const s=current();
  root.style.setProperty("--first",data.settings.first);root.style.setProperty("--second",data.settings.second);
  root.innerHTML=header()+(screen==="settings"?settings():tabs()+(isComplete(s)?completion(s):s.mode==="sentences"?sentenceScreen(s):wordScreen(s)))+
    (!storageOK?'<p class="note" role="status">Progress cannot be saved on this device right now.</p>':"");
}
root.addEventListener("change",e=>{
  if(e.target.id==="track"){data.settings.track=e.target.checked;save();render();}
  if(e.target.id==="audio"){data.settings.audio=e.target.checked;if(!data.settings.audio)stopAudio();save();render();}
});
root.addEventListener("click",e=>{
  const button=e.target.closest("button");if(!button||button.disabled)return;
  const s=current();
  if(button.dataset.mode){if(button.dataset.mode!==data.mode)switchMode(button.dataset.mode);return;}
  if(button.dataset.color){
    const {key,color}=button.dataset,other=key==="first"?"second":"first",old=data.settings[key];
    if(data.settings[other]===color)data.settings[other]=old;data.settings[key]=color;save();render();
    root.querySelector(`[data-key="${key}"][data-color="${color}"]`)?.focus();return;
  }
  if(button.dataset.level){pendingLevel=button.dataset.level===data.settings.level?null:button.dataset.level;render();root.querySelector(`[data-level="${button.dataset.level}"]`)?.focus();return;}
  if(button.dataset.choice!==undefined){
    if(s.mode!=="sentences"||!s.revealed||s.solved||isComplete(s))return;
    pick=Number(button.dataset.choice);if(sentenceCorrect(s,pick))storeSession({...s,solved:true});else render();return;
  }
  switch(button.dataset.action){
    case "reset-round":performReset("round");break;
    case "reset-progress":performReset("progress");break;
    case "reset-defaults":performReset("defaults");break;
    case "update-check":if(screen==="settings")void updates.check();break;
    case "update-apply":updates.apply();break;
    case "settings":stopAudio();screen="settings";pendingLevel=null;audioMessage="";resetStatus="";render();break;
    case "close-settings":screen="game";pendingLevel=null;render();break;
    case "apply-level":
      if(pendingLevel&&confirm("Start fresh sessions at this level? Your review words and history will stay.")){
        data.settings.level=pendingLevel;data.sessions={sentences:null,words:null};pendingLevel=null;ensureSession(data.mode);screen="game";pick=-1;audioMessage="";save();render();
      }break;

    case "new":startSession();break;
    case "review":
      if(data.review.length&&(!data.sessions.words||isComplete(data.sessions.words)||confirm("Start a review round instead of the current flashcard session?")))startSession("words",true);break;
    case "reveal":if(s.mode==="sentences"&&!s.revealed&&!isComplete(s)){stopAudio();audioMessage="";storeSession({...s,revealed:true});}break;
    case "read-again":if(s.mode==="sentences"&&!s.solved){stopAudio();audioMessage="";pick=-1;storeSession({...s,revealed:false});}break;
    case "next":if(s.mode==="sentences"&&s.solved){stopAudio();pick=-1;audioMessage="";storeSession(advanceSentence(s));}break;
    case "hint":if(s.mode==="words"&&!isComplete(s))storeSession({...s,help:!s.help});break;
    case "known":case "practice":{
      if(s.mode!=="words"||isComplete(s))break;
      stopAudio();audioMessage="";const result=rateWord(s,data.review,button.dataset.action==="known");data.review=result.review;storeSession(result.session);break;
    }
    case "listen":{
      if(!data.settings.audio||isComplete(s))break;
      const item=content(s.mode,s.entries[s.index].id);
      audioMessage=speakLocal(s.mode==="sentences"?item.text:item.word)?"":"No local English voice is available yet. Ask a grown-up to read it aloud, or try again.";
      // Announce feedback without rerendering so the listen button retains focus.
      const status=document.querySelector(".audio-status");if(status)status.textContent=audioMessage;break;
    }
  }
});
ensureSession(data.mode);save();render();


// Check on launch and when returning to the app; checks are throttled and never reload it.
if(window.isSecureContext&&globalThis.navigator?.serviceWorker){
  void updates.check({automatic:true});
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")void updates.check({automatic:true});});
}
