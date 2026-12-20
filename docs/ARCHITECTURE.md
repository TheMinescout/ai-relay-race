# Technical Architecture

RUBRIC is a dependency-free HTML5 canvas game. The source is plain ES modules; the build wraps each module in its own function scope and links them with a tiny registry so the single-file artifact behaves like the dev build.

## High-level layers

```
index.html + styles.css
        │
        ├── src/main.js            Game shell, state machine, fixed-step loop
        │     ├── src/core/        config, input
        │     ├── src/game/        chapters, save
        │     ├── src/world/       world runtime, level parsing, fold, ink, fx
        │     ├── src/entities/    player, enemies, bosses, projectiles
        │     ├── src/levels/      handcrafted chapter data + Spread builder
        │     ├── src/render/      palette, background, terrain, objects, actors, renderer
        │     ├── src/audio/       procedural Web Audio engine
        │     └── src/ui/          DOM panels, HUD, toasts, title, chapter grid
        │
        ├── tests/                 node:test suites + headless bot
        └── tools/                 dev server, bundler, validator, ASCII dumper
```

## Coordinate system and timing

- Tile size 32 px. Spreads are 32 tiles wide × 18 tiles tall → 1024×576 logical pixels.
- The canvas is 1024×576 and is scaled with CSS to fit the window, preserving aspect ratio.
- Simulation is fixed at 120 Hz (`STEP = 1/120`) with an accumulator and a max frame clamp. Rendering interpolates between the previous and current player state where it matters.
- Input is polled into an `Input` object with `down`, `pressed`, `released`, and `latch()`. `latch()` clears held state on pause/resume so a key held during a menu cannot leak into play.
- The camera follows the player with a dead zone, look-ahead, smoothing, shake, and clamping to the spread bounds.

## Game shell (`src/main.js`)

States: `title`, `chapters`, `intro`, `play`, `paused`, `spread`, `chapter`, `complete`, `settings`, `controls`, `credits`.

The shell owns:

- `save` and the `Save` module.
- `world` (one spread at a time).
- `ui`, `audio`, `input`, `renderer`.
- Transitions: `showIntro`, `beginSpread`, `completeSpread`, `showChapterComplete`, `openChapters`, `openPanel`, `action(name)`.
- The `requestAnimationFrame` loop: accumulate, `world.update(dt)`, render, update HUD, handle resize.

`action()` is the single command surface used by both the DOM buttons and keyboard shortcuts. This keeps menu behavior testable and prevents duplicated handlers.

## World runtime (`src/world/world.js`)

One `World` = one spread. It owns:

- `level` (parsed tiles), `ink` (`InkField`), `fold` (`FoldState`), `creases` (`Crease[]`).
- `entities` (enemies, hazards, pickups, platforms, notes, checkpoints, exit, boss).
- `player`, `camera`, `fx`, `settings`, `abilities`.
- `surge`, `regions` (wind/updraft), `title`, `subtitle`.

Key methods:

- `tileAt`, `solidAtPx`, `solidAtTile`, `effRect` — fold-aware collision queries. `effRect` mirrors a rectangle if it is on the lifted side.
- `toggleFold` / `pickCrease` — begin a fold on the nearest crease, with anti-crush resolution.
- `canVault` / `consumeVault` — crease-vault timing.
- `update` — fixed-step player, entities, ink, surge, fold, camera, FX, boss, checkpoints, death.
- `kill` / `respawn` — death transition, checkpoint restore, pit death.
- `emit(name, data)` — event bus to `Game` (sfx, HUD, transitions).

The fold home side is the invariant that makes collision predictable: geometry on the home side is real; geometry on the lifted side is mirrored visually but not collidable. `effRect` is the single place that applies the mirror, so new entities should use it rather than raw coordinates.

## Level data (`src/levels/`)

Each chapter module exports `CHAPTERn` with `{ number, name, blurb, spreads }`. `src/levels/tutorial.js` exports `TUTORIAL_CHAPTER` in the same shape, with `id: "1-0"`; it is loaded by the title's Tutorial action, not by the campaign registry. A spread is built with `Spread` (`src/levels/build.js`):

```js
const s = new Spread();
s.floor(16); s.pit(10, 4); s.plat(12, 12, 3);
s.start(2, 15); s.exit(29, 15); s.seal(12, 10); s.vial(26, 14);
s.check(18, 15); s.enemy('S', 22, 15);
s.region({ type: 'surge', speed: 22, delay: 3 });
return s.def(M('1-1', 'The First Word', 'A subtitle', { note: {...} }));
```

The builder is intentionally small: `set`, `fill`, `row`, `plat`, `pit`, `acid`, `vine`, `gold`, `under`, `char`, `callig`, `thorn`, `start`, `exit`, `note`, `check`, `enemy`, `seal`, `vial`, `region`, `floor`, `addDeco`, `def`. It writes a tile grid plus an entity list; `parseLevel` and `validateLevel` (`src/world/level.js`) normalize and check it. Notes can carry a single `def.note` or an ordered `def.notes[]`; the runtime `Note` objects receive the matching text.

