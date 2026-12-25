// Tiny data-driven spread builder (GDD Risk 6). Levels are authored with readable calls instead of raw
// ASCII grids, but compile down to the same 32x18 char rows the parser understands.
export const W = 32, H = 18;

export class Spread {
  constructor(opts = {}) {
    this.grid = Array.from({ length: H }, () => Array(W).fill('.'));
    this.entities = []; this.shapes = []; this.regions = []; this.deco = [];
    Object.assign(this, opts);
  }
  set(x, y, ch) { if (x >= 0 && x < W && y >= 0 && y < H) this.grid[y][x] = ch; return this; }
  fill(x, y, w, h, ch = '#') { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, ch); return this; }
  row(y, str, x = 0) { for (let i = 0; i < str.length; i++) this.set(x + i, y, str[i]); return this; }
  floor(y = 16) { return this.fill(0, y, W, H - y, '#'); }
  pit(x, w) { return this.fill(x, 16, w, 2, '.'); }
  plat(x, y, w, ch = '#') { return this.fill(x, y, w, 1, ch); }
  col(x, y, h, ch = '#') { return this.fill(x, y, 1, h, ch); }
  vine(x, y, w) { return this.fill(x, y, w, 1, '='); }
  gold(x, y, w, h = 1) { return this.fill(x, y, w, h, 'G'); }
  ruler(x, y, w, h = 1) { return this.fill(x, y, w, h, 'R'); }
  thorn(x, y, w) { return this.fill(x, y, w, 1, '^'); }
  acid(x, y, w, h = 1) { return this.fill(x, y, w, h, 'A'); }
  callig(x, y, w, h = 1) { return this.fill(x, y, w, h, 'I'); }
  wet(x, y, w, h = 1) { return this.fill(x, y, w, h, '~'); }
  under(x, y, w, h = 1) { return this.fill(x, y, w, h, 'U'); }
  char(x, y, w, h = 1) { return this.fill(x, y, w, h, 'X'); }
  crumble(x, y, w) { return this.fill(x, y, w, 1, 's'); }
  blight(x, y, w, h) { return this.region({ type: 'blight', x, y, w, h }); }
  start(x, y = 15) { return this.set(x, y, 'P'); }
  exit(x, y = 15) { return this.set(x, y, 'E'); }
  check(x, y = 15) { return this.set(x, y, 'C'); }
  seal(x, y) { return this.set(x, y, 'K'); }
  vial(x, y) { return this.set(x, y, 'V'); }
  enemy(kind, x, y) { return this.set(x, y, kind); }
  note(x, y) { return this.set(x, y, 'n'); }
  inkCircle(x, y, r) { this.shapes.push({ type: 'circle', x, y, r }); return this; }
  inkCapsule(x0, y0, x1, y1, r) { this.shapes.push({ type: 'capsule', x0, y0, x1, y1, r }); return this; }
  inkRect(x, y, w, h) { this.shapes.push({ type: 'rect', x, y, w, h }); return this; }
  region(r) { this.regions.push(r); return this; }
  addDeco(d) { this.deco.push(d); return this; }
  rows() { return this.grid.map((r) => r.join('')); }
  def(meta) {
    return {
      ...meta,
      rows: this.rows(),
      entities: [...(meta.entities || []), ...this.entities],
      shapes: [...(meta.shapes || []), ...this.shapes],
      regions: [...(meta.regions || []), ...this.regions],
      deco: [...(meta.deco || []), ...this.deco],
    };
  }
}
