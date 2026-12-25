# Testing and Verification

## Quick commands

```bash
# No dependencies are required. Node 18+ is enough.
npm test                 # 62 node:test assertions, including 38 bot runs
npm run validate         # structural check of every spread
npm run ascii 3-5        # print a spread's tile map
npm start                # dev server on http://localhost:12000
npm run build            # single-file build → dist/rubric.html
```

The game has no `npm install` step. `package.json` has no runtime or dev dependencies.

## Test matrix

| Suite | File | What it covers |
|---|---|---|
| Completability | `tests/completion.test.js` | Runs the greedy bot on all 37 spreads with invincibility; fails if a spread is not completed within 120 s. |
| Level structure | `tests/levels.test.js` | 7 chapters + epilogue, unique IDs, required fields, start/exit, collectible totals, structural validity. |
| Mechanics | `tests/mechanics.test.js` | Page-fold lift/unfold, ink-dive entry/surface, blot pip spend and wet ink, gold-leaf burst multiplier. |
| Movement feel | `tests/movement.test.js` | Full/tap jump heights, acceleration/deceleration timing, coyote time, jump buffer, wall slide/wall jump, corner correction. |
| Save/progression | `tests/save.test.js` | Fresh save, best-record merging, chapter/spread unlocks, epilogue finish, settings round-trip, collectible totals. |
| Tutorial | `tests/tutorial.test.js` | The Tutorial teaches every verb, has six notes, and is bot-completable. |
| Build | `tests/build.test.js` | Runs `tools/bundle.js`; checks that multi-name exports (especially `HH`) are present and the tutorial is in `dist/rubric.html`. |

`tests/harness.js` builds a `World` from a spread ID; `tests/bot.js` is the runner.

## Results at handoff

```
npm test
ℹ tests 62
ℹ pass 62
ℹ fail 0
```

Run three times in a row with the same result.

```
npm run validate
37/37 campaign spreads valid.
```

Browser verification (Chrome, 1920×1080, headless via CDP):

- Title boots with `state: "title"` and no JavaScript exceptions (only a favicon 404).
- New Game requires two clicks, shows the intro, and starts 1-1.
- Movement, jump, fold, pause, resume, note prompt, and HUD work.
- A full 37-spread teleport playthrough reached the FINIS screen.
- Reload → Continue resumed at 1-2 after completing 1-1.
- AudioContext reached `running` and started title/chapter music after a **trusted** CDP mouse click.
- **~30 FPS** measured over 2 seconds on 1-1 and on 7-5 (the busiest boss spread) in the headless software-rendered test browser. The Stage 3 build measured 29.3 FPS under the same conditions, so this pass is not a performance regression. A GPU-backed browser should be faster; the fixed-step simulation remains stable at this rate.
- `dist/rubric.html` boots, starts 1-1, opens the Tutorial, and jumps from a platform with no exceptions.
- The jump-from-platform test records finite `x/y` at every sample and returns to the platform; the old built file produced `y: NaN` and a `createRadialGradient` exception.
- The Tutorial start, note toggle, fold bridge, pin, bell, dive, and lesson-complete card were played through CDP.
- Note text is per-note; `G` opens and closes the note box; the hint is hidden while a note is active.

## What the bot actually does

`tests/bot.js` is deliberately simple and readable:

1. Walk toward the exit.
2. If a gap or wall is ahead, jump; hold longer for higher obstacles.
3. If wet ink is ahead or the player is in ink, hold DIVE and steer toward the exit; tap JUMP to burst.
4. If blocked for too long, fold; if a pogo target is below, nib down.
5. If dead or below the page, respawn.

It is not a speedrunner and it does not collect everything. Its job is to prove that a route exists under the real collision, fold, and ink rules. The test enables `invincible` so a stray enemy does not turn a geometry check into a combat check; pit death remains unconditional.

## Temporary playtest build

`npm start` also exposes `/api/save` and `/api/playtest`, storing `save.json`, `playtest.json`, `playtest.md` and `playtest.csv` in `~/.rubric-folio/` (override with `RUBRIC_DATA_DIR`). The Folio shows the running playtest table; **Finish & export report** writes the final files. `npm run smoke` covers boot → prologue → skip → play → pause/resume against a throwaway server.

## Browser/CDP procedure

