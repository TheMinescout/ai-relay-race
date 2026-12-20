// Print a spread's ASCII map with a legend. Usage: node tools/ascii.js [spread-id]
import { CHAPTERS } from '../src/game/chapters.js';
const id = process.argv[2];
const all = CHAPTERS.flatMap((c) => c.spreads.map((s) => ({ ...s, chapterName: c.name })));
const list = id ? all.filter((s) => s.id === id) : all;
if (!list.length) { console.error(`No spread "${id}". Try one of: ${all.map((s) => s.id).join(', ')}`); process.exit(1); }
for (const s of list) {
  console.log(`\n=== ${s.id} — ${s.title} (Chapter ${s.chapter}: ${s.chapterName}) ===`);
  console.log(s.rows.map((r, i) => String(i).padStart(2, ' ') + ' ' + r).join('\n'));
  console.log('legend: # vellum  R ruler  G gold  = vine  ^ thorn  A acid  I calligraphy  U under-script  X char  P start  E exit  C checkpoint  K seal  V vial  n note');
}
