import { clockValue,setClockValue } from './clock-state.js';
import { surrenderValue,setSurrenderValue } from './surrender-state.js';
import { buildSurrenderStudy,updateSurrenderStudy } from './surrender-model-study.js';
import { liscValue,setLiscValue,liscStage } from './lisc-state.js';
import { buildLiscInterior,updateLiscInterior } from './lisc-interior.js';
import { buildUmskalRooms,updateUmskalRooms } from './umskal-model-rooms.js';
// Reversible model interactions. Every original mesh transform/material is retained.
export function createInteractionEffects({THREE,reducedMotion}) {
 const clamp=v=>Math.max(0,Math.min(1,v));
 function prepare(e){
  if(e.fx)return;const root=new THREE.Group();root.name='Atelier interactions';e.normalized.add(root);
  const materials=[],transforms=[];e.model.traverse(node=>{transforms.push({node,position:node.position.clone(),quaternion:node.quaternion.clone(),visible:node.visible});if(!node.isMesh)return;for(const m of [node.material].flat())materials.push({node,m,opacity:m.opacity,transparent:m.transparent,depthWrite:m.depthWrite,color:m.color?.clone()})});
  e.fx={root,materials,transforms,mode:null,selected:-1,slabs:[],amount:.25,displayAmount:.25,last:0};
 }
 function restore(e){for(const {m,opacity,transparent,depthWrite,color} of e.fx.materials){m.opacity=opacity;m.transparent=transparent;m.depthWrite=depthWrite;if(color)m.color.copy(color)}for(const {node,position,quaternion,visible} of e.fx.transforms){node.position.copy(position);node.quaternion.copy(quaternion);node.visible=visible}}
 function reset(e){if(!e?.fx)return;restore(e);const f=e.fx;f.mode=null;f.selected=-1;f.amount=f.displayAmount=.25;e.model.visible=true;if(f.floors)f.floors.visible=false;if(f.light)f.light.visible=false;if(f.ruler)f.ruler.visible=false;if(f.water)f.water.visible=false;if(f.walk)f.walk.visible=false;if(f.interior)f.interior.visible=false;if(f.remembrance)f.remembrance.visible=false;if(f.roofGuide)f.roofGuide.visible=false;e.parts.forEach(p=>p.anchor.position.copy(p.position));e.floorBands?.forEach(b=>{b.fill.visible=false;b.outline.visible=false})}
 function inspect(e,index){
  if(!e.fx||index<0)return;const f=e.fx;f.selected=index;if(f.mode!=='inspect')return;
  const selected=e.parts[index]?.meshes||[];
  for(const item of f.materials){const dim=selected.length&&!selected.includes(item.node);item.m.opacity=item.opacity;item.m.transparent=item.transparent;item.m.depthWrite=item.depthWrite;if(item.color)item.m.color.copy(item.color).lerp(new THREE.Color(0xb7c3bb),dim?.25:0)}
 }
 function box(parent,size,pos,color){const obj=new THREE.Mesh(new THREE.BoxGeometry(...size),new THREE.MeshStandardMaterial({color,roughness:.85}));obj.position.set(...pos);parent.add(obj);return obj}
 function floorStudy(e){
  const f=e.fx;if(f.floors)return;const b=e.towerBox,z=b.getSize(new THREE.Vector3()),h=z.y/13;
  f.floors=new THREE.Group();f.root.add(f.floors);
  for(let i=0;i<13;i++){
   const slab=box(f.floors,[z.x,h*.08,z.z],[0,0,0],0xc8b28c);slab.userData.floorIndex=i;
   const edge=new THREE.LineSegments(new THREE.EdgesGeometry(slab.geometry),new THREE.LineBasicMaterial({color:0xd6ad72}));slab.add(edge);
   const room=new THREE.Group();slab.add(room);slab.userData.room=room;
   box(room,[z.x,h*.6,z.z*.035],[0,h*.34,-z.z*.48],0xe6dfcb);box(room,[z.x*.035,h*.6,z.z],[z.x*.48,h*.34,0],0xd6d9cf);
   buildUmskalRooms(THREE,room,z,h,e.target.points[i]);
   room.visible=false;f.slabs.push(slab);
  }
  const points=[new THREE.Vector3(),new THREE.Vector3()];f.ruler=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineDashedMaterial({color:0xb88857,dashSize:z.x*.06,gapSize:z.x*.03}));f.root.add(f.ruler);
 }
 function clockHands(e){
  if(e.fx.hands)return;const pins=[];e.model.traverse(n=>{if(n.name.startsWith('Clock centre pin'))pins.push(n)});
  const center=e.modelBox.getCenter(new THREE.Vector3()).sub(e.model.position);e.fx.hands=[];
  for(const t of e.fx.transforms){if(!/^Clock (minute|hour) hand/.test(t.node.name)||!pins.length)continue;const pin=pins.reduce((a,b)=>a.position.distanceTo(t.position)<b.position.distanceTo(t.position)?a:b);const axis=new THREE.Vector3(0,1,0).applyQuaternion(pin.quaternion).normalize();const up=new THREE.Vector3(0,1,0).addScaledVector(axis,-axis.y).normalize(),right=new THREE.Vector3().crossVectors(up,axis),radial=t.position.clone().sub(pin.position);const initialAngle=Math.atan2(radial.dot(right),radial.dot(up));e.fx.hands.push({...t,pivot:pin.position.clone(),axis,initialAngle,hour:t.node.name.startsWith('Clock hour')})}
 }
 function waterStudy(e){
  const f=e.fx;if(f.water)return;f.water=new THREE.Group();f.root.add(f.water);f.jets=[];
  e.normalized.updateWorldMatrix(true,true);const inverse=e.normalized.matrixWorld.clone().invert(),basins=[];
  e.model.traverse(n=>{if(/^Fountain water(?:\.\d+)?$/.test(n.name)){const bounds=new THREE.Box3();n.traverse(mesh=>{if(mesh.isMesh){mesh.geometry.computeBoundingBox();bounds.union(mesh.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse,mesh.matrixWorld)))}});if(!bounds.isEmpty())basins.push(bounds)}});
  if(!basins.length)basins.push(e.parts[1].bounds.clone());
  e.parts[1].focusBounds=basins.reduce((a,b)=>Math.abs(a.getCenter(new THREE.Vector3()).x)<Math.abs(b.getCenter(new THREE.Vector3()).x)?a:b).clone();
  const centre=e.parts[1].focusBounds,cs=centre.getSize(new THREE.Vector3()),radius=Math.min(cs.x,cs.z)*.4;
  f.fountainHandle=new THREE.Group();f.water.add(f.fountainHandle);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(radius*.14,radius*.035,8,24),new THREE.MeshBasicMaterial({color:0xd6aa60,toneMapped:false}));ring.rotation.x=-Math.PI/2;ring.userData.liscControl=1;f.fountainHandle.add(ring);
  const hit=new THREE.Mesh(new THREE.SphereGeometry(radius*.27,10,8),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false}));hit.userData.liscControl=1;f.fountainHandle.add(hit);
  const material=new THREE.LineBasicMaterial({color:0xa4e9ff,transparent:true,opacity:.9});
  for(const basin of basins)for(let i=0;i<8;i++){
   const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(33*3),3));
   const line=new THREE.Line(geometry,material);f.water.add(line);
   const drop=new THREE.Mesh(new THREE.SphereGeometry(.02,6,4),new THREE.MeshBasicMaterial({color:0xd8f5ff}));f.water.add(drop);f.jets.push({line,drop,basin,index:i});
  }
 }
 function walkStudy(e){
  const f=e.fx;if(f.walk)return;f.walk=new THREE.Group();f.root.add(f.walk);
  f.walkLine=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),new THREE.LineDashedMaterial({color:0xe8c4ff,dashSize:1,gapSize:.6}));f.walk.add(f.walkLine);
  f.visitor=new THREE.Group();f.walk.add(f.visitor);
  const mat=new THREE.MeshStandardMaterial({color:0xdab2ff,roughness:.7});
  const torso=new THREE.Mesh(new THREE.CylinderGeometry(.21,.3,.7,8),mat);torso.position.y=.73;f.visitor.add(torso);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),new THREE.MeshStandardMaterial({color:0xf3d0b1}));head.position.y=1.33;f.visitor.add(head);
  for(const x of [-.13,.13]){const leg=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.4,6),mat);leg.position.set(x,.2,0);f.visitor.add(leg)}
  if(['lisc','labuanclocktower'].includes(e.target.id)){f.visitor.traverse(m=>{if(m.isMesh)m.userData.liscControl=2;});const hit=new THREE.Mesh(new THREE.SphereGeometry(.55,10,8),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false}));hit.position.y=.75;hit.userData.liscControl=2;f.visitor.add(hit);f.routeStops=[0,.5,1].map(()=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,.035,20),new THREE.MeshBasicMaterial({color:0xd2ad6c,toneMapped:false}));f.walk.add(m);return m;});}
 }
 function setMode(e,mode,data={}){
  if(!e?.model)return;prepare(e);const f=e.fx;const changed=f.mode!==mode||f.selected!==(data.index??0);if(changed)reset(e);f.mode=mode;f.selected=data.index??0;f.viewMode=data.viewMode;
  if(mode==='floors'&&e.towerBox){
   floorStudy(e);f.floors.visible=true;f.ruler.visible=data.viewMode!=='ar';e.model.visible=data.viewMode!=='ar';f.amount=.55;if(changed)f.displayAmount=.02;
   for(const item of f.materials){if(/Tower|tower/.test(item.node.name)){item.m.opacity=.15;item.m.transparent=true;item.m.depthWrite=false}}
  }else if(mode==='inspect'){
   inspect(e,f.selected);f.amount=0;f.displayAmount=0;
   const match=n=>e.target.points[f.selected].match.some(prefix=>n.name.startsWith(prefix));
   f.movers=f.transforms.filter(t=>{if(!match(t.node))return false;for(let p=t.node.parent;p&&p!==e.model;p=p.parent)if(match(p))return false;return true});
   if(e.target.id==='labuanclocktower')clockHands(e);
   if(e.target.id==='lisc'&&f.selected===1){waterStudy(e);f.water.visible=true;f.amount=.45;e.model.traverse(n=>{if(n.name.startsWith('Fountain water jets'))n.visible=false});}
   if((e.target.id==='lisc'||e.target.id==='labuanclocktower')&&f.selected===2){walkStudy(e);f.walk.visible=true;f.amount=.15;}
   if(e.target.id==='lisc'){if(f.selected===0)buildLiscInterior(THREE,e);f.amount=liscValue(f.selected);if(changed)f.displayAmount=f.amount;}
   if(e.target.id==='labuanclocktower'){f.amount=clockValue(f.selected);if(changed)f.displayAmount=f.amount;if(f.selected===1){if(!f.roofGuide){f.roofGuide=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(12),3)),new THREE.LineDashedMaterial({color:0xd5b478,dashSize:.12,gapSize:.09}));f.root.add(f.roofGuide);}f.roofGuide.visible=true;}}
   if(e.target.id==='surrenderpoint'){
    buildSurrenderStudy(THREE,e);f.remembrance.visible=true;
    if(!f.light){f.light=new THREE.SpotLight(0xffe0ad,1.1,0,.48,.5,0);f.remembrance.add(f.light);f.remembrance.add(f.light.target)}f.light.visible=f.selected===1;f.amount=surrenderValue(f.selected);if(changed)f.displayAmount=f.amount;
    // Isolate the small selected surfaces in preview; retain the whole marker-anchored site in AR.
    if(data.viewMode==='preview')for(const t of f.transforms)if(t.node.isMesh&&!e.parts[f.selected].meshes.includes(t.node))t.node.visible=false;
   }
  }
 }
 function manipulate(e,value){if(!e?.fx?.mode)return;e.fx.amount=clamp(value);if(e.target.id==='lisc'&&e.fx.mode==='inspect')setLiscValue(e.fx.selected,e.fx.amount);if(e.target.id==='surrenderpoint'&&e.fx.mode==='inspect')setSurrenderValue(e.fx.selected,e.fx.amount);if(e.target.id==='labuanclocktower'&&e.fx.mode==='inspect')setClockValue(e.fx.selected,e.fx.amount);}
 function tick(e,now){
  const f=e.fx;if(!f?.mode)return;if(e.target.id==='labuanclocktower'&&f.mode==='inspect')f.amount=clockValue(f.selected);if(e.target.id==='lisc'&&f.mode==='inspect')f.amount=liscValue(f.selected);if(e.target.id==='surrenderpoint'&&f.mode==='inspect')f.amount=surrenderValue(f.selected);const dt=f.last?Math.min(.1,(now-f.last)/1000):.016;f.last=now;
  f.displayAmount=reducedMotion.matches?f.amount:THREE.MathUtils.lerp(f.displayAmount,f.amount,1-Math.exp(-14*dt));const a=f.displayAmount;
  if(f.mode==='floors'){
   const b=e.towerBox,z=e.focusSize,h=z.y/13;
   f.slabs.forEach((slab,i)=>{const selected=i===f.selected;slab.visible=true;slab.position.set((b.min.x+b.max.x)/2+(selected?-z.x*(.2+a*1.4):0),b.min.y+(i+.5)*h,(b.min.z+b.max.z)/2+(selected?z.z*.25:0));if(selected)slab.position.x=e.modelBox.min.x-z.x*(.95+a);slab.material.transparent=!selected;slab.material.opacity=selected?1:.16;slab.material.depthWrite=selected;slab.userData.room.visible=selected;if(selected)updateUmskalRooms(slab.userData.room,reducedMotion.matches);slab.scale.set(selected?1.65:1,1,selected?1.65:1);slab.userData.room.scale.y=selected?3:1;slab.material.color.setHex(selected?0xc6aa7c:0xa5bfb4);e.parts[i].anchor.position.copy(slab.position);e.parts[i].anchor.position.z+=z.z*.53});
   // AR uses a marker-centred detail tray; the calibrated camera is never moved.
   if(f.viewMode==='ar'){
    const footprint=e.modelBox.getSize(new THREE.Vector3()),centre=e.modelBox.getCenter(new THREE.Vector3()),tray=f.slabs[f.selected];
    const fit=Math.min(footprint.x/z.x,footprint.z/z.z)*(.55+a*.2);
    f.slabs.forEach((item,i)=>{item.visible=i===f.selected;});
    tray.position.set(centre.x,e.modelBox.min.y+h*.1,centre.z);tray.scale.set(fit,1,fit);tray.userData.room.scale.y=3;
    e.parts[f.selected].anchor.position.copy(tray.position);f.ruler.visible=false;
   }
   const slab=f.slabs[f.selected],positions=f.ruler.geometry.attributes.position;positions.setXYZ(0,(b.min.x+b.max.x)/2,slab.position.y,slab.position.z);positions.setXYZ(1,slab.position.x,slab.position.y,slab.position.z);positions.needsUpdate=true;f.ruler.computeLineDistances();
  }else if(e.target.id==='lisc'&&f.selected===0){
   const height=Math.min(8,e.parts[0].bounds.getSize(new THREE.Vector3()).y*.65);
   for(const t of f.movers||[])t.node.position.copy(t.position).add(new THREE.Vector3(-e.parts[0].bounds.getSize(new THREE.Vector3()).x*a*.9,height*a,0));
   for(const item of f.materials){if(!e.parts[0].meshes.includes(item.node)){item.m.opacity=item.opacity*(1-a*.86);item.m.transparent=true;item.m.depthWrite=a<.32;}}
   updateLiscInterior(e,a);e.parts[0].anchor.position.copy(e.parts[0].position).add(new THREE.Vector3(0,height*a,0));
  }else if(e.target.id==='labuanclocktower'&&f.selected===0){
   for(const h of f.hands){const angle=a*Math.PI*24/(h.hour?12:1),q=new THREE.Quaternion().setFromAxisAngle(h.axis,h.initialAngle-angle);h.node.position.copy(h.position).sub(h.pivot).applyQuaternion(q).add(h.pivot);h.node.quaternion.copy(q).multiply(h.quaternion)}
  }else if(e.target.id==='lisc'&&f.selected===1){
   const centre=e.parts[1].focusBounds,cs=centre.getSize(new THREE.Vector3()),cp=centre.getCenter(new THREE.Vector3()),radius=Math.min(cs.x,cs.z)*.4;
   f.fountainHandle.position.set(cp.x,centre.max.y+.025+radius*(.25+a*1.7),cp.z);
   const clock=reducedMotion.matches?0:now*.0004;
   f.jets.forEach(({line,drop,basin:b,index:i})=>{const s=b.getSize(new THREE.Vector3()),p=b.getCenter(new THREE.Vector3()),radius=Math.max(.1,Math.min(s.x,s.z)*.4),base=b.max.y+.025,height=radius*(.25+a*1.7),angle=i*Math.PI/4,attr=line.geometry.attributes.position;
    const at=u=>new THREE.Vector3(p.x+Math.cos(angle)*radius*u,base+4*height*u*(1-u),p.z+Math.sin(angle)*radius*u);
    for(let k=0;k<33;k++){const q=at(k/32);attr.setXYZ(k,q.x,q.y,q.z)}attr.needsUpdate=true;line.geometry.computeBoundingSphere();drop.position.copy(at((clock+i/8)%1));drop.scale.setScalar(radius*1.5);
   });
  }else if((e.target.id==='lisc'||e.target.id==='labuanclocktower')&&f.selected===2){
   const b=e.parts[2].bounds,s=b.getSize(new THREE.Vector3()),p=b.getCenter(new THREE.Vector3()),alongX=s.x>s.z,len=(alongX?s.x:s.z)*.72;
   const start=p.clone(),end=p.clone();start.y=end.y=b.max.y+.03;start[alongX?'x':'z']-=len/2;end[alongX?'x':'z']+=len/2;
   if(e.target.id==='labuanclocktower'){const temp=start.clone();start.copy(end);end.copy(temp);start.x+=s.x*.25;end.x+=s.x*.25;}
   const attr=f.walkLine.geometry.attributes.position;attr.setXYZ(0,start.x,start.y,start.z);attr.setXYZ(1,end.x,end.y,end.z);attr.needsUpdate=true;f.walkLine.geometry.computeBoundingSphere();f.walkLine.computeLineDistances();
   f.visitor.position.lerpVectors(start,end,a);f.visitor.rotation.y=alongX?Math.PI/2:0;f.visitor.scale.setScalar(e.modelBox.getSize(new THREE.Vector3()).y*(e.target.id==='labuanclocktower'?.085:.16));
   if(['lisc','labuanclocktower'].includes(e.target.id)){f.routeStops.forEach((m,i)=>{m.position.lerpVectors(start,end,i/2);m.material.color.setHex(i===(e.target.id==='lisc'?liscStage(2):Math.round(f.amount*2))?0xf0d38a:0x6c9d93);});const moving=Math.abs(f.displayAmount-f.amount)>.002;f.visitor.children.slice(2,4).forEach((leg,i)=>{leg.rotation.x=moving&&!reducedMotion.matches?Math.sin(now*.01+i*Math.PI)*.35:0;});}
  }else if(e.target.id==='surrenderpoint'){
   updateSurrenderStudy(THREE,e,a);
   const b=e.parts[f.selected].bounds,z=b.getSize(new THREE.Vector3()),p=b.getCenter(new THREE.Vector3());f.light.position.set(p.x+z.x*(a-.5)*3,p.y+z.y*.55,b.max.z+Math.max(z.x,z.y)*1.4);f.light.target.position.copy(p);f.light.target.updateMatrixWorld();
   // Suppress selection emissive so raking light reveals the model surface.
   for(const n of e.parts[f.selected].meshes)for(const m of [n.material].flat())if(m.emissive){m.emissive.copy(m.userData.originalEmissive);m.emissiveIntensity=m.userData.originalIntensity}
  }else{
   const height=e.modelBox.getSize(new THREE.Vector3()).y*(e.target.id==='labuanclocktower'?.22:.65);
   if(e.target.id==='labuanclocktower'&&f.selected===1){const b=e.parts[1].bounds,attr=f.roofGuide.geometry.attributes.position;for(let i=0;i<2;i++){const x=i?b.max.x:b.min.x;attr.setXYZ(i*2,x,b.min.y,b.max.z);attr.setXYZ(i*2+1,x,b.min.y+height*a,b.max.z);}attr.needsUpdate=true;f.roofGuide.geometry.computeBoundingSphere();f.roofGuide.computeLineDistances();}
   for(const t of f.movers||[])t.node.position.copy(t.position).add(new THREE.Vector3(0,height*a,0));
   e.parts[f.selected].anchor.position.copy(e.parts[f.selected].position).add(new THREE.Vector3(0,height*a,0));
  }
 }
 return {prepare,reset,inspect,setMode,tick,manipulate};
}
