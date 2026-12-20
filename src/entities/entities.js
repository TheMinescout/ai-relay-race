// Plain-data entities. Each knows how to reset itself; behaviour that needs the world is in update(world, dt).
// `side` is the crease side an object lives on (0/1). While the page is folded, objects on the lifted side
// are interacted with at their MIRRORED position (see World.effRect).
import { TILE, PHYS } from '../core/config.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

class Enemy {
  constructor(tx, ty, w, h, fly = false) {
    this.w = w; this.h = h;
    this.x = tx * TILE + (TILE - w) / 2;
    this.y = fly ? ty * TILE + (TILE - h) / 2 : (ty + 1) * TILE - h;
    this.alive = true; this.hurtT = 0; this.t = Math.random() * 3;
    this.home = { x: this.x, y: this.y };
  }
  reset() { this.x = this.home.x; this.y = this.home.y; this.alive = true; this.hurtT = 0; }
  get rect() { return { x: this.x, y: this.y, w: this.w, h: this.h }; }
  get cx() { return this.x + this.w / 2; }
  get cy() { return this.y + this.h / 2; }
}

export class Snail extends Enemy {      // Ink-Snail Lancer: front is lethal, shell top is a Nib-Bounce stone
  constructor(tx, ty) {
    super(tx, ty, 38, 26);
    this.dir = -1; this.speed = 34; this.home.dir = this.dir; this.clang = 0;
  }
  reset() { super.reset(); this.dir = this.home.dir; this.clang = 0; }
  update(world, dt) {
    this.t += dt; this.clang = Math.max(0, this.clang - dt);
    const nx = this.x + this.dir * this.speed * dt;
    const frontX = this.dir > 0 ? nx + this.w + 1 : nx - 1;
    const wall = world.entSolid(this, frontX, this.y + this.h / 2);
    const ground = world.entSolid(this, frontX, this.y + this.h + 3);
    if (wall || !ground) { this.dir = -this.dir; return; }
    this.x = nx;
  }
}

export class Hare extends Enemy {       // Trumpet Hare: fires musical-note projectiles along a staff line
  constructor(tx, ty) {
    super(tx, ty, 30, 40);
    this.dir = -1; this.fireT = 1.2 + Math.random(); this.blink = 0;
  }
  reset() { super.reset(); this.fireT = 1.2; this.blink = 0; }
  update(world, dt) {
    this.t += dt; this.fireT -= dt; this.blink = Math.max(0, this.blink - dt);
    const p = world.player;
    if (Math.abs(p.y - this.cy) < 220) this.dir = p.x < this.cx ? -1 : 1;
    if (this.fireT <= 0) {
      this.fireT = 2.2;
      if (Math.abs(p.x - this.cx) < 520) {
        world.spawnProjectile({ kind: 'note', x: this.cx + this.dir * 16, y: this.cy - 4, vx: this.dir * 165, vy: 0, color: '#2a4c8a' });
        world.emit('noteShot');
        this.blink = 0.25;
      }
    }
  }
}

export class Charger extends Enemy {    // Halberdier Mouse: patrols, then charges and spills black ink behind
  constructor(tx, ty) {
    super(tx, ty, 40, 30);
    this.dir = -1; this.speed = 52; this.charging = 0; this.home.dir = -1; this.trailT = 0;
  }
  reset() { super.reset(); this.dir = this.home.dir; this.charging = 0; }
  update(world, dt) {
    this.t += dt; this.trailT -= dt;
    const p = world.player;
    const sameBand = Math.abs(p.cy - this.cy) < 56;
    if (sameBand && Math.abs(p.x - this.cx) < 300) { this.dir = p.x < this.cx ? -1 : 1; this.charging = 0.5; }
    else if (this.charging > 0) { this.charging -= dt; if (this.charging <= 0) this.dir = -this.dir; }
    const sp = this.speed * (this.charging > 0 ? 3.1 : 1);
    const nx = this.x + this.dir * sp * dt;
    const frontX = this.dir > 0 ? nx + this.w + 1 : nx - 1;
    if (world.entSolid(this, frontX, this.y + this.h / 2) || !world.entSolid(this, frontX, this.y + this.h + 3)) {
      this.dir = -this.dir; this.charging = 0; return;
    }
    this.x = nx;
    if (this.charging > 0 && this.trailT <= 0) {
      this.trailT = 0.09;
      world.ink.fillCircle('dyn', this.cx, this.y + this.h - 2, 9);
    }
  }
}

export class Beetle extends Enemy {     // Iron-Gall Beetle: patrols inside wet ink, chases divers
  constructor(tx, ty) {
    super(tx, ty, 34, 20);
    this.dir = -1; this.speed = 40; this.home.dir = -1;
  }
  reset() { super.reset(); this.dir = this.home.dir; }
  update(world, dt) {
    this.t += dt;
    const p = world.player;
    if (p.state === 'dive' && Math.hypot(p.x - this.cx, p.y - this.cy) < 130) this.dir = p.x < this.cx ? -1 : 1;
    const nx = this.x + this.dir * this.speed * dt;
    const inInk = world.inkAtPx(nx + (this.dir > 0 ? this.w : 0), this.cy);
    if (!inInk) { this.dir = -this.dir; return; }
    this.x = nx;
  }
}

