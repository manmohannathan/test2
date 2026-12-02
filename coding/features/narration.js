import { NARRATION_SUMMARIES } from '../content/narration-summaries.js';
export function createNarration({getActive,getSession,getLanguage,getDetail,t,feedback,$}) {
const audioCache = new Map(); let currentAudio = null, audioRequest = 0, speaking=false, utterance=null, speechError=false;
const canSpeak=()=>!!(window.speechSynthesis&&window.SpeechSynthesisUtterance&&getActive()?.target.info);
function getAudio() {
  const src = getActive()?.target.audio?.[getLanguage()];
  if (!src) return null;
  if (!audioCache.has(src)) {
    const a = new Audio(src);
    a.preload = 'none';
    a.addEventListener('ended', () => {
      if (currentAudio === a) updateAudio();
    });
    audioCache.set(src, a);
  }
  return audioCache.get(src);
}

function pauseAudio(reset = false) {
  audioRequest++;
  if(utterance){window.speechSynthesis?.cancel();utterance=null;}speaking=false;
  if (currentAudio) {
    currentAudio.pause();
    if (reset) currentAudio.currentTime = 0;
  }
  updateAudio();
}

function updateAudio() {
  const recorded = !!getActive()?.target.audio?.[getLanguage()], available=recorded||canSpeak();
  const selectedAudio=recorded?getAudio():null;
  const playing = speaking || selectedAudio && !selectedAudio.paused;
  const resumed = selectedAudio && selectedAudio.currentTime > 0 && !selectedAudio.ended;
  $('narrator-btn').disabled = !available || !getActive()?.model;
  $('narrator-btn').textContent = recorded?t(playing ? 'pause' : resumed ? 'resume' : 'audio'):(getLanguage()==='ms'?(speaking?'Hentikan bacaan':'Baca dengan suara'):(speaking?'Stop reading':'Read aloud'));
  $('audio-note').textContent = getActive() && !available ? t('noAudio') : !recorded?(getLanguage()==='ms'?(speechError?'Suara peranti tidak tersedia. Maklumat bertulis masih boleh dibaca.':'Suara peranti untuk ringkasan. Kualiti dan ketersediaan bergantung pada peranti.'):(speechError?'Device voice unavailable. The written information remains available.':'Device voice for the summary. Voice quality and availability depend on your device.')): getActive()?.audioBlocked ? t('autoAudio') : '';

}

async function toggleAudio() {
  const audio = getAudio();
  if (!audio){
    if(speaking){pauseAudio();return;}if(!canSpeak())return;
    pauseAudio(true);const request=++audioRequest,target=getActive().target,language=getLanguage();speechError=false;
    utterance=new SpeechSynthesisUtterance(NARRATION_SUMMARIES[target.id]?.[language]||target.info);utterance.lang=language==='ms'?'ms-MY':'en-GB';utterance.rate=.92;
    const voices=window.speechSynthesis.getVoices(),voice=voices.find(v=>v.lang.toLowerCase().startsWith(language==='ms'?'ms':'en'));if(voice)utterance.voice=voice;
    const finish=error=>{if(request!==audioRequest)return;speaking=false;utterance=null;speechError=error;updateAudio();};utterance.onend=()=>finish(false);utterance.onerror=()=>finish(true);speaking=true;
    try{window.speechSynthesis.speak(utterance);}catch{finish(true);}updateAudio();return;
  }
  if (!audio.paused) {
    pauseAudio();
    return;
  }
  const request = ++audioRequest;
  currentAudio = audio;
  try {
    await audio.play();
    if (getActive()) getActive().audioBlocked = false;
    if (request !== audioRequest) {
      audio.pause();
      return;
    }
    updateAudio();
  } catch {
    if (request === audioRequest) {
      updateAudio();
      if (getActive()) getActive().audioBlocked = true;
      updateAudio();
      feedback(t('autoAudio'));
    }
  }
}

// Automatic narration runs once per landmark/language in each session.
// Marker reacquisition never restarts a recording the visitor has already heard.
function autoNarrate(entry) {
  if (getActive() !== entry || !entry.model || entry.animating || document.hidden ||
      (getSession()?.mode === 'ar' && !entry.tracked) || getDetail() || $('journal-dialog').open) return;
  if (!entry.target.audio?.[getLanguage()] || entry.narrated.has(getLanguage())) return;
  entry.narrated.add(getLanguage());
  toggleAudio();
}

return {pauseAudio,updateAudio,toggleAudio,autoNarrate,resetAudio: () => { pauseAudio(true);currentAudio = null;speechError=false; }};
}
