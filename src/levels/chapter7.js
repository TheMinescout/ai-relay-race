// Chapter 7 — The Cinder Margin
// Fire-scarred vellum, ashfall, a rising surge and the Binding of the Codex.
import { Spread } from './build.js';

const M = (id, title, subtitle, extra = {}) => ({
  id, chapter: 7, title, subtitle, crease: { axis: 'd2', x: 16, y: 9 },
  abilities: { fold: true, blot: true, pins: 2, unders: true },
  ...extra,
});

function charredEdge() {
  const s = new Spread();
  s.floor(16); s.pit(7, 3); s.pit(18, 3); s.plat(7, 15, 3); s.plat(18, 15, 3);
  s.char(10, 15, 2); s.char(21, 15, 2);
  s.vine(4, 13, 2); s.vine(8, 11, 2); s.gold(12, 10, 4); s.vine(16, 8, 2); s.gold(20, 6, 4); s.vine(24, 13, 2); s.vine(24, 10, 2); s.vine(24, 7, 2); s.vine(24, 4, 3);
  s.start(2, 15); s.exit(25, 3); s.note(3, 15); s.check(13, 9);
  s.seal(9, 9); s.seal(21, 4); s.vial(26, 2);
  s.enemy('H', 13, 9); s.enemy('H', 21, 5); s.enemy('D', 17, 12);
  s.addDeco({ type: 'ember', x: 0, y: 0, w: 32 });
  s.addDeco({ type: 'charEdge', x: 8, y: 14, w: 4 });
  return s.def(M('7-1', 'The Charred Edge', 'The fire read it first.',
    { note: { text: 'Mind the char — it bites like a hot nib. Moths ride the updrafts; pogo them and keep climbing. The Codex is close now.', who: 'Sir Cochlea' } }));
}

function ashfall() {
  const s = new Spread();
  s.floor(16); s.pit(10, 4);
  s.vine(5, 13, 2); s.vine(5, 10, 2); s.vine(9, 8, 2); s.gold(13, 6, 4); s.vine(18, 4, 3); s.vine(22, 13, 2); s.vine(22, 10, 2); s.vine(22, 7, 2); s.vine(22, 4, 2); s.vine(22, 2, 3);
  s.start(2, 15); s.exit(23, 1); s.note(3, 15); s.check(10, 7);
  s.seal(14, 4); s.vial(22, 1);
  s.enemy('H', 14, 5); s.enemy('H', 20, 3); s.enemy('D', 11, 12);
  s.region({ type: 'updraft', x: 16, y: 0, w: 4, h: 12, force: 1000 });
  s.addDeco({ type: 'ember', x: 0, y: 0, w: 32 });
  return s.def(M('7-2', 'Ashfall', 'Snow that burns.',
    { note: { text: 'Ash falls upward here. Burst into the column and let it lift you; the moths cannot follow a good ink-burst.', who: 'Sir Cochlea' } }));
}

function tearingSpine() {
  const s = new Spread();
  s.floor(16);
  s.vine(4, 13, 2); s.vine(4, 10, 2); s.vine(8, 8, 2); s.vine(12, 6, 2); s.vine(16, 4, 2); s.vine(20, 13, 2); s.vine(20, 10, 2); s.vine(20, 7, 2); s.vine(20, 4, 2); s.vine(20, 2, 2);
  s.start(2, 15); s.exit(21, 1); s.note(3, 15); s.check(4, 9); s.check(16, 3);
  s.seal(5, 9); s.seal(17, 3); s.vial(20, 1);
  s.enemy('H', 9, 7); s.enemy('H', 13, 5); s.enemy('H', 17, 3);
  s.addDeco({ type: 'ember', x: 0, y: 0, w: 32 });
  return s.def(M('7-3', 'The Tearing Spine', 'Climb faster than the fire.',
    { note: { text: 'The spine is tearing and the surge is rising. Do not stop to admire the view, little blot — CLIMB.', who: 'Sir Cochlea' }, surge: { speed: 55 } }));
}

function singedMargin() {
  const s = new Spread();
  s.floor(16); s.pit(9, 9); s.acid(9, 17, 9, 1); s.vine(9, 16, 9);
  s.callig(20, 4, 2, 8);
  s.char(3, 15, 2); s.char(25, 15, 2);
  s.plat(4, 12, 4); s.vine(14, 10, 3); s.vine(18, 7, 3); s.gold(22, 4, 4); s.vine(26, 2, 3);
  s.vine(27, 14, 1); s.vine(27, 12, 1); s.vine(27, 10, 1); s.vine(27, 8, 1); s.vine(27, 6, 1); s.vine(27, 4, 1); s.vine(27, 2, 1);
  s.start(2, 15); s.exit(27, 1); s.note(3, 15); s.check(16, 6);
  s.seal(15, 8); s.seal(23, 2); s.vial(26, 1);
  s.enemy('H', 12, 6); s.enemy('M', 24, 15);
  s.addDeco({ type: 'ember', x: 0, y: 0, w: 32 });
  s.addDeco({ type: 'waterfall', x: 20, y: 4, h: 8 });
  return s.def(M('7-4', 'The Singed Margin', 'The last page before the binding.',
    { note: { text: 'One more crease and the fall becomes a bridge. Fold the burnt margin, cross, and climb to the binding table.', who: 'Sir Cochlea' }, singe: true }));
}

function bindingOfTheCodex() {
  const s = new Spread();
  s.floor(16);
  for (const x of [3, 7, 11, 15, 19, 23, 27]) {
    s.vine(x, 13, 2); s.vine(x, 10, 2); s.vine(x, 7, 2); s.vine(x, 4, 2); s.vine(x, 3, 2);
  }
  s.start(2, 15); s.exit(15, 1); s.note(3, 15);
  s.check(3, 9); s.check(11, 9); s.check(19, 9); s.check(27, 9);
  s.seal(11, 2); s.seal(23, 2); s.vial(16, 1);
  s.enemy('H', 9, 12); s.enemy('H', 17, 12); s.enemy('M', 25, 15);
  s.addDeco({ type: 'ember', x: 0, y: 0, w: 32 });
  s.addDeco({ type: 'bindery', x: 14, y: 2, w: 6 });
  return s.def(M('7-5', 'The Binding of the Codex', 'Seven signatures. One cover.',
    { note: { text: 'Light all seven signature anchors before the fire reaches the binding table. Climb! CLIMB!', who: 'Sir Cochlea' }, boss: 'swarm', surge: { speed: 40 } }));
}

export const CHAPTER7 = {
  number: 7,
  name: 'The Cinder Margin',
  blurb: 'Charred vellum, ashfall and a rising fire. Light the seven signature anchors and bind the Codex before the surge arrives.',
  spreads: [charredEdge(), ashfall(), tearingSpine(), singedMargin(), bindingOfTheCodex()],
};
