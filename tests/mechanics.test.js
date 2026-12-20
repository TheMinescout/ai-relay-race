// Core ink/fold mechanics at the simulation level.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Sim, testDef } from './harness.js';
import { TILE } from '../src/core/config.js';

test('page-fold lifts a half, then unfolds back to flat', () => {
  const s = new Sim(testDef((d) => { d.crease = { axis: 'v', x: 8 }; }), { abilities: { fold: true } });
  s.settle(0.4);
  s.run(0.02, ['fold']);
  s.run(0.45, []);
  assert.equal(s.world.fold.state, 'folded');
  assert.equal(s.world.fold.active, true);
  s.run(0.02, ['fold']);
  s.run(0.45, []);
  assert.equal(s.world.fold.state, 'flat');
  assert.equal(s.world.fold.active, false);
});

test('ink-dive enters wet ink and surfacing restores normal control', () => {
  const s = new Sim(testDef((d) => { d.shapes = [{ type: 'rect', x: 2, y: 13, w: 4, h: 3 }]; }), { abilities: { fold: true } });
  s.settle(0.3);
  s.run(0.05, ['dive']);
  assert.equal(s.p.state, 'dive');
  s.run(0.08, []);
  assert.equal(s.p.state, 'normal');
  assert.ok(s.has('surface') || s.has('burst'));
});

test('blot-drop spends a pip and leaves wet ink', () => {
  const s = new Sim(testDef(), { abilities: { fold: true, blot: true } });
  s.settle(0.3);
  const before = s.p.pips;
  s.run(0.02, ['blot']);
  s.run(0.1, []);
  assert.ok(s.p.pips < before, `pips ${s.p.pips} < ${before}`);
  assert.ok(s.world.ink.dyn.some((v) => v > 0), 'dynamic ink was placed');
});

test('gold leaf multiplies the ink-burst speed', () => {
  const burstSpeed = (gold) => {
    const s = new Sim(testDef((d) => {
      d.shapes = [{ type: 'rect', x: 2, y: 13, w: 3, h: 3 }];
      if (gold) d.rows = d.rows.map((r, i) => i === 15 ? r.slice(0, 4) + 'G' + r.slice(5) : r);
    }), { abilities: { fold: true } });
    s.settle(0.2);
    s.run(0.04, ['dive']);
    s.run(0.03, ['dive', 'jump']);
    return Math.hypot(s.p.vx, s.p.vy);
  };
  assert.ok(burstSpeed(true) > burstSpeed(false) * 1.2);
});
