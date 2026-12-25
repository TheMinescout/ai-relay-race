// All tunable constants live here. Units: pixels, seconds. 1 tile = 32 px.
// Design targets come straight from the GDD (section 7 / 8); comments cite them.

export const TILE = 32;
export const VIEW_W = 1024;           // logical canvas: 32 x 18 tiles = exactly one spread
export const VIEW_H = 576;
export const STEP = 1 / 120;          // fixed simulation step

// Tile ids (see src/world/level.js for the ASCII legend)
export const T = {
  EMPTY: 0,
  SOLID: 1,      // vellum block
  GOLD: 2,       // gold leaf (solid, boosts Ink-Burst)
  ONEWAY: 3,     // vine ledge (land from above, jump up through)
  THORN: 4,      // bramble margin (lethal, pogo-able)
  ACID: 5,       // spilled iron-gall (lethal)
  INKSOLID: 6,   // blackletter calligraphy: solid top + wet ink interior
  RULER: 7,      // brass ruler (solid)
  PAPER: 8,      // the lifted half of a folded page (runtime only)
  UNDERS: 9,     // palimpsest under-script: intangible until the page is folded
  CHAR: 10,      // charred, burning parchment (solid + lethal)
  CRUMBLE: 11,   // strikethrough ink: shakes 0.6s on contact, falls, re-inks after 3s
};
export const isSolidTile = (t) => t === 1 || t === 2 || t === 6 || t === 7 || t === 8 || t === 10 || t === 11;
export const isHazardTile = (t) => t === 4 || t === 5 || t === 10;
export const isInkTile = (t) => t === 6;

// Ink field resolution: 4x4 cells per tile (8 px cells)
export const CELLS_PER_TILE = 4;
export const INK_CELL = TILE / CELLS_PER_TILE;

const JUMP_V = 740;
export const PHYS = {
  // Run: top speed in ~80 ms, stop in ~60 ms
  RUN: 280, RUN_ACCEL: 280 / 0.08, RUN_DECEL: 280 / 0.06,
  AIR_ACCEL: 2900, AIR_TURN: 3600, AIR_DECEL: 1500,
  OVERSPEED_DECAY: 3.0,               // 1/s: Ink-Burst speed bleeds off smoothly, never snaps
  // Jump: hold ~4.5 tiles, tap ~2.5 tiles; fall gravity 1.35x
  JUMP_V, JUMP_CUT: 540, GRAV_UP: 1900, GRAV_DOWN: 1900 * 1.35, TERM: 900,
  APEX_V: 90, APEX_MULT: 0.75,        // apex hang
  COYOTE: 0.10, BUFFER: 0.12, CORNER: 5,
  WALL_SLIDE: 90, WALL_JUMP_VX: 300, WALL_JUMP_VY: 600, WALL_LOCK: 0.10, WALL_COYOTE: 0.08,
  // Ink
  DIVE_SPEED: 280 * 1.6, DIVE_ACCEL: 4200, BURST: 280 * 1.85, GOLD_MULT: 1.4,
  BURST_FLOAT: 0.14, DIVE_LOCK: 0.10,
  // Nib / pogo
  NIB_TIME: 0.20, NIB_CD: 0.18, NIB_REACH: 52, POGO_V: JUMP_V * Math.sqrt(0.85),
  // Blot
  BLOT_R: 40, SLAM_V: 880, PIPS: 3, PIPS_ASSIST: 5, PIP_REFILL_GROUND: 0.15,
  // Crease vault: 1.4x jump height
  VAULT_V: JUMP_V * Math.sqrt(1.4), VAULT_DIST: 48,
  // Bounce blossoms
  BOUNCE_V: JUMP_V * 1.08,
  // Damage / respawn
  DEATH_TIME: 0.35,
};

export const FOLD = {
  ANTICIPATE: 0.06,     // freeze-frame before the sweep
  SWEEP: 0.20,          // visual page turn
  SWITCH: 0.10,         // collision flips at 50% of the sweep
  VAULT_WINDOW: 0.15,   // jump within this long after the switch => Crease-Vault
  SQUIRT_RADIUS: 64,    // 2 tiles
  IMPRINT_TIME: 4.0,
  JAM: 0.18,
  PIN_RANGE: 96,
  SINGE_TIME: 3.0,      // Chapter 7: a singeing crease burns out after 3 s
  SINGE_WARN: 0.8,
};

export const COLORS = {
  vellum: '#eadcb0', vellumDark: '#d8c48c', ebony: '#1b1410', umber: '#5e4430',
  vermilion: '#e63222', gold: '#d9a82b', emerald: '#2f6b4a', brass: '#b98a2e',
  sepia: '#8a6a3c', acid: '#4f7d2a',
};

// Per-chapter art direction. Kept here so renderer, menus and chapter cards agree.
export const CHAPTER_ART = {
  1: {
    name: 'The Preface of Margins', palette: 'preface',
    paper: '#f0e2b8', paper2: '#dcc78e', ink: '#1d1611', accent: '#e63222', accent2: '#2f6b4a',
    gold: '#d9a82b', glow: '#ffe6a3', vignette: '#5a4526', sky: null,
  },
  2: {
    name: 'The Bestiary of Fools', palette: 'bestiary',
    paper: '#ecd9a6', paper2: '#d2b276', ink: '#231a12', accent: '#c9621e', accent2: '#2a4c8a',
    gold: '#d9a82b', glow: '#ffe0a0', vignette: '#5b3f22', sky: null,
  },
  3: {
    name: 'The Herbal of Stained Glass', palette: 'herbal',
    paper: '#e7e8c4', paper2: '#c3cf9a', ink: '#18251a', accent: '#2f8f57', accent2: '#8f3f7a',
    gold: '#d9b02b', glow: '#f4ffce', vignette: '#2c4a2e', sky: null,
  },
  4: {
    name: 'The Atlas of Folded Seas', palette: 'atlas',
    paper: '#e6d6ae', paper2: '#c4ab7c', ink: '#171c2a', accent: '#1d4f8f', accent2: '#8a5a2a',
    gold: '#d9a82b', glow: '#ffe8b0', vignette: '#2a3a52', sky: null,
  },
  5: {
    name: 'The Horologium of Gold Leaf', palette: 'horologium',
    paper: '#26324f', paper2: '#151d33', ink: '#e9d9a8', accent: '#e8c04a', accent2: '#7fb4d8',
    gold: '#f0c64e', glow: '#ffe9a8', vignette: '#080d18', sky: '#0b1226',
  },
  6: {
    name: 'The Palimpsest', palette: 'palimpsest',
    paper: '#efece2', paper2: '#d4d0c4', ink: '#3a3a3a', accent: '#7a7a7a', accent2: '#b04a3a',
    gold: '#b8a76a', glow: '#f7f4e8', vignette: '#4a4842', sky: null,
  },
  7: {
    name: 'The Apocalypse of Embers', palette: 'embers',
    paper: '#3a2318', paper2: '#24130c', ink: '#f0c47a', accent: '#ff6a1e', accent2: '#ffd24a',
    gold: '#ffb43c', glow: '#ff9a3c', vignette: '#120704', sky: '#1c0b06',
  },
  8: {
    name: 'The Completed Margin', palette: 'epilogue',
    paper: '#f6ead0', paper2: '#e8d3a8', ink: '#3b2a1e', accent: '#e63222', accent2: '#d9a82b',
    gold: '#e0b544', glow: '#fff4d6', vignette: '#6a5232', sky: '#ffe9c0',
  },
};
