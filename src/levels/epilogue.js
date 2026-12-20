// Epilogue — The Unbound Folio
// A quiet walk through the repaired manuscript; no hazards, no rush.
import { Spread } from './build.js';

const M = (id, title, subtitle, extra = {}) => ({
  id, chapter: 8, title, subtitle, crease: { axis: 'v', x: 16 },
  abilities: { fold: true, blot: true, pins: 2, unders: true },
  ...extra,
});

function completedMargin() {
  const s = new Spread();
  s.floor(16);
  s.plat(6, 12, 5); s.plat(13, 9, 5); s.plat(20, 6, 5); s.plat(26, 3, 4);
  s.start(2, 15); s.exit(28, 2); s.note(3, 15); s.check(14, 8);
  s.seal(8, 10); s.vial(27, 2);
  s.addDeco({ type: 'star', x: 4, y: 4 });
  s.addDeco({ type: 'compass', x: 24, y: 5 });
  s.addDeco({ type: 'wave', x: 0, y: 14, w: 32 });
  return s.def(M('E-1', 'The Completed Margin', 'Every hand that ever touched the page.',
    { note: { text: 'Look at it, little blot. The margins are full again. Every fold, every blot, every stubborn red line — all of it is the book now. Walk with me.', who: 'Sir Cochlea' } }));
}

function aSignature() {
  const s = new Spread();
  s.floor(16);
  s.plat(4, 12, 6); s.plat(12, 9, 6); s.plat(20, 6, 6); s.vine(27, 13, 3); s.vine(27, 10, 3); s.vine(27, 7, 3); s.vine(27, 4, 3); s.vine(27, 3, 4);
  s.start(2, 15); s.exit(29, 2); s.note(3, 15); s.check(13, 8);
  s.seal(6, 10); s.seal(22, 4);
  s.addDeco({ type: 'heart', x: 28, y: 2 });
  s.addDeco({ type: 'star', x: 8, y: 4 });
  s.addDeco({ type: 'clock', x: 18, y: 7 });
  return s.def(M('E-2', 'A Signature', 'RUBRIC, in vermilion.',
    { note: { text: 'One last mark, then. Sign your name, Rubric. The folio is unbound — and it is yours.', who: 'Sir Cochlea' }, final: true }));
}

export const EPILOGUE = {
  number: 8,
  name: 'The Unbound Folio',
  blurb: 'The book is repaired. Sign it in vermilion.',
  spreads: [completedMargin(), aSignature()],
};