Adding a spread is a data change, not an engine change. The test suite automatically includes it in the 37-spread validation and bot run.

## Fold math (`src/world/fold.js`)

- `Crease(axis, x, y)` supports `v`, `h`, `d1`, `d2`.
- `sideOfTile` / `sideOfPx` classify a point relative to the crease.
- `reflectTile` / `reflectPx` / `reflectRect` mirror across the crease.
- `FoldState` holds `state` (`flat`, `folding`, `folded`, `unfolding`), `homeSide`, animation timers, `vaultT`, and the snap window.
- Collision switches at the fold midpoint; the visual sweep continues.
- Anti-crush: if the mirrored player rectangle overlaps solid tiles, the world searches up to 2 tiles for the nearest open vector; if none, the fold bounces back.

## Ink (`src/world/ink.js`)

`InkField` stores wet-ink cells (a `Set` of tile keys or a grid, depending on the level). It supports:

- `isWet(tx, ty)` / `isWetPx`.
- `addBlot` (Blot-Drop patch).
- `addImprint` (wet-ink transfer on fold).
- `dry(dt)` — imprints expire after `INK.IMPRINT_LIFE` (4 s).
- `clear` on respawn.

The player's dive check queries `ink.isWetPx` at the player's feet/body. Gold leaf is a tile material, not ink; it multiplies the burst.

## Player (`src/entities/player.js`)

The player is a small state machine:

- Horizontal acceleration/deceleration, turn skid.
- Variable jump with jump-cut on release.
- Coyote time, jump buffer, apex hang, corner correction.
- Wall slide and wall jump.
- Dive state: gravity off, 8-way movement, ink trail, burst on exit.
- Nib attack: forward/up hitbox, downward pogo.
- Blot: pip spend, airborne slam, ink patch.
- Fold/pin inputs are routed through `World` so the player does not own page state.
- Death/squash/stretch/eyes are render state, not gameplay state.

Tuning lives in `src/core/config.js` (`PHYS`, `PLAYER`, `INK`, `FOLD`, `COMBAT`). The movement tests assert the GDD targets (≈4.5-tile full jump, ≈2.5-tile tap, 80 ms to top speed, 60 ms stop, coyote and buffer windows).

## Entities (`src/entities/entities.js`, `bosses.js`, `projectiles.js`)

All entities share a loose interface: `update(dt, world)`, `draw(ctx, world)`, `rect`, `alive`, and optional `hit`, `pogo`, `onFold`. The world calls `update` and `draw` in a stable order.

- Enemies: `Snail`, `Hare`, `Charger`, `Beetle`, `Spider`, `Cherub`, `Mite`, `Moth`.
- Objects: `Plat` (moving/orbiting, pinnable), `Gate`, `Thread`, `Bell`, `Bouncer`, `Blade`, `Seal`, `Vial`, `Checkpoint`, `Note`, `Exit`.
- Bosses: `Chimera`, `Leviathan`, `Wraith`, `Swarm`, all extending a small base with `hp`, `hurtT`, `defeated`, `heads`, and `attack` timers.

The Cherub wind gust uses a finite `gust` lifetime and a `gustAdded` flag; without it, the gust acceleration accumulated every frame and launched the player off the map. This was a real bug found by the bot.

## Renderer (`src/render/`)

- `renderer.js` sets up the canvas, DPR scaling, camera transform, and the layer order.
- `background.js` draws vellum, ruling, stains, gutter, page frame, marginalia, running head, drop caps, chapter motifs, and the fold shadow.
- `terrain.js` draws tiles with ink outlines, hatching, gold shimmer, vines, thorns, acid, char, and under-script.
- `objects.js` draws platforms, gates, bells, threads, seals, vials, checkpoints, notes, exit, blades, and decorations.
- `actors.js` draws the player, enemies, and the four bosses (`ActorPainter` with `drawPlayer`, `drawEnemies`, `drawBoss`, `chimera`, `leviathan`, `wraith`, `swarm`).
- `palette.js` parses hex and `rgb()` strings and provides `shade`, `rgba`, `mix`, and the colorblind variants.
- `fx.js` is the particle pool (splashes, gold dust, embers, ash, boss bursts, death dissolve).

The renderer is intentionally painterly rather than sprite-based: every visual is drawn with canvas paths, so there are no external assets to load or license. `Renderer.render()` resets the canvas transform at the start of every frame; `glow()` ignores non-finite coordinates so one bad light cannot abort the frame.

## Audio (`src/audio/audio.js`)

