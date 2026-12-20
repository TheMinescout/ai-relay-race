// All tunable constants live here. Units: pixels, seconds. 1 tile = 32 px.
// Design targets come straight from the GDD (section 7 / 8); comments cite them.

export const TILE = 32;
export const VIEW_W = 1024;           // logical canvas: 32 x 18 tiles = exactly one page
export const VIEW_H = 576;
export const STEP = 1 / 120;          // fixed simulation step

// Tile ids (see levels/README in docs/ARCHITECTURE.md for the ASCII legend)
export const T = { EMPTY: 0, SOLID: 1, GOLD: 2, ONEWAY: 3, THORN: 4, ACID: 5, INKSOLID: 6, RULER: 7, PAPER: 8 };
// PAPER = the lifted half of a folded page: an impassable paper wall (never appears in level data)
export const isSolidTile = (t) => t === 1 || t === 2 || t === 6 || t === 7 || t === 8;
export const isHazardTile = (t) => t === 4 || t === 5;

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
  NIB_TIME: 0.12, NIB_CD: 0.26, NIB_REACH: 28, POGO_V: JUMP_V * Math.sqrt(0.85),
  // Blot
  BLOT_R: 40, SLAM_V: 880, PIPS: 3, PIPS_ASSIST: 5, PIP_REFILL_GROUND: 0.15,
  // Crease vault: 1.4x jump height
  VAULT_V: JUMP_V * Math.sqrt(1.4), VAULT_DIST: 48,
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
};

export const COLORS = {
  vellum: '#eadcb0', vellumDark: '#d8c48c', ebony: '#1b1410', umber: '#5e4430',
  vermilion: '#e63222', gold: '#d9a82b', emerald: '#2f6b4a', brass: '#b98a2e',
  sepia: '#8a6a3c', acid: '#4f7d2a',
};
