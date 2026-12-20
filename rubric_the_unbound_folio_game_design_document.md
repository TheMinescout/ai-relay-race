# GAME DESIGN DOCUMENT
## RUBRIC: The Unbound Folio
**AI Relay Race — Stage 1: Creative Direction Handoff**

---

## 1. Game Overview and Elevator Pitch

### Elevator Pitch
**RUBRIC: The Unbound Folio** is a kinetic 2D precision-and-puzzle platformer set inside the living pages of an unfinished 14th-century illuminated manuscript. Playing as a spirited drop of living vermilion ink, you dive and burst through sweeping gothic calligraphy, splash wet ink onto bare parchment, and physically **fold the pages of the world along golden crease lines**—mirroring architecture, blotting temporary ink-bridges across blank space, and vaulting off snapping paper—to rescue the book from a creeping blight of erasure and a spreading candle fire.

### High-Level Overview
* **Genre:** Kinetic 2D Platformer with Spatial-Folding & Fluid-Momentum Mechanics
* **Target Tone:** Tactile, whimsical yet poignant, rhythmic, and fiercely inventive—blending the tight aerial flow of *Celeste* and *Ori* with the tactile world-manipulation of *Paper Mario* and the handcrafted historical wit of medieval marginalia.
* **Core Fantasy:** Breaking out of the margins. Turning the literal ink, paper, creases, and mistakes of a storybook into a playground of acrobatic momentum.
* **Estimated Campaign Length:** 7 handcrafted chapters plus a playable Epilogue (roughly 5–7 hours for a standard playthrough; 10+ hours for full completion and mastery).
* **Core Pillars:**
  1. **Expressive Kinetic Flow:** Movement must feel joyful, responsive, and fast even on a completely flat screen. Diving through ink and bursting out of typography should feel like skating through liquid calligraphy.
  2. **Tactile Spatial Folding:** Folding a page is not a slow menu puzzle—it is an active, physical platforming verb used mid-jump to bridge chasms, redirect enemies, stamp wet ink, and vault into the air.
  3. **Form Equals Function:** Every visual element on the parchment—blackletter text, vermilion flourishes, gold leaf, crossed-out errors, wax seals—has an immediate, readable mechanical rule.
  4. **Beauty in Imperfection:** Both mechanically and narratively, inkblots, smudges, and crossed-out drafts are not mistakes to hide; they are the foundation of survival and creativity.

---

## 2. Title and Premise

### Title
**RUBRIC: The Unbound Folio**

*(Historically, "rubric" refers both to the striking vermilion-red ink used to illuminate medieval manuscripts and to a set of rigid rules. The title embodies both our red-ink protagonist and the game's core theme of defying rigid perfection.)*

### Premise
Late on a winter night in 1384, Brother Aldous—an aging, perfectionist master illuminator—collapses in exhaustion beside his life's unfinished masterpiece, *The Codex Mundi*. Two disasters strike the open folio at once:
1. A stray spark from a fallen tallow candle catches the gilded edges of the final chapter, slowly burning inward.
2. From the margins of Aldous's own self-doubt emerges **The Pumice Wraith**—a phantom born of scraping knives and chalky erasure—determined to scrape the unfinished, flawed manuscript back into blank, "pure" vellum.

A single tear from the sleeping monk falls into his dish of cinnabar-red ink, sparking life into **Rubric**, a tiny vermilion sprite. Armed with a fractured brass quill-nib and the ability to swim through calligraphy and fold the book's heavy vellum spreads, Rubric must leap across seven wildly distinct chapters—from playful bestiaries to astronomical clockwork charts—to recover the **Seven Colophons** (the gilded cornerstones that bind a book's meaning) and mend the Codex before the embers consume the final page.

---

## 3. World, Setting, and Atmosphere

### The World: *The Codex Mundi*
The entire game takes place across the open double-page spreads, fold-out diagrams, and scraped under-layers of a colossal medieval encyclopedia resting on a wooden scriptorium desk. The outer edges of the viewport subtly frame the leather bookbinding, stitched spine cords, and warm desk ambience (flickering candlelight, drifting dust motes, faint shadows of a resting quill).

### Environmental Storytelling & Physicality
* **Living Materiality:** Levels are not abstract grids; they are physical sheets of thick calfskin vellum with tooth, grain, stitched repairs, water stains, and gold-leaf sheen.
* **Typography as Architecture:** Sentences written in gothic blackletter form solid ledges and navigable ink-tunnels. Giant illuminated Drop-Cap initials act as multi-story vertical towers. Marginalia vines curl into grapple-ready ladders and bounce-springs.
* **The Shifting Atmosphere:** The emotional temperature of the Codex evolves dramatically from start to finish:
  * **Early Chapters (1–2):** Warm, sunlit amber vellum, playful doodle humor (jousting snails, bagpipe-playing pigs), crisp paper rustles, inviting curiosity.
  * **Middle Chapters (3–5):** Richly pigmented wonder—lush botanical watercolors, deep Prussian-blue ocean charts, and glittering midnight-blue gold-leaf astronomy—increasing in scale and mechanical complexity.
  * **Late Chapters (6–7):** Stark, haunting vulnerability in the scraped-white Palimpsest, erupting into breathless, fiery urgency as glowing amber lace burns inward from the margins in the final chapter.

---

## 4. Main Characters

### Rubric (Protagonist)
* **Visuals:** A small, nimble teardrop-bodied ink spirit in luminous cinnabar red, draped in a folded triangular parchment cowl whose trailing ribbon acts as a dynamic **diegetic Ink Reserve meter** (displaying 3 glowing red beads). Rubric has expressive gold-leaf eyes and carries a brass-tipped **Split Nib** slung across their back.
* **Personality:** Curious, fearless, kinetic, and mischievously expressive. Communicates purely through agile body language, tiny ink-splatter emotes, and melodic quill-scratch chirps. When idling, Rubric doodles tiny pictures on the parchment floor with their toe.
* **Motion Identity:** Leaves faint, drying red brushstroke smears during high-speed jumps and Ink-Bursts; flattens into a gleaming crimson droplet when diving into ink.