export class Spider extends Enemy {     // Compass Spider: walks a tight arc, drawing an ink circle; snip the pin
  constructor(tx, ty) {
    super(tx, ty, 36, 26, true);
    this.cx0 = this.cx; this.cy0 = this.cy; this.ang = 0; this.dir = 1; this.r = 52;
  }
  reset() { super.reset(); this.ang = 0; this.cx0 = this.x + this.w / 2; this.cy0 = this.y + this.h / 2; }
  update(world, dt) {
    this.t += dt; this.ang += this.dir * dt * 0.9;
    this.x = this.cx0 + Math.cos(this.ang) * this.r - this.w / 2;
    this.y = this.cy0 + Math.sin(this.ang) * this.r - this.h / 2;
  }
}

export class Cherub extends Enemy {     // Astrolabe Cherub: puffs rhythmic wind gusts along a channel
  constructor(tx, ty) {
    super(tx, ty, 30, 30, true);
    this.baseX = this.x; this.baseY = this.y; this.gust = 0; this.gustAdded = false; this.cycle = Math.random() * 3; this.dir = -1;
  }
  reset() { super.reset(); this.gust = 0; this.gustAdded = false; this.cycle = 0; }
  update(world, dt) {
    this.t += dt; this.cycle += dt;
    this.y = this.baseY + Math.sin(this.t * 1.6) * 8;
    const p = world.player;
    this.dir = p.x < this.cx ? -1 : 1;
    if (this.cycle > 2.6) { this.gust = 0.45; this.gustAdded = false; this.cycle = 0; world.emit('gust'); }
    this.gust = Math.max(0, this.gust - dt);
    if (this.gust > 0 && !this.gustAdded) {
      this.gustAdded = true;
      world.addWind(this.cx + this.dir * 20, this.cy, 170, 96, this.dir * 900);
    }
  }
}

export class Mite extends Enemy {       // Eraser Mite: eats Blotted Imprints / wet ink; killed by an Ink-Burst
  constructor(tx, ty) {
    super(tx, ty, 20, 14);
    this.dir = 1; this.speed = 70; this.home.dir = 1;
  }
  reset() { super.reset(); this.dir = this.home.dir; }
  update(world, dt) {
    this.t += dt;
    const p = world.player;
    if (Math.abs(p.x - this.cx) < 260) this.dir = p.x < this.cx ? -1 : 1;
    const nx = this.x + this.dir * this.speed * dt;
    const frontX = this.dir > 0 ? nx + this.w + 1 : nx - 1;
    if (world.entSolid(this, frontX, this.y + this.h / 2) || !world.entSolid(this, frontX, this.y + this.h + 3)) { this.dir = -this.dir; return; }
    this.x = nx;
    // erases wet ink and imprints it brushes through
    if (this.t % 0.08 < dt) world.ink.eraseCircle(this.cx, this.cy, 14);
  }
}

export class Moth extends Enemy {       // Ember Moth: lethal while bright; safe to pogo during the dim cycle
  constructor(tx, ty) {
    super(tx, ty, 26, 20, true);
    this.baseX = this.x; this.baseY = this.y; this.phase = Math.random() * 6.28;
  }
  reset() { super.reset(); this.phase = 0; }
  update(world, dt) {
    this.t += dt;
    this.x = this.baseX + Math.sin(this.t * 1.1 + this.phase) * 40;
    this.y = this.baseY + Math.cos(this.t * 0.8 + this.phase) * 22;
  }
  get dim() { return (this.t % 2.4) > 1.55; }
}

export class Bouncer {                  // Bounce Blossom (dew-lens bud): launches Rubric skyward
  constructor(tx, ty) {
    this.x = tx * TILE + 2; this.y = (ty + 1) * TILE - 16; this.w = 28; this.h = 16;
    this.squish = 0; this.home = { x: this.x, y: this.y };
  }
  reset() { this.squish = 0; }
  get rect() { return { x: this.x, y: this.y, w: this.w, h: this.h }; }
  update(dt) { this.squish = Math.max(0, this.squish - dt * 2.4); }
}

export class Bell {                     // Brass Bell: a forward Nib flick rings it
  constructor(tx, ty) {
    this.x = tx * TILE + 5; this.y = ty * TILE + 4; this.w = 22; this.h = 26;
    this.ring = 0; this.target = null; this.home = { x: this.x, y: this.y };
  }
  reset() { this.ring = 0; }
  get rect() { return { x: this.x, y: this.y, w: this.w, h: this.h }; }
  update(dt) { this.ring = Math.max(0, this.ring - dt); }
}

