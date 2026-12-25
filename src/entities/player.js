// Rubric. A tiny state machine (normal | dive | dead) with all the platforming forgiveness from GDD section 7.
// Position (x,y) is the CENTER of the collision box (2*HW x 2*HH px).
import { PHYS as P, TILE } from '../core/config.js';

export const HW = 9;
export const HH = 13;
const approach = (v, t, d) => (v < t ? Math.min(v + d, t) : Math.max(v - d, t));
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

export class Player {
  constructor(world) { this.world = world; this.reset(0, 0); }

  reset(x, y) {
    this.x = x; this.y = y; this.vx = 0; this.vy = 0; this.facing = 1;
    this.state = 'normal'; this.grounded = false; this.coyote = 0; this.buffer = 0;
    this.wallDir = 0; this.wallDirMem = 0; this.wallCoyote = 0; this.wallLock = 0;
    this.jumping = false; this.burstTimer = 0; this.diveLock = 0; this.groundTime = 0;
    this.pips = this.world.maxPips();
    this.nibT = 0; this.nibCd = 0; this.nibDir = null; this.nibHit = false;
    this.slam = false; this.deadT = 0; this.time = 0; this.sx = 1; this.sy = 1;
    this.dvx = 0; this.dvy = 0; this.lastDir = { x: 1, y: 0 }; this.diving = false; this.inInk = false; this.dropT = 0;
    this.lastImpact = 0; this.skidT = 0; this.trailT = 0; this.idleT = 0; this.blink = 0;
  }
  get box() { return { x: this.x - HW, y: this.y - HH, w: HW * 2, h: HH * 2 }; }

  // ------------------------------------------------------------------ main update
  update(dt, input) {
    const w = this.world;
    this.time += dt;
    if (this.state === 'dead') { this.deadT -= dt; if (this.deadT <= 0) w.respawn(); return; }
    const ax = (input.down('right') ? 1 : 0) - (input.down('left') ? 1 : 0);
    const ay = (input.down('down') ? 1 : 0) - (input.down('up') ? 1 : 0);
    this.sx += (1 - this.sx) * (1 - Math.exp(-14 * dt)); this.sy += (1 - this.sy) * (1 - Math.exp(-14 * dt));
    this.diveLock -= dt; this.nibCd -= dt;
    if (input.pressed('jump')) this.buffer = P.BUFFER;

    if (this.state === 'dive') this.updateDive(dt, input, ax, ay);
    else this.updateNormal(dt, input, ax, ay);

    // Ink Reserve: refill on dry ground (150ms) or inside any wet ink
    if (this.grounded) this.groundTime += dt; else this.groundTime = 0;
    if (this.groundTime >= P.PIP_REFILL_GROUND || this.state === 'dive') this.pips = w.maxPips();
  }

