// Tiny particle system (ink splatter, dust, gold sparkle). Pure data; renderer draws it.
export class Fx {
  constructor() { this.p = []; this.shake = 0; this.flash = 0; this.trail = []; }
  burst(x, y, n, o = {}) {
    for (let i = 0; i < n; i++) {
      const a = (o.angle ?? 0) + ((Math.random() - 0.5) * (o.spread ?? Math.PI * 2));
      const s = (o.speed ?? 120) * (0.4 + Math.random() * 0.8);
      this.p.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: (o.life ?? 0.5) * (0.6 + Math.random() * 0.7), age: 0,
        size: (o.size ?? 3) * (0.6 + Math.random() * 0.8), color: o.color ?? '#e63222', grav: o.grav ?? 500, stain: o.stain ?? false });
    }
    if (this.p.length > 700) this.p.splice(0, this.p.length - 700);
  }
  addShake(v) { this.shake = Math.max(this.shake, v); }
  update(dt) {
    for (const q of this.p) { q.age += dt; q.vy += q.grav * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= Math.exp(-1.5 * dt); }
    this.p = this.p.filter((q) => q.age < q.life);
    this.shake = Math.max(0, this.shake - dt * 30); this.flash = Math.max(0, this.flash - dt * 4);
  }
}
