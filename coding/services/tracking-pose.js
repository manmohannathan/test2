// Adapter for the legacy MindAR build shipped with this project.
// That build averages all 16 matrix entries over five frames. Averaging rotation
// matrices introduces scale/shear, and then filtering again adds visible lag.
// Use its latest rigid estimate; tracking-stability.js owns the visual filtering.
// Keep the original library, target acquisition, projection and camera untouched.
export function installTrackingPose(mind, THREE, clock = () => performance.now()) {
  const controller = mind.controller;
  if (!controller || typeof controller._glModelViewMatrix !== 'function' ||
      !Array.isArray(controller.trackingStates) || typeof controller.onUpdate !== 'function') {
    throw new Error('The bundled AR tracker is incompatible with the tabletop pose adapter.');
  }
  const original = controller.onUpdate;
  const samples = new Map();
  const rigid = new THREE.Matrix4(), position = new THREE.Vector3();
  const rotation = new THREE.Quaternion(), scale = new THREE.Vector3();
  const unit = new THREE.Vector3(1,1,1);
  let sequence = 0;
  function onUpdate(event) {
    if (event.type === 'updateMatrix') {
      const state = controller.trackingStates[event.targetIndex];
      let valid = !!(event.worldMatrix && state?.isTracking && state.currentModelViewTransform);
      let matrix;
      if (valid) {
        matrix = controller._glModelViewMatrix(state.currentModelViewTransform, event.targetIndex);
        valid = matrix?.length === 16 && matrix.every(Number.isFinite);
        if (valid) {
          rigid.fromArray(matrix);
          valid = rigid.determinant() > 1e-8;
          if (valid) {
            // The pose is a rigid camera transform. Remove numerical scale/shear
            // before MindAR applies the target's fixed pixel-to-marker transform.
            rigid.decompose(position, rotation, scale);
            rotation.normalize();
            rigid.compose(position, rotation, unit);
            matrix = rigid.toArray();
          }
        }
      }
      samples.set(event.targetIndex, { valid, sequence: ++sequence, at: clock() });
      // On a missed estimate the original callbacks retain their normal hysteresis.
      // The visual host hides using sample.valid instead of showing a stale pose.
      if (valid) event = { ...event, worldMatrix: matrix };
    }
    return original.call(controller, event);
  }
  controller.onUpdate = onUpdate;
  return {
    sample(index) { return samples.get(index) || { valid:false, sequence:0, at:0 }; },
    dispose() { if (controller.onUpdate === onUpdate) controller.onUpdate = original; samples.clear(); }
  };
}
