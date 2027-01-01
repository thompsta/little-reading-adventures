import { LEVELS } from "./curriculum.js";
import { MODES, SESSION_SIZE, content, createSession } from "./engine.js";
export const KEY="little-reading-adventures:v1";
export const PALETTE=[
  ["Petal pink","#ec77b5"],["Grape purple","#9255cf"],["Ocean blue","#3984db"],["Sunset orange","#efa139"],
  ["Mint green","#36a879"],["Cherry red","#da5268"],["Golden yellow","#eac746"],["Teal","#159bb0"]
];
export const DEFAULTS={level:"simple",first:PALETTE[0][1],second:PALETTE[1][1],track:false,audio:true};
export function defaults(){return {settings:{...DEFAULTS},mode:"sentences",sessions:{sentences:null,words:null},review:[],history:[]};}
const isLevel=value=>LEVELS.some(l=>l.id===value);
const isColor=value=>PALETTE.some(c=>c[1]===value);
function validSession(s,mode){
  if(!s||typeof s.id!=="string"||s.mode!==mode||!isLevel(s.level)||typeof s.reviewOnly!=="boolean"||
    !Array.isArray(s.entries)||!s.entries.length||s.entries.length>SESSION_SIZE||!Number.isInteger(s.index)||s.index<0||s.index>s.entries.length||
    typeof s.revealed!=="boolean"||typeof s.solved!=="boolean"||typeof s.help!=="boolean"||!Array.isArray(s.ratings))return false;
  if(new Set(s.entries.map(e=>e?.id)).size!==s.entries.length)return false;
  if(!s.entries.every(e=>{
    const item=content(mode,e?.id);if(!item||(!s.reviewOnly&&item.level!==s.level))return false;
    return mode==="words"||Array.isArray(e.options)&&e.options.length===3&&new Set(e.options).size===3&&e.options.every(o=>[item.answer,...item.distractors].includes(o));
  }))return false;
  if(mode==="sentences")return !s.reviewOnly&&s.ratings.length===0&&(!s.solved||s.revealed&&s.index<s.entries.length);
  return s.ratings.length===s.index&&s.ratings.every((r,i)=>r?.id===s.entries[i].id&&typeof r.known==="boolean");
}
export function restore(storage){
  const d=defaults();
  try{
    const raw=JSON.parse(storage.getItem(KEY));if(!raw||typeof raw!=="object")return d;
    if(isLevel(raw.settings?.level))d.settings.level=raw.settings.level;
    for(const k of ["first","second"])if(isColor(raw.settings?.[k]))d.settings[k]=raw.settings[k];
    if(d.settings.first===d.settings.second)d.settings.second=PALETTE.find(p=>p[1]!==d.settings.first)[1];
    for(const k of ["track","audio"])if(typeof raw.settings?.[k]==="boolean")d.settings[k]=raw.settings[k];
    if(MODES.includes(raw.mode))d.mode=raw.mode;
    for(const mode of MODES)if(validSession(raw.sessions?.[mode],mode)&&raw.sessions[mode].level===d.settings.level)d.sessions[mode]=raw.sessions[mode];
    if(Array.isArray(raw.review))d.review=Array.from(new Set(raw.review.filter(id=>typeof id==="string"&&content("words",id))));
    if(Array.isArray(raw.history))d.history=raw.history.filter(h=>h&&typeof h.id==="string"&&MODES.includes(h.mode)&&isLevel(h.level)&&Number.isInteger(h.count)&&h.count>0&&h.count<=SESSION_SIZE&&typeof h.date==="string"&&typeof h.reviewOnly==="boolean").slice(-100);
    return d;
  }catch{return d;}
}
export function persist(storage,data){try{storage.setItem(KEY,JSON.stringify(data));return true;}catch{return false;}}

export function resetState(data,kind){
  if(!["round","progress","defaults"].includes(kind))return null;
  const next=kind==="defaults"?defaults():kind==="progress"?{...data,sessions:{sentences:null,words:null},review:[],history:[]}:{...data};
  const reviewOnly=Boolean(kind==="round"&&data.sessions[data.mode]?.reviewOnly&&data.review.length);
  return {...next,sessions:{...next.sessions,[next.mode]:createSession(next.mode,next.settings.level,next.review,{reviewOnly})}};
}
