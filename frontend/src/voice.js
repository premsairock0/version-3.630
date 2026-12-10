import {useEffect,useRef} from 'react';
import {auctionCue,createCueTracker} from './auctionCues.js';

// One audio controller per browser. Unlock on the user's audio button gesture.
let gavel;

// ---- Male auctioneer voice --------------------------------------------------------------
// Browsers list voices in different orders (and load them late), so pick by name:
// Indian-English male first, then British/American male; never a known female voice.
// Voices installed on the device are preferred over "Online" ones, which stream over the
// network and can stall or cut off mid-sentence.
const MALE=/\b(prabhat|ravi|rishi|hemant|madhur|kunal|aarav|ryan|thomas|george|oliver|guy|andrew|christopher|eric|roger|steffan|brian|davis|tony|jason|david|mark|james|daniel|arthur|aaron|fred|alex|tom|male)\b/i;
const FEMALE=/\b(heera|neerja|swara|kalpana|veena|aditi|raveena|lekha|isha|sonia|libby|maisie|hazel|susan|zira|aria|jenny|michelle|emma|ava|ana|sara|nancy|jane|samantha|karen|moira|tessa|fiona|victoria|serena|kate|female)\b/i;
const hasSpeech=()=>typeof window!=='undefined'&&'speechSynthesis' in window;
let voiceCache=[], chosenVoice=null;
function loadVoices(){
 if(!hasSpeech())return [];
 voiceCache=window.speechSynthesis.getVoices();
 if(voiceCache.length)chosenVoice=pickMaleVoice(voiceCache);
 return voiceCache;
}
if(hasSpeech()){loadVoices();window.speechSynthesis.addEventListener?.('voiceschanged',loadVoices);}

export function pickMaleVoice(voices){
 const lang=v=>v.lang.toLowerCase().replace('_','-');
 const english=voices.filter(v=>lang(v).startsWith('en'));
 const male=english.filter(v=>MALE.test(v.name)&&!FEMALE.test(v.name));
 const local=v=>v.localService!==false&&!/online/i.test(v.name);
 const is=l=>v=>lang(v)===l;
 return male.find(v=>is('en-in')(v)&&local(v))||male.find(v=>is('en-gb')(v)&&local(v))||male.find(local)
  ||male.find(is('en-in'))||male.find(is('en-gb'))||male[0]
  ||english.find(v=>!FEMALE.test(v.name)&&!/google/i.test(v.name))||null;
}

// ---- Smooth speech queue ---------------------------------------------------------------
// Lines are never cut off mid-sentence, except by a result (sold / unsold / break), which
// must land on the gavel. Anything else waits for the current sentence to finish; only the
// newest waiting line is kept (a newer bid replaces an older call). A waiting clock call
// (any advance / going once / going twice) that has gone stale (> 2 s) is dropped so calls
// stay in time with the clock; a waiting bid announcement is always spoken.
let current=null;           // keep a reference: Chrome can drop an un-referenced utterance mid-sentence
let waiting=null, startTimer=null, ticker=null, lastResume=0;
function makeUtterance(text){
 const u=new SpeechSynthesisUtterance(text);
 if(chosenVoice)u.voice=chosenVoice;
 u.lang=chosenVoice?.lang||'en-IN';u.rate=1.08;u.pitch=chosenVoice?.92:.82;u.volume=1;
 u.onend=u.onerror=()=>{if(current===u){current=null;flush();}};
 return u;
}
function play(text){
 const synth=window.speechSynthesis;
 current=makeUtterance(text);
 synth.speak(current);
 if(!ticker)ticker=setInterval(tick,250);
}
function flush(){
 if(current)return;
 const next=waiting;waiting=null;
 if(next&&Date.now()-next.at<=next.maxWait)play(next.text);
 else if(!next){clearInterval(ticker);ticker=null;}
}
function tick(){
 const synth=window.speechSynthesis;
 // Backup for browsers that miss the 'end' event.
 if(current&&!synth.speaking&&!synth.pending){current=null;flush();return;}
 // Chrome on desktop silently stops speech after ~15 s; an occasional resume() keeps it alive.
 if(current&&Date.now()-lastResume>5000&&!/android/i.test(navigator.userAgent)){lastResume=Date.now();synth.resume();}
 if(!current)flush();
}
function speak(text,interrupt=false,maxWait=2000){
 if(!hasSpeech())return;
 const synth=window.speechSynthesis;
 if(!voiceCache.length)loadVoices();
 clearTimeout(startTimer);
 if(interrupt){
  waiting=null;
  if(current||synth.speaking||synth.pending){
   current=null;synth.cancel();
   // Speaking in the same tick as cancel() makes Chrome drop or garble the new line.
   startTimer=setTimeout(()=>play(text),80);
  }else play(text);
  return;
 }
 if(current||synth.speaking)waiting={text,at:Date.now(),maxWait};
 else play(text);
}
function stopSound(){
 clearTimeout(startTimer);clearInterval(ticker);ticker=null;current=null;waiting=null;
 if(hasSpeech())window.speechSynthesis.cancel();
 if(gavel){gavel.pause();gavel.currentTime=0;}
}

export function unlockAuctionAudio(){
 if(!gavel){gavel=new Audio('/audio/gavel.wav');gavel.preload='auto';}
 // Muted play/pause primes media playback on browsers with autoplay restrictions.
 gavel.muted=true;
 const p=gavel.play();
 p?.then(()=>{gavel.pause();gavel.currentTime=0;gavel.muted=false;}).catch(()=>{gavel.muted=false;});
 // A silent utterance inside the click unlocks speech, so the first real call is not blocked.
 if(hasSpeech()){
  loadVoices();
  const s=new SpeechSynthesisUtterance(' ');s.volume=0;
  window.speechSynthesis.speak(s);
 }
}

const isResult=cue=>cue.kind==='sold'||cue.key==='result'||cue.key==='break';
export function useAuctionVoice(state,seconds,enabled,teamName){
 const tracker=useRef(createCueTracker()), pending=useRef(null);
 useEffect(()=>{
  if(!enabled||!state?.player)return;
  if(state.phase==='paused'){clearTimeout(pending.current);stopSound();return;}
  const cue=auctionCue(tracker.current,state,seconds,teamName);
  if(!cue)return;
  clearTimeout(pending.current);
  if(cue.kind==='sold'){
   // Match the gavel's contact frame at 435 ms.
   if(hasSpeech())window.speechSynthesis.cancel();
   pending.current=setTimeout(()=>{
    if(!gavel)gavel=new Audio('/audio/gavel.wav');
    gavel.currentTime=0;gavel.muted=false;gavel.play()?.catch(()=>{});
    speak(cue.text,true);
   },435);
  }else speak(cue.text,isResult(cue),/:announce$/.test(cue.key)?15000:2000);
 },[state?.code,state?.round,state?.phase,state?.amount,seconds,enabled,teamName]);
 useEffect(()=>{
  if(!enabled){clearTimeout(pending.current);stopSound();}
  return()=>{clearTimeout(pending.current);stopSound();};
 },[enabled]);
}