### Sir Cochlea (Recurring Ally & Guide)
* **Visuals:** A classic medieval marginalia giant snail wearing a slightly crooked tin helm and a gilded spiral shell adorned with pinned bookmarks.
* **Role:** Rubric's pompous yet deeply loyal companion. He camps at **Bookmark Shrines** (safe hubs and chapter transitions), offering dryly humorous commentary about the Codex's inhabitants, tracking collectibles, and stitching torn pages together so Rubric can fast-travel between chapters.

### The Pumice Wraith / The Eraser (Primary Antagonist)
* **Visuals:** A tall, hollow figure draped in curling white ribbons of scraped parchment shavings, clutching a gleaming curved **Scrape-Knife** and a chalky pumice stone. Where it floats, ink loses color and flakes away into gray dust.
* **Motivation:** The personification of Brother Aldous's paralyzing perfectionism. It is not purely evil—it believes an unfinished, smudged book is a disgrace, and that scraping everything back to clean white vellum is an act of mercy.
* **Gameplay Presence:** Stalks Rubric across multiple chapters, cutting crease lines, erasing wet ink, and serving as the climactic Chapter 6 boss.

### The Cinder-Moth Swarm (Environmental Force & Final Antagonist)
* **Visuals:** A dazzling, terrifying murmuration of golden-orange candle sparks and curled black ash shaped like ornate lace moths.
* **Role:** The living embodiment of the spreading fire from the overturned candle. Appears first as distant charred edges in Chapter 5, grows menacing in Chapter 6, and becomes the relentless force driving the thrilling Chapter 7 finale.

### Brother Aldous (The Unseen Scribe)
* **Presence:** Never directly controlled; felt through subtle environmental cues—a giant shadow drifting across the parchment, gentle sighs heard in the ambient soundscape, and emotional crossed-out marginal notes left behind in the Palimpsest. His unspoken arc from despair to self-forgiveness forms the emotional backbone of the story.

---

## 5. Story and Narrative Progression

Storytelling is **environmental, minimal, and playable**—never interrupting platforming momentum with lengthy unskippable cutscenes.

* **Act I — Breaking the Margin (Chapters 1–2):** Rubric awakens on the opening spread and rescues Sir Cochlea from a tangled vine border. Rubric learns that the Codex's seven Colophons have been scattered and that the Pumice Wraith has begun scraping the book from the back forward. Marginalia creatures cheer Rubric on, treating the red sprite as an outlaw folk hero defying the neat black borders.
* **Act II — Mastering the Craft (Chapters 3–5):** Journeying deeper into Brother Aldous's life's work—botany, cartography, and celestial mechanics—Rubric discovers that the pages are growing more frantic, filled with crossed-out calculations and frantic red corrections. The Wraith makes direct appearances, taunting Rubric by erasing platforms mid-run and whispering in sharp scraped-text captions that *"Only the spotless endures."*
* **Act III — The Beauty of Flaws (Chapter 6):** Rubric enters *The Palimpsest*—a stark, scraped-clean chapter where Aldous abandoned his most personal drafts. By folding blank spaces to reveal ghostly **Under-Script**, Rubric literally climbs Aldous's hidden doubts, grief over failing eyesight, and abandoned sketches. Defeating the Pumice Wraith does not destroy it; instead, Rubric floods its blank cloak with vibrant vermilion ink, transforming erasure into joyful revision.
* **Act IV — The Unbound Finale & Epilogue (Chapter 7 + Epilogue):** The fire reaches the heart of the Codex. With the Wraith's knife now repurposed to cleanly cut burning edges away, Rubric races through the blazing *Apocalypse of Embers*, unites the seven Colophons at the spine, and unleashes a wave of living ink drawn from every chapter's inhabitants to quench the flames. In a serene playable **Epilogue**, dawn breaks over the scriptorium; Brother Aldous wakes, gently turns the miraculous red-and-gold pages, and smiles—finally signing his name in the margin beside Rubric's tiny red footprint.

---

## 6. Core Gameplay Loop

### Micro-Loop (Second-to-Second Room Flow)
1. **Read the Spread:** Upon entering a double-page room, the player immediately spots the golden **Crease Line(s)**, black **Wet Ink** calligraphy paths, hazards, and the exit **Page-Turn Corner**.
2. **Plot the Spatial Interaction:** Mentally mirror geometry across the crease. *If I fold the right page over, that hanging vine meets this ink pool—and if I Blot-Drop on this dry wall first, unfolding will stamp a launchpad across the chasm!*
3. **Execute Kinetic Flow:** Sprint, leap, Ink-Dive through letters, burst out with momentum, tap Fold mid-air to snap a platform under your feet, Crease-Vault off the seam, and Nib-Bounce past a patrolling doodle.
4. **Recover & Chain:** Land cleanly at the exit corner (or an illuminated mini-checkpoint bookmark), triggering a crisp, gratifying **Page-Turn transition** into the next spread.

### Macro-Loop (Chapter-to-Chapter Progression)
1. **Explore a Chapter's Hub Spread:** Meet Sir Cochlea, observe the chapter's new artistic theme, and enter a branching or linear sequence of 12–16 handcrafted spreads.
2. **Learn, Twist, Combine:** Each chapter introduces 1 major mechanic (e.g., Wet-Ink Blotting, Horizontal Folds, Wax Pins, Diagonal Folds, Rotating Volvelles) in safe spaces, escalates it with enemies and timing, and combines it with previously learned tools.
3. **Hunt Optional Marginalia:** Spot secret tucked-away **Gold-Leaf Seals** and **Illuminated Flourishes** requiring clever optional fold-stamps or high-skill aerial Ink-Burst chains.
4. **Confront the Chapter Climax:** Complete a signature boss encounter or high-octane escape sequence to claim the chapter's **Colophon**, unlocking the next section of the Codex.

---

## 7. Player Movement and Platforming Mechanics

Platforming feel is sacred. Every baseline value below represents a specific design target for responsiveness and game feel.

### Baseline Ground & Air Movement
* **Run & Turn:** High initial acceleration (reaches top speed in roughly 80 ms) with crisp deceleration (roughly 60 ms) to prevent slippery landings. Rapidly turning at full speed triggers a tiny red-ink skid curl.
* **Variable Jump:** Short tap produces a crisp low hop (approx. 2.5 tiles high); full hold produces a high arc (approx. 4.5 tiles high). Downward fall gravity is roughly `$1.35\times$` upward jump gravity for a snappy, non-floaty arc, capped at a comfortable terminal velocity.
* **Forgiveness Mechanics (Mandatory):**
  * **Coyote Time:** 100 ms grace period to jump after walking off a ledge.
  * **Jump Buffering:** 120 ms input buffer prior to landing.
  * **Corner Correction:** Up to 4–5 pixels of automatic horizontal nudging if Rubric's head clips the outer corner of a ceiling block during an upward jump.
  * **Apex Hang:** Brief gravity reduction (`$0.75\times$`) near the peak of a jump (vertical velocity near zero) to maximize mid-air steering precision and fold timing.
