// Camera-relative arcball: rotate around the visible model/detail, not its base.
export function createFreeRotation(THREE) {
  function pivot(entry) {
    entry.host.updateMatrixWorld(true);
    const f=entry.fx,part=entry.parts?.[f?.selected];
    let root=null;
    if(f?.mode==='floors')root=f.slabs[f.selected];
    else if(f?.mode==='inspect'){
      if(f.remembrance?.visible&&f.remembranceCopies?.[f.selected]?.visible)root=f.remembranceCopies[f.selected];
      else if(f.interior?.visible)root=f.interior;
      else if(f.walk?.visible)root=f.visitor;
    }
    if(root){const box=new THREE.Box3().setFromObject(root);if(!box.isEmpty())return box.getCenter(new THREE.Vector3());}
    if(f?.mode==='inspect'&&part){
      const box=(part.focusBounds||part.bounds)?.clone();
      if(box&&!box.isEmpty()){
        // Follow the actual roof/feature movement when an isolated detail is shown.
        const base=box.getCenter(new THREE.Vector3());
        if(part.anchor)base.add(part.anchor.position.clone().sub(part.position));
        return entry.normalized.localToWorld(base);
      }
    }
    return entry.normalized.localToWorld(entry.modelBox.getCenter(new THREE.Vector3()));
  }
  function apply(entry,session,delta,centre=pivot(entry)) {
    const parent=entry.user.parent;
    parent.updateWorldMatrix(true,false);session.camera.updateMatrixWorld(true);
    const parentQ=parent.getWorldQuaternion(new THREE.Quaternion());
    const cameraQ=session.camera.getWorldQuaternion(new THREE.Quaternion());
    const localDelta=parentQ.clone().invert().multiply(cameraQ).multiply(delta)
      .multiply(cameraQ.clone().invert()).multiply(parentQ).normalize();
    const localCentre=parent.worldToLocal(centre.clone());
    entry.user.position.sub(localCentre).applyQuaternion(localDelta).add(localCentre);
    entry.user.quaternion.premultiply(localDelta).normalize();
    entry.user.updateMatrixWorld(true);session.manualOrbit=true;
  }
  function drag(entry,session,from,to,rect) {
    const centre=pivot(entry),projected=centre.clone().project(session.camera);
    const cx=rect.left+(projected.x+1)*rect.width/2,cy=rect.top+(1-projected.y)*rect.height/2;
    const radius=Math.max(60,Math.min(rect.width,rect.height)*.42);
    const sphere=point=>{
      const x=(point.x-cx)/radius,y=(cy-point.y)/radius,length=x*x+y*y;
      return new THREE.Vector3(x,y,length<=.5?Math.sqrt(1-length):.5/Math.sqrt(length)).normalize();
    };
    apply(entry,session,new THREE.Quaternion().setFromUnitVectors(sphere(from),sphere(to)),centre);
  }
  function turn(entry,session,axis,angle) {
    apply(entry,session,new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(...axis),angle));
  }
  function rescale(entry,scale) {
    const parent=entry.user.parent,centre=parent.worldToLocal(pivot(entry));
    const ratio=scale/entry.user.scale.x;
    entry.user.position.sub(centre).multiplyScalar(ratio).add(centre);
    entry.user.scale.setScalar(scale);entry.user.updateMatrixWorld(true);
  }
  return {pivot,drag,turn,rescale};
}
