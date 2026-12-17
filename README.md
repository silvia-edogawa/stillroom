# Stillroom — Complete V1 replacement bundle

This package replaces the current website files and includes the Image Jigsaw implementation.

## Upload
1. Extract this ZIP on your computer.
2. In the `stillroom` GitHub repository, open **Add file → Upload files**.
3. Upload the contents of this folder, preserving the folder structure.
4. Replace existing files when GitHub reports matching names.
5. Commit directly to `main`.

Expected structure:
- `index.html`
- `css/styles.css`
- `js/app.js`
- `assets/images/puzzles/catalog.json`
- `README.md`

## Typography and colors
- Font: Inter, with Arial/Helvetica fallback.
- No DM Sans or Playfair Display references remain.
- Primary text: deep navy `#101C2C`.
- Secondary text: dark slate `#344255`.
- Sage is reserved for decorative accents and selected UI surfaces, not body text.

## Add images
Edit `assets/images/puzzles/catalog.json` and add an object inside `images`:
```json
{
  "id": "unique-image-id",
  "title": "Display title",
  "category": "Nature",
  "alt": "Short accessible description",
  "src": "assets/images/puzzles/my-image.jpg",
  "thumbnail": "assets/images/puzzles/my-image-thumb.jpg"
}
```
Upload the image files into the same folder. Use unique IDs and valid paths.

## Current scope/status
- Image Jigsaw gallery and gameplay are included.
- Six starter images use remote Unsplash URLs, so an internet connection is needed for those images.
- Progress is saved in this browser's local storage and does not sync between devices.
- Hidden Objects and Arrow Escape remain placeholders for later build steps.
- Sound toggle is a preference UI only; background music and sound effects are not implemented yet.
- This bundle is generated, not yet verified on the live GitHub Pages deployment. Test on desktop and mobile after upload.
