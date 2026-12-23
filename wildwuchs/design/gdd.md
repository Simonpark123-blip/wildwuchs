# Wildwuchs

Du pflegst einen überwucherten Inselgarten: Du räumst Felsen und Unkraut beiseite, um verborgene Pfade durch alte Ruinen freizulegen, und ziehst Heilkräuter, die deinen einzigen Schutz vor den Gefahren unterwegs bilden. Tausche mit der freundlichen Waldhexe, finde den verlorenen Talisman und bring ihn zum Steintor zurück, bevor deine Gesundheit schwindet.

## The game

- **Platform:** Desktop.
- **Screen:** Landscape widescreen. It resizes with the window.
- **Graphics:** 2D, seen top-down.
- **Audience:** Everyone. Nothing in it is unsuitable for a child. This only sets limits; nothing is added because of it.
- **Length:** Many levels. Levels unlock in order, and progress saves itself so the player comes back for more.
- **Sound:** Music and sound effects.
- **Language:** German. Every word a player reads or hears is in German: the title, menus, buttons, HUD labels, tutorials, messages, dialogue, and the names of characters, items and places.
  - Text runs left to right.
  - The font must show ä, ö, ü and ß.

## Decisions

1. **Controls by device.** The controls table has Mobile and Gamepad columns, but the platform is Desktop and the brief's design says "mouse only".
   - Kept: desktop mouse play, Escape / P to pause, and the optional number-key herb shortcuts.
   - Dropped: the Mobile and Gamepad columns.
2. **The witch's speech bubble.** The brief's entity list gives the bubble herb pictures. "Also in it" says rhyming German riddles *instead of* pictures. The Entities page has both.
   - Settled: the bubble shows a short rhyming German riddle together with the herb pictures. This keeps the brief's focus on herbs being readable by picture at a glance.
3. **Wächter-Gefahr's counter herb.** The pages say only "matching herb" and never name which one.
   - Settled: it is calmed with **Baldrian**, the last and rarest herb. This makes stocking the Beutel for the return trip matter.
   - The danger is drawn so this pairing reads by picture, like the other dangers.
4. **Levels and the single adventure.** The brief says "lots of levels" with a level select, while the design is one journey across five areas.
   - Settled: the five garden areas are the levels. They unlock in order in the Levelauswahl.
   - The return trip with the Talisman goes back through the unlocked areas to the Steintor in the Wiese.
5. **Title screen.** The Title Screen page says "No title screen yet", but the Screens list has a Titelbildschirm.
   - Settled: there is a Titelbildschirm, built as the Screens list describes.
6. **The basic Spaten.** The Gärtner owns the basic Spaten from the start; it is first needed in the Ruinenhof.
   - The Waldhexe gives the upgraded Spaten, which clears the larger boulders. This follows the brief's "bigger rocks need the spade from the witch".
7. **Numbers removed.** The screen size and the "1 to 4" shortcut range were taken out and are described in words.
8. **Non-German labels.** Screen and menu labels that the pages give in English are given in German below.
9. **Promo page.** It has no content and is not part of the game; it was left out.

## The design

### What it is
A calm, real-time, top-down puzzle-gardening adventure played with the mouse, on a grid of overgrown tiles.

- The island is made of five linked single-screen garden areas.
- Every plot you clear opens a path, and every herb you grow is both a trade good and your protection. The garden is the map.

### Core loop
1. Click a rock or weed with the matching tool to clear it. This reveals bare soil, a hidden path stone or a buried Runensymbol.
2. Click bare soil with a seed selected to plant it.
3. Click the sprout with the Gießkanne to water it so it ripens faster.
4. Click a ripe herb to harvest it into the Beutel.
5. Then either:
   - click a danger on the path and pick the herb that counters it, or
   - trade herbs with the Waldhexe.
6. Click a Wegpfeil once the route to it is open. The Gärtner walks to the next area, and the loop repeats.

### Rules
**Clearing**
- A Wiesenkachel clicked with the Hacke, or a Felskachel clicked with the Spaten, pops away in a puff of leaves or dust.
- It reveals an Erdkachel, a hidden Pfadkachel or a buried Runensymbol.
- Larger boulders need the upgraded Spaten from the Waldhexe.

**Planting**
- Clicking an Erdkachel with a Samenpäckchen selected plants a sprout and uses one seed.
- Starter seeds are infinite. Rare seeds (Baldrian) come only from the Waldhexe.

**Watering**
- Clicking a sprout with the Gießkanne waters it. It shimmers and grows to ripe faster.
- An unwatered sprout still grows, only very slowly, so the player can never get stuck.

