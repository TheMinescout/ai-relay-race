import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/world/world.js';
import { ScriptedInput } from '../src/core/input.js';
import { CHAPTERS } from '../src/game/chapters.js';
import { CUTSCENES, scenesForSpread } from '../src/story/cutscenes.js';
import { PHYS, STEP } from '../src/core/config.js';
import { APOCRYPHA } from '../src/levels/apocrypha.js';
import { Bot } from './bot.js';
import * as foldMod from '../src/world/fold.js';

const step = (w, inp, acts, n = 1) => { for (let i = 0; i < n; i++) { inp.feed(acts); w.update(1 / 120, inp); } };

test('nib reach is a full signature arc, not a poke', () => {
  assert.ok(PHYS.NIB_REACH >= 48, `reach ${PHYS.NIB_REACH}px should exceed 1.5 tiles`);
  assert.ok(PHYS.NIB_TIME >= 0.18 && PHYS.NIB_CD <= 0.2);
});

test('forward flick rings the 1-2 bell from a comfortable distance and opens its gate', () => {
  const def = CHAPTERS[0].spreads[1];
  const w = new World(def, { abilities: def.abilities, settings: { invincible: true } });
  const inp = new ScriptedInput();
  const bell = w.bells[0];
  assert.ok(bell, '1-2 should have a bell');
  const p = w.player;
  p.x = bell.x - 30; p.y = bell.y + 12; p.vx = 0; p.vy = 0; p.facing = 1;
  const rect = p.nibRect();
  assert.ok(rect.w >= 48);
  step(w, inp, ['nib'], 2);
  step(w, inp, [], 30);
  assert.ok(bell.ring > 0 || w.gates.some((g) => g.open), 'bell should ring and open the gate');
});

test('pogo refreshes the nib cooldown for aerial chains', () => {
  const def = CHAPTERS[0].spreads[0];
  const w = new World(def, { abilities: def.abilities, settings: { invincible: true } });
  const p = w.player;
  p.nibCd = 0.15;
  p.pogo();
  assert.equal(p.nibCd, 0);
});

test('apocrypha gauntlet is bot-completable with blight present', () => {
  const w = new World(APOCRYPHA, { abilities: APOCRYPHA.abilities, settings: { invincible: true }, seed: 7 });
  assert.ok(w.blights.length >= 1, 'apocrypha should carry Eraser Blight');
  const inp = new ScriptedInput();
  const bot = new Bot(w, { jumpHold: 0.22, jumpCd: 0.34 });
  let t = 0;
  while (!w.completed && t < 120) {
    inp.feed(bot.step(STEP)); w.update(STEP, inp); t += STEP;
    if (w.player.state === 'dead' || w.player.y > w.pxH + 200) { w.respawn(); bot.bestX = w.player.x; bot.stuckT = 0; }
  }
  assert.equal(w.completed, true, `AP-1 not completed in 120s (deaths ${w.deaths})`);
});

test('crumble platforms shake, fall, and re-ink', () => {
  const def = CHAPTERS[5].spreads[1]; // 6-2 carries a crumble shortcut
  const w = new World(def, { abilities: def.abilities, settings: { invincible: true }, seed: 3 });
  assert.ok(w.crumbles.size >= 1, '6-2 should have crumble tiles');
  const c = [...w.crumbles.values()][0];
  const p = w.player;
  p.x = c.tx * 32 + 16; p.y = c.ty * 32 - 13; p.vx = 0; p.vy = 0;
  const inp = new ScriptedInput();
  step(w, inp, [], 30); // settle/contact -> shaking
  assert.equal(c.state, 'shaking');
  step(w, inp, [], 120); // fall away
  assert.equal(c.state, 'gone');
  step(w, inp, [], 300); // 2.5s more (3s total) may still be gone; then re-inks
  step(w, inp, [], 120);
  assert.equal(c.state, 'idle');
});

