// Difficulty report: runs the greedy bot WITHOUT invincibility (pit death
// still unconditional) and reports deaths / time per spread, worst first.
// This is a tuning aid, not a gate: `npm run difficulty`.
import { CHAPTERS } from '../src/game/chapters.js';
import { World } from '../src/world/world.js';
import { ScriptedInput } from '../src/core/input.js';
import { Bot } from '../tests/bot.js';
import { STEP } from '../src/core/config.js';

const cap = Number(process.argv[2] || 90);
const rows = [];
for (const ch of CHAPTERS) {
  for (const def of ch.spreads) {
    const world = new World(def, { abilities: def.abilities, settings: { invincible: false }, seed: 20241225 });
    const input = new ScriptedInput();
    const bot = new Bot(world, { jumpHold: 0.22, jumpCd: 0.34 });
    let t = 0;
    while (!world.completed && t < cap) {
      input.feed(bot.step(STEP));
      world.update(STEP, input);
      t += STEP;
      if (world.player.state === 'dead' || world.player.y > world.pxH + 200) {
        world.respawn();
        bot.bestX = world.player.x; bot.stuckT = 0;
      }
    }
    rows.push({ id: def.id, title: def.title, done: world.completed, deaths: world.deaths, time: Math.round(t) });
  }
}
rows.sort((a, b) => (b.done - a.done) || (b.deaths - a.deaths) || (b.time - a.time));
console.log('spread  done  deaths  time   title');
for (const r of rows) console.log(`${r.id.padEnd(7)} ${r.done ? 'yes' : 'NO '}   ${String(r.deaths).padStart(4)}   ${String(r.time).padStart(4)}s  ${r.title}`);
const failed = rows.filter((r) => !r.done);
console.log(`\n${rows.length - failed.length}/${rows.length} completed vulnerable; worst deaths: ${rows[0]?.deaths ?? 0}`);
