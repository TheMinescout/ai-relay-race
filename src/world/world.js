// World = the runtime of ONE spread (double page). Owns tiles, ink field, crease/fold, entities and the player.
// It is renderer-agnostic and audio-agnostic (events go out through `listener`), so it runs headless in Node tests.
import { TILE, T, PHYS, FOLD, INK_CELL, isSolidTile, isHazardTile } from '../core/config.js';
import { parseLevel } from './level.js';
import { Crease, FoldState } from './fold.js';
import { InkField } from './ink.js';
import { Fx } from './fx.js';
import {
  Snail, Hare, Charger, Beetle, Spider, Cherub, Mite, Moth,
  Bouncer, Bell, Seal, Vial, Plat, Gate, Thread, Checkpoint, Note, Blade,
} from '../entities/entities.js';
import { Projectile } from '../entities/projectiles.js';
import { Chimera, Leviathan, Wraith, CinderSwarm } from '../entities/bosses.js';
import { Player, HW, HH } from '../entities/player.js';
import { seedRand, rand } from '../core/rng.js';

export const DEFAULT_SETTINGS = {
  imprintMult: 1, extraPips: false, invincible: false, foldMode: 'toggle',
  colorblind: false, screenShake: true, reduceMotion: false, creaseGuide: true,
};
export const DEFAULT_ABILITIES = { fold: true, blot: false, pins: 0, unders: false };

const rank = (t) => (isSolidTile(t) ? 3 : isHazardTile(t) ? 2 : t === T.ONEWAY ? 1 : 0);
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