**Harvesting**
- Clicking a ripe herb puts it in the Beutel. The tile returns to Erdkachel.

**Goldener Tau**
- Clicking it ripens every nearby herb at once.

**Dangers**
- Standing next to any active danger (Wespenschwarm, Dornenranke, Giftnebel, Wildschwein or Wächter-Gefahr) drains Gesundheit steadily.
- **Countering:** click a danger, then pick a herb.
  - The matching herb makes the danger vanish, and the path is safe.
  - A lulled Wildschwein rolls aside and uncovers a hidden shortcut.
  - A wrong herb is used up with a gentle shake and does nothing.

**The Waldhexe**
- Give her the herbs shown in her bubble, and she rewards you with a tool, rare seeds or the vault clue picture.

**Moving**
- Click a destination on cleared path, and the Gärtner walks smoothly along the cleared Pfadkachel tiles to it.
- Click a Wegpfeil once the path to it is fully open, and the Gärtner walks into the connected area.

**Vault and Talisman**
- Find all three Runensymbole and place them in the Tresortür, and it opens.
- Taking the Talisman wakes the Wächter-Gefahr along the return route.

**Gartenbank**
- Clicking it makes the Gärtner rest and eat a fresh Kamille from the Beutel, restoring a little Gesundheit.

### Win, lose, score
- **Win:** carry the Talisman back to the Steintor. The Siegbildschirm appears.
- **Lose:** Gesundheit reaches zero. The Gärtner faints gently.
  - The Niederlage-Bildschirm lets the player restart quickly from the current screen.
  - Unlocked areas and saved progress are kept. Losing is never punishing.
- **Score:** the Siegbildschirm shows the Gesundheit left and the number of herbs used. A good run reaches the Talisman with a nearly full Gesundheitsleiste and few wasted herbs.

### Entities
All are drawn top-down in bright storybook style, with round, friendly shapes and thick outlines. Every name is shown to the player in German.

**Characters**
- **Gärtner (player):** a small, round gardener with a wide straw hat. Walks smoothly along cleared paths, and the hat bobs with each step. Leaves play only when fainting.
- **Waldhexe:** a kindly forest witch beside her Hexenhütte. Her speech bubble holds a rhyming German riddle with herb pictures. She trades tools, rare seeds and the vault clue for herbs.

**Tiles**
- **Wiesenkachel:** lush green tile thick with wild grass and Unkraut. Cleared with the Hacke.
- **Felskachel:** tile blocked by a Fels. Cleared with the Spaten.
- **Erdkachel:** warm dark-brown tilled soil, ready for planting.
- **Beetkachel:** soil holding a green sprout or a blooming ripe herb. When watered, the sprout bounces and shimmers with tiny blue droplets.
- **Pfadkachel:** warm grey mossy ruin flagstone. The only walkable tile.
- **Wasserkachel:** bright blue sea with white foam at the island's edges. Impassable.

**Heilkräuter (four herbs)**
- **Kamille:** white-and-yellow flower cluster. Calms the Wespenschwarm, and is eaten at the Gartenbank to restore Gesundheit.
- **Minze:** vivid cool-green leaves. Clears the Giftnebel.
- **Salbei:** soft lavender-green leaves with gentle blossoms. Softens and clears the Dornenranke.
- **Baldrian:** pale-pink flower clusters, and a rare seed. Lulls the Wildschwein and the Wächter-Gefahr.

Ripe herbs sway gently and glow softly under the mouse.

**Pickups and helpers**
- **Samenpäckchen:** small paper seed packets in the Beutel.
- **Runensymbol:** one of three carved, softly glowing ruin stones hidden under mossy rocks. Each is taken once.
- **Goldener Tau:** a shimmering golden morning dewdrop. It appears now and then on a random tile.
- **Schmetterling:** a pastel butterfly that hovers over ripe herbs so they are easy to spot.

**Tools (kept for good)**
- **Gießkanne:** rounded painted watering can. Waters sprouts.
- **Hacke:** sturdy wooden-handled hoe. Clears Unkraut.
- **Spaten:** stout spade. Shifts Fels; the upgraded Spaten clears larger boulders.

**Gefahren (cartoonish, never scary)**
Each one sits on a path tile or wanders slowly along the path. A cleared danger lets out a cartoon sigh or a puff of petals before vanishing.
- **Wespenschwarm:** round buzzing cloud of plump yellow wasps hovering over a path tile. Countered by Kamille.
- **Dornenranke:** tangled coil of thick leafy briar blocking a path. Countered by Salbei.
- **Giftnebel:** puffy, swirling pale-purple mist drifting slowly along a path. Countered by Minze.
- **Wildschwein:** chubby boar that blocks or patrols a path. Countered by Baldrian; it rolls aside to uncover a shortcut.
- **Wächter-Gefahr:** a stronger, alert ruin danger. It wakes along the return route once the Talisman is taken. Countered by Baldrian.

