# Labuan AR — placement correction, 3 December 2026

Complete project based on Labuan-Ar-Map-Ready. The four marker images and .mind files are unchanged. Your existing A4 markers and A2 map do not need reprinting.

## Install

1. Keep a backup of the current website project.
2. For the small update ZIP: extract it and copy its index.html and coding folder into your existing website project, replacing matching files. Copy ALL update files together, including the new services. Keep your assets, styles and libs folders.
3. Alternatively, use the full project's contents as your complete website folder. Keep index.html at the same repository level as assets, coding, styles and libs; do not add an extra containing folder.
4. Commit and push the changed files to the branch used by GitHub Pages. Wait for the Pages deployment to finish.
5. Close the previous AR tab and reopen https://manmohannathan.github.io/test2/ on your phone. Changed module imports are versioned to avoid mixing old and new tracking code.

The ZIP itself is not a deployment. This update has not been pushed to GitHub for you.

## Changes

- Corrected a pose distortion problem: normalising the old tracker's rotation alone displaced marker corners. The new step fits rotation AND translation back to the observed image points.
- Uses the 256-pixel tracking data already present in each .mind file, instead of its 128-pixel version.
- Requires enough well-spread matching points and a stable sequence before revealing the model. Poor poses and large unconfirmed jumps are hidden.
- Fits the starting model using its ground footprint and height. Its lowest point stays on the marker plane, including during rotation and zoom.
- Fresh marker acquisition resets rotation and zoom. Reset view clears all rotation axes and translation.
- Retains the normal rear camera, camera projection, galleries, narration, model interactions and 3D preview.

## Phone check before presentation

Use the finalized marker artwork, laid flat on a rigid table under even light without glare. Start with the entire marker and its edges visible. For a roughly 11 cm marker, 30–45 cm is a starting trial, not a calibrated requirement; follow the on-screen framing guidance.

Scan every landmark before touching the screen. Move the phone slowly to each side, rotate and pinch the model, then choose More > Reset view. Cover and uncover the marker; check that the model returns to its starting placement. Try a second phone if available.

The app cannot set the physical phone-to-paper distance. These changes improve image tracking; they do not add world tracking after a marker leaves the camera view. Camera intrinsics, blur, reflections and repeated marker patterns can still cause error. Real-phone verification is required; zero shaking on every device is not guaranteed.

## Editable files

- coding/config/media.js: tabletop.footprint (default .9 of marker width), tabletop.height (default .9 of marker width) and yawDegrees. The size field remains as a height fallback. Dimensions refer to the target image, not the A4 sheet. Pinch zoom allows deliberate enlargement after acquisition.
- coding/config/tracking.js: acquisition and smoothing settings.
- coding/services/rigid-pose.js: rotation and translation fitting.
- coding/services/tracking-quality.js: tracking resolution and confidence checks.
- coding/features/tabletop-placement.js: grounded size and reset.

See docs/PLACEMENT-VALIDATION.md for this release's checks. Earlier map/tracking reports describe earlier versions.
