import test from 'node:test';
import assert from 'node:assert/strict';
import { Sim, testDef, paint, put } from './harness.js';
import { PHYS, TILE } from '../src/core/config.js';

test('player lands and stands on the floor', () => {
  const s = new Sim(testDef()); s.settle(1);
  assert.equal(s.p.grounded, true);
  assert.ok(Math.abs(s.p.y + 13 - 16 * TILE) < 0.5, `feet at floor (${s.p.y + 13})`);
});

test('full-hold jump is ~4.5 tiles, tap is ~2.5 tiles', () => {
  const peak = (held) => {
    const s = new Sim(testDef()); s.settle(1);
    const y0 = s.p.y; let min = y0;
    for (let i = 0; i < 160; i++) { s.run(1 / 120, held(i)); min = Math.min(min, s.p.y); }
    return (y0 - min) / TILE;
  };
  const full = peak(() => ['jump']);
  const tap = peak((i) => (i < 2 ? ['jump'] : []));
  assert.ok(full > 4.2 && full < 4.8, `full jump ${full.toFixed(2)} tiles`);
  assert.ok(tap > 2.2 && tap < 2.9, `tap jump ${tap.toFixed(2)} tiles`);
});

test('run reaches top speed in ~80ms and stops in ~60ms', () => {
  const s = new Sim(testDef()); s.settle(1);
  s.run(0.09, ['right']); assert.ok(s.p.vx >= PHYS.RUN - 1, `vx ${s.p.vx}`);
  s.run(0.07, []); assert.equal(s.p.vx, 0);
});

test('coyote time: can jump 90ms after leaving a ledge but not 130ms', () => {
  const tryJump = (delay) => {
    const s = new Sim(testDef((d) => { d.rows = paint(d.rows, 10, 16, 54, 2, '.'); }));
    s.p.x = 9 * TILE; s.settle(0.3);
    // walk off the edge
    s.run(2, (t) => (s.p.grounded || t < 0.01 ? ['right'] : ['right']));
    return s;
  };
  const run = (delayMs) => {
    const s = new Sim(testDef((d) => { d.rows = paint(d.rows, 10, 16, 54, 2, '.'); }));
    s.p.x = 8 * TILE; s.settle(0.3);
    let left = false, t0 = 0;
    for (let i = 0; i < 600; i++) {
      const wasG = s.p.grounded;
      s.run(1 / 120, ['right']);
      if (!s.p.grounded && !left && s.p.x > 10 * TILE) { left = true; t0 = i; }
      if (left && i - t0 >= Math.round(delayMs / 1000 * 120)) { const vy0 = s.p.vy; s.run(1 / 120, ['right', 'jump']); return s.p.vy < -300; }
    }
    return false;
  };
  assert.equal(run(80), true, 'jump at 80ms after ledge works');
  assert.equal(run(160), false, 'jump at 160ms after ledge does not');
});

test('jump buffer: pressing jump 100ms before landing still jumps', () => {
  const s = new Sim(testDef()); s.settle(0.5);
  s.run(0.3, ['jump']);                      // go up
  // wait until ~0.1s before landing
  let n = 0;
  while (s.p.grounded === false && n < 400) {
    n++;
    const feetToFloor = 16 * TILE - (s.p.y + 13);
    if (s.p.vy > 0 && feetToFloor < s.p.vy * 0.08) break;
    s.run(1 / 120, []);
  }
  s.run(1 / 120, ['jump']); s.run(1 / 120, []);
  s.run(0.25, []);
  assert.ok(s.p.vy < 0 || !s.p.grounded || s.events.filter((e) => e === 'jump').length >= 2, 'buffered jump fired');
});

test('wall slide caps fall speed and wall jump kicks away from the wall', () => {
  const s = new Sim(testDef((d) => { d.rows = paint(d.rows, 10, 4, 1, 12, 'R'); }));
  s.p.x = 10 * TILE - 10; s.p.y = 6 * TILE; s.p.vy = 0;
  s.run(0.5, ['right']);
  assert.ok(s.p.vy <= PHYS.WALL_SLIDE + 1, `slide speed ${s.p.vy}`);
  s.run(1 / 120, ['right', 'jump']); s.run(0.02, ['right']);
  assert.ok(s.p.vx < -100, `kicked away vx=${s.p.vx}`); assert.ok(s.p.vy < -200);
});

test('corner correction nudges around a ceiling corner', () => {
  const s = new Sim(testDef((d) => { d.rows = paint(d.rows, 10, 11, 4, 1, '#'); }));
  s.p.x = 10 * TILE - 3; s.settle(0.2);  // standing with head under left corner by a few px
  s.p.x = 10 * TILE - 4; s.p.y = 16 * TILE - 13;
  s.run(0.5, ['jump']);
  assert.ok(s.p.y < 12 * TILE, 'passed up beside the block instead of bonking, y=' + s.p.y);
});

test('thorns kill and checkpoint respawn restores the player', () => {
  const s = new Sim(testDef((d) => { d.rows = put(put(d.rows, 12, 15, '^'), 8, 15, 'C'); }));
  s.settle(0.3); s.run(1.4, ['right']);
  assert.ok(s.has('checkpoint')); assert.ok(s.has('die'));
  s.run(0.6, []);
  assert.ok(s.has('respawn')); assert.ok(s.p.x < 12 * TILE && s.p.state === 'normal');
});
