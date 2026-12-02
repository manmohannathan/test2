# Print and use your Labuan AR map

Use **Labuan-A2-Print.pdf** for the print shop. It is one A2 landscape page, 594 x 420 mm. The four marker pictures are the project's original images, each placed at 114 x 114 mm. Their numbers match the website: 01 UMSKAL, 02 Clock Tower, 03 Surrender Point, 04 LISC.

## Ask the print shop for this

Print at **actual size / 100%**, landscape, on matte paper. Keep the whole page; do not use "fill page", stretch, crop or recolour it. Mount it smoothly onto a rigid, flat board. Avoid glossy lamination, creases and a fold through any marker. A small unprinted edge is fine if all artwork and white marker borders remain intact.

Measure the full square image, including its original white border: it should be 114 mm wide. The separate white panel around it is larger. Do not measure only the black artwork.

The PDF contains vector text and coastline plus full-resolution marker images. **Labuan-A2-300dpi.png** is a print-resolution alternative. **Labuan-A2-Preview.png** is only a preview; do not use it for the final A2 print.

## How a visitor uses it

1. Scan the small **START HERE** QR with the phone's normal camera. It opens https://manmohannathan.github.io/test2/.
2. Select **Open AR camera** and allow camera access.
3. Aim at ONE of the four large black-and-white markers. Keep its entire square visible and hold still until the model appears.
4. Start around **25-40 cm from that marker** as a practical trial range. Adjust using the on-screen framing hint; this is not a universal calibrated distance. Lighting, focus and phone lens change the useful distance.
5. Move slowly around the marker to see another side. Keep a reasonably elevated view rather than looking almost parallel to the tabletop. Avoid covering the printed marker with your hand.
6. Touch the model's features. Move to the next large marker when finished. One landmark is active at a time.

The large images are AR targets, not website QR codes. The buildings appear on their large scanning panels; the centre map and connecting lines show the corresponding geographic locations. Clock Tower and LISC are close geographically, so their panels are deliberately spaced apart. The central map is north-up, but the scanning panels are enlarged and displaced. This is an interpretation map, not a navigation chart.

## What the tracking update does

The accompanying **Labuan-Ar-Map-Ready.zip** is the full project. Its four models, marker images and `.mind` files are unchanged. It uses a single visual pose filter, normalises the tracker output to a rigid pose, and hides invalid/stale poses rather than leaving a model frozen relative to the screen. It retains the default rear-camera request, calibrated projection, tabletop orientation and model interactions.

The map already matches the markers currently published at your supplied URL. The tracking changes are **not deployed automatically**. Upload the updated project, or use the smaller **Labuan-Tracking-Update.zip** to replace only the four changed coding files. See INSTALL.txt inside that ZIP. The print files do not need to be uploaded to GitHub for scanning to work.

## Edit the map

Open **Labuan-A2-Editable.svg** in Inkscape or another SVG editor. Text, panels, coastline, connectors, target images and QR are separate objects. The marker images are embedded; there are no missing linked-image dependencies. Use Segoe UI and Georgia to retain the supplied typography. The PDF embeds these fonts.

Keep each marker square, complete, at its original aspect ratio, with a clean white margin. Moving a marker panel on the page does not require recompiling the marker. Changing the artwork inside a marker requires a matching new `.mind` target. If moving a panel, move its label and connector together. Print the supplied PDF when no edits are needed.

`map-layout.json` records page dimensions, marker rectangles and geographic reference points. `sources/` includes the coastline data and source notes. Do not remove the OpenStreetMap credit when redistributing the map.

## Phone test before presentation

Test the final physical print in the actual room on an Android phone and an iPhone if available. For each marker, acquire it, slowly pan left/right, move a little closer/further, interact with the model, briefly cover the marker, uncover it, then switch to the next marker. Also test a reload, a return to Home and a second AR session. Confirm the QR works on mobile data as well as your intended Wi-Fi.

If the model wobbles, first increase even lighting, remove glare and ensure the map is flat. Keep the whole marker larger in view, allow focus to settle and move more slowly. If the marker is lost, the model intentionally hides and reacquires. This image-tracking implementation cannot guarantee zero jitter or retain a world anchor after the marker leaves view.

See **VIDEO-AND-TRACKING-REVIEW.md** for the reference analysis and **VALIDATION.md** for what was actually checked.
