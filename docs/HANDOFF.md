# Handoff — Stage 3.1 Complete Game

**Game:** RUBRIC: The Unbound Folio
**Branch:** `stage3-full-game` (preserve `main`)
**Stage:** AI Relay Race, Stage 3.1 — full game + playtest fixes
**Developer:** DeepSeek V4.1 Flash Extra High via OpenHands
**GDD:** `rubric_the_unbound_folio_game_design_document.md` — unmodified

---

## 1. Snapshot

The repository contains a complete, playable campaign:

- 8 chapters, 37 spreads: 5 per chapter plus 2 epilogue spreads.
- 1 standalone Tutorial spread: “The First Lesson”, reachable from the title, with six notes and a lesson-complete card.
- 4 bosses: Chimera of Misprints, Leviathan of the Uncharted Edge, Pumice Wraith, Cinder-Moth Swarm.
- 3 escape/set-piece spreads: 1-5 rising ink, 3-5 pigment surge, 5-5 astrolabe gauntlet.
- 52 Gold-Leaf Seals, 24 Pigment Vials, notes, and ribbon checkpoints.
- A playable, hazard-free epilogue and a FINIS screen.
- Title, Continue/New Game, chapter select, settings, controls, credits, pause, spread complete, chapter complete, and FINIS.
- Procedural audio, accessibility settings, and a versioned save.

**Tests:** `npm test` → 62/62 passing (three consecutive runs). `npm run validate` → 37/37 spreads valid. `npm run build` → `dist/rubric.html` (~290 kB) boots and plays.

**Browser verification:** Chrome at 1920×1080, headless via CDP. Full 37-spread teleport playthrough reached FINIS. Reload → Continue worked. AudioContext reached `running` after a trusted click. ~30 FPS in headless software-rendered Chrome on 1-1 and 7-5 (29.3 FPS for the Stage 3 build under the same conditions). No JavaScript exceptions (only a favicon 404). The Tutorial, note toggle, fold bridge, pin, bell, dive, and lesson-complete card were also played. The built file was re-tested after the `HH` export fix and a platform jump now stays finite.

---

## 1a. Stage 3.1 playtest pass (most recent)

The complete build was played and the following were fixed or added:

- **Jump teleport root cause.** The single-file bundler exported only `HW` from `export const HW = 9, HH = 13;`. `World` got `HH = undefined`, set `player.y = NaN`, and `glow()` threw on the non-finite light. The sprite appeared at the top-right corner until respawn. Fixed in `src/entities/player.js` (separate exports), `tools/bundle.js` (export every top-level name), `src/render/palette.js` (non-finite guard), and `src/render/renderer.js` (per-frame transform reset). `tests/build.test.js` guards the export.
- **Rubric readability.** Redesigned player art in `src/render/actors.js`: hood, collar, eyes, feet, ribbon, run/idle/air/skid poses, blinking, facing, and a quill pen with a visible slash arc.
- **Facing.** `Player.facing` now follows travel and input; the art flips the nib and eyes.
- **Notes.** Per-note text via `def.notes[]`; `G` toggles open/closed; duplicate hint removed; note box is readable.
- **Split-Nib.** Kills Hares, Chargers, Beetles, and Moths on a forward strike; snails still require a pogo. The tutorial teaches the bell and pogo.
- **Tutorial.** `src/levels/tutorial.js` + `tests/tutorial.test.js`; title action `tutorial`, intro, HUD label, and completion action `tutorial-done`.
- **4-5.** Exit moved to the arena floor so the Leviathan spread is reliably completable.

The next developer should read `docs/KNOWN_BUGS.md` “Fixed in this pass” and re-run the browser procedure, especially the built file.

---

## 2. What works

### Campaign and progression

- All seven chapters and the epilogue are reachable.
- Completing a spread records best seals/vial/time and unlocks the next spread.
- Completing a chapter unlocks the next chapter.
- Completing the epilogue sets `finished` and shows FINIS.
- Continue resumes at the next incomplete spread, or the epilogue when all chapters are done.
- Chapter select shows completion, seals, vials, and locked/unlocked states.
- "Erase all progress" resets the save after confirmation.

### Movement and mechanics

