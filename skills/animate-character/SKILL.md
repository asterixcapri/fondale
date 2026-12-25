---
name: animate-character
description: Create or revise Fondale Character artwork, key poses, animation frames and sprite sheets. Use directly for an existing Character or with a brief from define-character. Preserve approved scale, alignment, identity and behaviour.
---

# Animate Character

## Documents

| | |
| --- | --- |
| Reads | CharacterDefinition or draft brief, current artwork, Scene, available game documents under `docs/game/`, installed Engine contract |
| Writes | Art Masters, Runtime Assets and presentation fields for the requested Appearances, plus the asset register for new artwork |
| Missing input | Ask for the missing pose or decision. Use `/define-character` when the Character itself has yet to be defined. |
| Next command | Return to the caller or ticket after verification. |

Paths are relative to the game's repository. Install `fabrication-cycle`
alongside this skill and use ImageMagick 7 for assembly and measurement.

## Workflow

### 1. Select the scope

Read the installed Engine's `docs/public/authoring/character.md` and
`docs/public/recipes/characters.ts`. Inspect the current CharacterDefinition,
the actual files it loads and the Scene where the performance plays.
Read the relevant story, screenplay, world and asset register when available.

- **Existing performance.** Start directly from the requested action and
  Appearance. Record the approved reference frame, cell, Visual Anchor, timing,
  Roles and Facing mapping. Keep other actions, states, dialogue, interactions
  and placement intact. Ask only about missing decisions that affect this edit.
- **New artwork.** Use the confirmed brief from `/define-character`. Obtain
  the declared size and world scale from `docs/game/assets.md` and
  `docs/game/world.md`. When either is missing, refer the author to
  `/setup-game`. Carry the world's Visual direction verbatim into generation.

### 2. Plan and produce the performance

Plan contact poses, transitions, holds, frame count, playback rate, loop
behaviour and cues for each action. Preserve gameplay timing on replacements.
Invoke `fabrication-cycle` with the scope, references, plan and the definitions
below. Obtain approval in context before replacing any shipped artwork.

### 3. Connect and verify

Complete the requested presentation fields of the CharacterDefinition beside
the Runtime Assets. Supply the four Facing entries, one timing per Animation
and the Appearance's common Visual Anchor. Use the default Role for the usual
occupation, speaking for dialogue and walking for movement. Preserve other
Roles and named actions. Keep silent states silent.

Build the game and run the relevant tests. In the Engine, verify playback
and transitions in the actual Scene. Check moving Characters at near and far
depths, including foot contact during a stride and changes of direction.
For stationary Characters, trigger a line and return to rest. Check that the
expected sheet plays in each state and that every frame fits its source image.

## Handoff

Report changed files, dimensions, anchor, frame counts, playback rates,
verification results and any views or actions still missing. Distinguish shared
views from separately drawn ones and preview-only work from Engine integration.

## Fabrication definitions

What the `fabrication-cycle` skill reads when this skill invokes it. Each
heading is the name a step of that cycle asks for.

### Target

For an existing performance, reuse the approved cell and Visual Anchor.
Use the approved resting figure as the scale reference. Keep its original
padding, including space below the feet. If the gesture cannot fit, report
the clipping and agree a common replacement cell before changing the layout.

For new artwork, the target height in pixels is the Character's declared size in
`docs/game/assets.md` times the pixels per world unit in `docs/game/world.md`,
rounded to the nearest integer. It is arithmetic, never a judgement, and it is
the height of every Facing and every Animation frame of this Character.

### Extra references

Use the Scene Background and the approved still or resting frame for each
requested view. For an existing performance these files and the current
definition supply the reference even in games without a separate register.

### Reference canvas

The game’s Logical Resolution from its project definition or world document.

### Art directory

`art/characters/<character>`

### Generation order

For full-body generation, specify the Facing and transparent background.
Show the complete figure and its floor contact. Preserve the existing framing
for seated poses and local edits.

