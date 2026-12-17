# Stillroom — Image Jigsaw V1

This update adds the first playable mode: Image Jigsaw.

## Upload to GitHub
Replace the existing `index.html`, `css/styles.css`, and `js/app.js` with the files in this package. Add the `assets` folder. Keep the folder structure exactly as shown.

## Add more puzzle images
Edit `assets/images/puzzles/catalog.json` and add an object inside the `images` array:

```json
{
  "id": "unique-image-id",
  "title": "Display title",
  "category": "Nature",
  "alt": "Short accessible description",
  "src": "https://your-image-url/image-full.jpg",
  "thumbnail": "https://your-image-url/image-thumb.jpg"
}
```

Use a unique `id`. The `src` and `thumbnail` can point to image files committed in this repository, for example `assets/images/puzzles/my-image.jpg` and `assets/images/puzzles/my-image-thumb.jpg`. If you use local paths, keep them relative to the site root and include the leading path exactly as shown.

## Notes
- Image Gallery starts with six sample remote image URLs from Unsplash.
- A network connection is needed to load these remote sample images.
- Progress is saved in the current browser's local storage, not synced between devices.
- This is a first implementation and still needs real-device gameplay testing.
- Hidden Objects and Arrow Escape remain placeholders for later build steps.
