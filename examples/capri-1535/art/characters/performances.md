# Stationary performances

The three Characters share the timing and single-view layout declared in
`src/characters/stationary-performance.ts`. Each directory keeps its resting
PNG as a reference. ImageGen edits of each pose were composited over that
reference, preserving the original lower body and the Visual Anchor.

| Character | Resting PNG | Cell | Anchor | Acting regions |
| --- | --- | --- | --- | --- |
| Raffaele | idle.png | 96 × 288 | 48, 288 | Eyes, mouth, shoulders and explaining hand |
| Brother Elia | idle.png | 256 × 256 | 128, 252 | Nod, mouth and open palm |
| Wounded sailor | static.png | 166 × 166 | 83, 164 | Breath, hand on bandages and raised head |

Each horizontal strip plays at 8 FPS. The 32 frames of `idle-loop.png` cover
four seconds. The 24 frames of `speaking.png` cover three seconds. The Engine
selects Speaking for the duration of a line. The gestures loop independently
of phonemes. The unconscious sailor keeps `static.png` and the dead sailor
keeps `dead.png`. Both have a single idle frame.
