// Batch non-interactive geometry without simplifying it. Movable parts stay separate.
export function batchStaticArchitecture(THREE,model,target){
 model.updateMatrixWorld(true);const buckets=new Map(),oldGeometry=new Set(),oldMaterials=new Set();
 const protectedName=n=>target.points.some(p=>p.match.some(prefix=>n.startsWith(prefix)))||target.floorDiscovery&&/tower/i.test(n)||target.id==='labuanclocktower'&&/^Clock /.test(n)||target.id==='lisc'&&/^Canopy|fountain/i.test(n);
 const signature=m=>JSON.stringify([m.type,m.color?.getHex(),m.emissive?.getHex(),m.emissiveIntensity,m.metalness,m.roughness,m.opacity,m.transparent,m.side,m.vertexColors,m.depthWrite,m.map?.uuid,m.normalMap?.uuid,m.alphaTest]);
 let before=0,trianglesBefore=0;const boundsBefore=new THREE.Box3().setFromObject(model);model.traverse(n=>{if(!n.isMesh)return;before++;trianglesBefore+=(n.geometry.index?.count||n.geometry.attributes.position.count)/3;if(Array.isArray(n.material)||n.material.transparent||n.geometry.morphAttributes?.position)return;for(let p=n;p&&p!==model;p=p.parent)if(protectedName(p.name))return;
  const attrs=Object.keys(n.geometry.attributes).sort();if(attrs.some(a=>n.geometry.attributes[a].normalized))return;if(attrs.some(a=>!['position','normal','uv','uv1','tangent','color'].includes(a)))return;
  const key=signature(n.material)+'/'+attrs.map(a=>a+':'+n.geometry.attributes[a].itemSize).join(',');if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(n);
 });
 const inverse=model.matrixWorld.clone().invert();
 function merge(nodes){
  if(nodes.length<2)return;const geometries=nodes.map(n=>{const matrix=inverse.clone().multiply(n.matrixWorld),g=n.geometry.clone().applyMatrix4(matrix);if(matrix.determinant()<0){if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));for(let i=0;i<g.index.count;i+=3){const b=g.index.getX(i+1);g.index.setX(i+1,g.index.getX(i+2));g.index.setX(i+2,b)}}return g}),result=new THREE.BufferGeometry(),keys=Object.keys(geometries[0].attributes);let vertices=0,indices=0;
  for(const g of geometries){vertices+=g.attributes.position.count;indices+=g.index?.count||g.attributes.position.count}
  for(const key of keys){const itemSize=geometries[0].attributes[key].itemSize,data=new Float32Array(vertices*itemSize);let offset=0;for(const g of geometries){const a=g.attributes[key];for(let i=0;i<a.count;i++)for(let j=0;j<itemSize;j++)data[offset++]=[()=>a.getX(i),()=>a.getY(i),()=>a.getZ(i),()=>a.getW(i)][j]()}result.setAttribute(key,new THREE.BufferAttribute(data,itemSize))}
  const index=new Uint32Array(indices);let vertexOffset=0,cursor=0;for(const g of geometries){for(let i=0;i<(g.index?.count||g.attributes.position.count);i++)index[cursor++]=vertexOffset+(g.index?g.index.getX(i):i);vertexOffset+=g.attributes.position.count;g.dispose()}
  result.setIndex(new THREE.BufferAttribute(index,1));result.computeBoundingSphere();result.computeBoundingBox();const merged=new THREE.Mesh(result,nodes[0].material);merged.name='Static architectural fabric';model.add(merged);
  for(const n of nodes){oldGeometry.add(n.geometry);oldMaterials.add(n.material);n.parent.remove(n)}
 }
 for(const nodes of buckets.values()){let group=[],count=0;for(const n of nodes){const size=n.geometry.attributes.position.count;if(count+size>60000){merge(group);group=[];count=0}group.push(n);count+=size}merge(group)}
 const usedG=new Set(),usedM=new Set();let after=0,trianglesAfter=0;model.traverse(n=>{if(n.isMesh){after++;trianglesAfter+=(n.geometry.index?.count||n.geometry.attributes.position.count)/3;usedG.add(n.geometry);usedM.add(n.material)}});for(const g of oldGeometry)if(!usedG.has(g))g.dispose();for(const m of oldMaterials)if(!usedM.has(m))m.dispose();
 function prune(n){for(const c of [...n.children]){prune(c);if(c.isGroup&&!c.children.length&&!protectedName(c.name))n.remove(c)}}prune(model);model.updateMatrixWorld(true);
 const boundsAfter=new THREE.Box3().setFromObject(model);return {before,after,trianglesBefore,trianglesAfter,boundsDelta:Math.max(boundsBefore.min.distanceTo(boundsAfter.min),boundsBefore.max.distanceTo(boundsAfter.max))};
}
