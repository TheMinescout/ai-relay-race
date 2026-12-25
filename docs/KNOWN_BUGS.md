# Known Bugs and Limitations

Status at handoff: **no known crash, hard softlock, or progression blocker in Chrome.** `npm test` passes 62/62 three times in a row; `npm run validate` reports 37/37 spreads valid; the browser build boots, starts, plays, pauses, resumes, saves, continues, and reaches FINIS.

The list below is deliberately conservative. It includes design compromises, unverified areas, and things that will look unfinished to a careful player.

## Gameplay and level design

1. **The bot is invincible during the completability test.** `tests/completion.test.js` enables invincibility so the test measures traversability rather than combat skill. A human can still die on every hazard. Difficulty and fairness have not been human-tuned.
2. **Backup routes were added to make four spreads bot-completable.** 3-5, 4-2, 6-2, 6-3, and 7-4 now include extra vines, bridges, or ladders. In some cases this makes the intended fold/pin solution optional. A human designer should decide whether to keep the backups, hide them better, or replace them with a more readable primary route.
3. **Five spreads per chapter.** The GDD asks for 12–16. The campaign is complete but short. See `docs/DEVIATIONS.md`.
4. **Crumble platforms and Eraser Blight landed late** (6-2/6-3 + Apocrypha). Coverage is intentionally light: one shortcut and one blight region in the campaign; Kamaitachi-level density was out of scope. They remain the newest, least human-tuned systems.
5. **Chapter VII ally assists are absent.** Sir Cochlea's notes carry the story; no friendly AI appears in play.
6. **Boss art is stylized and sometimes cute.** The Chimera's three heads have simple faces, the Wraith is a white shroud with a knife, and the Swarm is a cluster of moths. They read clearly but are not final-key-art quality.
7. **Some set pieces are compact.** The Great Astrolabe is an orbiting-plank gauntlet, not a full rhythmic 4/4 puzzle; the Chapter I climb is one spread, not four screens.
8. **No human playtest has been recorded.** The bot route is a floor, not a ceiling.

## Tutorial

1. **The tutorial is standalone.** It does not write campaign progress and is always available from the title. It is intentionally short: one page, six notes, one exit.
2. **The fold bridge can be bypassed.** A skilled player can jump the tutorial chasm without folding. The note and the bridge still teach the intended verb; a hard gate would be frustrating on a practice page.
3. **The pogo station is forgiving, not mandatory.** The snail is there to practise down-nib timing; the wall and bridge also let the player continue. Pogo timing is the least reliable verb in human hands and is the first thing to tune next.
4. **No tutorial completion record.** The lesson-complete card appears, but it is not stored in the save file.

## Visual and UI

1. **Fold ghost-layer consistency.** When the page is folded, checkpoints, notes, and the exit on the lifted side are hidden (intentional: they must not be interactable through paper). Seals and vials are mirrored as ghost geometry. This can look inconsistent if a player expects every object to mirror.
2. **The fold guide is always-on.** It dims when folded so it does not fight the lifted page, but on very busy spreads it can still add visual noise; a settings toggle is not implemented.
- **HUD hint and note prompt can cover the player on small windows.** They were moved up from the bottom edge, but there is no dynamic avoidance.
3. **Fonts are system fonts.** The manuscript look uses Georgia/serif stacks; Windows, macOS, and Linux may render slightly differently.
4. **No screen-reader announcements for HUD events.** Menus use semantic buttons and ARIA labels, but seal pickups, boss hits, and timer changes are not announced.
5. **Reduced motion and colorblind modes are real but not exhaustive.** Reduced motion lowers shake/particles/fold sweep; colorblind mode swaps accents. There is no full palette audit.
6. **No touch controls and no gamepad support.** Keyboard and mouse only.

## Audio

1. **Audio needs a trusted gesture.** The AudioContext starts suspended; the first real click or keypress calls `Game.wake()`, which initializes, resumes, and starts the title/chapter theme. Synthetic `element.click()` calls from automation do not count as a trusted gesture. This is browser policy, not a bug, but it means the first moment of the game is silent by design.
2. **No fold/submerge low-pass filter.** Music ducks during pause/fold emphasis, but there is no adaptive filter as described in the GDD.
3. **Procedural music can become repetitive.** Each chapter has one theme with a small chord set. There are no long-form variations.
4. **No audio in headless screenshots.** The screenshots show the game, not its sound.

