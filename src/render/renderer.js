// Renderer orchestration. The world is exactly one spread (1024x576), so the camera is fixed.
import { VIEW_W, VIEW_H, CHAPTER_ART, TILE } from '../core/config.js';
import { TAU, rgba, glow } from './palette.js';
import { BackgroundPainter } from './background.js';
import { TerrainPainter } from './terrain.js';
import { ObjectPainter } from './objects.js';
import { ActorPainter } from './actors.js';

export class Renderer {
  constructor(canvas) {
    this.cv = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.dpr = 1;
    this.t = 0;
    this.bg = new BackgroundPainter();
    this.terrain = new TerrainPainter();
    this.objects = new ObjectPainter();
    this.actors = new ActorPainter();
    this.resize();
  }

  resize() {
    const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
    this.dpr = dpr;
    this.cv.width = Math.round(VIEW_W * dpr);
    this.cv.height = Math.round(VIEW_H * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ctx.imageSmoothingEnabled = true;
  }

  art(world) { return CHAPTER_ART[world.chapter] || CHAPTER_ART[1]; }

  render(world, session = {}, dt = 1 / 60) {
    this.t += dt;
    this.terrain.t = this.t;
    this.objects.t = this.t;
    this.actors.t = this.t;
    const ctx = this.ctx, art = this.art(world), settings = world.settings || {};
    // Reset every frame so a single unbalanced draw call cannot leave the canvas translated/scaled.
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
    const shake = settings.screenShake === false ? 0 : (world.fx.shake || 0);
    const sx = shake ? (Math.random() - 0.5) * shake * 1.6 : 0;
    const sy = shake ? (Math.random() - 0.5) * shake * 1.6 : 0;
    ctx.save();
    ctx.translate(sx, sy);
    this.bg.draw(ctx, world, art);
    this.bg.ambientBack(ctx, world, this.t);
    this.terrain.drawPageWash(ctx, world, art);
    this.terrain.drawTiles(ctx, world, art);
    this.terrain.drawInk(ctx, world, art);
    this.terrain.drawFoldBack(ctx, world, art);
    this.terrain.drawFoldGuide(ctx, world, art);
    this.objects.drawWorldObjects(ctx, world, art);
    this.actors.drawEnemies(ctx, world, art);
    this.actors.drawBoss(ctx, world, art);
    this.objects.drawProjectiles(ctx, world, art);
    this.actors.drawPlayer(ctx, world, art);
    this.actors.drawGuest(ctx, world, art);
    this.objects.drawFx(ctx, world);
    this.terrain.drawFoldFront(ctx, world, art);
    this.objects.drawLighting(ctx, world, art);
    this.bg.ambientFront(ctx, world, this.t);
    ctx.restore();
  }

  /** Animated manuscript behind the title and menus. */
  renderMenu(dt) {
    this.t += dt;
    const ctx = this.ctx, art = CHAPTER_ART[8];
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
    const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    g.addColorStop(0, '#2a1b11'); g.addColorStop(0.5, '#1c120b'); g.addColorStop(1, '#0e0805');
    ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    // a vast open folio
    ctx.save();
    ctx.translate(VIEW_W / 2, VIEW_H / 2 + 10);
    ctx.rotate(-0.02);
    const pg = ctx.createLinearGradient(-420, -260, 420, 260);
    pg.addColorStop(0, '#efe0b6'); pg.addColorStop(0.5, '#dcc78e'); pg.addColorStop(1, '#c9ae72');
    ctx.fillStyle = pg;
    ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
    ctx.beginPath(); ctx.moveTo(-420, -250); ctx.quadraticCurveTo(0, -270, 420, -250); ctx.lineTo(420, 250); ctx.quadraticCurveTo(0, 270, -420, 250); ctx.closePath(); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(90,60,25,.4)'; ctx.lineWidth = 1;
    for (let y = -200; y < 230; y += 26) { ctx.beginPath(); ctx.moveTo(-380, y); ctx.lineTo(380, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(90,60,25,.35)';
    ctx.beginPath(); ctx.moveTo(0, -260); ctx.lineTo(0, 260); ctx.stroke();
    // a huge red initial
    ctx.globalAlpha = 0.18; ctx.fillStyle = '#e63222';
    ctx.font = '700 260px "Iowan Old Style", Palatino, Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('R', -190, 0);
    ctx.globalAlpha = 0.12; ctx.fillStyle = '#1b1410';
    for (let i = 0; i < 12; i++) {
      const y = -180 + i * 32;
      ctx.fillRect(-360, y, 300 + (i % 3) * 40, 2);
      ctx.fillRect(70, y, 250 + (i % 2) * 60, 2);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    // ink blots
    for (let i = 0; i < 9; i++) {
      const x = 100 + ((i * 173 + this.t * 6) % (VIEW_W - 200));
      const y = 120 + ((i * 97) % (VIEW_H - 240)) + Math.sin(this.t * 0.7 + i) * 10;
      ctx.fillStyle = `rgba(230,50,34,${0.05 + (i % 3) * 0.02})`;
      ctx.beginPath(); ctx.ellipse(x, y, 22 + (i % 4) * 9, 12 + (i % 3) * 6, i, 0, TAU); ctx.fill();
    }
    // motes
    for (let i = 0; i < 40; i++) {
      const x = (i * 97 + this.t * (8 + i % 5)) % VIEW_W;
      const y = (i * 61 + Math.sin(this.t + i) * 20) % VIEW_H;
      ctx.fillStyle = `rgba(255,230,170,${0.05 + (i % 4) * 0.03})`;
      ctx.beginPath(); ctx.arc(x, y, 0.8 + (i % 3) * 0.6, 0, TAU); ctx.fill();
    }
    glow(ctx, VIEW_W * 0.5, VIEW_H * 0.3, 320, '#ffe6a3', 0.06);
    // vignette
    const v = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.25, VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.8);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
}