  // ------------------------------------------------------------------ normal movement
  updateNormal(dt, input, ax, ay) {
    const w = this.world;
    this.buffer -= dt; this.coyote -= dt; this.wallCoyote -= dt; this.burstTimer -= dt; this.wallLock -= dt; this.dropT -= dt;
    const wasGrounded = this.grounded;
    const preVy = this.vy;

    // contacts
    const wl = this.touching(-1), wr = this.touching(1);
    this.wallDir = wl ? -1 : wr ? 1 : 0;
    if (this.wallDir) { this.wallCoyote = P.WALL_COYOTE; this.wallDirMem = this.wallDir; }

    // try to enter Ink-Dive
    if (input.down('dive') && this.diveLock <= 0 && this.tryEnterDive(input)) return;

    // nib
    if (input.pressed('nib') && this.nibCd <= 0) this.startNib(input);
    if (this.nibT > 0) {
      this.nibT -= dt;
      w.nibStrike(this, this.nibRect(), this.nibDir);
    }
    // blot
    if (input.pressed('blot') && w.abilities.blot && this.pips > 0 && !this.slam) this.startBlot();

    // face the direction of travel (also in the air when momentum carries the body)
    if (ax !== 0) this.facing = ax;
    else if (!this.grounded && Math.abs(this.vx) > 30) this.facing = Math.sign(this.vx);

    // horizontal
    if (this.wallLock <= 0) {
      const target = ax * P.RUN;
      const over = Math.abs(this.vx) > P.RUN + 1;
      if (over && (ax === 0 || Math.sign(this.vx) === ax)) {
        // Ink-Burst momentum bleeds off smoothly instead of snapping to run speed (GDD 7)
        const k = this.grounded ? 4 : 1;
        this.vx = Math.sign(this.vx) * (P.RUN + (Math.abs(this.vx) - P.RUN) * Math.exp(-P.OVERSPEED_DECAY * k * dt));
        if (ax !== 0) this.vx = Math.sign(this.vx) * Math.max(Math.abs(this.vx), P.RUN);
      } else {
        let a;
        if (this.grounded) a = (ax === 0 || (this.vx !== 0 && Math.sign(this.vx) !== ax)) ? P.RUN_DECEL : P.RUN_ACCEL;
        else a = ax === 0 ? P.AIR_DECEL : (this.vx !== 0 && Math.sign(this.vx) !== ax ? P.AIR_TURN : P.AIR_ACCEL);
        if (this.burstTimer > 0) a *= 0.25;
        if (this.grounded && ax !== 0 && this.vx !== 0 && Math.sign(this.vx) !== ax && Math.abs(this.vx) > 150 && this.skidT <= 0) {
          this.skidT = 0.12; w.fx.burst(this.x, this.y + HH, 4, { color: '#e63222', speed: 50, size: 2, grav: 150, angle: -Math.PI / 2, spread: 1.2 });
        }
        this.vx = approach(this.vx, target, a * dt);
      }
    }
    this.skidT -= dt;

    // gravity (none during the short post-burst float)
    if (this.burstTimer <= 0) {
      let g = this.vy < 0 ? P.GRAV_UP : P.GRAV_DOWN;
      if (Math.abs(this.vy) < P.APEX_V && input.down('jump') && !this.grounded) g *= P.APEX_MULT;
      this.vy = Math.min(this.vy + g * dt, P.TERM);
      if (this.slam) this.vy = Math.max(this.vy, P.SLAM_V);
    }
    if (this.jumping && !input.down('jump') && this.vy < -P.JUMP_CUT) this.vy = -P.JUMP_CUT;   // variable jump
    if (this.vy >= 0) this.jumping = false;
    // wall slide
    if (!this.grounded && this.wallDir && this.vy > 0 && ax === this.wallDir && this.burstTimer <= 0) {
      this.vy = Math.min(this.vy, P.WALL_SLIDE);
      if (Math.random() < 0.25) w.fx.burst(this.x + this.wallDir * HW, this.y, 1, { color: '#e63222', speed: 20, size: 2, grav: 30 });
    }

    // jump (buffered + coyote), wall jump
    if (this.buffer > 0) {
      if (this.coyote > 0) this.groundJump(input, ay);
      else if (!this.grounded && this.wallCoyote > 0) this.wallJump();
    }

    this.grounded = false;
    this.moveX(this.vx * dt);
    this.moveY(this.vy * dt, input.down('down') && input.pressed('jump'));
    if (this.grounded) {
      this.coyote = P.COYOTE;
      if (!wasGrounded) this.land(preVy);
    }
    if (this.vx !== 0 && this.grounded === false && this.burstTimer > 0 || Math.abs(this.vx) > P.RUN * 1.2) this.trail(dt);
    if (this.grounded && Math.abs(this.vx) > 40) this.trail(dt, 0.5);
    if (this.grounded && Math.abs(this.vx) < 8) this.idleT += dt; else this.idleT = 0;
    this.blink -= dt; if (this.blink < -3) this.blink = 0.16;
  }

