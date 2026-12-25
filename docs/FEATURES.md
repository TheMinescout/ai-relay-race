# Implemented Features — RUBRIC: The Unbound Folio (Stage 3)

This is the feature inventory for the playable build on `stage3-full-game`. It lists what is in the game, not what is planned. Every spread listed here is validated by `npm test` and completed by the headless bot.

## Campaign

| Chapter | Title | Spreads | Set piece |
|---|---|---|---|
| I | The Preface of Margins | 1-1 The First Word · 1-2 Through the Letter · 1-3 The Gutter Fold · 1-4 Nib and Shell · 1-5 The First Cut | Rising-ink climb with sweeping blades |
| II | The Bestiary of Fools | 2-1 The Bestiary Gate · 2-2 Unfinished Wings · 2-3 The Lion's Share · 2-4 The Misprint Menagerie · 2-5 The Chimera of Misprints | Chimera boss (lion, serpent, goat) |
| III | The Herbal of Stained Glass | 3-1 The Conservatory · 3-2 Hanging Roots · 3-3 Dew-Lens · 3-4 The Sun-Lens · 3-5 The Spilled Pigment | Emerald pigment surge |
| IV | The Atlas of Folded Seas | 4-1 Charting the Deep · 4-2 The Diagonal Waterfall · 4-3 Wind-Rose · 4-4 The Compass Needle · 4-5 Leviathan of the Uncharted Edge | Leviathan boss (three heads) |
| V | The Horologium of Gold Leaf | 5-1 The Clock Face · 5-2 Star-Wheels · 5-3 The Zodiac Chain · 5-4 Gold-Leaf Overdrive · 5-5 The Great Astrolabe | Rotating volvelle gauntlet |
| VI | The Palimpsest | 6-1 The Blank Page · 6-2 Under-Script · 6-3 The Scraped Margin · 6-4 The Erased Choir · 6-5 The Pumice Wraith | Pumice Wraith boss (three phases) |
| VII | The Cinder Margin | 7-1 The Charred Edge · 7-2 Ashfall · 7-3 The Tearing Spine · 7-4 The Singed Margin · 7-5 The Binding of the Codex | Cinder-Moth Swarm boss + rising fire |
| VIII | The Unbound Folio (Epilogue) | E-1 The Completed Margin · E-2 A Signature | Hazard-free sunlit finale |

**37 spreads**, **8 chapters**, **4 bosses**, **3 escape/set-piece spreads**, and a playable epilogue.

### Tutorial

- **Tutorial** on the title screen: “The First Lesson”, a standalone practice page built with the same `Spread` builder.
- Six Sir Cochlea notes, one per station, each with its own text.
- Teaches movement, variable jump, page-fold, wax pin, blot-drop, ink-dive/burst, Split-Nib/bell, pogo, note reading, checkpoints, and the page-corner exit.
- Ends with “The Lesson Ends” card and buttons to enter 1-1, re-read, or return to the Folio.
- Not part of campaign save progression; it is always available.

## Story & cutscenes

