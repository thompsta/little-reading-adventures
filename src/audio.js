// Explicit opt-in assistance; only a device-reported local English voice.
// Do not fall back to a remote voice or capture/record speech.
export function speakLocal(text,api=globalThis.speechSynthesis,Utterance=globalThis.SpeechSynthesisUtterance){
  try{
    if(!api||!Utterance)return false;
    const voices=api.getVoices().filter(v=>v.localService&&/^en(?:-|_|$)/i.test(v.lang));
    const voice=voices.find(v=>/^en[-_]US$/i.test(v.lang))||voices[0];
    if(!voice)return false;
    const utterance=new Utterance(text);utterance.voice=voice;utterance.lang=voice.lang;utterance.rate=.83;
    api.cancel();api.speak(utterance);return true;
  }catch{return false;}
}
export function stopAudio(){try{globalThis.speechSynthesis?.cancel();}catch{}}