- Run, turn, variable jump, coyote time, jump buffer, corner correction, apex hang.
- Wall slide and wall jump.
- Ink-Dive, 8-way ink swimming, Ink-Burst with momentum.
- Split-Nib Strike, Pogo Bounce.
- Blot-Drop with 3 pips (5 with the assist), airborne slam, wet patch.
- Page-Fold: vertical, horizontal, 45° diagonal, dual creases; ghost layer; anti-crush; crease-vault; singeing.
- Wet-Ink Blotting: fold transfer, 4-second imprint.
- Wax Pins: 1 in Chapter III, 2 in Chapter V; pin and recall.
- Under-script, gold leaf, wind gusts, updrafts, surges, blades, thorns, acid, char.
- 8 enemy types and 4 bosses with damage, hurt flash, and defeat states.
- A standalone Tutorial with fold, pin, blot, dive/burst, nib/bell, pogo, notes, checkpoints, and an exit.

### Presentation and shell

- Layered manuscript background, page frame, marginalia, running head, drop caps, gutter, stains, watermark.
- Rubric sprite with run cycle, squash/stretch, dive streak, skid, and ink particles.
- Boss art with heads, masks, fangs, shroud, and glow.
- Particles, camera shake, hurt vignette, surge warning, page-turn wipe, chapter cards.
- Diegetic HUD, note peek, toasts, pause, settings, controls, credits.
- Procedural music and SFX with volume/mute and ducking.
- Reduced motion, colorblind palette, screen-shake toggle, extra pips, invincibility, hints, fold mode.
- localStorage save with per-spread bests.

### Engineering

- Zero dependencies; plain ES modules.
- 120 Hz fixed-step simulation.
- Single-file build with a scoped module registry.
- Level builder, ASCII dumper, validator.
- 62 automated tests including 38 bot runs and a build-export regression test.

---

## 3. What is incomplete or weak

Read `docs/DEVIATIONS.md` and `docs/KNOWN_BUGS.md` for the full list. The short version:

1. **Spread count.** 5 per chapter, not the GDD's 12–16. This is the biggest content gap.
2. **Missing systems.** Crumble/strikethrough platforms, spreading Eraser Blight, Sir Cochlea's gallery, 7 Apocrypha, speedrun medals/ghost replay, Margin Doodle.
3. **Partial assists.** No game-speed slider or extended imprint duration; the other Scribe's Aids exist.
4. **Audio.** No fold/submerge low-pass filter; procedural themes are short.
5. **Fold/volvelle presentation.** 2.5D skew, not a curved mesh; orbiting rectangular planks, not curved collision.
6. **Backup routes.** 3-5, 4-2, 6-2, 6-3, and 7-4 have extra vines/bridges/ladders so the bot can finish; 4-5 now has its exit on the arena floor. Some intended fold/pin solutions are optional. The tutorial bridge can also be jumped.
7. **Boss art.** Stylized/cute; not final key art.
8. **Human playtest.** Still not done. The bot proves a route exists, not that it is fun. Pogo timing and the tutorial’s pacing are the first things to test with a person.
9. **Platforms.** Chrome only; no touch, gamepad, or localization.

---

## 4. Where the important systems are

| System | File |
|---|---|
| Game shell, state machine, loop | `src/main.js` |
| Physics/tuning constants | `src/core/config.js` |
| Input | `src/core/input.js` |
| World runtime, fold, surge, checkpoints, death | `src/world/world.js` |
| Level parsing/validation | `src/world/level.js` |
| Crease math | `src/world/fold.js` |
| Ink field | `src/world/ink.js` |
| Particles | `src/world/fx.js` |
| Player | `src/entities/player.js` |
| Enemies/objects | `src/entities/entities.js` |
| Bosses | `src/entities/bosses.js` |
| Projectiles | `src/entities/projectiles.js` |
| Level builder | `src/levels/build.js` |
| Chapter data | `src/levels/chapter1.js` … `chapter7.js`, `epilogue.js` |
| Tutorial data | `src/levels/tutorial.js` |
| Chapter registry | `src/game/chapters.js` |
| Save | `src/game/save.js` |
| Renderer orchestration | `src/render/renderer.js` |
| Background/marginalia | `src/render/background.js` |
| Terrain | `src/render/terrain.js` |
| Objects/decor | `src/render/objects.js` |
| Player/enemy/boss art | `src/render/actors.js` |
| Palette/colorblind | `src/render/palette.js` |
| Audio | `src/audio/audio.js` |
| DOM UI | `src/ui/ui.js`, `index.html`, `styles.css` |
| Tests | `tests/` |
| Build | `tools/bundle.js` (multi-name exports; `tests/build.test.js`) |
| Dev server | `tools/serve.js` |
| Validator/ASCII | `tools/validate-levels.js`, `tools/ascii.js` |

