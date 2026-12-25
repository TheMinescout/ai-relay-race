# RUBRIC: The Unbound Folio

A kinetic ink-and-paper platformer set inside a living medieval illuminated manuscript. You are **Rubric**, a vermilion ink sprite, racing through seven chapters and a playable epilogue to rebind the *Codex Mundi* before the Pumice Wraith erases it.

This repository is the **Stage 3.1** deliverable of the AI Relay Race: a complete, playable game built on the Stage 2 foundation, with the original Gemini design document preserved unchanged.

![RUBRIC title screen](screenshots/shot-17-title-tutorial.png)

## Play

Requires **Node.js 18+**. There are no dependencies.

```bash
npm start
# open http://localhost:12000
```

Or build the single self-contained file:

```bash
npm run build
# open dist/rubric.html
```

`dist/rubric.html` contains the game, CSS, and all eight chapters in one file. It does not fetch scripts, fonts, or audio.

## Playtest fixes in this pass

This pass focused on the issues found while playing the finished build.

- **Jump teleport — fixed at the root.** In the single-file build, the bundler exported only the first name of `export const HW = 9, HH = 13;`. `HH` was therefore `undefined` inside `World`, so `player.y` became `NaN`; the renderer then threw while drawing a radial light, and the sprite appeared in the top-right corner before respawn. `HH` is now exported separately, the bundler exports every top-level name, `glow()` skips non-finite lights, and the renderer resets its transform every frame. Verified in source and in `dist/rubric.html`.
- **Rubric is easier to read.** The player sprite now has a hood, collar, expressive eyes, feet, a trailing ribbon, squash/stretch, a run bob, a skid pose, an air pose, blinking, and a facing direction. The held Split-Nib is drawn as a quill pen, and the nib slash has a visible arc.
- **Notes are readable and controllable.** Every note has its own text; `G` now toggles the note open and closed instead of requiring a hold. The duplicate hint behind the note box was removed.
- **Split-Nib is explained and useful.** The tutorial teaches it; forward/up strikes ring bells and cut threads, and it now kills Hares, Chargers, Beetles, and Moths. Down-strikes pogo off shells.
- **A real tutorial page.** “The First Lesson” teaches move, jump, fold, pin, blot, dive/burst, nib/bell, pogo, notes, checkpoints, and the page-corner exit. It ends with a lesson-complete card.
- **4-5 exit moved to the floor** so the Leviathan arena is reliably completable after the boss; the bot and browser both finish it.

## Story & cutscenes (new)

The campaign now opens with the 1384 prologue — Brother Aldous, the tipped candle, the tear that becomes Rubric — staged as letterboxed in-engine cutscenes with dialogue, Sir Cochlea as a physical companion (rescued in 1-1 by a nib-snip), Wraith taunts, boss intros, the Chapter 6 under-script diary, post-boss vermilion flooding, Colophon stitching in the finale, and Rubric's ink-heart beside Aldous's signature in the epilogue. Every scene is skippable (Esc/button), seen-tracked, replayable from the Folio, and contains an interactive verb prompt. The Split-Nib was also rebuilt: 52px reach, longer active window, one-swing multi-target snips, projectile deflection, a lunge on connected forward flicks, pogo cooldown-refresh chains, and hitstop.

## Playtest build (temporary): file-backed save + report

When served with `npm start`, progress is mirrored to **`~/.rubric-folio/`** (your personal folder) instead of living only in the browser:

- `save.json` — the normal save, written automatically as you play (so you can close the tab and `Continue` later).
- `playtest.json` / `playtest.md` / `playtest.csv` — a running tally of per-spread **deaths, time, attempts and completion**.

The **Folio** screen shows the live playtest table at the top. Press **Finish & export report** to finalize it (also downloads the Markdown table). The same report is written to `~/.rubric-folio/playtest.md`; hand that file back for tuning. Toggle it off in Settings → *Playtest log (temporary)*. Set `RUBRIC_DATA_DIR` to store the files elsewhere.

> Restart `npm start` after updating so the new `/api/save` + `/api/playtest` endpoints are live. The build game itself still uses `localStorage` only.

## Controls