export class World {
  constructor(def, ctx = {}) {
    this.def = def;
    this.title = def.title || '';
    this.subtitle = def.subtitle || '';
    this.chapter = def.chapter || 1;
    this.abilities = { ...DEFAULT_ABILITIES, ...(ctx.abilities || {}) };
    this.settings = { ...DEFAULT_SETTINGS, ...(ctx.settings || {}) };
    this.listener = ctx.listener || null;
    if (ctx.seed != null) seedRand(ctx.seed);
    const lv = parseLevel(def);
    if (lv.errors.length) throw new Error(`Level ${def.id}: ${lv.errors.join('; ')}`);
    this.w = lv.w; this.h = lv.h; this.tiles = lv.tiles; this.pxW = lv.w * TILE; this.pxH = lv.h * TILE;

    const creaseDefs = def.creases || [def.crease || { axis: 'v', x: lv.w / 2, y: 0 }];
    this.creases = creaseDefs.map((c) => new Crease(c.axis, c.x ?? lv.w / 2, c.y ?? 0));
    this.crease = this.creases[0];
    this.fold = new FoldState();
    this.fx = new Fx();
    this.foldBurn = 0; this.singeWarned = false;

    this.ink = new InkField(lv.w, lv.h);
    for (const [x, y] of lv.inkTiles) this.ink.fillRect('base', x * TILE, y * TILE, TILE, TILE);
    for (const s of def.shapes || []) {
      if (s.type === 'circle') this.ink.fillCircle('base', s.x * TILE, s.y * TILE, s.r * TILE);
      else if (s.type === 'capsule') this.ink.fillCapsule('base', s.x0 * TILE, s.y0 * TILE, s.x1 * TILE, s.y1 * TILE, s.r * TILE);
      else if (s.type === 'rect') this.ink.fillRect('base', s.x * TILE, s.y * TILE, s.w * TILE, s.h * TILE);
    }

    this.snails = lv.snails.map((s) => new Snail(s.x, s.y));
    this.hares = lv.hares.map((s) => new Hare(s.x, s.y));
    this.chargers = lv.chargers.map((s) => new Charger(s.x, s.y));
    this.beetles = lv.beetles.map((s) => new Beetle(s.x, s.y));
    this.spiders = lv.spiders.map((s) => new Spider(s.x, s.y));
    this.cherubs = lv.cherubs.map((s) => new Cherub(s.x, s.y));
    this.mites = lv.mites.map((s) => new Mite(s.x, s.y));
    this.moths = lv.moths.map((s) => new Moth(s.x, s.y));
    this.bouncers = lv.bouncers.map((b) => new Bouncer(b.x, b.y));
    this.bells = lv.bells.map((b) => new Bell(b.x, b.y));
    this.seals = lv.seals.map((s) => new Seal(s.x, s.y));
    this.vials = lv.vials.map((s) => new Vial(s.x, s.y));
    this.notes = lv.notes.map((n) => new Note(n));
    if (def.note && !this.notes.length && lv.start) this.notes.push(new Note({ x: lv.start.x, y: lv.start.y, text: def.note.text, who: def.note.who }));

    this.plats = []; this.gates = []; this.threads = []; this.blades = [];
    for (const e of def.entities || []) {
      if (e.type === 'plat') this.plats.push(new Plat(e, this.creases[0].sideOfPx((e.x + e.w / 2) * TILE, (e.y + 0.5) * TILE)));
      else if (e.type === 'gate') this.gates.push(new Gate(e));
      else if (e.type === 'thread') this.threads.push(new Thread(e));
      else if (e.type === 'blade') this.blades.push(new Blade(e));
      else if (e.type === 'bell') { const b = new Bell(e.x, e.y); b.target = e.target; this.bells.push(b); }
    }
    this.checkpoints = lv.checkpoints.map((c2) => new Checkpoint(c2.x, c2.y));
    this.start = { x: lv.start.x * TILE + TILE / 2, y: (lv.start.y + 1) * TILE };
    this.exit = { x: lv.exit.x * TILE - 8, y: (lv.exit.y - 1) * TILE, w: 48, h: 64 };
    this.checkpoint = null;
    this.player = new Player(this);
    this.player.reset(this.start.x, this.start.y - HH);

    this.boss = null;
    if (def.boss === 'chimera') this.boss = new Chimera();
    else if (def.boss === 'leviathan') this.boss = new Leviathan(def.bossOpts || {});
    else if (def.boss === 'wraith') this.boss = new Wraith();
    else if (def.boss === 'swarm') this.boss = new CinderSwarm();
    this.locked = !!def.boss;
    this.bossDown = false;

    this.regions = (def.regions || []).map((r) => ({ ...r }));
    this.winds = [];
    this.surge = (def.regions || []).find((r) => r.type === 'surge') || null;
    this.surgeY = this.surge ? this.pxH + 120 : null;
    this.surgeT = 0;

    this.projectiles = [];
    this.time = 0; this.completed = false; this.activeNote = null; this.deaths = 0; this.peek = false;
    this.hitstop = 0; this.guest = null; this.heartStamp = null;
    this.crumbles = new Map();
    for (let ty = 0; ty < lv.h; ty++) for (let tx = 0; tx < lv.w; tx++) {
      if (lv.tiles[ty * lv.w + tx] === T.CRUMBLE) this.crumbles.set(`${tx},${ty}`, { tx, ty, state: 'idle', timer: 0 });
    }
    this.blights = (def.regions || []).filter((r) => r.type === 'blight').map((r) => ({ ...r, grow: 0, growMax: (r.growMax ?? 2) * TILE, eatT: 0 }));
    this.wantUnfold = false; this.visited = false;
    this.sealsTaken = 0; this.vialTaken = false;
  }

  emit(name, data) { if (this.listener) this.listener(name, data); }
  maxPips() { return this.settings.extraPips ? PHYS.PIPS_ASSIST : PHYS.PIPS; }
  get liftedSide() { return this.fold.active ? 1 - this.fold.homeSide : -1; }

