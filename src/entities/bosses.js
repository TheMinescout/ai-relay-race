// Chapter climax encounters. Each boss owns its own readable attack loop and exposes weakpoints the
// player breaks with Nib-Bounces / Ink-Bursts. The renderer reads public fields, so bosses stay render-agnostic.
import { TILE } from '../core/config.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/* ---------------- Chapter 2: The Chimera of Misprints ---------------- */
export class Chimera {
  constructor() {
    this.kind = 'chimera'; this.t = 0; this.defeated = false; this.intro = 1.2;
    this.heads = [
      { x: 4.2 * TILE, y: 4.0 * TILE, hp: 3, max: 3, side: -1, fireT: 1.8, hurtT: 0, roar: 0, dead: false, kind: 'lion' },
      { x: 27.8 * TILE, y: 4.0 * TILE, hp: 3, max: 3, side: 1, fireT: 2.6, hurtT: 0, roar: 0, dead: false, kind: 'serpent' },
    ];
  }
  reset() { this.t = 0; this.defeated = false; for (const h of this.heads) { h.hp = h.max; h.hurtT = 0; h.dead = false; h.fireT = 1.8 + Math.random(); } }
  update(world, dt) {
    this.t += dt; this.intro = Math.max(0, this.intro - dt);
    const p = world.player;
    for (const h of this.heads) {
      h.hurtT = Math.max(0, h.hurtT - dt); h.roar = Math.max(0, h.roar - dt);
      if (h.dead) continue;
      h.x += Math.sin(this.t * 0.9 + h.side) * 10 * dt;
      h.y = 4.0 * TILE + Math.sin(this.t * 1.4 + h.side) * 14;
      h.fireT -= dt;
      if (h.fireT <= 0 && this.intro <= 0) {
        h.fireT = 2.4;
        const dx = p.x - h.x, dy = p.y - h.y, d = Math.hypot(dx, dy) || 1;
        world.spawnProjectile({ kind: 'note', x: h.x, y: h.y + 10, vx: (dx / d) * 190, vy: (dy / d) * 150, color: h.kind === 'lion' ? '#c9621e' : '#2a4c8a', w: 20, h: 14 });
        h.roar = 0.4; world.emit('roar');
      }
    }
    if (!this.defeated && this.heads.every((h) => h.dead)) {
      this.defeated = true; world.emit('bossDown');
      for (const h of this.heads) world.fx.burst(h.x, h.y, 40, { color: '#d9a82b', speed: 240, life: 1.1, size: 4 });
    }
  }
  weakpoints() { return this.heads.filter((h) => !h.dead).map((h) => ({ x: h.x - 22, y: h.y - 22, w: 44, h: 44, name: 'seal', head: h })); }
  hit(world, wp) {
    const h = wp.head;
    if (h.hurtT > 0 || h.dead) return false;
    h.hp--; h.hurtT = 0.55; h.roar = 0.4;
    world.fx.burst(h.x, h.y, 18, { color: '#e63222', speed: 190, size: 4, life: 0.7 });
    world.emit('bossHit');
    if (h.hp <= 0) { h.dead = true; world.fx.burst(h.x, h.y, 34, { color: '#d9a82b', speed: 250, size: 4, life: 1 }); world.emit('bossPart'); }
    return true;
  }
  get progress() { return this.heads.reduce((n, h) => n + (h.max - h.hp), 0) / this.heads.reduce((n, h) => n + h.max, 0); }
}

