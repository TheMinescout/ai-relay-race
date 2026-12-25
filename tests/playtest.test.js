import test from 'node:test';
import assert from 'node:assert/strict';
import { recordAttempt, playtestTotals, playtestMarkdown, resetPlaytest, fmtPlay } from '../src/game/playtest.js';

test('playtest log accumulates attempts and renders a hand-off table', () => {
  const pt = resetPlaytest();
  recordAttempt(pt, { id: '1-1', title: 'The First Word', chapter: 'I', order: 0, seconds: 20, deaths: 2, completed: false });
  recordAttempt(pt, { id: '1-1', title: 'The First Word', chapter: 'I', order: 0, seconds: 15, deaths: 1, completed: true });
  recordAttempt(pt, { id: '1-2', title: 'Through the Letter', chapter: 'I', order: 1, seconds: 9, deaths: 0, completed: false });
  const t = playtestTotals(pt);
  assert.equal(t.entries[0].deaths, 3);
  assert.equal(t.entries[0].attempts, 2);
  assert.equal(t.entries[0].completed, true);
  assert.equal(t.levelsDone, 1);
  assert.equal(t.levelsSeen, 2);
  assert.equal(t.deaths, 3);
  assert.equal(t.seconds, 44);
  assert.equal(fmtPlay(44), '0:44');
  const md = playtestMarkdown(pt);
  assert.match(md, /\| 1 \| 1-1 \| The First Word \| yes \| 3 \| 0:35 \| 2 \|/);
  assert.match(md, /Spreads completed: 1 \/ 2/);
  assert.match(md, /Total deaths: 3/);
});
