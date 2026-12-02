import { clockFeedback } from './clock-state.js';
import { tabletopScale } from './tabletop-placement.js';
import { createFreeRotation } from './free-rotation.js';
import { surrenderFeedback } from './surrender-state.js';
import { liscFeedback,setLiscZone } from './lisc-state.js';
import { roomState,setRoomValue,roomFeedback } from './umskal-study-state.js';
import { studyFor } from '../content/umskal-studies.js';
import { batchStaticArchitecture } from './static-batching.js';
import { VIEWER_ZOOM } from '../config/viewer.js';
import { createInteractionEffects } from './interaction-effects.js';
import { loadGLTF } from '../../libs/loader.js';
export function createScene({THREE,$,getSession,getActive,getSelection,reducedMotion,refresh,openPoint,openRoom,stepFloor,autoNarrate,getLanguage}) {
const effects=createInteractionEffects({THREE,reducedMotion});
const orbit=createFreeRotation(THREE);

function highlight(entry, index) {
  if (!entry?.model) return;
  entry.floorBands?.forEach((band, i) => {
    band.fill.visible = entry.fx?.mode !== 'floors' && i === index;
    band.outline.visible = false;
  });
  const matches = index >= 0 ? entry.parts[index]?.meshes : [];
  entry.model.traverse(node => {
    if (!node.isMesh) return;
    for (const m of [node.material].flat()) {
      if (!m?.emissive) continue;
      m.emissive.copy(m.userData.originalEmissive);
      m.emissiveIntensity = m.userData.originalIntensity;
      if (matches?.includes(node)) {
        m.emissive.setHex(0xc99428);
        m.emissiveIntensity = .18;
      }
    }
  });
  effects.inspect(entry,index);
}

function disposeModel(root) {
  const geometry = new Set(),
    materials = new Set(),
    textures = new Set();
  root?.traverse(n => {
    if (n.geometry) geometry.add(n.geometry);
    for (const m of [n.material].flat()) {
      if (!m) continue;
      materials.add(m);
      for (const v of Object.values(m)) if (v?.isTexture) textures.add(v);
    }
  });
  textures.forEach(t => t.dispose());
  materials.forEach(m => m.dispose());
  geometry.forEach(g => g.dispose());
}

async function prepareModel(entry, s) {
  const {
    scene: model
  } = await loadGLTF(entry.target.model);
  if (getSession() !== s) {
    disposeModel(model);
    return;
  }
  entry.batching=batchStaticArchitecture(THREE,model,entry.target);
  model.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(model),
    size = bounds.getSize(new THREE.Vector3()),
    center = bounds.getCenter(new THREE.Vector3());
  if (!Number.isFinite(size.length()) || size.length() === 0) throw Error('Empty landmark model');
  model.traverse(node=>{if(node.isMesh)node.material=Array.isArray(node.material)?node.material.map(m=>m.clone()):node.material.clone();});
  entry.model = model;
  const offset = new THREE.Vector3(center.x, bounds.min.y, center.z);
  entry.modelBox=bounds.clone().translate(offset.clone().negate());
  let towerBounds = null;
  if (entry.target.floorDiscovery) {
    towerBounds = new THREE.Box3();
    model.traverse(node => {
      if (entry.target.floorDiscovery.boundsNames.includes(node.name)) towerBounds.expandByObject(node);
    });
    if (towerBounds.isEmpty()) throw Error('Main tower geometry not found for floor discovery.');
    entry.floorFocus = false;
    entry.towerBox = towerBounds.clone().translate(offset.clone().negate());
    entry.focusLocal = towerBounds.getCenter(new THREE.Vector3()).sub(offset);
    entry.focusSize = towerBounds.getSize(new THREE.Vector3());
  }
  entry.parts = entry.target.points.map(point => {
    if (towerBounds) {
      const step = (towerBounds.max.y - towerBounds.min.y) / entry.target.floorDiscovery.count;
      // The export has continuous facade meshes, not individually surveyed floors.
      // Thirteen equal-height demo bands are explicitly labelled approximate in the UI.
      return {position:new THREE.Vector3(towerBounds.max.x + 1.5, towerBounds.min.y + (point.floor - .5) * step, towerBounds.max.z + .7).sub(offset), meshes:[]};
    }
    const box = new THREE.Box3(),
      meshes = [];
    model.traverse(node => {
      if (point.match.some(prefix => node.name.startsWith(prefix))) {
        box.expandByObject(node);
        node.traverse(child => {
          if (child.isMesh && !meshes.includes(child)) meshes.push(child);
        });
      }
    });
    const pos = (box.isEmpty() ? bounds : box).getCenter(new THREE.Vector3());
    return {
      position: pos.sub(new THREE.Vector3(center.x, bounds.min.y, center.z)),
      bounds: box.clone().translate(new THREE.Vector3(-center.x,-bounds.min.y,-center.z)),
      meshes
    };
  });
  model.position.set(-center.x, -bounds.min.y, -center.z);
  entry.normalized = new THREE.Group();
  const fit = s.mode === 'ar' ? tabletopScale(size,entry.target.tabletop) :
    (VIEWER_ZOOM[entry.target.id]?.previewSize || 1.55) / Math.max(size.x, size.y, size.z);
  entry.normalized.scale.setScalar(fit);
  entry.previewHeight = size.y * fit;
  entry.normalized.add(model);
  if (towerBounds) {
    const step = entry.focusSize.y / entry.target.floorDiscovery.count;
    entry.floorBands = entry.target.points.map((point, i) => {
      const geometry = new THREE.BoxGeometry(entry.focusSize.x + .8, step * .82, entry.focusSize.z + .8);
      const material = new THREE.MeshBasicMaterial({color:0xdba537,transparent:true,opacity:.3,depthWrite:false});
      const fill = new THREE.Mesh(geometry,material);
      fill.position.set(entry.focusLocal.x, towerBounds.min.y - bounds.min.y + (i + .5) * step, entry.focusLocal.z);
      fill.visible = false;
      const outline = new THREE.LineSegments(new THREE.EdgesGeometry(geometry),new THREE.LineBasicMaterial({color:0xbd8e30,transparent:true,opacity:.18,depthWrite:false}));
      outline.position.copy(fill.position);
      outline.visible=false;entry.normalized.add(fill,outline);
      return {fill,outline};
    });
  }
  entry.revealGroup = new THREE.Group();
  entry.revealGroup.add(entry.normalized);
  entry.user = new THREE.Group();
  entry.user.add(entry.revealGroup);
  // MindAR's marker lies in local XY, with +Z pointing out of the printed face.
  // glTF models stand along +Y. Rotate their ground plane onto the marker plane.
  entry.tabletop = new THREE.Group();
  if (s.mode === 'ar') entry.tabletop.rotation.x = Math.PI / 2;
  entry.tabletop.add(entry.user);
  entry.host.add(entry.tabletop);
  entry.zoom = 1;
  if ($('zoom-level')) $('zoom-level').textContent = '1.0Ã—';
  entry.user.rotation.y = s.mode === 'preview' ? -.3 : THREE.MathUtils.degToRad(entry.target.tabletop.yawDegrees);
  entry.user.visible = getActive() === entry;
  // The normalized model's lowest point is y=0: its base stays on the map.
  model.traverse(node => {
    if (!node.isMesh) return;
    for (const material of [node.material].flat()) {
      if (material.emissive) {
        material.userData.originalEmissive = material.emissive.clone();
        material.userData.originalIntensity = material.emissiveIntensity;
      }
    }
  });
  for (let i = 0; i < entry.parts.length; i++) {
    const p = new THREE.Object3D();
    p.position.copy(entry.parts[i].position);
    entry.normalized.add(p);
    entry.parts[i].anchor = p;
    const b = document.createElement('button');
    b.className = 'hotspot';
    if (entry.target.floorDiscovery) b.classList.add('floor-hotspot');
    b.type = 'button';
    b.hidden = true;
    b.textContent = i + 1;
    b.addEventListener('click', () => {
      if (getActive() !== entry) return;
      openPoint(i);
    });
    $('hotspots').appendChild(b);
    entry.buttons.push(b);
  }
  effects.prepare(entry);
  entry.featureLabel=document.createElement('div');entry.featureLabel.className='feature-label';entry.featureLabel.hidden=true;$('hotspots').append(entry.featureLabel);
  if (entry.tracked || s.mode === 'preview' && getActive() === entry) reveal(entry);
  refresh();
  if (getActive() === entry) resize(s);
}

function reveal(entry) {
  if (!entry?.model) return;
  entry.revealed = true;
  entry.revealStart = performance.now();
  entry.animating = !reducedMotion.matches;
  entry.revealGroup.scale.setScalar(entry.animating ? .02 : 1);
  entry.revealGroup.position.y = 0;
  autoNarrate(entry);
}

// Scene rendering and gestures

function updateScene(s, now) {
  for (const e of s.entries) {
    if (!e.model) continue;
    effects.tick(e,now,s.camera,e.host.visible&&(s.mode==='preview'||e.tracked));
    if (e.animating) {
      const t = Math.min(1, (now - e.revealStart) / 1300),
        ease = 1 - Math.pow(1 - t, 3);
      e.revealGroup.scale.setScalar(.02 + .98 * ease);
      e.revealGroup.position.y = 0;
      if (t === 1) { e.animating = false; autoNarrate(e); }
    }
  }
  const active=getActive();if(active?.target.id==='lisc'&&active.fx?.mode==='inspect'){
   const message=liscFeedback(active.fx.selected,getLanguage());if($('mf-caption').textContent!==message)$('mf-caption').textContent=message;
   if(document.activeElement!==$('interaction-range'))$('interaction-range').value=active.fx.amount;
  }
  if(active?.target.id==='surrenderpoint'&&active.fx?.mode==='inspect'){const message=surrenderFeedback(active.fx.selected,getLanguage());if($('mf-caption').textContent!==message)$('mf-caption').textContent=message;if(document.activeElement!==$('interaction-range'))$('interaction-range').value=active.fx.amount;}
  if(active?.target.id==='labuanclocktower'&&active.fx?.mode==='inspect'){const message=clockFeedback(active.fx.selected,getLanguage());if($('mf-caption').textContent!==message)$('mf-caption').textContent=message;if(document.activeElement!==$('interaction-range'))$('interaction-range').value=active.fx.amount;}
  const raking=getActive()?.target.id==='surrenderpoint'&&getActive()?.fx?.mode==='inspect'&&getActive()?.fx?.selected===1;
  s.scene.children.forEach(n=>{if(n.isHemisphereLight)n.intensity=raking?.26:.9;if(n.isDirectionalLight)n.intensity=raking?.25:.85});
  s.scene.updateMatrixWorld(true);
  if(s.mode==='preview'&&!s.manualOrbit&&getActive()?.floorFocus){
    const e=getActive(),focus=e.focusLocal.clone();focus.x-=e.focusSize.x*.55;
    const target=e.normalized.localToWorld(focus),scale=e.normalized.getWorldScale(new THREE.Vector3()).x;
    const size=e.focusSize.clone().multiplyScalar(scale/e.zoom),tangent=Math.tan(THREE.MathUtils.degToRad(s.camera.fov/2));
    const distance=Math.max(size.y*.75/tangent,size.x*1.8/tangent/s.camera.aspect)+size.z;
    if(e.fx?.mode==='floors'&&e.fx.selected>=0){const z=e.focusSize,room=e.fx.slabs[e.fx.selected];target.copy(e.normalized.localToWorld(room.position.clone().add(new THREE.Vector3(0,z.y/13,0))));const d=Math.max(z.x*2.1,z.z*2.2)*scale/e.zoom/Math.max(.65,s.camera.aspect);s.camera.position.lerp(new THREE.Vector3(target.x,target.y+d*.8,target.z+d*1.1),reducedMotion.matches?1:.15);s.camera.lookAt(target);}else{s.camera.position.set(target.x,target.y+size.y*.55,target.z+distance);s.camera.lookAt(target);}
  }
  if(s.mode==='preview'&&!s.manualOrbit&&getActive()?.fx?.mode==='inspect'){
    const e=getActive(),part=e.parts[e.fx.selected],box=new THREE.Box3();part.meshes.forEach(m=>box.expandByObject(m));
    if(e.target.id==='labuanclocktower'&&e.fx.selected===1)box.union(part.bounds.clone().applyMatrix4(e.normalized.matrixWorld));
    if(part.focusBounds)box.copy(part.focusBounds).applyMatrix4(e.normalized.matrixWorld);
    if(e.target.id==='lisc'&&e.fx.selected===0){if(e.fx.interior?.visible)box.setFromObject(e.fx.interior);else box.union(part.bounds.clone().applyMatrix4(e.normalized.matrixWorld));}
    if(e.fx.walk?.visible){const visitor=e.fx.visitor.getWorldPosition(new THREE.Vector3());box.setFromCenterAndSize(visitor,new THREE.Vector3(.5,.2,.25));}
    if(!box.isEmpty()){
      const center=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3()).divideScalar(e.zoom),tangent=Math.tan(THREE.MathUtils.degToRad(s.camera.fov/2));
      const detail=e.target.id==='surrenderpoint'||e.target.id==='lisc'&&(e.fx.selected===1||e.fx.selected===0&&e.fx.interior?.visible),back=e.target.id==='lisc'&&e.fx.selected===2;
      const distance=(Math.max(detail?.2:.55,size.y*.85/tangent,size.x*.72/tangent/s.camera.aspect)+size.z*.7)*(e.target.id==='lisc'&&e.fx.selected===0&&e.fx.interior?.visible?.65:1);
      const desired=new THREE.Vector3(center.x,center.y+distance*(e.target.id==='surrenderpoint'?.08:e.target.id==='lisc'&&e.fx.selected===0?1.35:detail||back?.8:.36),center.z+distance*(back?-1:1));
      s.camera.position.lerp(desired,reducedMotion.matches?1:.15);s.camera.lookAt(center);
    }
  }
  s.camera.updateMatrixWorld(true);
  const rect = s.renderer.domElement.getBoundingClientRect(),
    stage = $('stage').getBoundingClientRect();
  // Keep projected taps outside fixed controls. The floor directory stays available.
  const occupied = [...$('stage').querySelectorAll('.stage-status,.scan-distance')]
    .filter(el => !el.hidden && getComputedStyle(el).visibility !== 'hidden' && getComputedStyle(el).display !== 'none')
    .map(el => { const r=el.getBoundingClientRect();return {left:r.left-stage.left,top:r.top-stage.top,right:r.right-stage.left,bottom:r.bottom-stage.top}; });
  const blocked = (x,y) => occupied.some(r=>x>=r.left-15&&x<=r.right+15&&y>=r.top-15&&y<=r.bottom+15);
  for (const e of s.entries) {
    const visible = e === getActive() && !!e.user?.visible && e.host.visible && (s.mode === 'preview' || e.tracked) && !e.animating;
    if(e.featureLabel){
      const f=e.fx,language=getLanguage(),text=v=>typeof v==='string'?v:v?.[language]||v?.en||'';
      const point=f?.mode==='route'?f.visitor.position.clone():f?.selected>=0?e.parts[f.selected].anchor.position.clone():e.modelBox.getCenter(new THREE.Vector3()).setY(e.modelBox.max.y);
      const label=''; // Use the contextual caption instead of floating labels.
      const v=e.normalized.localToWorld(point).project(s.camera);
      e.featureLabel.hidden=!visible||!label||v.z < -1||v.z>1;
      if(!e.featureLabel.hidden){
        e.featureLabel.textContent=label;
        const x=Math.max(98,Math.min(stage.width-98,(v.x+1)*rect.width/2+rect.left-stage.left));
        let y=Math.max(55,Math.min(stage.height-90,(1-v.y)*rect.height/2+rect.top-stage.top-38));
        for(const r of occupied)if(x+90>r.left&&x-90<r.right&&y>r.top&&y-50<r.bottom)y=r.bottom+58;
        e.featureLabel.style.left=x+'px';e.featureLabel.style.top=Math.min(stage.height-75,y)+'px';
      }
    }
    const placed = [];
    e.parts?.forEach((p, i) => {
      const b = e.buttons[i];
      // The floor picker exposes every level without 13 overlapping touch targets.
      const selected=getSelection(),study=e.fx?.mode==='floors';
      const allowed=e.target.floorDiscovery?(study?(s.mode==='ar'?false:Math.abs(i-selected)<=1):i===0):(selected<0||selected===i);
      if (!visible || !allowed) {
        b.hidden = true;
        return;
      }
      const v = (e.target.floorDiscovery&&!study?e.normalized.localToWorld(e.focusLocal.clone()):p.anchor.getWorldPosition(new THREE.Vector3())).project(s.camera);
      let x = (v.x + 1) * rect.width / 2 + rect.left - stage.left,
        y = (1 - v.y) * rect.height / 2 + rect.top - stage.top;
      const behind = v.z < -1 || v.z > 1;
      if (behind || x < 22 || x > stage.width - 22 || y < 44 || y > stage.height - 60) {
        b.hidden = true;
        return;
      }
      // Separate nearby touch targets; the discovery list remains an alternative.
      if (e.target.floorDiscovery) {
        if(blocked(x,y)){b.hidden=true;return;}
        // At a steep/top-down AR angle, floors project onto one another.
        // Retain the selected label and let a vertical swipe choose its neighbours.
        if(study && i!==selected){
          const chosen=e.parts[selected].anchor.getWorldPosition(new THREE.Vector3()).project(s.camera);
          const gap=Math.hypot((v.x-chosen.x)*rect.width/2,(v.y-chosen.y)*rect.height/2);
          if(gap<52 || placed.some(p=>Math.hypot(x-p.x,y-p.y)<48)){b.hidden=true;return;}
        }
        placed.push({x,y});
        b.hidden = false; b.style.left = x + 'px'; b.style.top = y + 'px';
        b.classList.toggle('study-floor',study);
        return;
      }
      const candidates = [[x, y], [x + 52, y], [x - 52, y], [x, y - 52], [x, y + 52]];
      const free = candidates.find(([cx, cy]) => cx >= 22 && cx <= stage.width - 22 && cy >= 44 && cy <= stage.height - 60 && !blocked(cx,cy) && placed.every(old => Math.hypot(cx - old.x, cy - old.y) >= 48));
      b.hidden = !free;
      if (free) {
        [x, y] = free;
        b.style.left = x + 'px';
        b.style.top = y + 'px';
        placed.push({
          x,
          y
        });
      }
    });
  }
  s.renderer.render(s.scene, s.camera);
}

