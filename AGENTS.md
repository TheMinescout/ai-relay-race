# AGENTS.md — repository memory

## Project

RUBRIC: The Unbound Folio — a zero-dependency HTML5 canvas platformer. Stage 3 of the AI Relay Race is complete on branch `stage3-full-game`. The GDD (`rubric_the_unbound_folio_game_design_document.md`) is the creative source of truth and must not be modified.

## Commands

```bash
npm start                  # dev server, http://localhost:12000
npm test                   # 59 tests, including 37 bot completability runs
npm run validate           # 37/37 spreads structurally valid
npm run ascii 3-5          # print a spread's map
npm run build              # dist/rubric.html (single self-contained file)
```

No `npm install` is needed. Node 18+.

## Architecture map

- `src/main.js` — game shell, state machine, fixed-step loop, `action()` command surface.
- `src/core/config.js` — tile IDs, physics/ink/fold tuning. `src/core/input.js` — input + latch.
- `src/world/world.js` — one spread runtime: tiles, ink, fold, entities, camera, surge, death.
- `src/world/fold.js` — crease math and `FoldState`. `src/world/ink.js` — wet ink. `src/world/level.js` — parse/validate.
- `src/entities/player.js`, `entities.js`, `bosses.js`, `projectiles.js`.
- `src/levels/build.js` — `Spread` builder; `chapter1..7.js`, `epilogue.js`.
- `src/game/chapters.js` — `CHAPTERS`, `ALL_SPREADS`, `ROMAN`. `src/game/save.js` — localStorage.
- `src/render/` — `renderer`, `background`, `terrain`, `objects`, `actors`, `palette`.
- `src/audio/audio.js` — procedural Web Audio. `src/ui/ui.js` — DOM panels/HUD.
- `tests/` — `bot.js`, `completion.test.js`, `levels.test.js`, `mechanics.test.js`, `movement.test.js`, `save.test.js`, `harness.js`.
- `tools/` — `serve.js`, `bundle.js`, `validate-levels.js`, `ascii.js`.

## Invariants and pitfalls

1. Use `world.effRect` for fold-aware collision; do not read raw entity coordinates when folded.
2. Collision switches at the fold midpoint; the visual sweep continues.
3. Pit death is unconditional, even with invincibility.
4. `Game.pause()`/`resume()` must call `input.latch()`.
5. Cherub gusts use `gustAdded` + a finite lifetime; do not reintroduce per-frame acceleration.
6. Blot refills pips on dry ground via `groundTime`.
7. The bundler wraps each module in a function; no cross-module globals. It supports named/default imports and `export const/let/var/class/function` plus `export {}`; extend it before adding dynamic imports/re-exports.
8. Save key: `rubric.unbound.folio.save.v1`; changing the shape needs a migration or a new key.
9. `dist/rubric.html` is a build artifact; rebuild after source changes.
10. Tests enable invincibility for the bot; pit death still applies.

## Testing expectations

- Keep `npm test` at 59/59 and `npm run validate` at 37/37.
- New spreads are picked up automatically by `levels.test.js` and `completion.test.js`.
- The bot is greedy, not a speedrunner; if a spread fails, inspect `npm run ascii <id>` and the reported position/deaths.
- Browser verification is manual/CDP; see `docs/TESTING.md`.

## Documentation

`README.md` and `docs/{FEATURES,DEVIATIONS,KNOWN_BUGS,ARCHITECTURE,TESTING,HANDOFF}.md`. Read `docs/HANDOFF.md` first when continuing the project.

## Known state

- 8 chapters, 37 spreads, 4 bosses, 52 seals, 24 vials.
- Stage 3 verified in Chrome at 61 FPS, full playthrough to FINIS, audio after a trusted click.
- Biggest gaps: 5 spreads/chapter vs GDD 12–16; no crumble/eraser blight/gallery/apocrypha/speedrun meta; no human difficulty tuning; no touch/gamepad/localization.
