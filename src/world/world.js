// World = the runtime of ONE spread (double page). Owns tiles, ink field, crease/fold, entities and the player.
// It is renderer-agnostic and audio-agnostic (events go out through `listener`), so it runs headless in Node tests.
import { TILE, T, PHYS, FOLD, INK_CELL, isSolidTile, isHazardTile } from '../core/config.js';
import { parseLevel } from './level.js';
import { Crease, FoldState } from './fold.js';
import { InkField } from './ink.js';
import { Fx } from './fx.js';
import { Snail, Plat, Gate, Thread, Checkpoint, Note } from '../entities/entities.js';
import { Player, HW, HH } from '../entities/player.js';

export const DEFAULT_SETTINGS = { imprintMult: 1, extraPips: false, invincible: false, foldMode: 'toggle' };
export const DEFAULT_ABILITIES = { fold: true, blot: false, pins: 0 };

const rank = (t) => (isSolidTile(t) ? 3 : isHazardTile(t) ? 2 : t === T.ONEWAY ? 1 : 0);
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

export class World {
  constructor(def, ctx = {}) {
    this.def = def;
    this.abilities = { ...DEFAULT_ABILITIES, ...(ctx.abilities || {}) };
    this.settings = { ...DEFAULT_SETTINGS, ...(ctx.settings || {}) };
    this.listener = ctx.listener || null;
    const lv = parseLevel(def);
    if (lv.errors.length) throw new Error(`Level ${def.id}: ${lv.errors.join('; ')}`);
    this.w = lv.w; this.h = lv.h; this.tiles = lv.tiles; this.pxW = lv.w * TILE; this.pxH = lv.h * TILE;
    const c = def.crease || { axis: 'v', x: lv.w / 2, y: 0 };
    this.crease = new Crease(c.axis, c.x, c.y);
    this.fold = new FoldState();
    this.fx = new Fx();

    // Ink: static calligraphy tiles + authored shapes
    this.ink = new InkField(lv.w, lv.h);
    for (const [x, y] of lv.inkTiles) this.ink.fillRect('base', x * TILE, y * TILE, TILE, TILE);
    for (const s of def.shapes || []) {
      if (s.type === 'circle') this.ink.fillCircle('base', s.x * TILE, s.y * TILE, s.r * TILE);
      else if (s.type === 'capsule') this.ink.fillCapsule('base', s.x0 * TILE, s.y0 * TILE, s.x1 * TILE, s.y1 * TILE, s.r * TILE);
      else if (s.type === 'rect') this.ink.fillRect('base', s.x * TILE, s.y * TILE, s.w * TILE, s.h * TILE);
    }

    // Entities
    this.snails = lv.snails.map((s) => new Snail(s.x, s.y));
    this.plats = []; this.gates = []; this.threads = []; this.notes = [];
    for (const e of def.entities || []) {
      if (e.type === 'plat') this.plats.push(new Plat(e, this.crease.sideOfPx((e.x + e.w / 2) * TILE, (e.y + 0.5) * TILE)));
      else if (e.type === 'gate') this.gates.push(new Gate(e));
      else if (e.type === 'thread') this.threads.push(new Thread(e));
      else if (e.type === 'note') this.notes.push(new Note(e));
      else if (e.type === 'snail') this.snails.push(new Snail(e.x, e.y));
    }
    this.checkpoints = lv.checkpoints.map((c2) => new Checkpoint(c2.x, c2.y));
    this.start = { x: lv.start.x * TILE + TILE / 2, y: (lv.start.y + 1) * TILE };
    this.exit = { x: lv.exit.x * TILE - 8, y: (lv.exit.y - 1) * TILE, w: 48, h: 64 };
    this.checkpoint = null;
    this.player = new Player(this);
    this.player.reset(this.start.x, this.start.y - HH);
    this.time = 0; this.completed = false; this.activeNote = null; this.deaths = 0; this.peek = false;
    this.wantUnfold = false;
  }

  emit(name, data) { if (this.listener) this.listener(name, data); }
  maxPips() { return this.settings.extraPips ? PHYS.PIPS_ASSIST : PHYS.PIPS; }
  get liftedSide() { return this.fold.active ? 1 - this.fold.homeSide : -1; }