function zoom(value) {
  if (!getActive()?.user) return;
  if (!Number.isFinite(value)) return;
  const limits = VIEWER_ZOOM[getActive().target.id] || {min:.55,max:2.3};
  getActive().zoom = Math.min(limits.max, Math.max(limits.min, value));
  orbit.rescale(getActive(),getActive().zoom);
  const readout = $('zoom-level');
  if (readout) readout.textContent = getActive().zoom.toFixed(1) + 'Ã—';
}

function attachGestures(s) {
  const surface = s.renderer.domElement,
    pointers = new Map();
  let lastDistance = 0, lastAngle = null, tap = null, manipulation=null;
  const raycaster = new THREE.Raycaster();
  const rendered=node=>{for(let n=node;n;n=n.parent)if(!n.visible)return false;return true;};
  const surrenderHits=entry=>entry.target.id!=='surrenderpoint'||!entry.fx?.remembrance?.visible?[]:raycaster.intersectObjects(entry.fx.remembranceGroups.filter(g=>g.visible),true).filter(h=>rendered(h.object)&&h.object.userData.surrenderControl!==undefined);
  const liscHits=entry=>!['lisc','labuanclocktower'].includes(entry.target.id)?[]:raycaster.intersectObjects([entry.fx?.interior?.visible?entry.fx.interior:null,entry.fx?.water?.visible?entry.fx.water:null,entry.fx?.walk?.visible?entry.fx.visitor:null].filter(Boolean),true).filter(h=>h.object.userData.liscControl!==undefined||h.object.userData.liscZone!==undefined);

  surface.tabIndex=0;surface.setAttribute('aria-label','Interactive landmark. Drag in any direction to rotate. Pinch to zoom and twist two fingers to roll. Arrow keys rotate; plus and minus zoom.');
  surface.addEventListener('keydown',e=>{
    if(!getActive()?.user||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-'].includes(e.key))return;
    e.preventDefault();
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')orbit.turn(getActive(),s,[0,1,0],(e.key==='ArrowLeft'?-1:1)*.12);
    else if(e.key==='+'||e.key==='=')zoom(getActive().zoom*1.15);
    else if(e.key==='-')zoom(getActive().zoom/1.15);
    else orbit.turn(getActive(),s,[1,0,0],(e.key==='ArrowUp'?-1:1)*.12);
  });
  const point = e => ({
    x: e.clientX,
    y: e.clientY
  });
  const distance = () => {
    const a = [...pointers.values()];
    return a.length < 2 ? 0 : Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y);
  };
  const angle=()=>{const a=[...pointers.values()];return a.length<2?null:Math.atan2(a[1].y-a[0].y,a[1].x-a[0].x);};
  surface.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (!getActive()?.user || s.mode === 'ar' && !getActive().tracked) return;
    surface.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, point(e));
    tap = pointers.size === 1 ? { x:e.clientX, y:e.clientY, id:e.pointerId, entry:getActive() } : null;
    lastDistance = distance();
    lastAngle=angle();
    manipulation=null;
    const entry=getActive();
    if(pointers.size===1&&entry.fx?.mode){
      const r=surface.getBoundingClientRect();raycaster.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),s.camera);
      const study=entry.fx.mode==='floors';const hits=study?raycaster.intersectObject(entry.fx.slabs[entry.fx.selected],true):raycaster.intersectObject(entry.model,true);
      const hit=[...hits.filter(h=>rendered(h.object)),...liscHits(entry),...surrenderHits(entry)].sort((a,b)=>a.distance-b.distance)[0];let selectedHit=study?!!hit:hit&&(entry.parts[entry.fx.selected]?.meshes.includes(hit.object)||hit.object.userData.liscControl!==undefined);
      if(entry.target.id==='surrenderpoint')selectedHit=!!hit&&(entry.parts[entry.fx.selected].meshes.includes(hit.object)||hit.object.userData.surrenderControl!==undefined);
      // Only explicit small handles/props consume a drag. The selected room or
      // building surface itself remains freely rotatable in every direction.
      const action=study?hit?.object.userData.actionRoom:undefined;
      const copiedSurface=hit&&entry.fx.remembranceCopies?.[entry.fx.selected]===hit.object.parent;
      const handle=hit&&!copiedSurface&&(action!==undefined||hit.object.userData.liscControl!==undefined||hit.object.userData.surrenderControl!==undefined);
      if(selectedHit&&handle)manipulation={x:e.clientX,y:e.clientY,start:action===undefined?entry.fx.amount:roomState(entry.fx.selected+1,action).value,id:e.pointerId,action};
    }
  });
  surface.addEventListener('pointermove', e => {
    if (!pointers.has(e.pointerId) || !getActive()?.user) return;
    if (tap && Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>7) tap=null;
    const prev = pointers.get(e.pointerId);
    pointers.set(e.pointerId, point(e));
    if (pointers.size >= 2) {
      manipulation=null;
      const d = distance();
      if (lastDistance > 0) zoom(getActive().zoom * d / lastDistance);
      const a=angle();
      if(lastAngle!==null&&a!==null)orbit.turn(getActive(),s,[0,0,1],-Math.atan2(Math.sin(a-lastAngle),Math.cos(a-lastAngle)));
      lastAngle=a;
      lastDistance = d;
    } else if(manipulation&&manipulation.id===e.pointerId){
      const entry=getActive(),dx=e.clientX-manipulation.x,dy=e.clientY-manipulation.y;
      const horizontal=(['lisc','labuanclocktower'].includes(entry.target.id)&&entry.fx.selected===2)||entry.target.floorDiscovery||entry.target.id==='surrenderpoint'&&entry.fx.selected!==2||entry.target.id==='labuanclocktower'&&entry.fx.selected===0;
      if(manipulation.action!==undefined){setRoomValue(entry.fx.selected+1,manipulation.action,manipulation.start+dx/160);$('mf-caption').textContent=roomFeedback(entry.fx.selected+1,manipulation.action);}else effects.manipulate(entry,manipulation.start+(entry.target.id==='surrenderpoint'&&entry.fx.selected===2?dy:horizontal?dx:-dy)/220);
    } else {
      orbit.drag(getActive(),s,prev,point(e),surface.getBoundingClientRect());
    }
  });
  const release = e => {
    tap=null; manipulation=null; pointers.delete(e.pointerId);
    lastDistance = distance();
    lastAngle=angle();
  };
  surface.addEventListener('pointerup', e => {
    const entry=getActive();
    if (!entry?.history?.active && tap && tap.id===e.pointerId && tap.entry===entry && !entry.animating && (s.mode==='preview'||entry.tracked)) {
      const rect=surface.getBoundingClientRect();
      raycaster.setFromCamera(new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),s.camera);
      if(entry.target.id==='surrenderpoint'&&entry.fx?.mode==='inspect'){
        const extra=surrenderHits(entry)[0],selected=raycaster.intersectObjects(entry.parts[entry.fx.selected].meshes,false).find(h=>rendered(h.object));
        if(extra||selected){effects.manipulate(entry,entry.fx.amount>=.95?0:Math.min(1,entry.fx.amount+.5));release(e);return;}
      }
      if(['lisc','labuanclocktower'].includes(entry.target.id)&&entry.fx?.mode==='inspect'){
        const extra=liscHits(entry)[0],surfaceHit=raycaster.intersectObject(entry.model,true).find(h=>entry.fx.selected!==0||entry.parts[0].meshes.includes(h.object));
        if(extra&&(!surfaceHit||extra.distance<surfaceHit.distance+.001)){
          if(extra.object.userData.liscZone!==undefined)setLiscZone(extra.object.userData.liscZone);
          else effects.manipulate(entry,entry.fx.selected===2?(entry.fx.amount>=.95?0:Math.min(1,Math.round(entry.fx.amount*2+1)/2)):entry.fx.amount>.75?.2:.85);
          release(e);return;
        }
        if(surfaceHit&&entry.parts[entry.fx.selected]?.meshes.includes(surfaceHit.object)&&entry.fx.selected<2){
          effects.manipulate(entry,entry.target.id==='labuanclocktower'&&entry.fx.selected===0?(entry.fx.amount+.125)%1:entry.fx.amount>.5?0:1);
          release(e);return;
        }
      }
      const isStudy=entry.fx?.mode==='floors';
      if(isStudy&&entry.fx.selected>=0){
        const roomHit=raycaster.intersectObject(entry.fx.slabs[entry.fx.selected].userData.room,true).find(h=>h.object.userData.facilityIndex!==undefined);
        if(roomHit){const action=roomHit.object.userData.actionRoom;if(action!==undefined){const floor=entry.fx.selected+1,c=studyFor(floor,action),v=roomState(floor,action).value;setRoomValue(floor,action,['balance','aim'].includes(c.kind)?(v===.5?0:.5):v>=1?0:v+.5);$('mf-caption').textContent=roomFeedback(floor,action);}else openRoom(roomHit.object.userData.facilityIndex);release(e);return;}
      }
      const hit=isStudy?raycaster.intersectObjects(entry.fx.slabs.filter(slab=>slab.visible),false)[0]:raycaster.intersectObject(entry.model,true)[0];
      if(hit){
        let index=-1;
        if(isStudy)index=hit.object.userData.floorIndex;
        else if(entry.towerBox){
          const local=entry.normalized.worldToLocal(hit.point.clone()),box=entry.towerBox;
          // Glazing and facade trim sit just outside the structural shaft bounds.
          const facade = /^(Tower|Stepped tower)/i.test(hit.object.name);
          if((facade || (local.x>=box.min.x-.8&&local.x<=box.max.x+.8&&local.z>=box.min.z-.8&&local.z<=box.max.z+.8))&&local.y>=box.min.y&&local.y<=box.max.y){
            index=Math.min(12,Math.floor((local.y-box.min.y)/(box.max.y-box.min.y)*13));
          }
        }else index=entry.parts.findIndex(part=>part.meshes.includes(hit.object));
        if(index>=0){navigator.vibrate?.(15);openPoint(index);}
      }
    }
    tap=null;release(e);
  });
  surface.addEventListener('pointercancel', release);
  surface.addEventListener('lostpointercapture', release);
  surface.addEventListener('wheel', e => {
    if (!getActive()?.model) return;
    e.preventDefault();
    zoom(getActive().zoom * Math.exp(-e.deltaY * .001));
  }, {
    passive: false
  });
  // Model getSelection() is handled by explicit landmark buttons, so a drag never opens a card.
  s.clearPointers = () => {
    tap=null; manipulation=null; pointers.clear();
    lastDistance = 0;
    lastAngle=null;
  };
}

