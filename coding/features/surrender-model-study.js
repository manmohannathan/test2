// Guides are teaching overlays. They do not add invented lettering to the memorial.
export function buildSurrenderStudy(THREE,e){
 const f=e.fx;if(f.remembrance)return;
 const root=new THREE.Group();root.name='Surrender Point interpretive guides';f.root.add(root);f.remembrance=root;
 const groups=Array.from({length:3},()=>{const g=new THREE.Group();root.add(g);return g;});f.remembranceGroups=groups;
 e.normalized.updateWorldMatrix(true,true);const inverse=e.normalized.matrixWorld.clone().invert();f.remembranceCopies=[];
 groups.forEach((g,i)=>{const copies=new THREE.Group();g.add(copies);for(const source of e.parts[i].meshes){const mesh=new THREE.Mesh(source.geometry,source.material);mesh.matrix.copy(inverse.clone().multiply(source.matrixWorld));mesh.matrix.decompose(mesh.position,mesh.quaternion,mesh.scale);mesh.userData.surrenderControl=i;copies.add(mesh);}copies.visible=false;f.remembranceCopies.push(copies);});
 const gold=new THREE.MeshBasicMaterial({color:0xe6bb72,toneMapped:false,depthTest:false,depthWrite:false});
 function line(points,parent,colour=0xe6bb72){const o=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:colour,depthTest:false,depthWrite:false,toneMapped:false}));o.renderOrder=24;parent.add(o);return o;}
 const b=e.parts[0].bounds,w=b.max.x-b.min.x,h=b.max.y-b.min.y,z=b.max.z+.035;
 // Follow the actual sampled moulding, including the horizontal shoulders.
 const moulding=e.parts[0].meshes.find(m=>m.name.startsWith('Arch front outer moulding 1')),samples=new Map();
 if(moulding){const matrix=inverse.clone().multiply(moulding.matrixWorld),attr=moulding.geometry.attributes.position;for(let i=0;i<attr.count;i++){const p=new THREE.Vector3().fromBufferAttribute(attr,i).applyMatrix4(matrix),key=p.x.toFixed(4),old=samples.get(key)||{x:p.x,min:p.y,max:p.y};old.min=Math.min(old.min,p.y);old.max=Math.max(old.max,p.y);samples.set(key,old);}}
 const profile=[...samples.values()].sort((a,b)=>a.x-b.x);
 const arch=u=>{const x=b.min.x+w*u;let k=profile.findIndex(p=>p.x>=x);if(k<0)k=profile.length-1;const right=profile[k],left=profile[Math.max(0,k-1)];if(!right)return new THREE.Vector3(x,b.min.y+h*.22+Math.sin(u*Math.PI)*h*.75,z);const t=(x-left.x)/Math.max(.00001,right.x-left.x),y=THREE.MathUtils.lerp((left.min+left.max)/2,(right.min+right.max)/2,Math.max(0,Math.min(1,t)));return new THREE.Vector3(x,y,z);};
 f.archCurve=arch;f.archTrace=line(Array.from({length:81},(_,i)=>arch(i/80)),groups[0]);f.archTrace.material.color.setHex(0x968775);
 f.archProgress=line(Array.from({length:81},()=>arch(0)),groups[0]);
 const bead=new THREE.Mesh(new THREE.SphereGeometry(w*.032,16,12),gold);bead.renderOrder=25;bead.userData.surrenderControl=0;groups[0].add(bead);f.archBead=bead;
 // Larger invisible hit region makes the guide usable on touchscreens.
 const proxy=new THREE.Mesh(new THREE.SphereGeometry(w*.07,12,8),new THREE.MeshBasicMaterial({transparent:true,opacity:0,colorWrite:false,depthWrite:false,depthTest:false}));proxy.userData.surrenderControl=0;groups[0].add(proxy);f.archProxy=proxy;
 const mb=e.parts[1].bounds,ms=mb.getSize(new THREE.Vector3()),mc=mb.getCenter(new THREE.Vector3());
 const outline=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(ms.x*1.06,ms.y*1.06,ms.z*1.06)),new THREE.LineBasicMaterial({color:0xc1a16e,transparent:true,opacity:.65,depthTest:false,depthWrite:false}));outline.position.copy(mc);outline.renderOrder=24;groups[1].add(outline);
 const tb=e.parts[2].bounds,ts=tb.getSize(new THREE.Vector3());
 const band=new THREE.Mesh(new THREE.PlaneGeometry(ts.x*1.12,ts.y*.12),new THREE.MeshBasicMaterial({color:0xe6bb72,transparent:true,opacity:.27,side:THREE.DoubleSide,depthTest:false,depthWrite:false}));band.renderOrder=25;band.userData.surrenderControl=2;groups[2].add(band);f.readingBand=band;
 const ring=new THREE.Mesh(new THREE.TorusGeometry(ts.x*.09,ts.x*.018,8,24),gold);ring.renderOrder=26;ring.userData.surrenderControl=2;groups[2].add(ring);f.readingRing=ring;
 const readingHit=new THREE.Mesh(new THREE.SphereGeometry(ts.x*.16,12,8),new THREE.MeshBasicMaterial({transparent:true,opacity:0,colorWrite:false,depthWrite:false,depthTest:false}));readingHit.userData.surrenderControl=2;groups[2].add(readingHit);f.readingProxy=readingHit;
 f.readingEdges=line([new THREE.Vector3(-ts.x*.56,0,0),new THREE.Vector3(ts.x*.56,0,0)],groups[2]);
}
export function updateSurrenderStudy(THREE,e,a){
 const f=e.fx;if(!f.remembrance)return;f.remembrance.visible=true;f.remembranceGroups.forEach((g,i)=>g.visible=i===f.selected);
 const ar=f.viewMode==='ar';f.remembranceCopies.forEach(g=>g.visible=ar);
 f.remembrance.position.set(0,0,0);f.remembrance.rotation.set(0,0,0);f.remembrance.scale.setScalar(1);
 if(ar){const b=e.parts[f.selected].bounds,c=b.getCenter(new THREE.Vector3()),size=b.getSize(new THREE.Vector3()),footprint=e.modelBox.getSize(new THREE.Vector3()),fit=Math.min(footprint.x*.65/size.x,footprint.z*.65/size.y);f.remembrance.rotation.x=-Math.PI/2;f.remembrance.scale.setScalar(fit);const offset=c.multiplyScalar(fit).applyEuler(f.remembrance.rotation);f.remembrance.position.copy(e.modelBox.getCenter(new THREE.Vector3()).setY(.12+size.z*fit/2)).sub(offset);e.model.visible=false;}
 if(f.selected===0){const p=f.archCurve(a);f.archBead.position.copy(p);f.archProxy.position.copy(p);const attr=f.archProgress.geometry.attributes.position;for(let i=0;i<81;i++){const q=f.archCurve(a*i/80);attr.setXYZ(i,q.x,q.y,q.z);}attr.needsUpdate=true;f.archProgress.geometry.computeBoundingSphere();}
 if(f.selected===2){const b=e.parts[2].bounds,z=b.max.z+.025,x=(b.min.x+b.max.x)/2,y=b.max.y-(b.max.y-b.min.y)*(.12+a*.76);f.readingBand.position.set(x,y,z);f.readingEdges.position.set(x,y,z+.002);f.readingRing.position.set(b.max.x+.07,y,z+.005);f.readingProxy.position.copy(f.readingRing.position);}
}
