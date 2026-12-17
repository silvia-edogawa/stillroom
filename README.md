# Stillroom — Combined V1 build

This replacement bundle combines the existing Image Jigsaw with first playable builds of Arrow Escape and Hidden Objects. It also adds the completed puzzle image to the Jigsaw victory popup.

## Upload to GitHub Pages
1. Extract this ZIP.
2. Open the `stillroom` GitHub repository.
3. Choose **Add file → Upload files**.
4. Upload the contents of this folder, preserving the folder structure.
5. Replace matching files and commit to `main`.

## Included
- `index.html` — home screen and all three game views.
- `css/styles.css` — shared visual styling and responsive layouts.
- `js/app.js` — Image Jigsaw and app navigation.
- `js/arrow.js` — Arrow Escape gameplay.
- `js/hidden.js` — Hidden Objects scenes and interactions.
- `assets/images/puzzles/catalog.json` — Jigsaw image catalog.

## Jigsaw victory popup
The popup now displays the exact image used in the completed puzzle above the existing copy: “A MOMENT WELL SPENT”, “Beautifully done.”, and “You put the picture back together.”

## Visual system
- Inter with Arial/Helvetica fallback.
- Primary text: deep navy `#101C2C`.
- Secondary text: dark slate `#344255`.
- Sage is used for accents and selected UI surfaces.

## Notes and limitations
- Six starter Jigsaw images use remote Unsplash URLs; internet access is required to load them.
- Jigsaw progress is saved in this browser's local storage and does not sync between devices.
- Arrow Escape currently contains three authored board layouts that repeat as levels advance; this is an initial playable implementation, not an endless generated level system.
- Hidden Objects currently contains three illustrated scenes. Object targets and scene interactions need visual playtesting for discoverability and hit-area accuracy.
- The sound toggle stores a mute preference. Arrow Escape voice feedback uses browser speech synthesis where supported; background music and dedicated sound effects are not included.
- This package has had static and syntax checks, but it has not been tested end-to-end on the live GitHub Pages site or across mobile browsers.

## Testing status
**READY FOR TESTING — NOT VERIFIED.** Please test all three modes on desktop and mobile after uploading.
