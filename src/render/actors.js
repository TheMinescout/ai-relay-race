// Rubric, the bestiary, and the four chapter climaxes.
import { VIEW_W, VIEW_H, TILE } from '../core/config.js';
import { TAU, hash2, rgba, shade, mix, roundRect, glow } from './palette.js';

export class ActorPainter {
  drawPlayer(ctx, world, art) {
    const p = world.player;
    if (p.state === 'dead') { this.splat(ctx, art, p); return; }
    const bob = p.grounded && Math.abs(p.vx) < 10 ? Math.sin(this.t * 2.2) * 1.4 : 0;
    ctx.save();
    ctx.translate(p.x, p.y + 13 + bob);
    ctx.scale(p.sx, p.sy);
    ctx.translate(-p.x, -(p.y + 13 + bob));
    if (p.state === 'dive') this.diveBody(ctx, art, p);
    else this.normalBody(ctx, art, p);
    ctx.restore();
    if (p.nibT > 0) this.nibFlash(ctx, p);
    if (p.burstTimer > 0) {
      ctx.strokeStyle = rgba(art.glow || '#ffe6a3', 0.35); ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const y = p.y - 8 + i * 8;
        ctx.beginPath(); ctx.moveTo(p.x - p.facing * (18 + i * 6), y); ctx.lineTo(p.x - p.facing * (34 + i * 10), y); ctx.stroke();
      }
    }
  }

  shadow(ctx, x, y, w = 14) {
    ctx.fillStyle = 'rgba(20,12,6,.25)';
    ctx.beginPath(); ctx.ellipse(x, y, w, 4, 0, 0, TAU); ctx.fill();
  }

  normalBody(ctx, art, p) {
    const f = p.facing || 1, x = p.x, y = p.y;
    this.shadow(ctx, x, y + 13, 12);
    const wave = Math.sin(this.t * 6 + p.x * 0.05) * 3;
    ctx.strokeStyle = 'rgba(196,42,28,.55)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - f * 8, y + 2);
    ctx.quadraticCurveTo(x - f * (18 + Math.abs(p.vx) * 0.02), y - 4 + wave, x - f * (24 + Math.abs(p.vx) * 0.03), y + 3 - wave);
    ctx.stroke();
    ctx.lineCap = 'butt';
    const g = ctx.createLinearGradient(x, y - 16, x, y + 13);
    g.addColorStop(0, '#ff7a56'); g.addColorStop(0.45, '#e63222'); g.addColorStop(1, '#9a1a10');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x, y - 16);
    ctx.bezierCurveTo(x + 10, y - 13, x + 13, y - 2, x + 11, y + 8);
    ctx.bezierCurveTo(x + 9, y + 15, x - 9, y + 15, x - 11, y + 8);
    ctx.bezierCurveTo(x - 13, y - 2, x - 10, y - 13, x, y - 16);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(60,8,4,.75)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = 'rgba(255,220,200,.55)';
    ctx.beginPath(); ctx.ellipse(x - 4, y - 8, 3.4, 5, -0.5, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.3)';
    ctx.beginPath(); ctx.arc(x + 3, y - 10, 1.6, 0, TAU); ctx.fill();
    const ex = x + f * 2.5, ey = y - 3;
    if (p.blink > 0) {
      ctx.strokeStyle = '#2a0a06'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(ex - 5, ey); ctx.lineTo(ex - 1, ey); ctx.moveTo(ex + 2, ey); ctx.lineTo(ex + 6, ey); ctx.stroke();
    } else {
      ctx.fillStyle = '#fff6e8';
      ctx.beginPath(); ctx.ellipse(ex - 3.6, ey, 3.2, 4, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(ex + 3.6, ey, 3.2, 4, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#1b0a06';
      ctx.beginPath(); ctx.arc(ex - 3.6 + f * 1.1, ey + 0.6, 1.7, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(ex + 3.6 + f * 1.1, ey + 0.6, 1.7, 0, TAU); ctx.fill();
    }
    ctx.save();
    ctx.translate(x + f * 11, y + 2); ctx.scale(f, 1);
    ctx.fillStyle = '#f4e8c4';
    ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(8, 0); ctx.lineTo(0, 5); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5e4430'; ctx.lineWidth = 1; ctx.stroke();
    ctx.strokeStyle = '#8a6a3c'; ctx.beginPath(); ctx.moveTo(1, 0); ctx.lineTo(6, 0); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = 'rgba(90,10,6,.6)';
    ctx.beginPath(); ctx.ellipse(x - 5, y + 14, 3, 1.8, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 5, y + 14, 3, 1.8, 0, 0, TAU); ctx.fill();
  }

  diveBody(ctx, art, p) {
    const ang = Math.atan2(p.vy, p.vx) + Math.PI / 2;
    ctx.save();
    ctx.translate(p.x, p.y); ctx.rotate(ang);
    ctx.fillStyle = 'rgba(230,50,34,.25)';
    ctx.beginPath(); ctx.ellipse(0, 10, 9, 22, 0, 0, TAU); ctx.fill();
    const g = ctx.createLinearGradient(0, -20, 0, 18);
    g.addColorStop(0, '#ffd0a0'); g.addColorStop(0.4, '#e63222'); g.addColorStop(1, '#5a0e08');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.bezierCurveTo(9, -10, 10, 6, 0, 18);
    ctx.bezierCurveTo(-10, 6, -9, -10, 0, -20);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,180,.6)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(0, 8); ctx.stroke();
    ctx.fillStyle = '#fff6e8';
    ctx.beginPath(); ctx.arc(-3, -6, 2, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(3, -6, 2, 0, TAU); ctx.fill();
    ctx.restore();
    for (let i = 0; i < 3; i++) {
      const a = this.t * 3 + i * 2.1;
      ctx.strokeStyle = 'rgba(255,230,200,.35)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(p.x + Math.cos(a) * 16, p.y + Math.sin(a) * 16, 2 + i, 0, TAU); ctx.stroke();
    }
  }

  splat(ctx, art, p) {
    ctx.save();
    ctx.translate(p.x, p.y + 13);
    ctx.fillStyle = 'rgba(120,20,12,.7)';
    ctx.beginPath(); ctx.ellipse(0, 0, 20, 7, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#c42a1c';
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU;
      ctx.beginPath(); ctx.arc(Math.cos(a) * (8 + (i % 3) * 4), Math.sin(a) * 3, 2.2, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = '#fff6e8';
    ctx.beginPath(); ctx.arc(-4, -2, 2, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(4, -2, 2, 0, TAU); ctx.fill();
    ctx.restore();
  }

  nibFlash(ctx, p) {
    const d = p.nibDir;
    let x = p.x, y = p.y, a = 0;
    if (d === 'up') { y = p.y - 24; a = -Math.PI / 2; }
    else if (d === 'down') { y = p.y + 24; a = Math.PI / 2; }
    else { x = p.x + p.facing * 24; a = p.facing > 0 ? 0 : Math.PI; }
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.fillStyle = 'rgba(255,246,214,.9)';
    ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(14, 0); ctx.lineTo(0, 4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(240,198,78,.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(2, 0, 10, -0.6, 0.6); ctx.stroke();
    ctx.restore();
  }

  drawEnemies(ctx, world, art) {
    const all = [world.snails, world.hares, world.chargers, world.beetles, world.spiders, world.cherubs, world.mites, world.moths];
    for (const list of all) for (const e of list) {
      if (!e.alive) continue;
      const r = world.effRect(e);
      ctx.save();
      ctx.translate(r.x, r.y);
      const fn = this[`enemy${e.constructor.name}`];
      if (fn) fn.call(this, ctx, art, e, r);
      if (e.hurtT > 0) { ctx.globalAlpha = Math.min(0.6, e.hurtT); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, r.w, r.h); }
      ctx.restore();
    }
  }

  enemySnail(ctx, art, e, r) {
    this.shadow(ctx, r.w / 2, r.h + 2, 16);
    const f = e.dir || 1;
    ctx.save(); ctx.translate(r.w / 2, r.h); ctx.scale(f, 1);
    ctx.fillStyle = '#6a8a4a';
    ctx.beginPath(); ctx.ellipse(0, -4, 15, 6, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#3a5a2a';
    ctx.beginPath(); ctx.arc(-2, -12, 11, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#c9b78a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-2, -12, 7, 0.4, 5.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(-2, -12, 3, 0.8, 5.2); ctx.stroke();
    ctx.strokeStyle = '#8a6a3c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(12, -14); ctx.lineTo(24, -20); ctx.stroke();
    ctx.fillStyle = '#d9d0b0';
    ctx.beginPath(); ctx.moveTo(24, -20); ctx.lineTo(30, -23); ctx.lineTo(26, -16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1b1410'; ctx.beginPath(); ctx.arc(6, -16, 1.6, 0, TAU); ctx.fill();
    ctx.restore();
    if (e.clang > 0) { ctx.strokeStyle = rgba('#d9a82b', e.clang * 3); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(r.w / 2, r.h / 2, 18, 0, TAU); ctx.stroke(); }
  }

  enemyHare(ctx, art, e, r) {
    this.shadow(ctx, r.w / 2, r.h + 2, 12);
    const f = e.dir || 1;
    ctx.save(); ctx.translate(r.w / 2, r.h); ctx.scale(f, 1);
    ctx.fillStyle = '#b8a27a';
    ctx.beginPath(); ctx.ellipse(0, -12, 10, 13, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#d8c8a0';
    ctx.beginPath(); ctx.ellipse(-2, -30, 4, 12, -0.15, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(4, -30, 4, 12, 0.2, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2a1c12'; ctx.beginPath(); ctx.arc(4, -20, 1.6, 0, TAU); ctx.fill();
    ctx.fillStyle = e.blink > 0 ? '#f0c64e' : '#b98a2e';
    ctx.beginPath(); ctx.moveTo(6, -16); ctx.lineTo(20, -22); ctx.lineTo(20, -12); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#6a4c1e'; ctx.lineWidth = 1; ctx.stroke();
    ctx.restore();
    if (e.blink > 0) glow(ctx, r.x + r.w / 2 + f * 18, r.y + r.h - 18, 14, '#f0c64e', 0.35);
  }

  enemyCharger(ctx, art, e, r) {
    this.shadow(ctx, r.w / 2, r.h + 2, 16);
    const f = e.dir || 1;
    ctx.save(); ctx.translate(r.w / 2, r.h); ctx.scale(f, 1);
    ctx.fillStyle = '#6a5a4a';
    ctx.beginPath(); ctx.ellipse(0, -8, 15, 9, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#8a7a6a';
    ctx.beginPath(); ctx.arc(8, -14, 7, 0, TAU); ctx.fill();
    ctx.fillStyle = '#b98a2e';
    ctx.beginPath(); ctx.arc(8, -17, 6, Math.PI, TAU); ctx.fill();
    ctx.fillStyle = '#e63222';
    ctx.beginPath(); ctx.moveTo(12, -20); ctx.lineTo(16, -28); ctx.lineTo(18, -18); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a6a3c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-2, -16); ctx.lineTo(-12, -34); ctx.stroke();
    ctx.fillStyle = '#c9c0a8';
    ctx.beginPath(); ctx.moveTo(-12, -34); ctx.lineTo(-20, -38); ctx.lineTo(-14, -30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1b1410'; ctx.beginPath(); ctx.arc(11, -14, 1.4, 0, TAU); ctx.fill();
    ctx.restore();
    if (e.charging > 0) { ctx.strokeStyle = 'rgba(230,50,34,.3)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(r.x, r.y + r.h - 2); ctx.lineTo(r.x - f * 26, r.y + r.h - 2); ctx.stroke(); }
  }

  enemyBeetle(ctx, art, e, r) {
    const f = e.dir || 1;
    ctx.save(); ctx.translate(r.w / 2, r.h); ctx.scale(f, 1);
    ctx.fillStyle = '#1d2a3a';
    ctx.beginPath(); ctx.ellipse(0, -6, 12, 8, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#6a8aa0'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, -6, 7, 0.6, 4.2); ctx.stroke();
    ctx.strokeStyle = '#0d1520'; ctx.lineWidth = 1.5;
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * 5, -1); ctx.lineTo(i * 6, 2); ctx.stroke(); }
    ctx.restore();
  }

  enemySpider(ctx, art, e, r) {
    ctx.save(); ctx.translate(r.w / 2, r.h / 2);
    ctx.strokeStyle = 'rgba(30,20,14,.45)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(0, 0, e.r, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#2a1c12'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + this.t * 0.4;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 15, Math.sin(a) * 12); ctx.stroke();
    }
    ctx.fillStyle = '#3a2a1a'; ctx.beginPath(); ctx.arc(0, 0, 7, 0, TAU); ctx.fill();
    ctx.fillStyle = '#d9a82b'; ctx.beginPath(); ctx.arc(0, 0, 3, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#8a6a3c'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(10, -8); ctx.stroke();
    ctx.restore();
  }

  enemyCherub(ctx, art, e, r) {
    ctx.save(); ctx.translate(r.w / 2, r.h / 2);
    const gust = Math.sin(this.t * 2 + e.cycle) * 0.3;
    ctx.fillStyle = 'rgba(220,200,160,.6)';
    ctx.beginPath(); ctx.ellipse(-14, 0, 8, 5, -0.4 + gust, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(14, 0, 8, 5, 0.4 - gust, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e8d3a8'; ctx.beginPath(); ctx.arc(0, 0, 10, 0, TAU); ctx.fill();
    ctx.fillStyle = '#f4e8c4'; ctx.beginPath(); ctx.arc(0, -2, 6, 0, TAU); ctx.fill();
    ctx.fillStyle = '#c96a5a'; ctx.beginPath(); ctx.arc(-3, 0, 2.5, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(3, 0, 2.5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#5e4430'; ctx.beginPath(); ctx.arc(-2, -3, 1.2, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(2, -3, 1.2, 0, TAU); ctx.fill();
    ctx.restore();
  }

  enemyMite(ctx, art, e, r) {
    ctx.save(); ctx.translate(r.w / 2, r.h / 2);
    ctx.fillStyle = '#d8d0c0';
    ctx.beginPath(); ctx.ellipse(0, 0, 12, 8, Math.sin(this.t * 4) * 0.1, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#8a8070'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-3, -2, 2.4, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(3, -2, 2.4, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1b1410'; ctx.beginPath(); ctx.arc(-3, -2, 1, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(3, -2, 1, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e63222'; ctx.beginPath(); ctx.arc(0, 3, 1.6, 0, TAU); ctx.fill();
    ctx.restore();
  }

  enemyMoth(ctx, art, e, r) {
    ctx.save(); ctx.translate(r.w / 2, r.h / 2);
    const flap = Math.sin(this.t * 14 + e.t) * 0.5;
    ctx.fillStyle = e.dim ? 'rgba(120,80,60,.5)' : 'rgba(255,120,50,.85)';
    ctx.beginPath(); ctx.ellipse(-8, -2, 8, 5, -0.6 + flap, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(8, -2, 8, 5, 0.6 - flap, 0, TAU); ctx.fill();
    ctx.fillStyle = '#3a1c10'; ctx.beginPath(); ctx.ellipse(0, 0, 3, 7, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffd24a'; ctx.beginPath(); ctx.arc(-1, -4, 1.2, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(1, -4, 1.2, 0, TAU); ctx.fill();
    ctx.restore();
    if (!e.dim) glow(ctx, r.x + r.w / 2, r.y + r.h / 2, 16, '#ff6a1e', 0.25);
  }

  drawBoss(ctx, world, art) {
    const b = world.boss;
    if (!b) return;
    if (b.kind === 'chimera') this.chimera(ctx, world, art, b);
    else if (b.kind === 'leviathan') this.leviathan(ctx, world, art, b);
    else if (b.kind === 'wraith') this.wraith(ctx, world, art, b);
    else if (b.kind === 'swarm') this.swarm(ctx, world, art, b);
  }

  chimera(ctx, world, art, b) {
    for (const h of b.heads) {
      if (h.dead) continue;
      ctx.save();
      ctx.strokeStyle = h.kind === 'lion' ? '#8a5a2a' : '#2a4c8a';
      ctx.lineWidth = 14; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(h.x, h.y + 86); ctx.quadraticCurveTo(h.x - 24, h.y + 30, h.x, h.y + 8); ctx.stroke();
      ctx.lineCap = 'butt';
      ctx.fillStyle = h.kind === 'lion' ? '#c9621e' : '#2a4c8a';
      ctx.beginPath(); ctx.arc(h.x, h.y, 27, 0, TAU); ctx.fill();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU;
        ctx.beginPath(); ctx.moveTo(h.x + Math.cos(a) * 22, h.y + Math.sin(a) * 22);
        ctx.lineTo(h.x + Math.cos(a + 0.12) * 34, h.y + Math.sin(a + 0.12) * 34);
        ctx.lineTo(h.x + Math.cos(a - 0.12) * 34, h.y + Math.sin(a - 0.12) * 34); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = h.hurtT > 0 ? '#ffd0c0' : '#e8d3a8';
      ctx.beginPath(); ctx.arc(h.x, h.y, 19, 0, TAU); ctx.fill();
      ctx.fillStyle = '#1b1410';
      ctx.beginPath(); ctx.arc(h.x - 6, h.y - 3, 2.2, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(h.x + 6, h.y - 3, 2.2, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#1b1410'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(h.x, h.y + 6, 7, 0.2, Math.PI - 0.2); ctx.stroke();
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(h.x - 13, h.y - 11); ctx.lineTo(h.x - 3, h.y - 8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(h.x + 13, h.y - 11); ctx.lineTo(h.x + 3, h.y - 8); ctx.stroke();
      ctx.fillStyle = '#fff6e8';
      ctx.beginPath(); ctx.moveTo(h.x - 7, h.y + 8); ctx.lineTo(h.x - 4, h.y + 15); ctx.lineTo(h.x - 1, h.y + 8); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(h.x + 1, h.y + 8); ctx.lineTo(h.x + 4, h.y + 15); ctx.lineTo(h.x + 7, h.y + 8); ctx.closePath(); ctx.fill();
      for (let i = 0; i < h.max; i++) {
        ctx.fillStyle = i < h.hp ? '#ffd24a' : 'rgba(40,20,10,.4)';
        ctx.beginPath(); ctx.arc(h.x - 10 + i * 10, h.y - 32, 3, 0, TAU); ctx.fill();
      }
      if (h.hurtT > 0) { ctx.globalAlpha = h.hurtT; glow(ctx, h.x, h.y, 44, '#ff6a1e', 0.3); ctx.globalAlpha = 1; }
      ctx.restore();
    }
  }

  leviathan(ctx, world, art, b) {
    const segs = b.segs;
    if (!segs.length) return;
    ctx.save();
    ctx.strokeStyle = '#0d0805'; ctx.lineWidth = 34; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(segs[0].x, segs[0].y);
    for (let i = 1; i < segs.length; i++) ctx.lineTo(segs[i].x, segs[i].y);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(60,90,130,.35)'; ctx.lineWidth = 22;
    ctx.beginPath(); ctx.moveTo(segs[0].x, segs[0].y);
    for (let i = 1; i < segs.length; i++) ctx.lineTo(segs[i].x, segs[i].y);
    ctx.stroke();
    for (let i = 1; i < segs.length; i += 2) {
      ctx.strokeStyle = 'rgba(200,180,120,.25)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(segs[i].x, segs[i].y, segs[i].r * 0.6, 0.4, 3.6); ctx.stroke();
    }
    for (const ring of b.rings) {
      const s = segs[ring.i];
      if (!s) continue;
      ctx.strokeStyle = ring.broken ? 'rgba(120,100,60,.4)' : '#d9a82b';
      ctx.lineWidth = ring.broken ? 3 : 6;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r + 10, 0, TAU); ctx.stroke();
      if (!ring.broken) {
        glow(ctx, s.x, s.y, 40, '#ffd24a', 0.18);
        ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r + 10, -0.6, 0.6); ctx.stroke();
      }
    }
    const head = segs[0];
    ctx.fillStyle = '#120c08'; ctx.beginPath(); ctx.arc(head.x, head.y, head.r + 6, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ff6a1e'; ctx.beginPath(); ctx.arc(head.x - 7, head.y - 4, 3, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(head.x + 7, head.y - 4, 3, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#d9a82b'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(head.x - 10, head.y + 8); ctx.lineTo(head.x + 10, head.y + 8); ctx.stroke();
    ctx.restore();
  }

  wraith(ctx, world, art, b) {
    ctx.save();
    ctx.globalAlpha = b.alpha;
    const x = b.x, y = b.y;
    ctx.translate(x, y); ctx.scale(1.22, 1.22); ctx.translate(-x, -y);
    glow(ctx, x, y, 80, b.hurtT > 0 ? '#e63222' : '#e8e4d8', 0.14);
    const g = ctx.createLinearGradient(x, y - 60, x, y + 60);
    g.addColorStop(0, 'rgba(250,248,240,.95)'); g.addColorStop(1, 'rgba(190,186,172,.35)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x, y - 56);
    ctx.bezierCurveTo(x + 42, y - 50, x + 48, y + 10, x + 34 + Math.sin(this.t * 2) * 6, y + 54);
    ctx.bezierCurveTo(x + 16, y + 44, x - 16, y + 46, x - 34 + Math.sin(this.t * 2 + 2) * 6, y + 54);
    ctx.bezierCurveTo(x - 48, y + 10, x - 42, y - 50, x, y - 56);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(120,116,108,.5)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = b.hurtT > 0 ? '#ffd0c0' : '#cfc8b8';
    ctx.beginPath(); ctx.ellipse(x, y - 18, 16, 21, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#8a8478'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(x, y - 18, 16, 0, TAU); ctx.stroke();
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x - 8 + hash2(i, 1) * 16, y - 26 + hash2(i, 2) * 16, 1.6, 0, TAU); ctx.stroke(); }
    ctx.fillStyle = '#e63222'; ctx.beginPath(); ctx.ellipse(x - 5, y - 20, 2.4, 3.4, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + 5, y - 20, 2.4, 3.4, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#3a352c'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - 5, y - 8); ctx.lineTo(x + 5, y - 8); ctx.stroke();
    for (let i = 0; i < b.maxHp; i++) {
      ctx.fillStyle = i < b.hp ? '#ff6a1e' : 'rgba(40,30,20,.3)';
      ctx.beginPath(); ctx.arc(x - 16 + i * 16, y - 72, 4, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  swarm(ctx, world, art, b) {
    ctx.save();
    for (const a of b.anchors) {
      const lit = a.lit;
      glow(ctx, a.x, a.y, lit ? 34 : 18, '#ffd24a', lit ? 0.3 : 0.06);
      ctx.strokeStyle = lit ? '#ffe6a3' : 'rgba(180,160,120,.45)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(a.x, a.y, 12, 0, TAU); ctx.stroke();
      ctx.fillStyle = lit ? '#ffd24a' : 'rgba(80,60,40,.5)';
      ctx.beginPath();
      for (let i = 0; i < 7; i++) {
        const ang = (i / 7) * TAU - Math.PI / 2;
        const rr = i % 2 === 0 ? 8 : 3.4;
        ctx[i ? 'lineTo' : 'moveTo'](a.x + Math.cos(ang) * rr, a.y + Math.sin(ang) * rr);
      }
      ctx.closePath(); ctx.fill();
      if (!lit) {
        ctx.fillStyle = 'rgba(255,120,50,.35)';
        ctx.beginPath(); ctx.ellipse(a.x + 14, a.y + 6, 4, 2, 0.5, 0, TAU); ctx.fill();
      }
    }
    ctx.restore();
  }
}