  groundJump(input) {
    const w = this.world;
    let v = P.JUMP_V;
    if (w.canVault(this)) { v = P.VAULT_V; w.consumeVault(); w.fx.burst(this.x, this.y + HH, 18, { color: '#d9a82b', speed: 180, grav: 80, angle: -Math.PI / 2, spread: 1.6, life: 0.7 }); }
    this.vy = -v; this.jumping = true; this.coyote = 0; this.buffer = 0; this.grounded = false;
    this.sx = 0.78; this.sy = 1.28;
    w.emit('jump');
  }
  wallJump() {
    const dir = -this.wallDirMem;
    this.vx = dir * P.WALL_JUMP_VX; this.vy = -P.WALL_JUMP_VY; this.wallLock = P.WALL_LOCK; this.facing = dir;
    this.jumping = true; this.buffer = 0; this.wallCoyote = 0; this.sx = 0.8; this.sy = 1.25;
    this.world.fx.burst(this.x - dir * HW, this.y, 6, { color: '#e63222', speed: 80, size: 2.5, grav: 200, angle: dir > 0 ? Math.PI : 0, spread: 1.4 });
    this.world.emit('walljump');
  }
  land(preVy) {
    this.sx = 1.3; this.sy = 0.7; this.lastImpact = preVy;
    if (preVy > 250) { this.world.emit('land', { v: preVy }); this.world.fx.burst(this.x, this.y + HH, 5, { color: '#a68a58', speed: 70, size: 2, grav: 100, angle: -Math.PI / 2, spread: 2.6 }); }
    if (this.slam) { this.slam = false; this.splat(this.x, this.y + HH); }
  }
  trail(dt, rate = 1) { this.trailT -= dt * rate; if (this.trailT <= 0) { this.trailT = 0.05; this.world.fx.burst(this.x, this.y + 4, 1, { color: '#c42a1c', speed: 8, size: 3, grav: 0, life: 0.9 }); } }

  // ------------------------------------------------------------------ nib / pogo
  startNib(input) {
    this.nibT = P.NIB_TIME; this.nibCd = P.NIB_CD; this.nibHit = false;
    if (input.down('up')) this.nibDir = 'up';
    else if (input.down('down') && !this.grounded) this.nibDir = 'down';
    else this.nibDir = 'fwd';
    // Forward flick carries a step of momentum (applied on connect in World.nibStrike).
    this.world.emit('nib');
  }
  nibRect() {
    const R = P.NIB_REACH;
    switch (this.nibDir) {
      case 'up': return { x: this.x - 15, y: this.y - HH - R, w: 30, h: R };
      case 'down': return { x: this.x - HW - 3, y: this.y + HH - 2, w: HW * 2 + 6, h: R - 6 };
      default: return { x: this.facing > 0 ? this.x + HW - 2 : this.x - HW - R + 2, y: this.y - 17, w: R, h: 34 };
    }
  }
  bounce() {
    this.vy = -P.BOUNCE_V; this.grounded = false; this.coyote = 0; this.jumping = true;
    this.slam = false; this.burstTimer = 0; this.sx = 0.72; this.sy = 1.38;
    this.world.fx.burst(this.x, this.y + HH, 10, { color: '#8f3f7a', speed: 150, grav: 200, angle: -Math.PI / 2, spread: 1.8 });
  }
  pogo() {
    this.vy = -P.POGO_V; this.grounded = false; this.coyote = 0; this.jumping = false; this.slam = false;
    this.burstTimer = 0; this.wallLock = 0; this.nibHit = true; this.sx = 0.8; this.sy = 1.25; this.nibT = 0;
    this.nibCd = 0; // pogo refreshes the nib, enabling pogo → slash → pogo aerial chains
    this.world.fx.burst(this.x, this.y + HH, 8, { color: '#d9a82b', speed: 140, grav: 200, angle: Math.PI / 2, spread: 2 });
  }

