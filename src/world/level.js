// Level definition -> runtime data. A level ("spread") is plain data (see src/levels/*.js):
//   { id, chapter, title, subtitle, rows:[ASCII...], crease|creases, shapes, entities, regions, deco }
//
// ASCII legend (one char = one 32px tile):
//   .  empty          #  vellum block      R  brass ruler (solid)    G  gold leaf (solid, burst boost)
//   =  one-way vine   ^  thorns (lethal)   A  acid pool (lethal)     I  calligraphy (solid + wet ink)
//   ~  wet ink        U  under-script      X  charred/burning tile   P  player start
//   C  ribbon checkpoint                   E  page-turn exit corner
//   S  Ink-Snail      T  Trumpet Hare      H  Halberdier charger     B  Iron-Gall Beetle
//   D  Compass Spider Q  Astrolabe Cherub  M  Eraser Mite            F  Ember Moth
//   K  Gold-Leaf Seal V  Pigment Vial      b  Bounce Blossom         L  Brass Bell
//   n  Sir Cochlea note (uses def.note text)   s  Strikethrough crumble platform
// Regions (def.regions): {type:'blight',x,y,w,h} Eraser Blight (tiles); {type:'surge'|'updraft',...}
import { T, TILE, CELLS_PER_TILE } from '../core/config.js';

const CHAR_TILE = {
  '#': T.SOLID, R: T.RULER, G: T.GOLD, '=': T.ONEWAY, '^': T.THORN,
  A: T.ACID, I: T.INKSOLID, U: T.UNDERS, X: T.CHAR, s: T.CRUMBLE,
};

export const ENTITY_CHARS = 'STHBDQMFKVbLn';

export function parseLevel(def) {
  const rows = def.rows, h = rows.length, w = rows[0].length;
  const errors = [];
  rows.forEach((r, i) => { if (r.length !== w) errors.push(`row ${i}: length ${r.length} != ${w}`); });
  const tiles = new Uint8Array(w * h);
  const out = {
    w, h, tiles, errors,
    inkTiles: [], start: null, exit: null, checkpoints: [],
    snails: [], hares: [], chargers: [], beetles: [], spiders: [], cherubs: [],
    mites: [], moths: [], seals: [], vials: [], bouncers: [], bells: [], notes: [],
  };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const ch = rows[y][x] ?? '.';
    if (CHAR_TILE[ch] !== undefined) tiles[y * w + x] = CHAR_TILE[ch];
    if (ch === 'I' || ch === '~') out.inkTiles.push([x, y]);
    if (ch === 'P') { if (out.start) errors.push('multiple P'); out.start = { x, y }; }
    else if (ch === 'C') out.checkpoints.push({ x, y });
    else if (ch === 'E') { if (out.exit) errors.push('multiple E'); out.exit = { x, y }; }
    else if (ch === 'S') out.snails.push({ x, y });
    else if (ch === 'T') out.hares.push({ x, y });
    else if (ch === 'H') out.chargers.push({ x, y });
    else if (ch === 'B') out.beetles.push({ x, y });
    else if (ch === 'D') out.spiders.push({ x, y });
    else if (ch === 'Q') out.cherubs.push({ x, y });
    else if (ch === 'M') out.mites.push({ x, y });
    else if (ch === 'F') out.moths.push({ x, y });
    else if (ch === 'K') out.seals.push({ x, y });
    else if (ch === 'V') out.vials.push({ x, y });
    else if (ch === 'b') out.bouncers.push({ x, y });
    else if (ch === 'L') out.bells.push({ x, y });
    else if (ch === 'n') {
      const nn = def.notes?.[out.notes.length] || def.note || {};
      out.notes.push({ x, y, text: nn.text ?? '', who: nn.who ?? 'Sir Cochlea' });
    }
    else if (ch !== '.' && ch !== '~' && CHAR_TILE[ch] === undefined) errors.push(`unknown char '${ch}' at ${x},${y}`);
  }
  if (!out.start) errors.push('no player start (P)');
  if (!out.exit) errors.push('no exit (E)');
  if (!def.creases && !def.crease) errors.push('no crease');
  return { ...out, cells: CELLS_PER_TILE, tile: TILE };
}

/** Structural validation used by tools/validate-levels.js and tests. */
export function validateLevel(def) {
  const lv = parseLevel(def);
  const problems = [...lv.errors];
  if (def.rows.length !== 18) problems.push(`height ${def.rows.length} != 18`);
  if (def.rows[0].length !== 32) problems.push(`width ${def.rows[0].length} != 32`);
  if (lv.start) {
    const i = lv.start.y * lv.w + lv.start.x;
    if (lv.tiles[i] !== T.EMPTY) problems.push('start inside solid tile');
  }
  if (lv.exit) {
    const i = lv.exit.y * lv.w + lv.exit.x;
    if (lv.tiles[i] !== T.EMPTY) problems.push('exit inside solid tile');
  }
  const creases = def.creases || [def.crease];
  for (const c of creases) {
    if (!c) { problems.push('missing crease'); continue; }
    if (!['v', 'h', 'd1', 'd2'].includes(c.axis)) problems.push(`bad crease axis ${c.axis}`);
    if (c.axis === 'v' && (c.x <= 0 || c.x >= lv.w)) problems.push(`vertical crease x=${c.x} out of range`);
    if (c.axis === 'h' && (c.y <= 0 || c.y >= lv.h)) problems.push(`horizontal crease y=${c.y} out of range`);
  }
  return { ok: problems.length === 0, problems, parsed: lv };
}