For new artwork, generate the four still Facings of an Appearance first. Generate an Animation's
frames afterwards, one image per frame, each from the approved still of the same
Facing as its reference, and each holding the figure's standing extent from head
to floor: a pose that shortens the figure is a pose normalisation would stretch
back to full height.

For an existing performance, start from the approved views. Generate only the
requested key poses and transitions. For walking, check alternating contacts,
weight transfer and foot travel against the authored speed.

#### Adding motion to an existing stationary Character

Inspect the sheet the current definition loads. Historical drawings can show a
different costume or view. Keep the approved cell, Visual Anchor and resting
image as the basis for the new performance. Where all four Facings already share
one view, preserve that mapping unless the author asks for new views.

Use the resting image as the reference for each distinct key pose. For a blink,
a spoken vowel or a hand gesture, edit only the acting region. Include what an
arm uncovers and check the sleeve, fingers and silhouette at every transition.
Composite each edit onto the same resting image. Reuse held poses in the timing.
Keep stationary feet and the background outside the silhouette unchanged.

Make the first and last poses meet the resting pose. Check the transition to
Speaking and back even when a line ends midway through a gesture. A stationary
Appearance can use looping default and speaking Roles without a walking Role.
Check which story states should stay still or silent before assigning Roles.
Preview a real line in the Scene alongside the resting performance.

### Normalise notes

Every newly fabricated still takes the same target, so that turning and walking
cannot change its height.

When adding motion inside an approved cell, measure the complete figure on a
copy. Keep the existing registration for compositing. A raised hand or lowered
head can change the opaque bounds without changing the Character's scale.
Verify the fixed region against the resting pixels and reject unintended drift.

### Recompose assembly

For an existing cell, place edited regions back at their original offsets.
Reuse its dimensions and Visual Anchor, then assemble the frames in order.
Skip the new-cell calculations below. Compare fixed regions pixel for pixel.

For new artwork, one cell holds every Facing, Animation and frame of one
Appearance, and every
figure meets the ground at the same column of it. Take the anchor column as the
largest Visual Anchor x reported in Normalise; each image is padded on its left
by that column minus its own Visual Anchor x; the cell is as wide as the widest
padded image and as tall as the target.

```sh
magick art/characters/<character>/normalised/<name>.png -background none \
  -gravity west -splice <left padding>x0 \
  -gravity southwest -extent <cell width>x<cell height> \
  art/characters/<character>/cells/<appearance>-<animation>-<facing>-<frame>.png
```

The frames of one Animation and one Facing then become that Facing's sheet, in
order, which is the Runtime Asset and belongs beside the `CharacterDefinition`
that imports it:

```sh
magick art/characters/<character>/cells/<appearance>-<animation>-<facing>-*.png +append \
  src/characters/<character>/<appearance>-<animation>-<facing>.png
```

Number the frames so that they sort into playing order. A single-frame
Animation is that one cell. The definition reads the sheet with `uniformGrid` at
the cell width, the cell height and one column per frame.

For newly built cells the figure stands on the bottom row, so the Appearance's
Visual Anchor is `{ x: <anchor column>, y: <cell height minus one> }`.

### Approve extras

Show the requested views and a full cycle at the authored speed beside
`preview.png`. Include the previous performance for an existing Character.

### Register subject

For new artwork, use the initial Appearance's approved `front` still.
For motion inside an approved cell, keep the existing registration unchanged.

### Register notes

For a new registration, its `--input` is that still under `art/characters/<character>/`, its `--output`
is the Facing's Runtime Asset under `src/characters/<character>/`, and its
`--asset` is the key the Character's row already carries.

The re-run writes that image cropped to the figure again, so redo Recompose for
that Facing and restore its sheet.

The register describes the figure the script measured, not the cell it is padded
into: its `Visual Anchor x` is the figure's own, and the Appearance's Visual
Anchor is the anchor column Recompose took as the largest of them.