  // ---------- tile / ink / solid queries (fold-aware) ----------
  rawTile(tx, ty, oob = T.EMPTY) {
    if (tx < 0 || tx >= this.w) return oob === T.EMPTY ? T.EMPTY : T.SOLID;
    if (ty < 0 || ty >= this.h) return T.EMPTY;
    return this.tiles[ty * this.w + tx];
  }
  /** Tile as the player experiences it right now. While folded, the lifted half is a paper wall and the home half is overlaid with the mirrored half. */
  tileAt(tx, ty) {
    if (tx < 0 || tx >= this.w) return T.SOLID;
    if (ty < 0 || ty >= this.h) return T.EMPTY;
    const t = this.tiles[ty * this.w + tx], f = this.fold;
    if (!f.active) return t;
    if (this.crease.sideOfTile(tx, ty) !== f.homeSide) return T.PAPER;
    const [mx, my] = this.crease.reflectTile(tx, ty);
    const m = (mx < 0 || my < 0 || mx >= this.w || my >= this.h) ? T.EMPTY : this.tiles[my * this.w + mx];
    return rank(m) > rank(t) ? m : t;
  }
  inkAtPx(x, y) {
    const f = this.fold, ink = this.ink;
    const raw = ink.hasPx(x, y);
    if (!f.active) return raw;
    if (this.crease.sideOfPx(x, y) !== f.homeSide) return false;
    if (raw) return true;
    const [mx, my] = this.crease.reflectPx(x, y);
    return ink.hasPx(mx, my);
  }
  solidAtPx(x, y) { return isSolidTile(this.tileAt(Math.floor(x / TILE), Math.floor(y / TILE))); }
  rawSolidAtPx(x, y) { return isSolidTile(this.rawTile(Math.floor(x / TILE), Math.floor(y / TILE), T.SOLID)); }

  /** Rectangle of an entity as it currently acts: mirrored if it lives on the lifted page. */
  effRect(ent) {
    const r = ent.rect;
    if (this.fold.active && this.crease.sideOfPx(r.x + r.w / 2, r.y + r.h / 2) !== this.fold.homeSide) return this.crease.reflectRect(r);
    return r;
  }
  isLifted(ent) { const r = ent.rect; return this.fold.active && this.crease.sideOfPx(r.x + r.w / 2, r.y + r.h / 2) !== this.fold.homeSide; }

