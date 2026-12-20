import test from 'node:test';
import assert from 'node:assert/strict';
import { TUTORIAL_CHAPTER } from '../src/levels/tutorial.js';
import { validateLevel } from '../src/world/level.js';
import { World } from '../src/world/world.js';
import { ScriptedInput } from '../src/core/input.js';
import { Bot } from './bot.js';
import { STEP } from '../src/core/config.js';

test('the tutorial teaches every verb and is bot-completable', async (t) => {
  const def = TUTORIAL_CHAPTER.spreads[0];
  const v = validateLevel(def);
  assert.equal(v.ok, true, v.problems.join('; '));
  assert.equal(def.abilities.blot, true);
  assert.equal(def.abilities.pins, 1);
  assert.equal(def.notes.length, 6);
  const allText = def.notes.map((n) => n.text).join(' ');
  for (const key of ['G', 'Space', 'F', 'Q', 'V', 'Shift', 'X']) assert.match(allText, new RegExp(key));
  assert.equal(new Set(def.notes.map((n) => n.text)).size, 6, 'every tutorial note should have its own text');

  await t.test('bot reaches the page-corner exit', () => {
    const world = new World(def, { abilities: def.abilities, settings: { invincible: true } });
    const input = new ScriptedInput();
    const bot = new Bot(world, { jumpHold: 0.22, jumpCd: 0.34 });
    let tSec = 0;
    while (!world.completed && tSec < 120) {
      input.feed(bot.step(STEP));
      world.update(STEP, input);
      tSec += STEP;
      if (world.player.state === 'dead' || world.player.y > world.pxH + 200) {
        world.respawn();
        bot.bestX = world.player.x; bot.stuckT = 0;
      }
    }
    assert.equal(world.completed, true, `tutorial not completed (player ${world.player.x.toFixed(0)},${world.player.y.toFixed(0)}, deaths ${world.deaths})`);
  });
});