/* ---------------- Chapter 4: The Leviathan of the Uncharted Edge ---------------- */
export class Leviathan {
  constructor(def = {}) {
    this.kind = 'leviathan'; this.t = 0; this.defeated = false;
    this.n = 11; this.segs = []; this.rings = [{ i: 2, broken: false }, { i: 5, broken: false }, { i: 8, broken: false }];
    this.fireT = 2.0; this.hurtT = 0;
    this.amp = (def.amp ?? 1.6) * TILE; this.speed = def.speed ?? 0.6;
  }
  reset() { this.t = 0; this.defeated = false; this.fireT = 2.0; for (const r of this.rings) r.broken = false; }
  update(world, dt) {
    this.t += dt; this.hurtT = Math.max(0, this.hurtT - dt);
    const cx = world.pxW / 2, cy = world.pxH * 0.52;
    this.segs.length = 0;
    for (let i = 0; i < this.n; i++) {
      const u = i / (this.n - 1);
      const a = this.t * this.speed - u * 2.2;
      const x = cx + Math.cos(a) * (world.pxW * 0.32) * (1 - u * 0.25);
      const y = cy + Math.sin(a * 1.7) * this.amp * (0.4 + u * 0.6);
      this.segs.push({ x, y, r: 24 - u * 8 });
    }
    for (const s of this.segs) world.ink.fillCircle('boss', s.x, s.y, s.r);
    const head = this.segs[0];
    this.fireT -= dt;
    if (this.fireT <= 0 && !this.defeated) {
      this.fireT = 1.9;
      const p = world.player, d = Math.hypot(p.x - head.x, p.y - head.y) || 1;
      world.spawnProjectile({ kind: 'quill', x: head.x, y: head.y, vx: ((p.x - head.x) / d) * 260, vy: ((p.y - head.y) / d) * 260, color: '#8a6a3c', w: 26, h: 8, life: 4 });
      world.emit('quill');
    }
    if (!this.defeated && this.rings.every((r) => r.broken)) {
      this.defeated = true; world.emit('bossDown');
      for (const s of this.segs) world.fx.burst(s.x, s.y, 6, { color: '#d9a82b', speed: 160, life: 0.9, size: 3 });
    }
  }
  weakpoints() {
    return this.rings.filter((r) => !r.broken && this.segs[r.i]).map((r) => {
      const s = this.segs[r.i];
      return { x: s.x - 18, y: s.y - 18, w: 36, h: 36, name: 'ring', ring: r, seg: s };
    });
  }
  hit(world, wp) {
    if (wp.ring.broken) return false;
    wp.ring.broken = true;
    world.fx.burst(wp.seg.x, wp.seg.y, 24, { color: '#e63222', speed: 220, size: 4, life: 0.9 });
    world.emit('bossHit');
    return true;
  }
  get progress() { return this.rings.filter((r) => r.broken).length / this.rings.length; }
}

/* ---------------- Chapter 6: The Pumice Wraith ---------------- */
export class Wraith {
  constructor() {
    this.kind = 'wraith'; this.t = 0; this.defeated = false;
    this.x = 16 * TILE; this.y = 5 * TILE; this.vx = 0; this.vy = 0;
    this.phase = 0; this.maxPhase = 3; this.hp = 3; this.maxHp = 3;
    this.hurtT = 0; this.teleT = 3.0; this.sweepT = 2.2; this.state = 'float'; this.stateT = 0;
    this.alpha = 1; this.scrape = 0;
  }
  reset() {
    this.t = 0; this.defeated = false; this.x = 16 * TILE; this.y = 5 * TILE;
    this.phase = 0; this.hp = this.maxHp; this.hurtT = 0; this.teleT = 3; this.sweepT = 2.2; this.state = 'float'; this.alpha = 1;
  }
  update(world, dt) {
    if (this.defeated) { this.alpha = Math.max(0, this.alpha - dt * 0.5); return; }
    this.t += dt; this.hurtT = Math.max(0, this.hurtT - dt); this.stateT += dt; this.scrape = Math.max(0, this.scrape - dt);
    const p = world.player;
    this.teleT -= dt; this.sweepT -= dt;
    if (this.state === 'tele') {
      this.alpha = Math.max(0, 1 - this.stateT / 0.5);
      if (this.stateT >= 0.5) {
        this.x = Math.max(4 * TILE, Math.min(world.pxW - 4 * TILE, p.x + (Math.random() - 0.5) * 420));
        this.y = Math.max(3 * TILE, Math.min(world.pxH * 0.7, p.y - (120 + Math.random() * 80)));
        this.state = 'float'; this.alpha = 1; this.stateT = 0;
      }
    } else {
      const tx = p.x, ty = p.y - 150;
      this.vx += ((tx - this.x) * 0.9 - this.vx * 1.6) * dt;
      this.vy += ((ty - this.y) * 0.9 - this.vy * 1.6) * dt;
      this.x += this.vx * dt; this.y += this.vy * dt;
      this.x = Math.max(3 * TILE, Math.min(world.pxW - 3 * TILE, this.x));
      this.y = Math.max(2 * TILE, Math.min(world.pxH * 0.75, this.y));
      if (this.teleT <= 0) { this.teleT = 4.2 - this.phase * 0.5; this.state = 'tele'; this.stateT = 0; }
    }
    if (this.sweepT <= 0 && this.state === 'float') {
      this.sweepT = 2.6 - this.phase * 0.4;
      const dir = p.x < this.x ? -1 : 1;
      world.spawnProjectile({ kind: 'sweep', x: this.x + dir * 30, y: this.y - 30, w: 64, h: 90, vx: dir * (430 + this.phase * 60), color: '#cfcabb', life: 3 });
      this.scrape = 0.6; world.emit('scrape');
    }
  }
  weakpoints() {
    if (this.defeated || this.state === 'tele') return [];
    return [{ x: this.x - 26, y: this.y - 34, w: 52, h: 68, name: 'shroud' }];
  }
  hit(world, wp) {
    if (this.hurtT > 0 || this.defeated) return false;
    this.hp--; this.hurtT = 0.7;
    world.fx.burst(this.x, this.y, 22, { color: '#e63222', speed: 220, size: 4, life: 0.8 });
    world.emit('bossHit');
    if (this.hp <= 0) {
      this.phase++;
      if (this.phase >= this.maxPhase) {
        this.defeated = true; world.emit('bossDown');
        for (let i = 0; i < 6; i++) world.fx.burst(this.x + (Math.random() - 0.5) * 80, this.y + (Math.random() - 0.5) * 80, 30, { color: '#e63222', speed: 260, size: 5, life: 1.3 });
      } else {
        this.hp = this.maxHp; this.hurtT = 1.4;
        world.onWraithPhase(this.phase);
      }
    }
    return true;
  }
  get progress() { return (this.phase + (this.maxHp - this.hp) / this.maxHp) / this.maxPhase; }
}

