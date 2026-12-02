import { studyFor } from '../content/umskal-studies.js';
import { roomState,roomStep } from './umskal-study-state.js';
// Concept exhibits placed on schematic floor trays, never a claimed floor plan.
export function buildUmskalRooms(THREE,parent,size,height,point){
 const count=point.facilities.length,cols=count>4?3:count>1?2:1,rows=Math.ceil(count/cols),w=size.x*.92/cols,d=size.z*.9/rows,h=height;
 parent.userData.exhibits=[];
 const box=(group,dim,pos,color,index,action=false)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(...dim),action?new THREE.MeshBasicMaterial({color,toneMapped:false}):new THREE.MeshStandardMaterial({color,roughness:.75}));m.position.set(...pos);m.userData.facilityIndex=index;if(action)m.userData.actionRoom=index;group.add(m);return m;};
 point.facilities.forEach((name,i)=>{
  const c=studyFor(point.floor,i),g=new THREE.Group();g.position.set((i%cols-(cols-1)/2)*w,0,(Math.floor(i/cols)-(rows-1)/2)*d);parent.add(g);
  box(g,[w*.95,h*.05,d*.95],[0,h*.08,0],i%2?0xd5ba91:0x96bcb0,i);
  box(g,[w*.78,h*.05,d*.48],[0,h*.22,-d*.16],0x5a7e7a,i);
  const track=box(g,[w*.66,h*.035,d*.025],[0,h*.27,-d*.08],0xd3dbbf,i);
  const prop=new THREE.Group();prop.position.set(0,h*.28,-d*.08);g.add(prop);let moving;
  if(c.kind==='aim'){
   box(prop,[w*.05,h*.4,d*.04],[0,h*.17,0],0x3d5962,i,true);
   moving=new THREE.Group();moving.position.y=h*.4;prop.add(moving);box(moving,[w*.12,h*.14,d*.4],[0,0,-d*.08],0xd9b46f,i,true);
  }else if(c.kind==='route'){
   moving=new THREE.Group();prop.add(moving);box(moving,[w*.11,h*.3,d*.12],[0,h*.2,0],0xc4934e,i,true);
   const head=new THREE.Mesh(new THREE.SphereGeometry(w*.065,10,8),new THREE.MeshStandardMaterial({color:0xe0b38c}));head.scale.y=h*.12/(w*.065);head.position.y=h*.48;head.userData={facilityIndex:i,actionRoom:i};moving.add(head);
  }else if(c.kind==='balance')moving=box(prop,[w*.2,h*.12,d*.22],[0,h*.1,0],0xc4934e,i,true);
  else if(c.kind==='connect'){
   moving=box(prop,[w*.18,h*.13,d*.17],[-w*.28,h*.08,0],0xc4934e,i,true);
   box(g,[w*.22,h*.45,d*.16],[w*.27,h*.45,-d*.3],0x284e5a,i);
  }else{
   moving=box(prop,[w*.19,h*.27,d*.16],[0,h*.17,0],0xc4934e,i,true);
   if(c.kind==='compose')box(g,[w*.63,h*.48,d*.035],[0,h*.5,-d*.36],0x3e686c,i);
  }
  const lamps=[0,1,2].map(j=>box(g,[w*.13,h*.04,d*.09],[(j-1)*w*.24,h*.31,d*.1],0x5b7a74,i));
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=360;const ctx=canvas.getContext('2d');ctx.fillStyle='#244b51';ctx.fillRect(0,0,768,360);ctx.fillStyle='#fff5de';ctx.textAlign='center';ctx.font='500 42px sans-serif';
  const lines=[''];for(const word of name.split(' ')){if(ctx.measureText((lines.at(-1)+' '+word).trim()).width>715)lines.push(word);else lines[lines.length-1]=(lines.at(-1)+' '+word).trim();}lines.forEach((s,j)=>ctx.fillText(s,384,55+j*51));ctx.fillStyle='#dfbb76';ctx.font='600 32px sans-serif';ctx.fillText('TAP NAME · DRAG GOLD PROP',384,333);
  const texture=new THREE.CanvasTexture(canvas);texture.encoding=THREE.sRGBEncoding;const label=new THREE.Mesh(new THREE.PlaneGeometry(w*.94,d*.34),new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide}));label.rotation.x=-Math.PI/2;label.position.set(0,h*.12,d*.31);label.userData.facilityIndex=i;g.add(label);
  parent.userData.exhibits.push({moving,lamps,kind:c.kind,w,floor:point.floor,room:i,display:roomState(point.floor,i).value});
 });
}
export function updateUmskalRooms(parent,reduced){
 for(const e of parent.userData.exhibits||[]){const v=roomState(e.floor,e.room).value;e.display=reduced?v:e.display+(v-e.display)*.2;const c=studyFor(e.floor,e.room),k=roomStep(c,v);
  if(e.kind==='aim')e.moving.rotation.y=-.9+e.display*1.8;
  else if(e.kind==='compose'){e.moving.scale.y=1+e.display*1.4;e.moving.position.x=(e.display-.5)*e.w*.55;}
  else e.moving.position.x=(e.display-.5)*e.w*.55;
  e.lamps.forEach((m,i)=>{m.material.color.setHex(i<=k?0xf2cf84:0x5b7a74);m.material.emissive.setHex(i<=k?0x3b2910:0);});
 }
}