| Action | Keys |
|---|---|
| Move | `←` `→` or `A` `D` |
| Jump (hold for height) | `Space`, `W`, or `↑` |
| Dive / swim / burst | `Shift` |
| Split-Nib Strike / Pogo | `X` |
| Blot-Drop | `V` or `I` |
| Fold / unfold the page | `F` |
| Wax Pin | `Q` |
| Read / close a note (tap) | `G` |
| Pause | `Esc` |
| Mute | `M` |

Menus are keyboard-navigable. Settings persist.

## The game

- **8 chapters, 37 handcrafted spreads** — 5 per chapter plus a 2-spread epilogue.
- **A playable Tutorial page** — “The First Lesson”, reachable from the title screen, teaching every verb with Sir Cochlea.
- **4 bosses** — the Chimera of Misprints, the Leviathan of the Uncharted Edge, the Pumice Wraith, and the Cinder-Moth Swarm.
- **3 set-piece escapes** — the rising ink of 1-5, the pigment surge of 3-5, and the Great Astrolabe gauntlet of 5-5.
- **52 Gold-Leaf Seals, 24 Pigment Vials**, notes, and ribbon checkpoints.
- **A hazard-free epilogue** and a FINIS screen.

| Chapter | Title | Identity |
|---|---|---|
| I | The Preface of Margins | Ivory vellum, blackletter, the first fold |
| II | The Bestiary of Fools | Ochre and cobalt, unfinished beasts, the Chimera |
| III | The Herbal of Stained Glass | Botanical greens, horizontal folds, wax pins, the pigment surge |
| IV | The Atlas of Folded Seas | Sepia charts, diagonal folds, wind-rose currents, the Leviathan |
| V | The Horologium of Gold Leaf | Midnight ultramarine, orbiting volvelles, gold-leaf chains |
| VI | The Palimpsest | Bone-white scraped vellum, under-script, the Wraith |
| VII | The Cinder Margin | Scorched amber, updrafts, singeing creases, the Swarm |
| VIII | The Unbound Folio | Sunlit epilogue, no hazards, one last signature |

### Core verbs

- **Ink-Dive / Ink-Burst** — melt into wet ink, swim in 8 directions, burst out with momentum.
- **Split-Nib Strike / Pogo Bounce** — slash, ring bells, cut threads, bounce off shells and seals.
- **Blot-Drop** — spend an ink pip to paint a diveable patch; refill on dry ground.
- **Page-Fold** — turn the opposite page onto yours on vertical, horizontal, and 45° diagonal creases. Ghost geometry, anti-crush safety, crease-vaults, and singeing creases.
- **Wet-Ink Blotting** — fold wet ink onto bare parchment, unfold, and dive the imprint before it dries.
- **Wax Pins** — pin a folded plank or lens to keep it on your side after unfolding.

![Gameplay in Chapter I](screenshots/shot-03-chapter1.png)

## Accessibility and settings

- Master, music, and SFX volume, plus mute.
- Screen-shake toggle and reduced-motion mode.
- Colorblind accent palette.
- Extra ink pips (5 instead of 3) and invincibility, without locking story progress.
- Hint toggle and toggle/hold fold mode.
- Semantic buttons, visible focus rings, and ARIA labels on the main menus.
- Instant respawns and generous ribbon checkpoints.

## Verify

```bash
npm test          # 62 tests: levels, mechanics, movement, save, build, 38 bot runs
npm run validate  # 37/37 campaign spreads structurally valid
npm run ascii 3-5 # print any spread as ASCII
```

At handoff:

- `npm test` → **62 pass, 0 fail** (three consecutive runs).
- `npm run validate` → **37/37 spreads valid**.
- Browser: Chrome at 1920×1080, full 37-spread playthrough reached FINIS, Continue persisted across reload, audio started after a trusted click, **~30 FPS** in headless software-rendered Chrome (29.3 FPS for the Stage 3 build under the same conditions), no JavaScript exceptions. The Tutorial and the built `dist/rubric.html` were also played and smoke-tested.
- Build: `dist/rubric.html` boots, starts 1-1, opens the Tutorial, and jumps from a platform without the old NaN/teleport bug.

The completability test runs a greedy bot with invincibility, so it proves a route exists rather than combat skill. See `docs/TESTING.md` for the full matrix and the manual checklist.

