// Interactive props, collectibles, exit, projectiles, particles and light.
import { VIEW_W, VIEW_H, TILE } from '../core/config.js';
import { TAU, hash2, rgba, shade, mix, roundRect, glow } from './palette.js';

export class ObjectPainter {
  liftedRect(world, r) {
    return world.fold.active && world.crease.sideOfPx(r.x + r.w / 2, r.y + r.h / 2) !== world.fold.homeSide;
  }

  drawWorldObjects(ctx, world, art) {
    for (const g of world.gates) if (!this.liftedRect(world, g.rect)) this.gate(ctx, art, g);
    for (const t of world.threads) if (!this.liftedRect(world, { x: t.x, y: t.y, w: t.w, h: t.h })) this.thread(ctx, art, t);
    for (const b of world.blades) if (!this.liftedRect(world, b.rect)) this.blade(ctx, art, b);
    for (const o of world.plats) this.plat(ctx, world, art, o);
    for (const b of world.bouncers) this.bouncer(ctx, art, b, world.effRect(b));
    for (const b of world.bells) this.bell(ctx, art, b, world.effRect(b));
    for (const c of world.checkpoints) if (!this.liftedRect(world, { x: c.x, y: c.y, w: c.w, h: c.h })) this.checkpoint(ctx, art, c);
    for (const s of world.seals) if (!s.taken) this.seal(ctx, art, s, world.effRect(s));
    for (const v of world.vials) if (!v.taken) this.vial(ctx, art, v, world.effRect(v));
    for (const n of world.notes) if (!this.liftedRect(world, { x: n.x - 12, y: n.y - 12, w: 24, h: 24 })) this.note(ctx, art, n, world.activeNote === n);
    if (!this.liftedRect(world, world.exit)) this.exit(ctx, world, art);
  }