/* ---------------- Chapter 7: The Cinder-Moth Swarm / Binding of the Codex ---------------- */
export class CinderSwarm {
  constructor() {
    this.kind = 'swarm'; this.t = 0; this.defeated = false;
    this.anchors = Array.from({ length: 7 }, (_, i) => ({
      x: (4 + i * 4) * TILE, y: (i % 2 === 0 ? 3.2 : 2.2) * TILE, lit: false, glow: 0,
    }));
    this.spawnT = 1.2;
  }
  reset() { this.t = 0; this.defeated = false; this.spawnT = 1.2; for (const a of this.anchors) { a.lit = false; a.glow = 0; } }
  update(world, dt) {
    this.t += dt;
    const p = world.player;
    for (const a of this.anchors) {
      a.glow = Math.max(0, a.glow - dt);
      if (a.lit) continue;
      const r = { x: a.x - 22, y: a.y - 22, w: 44, h: 44 };
      if (p.box.x < r.x + r.w && p.box.x + p.box.w > r.x && p.box.y < r.y + r.h && p.box.y + p.box.h > r.y) {
        a.lit = true; a.glow = 1.4; world.emit('colophon'); world.fx.burst(a.x, a.y, 26, { color: '#ffd24a', speed: 200, size: 4, life: 1 });
      }
    }
    this.spawnT -= dt;
    if (this.spawnT <= 0 && !this.defeated) {
      this.spawnT = Math.max(0.7, 1.5 - this.anchors.filter((a) => a.lit).length * 0.1);
      world.spawnProjectile({ kind: 'ember', x: 3 * TILE + Math.random() * (world.pxW - 6 * TILE), y: -20, vx: (Math.random() - 0.5) * 40, vy: 60, color: '#ff6a1e', w: 18, h: 18, life: 9 });
    }
    if (!this.defeated && this.anchors.every((a) => a.lit)) {
      this.defeated = true; world.emit('bossDown');
      for (const a of this.anchors) world.fx.burst(a.x, a.y, 30, { color: '#ffd24a', speed: 280, size: 5, life: 1.4 });
    }
  }
  weakpoints() { return []; }
  hit() { return false; }
  get progress() { return this.anchors.filter((a) => a.lit).length / this.anchors.length; }
}