- In-engine letterboxed cutscenes (`src/story/cutscenes.js`) staged inside the live spread render: typewriter dialogue, guest actors (Sir Cochlea, the Pumice Wraith, Brother Aldous's shadow-hand), SFX stingers, hold-Esc/button skip, seen-tracking in the save, and replay of the opening from the Folio panel.
- Scenes: Prologue (1384, the tear, Rubric wakes — interactive jump), Cochlea rescue (interactive nib-snip), Wraith appearances/taunts ("Only the spotless endures"), boss intros, Chapter 6 under-script diary reveal (interactive fold), post-Wraith vermilion flooding (interactive blot), finale Colophon stitching (interactive nib), and the epilogue ink-heart stamp (interactive blot — `world.heartStamp`).
- Seven Colophons: one awarded per chapter completion (save `colophons[]`), shown as ✦ on the title screen.
- Every cutscene contains an interactive verb prompt; dialogue advances with Space/X/Enter/click and reduced-motion makes text instant.

## Movement and platforming

- High-acceleration run with fast turn-around and a red-ink skid curl.
- Variable jump: tap ≈ 2.5 tiles, full hold ≈ 4.5 tiles.
- Asymmetric gravity (fall gravity 1.35× jump gravity), terminal velocity, apex hang.
- Coyote time, jump buffering, corner correction, wall slide and wall jump.
- 120 Hz fixed-step simulation with render interpolation, so physics is stable at any frame rate.
- Camera with dead-zone follow, look-ahead, smoothing, shake, and stage-safe clamping.
- Input latch on pause/resume so held keys cannot leak between states.

## Ink verbs

- **Ink-Dive / Ink-Burst** — hold DIVE in wet ink to swim in 8 directions at 1.6× run speed; burst out at 1.85× with momentum decay; gold leaf multiplies the burst.
- **Split-Nib Strike** — 52px reach (0.20s active, 0.18s cooldown) forward/up slash arcs; a landed forward flick lunges Rubric forward, threads/bells/projectiles can all resolve in one swing, and projectiles are **deflected** back rather than deleted. Downward **Pogo Bounce** on enemies, seals, and thorn surfaces refreshes the nib cooldown for aerial chains. Hares, Chargers, Beetles, and Moths are killed by a forward strike; snails clang unless pogoed. Bell/thread/gate nib interactions appear in 1-2, 2-3, 5-4 and the Tutorial. Hitstop (35–50ms) punctuates kills, bells, deflects and boss hits.
- **Blot-Drop** — 3 ink pips, refilled on dry ground or in wet ink; airborne drop becomes a fast slam; leaves a 2.5-tile wet patch that is diveable and transferable.
- **Wax Pins** — 1 pin from Chapter III, 2 from Chapter V; pin a folded plank/bridge/lantern to keep it on your side after unfolding; recall with the same key. The tutorial teaches it on a folded bridge.
- **Crease-Vault** — jump within 1.5 tiles of the active crease during the fold snap window for a 1.4× jump and gold dust.
- **Wet-Ink Blotting** — folding stamps wet ink onto bare parchment on the opposite side; the imprint stays diveable for 4 seconds, then dries to a gray sketch.
- **Anti-crush ink-squirt** — folding onto Rubric pushes them to the nearest open tile instead of killing them; a fully blocked fold snaps back with a paper-jam sound.

## Page-fold system

- Vertical spine creases (Chapters I–II).
- Horizontal top-to-bottom creases (Chapter III onward).
- 45° diagonal creases (Chapter IV onward).
- Dual creases (Chapter VI), with the nearest crease selected automatically.
- Ghost-layer rendering of folded geometry in translucent sepia with crosshatch and shadow.
- **Crease guide** (`TerrainPainter.drawFoldGuide`): a quiet crease in the vellum — soft groove, hairline highlight, and a stitched gold thread. No arrows or chevrons; direction is learned from the fold animation itself. (`foldTravelDir` and `World.foldPreview` remain available in the model.)
- 60 ms anticipation, 200 ms animated fold, collision switch at the midpoint.
- Toggle or hold fold mode in settings.
- Singeing crease support: a folded crease burns out after 3 seconds and snaps open (used in 7-4).
- Paper-jam and crease-vault feedback sounds/particles.

## Materials, hazards, and interactions

- Black calligraphy: solid top ledge, wet diveable interior.
- Vermilion rubrication: bouncy flourishes and warm triggers.
- Gold leaf: burst multiplier, glow, and reflective sparkle.
- Vines: climbable one-way ledges.
- Thorns and acid: lethal, with instant respawn.
- Charred tiles: lethal hot edges in Chapter VII.
- Under-script: intangible until folded beneath blank space, then solid and climbable.
- Rising ink/pigment/fire surge with warning and camera shake.
- Thermal updrafts and wind-rose gusts with finite lifetimes.
- Moving/orbiting planks, gates, blades, bells, threads, bounce blossoms, and wax-seal switches.
- Checkpoints (ribbons), notes, seals, vials, and exit folios.

## Enemies and bosses

- **Snail** — armored walker; pogo target.
- **Hare** — hopping charger.
- **Charger** — line-charging beast.
- **Beetle** — shelled walker.
- **Spider** — drops and climbs on threads.
- **Cherub** — wind gust emitter with a finite gust lifetime.
- **Mite** — small swarmer.
- **Moth** — flyer that rides updrafts.

Bosses:
- **Chimera of Misprints** — three heads, fire lanes, vulnerable crimson seals; 3 HP.
- **Leviathan of the Uncharted Edge** — three heads, harpoon quills, sweeping body; 3 HP.
- **Pumice Wraith** — three phases, knife waves, scrapes, teleports; 3 HP; blooms vermilion when defeated.
- **Cinder-Moth Swarm** — final multi-head swarm with ember attacks and a rising fire surge.

All bosses use the same damage pipeline: pogo/nib hits, hurt flash, contact damage, defeat burst, exit unlock.

## Presentation

- 1024×576 logical stage, letterboxed and scaled to the window.
- Layered parchment: vellum base, ruling lines, stains, gutter shadow, page frame, marginalia, running head, watermark drop caps, chapter motifs.
- Hand-drawn terrain outlines, hatching, gold-leaf shimmer, vine/branch silhouettes.
- Rubric is a vermilion sprite with a nib, ink cap, eyes, squash/stretch, run cycle, dive streak, skid curl, and trailing ink droplets.
- Boss and enemy art drawn procedurally with eyes, masks, fangs, spikes, shroud, and glow.
- Particle system: ink splashes, gold dust, embers, ash, bloom petals, boss bursts, death dissolve.
- Camera shake, hurt vignette, surge warning, fold flash, page-turn wipe, chapter cards.
- Diegetic HUD: seal/vial counts, spread number, timer, ink pips, boss bar, control legend, note prompt.
- Title screen with giant rubricated R, folio frame, side text, progress summary.
- Panels styled as parchment cards: Chapters, Settings, Controls, Credits, pause, spread complete, chapter complete, FINIS.

## Audio

- Fully procedural Web Audio; no external files or licensing dependencies.
- Eight chapter themes with different tempos, scales, waves, pads, and percussion.
- Title theme and boss/escape variants.
- ~20 SFX: jump, land, dive, burst, nib, pogo, blot, fold, unfold, pin, seal, vial, checkpoint, death, page, ui, boss hit, roar, surge, singe, jam, vault.
- Master, music, and SFX volume sliders plus mute.
- Music ducking during pause/fold moments.
- Audio unlocks on the first trusted pointer/key event, with a safe suspended state otherwise.

## UI, settings, and accessibility

- Title: Continue, New Game, Chapters, Settings, Controls & Tutorial, Credits.
- New Game requires a second confirming press within 3 seconds.
- Chapter select with per-chapter completion, seals, vials, and locked/unlocked states.
- Settings: master/music/SFX volume, mute, screen shake, reduce motion, colorblind palette, extra ink pips, invincibility, hints, fold mode (toggle/hold), game-speed slider (60–100%), long-lasting imprints (2×). Full in-panel key remapping (persisted in save) and standard-mapping gamepad support (axes + buttons, see `Input.pollGamepad`).
- **Meta**: Sir Cochlea's Illustrated Gallery dossiers (every 5 seals), Master Illuminator chapter medals (no assists, under par), the secret Apocrypha gauntlet (35 seals, Folio button), deterministic seeded bot runs (`npm run difficulty` vulnerable-mode report), adaptive music low-pass filtering (folded/submerged), and a committed CDP browser smoke test (`npm run smoke`) + CI.
- Controls & Tutorial panel with the full key list and ability explanations.
- Credits/Colophon panel.
- Pause: Resume, Return to Ribbon, Restart Spread, Controls, Settings, Quit to Folio.
- Spread complete: seals, vial, time, best record, Next Spread, Re-read, Folio.
- Chapter complete: chapter summary and next chapter.
- FINIS screen with total time, seals, vials, and thanks.
- Note: tap G near a note to read/close the full Sir Cochlea text.
- Reduced-motion mode lowers shake, particles, and fold sweep intensity.
- Colorblind mode swaps the seal/vial/ink accent palette for higher-contrast hues.
- Semantic `<button>` elements, visible focus rings, keyboard-only navigation, and ARIA labels on the main menus.

## Persistence and progression

- `localStorage` save key `rubric.unbound.folio.save.v1`. When served by `npm start`, every save is also mirrored to `~/.rubric-folio/save.json` via `/api/save` (temporary playtest build; the built game uses localStorage only).
- **Playtest log (temporary):** per-spread deaths/time/attempts/completion shown as a table in the Folio, with Finish & export writing `playtest.md`/`.csv`/`.json` to `~/.rubric-folio/`.
- Per-spread best seals, vial, time, and deaths.
- Chapter unlock, spread unlock, epilogue unlock, and `finished` flag.
- Settings persist with progress.
- Continue resumes at the next incomplete spread (or the epilogue when all chapters are done).
- "Erase all progress" in Settings, with confirmation.

## Engineering

- Zero runtime dependencies; plain ES modules.
- Single-file build: `npm run build` → `dist/rubric.html` (≈278 kB) with a scoped module registry, inlined CSS, and all eight chapters.
- Level authoring helper `Spread` with `plat`, `pit`, `acid`, `vine`, `gold`, `start`, `exit`, `note`, `check`, `enemy`, `seal`, `vial`, `region`, `floor`, `fill`, `under`, `char`, `callig`, and decoration hooks.
- ASCII level dumper (`npm run ascii`) and structural validator (`npm run validate`).
- 59 automated tests: level structure, collectible totals, mechanics, movement feel, save/progression, and bot completability for all 37 spreads.
- Headless browser verification via Chrome DevTools Protocol (not part of the shipped test suite; see `docs/TESTING.md`).

## Deliberate scope choices

The GDD asks for 12–16 spreads per chapter. This build ships 5 handcrafted spreads per chapter plus 2 epilogue spreads, all fully playable and verified. The shorter campaign is the largest deviation; see `docs/DEVIATIONS.md` for the complete list and reasons.
