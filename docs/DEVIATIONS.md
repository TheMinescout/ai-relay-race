# Deviations from the Game Design Document

The original `rubric_the_unbound_folio_game_design_document.md` is the creative source of truth and has **not** been modified. This document records every place where the shipped build differs from it, so the next developer can make informed choices rather than rediscovering the gaps.

The guiding rule was: preserve the identity and the core verbs, ship a complete and verified game, and document anything that had to be reduced or approximated.

## Summary table

| GDD requirement | Shipped implementation | Why / impact |
|---|---|---|
| 12–16 spreads per chapter plus 2–3 challenge folios | 5 handcrafted spreads per chapter, 2 epilogue spreads, **37 total** | The largest scope reduction. Every shipped spread is unique, validated, and bot-completable. The campaign still has a full arc, four bosses, three set-piece escapes, and an epilogue. |
| Chapter I climax: the Pumice Wraith cuts the binding cord and the spread drops into a four-screen drop-cap climb | 1-5 *The First Cut*: a rising-ink climb through a six-platform drop-cap tower with sweeping blades and thorns | The climb and the cut-spine story beat are present; the Wraith itself does not appear until Chapter VI. |
| Chapter VII allies (Sir Cochlea, Trumpet Hares, redeemed Wraith) appear in the margins to assist | Sir Cochlea's notes and the chapter's visual motifs carry the alliance; no AI ally assists in play | Ally assist AI would have required a second friendly-agent system. The story is still told through notes and the finale. |
| Crossed-out / strikethrough ink crumble platforms (shake, fall after 0.6 s, re-ink after 3 s) | Not implemented as a tile type | The material grammar is documented, but no shipped spread uses crumble platforms. The engine has no crumble timer. |
| Eraser Blight spreading hazard in Chapter VI | Not implemented as a spreading hazard; the Wraith's scrapes and blades provide the pressure | The Wraith boss and the under-script spreads carry the Chapter VI identity. |
| Sir Cochlea's Illustrated Gallery | Not implemented; Sir Cochlea appears through notes and the intro/outro text | A gallery UI and unlock art would be a substantial content addition. |
| 35 Gold-Leaf Seals and 7 Pigment Vials | **52 seals and 24 vials** | Expanded, not reduced. The totals are checked by tests and shown in the UI. |
| 7 secret Apocrypha ultra-hard spreads | Not implemented | Optional Tier 3 content. |
| Built-in speedrun timer, chapter par medals, ghost-ink replay race | Per-spread time is recorded and shown; no medals or ghost replay | The timer and best-time save fields exist; the meta-game does not. |
| Margin Doodle sandbox | Not implemented | Optional Tier 3 content. |
| Scribe's Aids: game-speed slider 60–100%, extended imprint duration, 5 pips, invincibility | Extra pips (5), invincibility, reduce motion, colorblind palette, screen-shake toggle, hints, fold mode | The speed slider and imprint-duration multiplier are not exposed. The accessibility panel is real and persistent, but not the full GDD list. |
| Dynamic adaptive audio with folded/submerged filtering | Eight procedural themes, boss/escape variants, music ducking, volume controls | No low-pass fold/submerge filter. Ducking is used for pause/fold emphasis. |
| 2.5D curved page-turn fold with cast shadows | 2.5D skewed paper flap, crease glow, shadow, and ghost-layer crosshatch | The fold reads clearly and collision switches at the midpoint; it is not a curved mesh with real-time shadow mapping. |
| Rotating paper volvelles with smoothly interpolated curved collision | Orbiting rectangular planks plus rotating wheel/astrolabe decoration | The kinetic timing and gold-leaf chains are present; collision is rectangle-based, not curved. |
| Dual-crease / accordion tri-fold | Dual creases (horizontal + vertical) are supported and used in Chapter VI; the nearest crease is selected | A true three-panel accordion with independent panels is not implemented. |
| Persistent drying red-ink footsteps/splatter traces | Dive streak, landing splashes, and particles; no persistent per-tile footprints | Particles are cheap and readable; persistent decals would need a separate decal layer. |
| Metallic sheen shader on gold leaf reacting to movement/fold angle | Gold glow, sparkle particles, and shimmer bands | Approximated in 2D canvas; no shader. |
| Full narrative cutscenes | Chapter intro cards, Sir Cochlea notes, chapter-complete text, and the FINIS screen | The story is delivered in the manuscript's voice without animated cutscenes. |
| Touch/mobile support | Keyboard and mouse only | The layout is responsive, but there are no touch controls. |
| Localization | English only | No i18n layer. |

