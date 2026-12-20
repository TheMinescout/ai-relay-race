// Validate every spread's structure and report a summary. Exit code 1 on any problem.
import { validateLevel } from '../src/world/level.js';
import { CHAPTERS } from '../src/game/chapters.js';
let bad = 0, total = 0;
for (const ch of CHAPTERS) for (const def of ch.spreads) {
  total++;
  const v = validateLevel(def);
  if (!v.ok) { bad++; console.log(`✗ ${def.id}: ${v.problems.join('; ')}`); }
  else console.log(`✓ ${def.id}  ${def.title}`);
}
console.log(`\n${total - bad}/${total} spreads valid.`);
process.exit(bad ? 1 : 0);
