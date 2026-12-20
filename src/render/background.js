// Cached parchment page, ruling, stains, gutter and chapter marginalia.
import { VIEW_W, VIEW_H } from '../core/config.js';
import { TAU, mulberry32, rgba, mix, hash2 } from './palette.js';

export class BackgroundPainter {
  constructor() { this.cache = new Map(); }

  draw(ctx, world, art) {
    let cv = this.cache.get(world.def.id);
    if (!cv) {
      cv = this.build(world, art);
      this.cache.set(world.def.id, cv);
      if (this.cache.size > 24) this.cache.delete(this.cache.keys().next().value);
    }
    ctx.drawImage(cv, 0, 0, VIEW_W, VIEW_H);
  }

  build(world, art) {
    const cv = document.createElement('canvas'); cv.width = VIEW_W; cv.height = VIEW_H;
    const c = cv.getContext('2d');
    const rnd = mulberry32([...world.def.id].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) | 0, 7) ^ (world.chapter * 977));
    const dark = world.chapter === 5 || world.chapter === 7;
    const g = c.createLinearGradient(0, 0, 0, VIEW_H);
    g.addColorStop(0, art.paper);
    g.addColorStop(0.55, mix(art.paper, art.paper2, 0.35));
    g.addColorStop(1, art.paper2);
    c.fillStyle = g; c.fillRect(0, 0, VIEW_W, VIEW_H);
    c.fillStyle = 'rgba(120,80,30,.055)'; c.fillRect(0, 0, VIEW_W, VIEW_H);

    this.fibres(c, rnd, dark);
    this.stains(c, rnd);
    this.ruling(c, dark);
    this.gutter(c, dark);
    this.frame(c, art);
    this.motif(c, world, art, rnd, dark);
    this.marginalia(c, world, art, rnd, dark);
    this.dropCap(c, world, art, dark);
    this.runningHead(c, world, art);
    return cv;
  }

  fibres(c, rnd, dark) {
    for (let i = 0; i < 780; i++) {
      const x = rnd() * VIEW_W, y = rnd() * VIEW_H, len = 3 + rnd() * 16, a = rnd() * TAU;
      c.strokeStyle = dark ? `rgba(255,230,180,${0.012 + rnd() * 0.02})` : `rgba(80,50,20,${0.015 + rnd() * 0.025})`;
      c.lineWidth = 0.6;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); c.stroke();
    }
  }

  stains(c, rnd) {
    for (let i = 0; i < 24; i++) {
      const x = rnd() * VIEW_W, y = rnd() * VIEW_H, r = 12 + rnd() * 58;
      const sg = c.createRadialGradient(x, y, 0, x, y, r);
      sg.addColorStop(0, `rgba(110,72,30,${0.03 + rnd() * 0.045})`);
      sg.addColorStop(1, 'rgba(110,72,30,0)');
      c.fillStyle = sg; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    }
  }

  ruling(c, dark) {
    c.strokeStyle = dark ? 'rgba(240,198,78,.06)' : 'rgba(150,70,45,.11)';
    c.lineWidth = 1;
    for (let y = 64; y < VIEW_H - 32; y += 32) {
      c.beginPath(); c.moveTo(36, y + 0.5); c.lineTo(VIEW_W - 36, y + 0.5); c.stroke();
    }
    c.strokeStyle = dark ? 'rgba(240,198,78,.09)' : 'rgba(150,70,45,.1)';
    for (const x of [70, VIEW_W - 70]) {
      c.beginPath(); c.moveTo(x + 0.5, 28); c.lineTo(x + 0.5, VIEW_H - 28); c.stroke();
    }
  }

  gutter(c, dark) {
    const gg = c.createLinearGradient(VIEW_W / 2 - 46, 0, VIEW_W / 2 + 46, 0);
    gg.addColorStop(0, 'rgba(30,18,8,0)');
    gg.addColorStop(0.5, dark ? 'rgba(0,0,0,.38)' : 'rgba(60,38,16,.22)');
    gg.addColorStop(1, 'rgba(30,18,8,0)');
    c.fillStyle = gg; c.fillRect(VIEW_W / 2 - 46, 0, 92, VIEW_H);
    c.strokeStyle = dark ? 'rgba(240,198,78,.16)' : 'rgba(90,60,28,.22)';
    c.lineWidth = 1;
    c.beginPath(); c.moveTo(VIEW_W / 2 + 0.5, 0); c.lineTo(VIEW_W / 2 + 0.5, VIEW_H); c.stroke();
    const edge = c.createLinearGradient(0, 0, 0, 26);
    edge.addColorStop(0, 'rgba(40,24,10,.28)'); edge.addColorStop(1, 'rgba(40,24,10,0)');
    c.fillStyle = edge; c.fillRect(0, 0, VIEW_W, 26);
    const edge2 = c.createLinearGradient(0, VIEW_H, 0, VIEW_H - 26);
    edge2.addColorStop(0, 'rgba(40,24,10,.26)'); edge2.addColorStop(1, 'rgba(40,24,10,0)');
    c.fillStyle = edge2; c.fillRect(0, VIEW_H - 26, VIEW_W, 26);
  }

  frame(c, art) {
    c.save();
    c.strokeStyle = rgba(art.gold, 0.16); c.lineWidth = 1;
    c.strokeRect(10.5, 10.5, VIEW_W - 21, VIEW_H - 21);
    c.strokeRect(16.5, 16.5, VIEW_W - 33, VIEW_H - 33);
    c.restore();
  }

  marginalia(c, world, art, rnd, dark) {
    const alpha = dark ? 0.1 : 0.15;
    const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][world.chapter - 1] || '';
    c.save();
    c.globalAlpha = alpha * 0.8; c.fillStyle = art.accent;
    c.font = '700 120px "Iowan Old Style", Palatino, Georgia, serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(roman, VIEW_W - 112, 128);
    c.restore();
    // top vine border
    c.save(); c.globalAlpha = alpha; c.strokeStyle = art.accent2; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(22, 34);
    c.bezierCurveTo(230, 12, 470, 54, 720, 30);
    c.bezierCurveTo(880, 16, 970, 44, 1002, 28);
    c.stroke();
    for (let x = 44; x < 1000; x += 58) {
      c.fillStyle = art.accent2;
      c.beginPath(); c.ellipse(x, 32 + Math.sin(x * 0.021) * 8, 5, 2.4, -0.5, 0, TAU); c.fill();
    }
    c.restore();
    // ghost script in the right margin
    c.save(); c.globalAlpha = alpha * 0.45; c.strokeStyle = art.ink; c.lineWidth = 1;
    for (let i = 0; i < 13; i++) {
      const y = 196 + i * 22;
      c.beginPath(); c.moveTo(VIEW_W - 148, y);
      c.bezierCurveTo(VIEW_W - 112, y - 2, VIEW_W - 78, y + 2, VIEW_W - 38, y);
      c.stroke();
    }
    c.restore();
    this.drollerySnail(c, art, VIEW_W - 78, VIEW_H - 126, alpha * 1.8);
    this.drolleryBird(c, art, 128, 196, alpha * 1.7);
  }

  drollerySnail(c, art, x, y, alpha) {
    c.save(); c.globalAlpha = alpha; c.strokeStyle = art.ink; c.fillStyle = art.ink; c.lineWidth = 1.5;
    c.beginPath(); c.ellipse(x, y + 8, 18, 6, 0, 0, TAU); c.fill();
    c.beginPath(); c.arc(x + 4, y - 4, 12, 0, TAU); c.stroke();
    c.beginPath(); c.arc(x + 4, y - 4, 7, 0.4, 5.6); c.stroke();
    c.beginPath(); c.arc(x + 4, y - 4, 3, 0.8, 5.2); c.stroke();
    c.beginPath(); c.moveTo(x + 15, y - 8); c.lineTo(x + 22, y - 18); c.stroke();
    c.beginPath(); c.moveTo(x + 19, y - 12); c.lineTo(x + 26, y - 16); c.stroke();
    c.restore();
  }

  drolleryBird(c, art, x, y, alpha) {
    c.save(); c.globalAlpha = alpha; c.strokeStyle = art.ink; c.fillStyle = art.ink; c.lineWidth = 1.4;
    c.beginPath(); c.ellipse(x, y, 13, 8, -0.25, 0, TAU); c.fill();
    c.beginPath(); c.arc(x + 12, y - 6, 5, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(x + 17, y - 6); c.lineTo(x + 24, y - 4); c.lineTo(x + 17, y - 2); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(x - 4, y - 4); c.bezierCurveTo(x - 12, y - 22, x + 2, y - 20, x + 2, y - 6); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(x - 10, y + 2); c.lineTo(x - 20, y + 8); c.lineTo(x - 8, y + 5); c.closePath(); c.fill();
    c.restore();
  }

  motif(c, world, art, rnd, dark) {
    c.save();
    const fn = this[`motif${world.chapter}`];
    if (fn) fn.call(this, c, art, rnd, dark);
    c.restore();
  }

  motif1(c, art) {
    c.strokeStyle = rgba(art.accent2, 0.32); c.lineWidth = 1.5;
    for (let i = 0; i < 7; i++) {
      const y = 120 + i * 62, x = 18 + (i % 2) * 8;
      c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 30, y - 18, x + 10, y + 26, x + 34, y + 38); c.stroke();
      c.fillStyle = rgba(art.accent2, 0.28);
      c.beginPath(); c.ellipse(x + 30, y - 10, 6, 3, -0.5, 0, TAU); c.fill();
    }
  }

  motif2(c, art, rnd) {
    c.strokeStyle = rgba(art.accent2, 0.16); c.lineWidth = 1;
    for (let y = 96; y < 500; y += 12) { c.beginPath(); c.moveTo(760, y); c.lineTo(980, y); c.stroke(); }
    c.fillStyle = rgba(art.accent, 0.12);
    for (let i = 0; i < 14; i++) {
      const x = 60 + rnd() * 900, y = 90 + rnd() * 420;
      c.beginPath(); c.ellipse(x, y, 5, 3, rnd() * TAU, 0, TAU); c.fill();
    }
  }

  motif3(c, art) {
    const colours = [art.accent, art.accent2, art.gold, '#8f3f7a'];
    for (let i = 0; i < 3; i++) {
      const x = 90 + i * 420, y = 110 + (i % 2) * 330, r = 42;
      for (let k = 0; k < 8; k++) {
        c.fillStyle = rgba(colours[k % 4], 0.12);
        c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, (k / 8) * TAU, ((k + 1) / 8) * TAU); c.closePath(); c.fill();
      }
      c.strokeStyle = rgba(art.ink, 0.16); c.lineWidth = 2;
      c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    }
  }

  motif4(c, art) {
    const cx = 860, cy = 150, r = 88;
    c.strokeStyle = rgba(art.accent, 0.18); c.lineWidth = 1;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * 260, cy + Math.sin(a) * 260); c.stroke();
    }
    c.strokeStyle = rgba(art.accent, 0.32); c.lineWidth = 2;
    for (const radius of [r, r * 0.66, r * 0.33]) { c.beginPath(); c.arc(cx, cy, radius, 0, TAU); c.stroke(); }
    c.fillStyle = rgba(art.accent, 0.36);
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2;
      c.beginPath();
      c.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      c.lineTo(cx + Math.cos(a + 0.18) * 18, cy + Math.sin(a + 0.18) * 18);
      c.lineTo(cx + Math.cos(a - 0.18) * 18, cy + Math.sin(a - 0.18) * 18);
      c.closePath(); c.fill();
    }
  }

  motif5(c, art, rnd) {
    c.fillStyle = 'rgba(240,198,78,.38)';
    for (let i = 0; i < 80; i++) {
      const x = rnd() * VIEW_W, y = rnd() * VIEW_H * 0.9;
      c.beginPath(); c.arc(x, y, rnd() * 1.7 + 0.4, 0, TAU); c.fill();
    }
    c.strokeStyle = 'rgba(240,198,78,.11)'; c.lineWidth = 1;
    for (const r of [120, 190, 270]) { c.beginPath(); c.arc(512, 288, r, 0, TAU); c.stroke(); }
    c.fillStyle = 'rgba(240,198,78,.2)';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      c.beginPath(); c.arc(512 + Math.cos(a) * 190, 288 + Math.sin(a) * 190, 2, 0, TAU); c.fill();
    }
  }

  motif6(c, art, rnd) {
    c.strokeStyle = 'rgba(80,80,80,.09)'; c.lineWidth = 1;
    for (let y = 80; y < 520; y += 18) {
      c.beginPath(); c.moveTo(80, y); c.lineTo(500, y + (rnd() - 0.5) * 3); c.stroke();
    }
    c.fillStyle = 'rgba(120,120,120,.055)';
    for (let i = 0; i < 12; i++) {
      const x = rnd() * 900, y = rnd() * 500;
      c.beginPath(); c.ellipse(x, y, 30 + rnd() * 50, 8 + rnd() * 14, rnd(), 0, TAU); c.fill();
    }
  }

  motif7(c, art, rnd) {
    for (let i = 0; i < 54; i++) {
      const x = rnd() * VIEW_W, y = VIEW_H - rnd() * 80;
      c.fillStyle = `rgba(255,${100 + rnd() * 80},40,${0.04 + rnd() * 0.08})`;
      c.beginPath(); c.arc(x, y, 1 + rnd() * 2.2, 0, TAU); c.fill();
    }
    c.strokeStyle = 'rgba(255,120,40,.11)'; c.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      const x = rnd() * VIEW_W;
      c.beginPath(); c.moveTo(x, VIEW_H); c.bezierCurveTo(x - 10, 500, x + 12, 470, x + 2, 430); c.stroke();
    }
  }

  motif8(c, art, rnd) {
    c.fillStyle = 'rgba(240,198,78,.3)';
    for (let i = 0; i < 46; i++) {
      const x = rnd() * VIEW_W, y = rnd() * 400;
      c.beginPath(); c.arc(x, y, rnd() * 1.6 + 0.4, 0, TAU); c.fill();
    }
  }

  dropCap(c, world, art, dark) {
    const initial = (world.title || 'R').trim()[0].toUpperCase();
    c.save();
    c.globalAlpha = dark ? 0.52 : 0.62;
    c.font = '700 76px "Iowan Old Style", Palatino, Georgia, serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = art.accent; c.fillText(initial, 38, 92);
    c.strokeStyle = rgba(art.gold, 0.7); c.lineWidth = 2; c.strokeRect(8, 52, 60, 78);
    c.restore();
  }

  runningHead(c, world, art) {
    c.save();
    c.globalAlpha = 0.5; c.fillStyle = art.ink;
    c.font = 'italic 12px Georgia, serif'; c.textAlign = 'center';
    c.fillText(`— ${world.def.id} —`, VIEW_W / 2, VIEW_H - 10);
    c.restore();
  }

  ambientBack(ctx, world, t) {
    const ch = world.chapter;
    if (ch === 5) {
      for (let i = 0; i < 40; i++) {
        const x = (hash2(i, 1, 5) * VIEW_W + t * (4 + hash2(i, 2) * 10)) % VIEW_W;
        const y = (hash2(i, 3, 5) * VIEW_H + Math.sin(t * 0.5 + i) * 6) % VIEW_H;
        ctx.fillStyle = `rgba(240,198,78,${0.12 + hash2(i, 4) * 0.3})`;
        ctx.beginPath(); ctx.arc(x, y, 0.6 + hash2(i, 5) * 1.3, 0, TAU); ctx.fill();
      }
    } else if (ch === 7) {
      for (let i = 0; i < 34; i++) {
        const x = (hash2(i, 1, 7) * VIEW_W + Math.sin(t * 0.7 + i) * 18 + t * 8) % VIEW_W;
        const y = VIEW_H - ((t * (18 + hash2(i, 2) * 34) + hash2(i, 3) * VIEW_H) % VIEW_H);
        ctx.fillStyle = `rgba(255,${120 + hash2(i, 4) * 80},50,${0.14 + hash2(i, 5) * 0.3})`;
        ctx.beginPath(); ctx.arc(x, y, 0.7 + hash2(i, 6) * 1.7, 0, TAU); ctx.fill();
      }
    } else {
      for (let i = 0; i < 22; i++) {
        const x = (hash2(i, 1, 9) * VIEW_W + t * (2 + hash2(i, 2) * 6)) % VIEW_W;
        const y = (hash2(i, 3, 9) * VIEW_H + Math.sin(t * 0.6 + i * 1.7) * 12) % VIEW_H;
        ctx.fillStyle = `rgba(255,246,214,${0.05 + hash2(i, 4) * 0.12})`;
        ctx.beginPath(); ctx.arc(x, y, 0.6 + hash2(i, 5) * 1.2, 0, TAU); ctx.fill();
      }
    }
  }

  ambientFront(ctx, world, t) {
    if (world.chapter !== 7) return;
    for (let i = 0; i < 18; i++) {
      const x = (hash2(i, 11, 3) * VIEW_W + Math.sin(t + i) * 20 + t * 12) % VIEW_W;
      const y = VIEW_H - ((t * (26 + hash2(i, 12) * 40) + hash2(i, 13) * VIEW_H) % VIEW_H);
      ctx.fillStyle = `rgba(255,170,70,${0.18 + hash2(i, 14) * 0.3})`;
      ctx.beginPath(); ctx.arc(x, y, 0.8 + hash2(i, 15) * 2, 0, TAU); ctx.fill();
    }
  }
}
