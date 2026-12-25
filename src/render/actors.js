// Rubric, the bestiary, and the four chapter climaxes.
import { VIEW_W, VIEW_H, TILE } from '../core/config.js';
import { TAU, hash2, rgba, shade, mix, roundRect, glow } from './palette.js';

export class ActorPainter {
  drawPlayer(ctx, world, art) {
    const p = world.player;
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) return;
    if (p.state === 'dead') { ctx.save(); this.splat(ctx, art, p); ctx.restore(); return; }
    const bob = p.grounded && Math.abs(p.vx) < 10 ? Math.sin(this.t * 2.2) * 1.4 : 0;
    // soft pale halo so the small vermilion sprite reads on busy or dark pages
    glow(ctx, p.x, p.y + 2, 30, '#fff3d6', 0.16);
    ctx.save();
    ctx.translate(p.x, p.y + 13 + bob);
    ctx.scale(1.16, 1.16);
    const lean = p.skidT > 0 ? -p.facing * 0.14 : Math.max(-0.1, Math.min(0.1, p.vx / 1600)) * (p.grounded ? 1 : 0.6);
    ctx.rotate(lean);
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

  /** Cutscene guest actors staged by Game (Sir Cochlea, the Wraith, Aldous's hand). */
  drawGuest(ctx, world, art) {
    const hs = world.heartStamp;
    if (hs) {
      ctx.save(); ctx.translate(hs.x, hs.y - 26 - Math.sin(this.t * 2) * 2);
      ctx.fillStyle = '#e63222'; ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, 12);
      ctx.bezierCurveTo(-16, -2, -11, -15, 0, -6);
      ctx.bezierCurveTo(11, -15, 16, -2, 0, 12);
      ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    const g = world.guest;
    if (!g) return;
    const bob = Math.sin(this.t * 2.4 + (g.seed || 0)) * 2;
    ctx.save();
    if (g.kind === 'hand') {
      // Brother Aldous: a vast soft shadow of hand and quill drifting over the page.
      ctx.translate(g.x, g.y + bob * 2);
      ctx.globalAlpha = 0.34; ctx.fillStyle = '#241407';
      ctx.beginPath(); ctx.ellipse(0, -150, 150, 190, 0.35, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(60, -60, 26, 95, 0.5, 0, TAU); ctx.fill();
      // fingers of the shadow-hand, pressing the page
      for (let i = 0; i < 4; i++) {
        const fx = -95 + i * 52, fl = 95 - Math.abs(i - 1.5) * 12;
        ctx.beginPath(); ctx.ellipse(fx, 58 - Math.abs(i - 1.5) * 8, 17, fl * 0.62, (i - 1.5) * 0.16, 0, TAU); ctx.fill();
      }
      ctx.beginPath(); ctx.ellipse(135, 8, 20, 62, 0.85, 0, TAU); ctx.fill();
      ctx.globalAlpha = 0.5; ctx.strokeStyle = '#120a04'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(20, -130); ctx.lineTo(105, 45); ctx.stroke();
      ctx.globalAlpha = 1; ctx.restore(); return;
    }
    ctx.translate(g.x, g.y + bob);
    if (g.kind === 'cochlea') {
      // Sir Cochlea: gilded snail-knight. Trapped pose flails; free pose stands proud.
      const trapped = g.pose === 'trapped';
      if (trapped) { ctx.strokeStyle = '#435d2f'; ctx.lineWidth = 3;
        for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * 12, -8); ctx.quadraticCurveTo(i * 16, -34, i * 10 + Math.sin(this.t * 7 + i) * 5, -46); ctx.stroke(); } }
      ctx.fillStyle = '#b8c98a';
      ctx.beginPath(); ctx.ellipse(4, -6, 30, 13, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(28, -16, 12, 9, -0.3, 0, TAU); ctx.fill();
      const shell = ctx.createRadialGradient(-8, -26, 3, -6, -24, 30);
      shell.addColorStop(0, '#ffe29a'); shell.addColorStop(0.6, '#d9a82b'); shell.addColorStop(1, '#8a6a1e');
      ctx.fillStyle = shell;
      ctx.beginPath(); ctx.arc(-6, -24, 24, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#7a5a16'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(-6, -24, 15, 0.4, 5.4); ctx.stroke();
      ctx.beginPath(); ctx.arc(-6, -24, 7, 2.6, 7.6); ctx.stroke();
      // crooked tin helm + bookmarks
      ctx.fillStyle = '#c9ced4'; ctx.strokeStyle = '#5a6068'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(18, -24); ctx.quadraticCurveTo(28, -40, 40, -26); ctx.lineTo(42, -20); ctx.lineTo(20, -19); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e63222';
      ctx.fillRect(-18, -44, 5, 14); ctx.fillRect(-10, -46, 5, 13);
      // eye stalks
      ctx.strokeStyle = '#6d7f45'; ctx.lineWidth = 2.4;
      for (const dx of [36, 44]) { ctx.beginPath(); ctx.moveTo(dx - 10, -20); ctx.quadraticCurveTo(dx - 6, -32, dx - 8 + Math.sin(this.t * 3 + dx) * 2, -36); ctx.stroke();
        ctx.fillStyle = '#1b1410'; ctx.beginPath(); ctx.arc(dx - 8, -37, 2.2, 0, TAU); ctx.fill(); }
      if (trapped) { ctx.fillStyle = '#e63222'; ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'center'; ctx.fillText('!', 30, -52); }
    } else if (g.kind === 'hares') {
      // Trumpet hares cheering from the margin (Chapter VII assists).
      for (let i = 0; i < 2; i++) {
        const hx = (i - 0.5) * 64, hy = Math.abs(Math.sin(this.t * 5 + i * 2)) * -10;
        ctx.save(); ctx.translate(hx, hy);
        ctx.fillStyle = i ? '#d9c9a8' : '#efe3c2';
        ctx.beginPath(); ctx.ellipse(0, -14, 15, 12, 0, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(6, -26, 9, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(2, -44, 4, 13, -0.25 + Math.sin(this.t * 6 + i) * 0.12, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(11, -43, 4, 12, 0.3, 0, TAU); ctx.fill();
        ctx.fillStyle = '#1b1410'; ctx.beginPath(); ctx.arc(9, -27, 1.8, 0, TAU); ctx.fill();
        ctx.fillStyle = '#b98a2e';
        ctx.beginPath(); ctx.moveTo(13, -24); ctx.lineTo(30, -20); ctx.lineTo(13, -17); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    } else if (g.kind === 'wraith') {
      const flood = g.flooded || 0;
      ctx.fillStyle = flood > 0.4 ? '#f6e8e2' : '#efe9dc';
      ctx.beginPath();
      ctx.moveTo(-22, 0); ctx.quadraticCurveTo(-26, -62, -8, -78); ctx.quadraticCurveTo(0, -88, 10, -76);
      ctx.quadraticCurveTo(26, -60, 22, 0); ctx.quadraticCurveTo(8, 7, 0, 2); ctx.quadraticCurveTo(-10, 8, -22, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#9a8d76'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = '#241d14';
      ctx.beginPath(); ctx.ellipse(-7, -68, 3, 4.6, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(8, -68, 3, 4.6, 0, 0, TAU); ctx.fill();
      // scrape-knife
      ctx.save(); ctx.translate(24, -40); ctx.rotate(0.7 + Math.sin(this.t * 1.7) * 0.08);
      ctx.fillStyle = '#d7dbe0'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(30, -6, 42, 4); ctx.quadraticCurveTo(24, 10, 2, 7); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#6a7078'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
      if (flood > 0) {
        ctx.globalAlpha = Math.min(0.85, flood);
        ctx.fillStyle = '#e63222';
        for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.4; ctx.beginPath(); ctx.arc(Math.cos(a) * 13, -38 + Math.sin(a * 1.7) * 26, 3.4, 0, TAU); ctx.fill(); }
        ctx.globalAlpha = 1;
      }
    }
    ctx.restore();
  }

  shadow(ctx, x, y, w = 14) {
    ctx.fillStyle = 'rgba(20,12,6,.25)';
    ctx.beginPath(); ctx.ellipse(x, y, w, 4, 0, 0, TAU); ctx.fill();
  }

  normalBody(ctx, art, p) {
    const f = p.facing || 1, x = p.x, y = p.y;
    const speed = Math.min(1, Math.abs(p.vx) / 280);
    const run = p.grounded && Math.abs(p.vx) > 25;
    const cycle = p.time * (8 + speed * 6) + p.x * 0.03;
    const air = !p.grounded;
    const rising = air && p.vy < -30;
    const falling = air && p.vy > 60;
    const skid = p.skidT > 0;
    this.shadow(ctx, x, y + 13, 12 + speed * 3);

    // trailing ribbon of wet ink
    const wave = Math.sin(p.time * 5 + p.x * 0.05) * 3;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(150,22,14,.45)'; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x - f * 6, y + 4);
    ctx.quadraticCurveTo(x - f * (14 + speed * 8), y - 3 + wave, x - f * (22 + speed * 12), y + 3 - wave);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,120,90,.35)'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x - f * 6, y + 2);
    ctx.quadraticCurveTo(x - f * (13 + speed * 8), y - 5 + wave, x - f * (20 + speed * 12), y + 1 - wave);
    ctx.stroke();
    ctx.lineCap = 'butt';

    // feet
    const step = run ? Math.sin(cycle) * 3.2 : 0;
    ctx.fillStyle = '#7a140c';
    ctx.beginPath(); ctx.ellipse(x - 6 + step, y + 13, 4.2, 2.6, -0.15, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 6 - step, y + 13, 4.2, 2.6, 0.15, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,210,170,.35)';
    ctx.beginPath(); ctx.ellipse(x - 6 + step, y + 12.4, 2.4, 1.1, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 6 - step, y + 12.4, 2.4, 1.1, 0, 0, TAU); ctx.fill();

    // hood / cowl behind the head
    const hood = ctx.createLinearGradient(x, y - 22, x, y + 4);
    hood.addColorStop(0, '#8e1a10'); hood.addColorStop(1, '#4a0a06');
    ctx.fillStyle = hood;
    ctx.beginPath();
    ctx.moveTo(x - 12, y - 1);
    ctx.quadraticCurveTo(x - 15, y - 16, x - 2, y - 20);
    ctx.quadraticCurveTo(x + 14, y - 18, x + 12, y - 2);
    ctx.quadraticCurveTo(x + 6, y - 8, x, y - 9);
    ctx.quadraticCurveTo(x - 7, y - 8, x - 12, y - 1);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(40,4,2,.6)'; ctx.lineWidth = 1; ctx.stroke();

    // body
    const g = ctx.createLinearGradient(x, y - 18, x, y + 13);
    g.addColorStop(0, '#ff8a63'); g.addColorStop(0.4, '#e63222'); g.addColorStop(0.8, '#b51f14'); g.addColorStop(1, '#7a100a');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x, y - 17);
    ctx.bezierCurveTo(x + 10, y - 14, x + 14, y - 2, x + 11, y + 8);
    ctx.bezierCurveTo(x + 9, y + 15, x - 9, y + 15, x - 11, y + 8);
    ctx.bezierCurveTo(x - 14, y - 2, x - 10, y - 14, x, y - 17);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(50,4,2,.75)'; ctx.lineWidth = 1.4; ctx.stroke();

    // collar and gold clasp
    ctx.strokeStyle = 'rgba(240,198,78,.75)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(x, y - 9, 6.5, 0.15, Math.PI - 0.15); ctx.stroke();
    ctx.fillStyle = '#f0c64e';
    ctx.beginPath(); ctx.arc(x + f * 0.5, y - 8, 1.5, 0, TAU); ctx.fill();

    // a last bead of ink at the base
    ctx.fillStyle = 'rgba(120,12,8,.7)';
    ctx.beginPath(); ctx.ellipse(x + f * 3, y + 15.5, 3.2, 1.6, 0, 0, TAU); ctx.fill();

    this.rubricFace(ctx, p, x, y, f, rising, falling, skid);

    const swing = p.nibT > 0 ? Math.sin((1 - p.nibT / 0.16) * Math.PI) : 0;
    this.rubricNib(ctx, x + f * 8, y + 1, f, swing, p.nibT > 0);
  }

  rubricFace(ctx, p, x, y, f, rising, falling, skid) {
    const ex = x + f * 2.2, ey = y - 3;
    const blink = p.blink > 0;
    ctx.lineCap = 'round';
    if (!blink) {
      const lift = rising ? -2.2 : falling ? -1.4 : skid ? 0.6 : 0;
      ctx.strokeStyle = '#3a0804'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(ex - 6.5, ey - 5.4 + lift); ctx.lineTo(ex - 1.6, ey - 4.4 + lift); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ex + 1.6, ey - 4.4 + lift); ctx.lineTo(ex + 6.5, ey - 5.4 + lift); ctx.stroke();
    }
    if (blink) {
      ctx.strokeStyle = '#2a0604'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(ex - 6, ey); ctx.lineTo(ex - 1.5, ey); ctx.moveTo(ex + 1.5, ey); ctx.lineTo(ex + 6, ey); ctx.stroke();
    } else {
      const wide = falling ? 1.15 : 1;
      ctx.fillStyle = '#fff6e8';
      ctx.beginPath(); ctx.ellipse(ex - 3.6, ey, 3.1 * wide, 4.1 * wide, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(ex + 3.6, ey, 3.1 * wide, 4.1 * wide, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#1b0a06';
      const pupilY = falling ? 1.2 : 0.4;
      ctx.beginPath(); ctx.arc(ex - 3.6 + f * 1.1, ey + pupilY, 1.75, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(ex + 3.6 + f * 1.1, ey + pupilY, 1.75, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      ctx.beginPath(); ctx.arc(ex - 4.2 + f * 1.1, ey - 1.1 + pupilY, 0.7, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(ex + 3.0 + f * 1.1, ey - 1.1 + pupilY, 0.7, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,150,120,.35)';
    ctx.beginPath(); ctx.ellipse(ex - 7, ey + 4.2, 2.6, 1.4, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(ex + 7, ey + 4.2, 2.6, 1.4, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#3a0804'; ctx.lineWidth = 1.4;
    if (rising) { ctx.beginPath(); ctx.arc(ex, ey + 5.5, 1.9, 0, TAU); ctx.stroke(); }
    else if (falling) { ctx.beginPath(); ctx.ellipse(ex, ey + 6, 2.4, 3, 0, 0, TAU); ctx.stroke(); }
    else if (skid) { ctx.beginPath(); ctx.moveTo(ex - 2.8, ey + 6); ctx.lineTo(ex + 2.8, ey + 5.4); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(ex, ey + 5.2, 3.2, 0.2, Math.PI - 0.2); ctx.stroke(); }
  }

  rubricNib(ctx, x, y, f, swing, active) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(f, 1);
    ctx.rotate(-0.62 - swing * 0.75);
    // hand and arm
    ctx.strokeStyle = '#b51f14'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-8, 2); ctx.quadraticCurveTo(-3, 0, 1, 0); ctx.stroke();
    ctx.fillStyle = '#d62a1c';
    ctx.beginPath(); ctx.arc(1, 0, 2.4, 0, TAU); ctx.fill();
    // quill vane
    ctx.fillStyle = active ? '#fff2b0' : '#f4e8c4';
    ctx.beginPath();
    ctx.moveTo(3, -5.5);
    ctx.quadraticCurveTo(13, -12, 21, -2);
    ctx.quadraticCurveTo(13, 4.5, 3, 2.5);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5e4430'; ctx.lineWidth = 1.1; ctx.stroke();
    // central shaft and gold band
    ctx.strokeStyle = '#8a6a3c'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(3, -1); ctx.lineTo(23, 0); ctx.stroke();
    ctx.strokeStyle = '#d9a82b'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(13, -5.5); ctx.lineTo(13, 3.6); ctx.stroke();
    // nib tip
    ctx.fillStyle = '#3a2412';
    ctx.beginPath(); ctx.moveTo(22, -1.5); ctx.lineTo(28, 0); ctx.lineTo(22, 1.5); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#f0c64e'; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(22.5, 0); ctx.lineTo(26.5, 0); ctx.stroke();
    // ink bead at the tip
    ctx.fillStyle = active ? '#ff6a1e' : '#8a140c';
    ctx.beginPath(); ctx.arc(28.5, 0.7, active ? 1.9 : 1.2, 0, TAU); ctx.fill();
    if (active) {
      ctx.fillStyle = 'rgba(255,106,30,.35)';
      ctx.beginPath(); ctx.arc(28.5, 0.7, 5, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  diveBody(ctx, art, p) {
    const ang = Math.atan2(p.vy, p.vx) + Math.PI / 2;
    ctx.save();
    ctx.translate(p.x, p.y); ctx.rotate(ang);
    ctx.fillStyle = 'rgba(230,50,34,.22)';
    ctx.beginPath(); ctx.ellipse(0, 12, 10, 24, 0, 0, TAU); ctx.fill();
    const g = ctx.createLinearGradient(0, -22, 0, 18);
    g.addColorStop(0, '#ffd0a0'); g.addColorStop(0.4, '#e63222'); g.addColorStop(1, '#4a0a06');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.bezierCurveTo(10, -11, 11, 6, 0, 19);
    ctx.bezierCurveTo(-11, 6, -10, -11, 0, -22);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,180,.6)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(0, 9); ctx.stroke();
    ctx.fillStyle = '#fff6e8';
    ctx.beginPath(); ctx.arc(-3.2, -7, 2.1, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(3.2, -7, 2.1, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1b0a06';
    ctx.beginPath(); ctx.arc(-3.2, -6.4, 1.1, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(3.2, -6.4, 1.1, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#3a0804'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(-5, -11); ctx.lineTo(-1.5, -9.5); ctx.moveTo(5, -11); ctx.lineTo(1.5, -9.5); ctx.stroke();
    ctx.fillStyle = '#f4e8c4';
    ctx.beginPath(); ctx.moveTo(0, -25); ctx.lineTo(4, -19); ctx.lineTo(-4, -19); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d9a82b'; ctx.beginPath(); ctx.arc(0, -24, 1.4, 0, TAU); ctx.fill();
    ctx.restore();
    for (let i = 0; i < 4; i++) {
      const a = this.t * 3 + i * 1.7;
      ctx.strokeStyle = 'rgba(255,230,200,.3)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(p.x + Math.cos(a) * (15 + i * 3), p.y + Math.sin(a) * (15 + i * 3), 1.6 + i * 0.6, 0, TAU); ctx.stroke();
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
    const prog = 1 - Math.min(1, p.nibT / 0.16);
    const a = d === 'up' ? -Math.PI / 2 : d === 'down' ? Math.PI / 2 : (p.facing > 0 ? 0 : Math.PI);
    const ox = p.x + (d === 'fwd' ? p.facing * 8 : 0);
    const oy = p.y + (d === 'up' ? -10 : d === 'down' ? 10 : 0);
    ctx.save();
    ctx.translate(ox, oy); ctx.rotate(a);
    const r = 38 + prog * 12;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,246,214,.85)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, 0, r, -0.9 + prog * 0.35, 0.55 + prog * 0.35); ctx.stroke();
    ctx.strokeStyle = 'rgba(240,198,78,.75)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, r + 3, -0.85 + prog * 0.35, 0.5 + prog * 0.35); ctx.stroke();
    const ea = 0.55 + prog * 0.35;
    const nx = Math.cos(ea) * r, ny = Math.sin(ea) * r;
    ctx.save(); ctx.translate(nx, ny); ctx.rotate(ea);
    ctx.fillStyle = '#fff2b0';
    ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(13, 0); ctx.lineTo(0, 4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5e4430'; ctx.lineWidth = 1; ctx.stroke();
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    ctx.beginPath(); ctx.arc(0, 0, 3 + prog * 2, 0, TAU); ctx.fill();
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

  /** Attack telegraph: pulsing ring + "!" in the half-second before a boss fires. */
  telegraph(ctx, x, y, t) {
    if (t == null || t <= 0 || t > 0.55) return;
    const pulse = 1 + Math.sin(this.t * 26) * 0.08;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,70,30,.9)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, 40 * pulse, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#ff5a2a'; ctx.font = 'bold 26px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('!', x, y - 48 * pulse);
    ctx.restore();
  }

  drawBoss(ctx, world, art) {
    const b = world.boss;
    if (!b || b.defeated) return;
    if (b.kind === 'chimera') for (const h of b.heads) if (!h.dead) this.telegraph(ctx, h.x, h.y, h.fireT);
    else if (b.kind === 'leviathan' && b.segs?.length) this.telegraph(ctx, b.segs[0].x, b.segs[0].y, b.fireT);
    else if (b.kind === 'wraith') this.telegraph(ctx, b.x, b.y - 30, b.sweepT);
    else if (b.kind === 'swarm' && b.fireT != null) this.telegraph(ctx, world.pxW / 2, 90, b.fireT);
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
    ctx.translate(x, y); ctx.scale(1.5, 1.5); ctx.translate(-x, -y);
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
