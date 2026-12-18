# UI hand art

Flat poster-style hand art for Infinite Ascent. All files have a transparent
background. Drawn as vector (SVG) from the owner's glove photos and poster,
then rendered to PNG.

| File | Size | Use |
|---|---|---|
| `hand-point.png` | 512x512 | Gloved hand pointing right (index finger out, four studs, bare fingertip). Menu cursor for a selected row. Show at 64-96 px tall; still clean at 512 px. Points right, so put it left of the row. |
| `hand-point-left.png` | 512x512 | Same hand mirrored. Points left, for a row on the right side of the screen. |
| `hand-grip.png` | 512x800 | Gloved hand gripping the three-skull stack (from the game-over poster). Show about 200-320 px wide on the game-over / boss screen. |

Suggested sizes: point 64 px tall on desktop, 48-56 px on small screens;
grip 160 px wide in a panel, 320 px wide or more on the game-over screen.

## Source

- `src/hand-point.svg`, `src/hand-point-left.svg`, `src/hand-grip.svg`: vector sources.
- `src/build-hands.js`: draws the SVGs and renders the PNGs. Needs `sharp`:
  `npm i sharp && node art/ui/src/build-hands.js`.

## Style notes

- Flat rough-edged patches, no gradients, no outlines.
- Palette from the poster: darks `#1a1913`, `#292922`; leather `#37271e`,
  `#5f4232`, `#8f654d`; skin `#c79e82`, `#9b7763`, `#876353`; pale metal and
  bone `#d7cfa9`; skull shade `#857b5e`; olive `#4e442a`.
- Glove details from the reference photos: dark fingerless leather glove,
  four round studs across the back of the hand, bare fingertips, seams and
  straps, wrist strap (point) and ribbed cuff (grip).