  // ------------------------------------------------------------------ blot-drop
  startBlot() {
    if (this.grounded) this.splat(this.x, this.y + HH);
    else if (this.wallDir) this.splat(this.x + this.wallDir * (HW + 1), this.y);
    else { this.slam = true; this.vy = P.SLAM_V; this.vx *= 0.3; this.burstTimer = 0; this.world.emit('slam'); }
  }
  splat(x, y) {
    if (this.pips <= 0) return;
    this.pips--; this.groundTime = 0; this.slam = false;
    this.world.ink.fillCircle('dyn', x, y, P.BLOT_R);
    this.world.fx.burst(x, y, 22, { color: '#1b1410', speed: 200, grav: 600, angle: -Math.PI / 2, spread: 2.6, size: 3.5 });
    this.world.fx.addShake(2);
    this.world.emit('splash');
  }

  // ------------------------------------------------------------------ ink dive / burst
  tryEnterDive(input) {
    const w = this.world, b = this.box;
    const probes = [[this.x, this.y], [this.x, b.y + b.h + 4], [b.x - 4, this.y], [b.x + b.w + 4, this.y], [this.x, b.y - 4]];
    for (const [px, py] of probes) {
      if (!w.inkAtPx(px, py)) continue;
      this.x = px; this.y = py;                    // melt into the ink
      this.state = 'dive'; this.diving = true; this.slam = false; this.jumping = false; this.nibT = 0;
      const sp = Math.min(Math.hypot(this.vx, this.vy), P.DIVE_SPEED);
      const d = Math.hypot(this.vx, this.vy) || 1;
      this.dvx = (this.vx / d) * sp * 0.6; this.dvy = (this.vy / d) * sp * 0.6;
      this.vx = this.vy = 0; this.sx = 1.4; this.sy = 0.6; this.buffer = 0;
      w.fx.burst(this.x, this.y, 12, { color: '#e63222', speed: 130, grav: 300, size: 2.5 });
      w.emit('dive');
      return true;
    }
    return false;
  }
  updateDive(dt, input, ax, ay) {
    const w = this.world;
    let dx = ax, dy = ay; const m = Math.hypot(dx, dy);
    if (m > 0) { dx /= m; dy /= m; this.lastDir = { x: dx, y: dy }; if (ax) this.facing = ax; }
    const tx = dx * P.DIVE_SPEED, ty = dy * P.DIVE_SPEED;
    const ac = (m > 0 ? P.DIVE_ACCEL : P.DIVE_ACCEL * 1.5) * dt;
    this.dvx = approach(this.dvx, tx, ac); this.dvy = approach(this.dvy, ty, ac);
    this.grounded = false; this.coyote = 0;
    this.trail(dt, 2);

    if (input.pressed('jump')) { this.burst(m > 0 ? { x: dx, y: dy } : { x: 0, y: -1 }); return; }
    if (!input.down('dive')) { this.exitDive(false); return; }

    const sp = Math.hypot(this.dvx, this.dvy);
    if (sp < 1) return;
    const steps = Math.max(1, Math.ceil(sp * dt / 3));
    for (let i = 0; i < steps; i++) {
      const sx = this.dvx * dt / steps, sy = this.dvy * dt / steps;
      if (w.inkAtPx(this.x + sx, this.y + sy)) { this.x += sx; this.y += sy; continue; }
      // blocked by the ink boundary: burst if we were heading out along the dominant axis, otherwise slide along it
      const domX = Math.abs(this.dvx) >= Math.abs(this.dvy);
      const okX = sx !== 0 && w.inkAtPx(this.x + sx, this.y), okY = sy !== 0 && w.inkAtPx(this.x, this.y + sy);
      if (domX ? okY && Math.abs(sy) > 0.3 : okX && Math.abs(sx) > 0.3) {
        if (domX) this.y += sy; else this.x += sx;
        if (domX) this.dvx *= 0.2; else this.dvy *= 0.2;
        continue;
      }
      this.burst({ x: this.dvx / sp, y: this.dvy / sp });
      return;
    }
    // clamp inside the world
    this.x = Math.max(HW, Math.min(w.pxW - HW, this.x));
  }
  burst(dir) {
    const w = this.world;
    let sp = P.BURST;
    // Gold Leaf superconducts: x1.4 when any gold is near the exit point
    const tx = Math.floor(this.x / TILE), ty = Math.floor(this.y / TILE);
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (w.tileAt(tx + i, ty + j) === 2) sp *= P.GOLD_MULT, i = j = 2;
    this.vx = dir.x * sp; this.vy = dir.y * sp;
    this.burstTimer = P.BURST_FLOAT; this.diveLock = P.DIVE_LOCK; this.state = 'normal'; this.diving = false;
    this.jumping = false; this.coyote = 0; this.sx = 0.7; this.sy = 1.45;
    this.unstick(dir);
    if (dir.x) this.facing = Math.sign(dir.x);
    w.fx.burst(this.x, this.y, 18, { color: '#e63222', speed: 260, grav: 250, size: 3, angle: Math.atan2(dir.y, dir.x), spread: 1.2 });
    w.fx.addShake(2.5);
    w.emit('burst', { gold: sp > P.BURST });
  }
  exitDive(soft) {
    this.state = 'normal'; this.diving = false; this.diveLock = P.DIVE_LOCK;
    this.vx = this.dvx * 0.4; this.vy = this.dvy * 0.4; this.unstick(this.lastDir); this.sx = 1.2; this.sy = 0.8;
    this.world.emit('surface');
  }
  /** If an exit point is inside solid (ink letter body), slide along `dir`, else Ink-Squirt to the nearest free spot. */
  unstick(dir) {
    const w = this.world;
    if (!w.overlapsSolid(this.box)) return;
    for (let d = 2; d <= 44; d += 2) {
      const b = { x: this.x + dir.x * d - HW, y: this.y + dir.y * d - HH, w: HW * 2, h: HH * 2 };
      if (!w.overlapsSolid(b)) { this.x += dir.x * d; this.y += dir.y * d; return; }
    }
    const off = w.nearestFree(this.box, 64);
    if (off) { this.x += off.x; this.y += off.y; }
  }