export class Seal {                     // Gold-Leaf Seal collectible
  constructor(tx, ty) {
    this.x = tx * TILE + 6; this.y = ty * TILE + 6; this.w = 20; this.h = 20;
    this.taken = false; this.bob = Math.random() * 6.28;
  }
  reset() { this.taken = false; }
  get rect() { return { x: this.x, y: this.y, w: this.w, h: this.h }; }
}

export class Vial {                     // Pigment Vial collectible
  constructor(tx, ty) {
    this.x = tx * TILE + 7; this.y = ty * TILE + 3; this.w = 18; this.h = 26;
    this.taken = false; this.bob = Math.random() * 6.28;
  }
  reset() { this.taken = false; }
  get rect() { return { x: this.x, y: this.y, w: this.w, h: this.h }; }
}

export class Plat {                     // movable wax-pinnable object, optionally moving / orbiting
  constructor(def, side) {
    this.x = def.x * TILE; this.y = def.y * TILE; this.w = def.w * TILE; this.h = (def.h || 1) * TILE;
    this.kind = def.kind || 'plank'; this.side = side; this.pinned = false; this.pinHome = null;
    this.move = def.move || null; this.orbit = def.orbit || null;
    this.phase = def.phase || 0; this.prevX = this.x; this.prevY = this.y;
    this.home = { x: this.x, y: this.y, side };
  }
  reset() {
    this.x = this.home.x; this.y = this.home.y; this.side = this.home.side; this.pinned = false; this.pinHome = null;
    this.prevX = this.x; this.prevY = this.y;
  }
  update(dt, t) {
    this.prevX = this.x; this.prevY = this.y;
    if (this.pinned) return;
    if (this.move) {
      const m = this.move, k = Math.sin((t / (m.period || 4)) * Math.PI * 2 + (m.phase || 0));
      if (m.axis === 'y') this.y = this.home.y + k * (m.range || 2) * TILE;
      else this.x = this.home.x + k * (m.range || 2) * TILE;
    } else if (this.orbit) {
      const o = this.orbit, a = (t / (o.period || 6)) * Math.PI * 2 + (o.phase || 0);
      this.x = (o.cx * TILE) + Math.cos(a) * (o.r * TILE) - this.w / 2;
      this.y = (o.cy * TILE) + Math.sin(a) * (o.r * TILE) - this.h / 2;
    }
  }
  get rect() { return { x: this.x, y: this.y, w: this.w, h: this.h }; }
  get delta() { return { x: this.x - this.prevX, y: this.y - this.prevY }; }
}

export class Gate {                     // slides open when its thread is snipped or its bell rung
  constructor(def) {
    this.id = def.id; this.x = def.x * TILE; this.y0 = def.y * TILE; this.w = (def.w || 1) * TILE; this.h = def.h * TILE;
    this.openDist = (def.open ?? def.h) * TILE; this.offset = 0; this.open = false;
  }
  update(dt) { const target = this.open ? this.openDist : 0; this.offset += Math.sign(target - this.offset) * Math.min(Math.abs(target - this.offset), 220 * dt); }
  reset() { this.open = false; this.offset = 0; }
  get rect() { return { x: this.x, y: this.y0 - this.offset, w: this.w, h: this.h }; }
}

export class Thread {                   // Binding Thread: snip with a forward/upward Nib flick
  constructor(def) {
    this.x = def.x * TILE + 12; this.y = def.y * TILE; this.w = 8; this.h = def.len * TILE;
    this.target = def.target; this.cut = false; this.fall = 0;
  }
  reset() { this.cut = false; this.fall = 0; }
  get rect() { return { x: this.x - 8, y: this.y, w: this.w + 16, h: this.h }; }
}

export class Checkpoint { constructor(tx, ty) { this.x = tx * TILE - 8; this.y = (ty - 1) * TILE; this.w = 48; this.h = 64; this.active = false; this.spawnX = tx * TILE + TILE / 2; this.spawnY = (ty + 1) * TILE; this.ribbon = 0; } }

export class Note { constructor(def) { this.x = def.x * TILE + 16; this.y = def.y * TILE; this.text = def.text; this.r = (def.r ?? 3.2) * TILE; this.who = def.who || 'Sir Cochlea'; } }

export class Blade {                    // sweeping scrape-knife / falling blade hazard
  constructor(def) {
    this.x = def.x * TILE; this.y = def.y * TILE; this.w = (def.w || 1) * TILE; this.h = (def.h || 1) * TILE;
    this.axis = def.axis || 'y'; this.range = (def.range || 4) * TILE; this.period = def.period || 3.4; this.phase = def.phase || 0;
    this.x0 = this.x; this.y0 = this.y; this.home = { x: this.x, y: this.y };
  }
  reset() { this.x = this.x0; this.y = this.y0; }
  update(dt, t) {
    const k = Math.sin((t / this.period) * Math.PI * 2 + this.phase);
    if (this.axis === 'y') this.y = this.y0 + k * this.range; else this.x = this.x0 + k * this.range;
  }
  get rect() { return { x: this.x, y: this.y, w: this.w, h: this.h }; }
}