  collectSolids(box) {
    const out = [];
    const x0 = Math.floor(box.x / TILE), x1 = Math.floor((box.x + box.w) / TILE);
    const y0 = Math.floor(box.y / TILE), y1 = Math.floor((box.y + box.h) / TILE);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      const t = this.tileAt(tx, ty);
      if (isSolidTile(t)) out.push({ x: tx * TILE, y: ty * TILE, w: TILE, h: TILE, tile: t });
      else if (t === T.ONEWAY) out.push({ x: tx * TILE, y: ty * TILE, w: TILE, h: 6, oneway: true, tile: t });
    }
    for (const g of this.gates) { const r = g.rect; if (overlap(box, r)) out.push({ ...r, ent: g }); }
    for (const o of this.plats) { const r = this.effRect(o); if (overlap(box, r)) out.push({ ...r, ent: o, oneway: false }); }
    return out;
  }
  overlapsSolid(box) {
    for (const r of this.collectSolids(box)) if (!r.oneway && overlap(box, r)) return true;
    return false;
  }
  /** Minimum-displacement free position near `box` (Ink-Squirt). Returns {x,y} offset or null. */
  nearestFree(box, maxR = FOLD.SQUIRT_RADIUS) {
    if (!this.overlapsSolid(box)) return { x: 0, y: 0 };
    for (let d = 2; d <= maxR; d += 2) {
      for (let a = 0; a < 32; a++) {   // start straight up, sweep around
        const ang = -Math.PI / 2 + (a / 32) * Math.PI * 2;
        const dx = Math.round(Math.cos(ang) * d), dy = Math.round(Math.sin(ang) * d);
        const b = { x: box.x + dx, y: box.y + dy, w: box.w, h: box.h };
        if (b.x < 0 || b.x + b.w > this.pxW) continue;
        if (!this.overlapsSolid(b)) return { x: dx, y: dy };
      }
    }
    return null;
  }

  // ---------- fold ----------
  toggleFold() {
    if (!this.abilities.fold || this.completed || this.player.state === 'dead') return;
    const f = this.fold, p = this.player;
    if (f.state === 'flat') { f.begin(this.crease.sideOfPx(p.x, p.y)); this.emit('foldStart'); }
    else if (f.state === 'folded') { f.beginUnfold(); this.emit('foldStart'); }
  }
  canVault(p) {
    return this.abilities.fold && this.fold.vaultOpen && Math.abs(this.crease.distancePx(p.x, p.y)) <= PHYS.VAULT_DIST;
  }
  consumeVault() { this.fold.vaultT = 99; this.fx.addShake(2); this.emit('vault'); }

  handleFoldEvent(ev) {
    if (ev === 'foldSwitch') this.onFoldSwitch();
    else if (ev === 'unfoldSwitch') this.onUnfoldSwitch();
    else if (ev === 'sweepStart') this.emit('sweep');
    else if (ev === 'folded' || ev === 'flat') { this.fx.addShake(2.5); this.emit(ev === 'folded' ? 'thwack' : 'thwackUp'); if (ev === 'flat') this.maybeHoldUnfold(); }
  }
  maybeHoldUnfold() { /* reserved: hold-mode re-fold */ }

  squirtPlayer() {
    const p = this.player, box = p.box;
    const off = this.nearestFree(box);
    if (!off) return false;
    if (off.x || off.y) {
      this.fx.burst(p.x, p.y, 14, { speed: 160, size: 3, life: 0.5 });
      p.x += off.x; p.y += off.y; p.sx = 0.6; p.sy = 1.4;
      this.emit('squirt');
    }
    return true;
  }
  onFoldSwitch() {
    const f = this.fold;
    f.active = true;
    if (!this.squirtPlayer()) { f.active = false; f.jam('flat'); this.emit('jam'); this.fx.addShake(3); }
  }
  onUnfoldSwitch() {
    const f = this.fold, c = this.crease, moved = [];
    // Wax Pins: pinned objects on the lifted page stay with Rubric -> they move to their mirrored (home) position.
    for (const o of this.plats) {
      if (o.pinned && c.sideOfPx(o.x + o.w / 2, o.y + o.h / 2) !== f.homeSide) {
        const from = { x: o.x, y: o.y, w: o.w, h: o.h, side: o.side, pinHome: o.pinHome };
        const r = c.reflectRect(o.rect);
        o.pinHome = { x: o.x, y: o.y, w: o.w, h: o.h, side: o.side };
        o.x = r.x; o.y = r.y; o.w = r.w; o.h = r.h; o.side = f.homeSide;
        moved.push([o, from]);
      }
    }
    f.active = false;
    if (!this.squirtPlayer()) {   // could not make room: restore and bounce back (never crush)
      for (const [o, from] of moved) { Object.assign(o, { x: from.x, y: from.y, w: from.w, h: from.h, side: from.side, pinHome: from.pinHome }); }
      f.active = true; f.jam('folded'); this.emit('jam'); this.fx.addShake(3);
      return;
    }
    // Wet-Ink Blotting: stamp mirrored imprints across the crease, both directions.
    const mirror = (cx, cy) => { const [x, y] = c.reflectPx((cx + 0.5) * INK_CELL, (cy + 0.5) * INK_CELL); return [Math.floor(x / INK_CELL), Math.floor(y / INK_CELL)]; };
    const n = this.ink.stampMirrored(mirror, FOLD.IMPRINT_TIME * this.settings.imprintMult);
    if (n > 0) this.emit('stamp', { cells: n });
  }

  // ---------- wax pins ----------
  pinAction() {
    if (!this.abilities.pins) return;
    const f = this.fold, p = this.player, pinned = this.plats.filter((o) => o.pinned);
    if (f.state === 'folded' && pinned.length < this.abilities.pins) {
      let best = null, bd = FOLD.PIN_RANGE;
      for (const o of this.plats) {
        if (o.pinned || !this.isLifted(o)) continue;
        const r = this.effRect(o), pb = p.box;
        const dx = Math.max(0, r.x - (pb.x + pb.w), pb.x - (r.x + r.w)), dy = Math.max(0, r.y - (pb.y + pb.h), pb.y - (r.y + r.h));
        const d = Math.hypot(dx, dy);
        if (d <= bd) { bd = d; best = o; }
      }
      if (best) { best.pinned = true; this.emit('pin'); this.fx.burst(this.effRect(best).x + 20, this.effRect(best).y, 10, { color: '#c8281a', speed: 120 }); return; }
    }
    if (pinned.length && (f.state === 'flat' || f.state === 'folded')) this.recall(pinned[0]);
  }
  recall(o) {
    if (o.pinHome) {
      const keep = { x: o.x, y: o.y, w: o.w, h: o.h, side: o.side };
      Object.assign(o, { x: o.pinHome.x, y: o.pinHome.y, w: o.pinHome.w, h: o.pinHome.h, side: o.pinHome.side });
      if (!this.squirtPlayer()) { Object.assign(o, keep); return; }
    }
    o.pinned = false; o.pinHome = null; this.emit('recall');
  }

  // ---------- nib ----------
  nibStrike(p, rect, dir) {
    if (p.nibHit) return;
    // Binding threads (forward / up flicks)
    if (dir !== 'down') for (const t of this.threads) {
      if (!t.cut && overlap(rect, t.rect)) { t.cut = true; p.nibHit = true; this.emit('snip'); for (const g of this.gates) if (g.id === t.target) g.open = true; this.fx.burst(t.x + 4, rect.y, 8, { color: '#c9b78a', speed: 90, grav: 200 }); }
    }
    // Snails: shell top = pogo target; the front is a lance, so forward flicks just clang
    for (const s of this.snails) {
      const r = this.effRect(s);
      if (!overlap(rect, r)) continue;
      if (dir === 'down') { p.pogo(); this.emit('pogo'); s.clang = 0.25; return; }
      s.clang = 0.25; p.nibHit = true; this.emit('clang');
    }
    if (dir === 'down') {   // thorns are valid pogo surfaces
      for (let ty = Math.floor(rect.y / TILE); ty <= Math.floor((rect.y + rect.h) / TILE); ty++)
        for (let tx = Math.floor(rect.x / TILE); tx <= Math.floor((rect.x + rect.w) / TILE); tx++)
          if (isHazardTile(this.tileAt(tx, ty))) { p.pogo(); this.emit('pogo'); this.fx.burst(p.x, p.y + HH, 6, { color: '#d9a82b', speed: 120 }); return; }
    }
  }

  // ---------- hazards / triggers ----------
  checkTriggers() {
    const p = this.player, b = p.box;
    if (!this.settings.invincible) {
      const ib = { x: b.x + 4, y: b.y + 4, w: b.w - 8, h: b.h - 6 };
      let dead = ib.y > this.pxH + 60;
      for (let ty = Math.floor(ib.y / TILE); !dead && ty <= Math.floor((ib.y + ib.h) / TILE); ty++)
        for (let tx = Math.floor(ib.x / TILE); tx <= Math.floor((ib.x + ib.w) / TILE); tx++) {
          const t = this.tileAt(tx, ty);
          if (isHazardTile(t)) {
            // thorns are drawn in the lower half of their tile
            const hz = { x: tx * TILE + 3, y: ty * TILE + (t === T.THORN ? 14 : 8), w: TILE - 6, h: TILE - (t === T.THORN ? 14 : 8) };
            if (overlap(ib, hz)) { dead = true; break; }
          }
        }
      if (!dead) for (const s of this.snails) {
        const r = this.effRect(s);
        if (!overlap(ib, r)) continue;
        const onTop = b.y + b.h <= r.y + 12 && p.vy >= 0;   // standing on the shell is safe
        if (!onTop) { dead = true; break; }
      }
      if (dead && p.state !== 'dead') { p.die(); return; }
    }
    for (const c of this.checkpoints) if (!c.active && overlap(b, c)) {
      for (const o of this.checkpoints) o.active = false;
      c.active = true; this.checkpoint = c; this.emit('checkpoint'); this.fx.burst(c.x + 24, c.y + 16, 14, { color: '#d9a82b', speed: 120, grav: 60 });
    }
    if (overlap(b, this.exit) && !this.completed) { this.completed = true; this.emit('exit'); }
    this.activeNote = null;
    for (const n of this.notes) if (Math.hypot(n.x - p.x, n.y - p.y) < n.r) { this.activeNote = n; break; }
  }

  // ---------- lifecycle ----------
  resetDynamic() {
    this.fold.reset(); this.ink.clearDynamic(); this.wantUnfold = false;
    for (const o of this.plats) o.reset();
    for (const s of this.snails) s.reset();
  }
  respawn() {
    this.resetDynamic();
    const sp = this.checkpoint ? { x: this.checkpoint.spawnX, y: this.checkpoint.spawnY } : this.start;
    this.player.reset(sp.x, sp.y - HH);
    this.deaths++;
    this.emit('respawn');
  }

  update(dt, input) {
    this.time += dt;
    const f = this.fold, p = this.player;
    if (input.pressed('jump')) p.buffer = PHYS.BUFFER;       // keep buffering through fold freeze-frames
    this.peek = input.down('peek');
    if (!this.completed && p.state !== 'dead') {
      if (this.settings.foldMode === 'hold') {
        if (input.pressed('fold') && f.state === 'flat') this.toggleFold();
        if (!input.down('fold') && (f.state === 'folded')) this.toggleFold();
      } else if (input.pressed('fold')) this.toggleFold();
      if (input.pressed('pin')) this.pinAction();
    }
    const ev = f.update(dt);
    if (ev) this.handleFoldEvent(ev);
    if (f.state === 'anticipate') return;                     // 60ms tactile freeze
    p.update(dt, input);
    for (const g of this.gates) g.update(dt);
    for (const s of this.snails) {
      if (this.isLifted(s)) s.update((x, y) => this.rawSolidAtPx(x, y), dt);
      else s.update((x, y) => this.solidAtPx(x, y), dt);
    }
    this.ink.update(dt);
    this.fx.update(dt);
    if (p.state !== 'dead') this.checkTriggers();
  }
}
