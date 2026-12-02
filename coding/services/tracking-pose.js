// Adapter for the legacy MindAR build shipped with this project.
// That build averages all 16 matrix entries over five frames. Averaging rotation
// matrices introduces scale/shear, and then filtering again adds visible lag.
// Refit a rigid pose to the detailed tracking observations before rendering.
// tracking-stability.js owns visual filtering. Camera projection stays unchanged.
import { improveTrackingResolution, assessPose } from './tracking-quality.js';
import { refineRigidPose } from './rigid-pose.js';

export function installTrackingPose(mind, THREE, clock = () => performance.now()) {
  const controller = mind.controller;
  if (!controller || typeof controller._glModelViewMatrix !== 'function' ||
      !Array.isArray(controller.trackingStates) || typeof controller.onUpdate !== 'function' ||
      typeof controller._trackAndUpdate !== 'function' || !controller.tracker) {
    throw new Error('The bundled AR tracker is incompatible with the tabletop pose adapter.');
  }
  const original = controller.onUpdate;
  const originalTrack = controller._trackAndUpdate;
  improveTrackingResolution(controller);
  const qualities = new Map();
  async function trackAndUpdate(input, transform, index) {
    const observations = controller.tracker.track(input, transform, index);
    const estimated = observations.worldCoords.length < 8 ? null :
      await controller._workerTrackUpdate(transform, observations);
    const refined = refineRigidPose(THREE, estimated, observations, controller.markerDimensions[index], controller.projectionTransform);
    const quality = assessPose(refined, observations, controller.markerDimensions[index], controller.projectionTransform);
    qualities.set(index, quality);
    return quality.valid ? refined : null;
  }
  controller._trackAndUpdate = trackAndUpdate;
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
      samples.set(event.targetIndex, { valid, sequence: ++sequence, at: clock(), quality:qualities.get(event.targetIndex) });
      // On a missed estimate the original callbacks retain their normal hysteresis.
      // The visual host hides using sample.valid instead of showing a stale pose.
      if (valid) event = { ...event, worldMatrix: matrix };
    }
    return original.call(controller, event);
  }
  controller.onUpdate = onUpdate;
  return {
    sample(index) { return samples.get(index) || { valid:false, sequence:0, at:0 }; },
    dispose() {
      if (controller.onUpdate === onUpdate) controller.onUpdate = original;
      if (controller._trackAndUpdate === trackAndUpdate) controller._trackAndUpdate = originalTrack;
      samples.clear();qualities.clear();
    }
  };
}
