import { SURRENDER_STUDIES } from '../content/surrender-studies.js';
const values=[0,.5,0],defaults=[0,.5,0];
export function surrenderValue(index){return values[index]??0;}
export function setSurrenderValue(index,value){if(index>=0&&index<3&&Number.isFinite(value))values[index]=Math.max(0,Math.min(1,value));}
export function surrenderStage(index){return Math.min(2,Math.floor(surrenderValue(index)*3));}
export function surrenderFeedback(index,language='en'){const s=SURRENDER_STUDIES[index]?.stages[surrenderStage(index)];return s?.text[language]||s?.text.en||'';}
export function resetSurrender(index){setSurrenderValue(index,defaults[index]);}
