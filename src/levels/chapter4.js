// Chapter 4 — The Atlas of Folded Seas
// Introduces 45-degree diagonal creases, wind-rose currents, Compass Spiders and the Leviathan.
import { Spread } from './build.js';

const M = (id, title, subtitle, extra = {}) => ({
  id, chapter: 4, title, subtitle, crease: { axis: 'd1', x: 16, y: 9 },
  abilities: { fold: true, blot: true, pins: 1 },
  ...extra,
});

function chartingTheDeep() {
  const s = new Spread();
  s.floor(16); s.pit(9, 3); s.pit(20, 3);
  s.vine(5, 12, 4); s.vine(12, 10, 4); s.vine(17, 8, 4); s.vine(23, 11, 4); s.vine(27, 13, 3);
  s.start(2, 15); s.exit(29, 15); s.note(3, 15); s.check(24, 15);
  s.enemy('D', 14, 9); s.enemy('D', 25, 10);
  s.seal(13, 8); s.vial(28, 12);
  s.region({ type: 'wind', x: 16, y: 2, w: 8, h: 12, ax: 240 });
  s.addDeco({ type: 'compass', x: 25, y: 5 });
  s.addDeco({ type: 'wave', x: 0, y: 14, w: 32 });
  return s.def(M('4-1', 'Charting the Deep', 'Rhumb lines and a wind that remembers.',
    { note: { text: 'A diagonal crease can turn a wall into a road. Watch the wind-rose — it will shove you sideways if you drift into it.', who: 'Sir Cochlea' } }));
}

function diagonalWaterfall() {
  const s = new Spread();
  s.floor(16); s.pit(10, 10); s.acid(10, 17, 10, 1); s.vine(10, 16, 10);
  s.callig(21, 4, 2, 8);                  // vertical ink fall; folds into a horizontal bridge
  s.start(2, 15); s.exit(29, 15); s.note(3, 15); s.check(22, 15);
  s.seal(14, 12); s.vial(26, 14);
  s.addDeco({ type: 'waterfall', x: 21, y: 4, h: 8 });
  s.addDeco({ type: 'compass', x: 8, y: 4 });
  s.addDeco({ type: 'creaseGlowDiag', x: 16, y: 9 });
  return s.def(M('4-2', 'The Diagonal Waterfall', 'The fall turns sideways.',
    { note: { text: 'That ink cascade is a wall. Fold along the diagonal crease and it lies down into a bridge beneath your feet!', who: 'Sir Cochlea' } }));
}

function windRose() {
  const s = new Spread();
  s.floor(16); s.pit(7, 4); s.pit(18, 5);
  s.vine(4, 12, 4); s.vine(11, 10, 4); s.vine(16, 8, 4); s.vine(22, 11, 4); s.vine(26, 13, 3);
  s.start(2, 15); s.exit(29, 15); s.note(3, 15); s.check(24, 15);
  s.enemy('Q', 13, 9); s.enemy('Q', 24, 10); s.enemy('D', 20, 7);
  s.seal(17, 6); s.seal(27, 12);
  s.region({ type: 'wind', x: 0, y: 0, w: 32, h: 5, ax: 220 });
  s.addDeco({ type: 'compass', x: 6, y: 6 });
  s.addDeco({ type: 'wave', x: 0, y: 15, w: 32 });
  return s.def(M('4-3', 'Wind-Rose', 'Cherubs with bellows for cheeks.',
    { note: { text: 'Astrolabe cherubs puff wind along the channels. Ride the gust — or pogo their crowns to quiet them.', who: 'Sir Cochlea' } }));
}

function compassNeedle() {
  const s = new Spread();
  s.floor(16); s.pit(12, 8); s.acid(12, 17, 8, 1);
  s.plat(8, 14, 3); s.plat(20, 14, 3);
  s.plat(24, 11, 4); s.plat(27, 8, 3);
  s.start(2, 15); s.exit(29, 7); s.note(3, 15); s.check(21, 13);
  s.seal(16, 7); s.vial(26, 7);
  s.entities.push({ type: 'plat', x: 14, y: 6, w: 3, h: 1, kind: 'plank', orbit: { cx: 16, cy: 9, r: 4, period: 7 } });
  s.enemy('D', 25, 9);
  s.addDeco({ type: 'compass', x: 16, y: 9 });
  s.addDeco({ type: 'wave', x: 0, y: 13, w: 32 });
  return s.def(M('4-4', 'The Compass Needle', 'A brass arc that walks its own circle.',
    { note: { text: 'The compass arm swings on its pin. Time your jump, or fold the sea chart until a stiller road appears.', who: 'Sir Cochlea' } }));
}

function leviathan() {
  const s = new Spread();
  s.floor(16);
  s.plat(3, 12, 5); s.plat(14, 10, 5); s.plat(25, 12, 5); s.plat(12, 5, 8); s.plat(24, 3, 6);
  s.start(15, 15); s.exit(30, 15); s.note(4, 15); s.check(15, 9);
  s.seal(5, 10); s.seal(26, 10);
  s.addDeco({ type: 'wave', x: 0, y: 15, w: 32 });
  s.addDeco({ type: 'compass', x: 16, y: 6 });
  return s.def(M('4-5', 'Leviathan of the Uncharted Edge', 'HIC SVNT DRACONES.',
    { note: { text: 'Dive into the serpent’s inked spine and swim to its brass collar rings. Three rings, little blot — break them all!', who: 'Sir Cochlea' }, boss: 'leviathan' }));
}

export const CHAPTER4 = {
  number: 4,
  name: 'The Atlas of Folded Seas',
  blurb: 'Sepia cartography and Prussian-blue waves. Fold the waterfall sideways and ride the engraved Leviathan.',
  spreads: [chartingTheDeep(), diagonalWaterfall(), windRose(), compassNeedle(), leviathan()],
};