**Obstacles, goals, props**
- **Fels:** round mossy boulder. Some hide path stones or Runensymbole.
- **Unkraut:** thick leafy weeds.
- **Tresortür:** ancient mossy stone door with three empty symbol sockets.
- **Talisman:** warm, glowing golden talisman inside the vault. Taken once.
- **Steintor:** ancient mossy stone arch in the Wiese. It is both the start and the end of the trip.
- **Gartenbank:** cosy wood-and-mossy-stone bench.
- **Hexenhütte:** crooked storybook cottage with a mossy roof.
- **Ruinenbogen & Säulenstumpf:** mossy arches and cracked columns, seen from above, framing the paths.
- **Wegpfeil:** wooden or stone arrow at a screen edge. It leads to the next area.

**HUD**
- **Gesundheitsleiste:** wooden-framed bar along the top, marked with the Herzenssymbol (a rounded heart). It pulses softly in warm red when a danger is near.
- **Beutel:** vertical wooden panel on the left. It shows the Werkzeug-Symbole, the Samenpäckchen and the herb counts with their Kräuter-Symbole.
- **Inselkarte:** small illustrated island map on the right. It shows which areas are open, where the Gärtner is, and which routes are still locked by a Schloss-Symbol.
- **Schloss-Symbol:** small wooden padlock. Marks locked areas on the Inselkarte and in the Levelauswahl.
- **Tooltips:** hovering over any tool, seed, herb, tile or danger shows a short, friendly German tooltip.

### Places (five levels, unlocked in order)
The areas share three painted background looks: meadow and ruins, coastal cliff, and forest and vault.

1. **Wiese** (meadow and ruins look)
   - A sunny, overgrown meadow with the Steintor and a Gartenbank.
   - Teaches the Hacke, planting and watering Kamille, and calming a Wespenschwarm that blocks the route.
   - Goal: link the path stones to the meadow edge and take the Wegpfeil.
2. **Ruinenhof** (meadow and ruins look)
   - A mossy courtyard with Säulenstumpf columns and Ruinenbogen arches.
   - Introduces the Spaten on Fels, and Salbei against the Dornenranke.
   - The first Runensymbol lies under a rock. There are soil plots for extra herbs.
   - Goal: open the path across the courtyard.
3. **Klippenpfad** (coastal cliff look)
   - A windswept ridge with narrow stone causeways along the Wasserkachel sea.
   - Introduces Minze against drifting Giftnebel.
   - Linked Wiesenkachel and Felskachel tiles must be cleared in sequence to bridge gaps in the path.
   - The second Runensymbol is here. Soil plots are limited.
4. **Hexenwald** (forest and vault look)
   - A dappled forest clearing with the Hexenhütte.
   - The Waldhexe's riddles trade for the upgraded Spaten, rare Baldrian seeds and the vault clue picture showing how the symbols fit.
   - Baldrian lulls a Wildschwein, which rolls aside to uncover a hidden shortcut. Behind it, under heavy boulders, lies the third Runensymbol.
5. **Torkammer** (forest and vault look)
   - An overgrown stone chamber sealed by the Tresortür.
   - Place all three Runensymbole to open the door and take the Talisman.
   - The Wächter-Gefahr wakes on the return route. The player uses the stocked Beutel, or grows fresh herbs on cleared plots, and carries the Talisman back to the Steintor in the Wiese.

### Screens and flow
- **Titelbildschirm**
  - Shows "Wildwuchs" with the buttons "Spielen" and "Fortsetzen".
  - Leads to the Levelauswahl.
- **Levelauswahl**
  - The five areas in order. Locked ones show the Schloss-Symbol until the area before has its exit path open.
  - Any unlocked area can be chosen, to continue or to revisit.
- **Spielbildschirm**
  - The grid sits in the centre, with the Gesundheitsleiste at the top, the Beutel on the left and the Inselkarte on the right.
  - On-screen pause and mute buttons. Mute is remembered next time.
- **Pause**
  - A small overlay that stops growth and dangers.
  - Buttons: "Weiter", "Neu starten", "Ton an/aus" and "Zur Levelauswahl".
- **Siegbildschirm**
  - Shown when the Talisman reaches the Steintor.
  - Shows the Gesundheit left and the herbs used, and invites another go with "Nochmal spielen".
