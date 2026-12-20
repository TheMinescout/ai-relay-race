// The Ink Field (GDD Risk 3): wet ink is NOT tile collision. It is a separate cell grid (8px cells) with
// four layers: base (static calligraphy), dyn (Blot-Drops / trails), boss (living boss bodies, rebuilt each
// frame) and imp (timed Blotted Imprints, value = seconds left).
// Swimming, burst exits and fold-stamping all query/modify this one structure.
import { CELLS_PER_TILE, INK_CELL } from '../core/config.js';

export class InkField {
  constructor(wTiles, hTiles) {
    this.cw = wTiles * CELLS_PER_TILE; this.ch = hTiles * CELLS_PER_TILE;
    this.base = new Uint8Array(this.cw * this.ch);
    this.dyn = new Uint8Array(this.cw * this.ch);
    this.boss = new Uint8Array(this.cw * this.ch);
    this.imp = new Float32Array(this.cw * this.ch);
    this.version = 0;          // bumps when base/dyn/boss change (render caches)
    this.activeImprints = 0;
    this.hasBoss = false;
  }
  idx(cx, cy) { return cy * this.cw + cx; }
  inBounds(cx, cy) { return cx >= 0 && cy >= 0 && cx < this.cw && cy < this.ch; }
  has(cx, cy) {
    if (!this.inBounds(cx, cy)) return false;
    const i = this.idx(cx, cy);
    return this.base[i] > 0 || this.dyn[i] > 0 || this.boss[i] > 0 || this.imp[i] > 0;
  }
  solidInk(cx, cy) { if (!this.inBounds(cx, cy)) return false; const i = this.idx(cx, cy); return this.base[i] > 0 || this.dyn[i] > 0; }
  hasPx(x, y) { return this.has(Math.floor(x / INK_CELL), Math.floor(y / INK_CELL)); }
  fillCircle(layer, x, y, r) {
    const arr = this[layer]; const c0 = Math.floor((x - r) / INK_CELL), c1 = Math.ceil((x + r) / INK_CELL);
    const r0 = Math.floor((y - r) / INK_CELL), r1 = Math.ceil((y + r) / INK_CELL);
    for (let cy = r0; cy <= r1; cy++) for (let cx = c0; cx <= c1; cx++) {
      if (!this.inBounds(cx, cy)) continue;
      const dx = (cx + 0.5) * INK_CELL - x, dy = (cy + 0.5) * INK_CELL - y;
      if (dx * dx + dy * dy <= r * r) arr[this.idx(cx, cy)] = 1;
    }
    if (layer === 'boss') this.hasBoss = true;
    this.version++;
  }
  fillCapsule(layer, x0, y0, x1, y1, r) {
    const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(len / (INK_CELL / 2)));
    for (let i = 0; i <= n; i++) this.fillCircle(layer, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r);
  }
  fillRect(layer, x, y, w, h) {
    const arr = this[layer];
    for (let cy = Math.floor(y / INK_CELL); cy < Math.ceil((y + h) / INK_CELL); cy++)
      for (let cx = Math.floor(x / INK_CELL); cx < Math.ceil((x + w) / INK_CELL); cx++)
        if (this.inBounds(cx, cy)) arr[this.idx(cx, cy)] = 1;
    if (layer === 'boss') this.hasBoss = true;
    this.version++;
  }
  eraseCircle(x, y, r) {
    const c0 = Math.floor((x - r) / INK_CELL), c1 = Math.ceil((x + r) / INK_CELL);
    const r0 = Math.floor((y - r) / INK_CELL), r1 = Math.ceil((y + r) / INK_CELL);
    for (let cy = r0; cy <= r1; cy++) for (let cx = c0; cx <= c1; cx++) {
      if (!this.inBounds(cx, cy)) continue;
      const dx = (cx + 0.5) * INK_CELL - x, dy = (cy + 0.5) * INK_CELL - y;
      if (dx * dx + dy * dy <= r * r) { const i = this.idx(cx, cy); this.dyn[i] = 0; this.imp[i] = 0; this.base[i] = 0; }
    }
    this.version++;
  }
  clearDynamic() { this.dyn.fill(0); this.imp.fill(0); this.boss.fill(0); this.version++; this.activeImprints = 0; this.hasBoss = false; }
  clearBoss() { if (!this.hasBoss) return; this.boss.fill(0); this.hasBoss = false; this.version++; }
  /** Decay imprint timers. */
  update(dt) {
    if (!this.activeImprints) return;
    let alive = 0;
    for (let i = 0; i < this.imp.length; i++) if (this.imp[i] > 0) { this.imp[i] -= dt; if (this.imp[i] > 0) alive++; else this.imp[i] = 0; }
    this.activeImprints = alive;
  }
  /**
   * Wet-Ink Blotting (GDD 8B): every solid-ink cell whose mirror cell is bare parchment leaves an imprint there.
   * `mirror(cx, cy)` -> [mcx, mcy] is supplied by the Crease. Works in BOTH directions (lifted page <-> home page).
   * Returns number of cells stamped.
   */
  stampMirrored(mirror, seconds) {
    const out = [];
    for (let cy = 0; cy < this.ch; cy++) for (let cx = 0; cx < this.cw; cx++) {
      const i = this.idx(cx, cy);
      if (!(this.base[i] || this.dyn[i] || this.boss[i])) continue;
      const [mx, my] = mirror(cx, cy);
      if (!this.inBounds(mx, my) || (mx === cx && my === cy)) continue;
      const j = this.idx(mx, my);
      if (this.base[j] || this.dyn[j]) continue;
      out.push(j);
    }
    for (const j of out) { if (this.imp[j] <= 0) this.activeImprints++; this.imp[j] = seconds; }
    return out.length;
  }
}
