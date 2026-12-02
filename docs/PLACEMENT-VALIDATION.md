> Historical release: superseded by FREE-ROTATION-READ-ME.md and docs/FREE-ROTATION-VALIDATION.md.

# Placement validation — 3 December 2026

## Reproduced issue

The live site's app, scene, media configuration, pose adapter and MindAR bundle matched the previous local Map-Ready release byte-for-byte.

The old estimator can return non-orthogonal rotation axes. Removing that distortion with quaternion normalisation while retaining the old translation changes image registration. In an intermediate controlled Clock Tower test, this produced roughly 19 px and 36 px maximum corner error at two angled views. These are synthetic input measurements, not measurements from the user's phone screenshots.

## Correction and checks

- Fits orthonormal rotation and translation together using the observed marker points; retains the camera projection.
- Actual bundled MindAR detection and tracking consumed synthetic camera streams rendered from the final printed map using physically consistent pinhole viewpoints. All four targets acquired at front, table and oblique angles (12 cases). Maximum projected marker-corner error in the saved run was below 1.6 pixels in the 1280 × 960 source frame. Sampled matrices retained uniform scale.
- Portrait 390 × 844: all four table views had corner error below 1.2 source-frame pixels, accounting for camera cover-cropping. Rotation and zoom preserved the base origin and normal relative to the marker. Reset view restored the initial transform. UMSKAL and Clock Tower screenshots were visually inspected.
- Numerical fitting test: three known poses with injected shear and point noise recovered corners within 0.12 pixels and orthogonal axes within floating-point precision. Sparse and collinear observations were rejected.
- Smoothing checks passed for hiding missed/stale poses and isolated jumps, and recovering tracking.
- All four models passed actual marker acquisition and switching, all 13 UMSKAL floor studies, other landmark interactions, galleries, selection clearing on marker loss and camera-stream cleanup.
- GitHub-style subdirectory loading, four preview entries, galleries, five video slots, video cleanup, camera-denial recovery, printable targets and responsive layouts at 320/390/844/1440 widths passed without missing local assets or uncaught JavaScript errors.

## Limits

Tests used desktop Chrome with synthetic camera frames, numerical checks and layout checks. No physical Android/iPhone camera was available for verification. These checks do not establish real-device frame rate or guaranteed zero jitter. Different camera intrinsics, low light, blur, glare, bent paper and ambiguous features can still affect alignment. A physical phone test remains necessary.