---

## 5. Key decisions and invariants

1. **One `World` per spread.** The shell swaps worlds on transitions; there is no global level state.
2. **Fold home side.** `World.effRect` mirrors lifted-side rectangles for rendering/interaction. Use it for new entities; do not read raw coordinates when folded.
3. **Collision switches at the fold midpoint**, while the visual sweep continues. This is deliberate for feel.
4. **Fixed 120 Hz simulation.** Do not make physics frame-rate dependent.
5. **Input latch on pause/resume.** `Game.pause()`/`resume()` call `input.latch()`.
6. **Pit death is unconditional**, even with invincibility. The bot relies on it.
7. **Cherub gusts are finite.** `gustAdded` prevents unbounded acceleration.
8. **Blot refills pips on dry ground** via `groundTime`.
9. **The bundler wraps each module in a function.** Do not assume cross-module globals. It supports named/default imports and the export forms used in this repo; extend it before adding dynamic imports or re-exports.
10. **Save key** is `rubric.unbound.folio.save.v1`; changing the shape needs a migration or a new key.

---

## 6. How to run, test, and build

```bash
# Play
npm start
# open http://localhost:12000

# Or play the single file
npm run build
# open dist/rubric.html

# Verify
npm test
npm run validate
npm run ascii 3-5
```

Controls:

- Move: ←/→ or A/D
- Jump: Space/W/↑ (hold for height)
- Dive: Shift
- Nib: X
- Blot: V / I
- Fold: F
- Pin: Q
- Note peek: G
- Pause: Esc
- Mute: M

---

## 7. Suggested next priorities

### Priority 1 — content depth

Add spreads to each chapter, especially Chapters II–V. Aim for 8–12 before attempting 12–16. Use the existing `Spread` builder and add one or two new ideas per spread, not more tutorials. The bot test will automatically include them.

### Priority 2 — human tuning

Play the game with a keyboard. Fix the worst readability and fairness problems first:

- Are the backup routes obvious or ugly?
- Does the fold ghost layer read clearly?
- Are boss attacks telegraphed?
- Is the HUD hint in the way?
- Is the camera too close/far?
- Is 1-5/3-5/7-5 fair?

### Priority 3 — missing mechanics

Implement, in order:

1. Crumble/strikethrough platforms (tile type + shake/fall/re-ink timers).
2. Spreading Eraser Blight (a region that removes ink and solidifies under-script).
3. Game-speed slider and imprint-duration assist.
4. Fold/submerge audio filter.
5. Sir Cochlea gallery or another collectible reward.

### Priority 4 — presentation

- Improve boss art and attack animations.
- Add a curved 2.5D fold mesh and cast shadow.
- Add persistent ink footprints.
- Add more chapter-specific marginalia and motifs.
- Add a proper title-screen attract loop or animated ink drop.

### Priority 5 — meta and platform

- Speedrun timer/medals/ghost replay.
- Touch controls and a mobile layout.
- Controller support and remapping.
- Localization.
- Screen-reader live regions.
- Firefox/Safari testing.

---

## 8. Do not break

- The GDD file.
- `main` history; work on `stage3-full-game` or a new branch.
- The 59-test suite; keep it green.
- The 37-spread bot completability.
- The save key/format without a migration.
- The single-file build; rebuild it after source changes.
- The ink/fold identity: do not replace the fold with a cosmetic page turn, and do not remove the anti-crush safety.

---

## 9. Open questions for the next developer

1. Should the backup routes be removed once a human can complete the intended fold/pin solutions?
2. Should the campaign grow to 12–16 spreads per chapter, or stay compact and add optional challenge folios?
3. Is the Chimera's cute face the right tone, or should it become a more imposing marginalia beast?
4. Should the epilogue have one interactive stamp (the GDD's ink-heart) instead of only traversal?
5. Is the procedural music enough, or should the project accept external audio assets?
6. Should the game expose a level editor or a data-driven spread format for community content?

---

## 10. Final note

The game is complete enough to hand to a player: it boots, teaches its verbs, runs seven chapters and an epilogue, saves progress, and ends. The next developer should be polishing a finished game, not wiring up a missing engine.

The most valuable thing you can do is play it with a human and fix what feels unfair or unclear. The second most valuable thing is more handcrafted spreads. Everything else is already in place.