## Fixed in this pass

- **Jump teleport (built file).** The single-file bundler did not export the second name in `export const HW = 9, HH = 13;`. `World` received `HH = undefined`, set `player.y = NaN`, and the renderer threw in `glow()`, leaving the sprite at the top-right corner. Fixed by exporting `HH` separately, exporting every top-level name in the bundler, guarding `glow()`, and resetting the canvas transform each frame. Verified in source and `dist/rubric.html`.
- **Notes used the wrong text.** Per-note text now comes from `def.notes[]`; the hint behind the note box was removed.
- **Facing and readability.** Rubric now faces the direction of travel, holds a quill, and has clearer run/idle/air/skid poses.
- **4-5 exit.** Moved to the arena floor so the Leviathan spread is reliably completable.

## Technical

1. **The custom bundler supports only the import/export forms used by this repo.** It handles named imports, `as`, default imports, multiple names in one `export const/let/var`, `export class/function`, and `export {}`. It does not handle dynamic `import()`, `import.meta`, JSON imports, or re-exports. Adding those forms requires extending `tools/bundle.js`. The multi-name export path is covered by `tests/build.test.js`.
2. **No source maps or minification.** `dist/rubric.html` is readable but larger than a production bundle would be (≈290 kB).
3. **`Math.random()` is used for enemy and boss behavior.** Tests pass repeatedly, but a bot run could in principle flake on an unlucky pattern. Re-run `npm test` before treating a single failure as a regression.
4. **Save migration is minimal but versioned.** `migrateSave` upgrades v1 -> v2 (seenCutscenes/colophons/medals/bindings/settings defaults); corrupt JSON resets to a fresh save.
5. **`localStorage` can be unavailable** (private mode, restrictive settings). The save module falls back to an in-memory store for the session; progress will not persist in that case.
6. **Chrome is the tested browser.** The code uses standard canvas/Web Audio APIs, but Firefox/Safari were not part of the verification.
7. **`dist/rubric.html` is a build artifact.** It must be rebuilt after source changes (`npm run build`). Editing it by hand will be overwritten.
8. **Remapping is partial.** The eight main verbs can be rebound in Controls & Moves (persisted); movement/pause-menu keys and gamepad layout are fixed. Gamepad works via the standard mapping; touch remains unsupported.
9. **No localization.** All text is English.
10. **Browser smoke is automated but opt-in.** `npm run smoke` drives headless Chrome via CDP (boot -> prologue -> skip -> pause/resume) and CI runs it; it is not part of `npm test` and skips silently when no Chrome binary is found.

## Reproducing and working around

- **No sound:** click once in the page, then check Settings → Master/Music/SFX.
- **Continue is disabled:** there is no progress yet, or `seenIntro` is false. Start New Game or complete a spread.
- **Stuck in a spread:** Esc → Restart Spread, or Return to Ribbon. Checkpoints are generous.
- **A level looks impossible:** run `npm run ascii <spread-id>` to print the map, then `node --test tests/completion.test.js` to see whether the bot can finish it.
- **Build fails:** check that new source files use the import/export forms listed above, then run `npm run build` and open `dist/rubric.html`.
- **Test flake:** re-run `npm test`; if it persists, isolate with `node --test tests/completion.test.js` and inspect the reported position/deaths.

## What is *not* broken

These were explicitly verified:

- 37/37 spreads complete under the bot.
- All seven chapters and the epilogue are reachable in the browser.
- The final FINIS screen appears after all 37 spreads.
- Continue persists across a reload.
- AudioContext reaches `running` and starts chapter music after a trusted click.
- The built single file boots and plays with no JavaScript exceptions.
- ~30 FPS measured in headless software-rendered Chrome at 1920×1080 on 1-1 and 7-5; the Stage 3 build measured 29.3 FPS under the same conditions. This is a slow test environment, not a regression. No GPU-backed profile was taken.
- Pause/resume does not leak held keys.
- Pit death, checkpoints, and respawns work.
- Settings persist and apply.
