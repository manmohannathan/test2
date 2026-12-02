import { CLOCK_STUDIES } from '../content/clock-studies.js';
const values=[0,0,0];
export const clockValue=i=>values[i]??0;
export function setClockValue(i,v){if(i>=0&&i<3&&Number.isFinite(v))values[i]=Math.max(0,Math.min(1,v));}
export function clockStage(i){return i===2?Math.round(values[i]*2):Math.min(2,Math.floor(values[i]*3));}
export function resetClock(i){setClockValue(i,0);}
export function clockTime(){const minutes=Math.round(values[0]*720),h=Math.floor(minutes/60)%12||12,m=minutes%60;return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;}
export function clockFeedback(i,lang='en'){const v=CLOCK_STUDIES[i].stages[clockStage(i)].text;return (i===0?`${lang==='ms'?'Masa kajian':'Study time'} ${clockTime()} · `:'')+(v[lang]||v.en);}