function resize(s) {
  if (getSession() !== s) return;
  const width = $('stage').clientWidth,
    height = $('stage').clientHeight;
  if (!width || !height) return;
  if (s.mode === 'preview') {
    s.renderer.setSize(width, height);
    s.camera.aspect = width / height;
    const distance = Math.max(3.4, .95 / Math.tan(THREE.MathUtils.degToRad(s.camera.fov / 2)) / s.camera.aspect);
    const centerY = (getActive()?.previewHeight || 1.4) / 2;
    s.camera.position.set(0, centerY + 1.1, distance);
    s.camera.lookAt(0, centerY, 0);
    s.camera.updateProjectionMatrix();
  } else if (s.mind.controller && s.mind.video?.videoWidth) s.mind.resize();
}

function setEffect(mode,data){
  const e=getActive();if(!e)return;effects.setMode(e,mode,{...data,viewMode:getSession()?.mode});
  if(getSession())getSession().manualOrbit=false;
  if(mode==='inspect')highlight(e,data?.index??0);
  refresh();
}
function clearEffect(){if(getSession())getSession().manualOrbit=false;for(const e of getSession()?.entries||[]){effects.reset(e);highlight(e,-1);if(e.floorFocus)e.floorFocus=false;}refresh();}
function manipulate(value){effects.manipulate(getActive(),value)}
function rotate(){if(getActive()?.user)orbit.turn(getActive(),getSession(),[0,1,0],Math.PI/8);}
return {rotate,manipulate,disposeModel,prepareModel,reveal,highlight,updateScene,zoom,attachGestures,resize,setEffect,clearEffect};
}