  // ------------------------------------------------------------------ collision
  touching(dir) {
    const b = this.box; b.x += dir;
    for (const r of this.world.collectSolids(b)) if (!r.oneway && overlap(b, r)) return true;
    return false;
  }
  moveX(dx) {
    if (!dx) return;
    this.x += dx;
    const b = this.box;
    for (const r of this.world.collectSolids(b)) {
      if (r.oneway || !overlap(b, r)) continue;
      if (dx > 0) this.x = r.x - HW; else this.x = r.x + r.w + HW;
      this.vx = 0; b.x = this.x - HW;
    }
  }
  moveY(dy, drop) {
    const prevBottom = this.y + HH;
    this.y += dy;
    const b = this.box;
    for (const r of this.world.collectSolids(b)) {
      if (!overlap(b, r)) continue;
      if (r.oneway) {
        if (dy > 0 && prevBottom <= r.y + 1 && this.dropT <= 0) { if (drop) { this.dropT = 0.2; continue; } this.y = r.y - HH; this.vy = 0; this.grounded = true; b.y = this.y - HH; }
        continue;
      }
      if (dy > 0) { this.y = r.y - HH; this.vy = 0; this.grounded = true; }
      else if (dy < 0) {
        // corner correction: nudge around a clipped ceiling corner
        let fixed = false;
        for (let n = 1; n <= P.CORNER && !fixed; n++) for (const s of [1, -1]) {
          const tb = { x: this.x + s * n - HW, y: this.y - HH, w: HW * 2, h: HH * 2 };
          if (!this.world.overlapsSolid(tb)) { this.x += s * n; fixed = true; break; }
        }
        if (!fixed) { this.y = r.y + r.h + HH; this.vy = 0; this.jumping = false; }
      }
      b.x = this.x - HW; b.y = this.y - HH;
    }
  }

  die() {
    if (this.state === 'dead') return;
    this.state = 'dead'; this.deadT = 0.35; this.vx = this.vy = 0;
    this.world.fx.burst(this.x, this.y, 30, { color: '#e63222', speed: 220, grav: 300, size: 3.5 });
    this.world.fx.addShake(4);
    this.world.emit('die');
  }
}
