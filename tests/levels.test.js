// Structural checks over the complete folio.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS, ALL_SPREADS, ROMAN } from '../src/game/chapters.js';
import { validateLevel } from '../src/world/level.js';

test('there are seven chapters and a playable epilogue', () => {
  assert.equal(CHAPTERS.length, 8);
  assert.deepEqual(CHAPTERS.map((c) => c.number), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.equal(CHAPTERS[7].spreads.length, 2);
  assert.equal(ROMAN.length, 8);
});

test('every spread is structurally valid and uniquely identified', () => {
  const ids = new Set();
  for (const ch of CHAPTERS) for (const def of ch.spreads) {
    const v = validateLevel(def);
    assert.equal(v.ok, true, `${def.id}: ${v.problems.join('; ')}`);
    assert.equal(def.rows.length, 18, `${def.id} height`);
    assert.equal(def.rows[0].length, 32, `${def.id} width`);
    assert.ok(def.title && def.subtitle, `${def.id} has title + subtitle`);
    assert.ok(def.abilities && def.abilities.fold, `${def.id} has fold ability`);
    assert.ok(def.crease || def.creases, `${def.id} has a crease`);
    assert.ok(!ids.has(def.id), `duplicate id ${def.id}`);
    ids.add(def.id);
  }
  assert.equal(ALL_SPREADS.length, 37);
});

test('chapters have names, blurbs and the expected spread counts', () => {
  for (const ch of CHAPTERS) {
    assert.ok(ch.name && ch.blurb, `chapter ${ch.number}`);
    assert.equal(ch.spreads.length, ch.number === 8 ? 2 : 5, `chapter ${ch.number} spread count`);
  }
});

test('the folio contains seals and vials to collect', () => {
  const seals = ALL_SPREADS.reduce((n, s) => n + (s.rows.join('').match(/K/g) || []).length, 0);
  const vials = ALL_SPREADS.reduce((n, s) => n + (s.rows.join('').match(/V/g) || []).length, 0);
  assert.ok(seals >= 40, `seals ${seals}`);
  assert.ok(vials >= 15, `vials ${vials}`);
});