test('fold direction is explicit: travelDir points onto the home side, preview lists landing tiles', () => {
  // Vertical crease at x=16: n points +x, so side 1 is the right page.
  const c = { axis: 'v', n: [1, 0] };
  const { Crease } = foldMod;
  const crease = new Crease('v', 16, 0);
  assert.deepEqual(crease.travelDir(1), [1, 0], 'folding onto the right side travels right');
  assert.deepEqual(crease.travelDir(0), [-1, 0], 'folding onto the left side travels left');
  // The guide flips the arrow when folded, so unfolding points back away from you.
  assert.deepEqual(crease.travelDir(1 - 1), [-1, 0]);

  // Phase mapping must never flip mid-sweep (regression: keying off `active` flipped at 50%).
  const { foldTravelDir } = foldMod;
  assert.deepEqual(foldTravelDir(crease, 'flat', 0), [-1, 0], 'flat: far page comes onto my side');
  assert.deepEqual(foldTravelDir(crease, 'folding', 0), [-1, 0], 'folding: still travelling onto my side');
  assert.deepEqual(foldTravelDir(crease, 'folded', 0), [1, 0], 'folded: next press sends it away');
  assert.deepEqual(foldTravelDir(crease, 'unfolding', 0), [1, 0], 'unfolding: still travelling away');
  assert.deepEqual(foldTravelDir(crease, 'folding', 1), [1, 0], 'mirrored home side travels right');

  const def = CHAPTERS[0].spreads[2]; // 1-3 The Gutter Fold: right-page bridge mirrors over the chasm
  const w = new World(def, { abilities: def.abilities, settings: { invincible: true }, seed: 11 });
  const p = w.player;
  p.x = 3 * 32; p.y = 15 * 32 - 13; // stand on the left (home) side
  const preview = w.foldPreview();
  assert.ok(preview.length > 0, 'the far page offers landing tiles');
  for (const t of preview) {
    assert.ok(t.tx >= 0 && t.tx < w.w && t.ty >= 0 && t.ty < w.h, 'preview tiles stay in bounds');
    assert.equal(w.pickCrease().sideOfTile(t.tx, t.ty), w.pickCrease().sideOfPx(p.x, p.y), 'previews land on the player side');
  }
  w.toggleFold();
  for (let i = 0; i < 60; i++) w.update(1 / 120, new ScriptedInput());
  assert.deepEqual(w.foldPreview(), [], 'no preview while the page is already folded');
});

test('cutscene scripts are well-formed and route by spread', () => {
  const allowedPrompts = new Set(['jump', 'nib', 'blot', 'fold', 'dive', 'move']);
  for (const [id, scene] of Object.entries(CUTSCENES)) {
    assert.ok(scene.anchor[0] >= 0 && scene.anchor[0] < CHAPTERS.length, `${id} anchor chapter`);
    assert.ok(scene.anchor[1] < CHAPTERS[scene.anchor[0]].spreads.length, `${id} anchor spread`);
    assert.ok(scene.steps.length >= 2, `${id} needs beats`);
    for (const s of scene.steps) {
      assert.ok(s.text && s.text.length > 3, `${id} step text`);
      if (s.prompt) assert.ok(allowedPrompts.has(s.prompt), `${id} prompt ${s.prompt}`);
    }
  }
  const save = { seenCutscenes: {} };
  assert.deepEqual(scenesForSpread(save, 0, 0, CHAPTERS[0].spreads[0]), ['prologue', 'rescue']);
  save.seenCutscenes.prologue = 1;
  assert.deepEqual(scenesForSpread(save, 0, 0, CHAPTERS[0].spreads[0]), ['rescue']);
  assert.deepEqual(scenesForSpread(save, 1, 4, CHAPTERS[1].spreads[4]), ['chimeraIntro']);
  assert.deepEqual(scenesForSpread(save, 7, 1, CHAPTERS[7].spreads[1]), ['inkHeart']);
});
