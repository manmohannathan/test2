// Interpretive model overlay. No surveyed interior is claimed.
import { liscStage } from './lisc-state.js';
export function buildLiscInterior(THREE,e){
 if(e.fx.interior)return;
 const b=e.parts[0].bounds,s=b.getSize(new THREE.Vector3()),p=b.getCenter(new THREE.Vector3()),root=new THREE.Group();root.position.set(p.x,b.min.y+.09,p.z);e.fx.root.add(root);e.fx.interior=root;root.userData.zones=[];
 const box=(parent,dim,pos,color,zone)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(...dim),new THREE.MeshStandardMaterial({color,roughness:.9}));m.position.set(...pos);m.userData.liscZone=zone;parent.add(m);return m;};
 const w=s.x*.28,d=s.z*.78,h=s.y*.28;
 for(let i=0;i<3;i++){
  const group=new THREE.Group();group.position.x=(i-1)*s.x*.3;root.add(group);
  const tile=box(group,[w,.08,d],[0,.04,0],[0x7cafa5,0xc2a276,0x9c9bb1][i],i);
  if(i===0){box(group,[w*.8,h*.45,d*.18],[0,h*.23,-d*.05],0x98754f,i);box(group,[w*.23,h*.22,d*.035],[0,h*.55,-d*.06],0x284e58,i);}
  if(i===1){box(group,[w*.8,h*.9,d*.06],[0,h*.5,-d*.24],0x3e7c83,i);box(group,[w*.35,h*.18,d*.2],[0,h*.13,d*.04],0xc5b393,i);}
  if(i===2){box(group,[w*.75,h*.13,d*.22],[0,h*.27,-d*.08],0xa47854,i);box(group,[w*.75,h*.48,d*.05],[0,h*.49,-d*.2],0x7f9d83,i);for(const x of [-w*.29,w*.29])box(group,[w*.08,h*.24,d*.16],[x,h*.14,-d*.08],0x43585e,i);}
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=192;const c=canvas.getContext('2d');c.fillStyle='#244e55';c.fillRect(0,0,512,192);c.fillStyle='#fff0d1';c.font='bold 86px sans-serif';c.textAlign='center';c.fillText(['ORIENT','DISCOVER','PAUSE'][i],256,85);c.font='30px sans-serif';c.fillText('CONCEPT ZONE',256,145);
  const tex=new THREE.CanvasTexture(canvas);tex.encoding=THREE.sRGBEncoding;const label=new THREE.Mesh(new THREE.PlaneGeometry(w*.93,d*.25),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide,toneMapped:false}));label.rotation.x=-Math.PI/2;label.position.set(0,.1,d*.33);label.userData.liscZone=i;group.add(label);root.userData.zones.push(tile);
 }
 root.traverse(n=>{if(n.isMesh){n.renderOrder=20;n.material.transparent=true;n.material.depthTest=false;n.material.depthWrite=false;}});
 root.visible=false;
}
export function updateLiscInterior(e,value){const root=e.fx.interior;if(!root)return;root.visible=value>=.32;root.userData.zones.forEach((m,i)=>{m.material.emissive.setHex(i===liscStage(0)?0x304e35:0);});}
