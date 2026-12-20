// Chapter 2 — The Bestiary of Fools
// Introduces Blot-Drop / Wet-Ink Blotting, Trumpet Hares and Halberdier Mice; ends with the Chimera.
import { Spread } from './build.js';

const M = (id, title, subtitle, extra = {}) => ({
  id, chapter: 2, title, subtitle, crease: { axis: 'v', x: 16 },
  abilities: { fold: true, blot: true, pins: 0 },
  ...extra,
});

function bestiaryGate() {
  const s = new Spread();
  s.floor(16); s.pit(16, 3);
  s.plat(6, 13, 4); s.plat(12, 11, 4); s.plat(18, 9, 4); s.plat(24, 7, 4);
  s.start(2, 15); s.exit(28, 6); s.note(3, 15); s.check(19, 8);
  s.enemy('T', 7, 12); s.enemy('T', 13, 10); s.enemy('H', 22, 15);
  s.seal(13, 9); s.vial(25, 6);
  s.addDeco({ type: 'dropcap', x: 9, y: 5, char: 'B' });
  s.addDeco({ type: 'doodle', x: 20, y: 14, kind: 'cat' });
  return s.def(M('2-1', 'The Bestiary Gate', 'A menagerie of marginalia.',
    { note: { text: 'Mind the Trumpet Hares — their notes sting, but a forward NIB flick snips them clean out of the air. Chargers spill ink you can swim in!', who: 'Sir Cochlea' } }));
}

function unfinishedWings() {
  const s = new Spread();
  s.floor(16); s.pit(7, 8); s.acid(7, 17, 8, 1);
  s.wet(16, 13, 10, 1);                  // inked half-wing; folds across the chasm as a dive lane
  s.plat(24, 11, 4); s.plat(28, 8, 3);
  s.start(2, 15); s.exit(29, 15); s.note(3, 15); s.check(17, 15);
  s.seal(10, 10); s.enemy('T', 25, 10);
  s.addDeco({ type: 'doodle', x: 12, y: 6, kind: 'dragon' });
  s.addDeco({ type: 'creaseGlow', x: 16, y: 0, h: 18 });
  return s.def(M('2-2', 'Unfinished Wings', 'Aldous only inked half the dragon.',
    { note: { text: 'The far page holds a wet wing. FOLD it over, then DIVE along the mirrored ink to cross the blank. Blot-Drops can paint new wings of your own!', who: 'Sir Cochlea' } }));
}

function lionsShare() {
  const s = new Spread();
  s.floor(16); s.pit(9, 4); s.acid(9, 17, 4, 1);
  s.plat(4, 13, 4); s.plat(10, 11, 4); s.plat(16, 9, 4); s.plat(22, 11, 4);
  s.start(2, 15); s.exit(30, 15); s.note(3, 15); s.check(17, 10);
  s.enemy('H', 14, 15); s.enemy('T', 17, 8); s.enemy('H', 20, 15);
  s.seal(17, 8);
  s.entities.push({ type: 'gate', id: 'g1', x: 28, y: 12, w: 1, h: 4 });
  s.entities.push({ type: 'bell', x: 27, y: 14, target: 'g1' });
  s.entities.push({ type: 'thread', x: 24, y: 8, len: 3, target: 'g1' });
  s.addDeco({ type: 'doodle', x: 6, y: 8, kind: 'lion' });
  return s.def(M('2-3', "The Lion's Share", 'A wax gate, a brass bell, a stitched thread.',
    { note: { text: 'That gate is wax-sealed. Ring the brass bell with a NIB flick — or snip the binding thread above and let the door drop!', who: 'Sir Cochlea' } }));
}

function misprintMenagerie() {
  const s = new Spread();
  s.floor(16); s.pit(6, 3); s.pit(18, 4); s.acid(18, 17, 4, 1);
  s.plat(10, 12, 4); s.plat(16, 9, 4); s.plat(22, 6, 4); s.plat(26, 11, 4);
  s.start(2, 15); s.exit(29, 15); s.note(3, 15); s.check(24, 15);
  s.enemy('T', 11, 11); s.enemy('H', 12, 15); s.enemy('T', 23, 5);
  s.seal(17, 8); s.seal(23, 5);
  s.entities.push({ type: 'plat', x: 5, y: 13, w: 3, h: 1, kind: 'plank', move: { axis: 'x', range: 2.4, period: 4.5 } });
  s.entities.push({ type: 'plat', x: 19, y: 9, w: 3, h: 1, kind: 'plank', move: { axis: 'y', range: 1.8, period: 5.5, phase: 1 } });
  s.addDeco({ type: 'doodle', x: 14, y: 13, kind: 'snail' });
  return s.def(M('2-4', 'The Misprint Menagerie', 'Half-drawn beasts, moving planks.',
    { note: { text: 'The planks were drawn by a shaky hand — they wander. Ride them, or fold the page and borrow a stiller one.', who: 'Sir Cochlea' } }));
}

function chimera() {
  const s = new Spread();
  s.floor(16);
  s.vine(1, 5, 5); s.vine(26, 5, 5);
  s.vine(2, 8, 4); s.vine(26, 8, 4);
  s.vine(2, 11, 4); s.vine(26, 11, 4);
  s.vine(2, 14, 4); s.vine(26, 14, 4);
  s.plat(12, 12, 8); s.vine(14, 9, 4); s.vine(13, 7, 6); s.vine(14, 3, 5);
  s.start(15, 15); s.exit(16, 2); s.note(4, 15); s.check(16, 11);
  s.seal(15, 6); s.seal(3, 4);
  s.addDeco({ type: 'doodle', x: 8, y: 13, kind: 'lion' });
  s.addDeco({ type: 'doodle', x: 23, y: 13, kind: 'serpent' });
  return s.def(M('2-5', 'The Chimera of Misprints', 'Lion left. Serpent right. One bad drawing.',
    { note: { text: 'Two heads, two crimson seals. Pogo their crowns or burst into the seals — and mind the music they spit!', who: 'Sir Cochlea' }, boss: 'chimera' }));
}

export const CHAPTER2 = {
  number: 2,
  name: 'The Bestiary of Fools',
  blurb: 'Ochre washes and cobalt margins. Blot ink, snip music, and face the Chimera of Misprints.',
  spreads: [bestiaryGate(), unfinishedWings(), lionsShare(), misprintMenagerie(), chimera()],
};