- **Niederlage-Bildschirm**
  - A gentle screen after fainting, with a quick restart from the current screen.

**Saving:** progress saves automatically whenever an area unlocks, a path connection opens, a Runensymbol is found or a trade is completed. The player can close the game and resume where they left off.

### Controls (desktop)
- **Left click:**
  - selects tools, seeds and herbs in the Beutel;
  - clicks tiles, dangers, the Waldhexe, the Gartenbank, the Goldener Tau and the Wegpfeile;
  - sets the Gärtner's walk destination.
- **Hover:** shows the German tooltip.
- **Number keys (optional):** pick the four herbs.
- **Escape or P:** pause.

### How a new player learns
The Wiese is the first go, and it teaches by doing, not by reading. Its calm layout leads the player through every basic verb in order:

1. Clear Unkraut with the Hacke.
2. Plant a Kamille seed.
3. Water it.
4. Harvest it.
5. Calm the Wespenschwarm.
6. Rest on the Gartenbank.
7. Take the Wegpfeil.

Each later area introduces one new herb and its danger. Hover tooltips explain everything in German.

## Difficulty & Feel

### Targets
- **Wiese:** a new player learns the loop smoothly and leaves with nearly full Gesundheit.
- **Growing:** watered sprouts ripen briskly, so active tending feels rewarding. Unwatered ones still ripen slowly, so no one is ever stuck.
- **Dangers:** standing beside a danger drains Gesundheit enough to matter, but never feels frantic. A rest at the Gartenbank noticeably eases early slips.
- **Careless play:** a careless player who lingers next to dangers eventually faints and recovers quickly from the current screen.
- **Good play:** a thoughtful player who reads the herb-to-danger pictures reaches the Talisman with healthy reserves and very few wasted herbs.
- **Finale:** the return trip with the Wächter-Gefahr feels tense and exciting, while staying fair and readable for everyone.

### What gets harder
- **Terrain and dangers:** the Wiese and the Ruinenhof keep dangers spaced apart, with plenty of open soil. The Klippenpfad, Hexenwald and Torkammer bring thicker clusters of Fels, patrolling dangers, narrower routes and less soil.
- **New pairings:** a new herb-and-danger pairing arrives one area at a time. Larger boulders wait until the upgraded Spaten is earned.
- **Return trip:** the walk back tests how well the player stocked the Beutel.
- **Witch trades:** the Waldhexe's requests set small goals that push the player to grow the right herbs first.

### Feel
- Calm, unhurried real time: growth and wandering dangers move at a gentle storybook pace.
- Crisp, cosy feedback on every action:
  - cleared tiles pop and visibly reveal the path;
  - watered sprouts bounce;
  - the Schmetterling marks ripe herbs;
  - dangers puff away with a sigh.

## The look

- **Style:** bright storybook illustration seen fully top-down on a tile grid. Round, friendly shapes with thick outlines. Mossy arches and cracked columns are seen from above. Dangers are cartoonish, never scary.
- **Palette:** lush greens, warm stone grey, soft yellow and lavender flowers, and a blue sea framing the island. Warm wood is used for the panels and frames.
- **Key words:** "Wildwuchs", cosy, pastoral, fairy tale, overgrown, sunny, readable at a glance.

---

## A prototype

This build is a prototype: the design's whole game, playable from the title to the win and lose screens, made quickly to find out whether it is fun. No art, sounds or music were made for it. `assets.json` loads nothing and the contact sheet is blank: everything the game shows and plays is made in code, with the engine, by this build. Wherever the briefs speak of the art, the art is what you draw.

