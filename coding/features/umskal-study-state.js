// Shared session state keeps the 3D prop and its animated room in agreement.
import { studyFor } from '../content/umskal-studies.js';
const states=new Map();
export function roomState(floor,room){const key=`${floor}:${room}`;if(!states.has(key))states.set(key,{value:0});return states.get(key);}
export function setRoomValue(floor,room,value){roomState(floor,room).value=Math.max(0,Math.min(1,value));}
export function roomStep(study,value){return ['balance','aim'].includes(study.kind)?(Math.abs(value-.5)<.12?2:value>.02?1:0):Math.round(value*2);}
export function roomFeedback(floor,room){const study=studyFor(floor,room);return study.lines[roomStep(study,roomState(floor,room).value)];}