The shipped tests are headless and do not need a browser. The browser checks used a Chrome instance with remote debugging:

```bash
# Start Chrome with a debug port and open the game.
google-chrome --remote-debugging-port=43631 http://localhost:12000
```

Then connect to `http://localhost:43631/json`, find the page target, and use its `webSocketDebuggerUrl` for `Runtime.evaluate`, `Page.captureScreenshot`, `Input.dispatchMouseEvent`, and `Page.navigate`. The temporary scripts used during development were not committed because they depend on the local Chrome port. A minimal smoke test is:

1. Navigate to `http://localhost:12000/`.
2. Wait for `window.__rubric`.
3. Assert `window.__rubric.state === 'title'`.
4. Click `[data-action="new"]` twice with **trusted** mouse events.
5. Click `#btn-begin`.
6. Assert `state === 'play'` and `spread.id === '1-1'`.
7. Dispatch ArrowRight and Space; assert the player moved.
8. Press Escape; assert `state === 'paused'`; click Resume.
9. Capture a screenshot.

Trusted clicks matter for audio. `element.click()` from `Runtime.evaluate` does not satisfy the browser's user-activation requirement, so the AudioContext stays suspended even though the game logic runs.

## Build verification

```bash
npm run build
# Wrote dist/rubric.html (~278 kB) with 8 chapters.
```

Open `dist/rubric.html` directly in a browser (or via the dev server at `/dist/rubric.html`). Verify:

- Title appears.
- New Game → intro → 1-1.
- No console exceptions.
- The page is self-contained: no network requests for scripts, fonts, or audio.

The bundler wraps every module in a function scope and links them through `__require`; this is why the single file does not suffer from duplicate top-level names across chapter modules.

## Manual playtest checklist

Use this when a human can play:

- [ ] Title: Continue disabled on a fresh save; New Game needs a second press; Chapters/Settings/Controls/Credits open and close.
- [ ] 1-1: run, jump, variable jump height, skid, HUD hint, note toggle (tap G).
- [ ] 1-2: dive into the black letter, swim, burst out.
- [ ] 1-3: fold the right page onto the left to cross the chasm.
- [ ] 1-4: pogo a snail shell to climb.
- [ ] 1-5: outrun the rising ink; blades are fair.
- [ ] 2-2: blot-drop, fold, stamp an imprint, dive the imprint before it dries.
- [ ] 2-5: Chimera fight; hit the crimson seals; exit unlocks.
- [ ] 3-3/3-4: horizontal fold, wax pin a plank/lens.
- [ ] 3-5: pigment surge; climb without being caught.
- [ ] 4-2: diagonal fold turns the waterfall into a bridge.
- [ ] 4-5: Leviathan; harpoons are dodgeable.
- [ ] 5-x: orbiting volvelles; gold-leaf burst chains.
- [ ] 6-2/6-3: under-script becomes solid only when folded.
- [ ] 6-5: Wraith phases; the shroud blooms on defeat.
- [ ] 7-4: singeing crease burns out; the route is still fair.
- [ ] 7-5: Swarm + rising fire; seven anchors; FINIS.
- [ ] E-1/E-2: no hazards; the ending lands.
- [ ] Pause → Return to Ribbon, Restart Spread, Settings, Quit to Folio.
- [ ] Reload mid-run → Continue resumes correctly.
- [ ] Settings persist after reload.
- [ ] Audio: first click starts music; sliders/mute work; no clipping.
- [ ] Reduced motion and colorblind modes visibly change the game.
- [ ] Resize the window; the stage letterboxes and stays playable.

## What is not covered

- Human difficulty/fun tuning.
- Firefox, Safari, mobile, touch, and gamepad.
- Low-end hardware performance.
- Screen-reader announcements for live HUD events.
- Automated visual regression (screenshots are manual).
- A CI workflow; the tests are local.

## Adding a test

- For a new spread: add it to a chapter's `spreads` array. `levels.test.js` and `completion.test.js` pick it up automatically.
- For a new mechanic: add a focused test to `mechanics.test.js` or `movement.test.js` using `tests/harness.js`.
- For a new save field: extend `tests/save.test.js` and the `fresh()` defaults.
- Keep tests deterministic; if a test depends on enemy randomness, seed or avoid it.
