import { LISC_STUDIES } from '../content/lisc-studies.js';
const values=[0,.45,.15];let zone=0;
export const liscValue=index=>values[index];
export function setLiscValue(index,value){if(index>=0&&index<3&&Number.isFinite(value))values[index]=Math.max(0,Math.min(1,value));}
export function setLiscZone(value){zone=Math.max(0,Math.min(2,Math.round(value)));}
export function liscStage(index){return index===0?zone:index===1?Math.min(2,Math.floor(values[1]*3)):Math.round(values[2]*2);}
export function resetLisc(index){values[index]=[0,.45,.15][index];if(index===0)zone=0;}
export function liscFeedback(index,language='en'){
 if(index===0&&values[0]<.32)return language==='ms'?'Angkat bumbung untuk melihat ruang dalaman konsep.':'Lift the canopy to reveal the concept interior.';
 return LISC_STUDIES[index].stages[liscStage(index)].text[language]||LISC_STUDIES[index].stages[liscStage(index)].text.en;
}
