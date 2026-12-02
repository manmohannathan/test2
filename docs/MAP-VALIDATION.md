# Validation record

## Map and QR

- One PDF page, measured 594.0002 x 419.9999 mm (A2 landscape within PDF rounding).
- Four original 2,000 x 2,000 target images placed at 114 x 114 mm each. Embedded SVG image bytes exactly match the project PNGs.
- PDF has five raster images: four targets and the website QR. Text and coastline remain vector artwork.
- Final PDF rendered with Poppler and visually reviewed. A separate 300 dpi PNG is included.
- QR decoded from the rendered 300 dpi PDF using an independent ZXing decoder. Exact result: `https://manmohannathan.github.io/test2/`.
- Website opened successfully in a browser. All four deployed marker PNGs and all four deployed `.mind` files matched the local files by SHA-256.
- Printed panel numbers match the website: UMSKAL 01, Clock Tower 02, Surrender Point 03, LISC 04.

## Actual bundled MindAR with simulated camera input

Twelve camera frames were generated from the **final PDF raster**, including surrounding map artwork: four markers at three viewpoints (front, trapezoidal tilt, sideways perspective). The real bundled MindAR detector processed those frames through a video stream. No detector recognition result was stubbed.

All twelve views acquired the intended model. After settling, the model was visible for all 20 samples in each one-second observation window. Target switching and hiding on loss passed. The revised anchor pose had no measurable nonuniform scale beyond floating-point tolerance in those samples. These frames are synthetic, sharp and evenly lit; they do not simulate the full range of glare, motion blur, rolling shutter or phone performance.

The integrated AR regression also passed all four target detections, one-active-model behaviour, UMSKAL floor exploration, the three other galleries, shared controls, selection reset on loss, camera cleanup and unchanged calibrated projection while opening enlarged studies.

## Controlled pose-filter experiment

The experiment used known moving rigid transforms with deterministic noise, 30 pose updates per second and 60 display updates per second. Its units are **marker widths**, not metres.

| Measurement | Previous double-filter pipeline | Revised single-filter pipeline |
| --- | --- | --- |
| Moving position RMS error relative to the known trajectory | 0.07788 marker widths | 0.02422 marker widths |
| Maximum scale deviation during rotation | 0.00352 (about 0.35%) | Floating-point rounding only |

The revised stationary-noise case had position RMS 0.00134 marker widths. Tests also confirmed acquisition, immediate hiding on an invalid sample, hiding after 180 ms without a fresh sample, rejection of a large isolated jump, and recovery after a good pose.

These numbers describe the controlled software signal, not a measured improvement on a physical Android/iOS camera. They support removing the redundant matrix averaging; they do not establish zero jitter.

## Application regression

- GitHub Pages-style repository subpath loads correctly.
- Landing layouts checked at 320, 390, 844 and 1,440 px widths.
- All four gallery types, five configured video slots, Surrender Point start time, embed cleanup, journal, camera-denial recovery and printable marker page passed.
- External YouTube playback was intercepted for lifecycle testing; real streaming availability is not asserted by this test.
- No missing local assets or uncaught page errors in these checks.
- All model and target assets are unchanged; no generated QA globals are included in production files.

## Not yet verified

The physical A2 print, real Android/iPhone camera tracking, glare and lighting in the presentation room, mobile thermal throttling, and the newly updated GitHub deployment have **not** been tested. No repository was published or changed by this handover. Complete the phone test in READ-ME.md before presenting.
