# WebEdiThor CLI changelog

## 0.9.0

### Exported pages

- `export` and `publish` now use the editor's adaptive scrolling behavior. With `page.content.smoothScroll` omitted, pages with a scroll story smooth wheel input in desktop Firefox only. Set it to `true` for smooth wheel scrolling or `false` for native scrolling. Touch input and reduced motion keep native scrolling.
- A marquee configured to pause on hover now pauses only on devices with a fine pointer and hover support. Tapping on a phone no longer leaves it paused.

### Bundled editor

- `dev` includes the updated canvas, section and spacing handles, overlapping layer selection, and responsive button rows.
- Drop a page JSON, an image or an HTML file with supported entrance animations into the editor. Candela is available in the visual template gallery.

Existing commands, flags and the editable JSON format are unchanged. The `create` templates remain `minimal`, `landing` and `local`.

## 0.8.0

- Added `plan` to convert an AI plan into editable page JSON with the editor's importer.