## Playtest-pass changes (Stage 3.1)

These are deliberate changes made after the first complete build was played.

| Change | Why |
|---|---|
| Added **Tutorial: The First Lesson** on the title screen | The GDD assumes the player learns the verbs in context; the finished build needed a safe, explicit teaching page. It is a standalone spread, not campaign content. |
| Note reading is **tap G to toggle**, not hold | Holding a key while reading a long note was awkward and conflicted with movement. The note box now stays open until G is tapped again or the player leaves the note. |
| **Rubric's sprite was redesigned** (hood, eyes, feet, ribbon, quill) | Playtest feedback: the old sprite was hard to read and did not clearly face left/right. The new sprite keeps the vermilion ink-sprite identity but reads at gameplay scale. |
| **Split-Nib kills more enemy types** (Hare, Charger, Beetle, Moth) | Playtest feedback: the nib did not feel useful. It now has a clear offensive role, while snails still require a pogo and remain a teaching tool. |
| **4-5 exit moved to the arena floor** | The boss arena's exit was on a high ledge the bot could not reliably reach after the fight. The floor exit is readable and preserves the Leviathan fight. |
| **Glow guard and per-frame transform reset** | Defensive fixes after the NaN/teleport investigation. They do not change intended visuals; they prevent one bad light or transform from aborting a frame. |

## The spread-count decision

The GDD's 12–16 spreads per chapter would be roughly 90–120 handcrafted rooms. The shipped build has 37. Given the relay stage's time budget, the choice was to make every shipped room distinct, mechanically readable, and verified rather than to ship a large number of thin rooms.

What this means for the next developer:

- The chapter arcs, mechanics, bosses, and epilogue are complete and playable.
- Adding spreads is the highest-value content work. The `Spread` builder and chapter modules are designed for it; each new spread automatically joins the bot-completability test.
- The 5-spread chapters currently introduce their mechanics in a tight sequence. More spreads should add variations and optional challenge rooms, not more tutorials.

## Systems that exist in code but are not used in shipped levels

- **Singeing creases**: implemented in `World` (`def.singe`, `FOLD.SINGE_TIME`, warning/burn sounds) and now used in 7-4. The bot completes 7-4 with the singe enabled.
- **Dual creases**: supported by `World.creases` and used in Chapter VI.
- **Crease-vault**: implemented and used wherever a fold happens near the player.
- **Wet-ink transfer**: implemented in the fold/ink pipeline and exercised by the bot's blot/fold behavior.
- **Under-script**: implemented and used in Chapter VI.
- **Updrafts and wind gusts**: implemented and used in Chapters IV and VII.

## Things that were deliberately preserved

These are not deviations; they are the identity of the game and should survive future work:

- Ink-Dive and Ink-Burst, including momentum decay and gold-leaf multiplication.
- Split-Nib Strike and Pogo Bounce.
- Blot-Drop with three pips and dry-ground refill.
- Page-Fold on vertical, horizontal, and 45° diagonal creases, with ghost-layer rendering and anti-crush safety.
- Wet-Ink Blotting with a 4-second diveable imprint.
- Wax Pins (1, then 2).
- The seven chapters and the playable epilogue.
- The Pumice Wraith as the primary antagonist and the Cinder-Moth Swarm as the final one.
- The manuscript palette, drop caps, gutters, marginalia, and rubricated R.
- Instant respawns and ribbon checkpoints.
- The epilogue's hazard-free, sunlit tone.

## Honest limitations of the verification

The bot proves that each spread has a traversable route under the bot's movement rules. It does **not** prove that a human will find the route fun, readable, or correctly paced. Human playtesting is the main missing validation. See `docs/KNOWN_BUGS.md` and `docs/HANDOFF.md`.
