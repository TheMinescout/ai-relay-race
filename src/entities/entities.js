// Plain-data entities. Each knows how to reset itself; behaviour that needs the world is in update(world, dt).
// `side` is the crease side the entity lives on (0/1). While the page is folded, entities on the lifted side
// are interacted with at their MIRRORED position (see World.effRect).
import { TILE } from '../core/config.js';

export class Snail {            // Ink-Snail Lancer: patrols, front is lethal, shell top is a Nib-Bounce stepping stone
  constructor(tx, ty) {
    this.w = 38; this.h = 26; this.x = tx * TILE + (TILE - this.w) / 2; this.y = (ty + 1) * TILE - this.h;
    this.dir = -1; this.speed = 34; this.home = { x: this.x, y: this.y, dir: this.dir }; this.t = 0; this.clang = 0;
  }
  reset() { this.x = this.home.x; this.y = this.home.y; this.dir = this.home.dir; this.clang = 0; }
  /** solidAt(px,py) -> bool, supplied by the world (fold-aware for home side, raw for the lifted side) */
  update(solidAt, dt) {
    this.t += dt; this.clang = Math.max(0, this.clang - dt);
    const nx = this.x + this.dir * this.speed * dt;
    const frontX = this.dir > 0 ? nx + this.w + 1 : nx - 1;
    const wall = solidAt(frontX, this.y + this.h / 2);
    const ground = solidAt(frontX, this.y + this.h + 3);
    if (wall || !ground) { this.dir = -this.dir; return; }
    this.x = nx;
  }
  get rect() { return { x: this.x, y: this.y, w: this.w, h: this.h }; }
}

export class Plat {             // movable wax-pinnable object (bridge plank, etc.)
  constructor(def, side) {
    this.x = def.x * TILE; this.y = def.y * TILE; this.w = def.w * TILE; this.h = (def.h || 1) * TILE;
    this.kind = def.kind || 'plank'; this.side = side; this.pinned = false; this.pinHome = null;
    this.home = { x: this.x, y: this.y, side };
  }
  reset() { this.x = this.home.x; this.y = this.home.y; this.side = this.home.side; this.pinned = false; this.pinHome = null; }
  get rect() { return { x: this.x, y: this.y, w: this.w, h: this.h }; }
}

export class Gate {             // slides open when its thread is snipped
  constructor(def) {
    this.id = def.id; this.x = def.x * TILE; this.y0 = def.y * TILE; this.w = (def.w || 1) * TILE; this.h = def.h * TILE;
    this.openDist = (def.open ?? def.h) * TILE; this.offset = 0; this.open = false;
  }
  update(dt) { const target = this.open ? this.openDist : 0; this.offset += Math.sign(target - this.offset) * Math.min(Math.abs(target - this.offset), 220 * dt); }
  get rect() { return { x: this.x, y: this.y0 - this.offset, w: this.w, h: this.h }; }
}

export class Thread {           // Binding Thread: snip with a forward/upward Nib flick
  constructor(def) { this.x = def.x * TILE + 12; this.y = def.y * TILE; this.w = 8; this.h = def.len * TILE; this.target = def.target; this.cut = false; this.fall = 0; }
  get rect() { return { x: this.x - 8, y: this.y, w: this.w + 16, h: this.h }; }
}

export class Checkpoint { constructor(tx, ty) { this.x = tx * TILE - 8; this.y = (ty - 1) * TILE; this.w = 48; this.h = 64; this.active = false; this.spawnX = tx * TILE + TILE / 2; this.spawnY = (ty + 1) * TILE; } }
export class Note { constructor(def) { this.x = def.x * TILE + 16; this.y = def.y * TILE; this.text = def.text; this.r = (def.r ?? 3.2) * TILE; this.who = def.who || 'Sir Cochlea'; } }