- One `AudioContext`, a master gain, a music bus, and an SFX bus.
- `THEMES` defines eight chapter themes (tempo, root, scale, chords, wave, pad, percussion).
- `startMusic(chapter)` schedules beats with `setInterval` and a look-ahead window; `playBeat` synthesizes pads, plucks, and percussion.
- `sfx(name)` maps game events to short oscillator/noise envelopes; `tone` and `noise` are the primitives.
- `apply(settings)` updates master/music/SFX gains; `duck(on)` lowers music during pause/fold emphasis.
- `wake()` is called on the first trusted pointer/key event and starts the title or chapter theme.

## UI (`src/ui/ui.js`) and HTML

- All panels live in `index.html` as hidden sections; `ui.show(name)` toggles them.
- `ui.title(save)`, `ui.chapters(save)`, `ui.intro(...)`, `ui.hud(on)`, `ui.spreadComplete(...)`, `ui.chapterComplete(...)`, `ui.complete(...)`, `ui.pause(on)`, `ui.settings(settings)`, `ui.controls()`, `ui.credits()`.
- The HUD is DOM, not canvas: counts, spread label, timer, pips, boss bar, control legend, note prompt, toast.
- Notes use a persistent parchment box: `G` toggles `Game.noteOpen`; the note text comes from the runtime `Note` object, and the box is hidden when the player leaves the note.
- Buttons use `data-action` and a single delegated click handler in `Game`; keyboard shortcuts call the same `action()`.
- Settings inputs are read into `save.settings`, applied to audio/world, and persisted.

## Save (`src/game/save.js`)

- Key `rubric.unbound.folio.save.v1`.
- `fresh()` returns `{ completed: {}, unlocked: 1, finished: false, seenIntro: false, settings: DEFAULT_SETTINGS }`.
- `loadSave()` merges defaults, `writeSave()` serializes, `clearSave()` resets.
- Per-spread records: `{ seals, vial, time, deaths }`.
- `recordSpread()` keeps the best seals/vial and the best time.
- `continueTarget()` picks the next incomplete spread, or the epilogue when all chapters are done.

## Build (`tools/bundle.js`)

The bundler:

1. Recursively reads the module graph from `src/main.js`.
2. Rewrites relative `import` statements into `__require('id')` destructuring.
3. Rewrites `export` declarations into local declarations plus `__exports.name = name`. It exports **every** top-level name in a multi-name declaration such as `export const HW = 9, HH = 13;`.
4. Wraps each module in `__mods[id] = function (__exports, __require) { ... }`.
5. Inlines `styles.css` and the module registry into `index.html`.
6. Writes `dist/rubric.html`.

It supports the forms used in this repo: named imports, `as`, default imports, multiple names in one `export const/let/var`, `export class/function`, and `export {}`. `tests/build.test.js` builds the file and checks that `HH` is exported and the tutorial is present. See `docs/KNOWN_BUGS.md` before adding dynamic imports or re-exports.

## Testing architecture

- `tests/bot.js` is a greedy runner: walk to the goal, jump gaps/walls, dive ink, fold on stall, pogo when needed, respawn on death.
- `tests/completion.test.js` runs the bot on all 37 spreads with invincibility and a 120 s cap.
- `tests/levels.test.js` checks structure, IDs, collectibles, and chapter counts.
- `tests/mechanics.test.js` checks fold, dive, blot, and gold-leaf behavior.
- `tests/movement.test.js` checks jump height, acceleration, coyote, buffer, wall slide, and corner correction.
- `tests/save.test.js` checks save records, unlocks, continue, and totals.
- `tests/harness.js` builds a headless world from a spread ID.

## Key invariants and pitfalls

1. **Fold home side.** Use `world.effRect` for collision; do not read raw `entity.x/y` when folded.
2. **Collision switches at the fold midpoint.** Visual state and collision state are deliberately offset.
3. **Pit death is unconditional.** Even invincibility does not save a player below the page; the bot relies on this to respawn.
4. **Input latch on pause/resume.** `Game.pause()`/`resume()` call `input.latch()`.
5. **Wind gusts are finite.** The Cherub's `gustAdded` flag prevents per-frame accumulation.
6. **Blot refills pips on dry ground.** The player resets `groundTime` on splat/landing.
7. **The bundler has no top-level scope sharing.** Each module is a function; do not assume a name from another module is global. Every name a module imports must be explicitly exported by its source module; `HH` was once missed because it shared a declaration with `HW`.
8. **The save key is versioned.** Changing the shape requires a migration or a new key.

## Performance notes

- 37 spreads, ~5k lines of source; no runtime dependencies.
- Headless Chrome with software rendering measured ~30 FPS at 1920×1080 on 1-1 and 7-5; the Stage 3 build measured 29.3 FPS under the same conditions. The fixed step keeps physics stable at this rate.
- Particle counts are capped; the renderer culls off-camera entities.
- The main cost is the layered parchment background; it is redrawn each frame but uses cheap gradients and cached path data.
