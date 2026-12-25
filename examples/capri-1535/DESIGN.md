# Capri 1535 · Interface design draft

## Existing references

The HUD in `src/hud/index.ts` defines Alegreya Sans Medium and the following
palette. Keep the 1280 × 720 game coordinate space and painted scenery.
Use Italian for visible controls. Preserve original sprite alpha, proportions
and ground contact. See `art/characters/performances.md` for stationary views.

| Token | Color | Use |
| --- | --- | --- |
| backing | #0c1626 | Surround and header |
| inventoryWell | #152536 | Inspector surfaces |
| border | #5c7182 | Dividers |
| text | #f4dfb4 | Titles and primary text |
| preferred | #f2ad62 | Playback action and playhead |
| selected | #58d6d2 | Selected item and keyboard focus |

## Proposed review interface

Reserve the largest area for a single scene. Keep controls outside the artwork.
Use an 8 px spacing rhythm, small radii, thin rules, tabular figures and a serif
display name above the local HUD font. Use pale blue-grey for secondary labels.
Mark selections with a shape as well as color. Stack controls on phones and
keep the filmstrip scrollable without horizontal page overflow. Support touch,
keyboard stepping and paused initial playback for reduced motion.

## Build the standalone example

From `examples/capri-1535`, run
`node tools/sprite-viewer/build.mjs /path/to/preview.html` with Node and
ImageMagick 7. The builder reads the six color rows above on each run. Other
guidance is interpreted by the designer. Changes here leave the game untouched.
The preview uses fixed scene crops and plays walking in place.
