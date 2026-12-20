// Chapter 3 — The Herbal of Stained Glass
// Introduces horizontal creases, Wax Pins and Bounce Blossoms; ends with the Spilled Pigment surge.
import { Spread } from './build.js';

const M = (id, title, subtitle, extra = {}) => ({
  id, chapter: 3, title, subtitle, crease: { axis: 'h', y: 9 },
  abilities: { fold: true, blot: true, pins: 1 },
  ...extra,
});

function conservatory() {
  const s = new Spread();
  s.floor(16);
  s.plat(6, 11, 4); s.plat(11, 7, 4); s.vine(16, 3, 4);
  s.vine(4, 13, 2); s.vine(9, 10, 2); s.vine(13, 7, 2); s.vine(16, 4, 2);
  s.start(2, 15); s.exit(18, 2); s.note(3, 15); s.check(12, 6);
  s.enemy('b', 24, 15); s.enemy('b', 14, 6);
  s.seal(7, 9); s.vial(17, 2);
  s.addDeco({ type: 'dropcap', x: 2, y: 10, char: 'H' });
  s.addDeco({ type: 'vine', x: 24, y: 2, w: 6 });
  return s.def(M('3-1', 'The Conservatory', 'Roots remember the ceiling.',
    { note: { text: 'Dew-lens blossoms launch you high. And the top half of this page is a whole garden — FOLD it down when you need its roots as roads.', who: 'Sir Cochlea' } }));
}

function hangingRoots() {
  const s = new Spread();
  s.floor(16); s.pit(8, 12); s.acid(8, 17, 12, 1); s.pit(22, 6); s.acid(22, 17, 6, 1);
  s.plat(8, 3, 12); s.plat(22, 3, 6);
  s.start(2, 15); s.exit(29, 15); s.note(3, 15); s.check(20, 15);
  s.seal(10, 10); s.vial(25, 13);
  s.enemy('S', 28, 15);
  s.addDeco({ type: 'vine', x: 8, y: 4, w: 12 });
  s.addDeco({ type: 'vine', x: 22, y: 5, w: 6 });
  return s.def(M('3-2', 'Hanging Roots', 'The ceiling is a bridge if you turn it.',
    { note: { text: 'Those roots hang far above. FOLD top onto bottom and they become walkways across the soaking pit. Mind the acid!', who: 'Sir Cochlea' } }));
}

function dewLens() {
  const s = new Spread();
  s.floor(16); s.pit(12, 10); s.acid(12, 17, 10, 1);
  s.plat(12, 3, 10);
  s.start(2, 15); s.exit(29, 15); s.note(3, 15); s.check(24, 15);
  s.seal(10, 10); s.vial(25, 14);
  s.enemy('b', 5, 15); s.enemy('T', 26, 14);
  s.addDeco({ type: 'vine', x: 12, y: 4, w: 10 });
  s.addDeco({ type: 'creaseGlow', x: 0, y: 9, w: 32 });
  return s.def(M('3-3', 'Dew-Lens', 'Pin the light where you need it.',
    { note: { text: 'Fold the sun-lens down, then press PIN while standing on it. A wax seal keeps it glued to your side when the page unfolds!', who: 'Sir Cochlea' } }));
}

function sunLens() {
  const s = new Spread();
  s.floor(16); s.pit(8, 8); s.acid(8, 17, 8, 1);
  s.plat(9, 15, 7);
  s.plat(20, 12, 4); s.plat(24, 9, 4); s.plat(28, 6, 4);
  s.start(2, 15); s.exit(29, 5); s.note(3, 15); s.check(21, 11);
  s.enemy('S', 21, 11);
  s.seal(26, 8); s.vial(22, 10);
  s.entities.push({ type: 'plat', x: 12, y: 3, w: 4, h: 1, kind: 'plank', move: { axis: 'x', range: 1.1, period: 5 } });
  s.addDeco({ type: 'vine', x: 2, y: 5, w: 6 });
  s.addDeco({ type: 'vine', x: 26, y: 3, w: 5 });
  return s.def(M('3-4', 'The Sun-Lens', 'A wandering plank, a steady pin.',
    { note: { text: 'That plank drifts on the upper page. Fold it down, pin it in place, and walk your own bridge across.', who: 'Sir Cochlea' } }));
}

function spilledPigment() {
  const s = new Spread();
  s.plat(1, 15, 4); s.plat(6, 13, 4); s.plat(11, 11, 4); s.plat(16, 9, 4); s.plat(21, 7, 4); s.plat(26, 5, 4);
  s.plat(0, 17, 32); s.vine(28, 15, 1); s.vine(28, 12, 1); s.vine(28, 9, 1); s.vine(28, 6, 1);
  s.start(2, 14); s.exit(28, 4); s.note(2, 13); s.check(17, 8);
  s.enemy('b', 9, 12); s.enemy('b', 24, 6);
  s.seal(12, 9); s.vial(27, 3);
  s.region({ type: 'surge', speed: 22, delay: 3 });
  s.addDeco({ type: 'vine', x: 0, y: 2, w: 8 });
  return s.def(M('3-5', 'The Spilled Pigment', 'The emerald tide climbs. So must you.',
    { note: { text: 'The watercolor jar has tipped! Climb the conservatory — blossoms and folds will keep you ahead of the tide.', who: 'Sir Cochlea' } }));
}

export const CHAPTER3 = {
  number: 3,
  name: 'The Herbal of Stained Glass',
  blurb: 'Lush botanical greens and morning dew. Fold top onto bottom, pin drifting planks, and outrun the pigment flood.',
  spreads: [conservatory(), hangingRoots(), dewLens(), sunLens(), spilledPigment()],
};