![Concept art](https://cdn.phaser.games/projects/JtrFZwQjLL7/concept/25dd6a9097e2a4d5.jpg) (reference picture: look at it, it is not a game asset)

The concept art: one picture of how the game could look in play. Open it before you plan. Use it for the look, the layout and how much is on screen; the design decides what is in the game.

- **The look.** Draw the game the way The look describes and the concept art shows: its palette, its shapes, its mood. Keep one style throughout. Give every entity a clear silhouette and a color of its own, so a player tells everything apart at a glance, at phone size.
- **Pictures.** Paint each entity, tile, background, button and panel once, as the game starts, with `game.paint(name, width, height, ctx => …)` and the Canvas 2D API (an animation is `{ frames }`, drawn with `(ctx, i)`); a sprite shows it with `texture: name`, at its size. Name each picture for what it is (`player`, `enemy-bat`, `tile-grass`, `button-play`), as a full build's Assets section names its files: when real art is made later, it replaces your pictures by those names. `game.background` gives a scene its color, gradient or stars; `game.graphics()` draws what changes while the game runs (trails, glows, meters).
- **Words.** The title and every word on screen are `game.text`, with a stroke or shadow where they sit over the scene. The title screen is the game's name over a scene drawn like the rest of the game.
- **Effects.** `game.particles` (its shapes are `particle:spark`, `particle:soft` and more, or your own pictures), `game.tween` and `game.feel` add the juice the guides ask for.
- **Sound.** Define every sound effect by name as a synthesized sound with `game.sound.defineAll`, and play it by name. Where the design has music, it is a short chiptune in the audio pack's notation, played with `game.sound.loop`.
- **What stays whole.** Everything in the design above: every rule, entity, level, screen and control. A prototype is plain in its art, never in its game.

---

## Debug controls

Mit diesen Steuerungen erreichen Bauende und Prüfende jeden Teil von Wildwuchs sofort, und die Designerin kann jeden Teil des ersten Builds ausprobieren.

| Control | Takes | Does |
|---|---|---|
| level | n: 1 to 5 (1 Wiese, 2 Ruinenhof, 3 Klippenpfad, 4 Hexenwald, 5 Torkammer) | Jumps to that area as a player would find it: the earlier areas are cleared and unlocked, the tools, herbs, seeds and Runensymbole a player would have gathered by then are in the Beutel, Gesundheit is as a player would have it, and the Inselkarte and Levelauswahl show the progress. |
| return-trip | nothing | Jumps to the Torkammer with all three Runensymbole placed, the Tresortür open and the Talisman taken, so the Wächter-Gefahr is awake and the walk back to the Steintor can be tried at once. The earlier areas stay unlocked and the Beutel is stocked as a player's would be. |
| screen | name: win or lose | Shows the Siegbildschirm or the Niederlage-Bildschirm directly, with Gesundheit left and herbs used filled in from the current run. |
| give | item: Hacke, Spaten, upgraded-spaten, Gießkanne, Kamille, Minze, Salbei, Baldrian, Samenpäckchen or Runensymbol | Puts the item in the Beutel (a herb or seed packet adds one; a tool stays for good; a Runensymbol counts as found and saved). |
| heal | nothing | Refills the Gesundheitsleiste to full. |
| infinite-health | on or off | Switch: Gesundheit never drops, even next to dangers. The bar still pulses near a danger. |
| invincible | on or off | Switch: dangers next to the Gärtner have no effect and cannot block the path. |
| fast-growth | on or off | Switch: sprouts ripen at once, watered or not. |
| unlock-all | nothing | Unlocks all five areas in the Levelauswahl and on the Inselkarte, with no Schloss-Symbol left, and saves it. |
| spawn-tau | nothing | Makes a Goldener Tau appear on a random tile, so its effect on nearby herbs can be tried. |
| win-level | nothing | Wins the current area through the game's own path: the exit path opens, the next area unlocks, progress saves, and the sounds play. In the Torkammer on the return trip, it brings the Talisman to the Steintor and shows the Siegbildschirm with its score. |
| lose-health | nothing | Drops Gesundheit to zero through the game's own path: the Gärtner faints gently and the Niederlage-Bildschirm appears with its quick restart. |

In the engine each is added once at boot with `game.cheats.add({ name, does, args, run })` (the kernel manual says how); `bake play` lists them with `cheat` and runs one with `cheat <name> [args]`; a person opens them in a panel with the backquote key (`), or with `?cheats` in the address.

---

## Recommended packs

| Pack | For | Notes |
|---|---|---|
| `nav` | The Gärtner's click-to-walk route along cleared Pfadkachel tiles. It also decides whether the path to a Wegpfeil is fully open. | Mark only Pfadkachel as walkable. Wasserkachel, uncleared Wiesenkachel and Felskachel block. Re-plan after each clear. Treat tiles with active dangers as blocked or costly. Clearing, planting, herbs, dangers, trades and the vault are the game's own code. |

No pack plays this kind of game. I found no pack for clearing tiles, growing herbs or countering dangers, so the builder writes those rules. `grid-move` and `grid-walker` are lane walkers for arcade play and fit click-to-walk paths less well than `nav`. I left them out.

From a search of the pack library for this design, made before the build: recommendations for the lead, who checks each (`packs.mjs get <id>`), chooses, and adds what fits. A pack that doesn't fit the game is left out. `core-2d` and the packs it brings (maths, color, typography, audio, ui, tween, save, backdrops, backdrop-sky, backdrop-stars, feel, render-auto, world-screen, world-side, rig-follow, render-texture, particle-textures, particles-2d, collision, pointer) are in the game already.