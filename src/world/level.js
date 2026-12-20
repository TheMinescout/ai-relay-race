// Level definition -> runtime data. A level ("spread") is plain data (see src/levels/*.js):
//   { id, chapter, title, subtitle, crease:{axis,x,y}, rows:[ASCII...], shapes:[...], entities:[...], deco:[...], unlock:{...} }
//
// ASCII legend (one char = one 32px tile):
//   .  empty        #  vellum block     R  brass ruler (solid)   G  gold leaf (solid, boosts Ink-Burst)
//   =  one-way vine ^  thorns (lethal)  A  acid pool (lethal)    I  calligraphy (solid + wet ink)
//   ~  wet ink (non-solid, diveable)
//   P  player start   C  ribbon checkpoint   E  page-turn exit corner   S  Ink-Snail Lancer
import { T, TILE, CELLS_PER_TILE } from '../core/config.js';

const CHAR_TILE = { '#': T.SOLID, R: T.RULER, G: T.GOLD, '=': T.ONEWAY, '^': T.THORN, A: T.ACID, I: T.INKSOLID };

export function parseLevel(def) {
  const rows = def.rows, h = rows.length, w = rows[0].length;
  const errors = [];
  rows.forEach((r, i) => { if (r.length !== w) errors.push(`row ${i}: length ${r.length} != ${w}`); });
  const tiles = new Uint8Array(w * h);
  const inkTiles = [], snails = [], checkpoints = [];
  let start = null, exit = null;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const ch = rows[y][x] ?? '.';
    if (CHAR_TILE[ch] !== undefined) tiles[y * w + x] = CHAR_TILE[ch];
    if (ch === 'I' || ch === '~') inkTiles.push([x, y]);
    else if (ch === 'P') { if (start) errors.push('multiple P'); start = { x, y }; }
    else if (ch === 'C') checkpoints.push({ x, y });
    else if (ch === 'E') exit = { x, y };
    else if (ch === 'S') snails.push({ x, y });
    else if (ch !== '.' && CHAR_TILE[ch] === undefined && ch !== '~') errors.push(`unknown char '${ch}' at ${x},${y}`);
  }
  if (!start) errors.push('no player start (P)');
  if (!exit) errors.push('no exit (E)');
  return { w, h, tiles, inkTiles, snails, checkpoints, start, exit, errors, cells: CELLS_PER_TILE, tile: TILE };
}