  plat(ctx, world, art, o) {
    const r = world.effRect(o);
    ctx.save();
    const g = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
    g.addColorStop(0, mix(art.gold, '#f7dc8a', 0.35));
    g.addColorStop(1, mix(art.gold, '#5e4430', 0.45));
    ctx.fillStyle = g;
    roundRect(ctx, r.x, r.y, r.w, Math.max(8, r.h), 3); ctx.fill();
    ctx.strokeStyle = 'rgba(60,40,16,.7)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(r.x + 3, r.y + 2.5); ctx.lineTo(r.x + r.w - 3, r.y + 2.5); ctx.stroke();
    // grain
    for (let i = 1; i < r.w / 26; i++) {
      ctx.strokeStyle = 'rgba(80,50,20,.25)';
      ctx.beginPath(); ctx.moveTo(r.x + i * 26, r.y + 4); ctx.lineTo(r.x + i * 26 + 4, r.y + r.h - 3); ctx.stroke();
    }
    if (o.pinned) {
      ctx.fillStyle = '#c8281a';
      ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + 4, 5, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,220,200,.6)';
      ctx.beginPath(); ctx.arc(r.x + r.w / 2 - 1.5, r.y + 2.5, 1.5, 0, TAU); ctx.fill();
    }
    if (o.move || o.orbit) {
      const d = o.delta;
      if (Math.abs(d.x) + Math.abs(d.y) > 0.2) {
        ctx.strokeStyle = rgba(art.gold, 0.25); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(r.x + r.w / 2 - d.x * 4, r.y + r.h / 2 - d.y * 4); ctx.lineTo(r.x + r.w / 2, r.y + r.h / 2); ctx.stroke();
      }
    }
    ctx.restore();
  }

  gate(ctx, art, g) {
    const r = g.rect;
    ctx.save();
    ctx.globalAlpha = g.open ? Math.max(0, 1 - g.offset / Math.max(1, g.openDist)) : 1;
    ctx.fillStyle = '#2a1c12'; ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = rgba(art.gold, 0.55); ctx.lineWidth = 2;
    for (let x = r.x + 4; x < r.x + r.w; x += 8) { ctx.beginPath(); ctx.moveTo(x, r.y); ctx.lineTo(x, r.y + r.h); ctx.stroke(); }
    ctx.fillStyle = rgba(art.gold, 0.5);
    ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + r.h / 2, 6, 0, TAU); ctx.fill();
    ctx.restore();
  }

  thread(ctx, art, t) {
    ctx.save();
    ctx.strokeStyle = t.cut ? 'rgba(120,100,70,.35)' : 'rgba(230,220,180,.8)';
    ctx.lineWidth = 1.5;
    const off = t.cut ? t.fall * 40 : 0;
    ctx.beginPath(); ctx.moveTo(t.x, t.y + off); ctx.lineTo(t.x, t.y + t.h + off); ctx.stroke();
    if (!t.cut) {
      ctx.fillStyle = art.gold;
      ctx.beginPath(); ctx.arc(t.x, t.y + 4, 3, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.3)';
      ctx.beginPath(); ctx.arc(t.x, t.y + t.h - 3, 2, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  blade(ctx, art, b) {
    const r = b.rect;
    const ang = this.t * 2.4 + b.phase;
    ctx.save();
    ctx.translate(r.x + r.w / 2, r.y + r.h / 2);
    ctx.rotate(Math.sin(ang) * 0.5);
    ctx.fillStyle = 'rgba(200,200,210,.9)';
    ctx.beginPath(); ctx.moveTo(-r.w / 2 - 8, 0); ctx.lineTo(r.w / 2 + 8, -3); ctx.lineTo(r.w / 2 + 8, 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(120,120,130,.9)';
    ctx.fillRect(-r.w / 2 - 10, -2, 10, 4);
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-r.w / 2 - 6, -1); ctx.lineTo(r.w / 2 + 6, -2); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,80,40,.18)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + r.h / 2, Math.max(r.w, r.h) * 0.9, 0, TAU); ctx.stroke();
  }

  bouncer(ctx, art, b, r) {
    const squish = 1 - b.squish * 0.35;
    ctx.save();
    ctx.translate(r.x + r.w / 2, r.y + r.h);
    ctx.scale(1 / squish, squish);
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.45;
      ctx.fillStyle = mix('#8f3f7a', art.accent2, 0.3);
      ctx.beginPath(); ctx.ellipse(Math.cos(a) * 10, -8 + Math.sin(a) * 4, 7, 11, a, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = '#f0d9ff';
    ctx.beginPath(); ctx.arc(0, -10, 5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#8f3f7a';
    ctx.beginPath(); ctx.arc(0, -10, 2.4, 0, TAU); ctx.fill();
    ctx.restore();
  }

  bell(ctx, art, b, r) {
    ctx.save();
    ctx.translate(r.x + r.w / 2, r.y + r.h);
    const ring = b.ring > 0 ? Math.sin(b.ring * 30) * 0.18 : 0;
    ctx.rotate(ring);
    const g = ctx.createLinearGradient(0, -r.h, 0, 0);
    g.addColorStop(0, '#f7dc8a'); g.addColorStop(0.6, '#d9a82b'); g.addColorStop(1, '#8a6218');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-9, 0); ctx.quadraticCurveTo(-11, -r.h + 6, 0, -r.h + 3); ctx.quadraticCurveTo(11, -r.h + 6, 9, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(80,50,10,.6)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = '#5e4430'; ctx.beginPath(); ctx.arc(0, 1, 2.5, 0, TAU); ctx.fill();
    ctx.restore();
    if (b.ring > 0) {
      ctx.strokeStyle = rgba(art.gold, b.ring * 0.6); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + r.h / 2, 18 + (1.1 - b.ring) * 34, 0, TAU); ctx.stroke();
    }
  }

  checkpoint(ctx, art, c) {
    const x = c.x + 24, y = c.y + c.h;
    ctx.save();
    ctx.strokeStyle = '#5e4430'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, c.y + 8); ctx.stroke();
    ctx.fillStyle = art.gold; ctx.beginPath(); ctx.arc(x, c.y + 6, 4, 0, TAU); ctx.fill();
    const wave = Math.sin(this.t * 2 + c.x) * 4;
    const g = ctx.createLinearGradient(x, c.y + 8, x + 34, c.y + 36);
    g.addColorStop(0, c.active ? '#e63222' : '#8a6a3c'); g.addColorStop(1, c.active ? '#ff8a5a' : '#c9ae72');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x, c.y + 10); ctx.quadraticCurveTo(x + 24 + wave, c.y + 16, x + 30, c.y + 30); ctx.lineTo(x + 8, c.y + 26); ctx.closePath(); ctx.fill();
    if (c.active) glow(ctx, x, c.y + 20, 40, '#ffb43c', 0.18 + Math.sin(this.t * 3) * 0.05);
    ctx.restore();
  }

  seal(ctx, art, s, r) {
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2 + Math.sin(this.t * 2 + s.bob) * 3;
    ctx.save();
    glow(ctx, cx, cy, 26, '#ffd24a', 0.18 + Math.sin(this.t * 3 + s.bob) * 0.05);
    ctx.translate(cx, cy); ctx.rotate(this.t * 0.8 + s.bob);
    const g = ctx.createLinearGradient(-9, -9, 9, 9);
    g.addColorStop(0, '#fff2b0'); g.addColorStop(0.5, '#d9a82b'); g.addColorStop(1, '#8a6218');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(10, 0); ctx.lineTo(0, 10); ctx.lineTo(-10, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#6a4c1e'; ctx.lineWidth = 1; ctx.stroke();
    ctx.rotate(-this.t * 0.8 - s.bob);
    ctx.fillStyle = '#5e4430'; ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.5)';
    ctx.beginPath(); ctx.moveTo(-4, -4); ctx.lineTo(-1, -7); ctx.stroke();
    ctx.restore();
  }

  vial(ctx, art, v, r) {
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2 + Math.sin(this.t * 1.8 + v.bob) * 2.5;
    ctx.save();
    glow(ctx, cx, cy, 20, '#b05a9a', 0.16);
    ctx.fillStyle = 'rgba(240,230,200,.35)'; roundRect(ctx, cx - 6, cy - 10, 12, 20, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(90,60,30,.7)'; ctx.lineWidth = 1; ctx.stroke();
    const g = ctx.createLinearGradient(cx, cy, cx, cy + 10);
    g.addColorStop(0, '#c96ab0'); g.addColorStop(1, '#6a1e5a');
    ctx.fillStyle = g; roundRect(ctx, cx - 5, cy - 1, 10, 10, 3); ctx.fill();
    ctx.fillStyle = '#5e4430'; ctx.fillRect(cx - 3, cy - 12, 6, 4);
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(cx - 3, cy - 7, 2, 4);
    ctx.restore();
  }

  note(ctx, art, n, active) {
    const cx = n.x, cy = n.y - 8 + Math.sin(this.t * 1.6 + n.x * 0.01) * 3;
    ctx.save();
    glow(ctx, cx, cy, active ? 48 : 26, '#ffe6a3', active ? 0.24 : 0.1);
    ctx.translate(cx, cy);
    ctx.rotate(Math.sin(this.t * 1.2 + n.x) * 0.08);
    ctx.fillStyle = '#f4e8c4';
    roundRect(ctx, -9, -12, 18, 24, 3); ctx.fill();
    ctx.strokeStyle = '#8a6a3c'; ctx.lineWidth = 1; ctx.stroke();
    ctx.strokeStyle = '#5e4430'; ctx.lineWidth = 1.2;
    for (let i = -7; i < 10; i += 5) { ctx.beginPath(); ctx.moveTo(-5, i); ctx.lineTo(6, i); ctx.stroke(); }
    ctx.fillStyle = active ? '#e63222' : '#8a6a3c';
    ctx.beginPath(); ctx.arc(0, -14, 3.4, 0, TAU); ctx.fill();
    ctx.restore();
  }

  exit(ctx, world, art) {
    const e = world.exit;
    ctx.save();
    const open = !world.locked;
    const pulse = 0.55 + Math.sin(this.t * 2.2) * 0.15;
    glow(ctx, e.x + e.w / 2, e.y + e.h / 2, 64, open ? '#ffe6a3' : '#8a6a3c', open ? 0.24 * pulse : 0.08);
    const g = ctx.createLinearGradient(e.x, e.y, e.x + e.w, e.y + e.h);
    g.addColorStop(0, open ? 'rgba(255,246,214,.95)' : 'rgba(180,160,120,.7)');
    g.addColorStop(1, open ? 'rgba(240,198,78,.55)' : 'rgba(110,90,60,.55)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(e.x + e.w, e.y);
    ctx.lineTo(e.x + e.w, e.y + e.h);
    ctx.lineTo(e.x + e.w - 20, e.y + e.h);
    ctx.lineTo(e.x + e.w - 20, e.y + 20);
    ctx.lineTo(e.x, e.y + 20);
    ctx.lineTo(e.x, e.y);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = rgba(art.gold, open ? 0.85 : 0.4); ctx.lineWidth = 2; ctx.stroke();
    // page corner fold
    ctx.fillStyle = open ? '#fff2b0' : '#8a6a3c';
    ctx.beginPath(); ctx.moveTo(e.x + e.w - 20, e.y + 20); ctx.lineTo(e.x + e.w, e.y + 20); ctx.lineTo(e.x + e.w - 20, e.y + 2); ctx.closePath(); ctx.fill();
    if (!open) {
      ctx.fillStyle = 'rgba(230,50,34,.8)'; ctx.beginPath(); ctx.arc(e.x + e.w / 2, e.y + e.h / 2, 5, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(230,50,34,.5)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(e.x + e.w / 2, e.y + e.h / 2, 10, 0, TAU); ctx.stroke();
    }
    ctx.restore();
  }

  drawProjectiles(ctx, world, art) {
    for (const p of world.projectiles) {
      if (p.dead) continue;
      const x = p.x, y = p.y;
      ctx.save();
      if (p.kind === 'note') {
        ctx.fillStyle = p.color || '#2a4c8a';
        ctx.beginPath(); ctx.ellipse(x, y, 6, 4.5, -0.4, 0, TAU); ctx.fill();
        ctx.strokeStyle = p.color || '#2a4c8a'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x + 4, y - 2); ctx.lineTo(x + 4, y - 12); ctx.stroke();
      } else if (p.kind === 'quill') {
        ctx.translate(x, y); ctx.rotate(Math.atan2(p.vy || 0, p.vx || 0));
        ctx.fillStyle = '#f4e8c4'; ctx.beginPath(); ctx.ellipse(0, 0, 14, 3, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#5e4430'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(12, 0); ctx.stroke();
      } else if (p.kind === 'ember') {
        glow(ctx, x, y, 18, '#ff6a1e', 0.4);
        ctx.fillStyle = '#ffd24a'; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, TAU); ctx.fill();
      } else {
        ctx.fillStyle = p.color || art.accent;
        ctx.beginPath(); ctx.arc(x, y, 4, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }
  }

  drawFx(ctx, world) {
    for (const q of world.fx.p) {
      const a = 1 - q.age / q.life;
      if (a <= 0) continue;
      ctx.globalAlpha = Math.min(1, a * 1.4);
      ctx.fillStyle = q.color;
      ctx.beginPath(); ctx.arc(q.x, q.y, Math.max(0.4, q.size * a), 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  drawLighting(ctx, world, art) {
    const p = world.player, dark = world.chapter === 5 || world.chapter === 7;
    if (dark) {
      ctx.fillStyle = 'rgba(2,4,10,.16)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      glow(ctx, p.x, p.y, 190, art.glow || '#ffe6a3', 0.1);
    }
    glow(ctx, p.x, p.y, 96, art.glow || '#ffe6a3', dark ? 0.08 : 0.05);
    for (const s of world.seals) if (!s.taken) glow(ctx, s.x + 10, s.y + 10, 34, '#ffd24a', 0.08);
    for (const v of world.vials) if (!v.taken) glow(ctx, v.x + 9, v.y + 13, 26, '#b05a9a', 0.07);
    if (world.activeNote) glow(ctx, world.activeNote.x, world.activeNote.y, 50, '#ffe6a3', 0.1);
    // boss weakpoint light
    if (world.boss && !world.boss.defeated) for (const wp of world.boss.weakpoints()) glow(ctx, wp.x + wp.w / 2, wp.y + wp.h / 2, 46, '#ff6a1e', 0.12);
    // gold tiles shimmer
    for (let ty = 0; ty < world.h; ty++) for (let tx = 0; tx < world.w; tx++) {
      if (world.tileAt(tx, ty) === 2 && hash2(tx, ty, 5) > 0.86) glow(ctx, tx * TILE + 16, ty * TILE + 16, 26, '#ffe6a3', 0.05);
    }
  }
}