* **Wall-Slide & Wall-Jump:** Rubric clings smoothly to vertical manuscript borders and solid wooden rulers, sliding down at a controlled speed while leaving a faint red streak. Wall-jumping launches Rubric away at a reliable 45-degree arc with brief horizontal lock (approx. 100 ms) to guarantee clean separation before full air-control resumes.

### Core Signature Verbs

#### 1. Ink-Dive & Ink-Burst
* **Trigger:** Hold the **Dive** input while touching or passing over any surface coated in **Wet Ink** (black calligraphy interiors, ink pools, painted vines, or Blotted Imprints).
* **Behavior Inside Ink:** Rubric melts into a gleaming crimson streak inside the ink layer. Gravity disappears. Rubric moves freely in 360 degrees (8-way or analog) at `$1.6\times$` standard run speed, flowing continuously through connected ink strokes.
* **Ink-Burst (Exit Launch):** Reaching an outer ink boundary while holding Dive—or tapping **Jump** near an ink edge—rockets Rubric out along their movement vector at `$1.85\times$` run speed!
* **Momentum Conservation:** Ink-Burst speed decays smoothly rather than snapping abruptly back to normal run speed, rewarding players who chain consecutive dives from letter to letter across wide gaps.

#### 2. Split-Nib Strike & Pogo Bounce
* **Trigger:** Tap **Nib** (directional: forward, upward, or downward in mid-air).
* **Forward/Upward Flick:** Snips hanging **Binding Threads**, flips brass switches, knocks away lightweight doodle projectiles, and rings brass bells.
* **Downward Nib-Bounce (Pogo):** Striking downward onto wax seals, thorny vines, beetle shells, floating ink-drops, or enemy heads bounces Rubric upward (`$0.85\times$` full jump height) and refreshes mid-air control—essential for aerial chains over hazards.

#### 3. Blot-Drop (Ink Creation)
* **Resource:** Consumes 1 of Rubric's 3 **Ink Pips** (displayed on Rubric's trailing hood ribbon). All 3 Pips recharge instantly upon touching dry ground for 150 ms or submerging in any natural Wet Ink.
* **Behavior:** Pressing **Blot** splashes a generous circular patch (approx. 2.5 tiles wide) of fresh **Wet Ink** onto the surface directly beneath or beside Rubric (if pressed mid-air, Rubric executes a fast downward slam that splatters ink on impact).
* **Purpose:** Converts bare parchment walls or floors into diveable launchpads—and acts as the raw "paint" for **Wet-Ink Blotting** when folding pages!

---

## 8. Distinctive Gameplay Systems

These three interconnected systems define *RUBRIC* and set it apart from every other platformer.

### System A: The Page-Fold (Real-Time Spatial Mirroring)
Every spread contains one or more shimmering gold-thread **Crease Lines**:
* **Chapter 1–2:** Vertical Spine Crease (center of the spread).
* **Chapter 3+:** Horizontal Mid-Page Crease (top folds onto bottom).
* **Chapter 4+:** `$45^\circ$` Diagonal Creases (rotating vertical architecture `$90^\circ$` into horizontal architecture!).
* **Chapter 6–7:** Dual-Crease & Accordion Tri-Fold spreads (selectable via directional tilt + Fold).

**How Folding Works:**
1. Pressing **Fold** folds the opposite half of the active crease over onto Rubric's current half.
2. **Timing & Feel:** A 60 ms tactile anticipation freeze frames the action, followed by a crisp 200 ms animated paper-fold sweep with a rich parchment *thwack* sound. Collision switches cleanly at the midpoint of the fold so inputs feel immediate and predictable.
3. **Ghost-Layer Geometry:** Mirrored platforms, walls, hazards, and entities from the opposite side appear overlaid onto Rubric's active side as **Folded Geometry**—rendered in warm translucent sepia with fine crosshatch lines and a subtle drop-shadow so players *always* know at a glance what belongs to the home side vs. the folded side.
4. **Release / Toggle:** Players can choose hold-to-fold or toggle-to-fold in accessibility settings (default: Toggle, so players can focus on agile jumping without holding down a shoulder button indefinitely).
5. **Crease-Vaulting (Advanced Kinetic Tech):** Standing within 1.5 tiles of a Crease Line and jumping during the 150 ms snap window of folding or unfolding launches Rubric skyward in a high **Crease-Vault** (`$1.4\times$` normal jump height) with a celebratory ribbon of golden dust.
6. **Anti-Crush "Ink-Squirt" Safety Rule:** If folding overlays a solid block directly onto Rubric's position, Rubric is **never** unfairly killed by collision overlap. Instead, Rubric automatically "squirts" out along the shortest open vector (up to 2 tiles) with a comical ink-squeeze pop. If completely surrounded with no legal exit, the fold bounces back immediately with a crisp "Paper-Jam" rustle, keeping Rubric safe.

### System B: Wet-Ink Blotting (Transfer Stamping)
When a page folds, any **Wet Ink** pressed against bare parchment on the opposite side leaves a mirrored **Blotted Imprint** when the page unfolds!
* **Rule:** Natural Wet Ink and Rubric's Blot-Drops both transfer cleanly onto blank parchment across the crease.
* **Duration:** A Blotted Imprint remains fully diveable and solid-edged for **4.0 seconds** after unfolding, visually communicating its remaining time via a receding damp-ink halo that dries into a faint, non-interactive gray sketch.
* **Gameplay Depth:** Players can drop a Blot-Drop on a wall on the left, fold to stamp it onto an unreachable chasm wall on the right, unfold, Ink-Burst into the stamped wall, and chain across a gap that had zero natural platforms!