## Screenshots

| | |
|---|---|
| ![Title](screenshots/shot-17-title-tutorial.png) | ![Intro](screenshots/shot-02-intro.png) |
| ![Chapter I](screenshots/shot-03-chapter1.png) | ![Fold](screenshots/shot-04-fold.png) |
| ![Pause](screenshots/shot-05-pause.png) | ![Folio](screenshots/shot-06-folio.png) |
| ![Settings](screenshots/shot-07-settings.png) | ![Controls](screenshots/shot-08-controls.png) |
| ![Chimera](screenshots/shot-09-chimera.png) | ![Leviathan](screenshots/shot-10-leviathan.png) |
| ![Wraith](screenshots/shot-11-wraith.png) | ![Swarm](screenshots/shot-12-swarm.png) |
| ![Epilogue](screenshots/shot-13-epilogue.png) | ![FINIS](screenshots/shot-14-finis.png) |
| ![Tutorial start](screenshots/shot-19-tutorial-start.png) | ![Tutorial fold](screenshots/shot-21-tutorial-fold.png) |
| ![Rubric with quill](screenshots/shot-23-rubric-quill.png) | ![Rubric nib slash](screenshots/shot-25-rubric-nib.png) |

More chapter and set-piece shots are in `screenshots/` (`ch*-*.png`, `boss-*.png`), including the built single-file title (`shot-15-dist-title.png`) and the singeing crease in 7-4 (`shot-16-singe.png`).

## Architecture

```
index.html + styles.css
src/
  main.js            game shell, state machine, fixed-step loop
  core/              config, input
  game/              chapter registry, save
  world/             world runtime, fold, ink, level parsing, particles
  entities/          player, enemies, bosses, projectiles
  levels/            Spread builder + tutorial + seven chapters + epilogue
  render/            background, terrain, objects, actors, palette, renderer
  audio/             procedural Web Audio engine
  ui/                DOM panels and HUD
tests/               node:test suites + headless bot
tools/               dev server, single-file bundler, validator, ASCII dumper
docs/                features, deviations, known bugs, architecture, testing, handoff
```

- 1024×576 logical stage, 32 px tiles, 120 Hz fixed-step simulation.
- Zero runtime dependencies; every visual is canvas paths, every sound is synthesized.
- The single-file bundler wraps each module in its own scope, so chapter modules cannot collide.
- The full technical write-up is in `docs/ARCHITECTURE.md`.

## Documentation

- [`docs/FEATURES.md`](docs/FEATURES.md) — everything implemented.
- [`docs/DEVIATIONS.md`](docs/DEVIATIONS.md) — every deviation from the GDD, with reasons.
- [`docs/KNOWN_BUGS.md`](docs/KNOWN_BUGS.md) — known issues, limitations, and workarounds.
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — systems, invariants, and file map.
- [`docs/TESTING.md`](docs/TESTING.md) — test matrix, results, browser procedure, manual checklist.
- [`docs/HANDOFF.md`](docs/HANDOFF.md) — the next developer's starting point.

## Known limitations

The game is complete, but not every GDD feature shipped. The largest gaps:

- 5 spreads per chapter rather than the GDD's 12–16.
- No crumble/strikethrough platforms or spreading Eraser Blight.
- No Sir Cochlea gallery, Apocrypha, speedrun medals, ghost replay, or Margin Doodle.
- No game-speed slider or extended imprint-duration assist.
- No fold/submerge audio filter; procedural themes are short.
- 2.5D fold is a skewed flap, not a curved mesh; volvelles are orbiting rectangles.
- No human difficulty tuning, touch controls, gamepad, localization, or Firefox/Safari verification.

The Tutorial is a standalone practice page; it does not write campaign progress. See `docs/KNOWN_BUGS.md` for the full, honest list. The next developer should prioritize human playtesting, pogo feel, and more spreads.

## The relay

This project is a four-model AI relay experiment: design, build, and polish an ambitious platformer. The original Game Design Document is `rubric_the_unbound_folio_game_design_document.md` and is **not modified**. Stage 2 built the foundation; Stage 3 completed the campaign, presentation, audio, tests, and build.

Work happens on `stage3-full-game`. `main` is preserved.
