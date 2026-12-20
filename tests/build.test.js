import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

test('single-file build exports every imported name and includes the tutorial', () => {
  execFileSync(process.execPath, ['tools/bundle.js'], { stdio: 'pipe' });
  const html = readFileSync('dist/rubric.html', 'utf8');
  assert.match(html, /__exports\["HH"\] = HH;/, 'HH must be exported: a missing HH made player.y NaN in the built file');
  assert.match(html, /The First Lesson/);
  assert.match(html, /Tap G to read this note/);
});
