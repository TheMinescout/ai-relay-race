// Every spread must be physically completable by the deterministic runner (invincible geometry check).
import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS } from '../src/game/chapters.js';
import { World } from '../src/world/world.js';
import { ScriptedInput } from '../src/core/input.js';
import { Bot } from './bot.js';
import { STEP } from '../src/core/config.js';

test('every spread is bot-completable', async (t) => {
  for (const ch of CHAPTERS) {
    for (const def of ch.spreads) {
      await t.test(`${def.id} ${def.title}`, () => {
        const world = new World(def, { abilities: def.abilities, settings: { invincible: true }, seed: 20241225 });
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
        assert.equal(world.completed, true, `${def.id} not completed in 120s (player ${world.player.x.toFixed(0)},${world.player.y.toFixed(0)}, deaths ${world.deaths})`);
      });
    }
  }
});
