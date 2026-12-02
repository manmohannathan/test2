# Map-ready update

The latest tracking and A2 map checks are recorded in `docs/MAP-VALIDATION.md`. The report below describes the unchanged complete-prototype baseline.

# Complete edition — validation record

Checks used desktop Chrome. AR tests supplied synthetic marker video to the actual MindAR pipeline. Device-speech lifecycle checks used an instrumented speech service; they do not judge real voice quality. YouTube frames were intercepted for embed/lifecycle checks rather than streamed from the live service.

## Landmark interactions

- UMSKAL: all 13 floors, 31 facilities and seven activity types; gold model prop drag; shared state; rejected invalid sequence/match; touch, keyboard, animated conversations, pause, reduced motion and restoration.
- LISC: canopy drag and three interior-zone taps; 24 jets in three model basins; fountain handle and visitor drags; shared galleries, touch, keyboard, English/Malay, pause, reduced motion and restoration.
- Surrender Point: three model drags; nine shared gallery stages; touch tablet guide, keyboard, English/Malay, pause, reduced motion, disclosure and restoration.
- Clock Tower: hand, roof and visitor drags; all eight hands across four faces checked at 01:30; roof components including finial move together; nine shared gallery stages; touch roof drag, keyboard, English/Malay, reduced motion and exact original-pose restoration.

## Combined website

- All four landing entries and gallery types open correctly.
- Landing layouts at 320, 390, 844 and 1440 pixels; galleries at 320, 390 and 844 pixels.
- Repository-subfolder URLs load local scripts, fonts, images and models without missing files or JavaScript errors in the tested flows.
- Five video slots produce the expected embed URLs, including the 182-second start; closing the gallery removes active frames.
- Journal opens/closes; camera denial returns feedback and leaves preview available.
- Device-voice start/stop and cancellation on gallery close; existing recording selection remains available.
- Printable marker page loads all four originals and hides controls for printing.

## AR

- Actual MindAR detects all four supplied targets in synthetic video.
- All 31 UMSKAL props on 13 floor trays remain inside the test camera view.
- Clock Tower, LISC and Surrender Point model/gallery states work in AR and restore correctly.
- Surrender Point detail studies fit the view without changing the camera projection.
- Marker switching, loss, selection reset and camera-track cleanup pass.

The preceding Surrender Point edition also tested direct pointer manipulation of its enlarged AR details; that guide implementation is unchanged here.

## Limits

No physical Android/iPhone camera or venue lighting was available. These checks do not certify tracking smoothness, battery use, speech availability, live YouTube playback or sustained phone performance. No deployment or independent interior/inscription survey was performed. Gallery conversations are illustrative, not historical testimony.

The final source and archive check summary follows.

Final source check: 46 JavaScript files pass syntax and relative-import checks. All 62 original asset files have identical hashes. UMSKAL, LISC and Surrender Point activity modules are preserved. Archive CRC verified at packaging.
