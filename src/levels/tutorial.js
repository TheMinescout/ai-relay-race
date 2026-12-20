// The tutorial page. A safe, linear lesson that demonstrates every verb before the folio begins.
import { Spread } from './build.js';

const NOTES = [
  { who: 'Sir Cochlea', text: 'Tap G to read a note; tap G again to close it. Move with the arrow keys. Jump with Space — hold it for a higher jump. Press F to fold the page, and Q to pin a lifted plank.' },
  { who: 'Sir Cochlea', text: 'Press V to spend an ink pip and paint a blot. Hold Shift inside wet ink to dive; tap Space to burst out. Try blotting, diving, and bursting up to the high seal.' },
  { who: 'Sir Cochlea', text: 'Press X to flick your nib. A forward flick rings bells and cuts threads. In the air, hold Down and press X to pogo off a glossy shell.' },
  { who: 'Sir Cochlea', text: 'This wall is too tall for a plain jump. Pogo off the snail: jump, then hold Down and press X as you come down.' },
  { who: 'Sir Cochlea', text: 'The black letter is wet inside. Hold Shift to melt in, steer through it, and tap Space to burst out the far side.' },
  { who: 'Sir Cochlea', text: 'Ribbons are checkpoints. Step into the page-corner folio to finish the lesson. Every mark has a meaning — even the ones that bite.' },
];

export function tutorialSpread() {
  const s = new Spread();
  s.floor(16);

  // Fold lesson: a seven-tile chasm, bridged by a plank on the far page.
  s.pit(2, 7);
  s.entities.push({ type: 'plat', x: 24, y: 15, w: 6, h: 1 });

  // Start and the first note.
  s.start(1, 15);
  s.note(1, 14);

  // Blot practice: a high shelf and a seal above the chasm.
  s.plat(6, 12, 3); s.seal(7, 10);
  s.note(9, 14);

  // Jump step and the bell/gate lesson.
  s.plat(11, 13, 3); s.seal(12, 11);
  s.entities.push({ type: 'gate', id: 'tut-gate', x: 15, y: 13, w: 1, h: 3, open: 3 });
  s.entities.push({ type: 'bell', x: 13, y: 12, target: 'tut-gate' });
  s.note(13, 14);

  // Pogo lesson: a shell below a tall wall.
  s.enemy('S', 18, 15);
  s.fill(19, 12, 1, 5, '#');
  s.note(18, 14);

  // Ink-Dive lesson: a wet blackletter block.
  s.callig(21, 12, 3, 4);
  s.note(20, 14);

  // Finish.
  s.check(27, 14); s.vial(26, 12);
  s.note(28, 14);
  s.exit(30, 15);

  s.addDeco({ type: 'dropcap', x: 4, y: 8, char: 'L' });
  s.addDeco({ type: 'creaseGlow', x: 16, y: 0, h: 18 });
  s.addDeco({ type: 'flourish', x: 28, y: 12, w: 4 });

  return s.def({
    id: '1-0', chapter: 1, title: 'The First Lesson', subtitle: 'Every mark has a meaning.',
    crease: { axis: 'v', x: 16 },
    abilities: { fold: true, blot: true, pins: 1, unders: false },
    note: NOTES[0],
    notes: NOTES,
    deco: [{ type: 'dropcap', x: 4, y: 8, char: 'L' }],
  });
}

export const TUTORIAL_CHAPTER = {
  number: 1,
  name: 'The First Lesson',
  blurb: 'A practice page: fold, dive, pogo, blot, pin, read, and finish.',
  tutorial: true,
  spreads: [tutorialSpread()],
};
