// Headless simulation helpers shared by all tests and bots.
import { World } from '../src/world/world.js';
import { ScriptedInput } from '../src/core/input.js';
import { STEP } from '../src/core/config.js';

export const emptyRows = (w = 64, h = 18) => Array.from({ length: h }, () => '.'.repeat(w));
export function paint(rows, x, y, w, h, ch) {
  rows = rows.map((r) => r.split(''));
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) rows[j][i] = ch;
  return rows.map((r) => r.join(''));
}
export function put(rows, x, y, ch) { return paint(rows, x, y, 1, 1, ch); }

/** Flat test level: floor rows 16-17, P at (3,15), exit far right. */
export function testDef(mut) {
  let rows = emptyRows();
  rows = paint(rows, 0, 16, 64, 2, '#');
  rows = put(rows, 3, 15, 'P'); rows = put(rows, 62, 15, 'E');
  const def = { id: 'test', rows, crease: { axis: 'v', x: 32 }, entities: [], shapes: [] };
  return mut ? mut(def) || def : def;
}

export class Sim {
  constructor(def, ctx = {}) {
    this.events = [];
    this.world = new World(def, { ...ctx, listener: (n, d) => this.events.push(n) });
    this.input = new ScriptedInput();
    this.t = 0;
  }
  get p() { return this.world.player; }
  /** run `seconds` with the given held actions (array, or function(t) -> array) */
  run(seconds, held = []) {
    const n = Math.round(seconds / STEP);
    for (let i = 0; i < n; i++) {
      this.input.feed(typeof held === 'function' ? held(i * STEP) : held);
      this.world.update(STEP, this.input);
      this.t += STEP;
    }
  }
  /** settle on the ground */
  settle(s = 0.5) { this.run(s, []); }
  has(ev) { return this.events.includes(ev); }
}
/** Run a timeline: [[seconds, [actions]], ...] */
export function script(sim, steps) { for (const [s, a] of steps) sim.run(s, a); }
