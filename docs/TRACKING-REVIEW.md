# Reference analysis and tracking decisions

Reference: [AR Mapp - Augmented Reality Map Barcelona - Smartech Group](https://www.youtube.com/watch?v=9vF_T6FBivU).

The video was opened and played in a browser. Key demonstration views were inspected at approximately 1:01, 1:06, 1:16, 1:26, 1:36 and 1:46. These are visual observations, not a numerical measurement of the original app's tracking accuracy.

| Reference view | Visible behaviour | Decision for Labuan |
| --- | --- | --- |
| Around 1:01-1:06 | A detailed Sagrada Familia model stands on a printed panel; the map and building change perspective together. | Keep each model grounded in its own marker coordinate frame; the viewpoint must follow the phone. |
| Around 1:16 | A tall illuminated tower is associated with another place on the map. | Give each landmark its own recognisable target and keep one active at a time. |
| Around 1:26 | Another building appears over the printed map with a visible base. | Preserve the tabletop model orientation and ground offset, with enough white space around the image target. |
| Around 1:36 | A rectangular video is displayed over the map. | The project already has optional videos in Field notes; no extra permanent video control was added to the scanning view. |
| Around 1:46 | A stadium model is seen from an elevated angle while the map remains visible. | Encourage elevated views with the whole target visible, rather than extreme grazing angles or filling the entire screen with the model. |

The reference also shows a vertical strip of interface icons and spoken/subtitled landmark context. It demonstrates a useful presentation outcome, but it does not expose the tracking SDK, filter parameters, lens calibration, frame rate, failure cases, or a controlled out-of-view tracking test. It is therefore not evidence that any camera movement is supported without error. No claim is made that it uses MindAR or the same camera pipeline as this project.

## Why a model should appear fixed to the paper

A stationary physical marker has a changing pose relative to a moving phone. The tracker must update that pose promptly. Freezing the model's camera-space position would pin it to the screen, making it slide over the paper when the phone moves. A correct anchor changes on screen while remaining registered to the marker.

Two separate defects can look like "floating": noisy pose estimates make the building jitter, while excessive smoothing makes it trail behind the real paper. Adjusting a fixed camera distance or changing its field of view does not solve either and may damage registration.

## What was found in this project's actual library

The bundled `libs/mindar/mindar-image-three.prod.js` is a legacy build. Its constructor does **not** accept the modern `filterMinCF`, `filterBeta`, `warmupTolerance` or `missTolerance` options. Adding those options to this file's constructor would have no effect.

The bundle averages all 16 pose-matrix entries with a factor of 1/5, and the application then filters position and rotation again. Averaging matrix entries can introduce scale/shear into rotations. Its missed-target hysteresis also keeps emitting the last estimate for up to 15 processing iterations. That old pose is unreliable when the phone is moving.

The new `coding/services/tracking-pose.js` adapter reads the latest successful pose from this exact bundled controller, converts it to a rigid translation and unit quaternion, and lets the existing app filter handle visual smoothing. The library bytes are unchanged. The adapter fails explicitly if its expected controller interface is absent; a future MindAR upgrade needs retesting rather than silently assuming compatibility.

The visual host now checks whether a current estimate is valid and recent. Missing or stale estimates hide the model instead of keeping an old camera-relative pose visible. Reacquisition still has a brief settling period. Large isolated jumps remain rejected. Existing tracker callbacks retain their target-loss hysteresis so a momentary visibility interruption does not immediately discard the user's selected feature.

No screen-space freezing, artificial ground-plane lock, fixed camera-distance override, digital camera zoom or forced optical lens selection was added. The original camera projection and tabletop model transforms are retained.

## Why not increase smoothing indefinitely?

MindAR's own [tracking configuration guide](https://hiukim.github.io/mind-ar-js-doc/quick-start/tracking-config/) describes the trade-off: filtering reduces jitter but delays the response to movement. The current library predates those documented configurable options, so this update addresses its actual implementation instead of copying settings that it ignores.

## Physical limits

This remains browser-based planar image tracking. Print quality, marker size in the camera image, illumination, glare, blur, rolling shutter, processing speed and viewing angle affect the result. A clean, large, flat matte target helps; it cannot create visual-inertial world tracking. Persistent anchoring after the marker is no longer visible would require a different tracking architecture, device support assessment and separate implementation/testing.

The supplied map and code are a tested starting point for the presentation. Zero shaking under all phone movements is not a defensible promise. The final acceptance check must use the printed A2 board and the actual phones.
