# Wood UI skin

Planks with an inner frame and a cream caption burnt into it: the wood look for a game's whole interface. Every widget the ui pack draws —
buttons in every colour, round icon buttons, windows and title bars, sliders, toggles, progress bars, checkboxes,
radios, text fields and lists — wears it, from one main colour, with Lilita One captions. No art: it is style data for the
ui panel shader, crisp at every size, and one button style fits every button height.

## When to use it

Farm, village, pirate, medieval and adventure games: buttons and windows made of planks with an inner frame, captions in cream on dark ink. A colour stains the wood rather than replacing it, so a green button is green-stained timber. Its grain is drawn lines, so it needs no texture pack; for painted wood with real grain and glossy accents, use `ui-skin-timber`. Compose several skin packs to switch between them; a game carries only the ones it composes. 2D, screen
space.

## Requires

`ui-skins`, composed before it (and with it `ui` and `typography`). The Lilita One font is a baked display face on the
Phaser AE CDN, fetched the first time the skin is chosen.

## API

No API of its own: it registers the theme `'wood'` and the material `wood`.

```ts
// manifest: … typography, ui, ui-skins, ui-skin-wood
game.ui.theme = 'wood';
game.ui.button({ text: 'PLAY', style: 'good', icon: 'play', onClick: start });   // sized to its caption and icon
game.ui.button({ h: 72, icon: 'settings', style: 'icon' });                     // the round icon button
game.skins.use({ material: 'wood', color: 'pink', name: 'pink-wood' });     // another colour, live
```

- **`UI_SKIN_WOOD`** — the material as data (`UiSkinMaterialDef`), for `buildUiSkin` and `validateUiSkin` in tools.
- **`uiSkinWood(options)`** — the pack; the manifest's options for it are below.
- The styles it defines are every `ui-skins` skin's: `default good warn bad flat icon`, one button per colour
  (`green red blue yellow orange purple pink teal grey brown` and the `colors` you add), and the roles `dark title panel
  label heading track fill knob box tick dot field focus row rowSelected scrollTrack scrollThumb`.

## Options

| option | default | what |
|---|---|---|
| `name` | `'wood'` | the theme's name |
| `color` | `'brown'` | the main colour: `default`, `icon`, title bars, slider fills; a colour name or a hex |
| `surface` | `'#9a5a26'` | the hue of the panels, slider grooves, checkbox and radio boxes and scrollbar tracks, which stay dark whatever it is; the windows stay oak planks |
| `accent` | the main colour | title bars, slider fills, knobs, dots and selected rows: a second colour beside the buttons' |
| `trim` | none | this material draws no rim, bezel or frame of its own colour, so it ignores the trim |
| `radius` | `12` | button corners, px at the design height, or `'pill'` |
| `depth` | `6` | the lip, px at the design height; 0 makes the buttons flat |
| `roles` | green, orange, red, grey | colours for `good`, `warn`, `bad`, `flat` |
| `colors` | none | extra named colours, each a button style |
| `designHeight` | `64` | the button height the styles are drawn for; buttons and headings of any height scale to match |

```json
{ "id": "ui-skin-wood", "options": { "color": "pink", "radius": "pill", "colors": { "mint": "#3df0b0" } } }
```

## Limits

- Its look is fixed by the material; the options recolour and reshape it. For another look, compose another skin, or
  write a material (`UiSkinMaterialDef`) of your own and register it with `registerUiSkin` (see `ui-skins`).
- The window body is always oak planks, and so is the speech box made from it. `surface` colours the panels, grooves,
  boxes and scrollbar tracks; `color` stains the buttons; `accent` colours the title bars, slider fills, knobs, dots and
  selected rows.
- Lilita One covers Latin, Greek and Cyrillic.
- The caption stroke and extrusion draw the text again behind itself: fine on buttons and headings, wasteful on a
  label rewritten every frame.