### System C: Wax Pins (Selective Reality Locking)
Unlocked in Chapter 3, Rubric carries **1 Wax Pin** (upgradable to **2** in Chapter 5).
* **Action:** While a spread is **Folded**, Rubric can stand near a single Folded Object (a bridge, a bounce-mushroom, a lantern, a wind-cherub) and press **Pin** to stamp a crimson wax seal onto it.
* **Effect:** When Rubric **Unfolds** the page, the Wax-Pinned object **stays glued to Rubric's side**, physically detached from its home side until Rubric recalls the pin (single button tap) or leaves the room.
* **Design Impact:** Allows players to assemble custom hybrid layouts—borrowing a Wind-Current from the left page to boost off a Gold-Leaf ramp on the right page.

### System D: Typographic & Material Physics
Every ink color and paper treatment obeys a consistent visual grammar:

| Visual Material | Mechanical Behavior |
| :--- | :--- |
| **Black Gothic Calligraphy** | Solid top ledge + permeable **Wet Ink** interior for Ink-Diving and Blotting. |
| **Vermilion Rubrication** | Bouncy flourishes, healing warmth, and interactive triggers. |
| **24k Gold Leaf** | Superconductive! Boosts Ink-Burst exit velocity by `$1.4\times$`, reflects light beams, and blocks the Eraser's blight. |
| **Crossed-Out / Strikethrough Ink** | Crumble platforms: shake on contact, fall away after 0.6 s, and re-ink themselves after 3.0 s. |
| **Bare Blank Vellum** | Non-diveable dry surface; ideal canvas for receiving **Blot-Drops** and **Blotted Imprints**. |
| **Scraped Palimpsest (Faint Gray)** | Intangible normally; solidifies into climbable Under-Script ONLY when folded under blank space! |

---

## 9. Enemies, Hazards, and Obstacles

Every enemy is drawn straight from historical medieval marginalia and designed to interact directly with **Ink-Diving**, **Nib-Bouncing**, and **Page-Folding**.

### Enemies
1. **Ink-Snail Lancers (Ch. 1+):** Slow, armored patrol snails with lance horns. Indestructible from the front, but their glossy spiral shells serve as reliable **Nib-Bounce** stepping stones. Folding a wall in front of them flips their direction.
2. **Trumpet Hares (Ch. 2+):** Mischievous upright rabbits blowing brass horns that fire rhythmic **Musical Note Projectiles** (which travel along five-line staff tracks!). Folding the page redirects their music notes into cracked wax barriers or turns them into rhythmic Nib-Bounce chains.
3. **Jousting Roosters / Halberdier Mice (Ch. 2+):** Aggressive chargers that dash across flat parchment when they spot Rubric, leaving a temporary trail of **spilled black ink** behind their feet—which Rubric can dive into and weaponize!
4. **Iron-Gall Beetles (Ch. 3+):** Crawling blot-eaters that patrol inside Wet Ink calligraphy! They force Rubric to time Ink-Dives carefully or burst out and Nib-Bounce on their backs to stun them.
5. **Compass Spiders (Ch. 4+):** Mechanical brass dividers that walk along tight arcs, drawing temporary ink circles as they stride. Snipping their central pin with the Split Nib drops them harmlessly.
6. **Astrolabe Cherubs (Ch. 5+):** Floating gilded cherubs that puff rhythmic **Wind Gusts** along straight channels. Can be Wax-Pinned across creases to re-engineer wind tunnels.
7. **Eraser Mites / Chalk-Scrabblers (Ch. 6+):** Pale, twitchy dust-spiders that rapidly eat Blotted Imprints and shrink Wet Ink pools on contact. Must be eliminated with a full-velocity Ink-Burst slam.
8. **Ember-Moths (Ch. 7):** Flitting fiery moths that leave glowing spark trails; safe to Nib-Bounce only during their brief dim-wing cooldown cycle.

### Hazards & Interactive Obstacles
* **Bramble Margins (Thorn Vines):** Razor-sharp drawn thorns lining lethal pits. Can be Nib-Bounced to cross wide gaps!
* **Spilled Acidic Iron-Gall Pools:** Bubbling, corrosive greenish-black ink that dissolves Rubric on contact (distinct from safe rich-black Wet Ink via rising acid bubbles and sickly green outlines).
* **Wax-Sealed Gates:** Heavy crimson doors broken either by ramming them with a Gold-Leaf boosted Ink-Burst or by folding a charging enemy/projectile into them.
* **Binding Threads & Pulleys:** Stitched linen strings suspending heavy parchment platforms or counterweights; snippable with the Split Nib.
* **Charred Edges & Curling Flame (Ch. 7):** Creeping orange lace fire that gradually destroys folded creases 3.0 seconds after use, demanding crisp momentum combos.

---

## 10. Level Progression (Chapter-by-Chapter Breakdown)

Each chapter consists of **12–16 bespoke double-page spreads** (plus 2–3 optional challenge folios), culminating in a major set-piece climax.

### Chapter 1: The Preface of Margins
* **Theme & Palette:** Warm ivory vellum, ebony calligraphy, vermilion drop-caps, emerald vine borders, brass desk rulers.
* **Mechanics Introduced:** Run/jump/wall-kick, **Ink-Dive & Ink-Burst**, **Nib-Bounce**, and the **Vertical Spine Fold**.
* **Distinctive Level Design:** Opens literally inside the giant illuminated letter **"I"** of *"IN PRINCIPIO"*. Spreads teach players to swim through looping serif typography, vault across the central gutter, and fold right-hand footnote staircases onto the left margin.
* **Climax:** **The First Cut**—the Pumice Wraith slices the central binding cord, dropping the entire spread vertically into a thrilling 4-screen climb up an ornate Drop-Cap tower while dodging scraping blade sweeps.

