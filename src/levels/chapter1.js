// Chapter 1 — The Preface of Margins
// Introduces run/jump/wall-kick, Ink-Dive & Ink-Burst, Nib-Bounce and the Vertical Spine Fold.
import { Spread } from './build.js';

const M = (id, title, subtitle, extra = {}) => ({
  id, chapter: 1, title, subtitle, crease: { axis: 'v', x: 16 },
  abilities: { fold: true, blot: false, pins: 0 },
  ...extra,
});

function firstWord() {
  const s = new Spread();
  s.floor(16); s.pit(14, 4);
  s.plat(10, 13, 3); s.plat(18, 13, 3); s.plat(14, 11, 4);
  s.start(2, 15); s.exit(29, 15); s.note(4, 15);
  s.seal(11, 11); s.check(22, 15);
  s.enemy('S', 25, 15);
  s.addDeco({ type: 'dropcap', x: 6, y: 9, char: 'I' });
  s.addDeco({ type: 'vine', x: 0, y: 15, w: 3 });
  return s.def(M('1-1', 'The First Word', 'A tear falls. A margin stirs.',
    { note: { text: 'Ho there, little blot! I am Sir Cochlea, knight of the margin. The Codex is coming apart — run right, and mind the gutter!', who: 'Sir Cochlea' } }));
}

function throughTheLetter() {
  const s = new Spread();
  s.floor(16); s.pit(5, 2);
  s.callig(13, 8, 3, 9);                 // a giant blackletter "I" you can swim through
  s.plat(18, 12, 4); s.plat(24, 9, 3);
  s.start(2, 15); s.exit(29, 15); s.note(3, 15);
  s.seal(19, 10); s.check(23, 15);
  s.enemy('S', 27, 15);
  s.entities.push({ type: 'bell', x: 24, y: 13, target: 'letter-gate' });
  s.entities.push({ type: 'gate', id: 'letter-gate', x: 28, y: 13, w: 1, h: 3 });
  s.addDeco({ type: 'dropcap', x: 13, y: 8, char: 'I' });
  s.addDeco({ type: 'flourish', x: 20, y: 14, w: 5 });
  return s.def(M('1-2', 'Through the Letter', 'The story is terrain.',
    { note: { text: 'Hold DIVE against the wet black ink to melt inside. Swim through the letter, then tap JUMP at its edge to BURST out!', who: 'Sir Cochlea' } }));
}

function gutterFold() {
  const s = new Spread();
  s.floor(16);
  s.pit(6, 8); s.acid(6, 17, 8, 1);
  s.plat(18, 14, 8);                     // right-page bridge; mirrors onto the left chasm when folded
  s.plat(24, 10, 4); s.plat(2, 12, 3);
  s.start(2, 15); s.exit(29, 15); s.note(2, 14);
  s.seal(10, 11); s.check(20, 15);
  s.enemy('S', 28, 15);
  s.addDeco({ type: 'creaseGlow', x: 16, y: 0, h: 18 });
  s.addDeco({ type: 'flourish', x: 26, y: 13, w: 4 });
  return s.def(M('1-3', 'The Gutter Fold', 'Fold the far page onto your own.',
    { note: { text: 'That chasm is too wide to leap. Press FOLD: the opposite page turns onto yours. What lives there becomes a bridge here!', who: 'Sir Cochlea' } }));
}

function nibAndShell() {
  const s = new Spread();
  s.floor(16); s.pit(8, 6); s.acid(8, 17, 6, 1);
  s.plat(5, 13, 3); s.plat(9, 11, 3); s.plat(13, 9, 3);
  s.plat(17, 7, 3); s.plat(21, 5, 3); s.plat(25, 3, 4);
  s.start(2, 15); s.exit(27, 2); s.note(3, 15);
  s.enemy('S', 6, 12); s.enemy('S', 10, 10); s.enemy('S', 14, 8);
  s.seal(18, 4); s.check(14, 8);
  s.addDeco({ type: 'flourish', x: 2, y: 14, w: 5 });
  return s.def(M('1-4', 'Nib and Shell', 'A knightly snail makes a fine stepping stone.',
    { note: { text: 'Their lances sting, but a downward NIB strike on a glossy shell bounces you skyward. Use them!', who: 'Sir Cochlea' } }));
}

function firstCut() {
  const s = new Spread();
  s.plat(1, 15, 4); s.plat(6, 13, 4); s.plat(11, 11, 4); s.plat(16, 9, 4);
  s.plat(21, 7, 4); s.plat(26, 5, 4);
  s.thorn(9, 12, 1); s.thorn(24, 6, 1);
  s.start(2, 14); s.exit(28, 4); s.note(2, 13); s.check(17, 8);
  s.seal(12, 9); s.seal(27, 3);
  s.region({ type: 'surge', speed: 19, delay: 2.5 });
  s.entities.push({ type: 'blade', x: 5, y: 11, w: 2, h: 1, axis: 'x', range: 3, period: 3.2 });
  s.entities.push({ type: 'blade', x: 19, y: 6, w: 1, h: 2, axis: 'y', range: 2.4, period: 2.6, phase: 1 });
  s.addDeco({ type: 'bladeSparks', x: 6, y: 12 });
  return s.def(M('1-5', 'The First Cut', 'The binding cord parts. Climb!',
    { note: { text: 'The Wraith has cut the spine! The ink tide is rising — keep climbing, little blot, and do not look down!', who: 'Sir Cochlea' } }));
}

export const CHAPTER1 = {
  number: 1,
  name: 'The Preface of Margins',
  blurb: 'Warm ivory vellum, ebony calligraphy, vermilion drop-caps. Learn to run, dive, burst, bounce and fold.',
  spreads: [firstWord(), throughTheLetter(), gutterFold(), nibAndShell(), firstCut()],
};