  rawTile(tx, ty, oob = T.EMPTY) {
    if (tx < 0 || tx >= this.w) return oob === T.EMPTY ? T.EMPTY : T.SOLID;
    if (ty < 0 || ty >= this.h) return T.EMPTY;
    return this.tiles[ty * this.w + tx];
  }
  crumbleGone(tx, ty) { const c = this.crumbles?.get(`${tx},${ty}`); return !!c && c.state === 'gone'; }
  crumbleShake(tx, ty) { const c = this.crumbles?.get(`${tx},${ty}`); return c?.state === 'shaking' ? Math.sin(this.time * 70) * 1.6 : 0; }
  inBlight(tx, ty) {
    if (!this.blights?.length) return false;
    for (const b of this.blights) {
      const growT = Math.floor(b.grow / TILE);
      if (tx >= b.x && tx < b.x + b.w + growT && ty >= b.y && ty < b.y + b.h) return true;
    }
    return false;
  }

  tileAt(tx, ty) {
    if (tx < 0 || tx >= this.w) return T.SOLID;
    if (ty < 0 || ty >= this.h) return T.EMPTY;
    const f = this.fold, raw = this.tiles[ty * this.w + tx];
    const side = this.crease.sideOfTile(tx, ty);
    let t = raw;
    if (raw === T.UNDERS) t = ((f.active && side === f.homeSide) || this.inBlight(tx, ty)) ? T.SOLID : T.EMPTY;
    if (!f.active) {
      if (t === T.CRUMBLE) return this.crumbleGone(tx, ty) ? T.EMPTY : T.SOLID;
      return t;
    }
    if (side !== f.homeSide) return T.PAPER;
    const [mx, my] = this.crease.reflectTile(tx, ty);
    let m = (mx < 0 || my < 0 || mx >= this.w || my >= this.h) ? T.EMPTY : this.tiles[my * this.w + mx];
    if (m === T.UNDERS) m = T.SOLID;
    const out = rank(m) > rank(t) ? m : t;
    if (out === T.CRUMBLE) return this.crumbleGone(tx, ty) ? T.EMPTY : T.SOLID;
    return out;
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
  entSolid(ent, x, y) { return this.isLifted(ent) ? this.rawSolidAtPx(x, y) : this.solidAtPx(x, y); }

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
  nearestFree(box, maxR = FOLD.SQUIRT_RADIUS) {
    if (!this.overlapsSolid(box)) return { x: 0, y: 0 };
    for (let d = 2; d <= maxR; d += 2) {
      for (let a = 0; a < 32; a++) {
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
  pickCrease() {
    const p = this.player;
    let best = this.creases[0], bd = Infinity;
    for (const c of this.creases) { const d = Math.abs(c.distancePx(p.x, p.y)); if (d < bd) { bd = d; best = c; } }
    return best;
  }
  toggleFold() {
    if (!this.abilities.fold || this.completed || this.player.state === 'dead') return;
    const f = this.fold, p = this.player;
    if (f.state === 'flat') {
      this.crease = this.pickCrease();
      f.begin(this.crease.sideOfPx(p.x, p.y)); this.foldBurn = 0; this.singeWarned = false;
      this.emit('foldStart');
    } else if (f.state === 'folded') { f.beginUnfold(); this.foldBurn = 0; this.emit('foldStart'); }
  }
  /** Landing preview (hold Peek): tiles on the lifted side mirrored onto the player's side. */
  foldPreview() {
    if (!this.abilities.fold || this.fold.state !== 'flat') return [];
    const c = this.pickCrease();
    const home = c.sideOfPx(this.player.x, this.player.y);
    const out = [], seen = new Set();
    for (let ty = 0; ty < this.h; ty++) for (let tx = 0; tx < this.w; tx++) {
      if (!isSolidTile(this.rawTile(tx, ty))) continue;
      if (c.sideOfTile(tx, ty) === home) continue;
      const [mx, my] = c.reflectTile(tx, ty);
      if (mx < 0 || my < 0 || mx >= this.w || my >= this.h) continue;
      if (isSolidTile(this.tileAt(mx, my))) continue;
      const k = `${mx},${my}`;
      if (seen.has(k)) continue;
      seen.add(k); out.push({ tx: mx, ty: my });
    }
    return out;
  }
  canVault(p) {
    return this.abilities.fold && this.fold.vaultOpen && Math.abs(this.crease.distancePx(p.x, p.y)) <= PHYS.VAULT_DIST;
  }
  consumeVault() { this.fold.vaultT = 99; this.fx.addShake(2); this.emit('vault'); }
  handleFoldEvent(ev) {
    if (ev === 'foldSwitch') this.onFoldSwitch();
    else if (ev === 'unfoldSwitch') this.onUnfoldSwitch();
    else if (ev === 'sweepStart') this.emit('sweep');
    else if (ev === 'folded' || ev === 'flat') { this.fx.addShake(2.5); this.emit(ev === 'folded' ? 'thwack' : 'thwackUp'); }
  }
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
    if (!this.squirtPlayer()) {
      for (const [o, from] of moved) Object.assign(o, { x: from.x, y: from.y, w: from.w, h: from.h, side: from.side, pinHome: from.pinHome });
      f.active = true; f.jam('folded'); this.emit('jam'); this.fx.addShake(3);
      return;
    }
    const mirror = (cx, cy) => { const [x, y] = c.reflectPx((cx + 0.5) * INK_CELL, (cy + 0.5) * INK_CELL); return [Math.floor(x / INK_CELL), Math.floor(y / INK_CELL)]; };
    const n = this.ink.stampMirrored(mirror, FOLD.IMPRINT_TIME * this.settings.imprintMult);
    if (n > 0) this.emit('stamp', { cells: n });
  }

  // ---------- wax pins ----------
  pinAction() {
    if (!this.abilities.pins) { this.emit('pinDenied'); return; }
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
      if (best) { best.pinned = true; this.emit('pin'); const r = this.effRect(best); this.fx.burst(r.x + 20, r.y, 10, { color: '#c8281a', speed: 120 }); return; }
    }
    if (pinned.length && (f.state === 'flat' || f.state === 'folded')) this.recall(pinned[0]);
    else this.emit('pinDenied');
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
    // A landed forward flick carries Rubric a step forward (momentum reward on connect).
    const lunge = () => { if (dir === 'fwd') p.vx = Math.max(-370, Math.min(370, p.vx + p.facing * 65)); };
    // Interactive targets (threads, bells, projectiles) may all resolve in one swing.
    if (dir !== 'down') for (const t of this.threads) {
      if (!t.cut && overlap(rect, t.rect)) {
        t.cut = true; lunge(); this.hitstop = Math.max(this.hitstop, 0.03); this.emit('snip');
        for (const g of this.gates) if (g.id === t.target) g.open = true;
        this.fx.burst(t.x + 4, rect.y, 8, { color: '#c9b78a', speed: 90, grav: 200 });
      }
    }
    if (dir !== 'down') for (const b of this.bells) {
      const r = this.effRect(b);
      if (b.ring <= 0 && overlap(rect, r)) {
        b.ring = 1.1; lunge(); this.hitstop = Math.max(this.hitstop, 0.03); this.emit('bell');
        for (const g of this.gates) if (g.id === b.target) g.open = true;
        this.fx.burst(r.x + 10, r.y, 12, { color: '#d9a82b', speed: 140, grav: 80 });
      }
    }
    if (dir !== 'down') for (const pr of this.projectiles) {
      if (!pr.dead && !pr.deflected && pr.kind !== 'sweep' && overlap(rect, pr.rect)) {
        // Deflect: send it back the way it came instead of deleting it.
        pr.vx = -pr.vx * 1.25; pr.vy = pr.kind === 'ember' ? -Math.abs(pr.vy) * 0.6 - 60 : -pr.vy * 0.8;
        pr.deflected = true; pr.life = Math.max(pr.life, 2.5); pr.color = '#ffd24a';
        lunge(); this.hitstop = Math.max(this.hitstop, 0.04); this.emit('snipe');
        this.fx.burst(pr.x, pr.y, 10, { color: pr.color, speed: 150, grav: 100, size: 2.5 });
      }
    }
    if (this.boss && !this.boss.defeated) for (const wp of this.boss.weakpoints()) {
      if (overlap(rect, wp)) { if (this.boss.hit(this, wp)) { p.nibHit = true; this.hitstop = Math.max(this.hitstop, 0.05); if (dir === 'down') p.pogo(); else p.nibHit = false; } return; }
    }
    const all = [...this.snails, ...this.hares, ...this.chargers, ...this.beetles, ...this.spiders, ...this.cherubs, ...this.mites, ...this.moths];
    for (const e of all) {
      if (!e.alive) continue;
      const r = this.effRect(e);
      if (!overlap(rect, r)) continue;
      if (e instanceof Snail) {
        if (dir === 'down') { p.pogo(); this.emit('pogo'); e.clang = 0.25; return; }
        e.clang = 0.25; p.nibHit = true; this.emit('clang'); return;
      }
      if (e instanceof Moth && !e.dim && dir === 'down') { p.die(); return; }
      if (dir === 'down') { this.killEnemy(e); p.pogo(); this.emit('pogo'); return; } lunge();
      if (e instanceof Spider || e instanceof Mite || e instanceof Hare || e instanceof Charger || e instanceof Beetle || (e instanceof Moth && !e.dim)) { this.killEnemy(e); p.nibHit = true; this.emit('snip'); return; }
      e.hurtT = 0.9; p.nibHit = true; this.emit('clang');
      this.fx.burst(r.x + r.w / 2, r.y + r.h / 2, 6, { color: '#d9a82b', speed: 90, size: 2 });
      return;
    }
    if (dir === 'down') {
      for (const s of this.seals) if (!s.taken && overlap(rect, s.rect)) { p.pogo(); this.emit('pogo'); this.hitstop = Math.max(this.hitstop, 0.035); return; }
      for (let ty = Math.floor(rect.y / TILE); ty <= Math.floor((rect.y + rect.h) / TILE); ty++)
        for (let tx = Math.floor(rect.x / TILE); tx <= Math.floor((rect.x + rect.w) / TILE); tx++)
          if (isHazardTile(this.tileAt(tx, ty))) { p.pogo(); this.emit('pogo'); this.fx.burst(p.x, p.y + HH, 6, { color: '#d9a82b', speed: 120 }); return; }
    }
  }
  killEnemy(e) {
    if (!e.alive) return;
    e.alive = false;
    this.hitstop = Math.max(this.hitstop, 0.045);
    this.emit('enemyDown');
    this.fx.burst(e.cx, e.cy, 16, { color: '#1b1410', speed: 170, size: 3, life: 0.7 });
  }

  // ---------- projectiles / wind ----------
  spawnProjectile(def) { const pr = new Projectile(def); this.projectiles.push(pr); return pr; }
  addWind(x, y, w, h, ax) {
    this.winds.push({ x: x - w / 2, y: y - h / 2, w, h, ax, ay: 0, life: 0.35 });
    if (this.winds.length > 48) this.winds.splice(0, this.winds.length - 48);
  }

  // ---------- bosses ----------
  onWraithPhase(n) {
    if (this.fold.state === 'folded') this.toggleFold();
    if (this.creases.length > 1) {
      const idx = this.creases.indexOf(this.crease);
      this.crease = this.creases[(idx + 1) % this.creases.length];
    }
    this.fx.addShake(6);
    this.emit('wraithPhase', { phase: n, axis: this.crease.axis });
    for (let i = 0; i < 24; i++) this.fx.burst(Math.random() * this.pxW, Math.random() * this.pxH * 0.7, 2, { color: '#e63222', speed: 80, life: 1.2, size: 3 });
  }
  tryBossHitFromBurst() {
    if (!this.boss || this.boss.defeated) return;
    const p = this.player;
    if (p.state !== 'normal' || p.burstTimer <= 0 || Math.hypot(p.vx, p.vy) < 260) return;
    for (const wp of this.boss.weakpoints()) {
      if (overlap(p.box, wp)) { if (this.boss.hit(this, wp)) { this.emit('bossHit'); this.fx.addShake(3); } return; }
    }
  }

  // ---------- hazards / triggers ----------
  checkTriggers() {
    const p = this.player, b = p.box;
    const ib = { x: b.x + 4, y: b.y + 4, w: b.w - 8, h: b.h - 6 };
    let dead = ib.y > this.pxH + 60;
    if (!this.settings.invincible) {
      if (!dead && this.surgeY != null && ib.y + ib.h > this.surgeY) dead = true;
      for (let ty = Math.floor(ib.y / TILE); !dead && ty <= Math.floor((ib.y + ib.h) / TILE); ty++)
        for (let tx = Math.floor(ib.x / TILE); tx <= Math.floor((ib.x + ib.w) / TILE); tx++) {
          const t = this.tileAt(tx, ty);
          if (isHazardTile(t)) {
            const top = t === T.THORN ? 14 : t === T.CHAR ? 0 : 8;
            const hz = { x: tx * TILE + 3, y: ty * TILE + top, w: TILE - 6, h: TILE - top };
            if (overlap(ib, hz)) { dead = true; break; }
          }
        }
      if (!dead) for (const bl of this.blades) if (overlap(ib, bl.rect)) { dead = true; break; }
      if (!dead) for (const pr of this.projectiles) if (!pr.dead && overlap(ib, pr.rect)) { dead = true; break; }
      if (!dead) for (const e of [...this.snails, ...this.hares, ...this.chargers, ...this.beetles, ...this.spiders, ...this.cherubs, ...this.mites, ...this.moths]) {
        if (!e.alive) continue;
        const r = this.effRect(e);
        if (!overlap(ib, r)) continue;
        const onTop = b.y + b.h <= r.y + 14 && p.vy >= 0;
        if (onTop) continue;
        if (p.burstTimer > 0 && Math.hypot(p.vx, p.vy) > 260) { if (!(e instanceof Snail)) this.killEnemy(e); continue; }
        if (e instanceof Moth && e.dim) continue;
        dead = true; break;
      }
    }
    if (dead && p.state !== 'dead') { p.die(); return; }
    if (p.vy >= 0) for (const bo of this.bouncers) {
      const r = this.effRect(bo);
      if (b.x < r.x + r.w && b.x + b.w > r.x && b.y + b.h >= r.y - 4 && b.y + b.h <= r.y + r.h + 6) {
        p.bounce(); bo.squish = 1; this.emit('bounce');
        this.fx.burst(r.x + r.w / 2, r.y, 14, { color: '#8f3f7a', speed: 160, grav: 220, angle: -Math.PI / 2, spread: 1.6 });
        break;
      }
    }
    for (const s of this.seals) if (!s.taken && overlap(b, this.effRect(s))) { s.taken = true; this.sealsTaken++; this.emit('seal'); this.fx.burst(s.x + 10, s.y + 10, 16, { color: '#ffd24a', speed: 160, grav: 40, size: 3 }); }
    for (const v of this.vials) if (!v.taken && overlap(b, this.effRect(v))) { v.taken = true; this.vialTaken = true; this.emit('vial'); this.fx.burst(v.x + 9, v.y + 13, 20, { color: '#8f3f7a', speed: 150, grav: 30, size: 3 }); }
    for (const c of this.checkpoints) if (!c.active && overlap(b, c)) {
      for (const o of this.checkpoints) o.active = false;
      c.active = true; c.ribbon = 1; this.checkpoint = c; this.emit('checkpoint');
      this.fx.burst(c.x + 24, c.y + 16, 14, { color: '#d9a82b', speed: 120, grav: 60 });
    }
    if (!this.completed && !this.locked && overlap(b, this.exit)) { this.completed = true; this.emit('exit'); }
    this.activeNote = null;
    for (const n of this.notes) if (Math.hypot(n.x - p.x, n.y - p.y) < n.r) { this.activeNote = n; break; }
  }

  // ---------- lifecycle ----------
  resetDynamic() {
    this.fold.reset(); this.ink.clearDynamic(); this.wantUnfold = false; this.foldBurn = 0;
    for (const o of this.plats) o.reset();
    for (const s of this.snails) s.reset();
    for (const s of this.hares) s.reset();
    for (const s of this.chargers) s.reset();
    for (const s of this.beetles) s.reset();
    for (const s of this.spiders) s.reset();
    for (const s of this.cherubs) s.reset();
    for (const s of this.mites) s.reset();
    for (const s of this.moths) s.reset();
    for (const b of this.blades) b.reset();
    for (const b of this.bouncers) b.reset();
    for (const b of this.bells) b.reset();
    this.projectiles.length = 0; this.winds.length = 0;
    if (this.surge) { this.surgeY = this.pxH + 120; this.surgeT = 0; }
    if (this.boss && this.boss.kind !== 'wraith') this.boss.reset();
  }
  respawn() {
    this.resetDynamic();
    const sp = this.checkpoint ? { x: this.checkpoint.spawnX, y: this.checkpoint.spawnY } : this.start;
    this.player.reset(sp.x, sp.y - HH);
    this.deaths++;
    this.emit('respawn');
  }
  useCheckpoint(c) { this.checkpoint = c; }

  updateSurge(dt) {
    if (!this.surge) return;
    this.surgeT += dt;
    if (this.surgeT < (this.surge.delay ?? 0)) return;
    this.surgeY -= (this.surge.speed ?? 26) * dt;
    if (this.surgeY < -120) this.surgeY = -120;
  }
  carryPlayer() {
    const p = this.player;
    if (p.state === 'dive') return;
    for (const o of this.plats) {
      const r = this.effRect(o), d = o.delta;
      if (!d.x && !d.y) continue;
      const feet = p.y + HH;
      if (p.x + HW > r.x && p.x - HW < r.x + r.w && Math.abs(feet - r.y) <= 6 && p.vy >= 0) { p.x += d.x; p.y += d.y; }
    }
  }
  applyRegions(dt) {
    const p = this.player;
    if (p.state === 'dive' || p.state === 'dead') return;
    for (const r of this.regions) {
      if (r.type !== 'wind' && r.type !== 'updraft') continue;
      const b = { x: (r.x || 0) * TILE, y: (r.y || 0) * TILE, w: (r.w || this.w) * TILE, h: (r.h || this.h) * TILE };
      if (!overlap(p.box, b)) continue;
      if (r.type === 'updraft') p.vy -= (r.force ?? 1200) * dt;
      else { p.vx += (r.ax ?? 600) * dt; p.vy += (r.ay ?? 0) * dt; }
    }
    for (const wd of this.winds) {
      wd.life -= dt;
      if (!overlap(p.box, wd)) continue;
      p.vx += wd.ax * dt; p.vy += wd.ay * dt;
      if (Math.random() < 0.12) this.fx.burst(p.x, p.y, 1, { color: '#cfe3ff', speed: 30, size: 2, grav: 0, life: 0.4 });
    }
    this.winds = this.winds.filter((wd) => wd.life > 0);
  }

  updateCrumbles(dt) {
    if (!this.crumbles.size) return;
    const p = this.player;
    if (p.state !== 'dead' && p.state !== 'dive') {
      const ty = Math.floor((p.y + HH + 3) / TILE);
      for (const px of [p.x - 8, p.x, p.x + 8]) {
        const c = this.crumbles.get(`${Math.floor(px / TILE)},${ty}`);
        if (c && c.state === 'idle') { c.state = 'shaking'; c.timer = 0.6; this.emit('crumbleWarn'); }
      }
    }
    for (const c of this.crumbles.values()) {
      if (c.state === 'idle') continue;
      c.timer -= dt;
      if (c.state === 'shaking' && c.timer <= 0) { c.state = 'gone'; c.timer = 3.0; this.emit('crumble'); this.player.y -= 0; }
      else if (c.state === 'gone' && c.timer <= 0) { c.state = 'idle'; if (this.playerOverlapsCrumble(c)) this.squirtPlayer(); }
    }
  }
  playerOverlapsCrumble(c) {
    const p = this.player;
    return Math.abs(p.x - (c.tx * TILE + 16)) < 26 && Math.abs(p.y + HH - c.ty * TILE) < 34;
  }
  updateBlights(dt) {
    for (const b of this.blights) {
      b.grow = Math.min(b.growMax, b.grow + dt * 5);
      b.eatT -= dt;
      if (b.eatT <= 0) {
        b.eatT = 0.45;
        const cx = (b.x + b.w / 2) * TILE, cy = (b.y + b.h / 2) * TILE;
        this.ink.eraseCircle(cx, cy, Math.max(b.w, b.h) * TILE * 0.55);
        this.fx.burst(cx + (rand() - 0.5) * b.w * TILE, cy + (rand() - 0.5) * b.h * TILE, 3, { color: '#cfcabb', speed: 24, grav: -10, life: 0.8 });
      }
    }
  }

  update(dt, input) {
    if (this.hitstop > 0) { this.hitstop -= dt; this.fx.update(dt * 0.25); return; }
    this.time += dt;
    const f = this.fold, p = this.player;
    if (input.pressed('jump')) p.buffer = PHYS.BUFFER;
    this.peek = input.down('preview') || input.down('peek');
    if (!this.completed && p.state !== 'dead') {
      if (this.settings.foldMode === 'hold') {
        if (input.pressed('fold') && f.state === 'flat') this.toggleFold();
        if (!input.down('fold') && (f.state === 'folded')) this.toggleFold();
      } else if (input.pressed('fold')) this.toggleFold();
      if (input.pressed('pin')) this.pinAction();
    }
    const ev = f.update(dt);
    if (ev) this.handleFoldEvent(ev);

    if (this.def.singe && f.state === 'folded') {
      this.foldBurn += dt;
      if (!this.singeWarned && this.foldBurn > FOLD.SINGE_TIME - FOLD.SINGE_WARN) { this.singeWarned = true; this.emit('singeWarn'); }
      if (this.foldBurn >= FOLD.SINGE_TIME) { this.emit('singeBurn'); this.foldBurn = 0; this.singeWarned = false; this.toggleFold(); }
    }

    if (f.state === 'anticipate') { this.fx.update(dt); this.updateSurge(dt); return; }
    for (const o of this.plats) o.update(dt, this.time);
    this.carryPlayer();
    p.update(dt, input);
    this.applyRegions(dt);
    for (const g of this.gates) g.update(dt);
    for (const t of this.threads) if (t.cut) t.fall = Math.min(1, t.fall + dt * 2);
    for (const b of this.blades) b.update(dt, this.time);
    for (const b of this.bouncers) b.update(dt);
    for (const b of this.bells) b.update(dt);
    for (const c of this.checkpoints) c.ribbon = Math.max(0, c.ribbon - dt * 0.5);

    for (const e of [...this.snails, ...this.hares, ...this.chargers, ...this.beetles, ...this.spiders, ...this.cherubs, ...this.mites, ...this.moths]) {
      if (!e.alive) continue;
      e.update(this, dt);
    }
    for (const pr of this.projectiles) pr.update(this, dt);
    this.projectiles = this.projectiles.filter((pr) => !pr.dead);

    this.ink.clearBoss();
    if (this.boss) this.boss.update(this, dt);
    this.tryBossHitFromBurst();
    if (this.boss && this.boss.defeated && this.locked) { this.locked = false; this.bossDown = true; this.emit('unlock'); }
    this.updateSurge(dt);
    this.ink.update(dt);
    this.fx.update(dt);
    this.updateCrumbles(dt);
    this.updateBlights(dt);
    if (p.state !== 'dead') this.checkTriggers();
  }
}
