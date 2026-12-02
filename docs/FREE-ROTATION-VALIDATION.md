# Free rotation — validation record

## Browser interaction checks

- All four complete models rotate with diagonal dragging in 3D preview.
- All 13 UMSKAL floors and the three inner views of each other landmark (22 total) rotate. Vertical dragging no longer switches floors.
- Actual two-touch events change zoom and roll. Reset view restores position, orientation and scale.
- The preview camera stops automatically reframing once the user begins rotating, so it does not counteract the gesture.
- Field notes stay open while the exposed model area receives rotation gestures. Their portrait height is at most 40% of the viewport. Escape and the sticky close control work.
- Other dialogs remain within the viewport and occupy less than half its area at 320 × 640, 844 × 390 and 1440 × 900. They scroll internally.
- Existing all-model AR integration checks passed: marker detection/switching, UMSKAL floor studies, galleries, activity controls, marker loss and camera-stream cleanup.
- Dedicated AR rotation checks passed for all four complete models and three selected views per model. Rotation preserved the selected centre in marker coordinates; temporary marker loss/reacquisition retained the user's orientation.
- GitHub-style subdirectory loading, all galleries/video slots, responsive layouts and camera-denial recovery passed without missing assets or uncaught JavaScript errors.

## Angled acquisition

Actual MindAR detection/tracking received perspective-rendered camera streams from the final map. All four markers acquired from a cold start at 40° and 50° tilts, with a simulated 60° vertical camera field of view differing from MindAR's assumed projection. Display visibility remained continuous during the sampled intervals.

These checks establish acquisition, not perfect camera calibration. Maximum corner misregistration varied by model/view (approximately 8–42 source pixels in that deliberately mismatched-camera test). A 60°-tilt UMSKAL cold-start case failed with both the native tracker and this release. No claim of reliable edge-on or every-angle acquisition is made.

## Limits

Checks ran in desktop Chrome with synthetic camera frames and browser touch/pointer events. Physical Android/iPhone camera behaviour, lens distortion, lighting, real gesture feel and mobile frame rate still require testing. The model remains image-marker tracked; it is not world-locked after the marker leaves view. Existing placement/map reports describe earlier releases and are historical, not this version's acceptance record.