### Chapter 2: The Bestiary of Fools
* **Theme & Palette:** Ochre washes, cobalt margins, lively whimsical creatures (cats playing fiddles, rabbits hunting knights, mythical beasts).
* **Mechanics Introduced:** **Blot-Drop**, **Wet-Ink Blotting**, and enemy-fold interactions.
* **Distinctive Level Design:** Spreads feature deliberate "unfinished blank zones" where Brother Aldous only inked half a drawing (e.g., half a dragon's wings, half a castle bridge). Players must fold the inked half over, stamp wet blots onto the bare vellum, and surf across the drying imprint before it fades.
* **Boss Climax — *The Chimera of Misprints*:** A colossal beast stitched across both pages (Lion's head on the left, Serpent's tail on the right). It attacks simultaneously across the spine; players fold the spread to align its flaming ink-breaths into diveable lanes and strike its vulnerable crimson seals.

### Chapter 3: The Herbal of Stained Glass
* **Theme & Palette:** Lush botanical greens, translucent watercolor petals, golden pollen shafts, glistening morning dewdrops.
* **Mechanics Introduced:** **Horizontal Crease Folds** (top-to-bottom inversion), **Wax Pins** (1 pin), and sunlight-reactive **Bloom Vines**.
* **Distinctive Level Design:** Vertical canopy spreads where dense roots hang from the top half and bare earth sits below. Folding top onto bottom turns ceiling roots into mossy walkways, while Wax-Pinning a Dewdrop Sun-Lens focuses light onto dormant buds to bloom mid-air bounce blossoms.
* **Climax — *The Spilled Pigment Surge*:** A tipped jar of emerald watercolor floods upward from the bottom margin! Rubric must ascend an 8-spread vertical conservatory using rapid horizontal Crease-Vaults and mid-air Wax Pins to outpace the soaking tide.

### Chapter 4: The Atlas of Folded Seas
* **Theme & Palette:** Weathered sepia cartography, Prussian-blue waves, crisscrossing rhumb lines, ornate compass roses, sea-monster illustrations.
* **Mechanics Introduced:** **`$45^\circ$` Diagonal Creases** (converting vertical features into horizontal ones and vice versa) and **Wind-Rose Currents**.
* **Distinctive Level Design:** A mind-bending shift in spatial intuition! Vertical waterfalls of black ink pour down the left cliffs; folding diagonally transforms them into roaring horizontal ink highways. Later spreads feature giant rotating **Compass Needles** that actively rotate the angle of the crease line!
* **Boss Climax — *Leviathan of the Uncharted Edge*:** A colossal engraved sea-serpent coiled along the margin warning *"HIC SVNT DRACONES."* Rubric folds diagonal wind currents to deflect harpoon-quills, then Ink-Dives directly *into* the Leviathan's sinuous inked body, riding the moving beast across the open sea to shatter its brass-ringed collar.

### Chapter 5: The Horologium of Gold Leaf
* **Theme & Palette:** Deep midnight ultramarine vellum, shimmering embossed 24k gold leaf, brass astrolabe dials, celestial constellations.
* **Mechanics Introduced:** **Rotating Paper Volvelles** (interactive spinning parchment wheels), **Gold-Leaf Superconductors** (`$1.4\times$` Ink-Burst speed), and a **2nd Wax Pin**.
* **Distinctive Level Design:** High-speed kinetic artistry! Striking brass tabs spins massive concentric star-wheels, aligning golden calligraphy arcs. Folding a spinning wheel onto a static constellation creates overlapping kinetic gears that launch Rubric through breathtaking 6-to-8-chain aerial Ink-Burst sequences across the night sky.
* **Climax — *The Great Astrolabe*:** A rhythmic precision gauntlet synced to an audible 4/4 astronomical chime, where rotating gilded rings lock into alignment on every fourth beat—demanding bold Gold-Leaf speed chains and double Wax-Pin engineering.

### Chapter 6: The Palimpsest
* **Theme & Palette:** Stark bone-white scraped vellum, ghost-gray erased sketches, jagged charcoal scratch marks, floating chalk dust. Minimalist, eerie, deeply emotional.
* **Mechanics Introduced:** **Under-Script Echoes** (hidden erased platforms revealed *only* when folded beneath blank space), **Eraser Blight**, and **Dual-Crease Spreads** (both vertical and horizontal creases in one room!).
* **Distinctive Level Design:** Every spread looks deceptively barren until Rubric begins folding, uncovering Brother Aldous's hidden earlier drawings and poignant crossed-out diary margins. The Pumice Wraith actively prowls several spreads, forcing Rubric to use Blot-Drops and Under-Script routes to outmaneuver its scraping sweeps.
* **Boss Climax — *The Pumice Wraith*:** A thrilling 3-phase duel across a tri-fold accordion spread. The Wraith slashes crease lines (forcing Rubric to switch axes) and scrapes away floor ink. Rubric must reveal hidden Under-Script traps, Wax-Pin the Wraith's own reflected knife-waves, and saturate the Wraith with vivid red Ink-Bursts until its stark white shroud blooms with radiant vermilion patterns.

### Chapter 7: The Apocalypse of Embers
* **Theme & Palette:** Scorched amber, molten gold, charred obsidian lace edges, glowing orange embers rising like snow, dramatic curling smoke.
* **Mechanics Introduced:** **Singeing Creases** (creases ignite upon folding and burn out after 3.0 s) and **Thermal Ash Updrafts**; full synthesis of *all* prior mechanics.
* **Distinctive Level Design:** The ultimate test of mastery. Spreads dynamically curl and singe at the borders, blending Gold-Leaf speed boosts, diagonal waterfall folds, rotating burning volvelles, and rapid Wet-Ink Blotting chains. Allies from earlier chapters—Sir Cochlea, Trumpet Hares, and even the redeemed Wraith—appear in the margins lending crucial assists!
* **Final Climax — *The Binding of the Codex*:** A joyous, heart-pounding multi-stage ascent and confrontation with the **Cinder-Moth Swarm** across the tearing spine of the book. Rubric stitches the Seven Colophons across the central gutter, triggering a tidal wave of colorful ink from every chapter that sweeps across the pages, extinguishing the blaze.

### Playable Epilogue: The Completed Margin
* **Gameplay:** Zero hazards, gentle sunlit warmth. Rubric hops peacefully along Brother Aldous's newly completed dedication page as the giant quill finishes signing the bottom corner—leaving one tiny open space for Rubric to jump and stamp a proud red ink-heart beside the monk's signature.

---

## 11. Difficulty Progression

Difficulty scales cleanly along three axes: **Spatial Complexity**, **Kinetic Tempo**, and **Mechanic Synthesis**—never through unfair blind leaps or sluggish trial-and-error.

* **Instant Respawn Philosophy:** Dying (to thorns, acid ink, fire, or bottomless desk drops) plays a snappy 350 ms "ink-dissolve" transition and immediately restores Rubric to the current spread's entrance or mid-spread **Ribbon Checkpoint** with zero loading screen.
* **Escalation Curve:**
  * **Ch. 1–2 (Foundation):** Forgiving room lengths (10–20 seconds per spread), generous safe landing zones, single vertical creases, clear visual signposting where matching fold silhouettes align.
  * **Ch. 3–4 (Spatial Twist):** Introduces axis transformations (horizontal & `$45^\circ$` diagonal folds) and persistent resource management (Wax Pins). Spreads lengthen to 20–35 seconds with mid-spread Ribbon Checkpoints.
  * **Ch. 5–6 (Mastery & Tension):** High-speed Gold-Leaf aerial chains, active boss pursuit, dual-crease decisions, and tighter Wet-Ink Blotting decay windows.
  * **Ch. 7 (Crescendo):** Full synthesis of every verb under exciting dynamic pressure (singeing creases), balanced with generous checkpoints so high difficulty feels exhilarating rather than frustrating.
* **Optional Mastery Tier:** Collecting optional **Gold-Leaf Seals** and beating **Marginalia Trials** (hidden challenge spreads) pushes players to master advanced tech like Crease-Vault chaining, double-blotting across dual creases, and pogo-cancelled Ink-Bursts.
* **Built-In Assist Options (The Scribe's Aids):** Accessible anytime without locking story progression—includes game speed slider (`$60\%$`–`$100\%$`), extended Blotted Imprint duration (`$2\times$`), extra Ink Pips (5 instead of 3), and invincibility toggle—ensuring every player can finish the story while preserving the intended thrilling baseline challenge.

---

## 12. Visual and Artistic Direction

### Signature Aesthetic: "Illuminated Kinetic Craft"
*RUBRIC* must look like a real medieval manuscript miraculously brought to life with the fluid animation smear and punch of hand-drawn 2D animation.

* **Layered Physical Presentation:**
  * **Base Layer:** High-resolution tactile vellum/parchment texture with subtle fiber grain, warm vignette, and a faint central book-spine shadow crease.
  * **Ink & Illustration Layer:** Crisp, bold hand-inked linework with subtle pigment pooling at the edges (simulating real wet ink drying slightly darker at its borders).
  * **Gilding Layer:** Subtle dynamic specular sheen on all Gold Leaf elements—glistening warmly as Rubric moves past or as a page folds and catches the candle's angle!
  * **Foreground Framing:** Subtle dark wooden desk edge and curled page corners framing the outer perimeter, reinforcing the miniature physical scale without obstructing gameplay visibility.
* **Unmistakable Visual Readability (Critical Rule):**
  * **Active Home Geometry:** Crisp, opaque inks (`$100\%$` saturation).
  * **Folded Ghost Geometry:** Translucent warm sepia (`$65\%$` opacity) with delicate angled crosshatching and a lifted paper-edge drop shadow.
  * **Blotted Imprints:** Rich dark charcoal ink surrounded by a pulsing, receding damp-watermark ring that clearly telegraphs the remaining 4-second timer.
  * **Rubric's Silhouette:** Vibrant, high-contrast cinnabar red (`#E63222`) with a glowing gold eye accent—never used as background noise—so the player's eye locks onto Rubric instantly even during chaotic multi-fold chains.
* **Animation & Game Feel ("Juice"):**
  * Squash-and-stretch droplet physics on every jump, landing, and Ink-Burst.
  * Page folds render as an actual sweeping **2.5D curved sheet turn** with dynamic shadow casting across the underlying spread before snapping crisply flat.
  * Tiny splatters of vermilion ink linger briefly on parchment surfaces where Rubric lands or dashes, gradually drying and fading so every run leaves a faint, poetic trace of your path!

---

## 13. Audio and Music Direction

### Musical Identity: "Acoustic Medieval meets Rhythmic Modern Indie"
The score blends authentic period instruments—**hurdy-gurdy, harp, lute, recorder, viola da gamba, hand percussion, and delicate liturgical choir**—with crisp, contemporary rhythmic drive and dynamic interactive layering.

* **Dynamic Musical Layering:**
  * **Idle / Exploring:** Warm plucked harp and gentle lute chords.
  * **Folded State Filter:** Folding a page shifts the music smoothly into a warm, intimate **paper-muted resonant mix** (adding a subtle harmonic counter-melody on bowed strings or celesta) so you literally *hear* the spatial shift!
  * **Ink-Dive Submersion:** Entering Wet Ink applies a lush, fluid low-pass shimmer with bubbly bowed-glass harmonics, bursting back into crisp full-spectrum percussion upon Ink-Burst!
* **Chapter Musical Arc:**
  * *Ch. 1–2:* Lively, playful 6/8 jig rhythms with cheeky bassoon and plucked strings.
  * *Ch. 3–4:* Flowing watercolor harp arpeggios and sweeping nautical sea-shanty swells on fiddle and frame drum.
  * *Ch. 5:* Mesmerizing clockwork polyrhythms—ticking hammered dulcimer, celestial bells, and soaring brass.
  * *Ch. 6:* Sparse, haunting solo cello and whispered glass harmonica, swelling into fierce, slashing violin ostinatos during the Wraith duel.
  * *Ch. 7:* Thunderous frame drums, blistering hurdy-gurdy drones, and triumphant choral reprises of earlier chapter motifs.

### Foley & Sound Design (Tactile ASMR)
* **Paper & Parchment:** Real crisp vellum rustles, taut paper snaps on Page-Folds, a resonant springy *thwump* on Crease-Vaults, and gentle page-turn sweeps between spreads.
* **Ink & Quills:** Wet liquid splashes on Ink-Dive, pressurized brushstroke *whooshes* on Ink-Burst, metallic brass *tinks* on Split-Nib pogo hits, and soft scratching quill nibs when marginalia text writes itself.
* **The Eraser:** Unsettling dry chalk-on-vellum scraping sounds that immediately communicate danger before the Wraith even appears onscreen.

---

## 14. Interface and User Experience

### Diegetic-First HUD Philosophy
The screen should feel like an unobstructed illustrated page—**zero cluttered health bars or generic floating boxes**.

* **Ink Reserve (3 Pips):** Displayed directly on Rubric's trailing parchment hood ribbon as 3 glowing vermilion beads (plus an optional subtle radial arc near Rubric when spending/recharging ink).
* **Active Wax Pins:** Small crimson wax-seal icons nestled organically into the bottom-left parchment corner border (glowing brightly when available; linked by a faint dotted red thread toward the pinned object when placed).
* **Fold Preview Indicator:** Holding a light "Peek" button (or glancing at the subtle faint watermark ghosting along the golden Crease Line) gently previews where key interactive objects on the opposite page will land—eliminating guesswork without cluttering the spread!
* **Chapter Map (The Table of Contents):** Pausing smoothly closes the Codex or flips to an illustrated **Table of Contents** spread showing every chapter, collected Gold-Leaf Seals, Ribbon Checkpoints, and Sir Cochlea's hand-drawn completion notes.
* **Menus & Settings:** Presented as crisp illuminated pages with red-ink selection flourishes and authentic page-flip animations. Includes full button remapping, fold-mode toggle (Hold vs. Toggle), colorblind-safe ink pattern overlays (distinct texture patterns for Wet Ink, Acid Ink, and Vermilion), and the Scribe's Aids assist menu.

---

## 15. Collectibles, Rewards, and Progression Systems

### Primary Progression
* **The Seven Colophons:** Major story milestones earned at each chapter's climax, visually illuminating the Codex's central binding spine and unlocking the next chapter.
* **Tool & Ability Unlocks (Organic Narrative Pacing):**
  * *Start:* Run, Jump, Wall-Jump, Ink-Dive/Burst, Nib-Bounce, Vertical Fold.
  * *Ch. 2:* Blot-Drop & Wet-Ink Blotting.
  * *Ch. 3:* Horizontal Folds & Wax Pin #1.
  * *Ch. 4:* Diagonal `$45^\circ$` Folds.
  * *Ch. 5:* Wax Pin #2 & Gold-Leaf Overdrive mastery.
  * *Ch. 6:* Under-Script Folding & Dual-Crease control.

### Optional Collectibles & Meaningful Rewards
1. **Gold-Leaf Seals (35 Total — 5 per Chapter):** Hidden in clever side pockets or high-skill aerial routes. Collecting Seals doesn't just pad a counter—every 5 Seals unlocks an **Illuminated Gallery Entry** (Sir Cochlea's hilarious marginalia dossiers & lore sketches) AND unlocks one of **7 Secret "Apocrypha" Challenge Spreads** (ultra-creative bonus gauntlets).
2. **Pigment Vials (7 Hidden Across the Codex):** Rare historical pigments tucked away in secret folded rooms (e.g., *Lapis Lazuli*, *Verdigris*, *Tyrian Purple*, *Burnished Gold*, *Charcoal Sepia*). Unlocking a Pigment Vial lets players customize Rubric's ink color and trail flourish at any Bookmark Shrine!
3. **Marginalia Scribbles (Speedrun & Mastery Medals):** Completing a chapter without using Assist Mode—or beating par completion times—stamps a gilded **Master Illuminator Seal** onto that chapter's Table of Contents entry, awarding bragging rights and unlocking an optional **Speedrun Ink-Timer** overlay.

---

## 16. Major Gameplay Moments That Make the Game Memorable

These are the unforgettable watercooler moments the entire team should build toward:

1. **The Opening Drop-Cap Dive (Chapter 1):** Five minutes into the game, Rubric dives straight into the giant ornate letter *"I"* of *"IN PRINCIPIO,"* bursts upward through the golden serifs, and realizes the *entire written story* is physically playable terrain.
2. **The First Wet-Ink Bridge Stamp (Chapter 2):** Facing an impossibly wide blank gap, the player drops a Blot-Drop on the left wall, folds the page, unfolds, sees the mirrored black smear clinging to the far void, and chains a breathtaking Ink-Burst across empty space.
3. **The Diagonal Waterfall Flip (Chapter 4):** Standing before a towering vertical cascade of black ink, the player triggers a `$45^\circ$` diagonal crease—watching the waterfall smoothly rotate sideways into a horizontal ink bullet-train they ride at blistering speed across the sea chart.
4. **Riding the Engraved Leviathan (Chapter 4 Boss):** Diving directly *inside* the sweeping black ink lines of a colossal moving sea serpent, surfing along its twisting spine while folding storm winds overhead.
5. **The Zodiac Speed-Chain (Chapter 5):** Spinning two concentric golden Volvelles into alignment and launching into an unbroken, musical 8-stage Gold-Leaf Ink-Burst across a glittering midnight sky without touching dry ground once.
6. **Reading Brother Aldous's Hidden Doubt (Chapter 6):** Folding an empty white room in *The Palimpsest* and suddenly watching faint, trembling crossed-out confessions materialize into solid platforms—turning an emotional narrative reveal into the literal path forward.
7. **The Ink-Tide Finale & Signed Margin (Chapter 7 + Epilogue):** Stitching the final burning spine together as living rabbits, snails, vines, and star-wheels pour out of the margins to help quench the fire—followed by the hushed, radiant dawn Epilogue where Rubric leaves one tiny crimson mark beside Brother Aldous's signature.

---

## 17. Essential Features vs. Optional Enhancements

To protect production focus while preserving the game's soul, features are prioritized into three clear tiers.

### Tier 1: Essential Core (Non-Negotiable for MVP & Release)
* Responsive, rock-solid platforming controller (variable jump, coyote time, jump buffering, corner correction, wall-jump, Nib-Bounce).
* **Ink-Dive & Ink-Burst** fluid swimming and directional launch system.
* **Page-Fold** system supporting Vertical, Horizontal, and `$45^\circ$` Diagonal creases with clean Ghost-Layer rendering and the **Anti-Crush Ink-Squirt** safety rule.
* **Blot-Drop** and **Wet-Ink Blotting** (4-second drying mirror-imprints).
* **Wax Pin** object-locking mechanic (1–2 pins).
* Full 7-chapter campaign arc (even if initial vertical slices start with Ch. 1–2, architecture must support all 7 chapter mechanics cleanly) plus playable Epilogue.
* Distinct enemy roster interacting with folds and ink, plus signature climactic bosses/escapes.
* Tactile parchment-and-ink visual identity, clear visual distinction between Home / Folded / Blotted layers, and crisp diegetic HUD.
* Dynamic adaptive audio (including Folded/Submerged audio filtering) and tactile paper/ink foley.
* Instant room respawns, Ribbon Checkpoints, and Scribe's Aids accessibility suite.

### Tier 2: High-Impact Polish (Strongly Recommended for Full Release)
* **2.5D curved page-turn fold animation** with real-time cast shadows across the underlying parchment.
* Persistent drying red-ink footsteps/splatter traces left behind as Rubric runs across a spread.
* **Rotating Paper Volvelles** with smoothly interpolated curved collision in Chapter 5.
* **Dual-Crease / Accordion Tri-Fold** spreads in Chapters 6–7.
* Full suite of 35 Gold-Leaf Seals, 7 Pigment Vials, and Sir Cochlea's Illustrated Gallery.
* Dynamic metallic sheen shader on 24k Gold Leaf that reacts to Rubric's movement and fold angle.

### Tier 3: Optional Stretch Enhancements (Post-Core Polish)
* 7 Secret "Apocrypha" ultra-hard bonus spreads.
* Built-in Speedrun Timer, chapter par medals, and ghost-ink replay race mode.
* Interactive "Margin Doodle" sandbox mode where players can stamp their own folds and calligraphy spreads.
* Additional Pigment Vial visual flourishes (e.g., sparkle trails, calligraphy-pen ribbons).

---

## 18. Technical and Creative Risks for the Technical Architect

The following challenges are inherent to *RUBRIC*'s ambitious vision. Rather than simplifying them away, the Technical Architect must design deliberate, rock-solid solutions for each:

### Risk 1: Page-Fold Collision & Anti-Softlock Resolution
* **The Challenge:** Mirroring an entire half-level of solid geometry onto the player's side in real time creates inevitable geometric overlaps—solid blocks landing on Rubric, overlapping enemies, or moving platforms colliding mid-fold.
* **Intended Behavior:**
  * Folding uses a deterministic geometric reflection transform across the crease axis (vertical `$x = x_0$`, horizontal `$y = y_0$`, or diagonal `$y - y_0 = \pm(x - x_0)$`).
  * **Player Overlap ("Ink-Squirt"):** Compute the minimum penetration vector out of newly overlaid solid tiles (up to a 2-tile radius). Smoothly pop Rubric to the nearest open space with an elastic ink-splatter effect. If no valid space exists within 2 tiles, immediately cancel/rebound the fold with a "Paper-Jam" audio/visual cue so the player is *never* crushed or trapped inside walls.
  * **Entity Overlap:** Folded enemies only interact with Rubric and explicitly tagged interactive objects (like Cracked Wax Walls), ignoring static background collisions from the opposite side unless designed as solid stop-blocks.

### Risk 2: Reconciling 2.5D Fold Visuals with Crisp 2D Gameplay Timing
* **The Challenge:** A gorgeous sweeping 2.5D paper-turn animation takes ~200–250 ms, which can feel sluggish if physics waits too long—or confusing if hitboxes teleport before the visuals catch up.
* **Intended Behavior:** Use a brief 60 ms anticipation freeze + a brisk 180–200 ms eased visual page-turn sweep. Activate the reflected collision layer at roughly 50% animation progress (around 100 ms), paired with an immediate crisp ghost-outline snap at the start of the input so skilled players can time mid-air folds intuitively without sluggish input latency.

### Risk 3: Arbitrary-Shape Wet Ink Masking, Swimming & Blotting
* **The Challenge:** Rubric must smoothly swim inside irregular organic calligraphy shapes, splash new circular Blot-Drops that seamlessly merge with existing Wet Ink, and accurately stamp mirrored Wet Ink shapes onto dry parchment when unfolding!
* **Intended Behavior:** Represent Wet Ink as a unified spatial mask/field (e.g., an offscreen ink-layer mask or signed-distance/grid representation per spread) separate from rigid tile collision.
  * Static calligraphy writes permanently into the room's base Ink Field.
  * Rubric's Blot-Drops stamp additive circular ink volumes into the dynamic Ink Field.
  * Unfolding copies intersecting Wet Ink pixels/cells from the folded region across the reflection axis into a timed **Blotted Ink Field** (with a 4.0-second per-stamp decay timer).
  * Ink-Dive movement queries the combined Ink Field gradient/normal to cleanly detect boundaries and compute accurate **Ink-Burst** exit vectors—making swimming through ornate gothic letters feel effortless and glitch-free.

### Risk 4: Visual Clarity During Overlapping Folds
* **The Challenge:** Overlaying two dense, richly illustrated medieval pages on top of each other risks turning into unreadable visual clutter.
* **Intended Behavior:** Enforce a strict rendering hierarchy and contrast budget:
  * Decorative marginalia and background flourishes desaturate and drop to `$20\%$` opacity on the folded layer; **only** mechanically interactive geometry (platforms, Wet Ink, hazards, switches, enemies) transfers crisply at `$65\%$` sepia-crosshatched opacity.
  * Rubric's vibrant vermilion red and gold eyes always render on the topmost foreground layer with a subtle pale halo whenever intersecting dark ink or folded geometry.

### Risk 5: Rotating Volvelles & `$45^\circ$` Diagonal Coordinate Math
* **The Challenge:** Diagonal folds rotate vertical gravity-aligned assets by `$90^\circ$` (walls become floors; one-way platforms change orientation), and Chapter 5's rotating Volvelles require moving circular platforms and rotating Wet Ink arcs.
* **Intended Behavior:**
  * Clearly define platform edge rules under diagonal reflection: solid 4-sided blocks remain 4-sided; one-way ledges explicitly transform into climbable wall-jump walls when rotated `$90^\circ$` (clearly telegraphed by directional vine arrows along their surface!).
  * Volvelles rotate in discrete, readable angular snaps (`$45^\circ$` or `$90^\circ$` increments over a smooth 0.35 s ease) rather than continuous arbitrary angles during early encounters, keeping collision and ink-mask transforms clean, predictable, and deterministic.

### Risk 6: Scope Management & Modular Level Authoring
* **The Challenge:** Seven full chapters of bespoke double-page spreads represent substantial content creation.
* **Intended Behavior:** The Technical Architect should design a clean, data-driven **Spread Definition & Level Editor pipeline** where designers can paint base tiles, Wet Ink masks, Crease Lines, decorative flourishes, and entity triggers rapidly, and test Fold/Blot interactions live—ensuring every chapter can be authored, playtested, and polished efficiently without hardcoding individual rooms.

---

*End of Stage 1 Game Design Document — Ready for Stage 2: Technical Architecture Handoff.*