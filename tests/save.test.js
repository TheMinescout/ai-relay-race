// Progress, unlocks and best-result bookkeeping.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS } from '../src/game/chapters.js';
import {
  loadSave, writeSave, clearSave, recordSpread, firstPlayableSpread,
  spreadUnlocked, isChapterUnlocked, chapterComplete, totalCollected, spreadSealCount, spreadVialCount,
} from '../src/game/save.js';

test('fresh save starts at chapter one with no pages restored', () => {
  const save = clearSave();
  assert.equal(save.unlocked, 1);
  assert.equal(save.finished, false);
  assert.equal(Object.keys(save.completed).length, 0);
  assert.equal(isChapterUnlocked(save, 1), true);
  assert.equal(isChapterUnlocked(save, 2), false);
  assert.equal(spreadUnlocked(save, CHAPTERS[0], 1), false);
  assert.equal(spreadUnlocked(save, CHAPTERS[0], 0), true);
});

test('completing a spread records best seals/vial/time and unlocks the next spread', () => {
  const save = clearSave();
  const ch = CHAPTERS[0], sp = ch.spreads[0];
  recordSpread(save, ch, sp, { seals: 2, vial: true, time: 40, deaths: 1 });
  assert.equal(save.completed[sp.id].seals, 2);
  assert.equal(save.completed[sp.id].vial, true);
  recordSpread(save, ch, sp, { seals: 1, vial: false, time: 30, deaths: 4 });
  assert.equal(save.completed[sp.id].seals, 2, 'keeps best seals');
  assert.equal(save.completed[sp.id].vial, true, 'keeps best vial');
  assert.equal(save.completed[sp.id].time, 30, 'keeps best time');
  assert.equal(spreadUnlocked(save, ch, 1), true);
  const spot = firstPlayableSpread(save, CHAPTERS);
  assert.deepEqual(spot, { chapterIndex: 0, spreadIndex: 1 });
});

test('finishing a chapter unlocks the next one, and finishing the epilogue closes the folio', () => {
  const save = clearSave();
  for (const sp of CHAPTERS[0].spreads) recordSpread(save, CHAPTERS[0], sp, { seals: 0, vial: false, time: 10, deaths: 0 });
  assert.equal(chapterComplete(save, CHAPTERS[0]), true);
  assert.equal(save.unlocked, 2);
  assert.equal(isChapterUnlocked(save, 2), true);
  for (const ch of CHAPTERS) for (const sp of ch.spreads) recordSpread(save, ch, sp, { seals: 0, vial: false, time: 5, deaths: 0 });
  assert.equal(save.unlocked, 8);
  assert.equal(save.finished, true);
  assert.equal(firstPlayableSpread(save, CHAPTERS), null);
});

test('save round-trips settings and progress through storage', () => {
  let save = clearSave();
  save.settings.master = 0.31;
  save.settings.colorblind = true;
  recordSpread(save, CHAPTERS[0], CHAPTERS[0].spreads[0], { seals: 1, vial: false, time: 12, deaths: 0 });
  writeSave(save);
  const loaded = loadSave();
  assert.equal(loaded.settings.master, 0.31);
  assert.equal(loaded.settings.colorblind, true);
  assert.equal(loaded.completed[CHAPTERS[0].spreads[0].id].seals, 1);
  clearSave();
});

test('collectible totals match the level data', () => {
  const save = clearSave();
  const seals = CHAPTERS.flatMap((c) => c.spreads).reduce((n, s) => n + spreadSealCount(s), 0);
  const vials = CHAPTERS.flatMap((c) => c.spreads).reduce((n, s) => n + spreadVialCount(s), 0);
  const totals = totalCollected(save, CHAPTERS);
  assert.equal(totals.maxSeals, seals);
  assert.equal(totals.maxVials, vials);
  assert.equal(totals.seals, 0);
});
