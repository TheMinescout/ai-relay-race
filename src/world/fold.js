// Page-fold geometry + fold state machine.
//
// A Crease is an infinite line through a tile-aligned point. Folding reflects the "lifted" half across it.
// Because crease points are tile corners, reflection of a tile / 8px ink cell is EXACT on the grid for all
// four axes: 'v' (x=x0), 'h' (y=y0), 'd1' (y-y0 = x-x0), 'd2' (y-y0 = -(x-x0)).
// Everything above this file (collision, ink, rendering) is axis-agnostic and only calls these methods.
import { TILE, FOLD } from '../core/config.js';

export class Crease {
  constructor(axis = 'v', x = 0, y = 0) {
    this.axis = axis; this.x = x; this.y = y; this.px = x * TILE; this.py = y * TILE;
    const r = Math.SQRT1_2;
    // Unit normal pointing into side 1
    this.n = axis === 'v' ? [1, 0] : axis === 'h' ? [0, 1] : axis === 'd1' ? [-r, r] : [r, r];
  }
  /** 0 or 1. Ties on a diagonal go to side 0. */
  sideOfPx(x, y) {
    const { px, py } = this;
    switch (this.axis) {
      case 'v': return x >= px ? 1 : 0;
      case 'h': return y >= py ? 1 : 0;
      case 'd1': return (y - py) - (x - px) > 0 ? 1 : 0;
      default: return (y - py) + (x - px) > 0 ? 1 : 0;
    }
  }
  sideOfTile(tx, ty) { return this.sideOfPx((tx + 0.5) * TILE, (ty + 0.5) * TILE); }
  reflectPx(x, y) {
    const { px, py } = this;
    switch (this.axis) {
      case 'v': return [2 * px - x, y];
      case 'h': return [x, 2 * py - y];
      case 'd1': return [y - py + px, x - px + py];
      default: return [-(y - py) + px, -(x - px) + py];
    }
  }
  reflectTile(tx, ty) {
    const [x, y] = this.reflectPx((tx + 0.5) * TILE, (ty + 0.5) * TILE);
    return [Math.floor(x / TILE), Math.floor(y / TILE)];
  }
  /** Axis-aligned bounding box of the reflected rect (diagonals swap w/h). */
  reflectRect(r) {
    const pts = [this.reflectPx(r.x, r.y), this.reflectPx(r.x + r.w, r.y + r.h)];
    const x0 = Math.min(pts[0][0], pts[1][0]), x1 = Math.max(pts[0][0], pts[1][0]);
    const y0 = Math.min(pts[0][1], pts[1][1]), y1 = Math.max(pts[0][1], pts[1][1]);
    return { ...r, x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  /** Unit vector pointing INTO `side` (the direction the lifted page travels when folding onto it). */
  travelDir(side) { const s = side === 1 ? 1 : -1; return [this.n[0] * s + 0, this.n[1] * s + 0]; }
  /** Signed distance of a point from the crease line (px). */
  distancePx(x, y) { return (x - this.px) * this.n[0] + (y - this.py) * this.n[1]; }
  /** Canvas transform [a,b,c,d,e,f] that squashes along the crease normal by factor s (s=1 identity, s=-1 reflection). */
  matrix(s) {
    const [nx, ny] = this.n, k = s - 1;
    const a = 1 + k * nx * nx, b = k * nx * ny, c = b, d = 1 + k * ny * ny;
    return [a, b, c, d, this.px - a * this.px - c * this.py, this.py - b * this.px - d * this.py];
  }
  /** Polygon (array of [x,y]) of a side of a w x h px rect. */
  halfPolygon(side, W, H) {
    const sign = side === 1 ? 1 : -1, [nx, ny] = this.n;
    const f = (p) => sign * ((p[0] - this.px) * nx + (p[1] - this.py) * ny);
    let poly = [[0, 0], [W, 0], [W, H], [0, H]];
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length], fa = f(a), fb = f(b);
      if (fa >= 0) out.push(a);
      if ((fa >= 0) !== (fb >= 0)) { const t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    }
    return out;
  }
}

/**
 * Fold timeline (GDD 8A / Risk 2):
 *   flat --press--> anticipate(60ms freeze) --> folding(200ms sweep; collision flips at 100ms) --> folded
 *   folded --press--> unfolding(200ms; collision flips back at 100ms) --> flat
 *   a failed flip (no legal squirt) --> jam (bounce back, never crush)
 * `active` is the single source of truth for "is the mirrored layer currently solid/diveable?".
 */

/** Where the page will travel for the *next* fold action, given the current phase.
 *  flat/folding -> onto the home side; folded/unfolding -> back away to the far side.
 *  Keyed off phase so the arrow never flips at the 50% collision switch. */
export function foldTravelDir(crease, state, homeSide) {
  const away = state === 'folded' || state === 'unfolding';
  return away ? crease.travelDir(1 - homeSide) : crease.travelDir(homeSide);
}

export class FoldState {  constructor() { this.reset(); }
  reset() {
    this.state = 'flat'; this.t = 0; this.homeSide = 0; this.active = false;
    this.vaultT = 99; this.jamFrom = null; this.snap = 0;
  }
  get folded() { return this.state === 'folded'; }
  get busy() { return this.state !== 'flat' && this.state !== 'folded'; }
  /** 0 = flat, 1 = fully folded (render sweep progress) */
  get sweep() {
    switch (this.state) {
      case 'folding': return Math.min(1, this.t / FOLD.SWEEP);
      case 'unfolding': return Math.max(0, 1 - this.t / FOLD.SWEEP);
      case 'folded': return 1;
      case 'jam': return this.jamFrom * Math.max(0, 1 - this.t / FOLD.JAM);
      default: return 0;
    }
  }
  /** True while a vault jump is allowed (after the press until VAULT_WINDOW past the switch). */
  get vaultOpen() { return this.vaultT < FOLD.SWITCH + FOLD.VAULT_WINDOW + FOLD.ANTICIPATE; }
  begin(homeSide) { this.homeSide = homeSide; this.state = 'anticipate'; this.t = 0; this.vaultT = 0; this.unfoldAfter = false; }
  beginUnfold() { this.state = 'anticipate'; this.t = 0; this.vaultT = 0; this.unfoldAfter = true; }
  /** Advance time. Returns an event string when a phase boundary is crossed. */
  update(dt) {
    this.vaultT += dt;
    if (this.state === 'flat' || this.state === 'folded') return null;
    this.t += dt;
    if (this.state === 'anticipate' && this.t >= FOLD.ANTICIPATE) { this.state = this.unfoldAfter ? 'unfolding' : 'folding'; this.t = 0; return 'sweepStart'; }
    if (this.state === 'folding' && this.t >= FOLD.SWITCH && !this.switched) { this.switched = true; return 'foldSwitch'; }
    if (this.state === 'folding' && this.t >= FOLD.SWEEP) { this.state = 'folded'; this.switched = false; return 'folded'; }
    if (this.state === 'unfolding' && this.t >= FOLD.SWITCH && !this.switched) { this.switched = true; return 'unfoldSwitch'; }
    if (this.state === 'unfolding' && this.t >= FOLD.SWEEP) { this.state = 'flat'; this.switched = false; return 'flat'; }
    if (this.state === 'jam' && this.t >= FOLD.JAM) { this.state = this.jamReturn; this.t = 0; return 'jamEnd'; }
    return null;
  }
  jam(returnState) { this.jamFrom = this.sweep || 0.5; this.state = 'jam'; this.jamReturn = returnState; this.t = 0; this.switched = false; }
}
