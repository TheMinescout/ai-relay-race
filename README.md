# RUBRIC: The Unbound Folio

A kinetic ink-and-paper platformer set inside a living medieval illuminated manuscript. You are **Rubric**, a vermilion ink sprite, racing through seven chapters and a playable epilogue to rebind the *Codex Mundi* before the Pumice Wraith erases it.

This repository is the **Stage 3** deliverable of the AI Relay Race: a complete, playable game built on the Stage 2 foundation, with the original Gemini design document preserved unchanged.

![RUBRIC title screen](screenshots/shot-01-title.png)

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

## Controls

| Action | Keys |
|---|---|
| Move | `←` `→` or `A` `D` |
| Jump (hold for height) | `Space`, `W`, or `↑` |
| Dive / swim / burst | `Shift` |
| Split-Nib Strike / Pogo | `X` |
| Blot-Drop | `C` |
| Fold / unfold the page | `F` |
| Wax Pin | `Q` |
| Read a note (hold) | `G` |
| Pause | `Esc` |
| Mute | `M` |

Menus are keyboard-navigable. Settings persist.

## The game

- **8 chapters, 37 handcrafted spreads** — 5 per chapter plus a 2-spread epilogue.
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
npm test          # 59 tests: levels, mechanics, movement, save, 37 bot runs
npm run validate  # 37/37 spreads structurally valid
npm run ascii 3-5 # print any spread as ASCII
```

At handoff:

- `npm test` → **59 pass, 0 fail** (three consecutive runs).
- `npm run validate` → **37/37 spreads valid**.
- Browser: Chrome at 1920×1080, full 37-spread playthrough reached FINIS, Continue persisted across reload, audio started after a trusted click, **61 FPS** on 1-1 and 7-5, no JavaScript exceptions.
- Build: `dist/rubric.html` boots and starts 1-1.

The completability test runs a greedy bot with invincibility, so it proves a route exists rather than combat skill. See `docs/TESTING.md` for the full matrix and the manual checklist.

## Screenshots

| | |
|---|---|
| ![Title](screenshots/shot-01-title.png) | ![Intro](screenshots/shot-02-intro.png) |
| ![Chapter I](screenshots/shot-03-chapter1.png) | ![Fold](screenshots/shot-04-fold.png) |
| ![Pause](screenshots/shot-05-pause.png) | ![Folio](screenshots/shot-06-folio.png) |
| ![Settings](screenshots/shot-07-settings.png) | ![Controls](screenshots/shot-08-controls.png) |
| ![Chimera](screenshots/shot-09-chimera.png) | ![Leviathan](screenshots/shot-10-leviathan.png) |
| ![Wraith](screenshots/shot-11-wraith.png) | ![Swarm](screenshots/shot-12-swarm.png) |
| ![Epilogue](screenshots/shot-13-epilogue.png) | ![FINIS](screenshots/shot-14-finis.png) |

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
  levels/            Spread builder + seven chapters + epilogue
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

See `docs/KNOWN_BUGS.md` for the full, honest list. The next developer should prioritize human playtesting and more spreads.

## The relay

This project is a four-model AI relay experiment: design, build, and polish an ambitious platformer. The original Game Design Document is `rubric_the_unbound_folio_game_design_document.md` and is **not modified**. Stage 2 built the foundation; Stage 3 completed the campaign, presentation, audio, tests, and build.

Work happens on `stage3-full-game`. `main` is preserved.
