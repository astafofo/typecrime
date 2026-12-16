# Typecrime — poster studio

**Planned demo URL:** `https://astafofo.github.io/typecrime/` (planned; not published)

A deliberately loud, browser-only type poster maker. Build a composition, rough it up, and export a PNG or clean SVG.

## Features
- Editable, length-limited headline; four typeface choices; size, tracking, leading, angle, and controlled distortion.
- Color controls, stripe/checker/burst fields, grain and halftone treatments, three ready-to-edit starting looks, random composition, undo/redo.
- PNG export from the canvas and XML-escaped SVG export.
- Responsive controls and keyboard-visible focus states.

## Technology
Vanilla HTML, CSS, JavaScript and Canvas 2D; optional Google Fonts for display faces. No framework or package manager.

## Use and local setup
Open `index.html` in a current desktop or mobile browser. No build step or server is required. Edit the headline and controls, then choose an export format. Fonts fall back to local system faces when offline.

## Limitations
SVG export preserves the vector text but intentionally omits canvas-only grain, halftone and patterned overlays. SVG text uses the chosen font name; another computer may substitute a font if it is not installed. Distortion is a canvas effect and is randomized during redraw. This is a creative demo, not a prepress color-managed workflow.

## Assets and licensing
All artwork in `assets/` is original project artwork. Google Fonts are served under their respective open font licenses; see [Google Fonts](https://fonts.google.com/). Source is MIT licensed; see `LICENSE`.
