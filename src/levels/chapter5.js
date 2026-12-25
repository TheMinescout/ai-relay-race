// Chapter 5 — The Horologium of Gold Leaf
// Introduces rotating paper volvelles, Gold-Leaf superconductors and a second Wax Pin.
import { Spread } from './build.js';

const M = (id, title, subtitle, extra = {}) => ({
  id, chapter: 5, title, subtitle, crease: { axis: 'v', x: 16 },
  abilities: { fold: true, blot: true, pins: 2 },
  ...extra,
});

function clockFace() {
  const s = new Spread();
  s.floor(16);
  s.vine(4, 13, 2); s.vine(4, 10, 2); s.vine(4, 7, 2); s.vine(4, 4, 2); s.vine(3, 3, 4);
  s.gold(11, 5, 4); s.gold(18, 9, 3); s.gold(22, 12, 4);
  s.start(2, 15); s.exit(4, 2); s.note(3, 15); s.check(4, 9);
  s.seal(12, 3); s.vial(5, 1);
  s.enemy('S', 12, 4);
  s.entities.push({ type: 'plat', x: 14, y: 6, w: 3, h: 1, kind: 'plank', orbit: { cx: 16, cy: 9, r: 4, period: 8 } });
  s.addDeco({ type: 'clock', x: 16, y: 9 });
  s.addDeco({ type: 'star', x: 25, y: 4 });
  return s.def(M('5-1', 'The Clock Face', 'Every hour is a held breath.',
    { note: { text: 'Welcome to the Horologium. Gold leaf drinks an Ink-Burst and throws it back faster — chain your bursts and the whole sky becomes a staircase.', who: 'Sir Cochlea' } }));
}

function starWheels() {
  const s = new Spread();
  s.floor(16); s.pit(10, 11); s.acid(10, 17, 11, 1);
  s.vine(12, 14, 3); s.vine(16, 12, 3); s.gold(20, 14, 3); s.vine(11, 15, 3); s.vine(15, 15, 3);
  s.gold(24, 11, 4); s.vine(27, 13, 3); s.vine(27, 10, 3); s.vine(27, 8, 3);
  s.start(2, 15); s.exit(29, 7); s.note(3, 15); s.check(21, 13);
  s.enemy('Q', 18, 9); s.enemy('S', 25, 10);
  s.seal(17, 10); s.vial(25, 7);
  s.entities.push({ type: 'plat', x: 13, y: 7, w: 3, h: 1, kind: 'plank', orbit: { cx: 16, cy: 10, r: 4, period: 6.5 } });
  s.addDeco({ type: 'clock', x: 16, y: 10 });
  s.addDeco({ type: 'star', x: 6, y: 4 });
  return s.def(M('5-2', 'Star-Wheels', 'Concentric wheels, one turning sky.',
    { crease: { axis: 'v', x: 30 }, note: { text: 'The star-wheels turn on their pins. Ride them, or pin one to your side with wax and make it hold still.', who: 'Sir Cochlea' } }));
}

function zodiacChain() {
  const s = new Spread();
  s.floor(16); s.pit(8, 4); s.acid(8, 17, 4, 1);
  s.vine(6, 13, 3); s.vine(11, 10, 3); s.vine(15, 7, 3); s.vine(17, 5, 3); s.gold(20, 4, 3); s.vine(23, 13, 3); s.vine(23, 10, 3); s.vine(23, 7, 3); s.vine(23, 4, 3);
  s.start(2, 15); s.exit(24, 2); s.note(3, 15); s.check(16, 6);
  s.enemy('Q', 13, 8); s.enemy('Q', 22, 8); s.enemy('S', 20, 3);
  s.seal(20, 2); s.seal(12, 8); s.vial(25, 2);
  s.region({ type: 'updraft', x: 17, y: 0, w: 3, h: 10, force: 900 });
  s.addDeco({ type: 'clock', x: 24, y: 8 });
  s.addDeco({ type: 'star', x: 4, y: 6 });
  return s.def(M('5-3', 'The Zodiac Chain', 'Eight signs in a row, no ground between.',
    { crease: { axis: 'v', x: 30 }, note: { text: 'An updraft rises between the wheels. Burst into it and let the gold leaf carry you from sign to sign.', who: 'Sir Cochlea' } }));
}

function overdrive() {
  const s = new Spread();
  s.floor(16); s.pit(7, 3); s.pit(17, 3); s.acid(17, 17, 3, 1);
  s.gold(4, 13, 4); s.gold(10, 12, 3); s.gold(14, 10, 3); s.gold(20, 12, 4); s.gold(25, 14, 3);
  s.wet(9, 14, 6, 1); s.wet(19, 9, 6, 1);
  s.start(2, 15); s.exit(29, 15); s.note(3, 15); s.check(22, 15);
  s.seal(15, 8); s.vial(26, 13);
  s.enemy('S', 11, 11); s.enemy('D', 24, 13);
  s.entities.push({ type: 'thread', x: 26, y: 11, len: 3, target: 'overdrive-gate' });
  s.entities.push({ type: 'gate', id: 'overdrive-gate', x: 28, y: 13, w: 1, h: 3 });
  s.addDeco({ type: 'star', x: 16, y: 4 });
  return s.def(M('5-4', 'Gold-Leaf Overdrive', 'Speed is a kind of prayer.',
    { note: { text: 'Dive the black pools, burst along the gold, and keep your momentum. The seals up here are for the bold.', who: 'Sir Cochlea' } }));
}

function greatAstrolabe() {
  const s = new Spread();
  s.floor(16);
  s.vine(3, 13, 2); s.vine(3, 10, 2); s.vine(3, 7, 2); s.vine(3, 4, 2); s.vine(2, 3, 4);
  s.gold(16, 12, 4); s.vine(20, 9, 3); s.gold(24, 6, 3); s.vine(27, 3, 3);
  s.start(2, 15); s.exit(3, 2); s.note(4, 15); s.check(3, 9); s.check(3, 5);
  s.seal(17, 11); s.seal(25, 5); s.vial(4, 1);
  s.entities.push({ type: 'plat', x: 18, y: 6, w: 3, h: 1, kind: 'plank', orbit: { cx: 20, cy: 9, r: 3.2, period: 5.5 } });
  s.entities.push({ type: 'plat', x: 10, y: 12, w: 3, h: 1, kind: 'plank', orbit: { cx: 12, cy: 9, r: 3.2, period: 6.5, phase: 2 } });
  s.entities.push({ type: 'blade', x: 14, y: 9, w: 2, h: 1, axis: 'x', range: 5, period: 4.2 });
  s.entities.push({ type: 'blade', x: 22, y: 11, w: 1, h: 2, axis: 'y', range: 3, period: 3.6, phase: 1.2 });
  s.addDeco({ type: 'clock', x: 20, y: 9 });
  s.addDeco({ type: 'star', x: 4, y: 4 });
  return s.def(M('5-5', 'The Great Astrolabe', 'The heavens keep time.',
    { note: { text: 'The great rings lock on every fourth chime. Move on the beat, little blot — gold leaf will do the rest.', who: 'Sir Cochlea' } }));
}

export const CHAPTER5 = {
  number: 5,
  name: 'The Horologium of Gold Leaf',
  blurb: 'Midnight ultramarine and 24k gold. Ride the volvelles, chain Gold-Leaf bursts, and climb the Great Astrolabe.',
  spreads: [clockFace(), starWheels(), zodiacChain(), overdrive(), greatAstrolabe()],
};
