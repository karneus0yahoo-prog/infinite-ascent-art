# Infinite Ascent - Character Art

Hand-off note for the game chat. Everything lives under `art/`. Nothing here touches story text, balance numbers or mechanics.

## Pull into the game repo

The paths match the game repo layout, so copy the whole `art/` folder into the game repo root:

```sh
git clone --depth 1 https://github.com/karneus0yahoo-prog/infinite-ascent-art.git /tmp/ia-art
cp -r /tmp/ia-art/art <game-repo>/art
```

## What is here

| Path | What it is |
|---|---|
| `art/portraits/*.webp` | 11 portraits, 512x688 (3:4 portrait card). Each file is 18-27 KB. |
| `art/portraits/manifest.json` | Ids, names, roles, where each portrait fits, alt text, boss cheat marks. |
| `art/portraits.js` | Dependency-free helper. Sets `window.IA_ART`. |

## Portrait ids

- Main: `hero`, `sister`
- Allies: `medic`, `gunhand`, `scout`, `bard`
- Bosses: `boss-superspeed`, `boss-defense-break`, `boss-regeneration`
- Beasts: `beast-rust-hound`, `beast-vulture`
- Aliases work too: `regressor`, `superspeed`, `defense-break`, `regeneration`, `hound`, `vulture`.

## Use in the game

1. Keep `art/` in the web build. `art/portraits.js` looks for portraits at `art/portraits/<id>.webp` by default. Set `window.IA_ART_BASE` before loading the script if the folder sits elsewhere.
2. Load `<script src="art/portraits.js"></script>`.
3. Three ways to place a portrait:

```html
<!-- Auto-fill: any element with data-portrait gets the <img> -->
<div class="portrait-frame" data-portrait="medic"></div>
<div class="portrait-frame" data-portrait="boss-regeneration"></div>
```

```js
// Raw image URL
img.src = IA_ART.portraitUrl('hero');

// Poster card (portrait + name + optional subtitle)
panel.innerHTML = IA_ART.card('gunhand', { subtitle: 'Ally' });
```

Suggested places, matching the manifest `where` field:

- **Camp**: `hero` and `sister` cards beside the camp roster; hired allies listed with `medic`, `gunhand`, `scout`, `bard`.
- **Ally hire**: one `IA_ART.card(id, { subtitle: 'Ally' })` per survivor with a Hire button.
- **Boss intro**: `boss-*` portrait in an overlay that pauses the field; show the cheat mark and cheat skill under it.
- **Journal / cards**: all 11 ids, plus the two beasts for normal-enemy entries.

Keep these in camp, hire, boss intro overlay and journal views. Do not place them over the play field.

## Style

Own flat poster art: stacked opaque rough-edged color patches, 2-4 values per form, no gradients. Palette is the Infinite Ascent poster palette only (cobalt `#3659b3`, deep blue `#1d33a8`, olive `#4e442a`, pale `#d7cfa9`, darks `#1a1913`/`#292922`, red `#7d1412`, lavender `#6d6d80`/`#3d456a`, skin `#c79e82`/`#9b7763`/`#876353`). Neon cyan and magenta appear only on machine parts (cyber hat lens, gunhand's arm joint, hound and vulture eyes).
