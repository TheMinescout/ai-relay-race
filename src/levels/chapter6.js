// Chapter 6 — The Palimpsest
// Introduces Under-Script folding and Dual-Crease spreads; ends with the Pumice Wraith duel.
import { Spread } from './build.js';

const DUAL = { creases: [{ axis: 'h', y: 9 }, { axis: 'v', x: 16 }] };
const M = (id, title, subtitle, extra = {}) => ({
  id, chapter: 6, title, subtitle, ...DUAL,
  abilities: { fold: true, blot: true, pins: 1, unders: true },
  ...extra,
});

function blankPage() {
  const s = new Spread();
  s.floor(16);
  s.fill(12, 10, 2, 7, '#');                 // a scraped-over wall; only under-script gets you over
  s.under(4, 14, 3); s.under(7, 12, 3); s.under(10, 10, 3);
  s.start(2, 15); s.exit(29, 15); s.note(3, 15); s.check(22, 15);
  s.seal(8, 10); s.vial(27, 14);
  s.enemy('M', 20, 15);
  s.addDeco({ type: 'ghostScript', x: 3, y: 6, w: 8 });
  return s.def(M('6-1', 'The Blank Page', 'Aldous scraped this page clean.',
    { note: { text: 'That wall is blank because he erased it. FOLD the page and the Under-Script beneath the erasure becomes solid ground. Climb what he tried to forget.', who: 'Sir Cochlea' } }));
}

function underScript() {
  const s = new Spread();
  s.floor(16); s.pit(18, 3); s.acid(18, 17, 3, 1);
  s.fill(10, 14, 2, 3, '#'); s.plat(18, 16, 3);
  s.under(3, 14, 3); s.under(6, 12, 3); s.under(9, 10, 3);
  s.under(14, 14, 3); s.under(17, 12, 3);
  s.vine(23, 9, 3); s.vine(26, 13, 3); s.vine(26, 10, 3); s.vine(26, 7, 3); s.vine(26, 6, 3);
  s.crumble(20, 9, 3); // strikethrough shortcut over the seal pocket — mind the 0.6s shake
  s.start(2, 15); s.exit(27, 5); s.note(3, 15); s.check(15, 13);
  s.seal(7, 10); s.seal(18, 10); s.vial(26, 5);
  s.enemy('M', 13, 15); s.enemy('M', 24, 15);
  s.addDeco({ type: 'ghostScript', x: 5, y: 4, w: 10 });
  s.addDeco({ type: 'scratch', x: 19, y: 6, w: 6 });
  return s.def(M('6-2', 'Under-Script', 'The eraser left a shadow.',
    { note: { text: 'Crossed-out lines are still lines. Fold, climb the ghosts, and unfold before the crease fades.', who: 'Sir Cochlea' } }));
}

function scrapedMargin() {
  const s = new Spread();
  s.floor(16); s.pit(15, 3); s.acid(15, 17, 3, 1);
  s.fill(8, 14, 2, 3, '#'); s.fill(19, 14, 2, 3, '#'); s.plat(15, 16, 3);
  s.plat(26, 14, 3); s.plat(26, 12, 3); s.plat(26, 10, 3); s.plat(26, 8, 3); s.plat(26, 6, 3);
  s.under(2, 14, 3); s.under(5, 12, 3); s.under(8, 11, 3);
  s.under(14, 14, 3); s.under(17, 12, 3); s.under(19, 10, 3);
  s.vine(24, 9, 3); s.vine(27, 6, 3);
  s.start(2, 15); s.exit(28, 5); s.note(3, 15); s.check(12, 8);
  s.seal(6, 10); s.seal(21, 8); s.vial(27, 5);
  s.blight(22, 2, 9, 5); // Eraser Blight creeps here: eats ink, solidifies under-script
  s.enemy('M', 12, 15); s.enemy('M', 25, 15); s.enemy('S', 13, 8);
  s.entities.push({ type: 'blade', x: 12, y: 7, w: 2, h: 1, axis: 'x', range: 4, period: 4 });
  s.addDeco({ type: 'scratch', x: 3, y: 5, w: 8 });
  s.addDeco({ type: 'ghostScript', x: 20, y: 4, w: 8 });
  return s.def(M('6-3', 'The Scraped Margin', 'A knife walks the white.',
    { note: { text: 'The Wraith’s scraping blade sweeps the margin. Time your jumps between its passes — the under-script will hold you.', who: 'Sir Cochlea' } }));
}

function erasedChoir() {
  const s = new Spread();
  s.floor(16);
  s.fill(13, 10, 2, 7, '#');
  s.under(4, 14, 3); s.under(7, 12, 3); s.under(10, 10, 3);
  s.under(16, 14, 3); s.under(19, 12, 3);
  s.vine(23, 9, 3); s.vine(26, 13, 3); s.vine(26, 10, 3); s.vine(26, 7, 3); s.vine(26, 6, 3);
  s.start(2, 15); s.exit(27, 5); s.note(3, 15); s.check(14, 9); s.check(24, 8);
  s.seal(8, 10); s.seal(20, 10); s.vial(26, 5);
  s.enemy('M', 12, 15); s.enemy('M', 22, 15);
  s.entities.push({ type: 'plat', x: 16, y: 8, w: 3, h: 1, kind: 'plank', move: { axis: 'x', range: 2, period: 5 } });
  s.addDeco({ type: 'ghostScript', x: 4, y: 3, w: 12 });
  s.addDeco({ type: 'scratch', x: 15, y: 5, w: 6 });
  return s.def(M('6-4', 'The Erased Choir', 'Ghosts sing in the gutter.',
    { note: { text: 'The erased choir still holds its notes. Fold, climb, and do not let the mites eat your bridges.', who: 'Sir Cochlea' } }));
}

function wraith() {
  const s = new Spread();
  s.floor(16);
  s.vine(2, 13, 2); s.vine(2, 10, 2); s.vine(2, 7, 2); s.vine(2, 4, 2); s.vine(1, 3, 4);
  s.vine(28, 13, 2); s.vine(28, 10, 2); s.vine(28, 7, 2); s.vine(28, 4, 2); s.vine(27, 3, 4);
  s.vine(13, 12, 6); s.vine(14, 8, 4);
  s.start(6, 15); s.exit(15, 2); s.note(5, 15); s.check(15, 11);
  s.seal(15, 7); s.seal(3, 3);
  s.addDeco({ type: 'scratch', x: 6, y: 5, w: 10 });
  s.addDeco({ type: 'ghostScript', x: 10, y: 3, w: 12 });
  return s.def(M('6-5', 'The Pumice Wraith', 'Only the spotless endures.',
    { note: { text: 'It believes a smudge is a sin. Flood its white shroud with red! Strike the shroud, then strike it again.', who: 'Sir Cochlea' }, boss: 'wraith' }));
}

export const CHAPTER6 = {
  number: 6,
  name: 'The Palimpsest',
  blurb: 'Bone-white vellum and ghost-gray erasures. Fold the under-script into being and face the Pumice Wraith.',
  spreads: [blankPage(), underScript(), scrapedMargin(), erasedChoir(), wraith()],
};
