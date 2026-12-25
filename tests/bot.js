// A deterministic "greedy runner" used to prove spreads are physically completable in headless tests.
// It is intentionally simple: walk toward the goal, jump at gaps/walls/height, dive through ink,
// and fold when it stops making progress. Tests run it with invincibility so geometry is what is checked.
import { TILE, T } from '../src/core/config.js';

export class Bot {
  constructor(world, opts = {}) {
    this.world = world; this.opts = opts;
    this.jumpHold = 0; this.jumpCd = 0; this.foldCd = 0; this.nibCd = 0; this.blotCd = 0;
    this.stuckT = 0; this.bestX = world.player.x; this.dir = 1; this.lastState = '';
    this.actions = [];
  }
  goal() {
    const w = this.world;
    if (w.locked && w.boss) {
      if (w.boss.kind === 'swarm') {
        const a = w.boss.anchors.find((x) => !x.lit);
        if (a) return { x: a.x, y: a.y };
      }
      const wp = w.boss.weakpoints();
      if (wp.length) { const p = w.player; wp.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)); return { x: wp[0].x + wp[0].w / 2, y: wp[0].y + wp[0].h / 2 }; }
      if (w.boss.x != null) return { x: w.boss.x, y: w.boss.y };
    }
    return { x: w.exit.x + w.exit.w / 2, y: w.exit.y + w.exit.h / 2 };
  }
  step(dt) {
    const w = this.world, p = w.player, acts = [];
    this.jumpHold -= dt; this.jumpCd -= dt; this.foldCd -= dt; this.nibCd -= dt; this.blotCd -= dt;
    if (p.state === 'dead') return acts;
    const g = this.goal();
    const dir = Math.abs(g.x - p.x) > 6 ? Math.sign(g.x - p.x) : (p.facing || 1);
    this.dir = dir;

    // Progress tracking
    if (p.x > this.bestX + 3) { this.bestX = p.x; this.stuckT = 0; } else this.stuckT += dt;

    if (p.state === 'dive') {
      acts.push('dive');
      if (Math.abs(g.x - p.x) > 6) acts.push(dir > 0 ? 'right' : 'left');
      if (g.y < p.y - 10) acts.push('up'); else if (g.y > p.y + 10) acts.push('down');
      return acts;
    }

    const txA = Math.floor((p.x + dir * (9 + 6)) / TILE), tyC = Math.floor(p.y / TILE), tyF = Math.floor((p.y + 13 - 2) / TILE);
    const inkAhead = w.tileAt(txA, tyC) === T.INKSOLID || w.tileAt(txA, tyF) === T.INKSOLID;
    const blocked = p.touching(dir);
    const groundBelow = (dx) => { for (let d = 8; d <= 220; d += 16) { const px = p.x + dx, py = p.y + 13 + d; if (w.solidAtPx(px, py) || w.tileAt(Math.floor(px / TILE), Math.floor(py / TILE)) === T.ONEWAY) return true; } return false; };
    let firstPit = -1, pitSteps = 0;
    for (let i = 1; i <= 26; i++) {
      const dx = dir * i * 16;
      if (!groundBelow(dx)) { if (firstPit < 0) firstPit = i; pitSteps++; }
      else if (firstPit >= 0) break;
    }
    const gapAhead = firstPit > 0 && firstPit <= 5;
    const wideGap = firstPit > 0 && firstPit <= 10 && pitSteps >= 16;
    if (wideGap && w.abilities.fold && w.fold.state === 'flat' && this.foldCd <= 0 && p.grounded) { acts.push('fold'); this.foldCd = 1.2; }
    const wantUp = g.y < p.y - 26;
    const nearGoal = Math.hypot(g.x - p.x, g.y - p.y) < 70;

    if (inkAhead) { acts.push('dive'); }
    if (Math.abs(g.x - p.x) > 4 || (g.y > p.y + 30 && p.grounded)) acts.push(dir > 0 ? 'right' : 'left');

    // Nib pokes: cut threads, ring bells, snip notes, and chip boss seals
    if (blocked && this.nibCd <= 0) { acts.push('nib'); if (wantUp) acts.push('up'); this.nibCd = 0.35; }
    // Wax Pins: glue a lifted plank to our side while folded
    if (w.fold.state === 'folded' && w.abilities.pins && this.nibCd <= 0) {
      for (const o of w.plats) {
        if (o.pinned || !w.isLifted(o)) continue;
        const r = w.effRect(o);
        if (Math.hypot(r.x + r.w / 2 - p.x, r.y + r.h / 2 - p.y) < 90) { acts.push('pin'); this.nibCd = 0.5; break; }
      }
    }
    const canJump = p.grounded || p.coyote > 0 || p.wallCoyote > 0;
    const jumpHoldWant = (w.locked && w.boss && w.boss.kind === 'wraith') ? 0.45 : (this.opts.jumpHold ?? 0.22);
    const jumpCdWant = Math.max(this.opts.jumpCd ?? 0.34, jumpHoldWant + 0.16);
    if (canJump && this.jumpHold <= 0 && ((wantUp && !(wideGap && w.fold.state === 'flat')) || blocked || (gapAhead && (!wideGap || w.fold.state === 'folded'))) && this.jumpCd <= 0) { this.jumpHold = jumpHoldWant; this.jumpCd = jumpCdWant; }
    if (this.jumpHold > 0) acts.push('jump');
    if (p.wallDir && !p.grounded && wantUp && this.jumpCd <= 0 && this.jumpHold <= 0) { this.jumpHold = jumpHoldWant; this.jumpCd = jumpCdWant; }
    if (p.wallDir && !p.grounded && wantUp) acts.push(dir > 0 ? 'right' : 'left');

    // Stuck: try folding, then a hop
    if (this.stuckT > 0.9 && !acts.includes('fold')) {
      if (w.abilities.fold && this.foldCd <= 0 && (w.fold.state === 'flat' || w.fold.state === 'folded')) { acts.push('fold'); this.foldCd = 1.1; this.stuckT = 0; }
      else if (p.grounded && this.jumpCd <= 0 && this.jumpHold <= 0) { this.jumpHold = jumpHoldWant; this.jumpCd = jumpCdWant; }
      if (this.stuckT > 2.2) this.stuckT = 0;
    }

    // Nib pokes near a boss weakpoint or enemy above/below
    if (w.locked && w.boss && this.nibCd <= 0) {
      const wp = w.boss.weakpoints();
      for (const q of wp) {
        const cx = q.x + q.w / 2, cy = q.y + q.h / 2;
        if (Math.hypot(cx - p.x, cy - p.y) < 90) { acts.push('nib'); if (cy > p.y + 8) acts.push('down'); else if (cy < p.y - 8) acts.push('up'); this.nibCd = 0.3; break; }
      }
    }
    // Basic combat: nib an enemy that is actually in reach (vulnerable runs).
    if (this.nibCd <= 0 && !acts.includes('nib')) {
      for (const list of [w.snails, w.hares, w.chargers, w.beetles, w.spiders, w.cherubs, w.mites, w.moths]) {
        let hit = false;
        for (const e of list) {
          if (!e.alive) continue;
          const r = w.effRect(e);
          const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
          if (Math.hypot(cx - p.x, cy - p.y) < 58) {
            acts.push('nib');
            if (cy < p.y - 14) acts.push('up'); else if (cy > p.y + 16 && !p.grounded) acts.push('down');
            this.nibCd = 0.3; hit = true; break;
          }
        }
        if (hit) break;
      }
    }
    if (nearGoal && p.grounded) { /* let the exit trigger */ }
    return acts;
  }
}
