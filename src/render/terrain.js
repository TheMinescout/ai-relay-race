// Terrain, wet ink, and the physical page fold.
import { TILE, VIEW_W, VIEW_H, T, isSolidTile } from '../core/config.js';
import { TAU, clamp, hash2, rgba, shade, mix, roundRect, glow } from './palette.js';

const S = (t) => isSolidTile(t);

export class TerrainPainter {
  drawPageWash(ctx, world, art) {
    // A soft ink shadow under the terrain so blocks sit on the page instead of floating.
    const g = ctx.createLinearGradient(0, VIEW_H * 0.55, 0, VIEW_H);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, world.chapter === 5 || world.chapter === 7 ? 'rgba(0,0,0,.28)' : 'rgba(70,45,20,.12)');
    ctx.fillStyle = g; ctx.fillRect(0, VIEW_H * 0.55, VIEW_W, VIEW_H * 0.45);
  }

  drawTiles(ctx, world, art) {
    const w = world.w, h = world.h;
    for (let ty = 0; ty < h; ty++) {
      for (let tx = 0; tx < w; tx++) {
        const t = world.tileAt(tx, ty), raw = world.rawTile(tx, ty);
        if (t === T.PAPER) { this.paper(ctx, world, art, tx, ty, raw); continue; }
        if (t === T.EMPTY) { if (raw === T.UNDERS) this.undersGhost(ctx, art, tx, ty); continue; }
        if (t === T.ONEWAY) { this.vine(ctx, art, tx, ty); continue; }
        if (t === T.ACID) { this.acid(ctx, art, tx, ty); continue; }
        if (t === T.THORN) { this.thorn(ctx, art, tx, ty); continue; }
        if (t === T.GOLD) { this.gold(ctx, art, tx, ty); continue; }
        if (t === T.RULER) { this.ruler(ctx, art, tx, ty); continue; }
        if (t === T.CHAR) { this.char(ctx, art, tx, ty); continue; }
        if (t === T.INKSOLID) { this.callig(ctx, art, tx, ty, raw === T.UNDERS); continue; }
        if (t === T.SOLID) this.block(ctx, world, art, tx, ty, raw, raw === T.UNDERS);
      }
    }
  }

  edges(world, tx, ty) {
    const at = (dx, dy) => S(world.tileAt(tx + dx, ty + dy));
    return { up: at(0, -1), down: at(0, 1), left: at(-1, 0), right: at(1, 0) };
  }

  block(ctx, world, art, tx, ty, raw, unders) {
    const x = tx * TILE, y = ty * TILE, e = this.edges(world, tx, ty);
    const mirrored = !unders && world.tileAt(tx, ty) !== raw;
    const dark = world.chapter === 5 || world.chapter === 7;
    const base = dark ? mix(art.paper2, '#000000', 0.18) : mix(art.paper2, '#5e4430', 0.26);
    const top = dark ? mix(base, '#ffffff', 0.12) : shade(base, 0.08);
    const g = ctx.createLinearGradient(x, y, x, y + TILE);
    g.addColorStop(0, top); g.addColorStop(1, shade(base, -0.09));
    ctx.fillStyle = g; ctx.fillRect(x, y, TILE, TILE);
    if (unders) { ctx.fillStyle = 'rgba(70,90,130,.16)'; ctx.fillRect(x, y, TILE, TILE); }
    if (mirrored) { ctx.fillStyle = rgba(art.gold, 0.06); ctx.fillRect(x, y, TILE, TILE); }

    // deckled edge highlights and ink contour
    if (!e.up) {
      ctx.fillStyle = dark ? 'rgba(255,230,180,.22)' : 'rgba(255,248,220,.45)';
      ctx.fillRect(x, y, TILE, 3);
      ctx.fillStyle = rgba(art.ink, 0.7); ctx.fillRect(x, y, TILE, 2);
    }
    if (!e.down) {
      const sh = ctx.createLinearGradient(0, y + TILE - 7, 0, y + TILE + 3);
      sh.addColorStop(0, 'rgba(40,22,8,0)'); sh.addColorStop(1, 'rgba(40,22,8,.32)');
      ctx.fillStyle = sh; ctx.fillRect(x, y + TILE - 7, TILE, 10);
      ctx.fillStyle = rgba(art.ink, 0.65); ctx.fillRect(x, y + TILE - 2, TILE, 2);
    }
    if (!e.left) {
      ctx.fillStyle = rgba(art.ink, 0.6); ctx.fillRect(x, y, 2, TILE);
      const lg = ctx.createLinearGradient(x, 0, x + 9, 0);
      lg.addColorStop(0, 'rgba(35,18,6,.28)'); lg.addColorStop(1, 'rgba(35,18,6,0)');
      ctx.fillStyle = lg; ctx.fillRect(x, y, 9, TILE);
    }
    if (!e.right) {
      ctx.fillStyle = rgba(art.ink, 0.6); ctx.fillRect(x + TILE - 2, y, 2, TILE);
      const rg = ctx.createLinearGradient(x + TILE, 0, x + TILE - 9, 0);
      rg.addColorStop(0, 'rgba(35,18,6,.28)'); rg.addColorStop(1, 'rgba(35,18,6,0)');
      ctx.fillStyle = rg; ctx.fillRect(x + TILE - 9, y, 9, TILE);
    }

    // vellum grain
    for (let i = 0; i < 4; i++) {
      const hx = hash2(tx, ty, i + 1), hy = hash2(tx, ty, i + 9);
      ctx.fillStyle = dark ? 'rgba(255,230,180,.08)' : 'rgba(70,42,18,.12)';
      ctx.fillRect(x + hx * 30, y + hy * 30, 1 + hx * 3, 1);
    }
    ctx.strokeStyle = dark ? 'rgba(255,230,180,.05)' : 'rgba(70,42,18,.09)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 2; i++) {
      const hy = y + 9 + hash2(tx, ty, 40 + i) * 14;
      ctx.beginPath(); ctx.moveTo(x + 4, hy); ctx.lineTo(x + 26, hy - 3); ctx.stroke();
    }
    if (hash2(tx, ty, 21) > 0.82) {
      ctx.strokeStyle = rgba(art.ink, 0.22); ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(x + 8, y + 6 + hash2(tx, ty, 22) * 8);
      ctx.lineTo(x + 15, y + 14); ctx.lineTo(x + 12, y + 22);
      ctx.stroke();
    }
    if (mirrored || unders) {
      ctx.setLineDash([3, 3]); ctx.strokeStyle = rgba(unders ? art.accent2 : art.gold, 0.5); ctx.lineWidth = 1;
      ctx.strokeRect(x + 1.5, y + 1.5, TILE - 3, TILE - 3); ctx.setLineDash([]);
    }
  }

  gold(ctx, art, tx, ty) {
    const x = tx * TILE, y = ty * TILE;
    const g = ctx.createLinearGradient(x, y, x, y + TILE);
    g.addColorStop(0, '#f7dc8a'); g.addColorStop(0.45, '#d9a82b'); g.addColorStop(1, '#8a6218');
    ctx.fillStyle = g; ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(x, y, TILE, 2);
    ctx.strokeStyle = 'rgba(90,60,10,.6)'; ctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
    const s = hash2(tx, ty, 3);
    if (s > 0.55) {
      ctx.fillStyle = 'rgba(255,255,255,.75)';
      ctx.beginPath(); ctx.arc(x + 8 + s * 16, y + 10 + hash2(tx, ty, 4) * 12, 1.4, 0, TAU); ctx.fill();
    }
  }

  ruler(ctx, art, tx, ty) {
    const x = tx * TILE, y = ty * TILE;
    const g = ctx.createLinearGradient(x, y, x, y + TILE);
    g.addColorStop(0, '#e2b85a'); g.addColorStop(0.5, '#b98a2e'); g.addColorStop(1, '#7a5418');
    ctx.fillStyle = g; ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = 'rgba(40,24,8,.55)';
    for (let i = 4; i < TILE; i += 8) ctx.fillRect(x + i, y + 6, 1, i % 16 === 4 ? 12 : 7);
    ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(x, y, TILE, 1);
  }

  callig(ctx, art, tx, ty, unders) {
    const x = tx * TILE, y = ty * TILE;
    ctx.fillStyle = unders ? '#3a3a4a' : '#16110d';
    ctx.fillRect(x, y, TILE, TILE);
    // blackletter ridge along the top
    ctx.fillStyle = '#070504'; ctx.fillRect(x, y, TILE, 6);
    ctx.fillStyle = 'rgba(255,255,255,.08)';
    for (let i = 2; i < TILE; i += 7) ctx.fillRect(x + i, y + 1, 2, 4);
    ctx.strokeStyle = 'rgba(230,50,34,.22)'; ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
  }

  char(ctx, art, tx, ty) {
    const x = tx * TILE, y = ty * TILE;
    const g = ctx.createLinearGradient(x, y, x, y + TILE);
    g.addColorStop(0, '#3a1c10'); g.addColorStop(1, '#160a05');
    ctx.fillStyle = g; ctx.fillRect(x, y, TILE, TILE);
    ctx.strokeStyle = 'rgba(255,120,40,.55)'; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 6); ctx.lineTo(x + 12, y + 16); ctx.lineTo(x + 8, y + 26);
    ctx.moveTo(x + 20, y + 3); ctx.lineTo(x + 24, y + 14); ctx.lineTo(x + 18, y + 22);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,140,50,.22)'; ctx.fillRect(x, y, TILE, 2);
  }

  vine(ctx, art, tx, ty) {
    const x = tx * TILE, y = ty * TILE;
    const sway = Math.sin(this.t * 1.4 + tx * 0.7) * 1.2;
    ctx.strokeStyle = mix(art.accent2, '#2f6b4a', 0.5); ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x, y + 4 + sway); ctx.bezierCurveTo(x + 10, y + 2, x + 22, y + 6, x + TILE, y + 4 - sway); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x, y + 2 + sway); ctx.lineTo(x + TILE, y + 2 - sway); ctx.stroke();
    for (let i = 0; i < 2; i++) {
      const lx = x + 7 + i * 14 + hash2(tx, ty, i) * 4, ly = y + 5;
      ctx.fillStyle = rgba(art.accent2, 0.85);
      ctx.beginPath(); ctx.ellipse(lx, ly, 5, 2.4, -0.5 + sway * 0.1, 0, TAU); ctx.fill();
    }
  }

  thorn(ctx, art, tx, ty) {
    const x = tx * TILE, y = ty * TILE;
    ctx.fillStyle = '#2a1c12'; ctx.fillRect(x, y + 18, TILE, 14);
    ctx.fillStyle = '#3a2414';
    for (let i = 0; i < 4; i++) {
      const px = x + 4 + i * 8;
      ctx.beginPath(); ctx.moveTo(px, y + 18); ctx.lineTo(px + 4, y + 4); ctx.lineTo(px + 8, y + 18); ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(230,50,34,.5)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x + 2, y + 17); ctx.lineTo(x + TILE - 2, y + 17); ctx.stroke();
  }

  acid(ctx, art, tx, ty) {
    const x = tx * TILE, y = ty * TILE;
    const t = this.t;
    const g = ctx.createLinearGradient(x, y, x, y + TILE);
    g.addColorStop(0, '#23301a'); g.addColorStop(0.5, '#16200f'); g.addColorStop(1, '#0b1208');
    ctx.fillStyle = g; ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = 'rgba(120,180,80,.22)';
    ctx.beginPath(); ctx.moveTo(x, y + 5 + Math.sin(t * 2 + tx) * 1.5);
    ctx.lineTo(x + TILE, y + 5 + Math.cos(t * 1.7 + tx) * 1.5);
    ctx.lineTo(x + TILE, y + TILE); ctx.lineTo(x, y + TILE); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 2; i++) {
      const bx = x + 6 + hash2(tx, ty, i) * 20, by = y + 12 + ((t * 8 + i * 11) % 18);
      ctx.strokeStyle = 'rgba(180,220,130,.3)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(bx, by, 2 + hash2(tx, ty, i + 4) * 2, 0, TAU); ctx.stroke();
    }
  }

  paper(ctx, world, art, tx, ty, raw) {
    const x = tx * TILE, y = ty * TILE;
    ctx.fillStyle = rgba(art.paper2, 0.72); ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(x, y, TILE, 1);
    ctx.strokeStyle = 'rgba(80,60,30,.09)'; ctx.lineWidth = 1;
    for (let i = -TILE; i < TILE; i += 9) { ctx.beginPath(); ctx.moveTo(x + i, y + TILE); ctx.lineTo(x + i + TILE, y); ctx.stroke(); }
    if (raw && raw !== T.EMPTY) {
      ctx.globalAlpha = 0.09; ctx.fillStyle = art.ink; ctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 4); ctx.globalAlpha = 1;
    }
  }

  undersGhost(ctx, art, tx, ty) {
    const x = tx * TILE, y = ty * TILE;
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = rgba(art.accent2, 0.26); ctx.lineWidth = 1;
    ctx.strokeRect(x + 3.5, y + 3.5, TILE - 7, TILE - 7);
    ctx.setLineDash([]);
    ctx.fillStyle = rgba(art.accent2, 0.08); ctx.fillRect(x + 4, y + 4, TILE - 8, TILE - 8);
  }

  /* ---------------------------------- ink ---------------------------------- */
  drawInk(ctx, world, art) {
    const ink = world.ink, fold = world.fold, crease = world.crease;
    const layers = [
      ['base', mix(art.ink, '#000000', 0.15), 0.94],
      ['dyn', mix(art.ink, art.accent, 0.5), 0.92],
      ['boss', '#0d0805', 0.95],
    ];
    for (const [layer, color, alpha] of layers) {
      const arr = ink[layer];
      ctx.fillStyle = color; ctx.globalAlpha = alpha;
      for (let cy = 0; cy < ink.ch; cy++) {
        let run = -1;
        for (let cx = 0; cx <= ink.cw; cx++) {
          const wet = cx < ink.cw && arr[cy * ink.cw + cx];
          const px = cx * 8 + 4, py = cy * 8 + 4;
          const visible = wet && (!fold.active || crease.sideOfPx(px, py) === fold.homeSide);
          if (visible && run < 0) run = cx;
          if (!visible && run >= 0) { ctx.fillRect(run * 8, cy * 8, (cx - run) * 8, 8); run = -1; }
        }
      }
      ctx.globalAlpha = 1;
    }
    // mirrored ink on the home half while folded
    if (fold.active) {
      ctx.globalAlpha = 0.55; ctx.fillStyle = mix(art.ink, art.accent, 0.35);
      for (let cy = 0; cy < ink.ch; cy++) for (let cx = 0; cx < ink.cw; cx++) {
        const i = cy * ink.cw + cx;
        if (!(ink.base[i] || ink.dyn[i] || ink.boss[i])) continue;
        const px = cx * 8 + 4, py = cy * 8 + 4;
        if (crease.sideOfPx(px, py) === fold.homeSide) continue;
        const [mx, my] = crease.reflectPx(px, py);
        ctx.fillRect(mx - 4, my - 4, 8, 8);
      }
      ctx.globalAlpha = 1;
    }
    // imprints (timed mirrored stamps) glow gold
    const pulse = 0.35 + Math.sin(this.t * 3) * 0.12;
    ctx.fillStyle = rgba(art.gold, pulse);
    for (let cy = 0; cy < ink.ch; cy++) for (let cx = 0; cx < ink.cw; cx++) {
      if (ink.imp[cy * ink.cw + cx] > 0) ctx.fillRect(cx * 8, cy * 8, 8, 8);
    }
    // gloss: a few highlights per wet run
    ctx.fillStyle = 'rgba(255,255,255,.22)';
    for (let cy = 0; cy < ink.ch; cy += 2) for (let cx = 0; cx < ink.cw; cx += 2) {
      if (ink.has(cx, cy) && hash2(cx, cy, 31) > 0.86) ctx.fillRect(cx * 8 + 1, cy * 8 + 1, 2, 1);
    }
  }

  /* --------------------------------- fold ---------------------------------- */
  drawFoldFront(ctx, world, art) {
    const f = world.fold, c = world.crease;
    if (f.state === 'flat') return;
    const sweep = f.sweep;
    const lifted = f.active ? 1 - f.homeSide : 1 - f.homeSide;
    const poly = c.halfPolygon(lifted, VIEW_W, VIEW_H);
    if (!poly.length) return;
    const path = () => { ctx.beginPath(); ctx.moveTo(poly[0][0], poly[0][1]); for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i][0], poly[i][1]); ctx.closePath(); };

    ctx.save();
    // the flap: squashed toward the crease as the sweep progresses
    if (sweep > 0.001 && sweep < 0.999) {
      ctx.save();
      ctx.transform(...c.matrix(1 - sweep));
      path();
      const g = ctx.createLinearGradient(0, 0, VIEW_W, VIEW_H);
      g.addColorStop(0, rgba(art.paper2, 0.95)); g.addColorStop(1, rgba(art.paper, 0.9));
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = rgba(art.ink, 0.35); ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }
    // crease shadow + gold light
    const [nx, ny] = c.n;
    const len = Math.hypot(VIEW_W, VIEW_H) * 1.2;
    const cx = c.px, cy = c.py;
    const grad = ctx.createLinearGradient(cx - ny * len, cy + nx * len, cx + ny * len, cy - nx * len);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(0.46, 'rgba(0,0,0,.32)');
    grad.addColorStop(0.5, rgba(art.gold, 0.55));
    grad.addColorStop(0.54, 'rgba(0,0,0,.32)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.strokeStyle = grad; ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(cx - ny * len, cy + nx * len);
    ctx.lineTo(cx + ny * len, cy - nx * len);
    ctx.stroke();
    ctx.strokeStyle = rgba(art.glow || art.gold, 0.6); ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - ny * len, cy + nx * len);
    ctx.lineTo(cx + ny * len, cy - nx * len);
    ctx.stroke();
    ctx.restore();
  }

  drawFoldBack(ctx, world, art) {
    // when folded, veil the lifted half so the back of the page reads clearly
    const f = world.fold, c = world.crease;
    if (!f.active) return;
    const lifted = 1 - f.homeSide;
    const poly = c.halfPolygon(lifted, VIEW_W, VIEW_H);
    if (!poly.length) return;
    ctx.save();
    ctx.beginPath(); ctx.moveTo(poly[0][0], poly[0][1]);
    for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i][0], poly[i][1]);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, 0, VIEW_W, VIEW_H);
    g.addColorStop(0, rgba(art.paper2, 0.18)); g.addColorStop(1, rgba(art.paper, 0.1));
    ctx.fillStyle = g; ctx.fill();
    ctx.restore();
  }
}
