// Projectiles fired by marginalia and bosses. All are lethal to Rubric and can be snipped by a forward Nib.
import { TILE } from '../core/config.js';

export class Projectile {
  constructor(def) {
    Object.assign(this, { kind: 'note', x: 0, y: 0, vx: 0, vy: 0, w: 16, h: 12, life: 6, color: '#2a4c8a', grav: 0, phase: 0 }, def);
    this.age = 0; this.dead = false; this.home = { x: this.x, y: this.y };
  }
  update(world, dt) {
    this.age += dt; this.life -= dt;
    if (this.life <= 0) { this.dead = true; return; }
    if (this.kind === 'note') { this.x += this.vx * dt; this.y += this.vy * dt + Math.sin(this.age * 9) * 12 * dt; }
    else if (this.kind === 'ember') { this.vy += 260 * dt; this.x += this.vx * dt + Math.sin(this.age * 5) * 20 * dt; this.y += this.vy * dt; }
    else if (this.kind === 'sweep') { this.x += this.vx * dt; }
    else { this.vy += this.grav * dt; this.x += this.vx * dt; this.y += this.vy * dt; }
    if (this.x < -80 || this.x > world.pxW + 80 || this.y < -120 || this.y > world.pxH + 80) this.dead = true;
  }
  get rect() {
    if (this.kind === 'sweep') return { x: this.x, y: this.y, w: this.w, h: this.h };
    return { x: this.x - this.w / 2, y: this.y - this.h / 2, w: this.w, h: this.h };
  }
}
