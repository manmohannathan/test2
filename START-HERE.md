# Labuan Legends AR — map-ready prototype

This package combines all four landmarks, camera AR and camera-free 3D preview. No PHP database, AI account, API key or build command is required. It preserves the supplied models and final markers.

## Open with XAMPP

1. Extract `Labuan-Ar-Map-Ready.zip` into your XAMPP `htdocs` folder.
2. Confirm `htdocs/Labuan-Ar-Map-Ready/index.html` exists. Avoid an extra nested folder with the same name.
3. Start Apache in the XAMPP control panel.
4. On that computer, open `http://localhost/Labuan-Ar-Map-Ready/`.
5. Choose **Explore in 3D first**, then a landmark.

Use Apache rather than double-clicking index.html. A phone's localhost refers to the phone, not your computer.

## Use on phones and GitHub Pages

Publish the extracted project contents, including `index.html`, `coding`, `libs` and `assets`, in your existing GitHub Pages source folder. Keep filenames and capitalisation unchanged. Publish the files, not the ZIP as the website. Repository-subfolder paths were tested.

Open the published HTTPS address on the phone. Reload fully after replacing an older deployment and confirm the Clock Tower has its new animated clock gallery. Point your entry QR to that published address. This handover does not publish or change your repository.

Phone camera access requires a supported browser, HTTPS and permission. If camera access is denied, the 3D preview remains available. The entry QR opens the website; the four target images anchor the AR content. They are different things.

## Print the A2 tabletop map

Use the separate `Labuan-A2-AR-Map` print pack. Its four 114 mm markers match this project and the supplied live URL. Read `docs/TABLETOP-MAP.md` before printing and `docs/MAP-VALIDATION.md` for test limits. The map PDF does not need to be uploaded to your website.

## Print individual markers

Open [Print markers](docs/PRINT-MARKERS.html) through the website and choose **Print all markers**. It uses the original pictures. Print at 100% on matte paper with the margins intact and place the marker flat under even lighting.

Start with the entire marker visible. Hold steady for detection, then move slowly. There is no universal camera-to-marker distance: print size, focus, lighting and the phone affect it. Follow the framing prompt and keep the edges visible. Pinching changes model scale, not the physical camera lens.

## What is included

| Landmark | Model actions | Linked gallery content |
| --- | --- | --- |
| UMSKAL | Select floors 1–13; pull out a schematic floor; move gold props; tap room labels | 31 directory-listed facility activities using seven interaction types |
| Clock Tower | Turn the hands; lift the complete roof; guide a visitor along the entrance path | Clock relationships, roof form and three observation positions |
| LISC | Lift the canopy; tap concept zones; adjust fountain jets; move a promenade visitor | Three responsive studies with visitor conversations |
| Surrender Point | Trace the arch; move inspection light; slide the tablet guide | Nine explanations across three reflective studies |

Tap a model feature, then follow its short hint. Drag elsewhere to rotate and pinch to zoom. **Field notes** opens the selected animation and information when wanted. **Reassemble** restores the landmark. **More** contains feature selection, keyboard-friendly adjustments, language and view controls.

Activity changes are shared between model and gallery. Values last while the page stays open; Reset scene resets the selected activity. The field journal records opened discoveries, not demonstrated learning or completion of every room task.

AR uses enlarged, marker-centred studies for UMSKAL floors and Surrender Point details. The calibrated camera is unchanged. Reassemble returns to the complete site.

## Animations and sound

The galleries are live 2D browser animations, with speech bubbles, gestures and input-responsive scenes. They are not new Blender renders or MP4 files. The animated conversations are silent. Old clips remain as unused legacy assets.

UMSKAL retains its English/Malay recordings. Other landmarks now offer **Read aloud**, using the device's speech service for a short summary. Quality and availability depend on the device; written information remains available if speech fails. Reading starts on request and stops when leaving the reading view.

To use your own recordings, fill `audio.en` and `audio.ms` in `coding/config/media.js`. A recording takes priority over device speech.

Watch video retains the five supplied YouTube URLs: one UMSKAL, one Clock Tower, two LISC and one Surrender Point. The Surrender Point video starts at 182 seconds. Videos load on request and stop when the gallery closes. Live playback requires connectivity and an available, embeddable video; direct links remain available.

## Content accuracy and language

UMSKAL's names follow the supplied sign: floors 1–13, no Floor B. Interiors, props and conversations are illustrative, not surveyed rooms or official university procedures. LISC zones and routes are concepts, not verified navigation or engineering simulations. Clock Tower roof separation is virtual; its clock study starts at 12:00 and is not live local time.

Surrender Point's model depicts an earlier memorial. Supplied notes also describe the memorial reopened in 2024; this distinction is visible in its gallery. The tablet prompts are not inscription transcriptions, and the visitors do not recreate the surrender ceremony.

Clock Tower, LISC and Surrender Point activities include English/Malay. UMSKAL's new detailed room scripts remain English, with a notice in the Malay interface. Supplied information remains in its supplied language. A fully bilingual version of that remaining material is a separate content task.

## Where to edit

| Location | Purpose |
| --- | --- |
| `index.html`, `coding/app.js` | Page structure and application flow |
| `coding/config/media.js` | Marker paths, audio files, video URLs, tabletop sizing |
| `coding/config/viewer.js`, `tracking.js` | Model zoom limits and retained tracking configuration |
| `coding/content/landmarks/` | Landmark notes, directory and mesh matches |
| `coding/content/museum.js` | Supplied museum-style information |
| `coding/content/*-studies.js` | Activity scripts and conversations |
| `coding/content/complete-copy.js` | Current landing copy overrides |
| `coding/content/narration-summaries.js` | Malay device-voice summaries; English uses landmark introductions |
| `coding/features/*-gallery.js`, `umskal-room-study.js` | Animated galleries |
| `coding/features/*-state.js` | Shared model/gallery values |
| `coding/features/scene.js`, `interaction-effects.js` | Gestures, model movement and restoration |
| `coding/styles/` | Theme, fonts and responsive layouts |
| `assets/targets/`, `assets/models/` | Original markers and models |

AI chat, Compare, Then & Now and challenges remain absent from the active experience. Documents in `docs/history` describe old versions only.

Read [the presentation guide](docs/PRESENTATION-GUIDE.md) and [validation record](VALIDATION.md). Test the real HTTPS deployment on your presentation phone with printed markers, venue lighting, sound and network before the demonstration.
