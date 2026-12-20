// Minimal single-file build: wraps every ES module in its own function scope and links them
// through a tiny CommonJS-style registry, so top-level names never collide across chapters.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve, relative } from 'node:path';
import { CHAPTERS } from '../src/game/chapters.js';

const ROOT = resolve(process.cwd());
const mods = new Map();

function idOf(abs) { return relative(ROOT, abs).replaceAll('\\', '/'); }

function importBinding(clause, depId) {
  const c = clause.trim();
  if (c.startsWith('{')) {
    const inner = c.slice(1, c.lastIndexOf('}'));
    const pairs = inner.split(',').map((s) => s.trim()).filter(Boolean).map((s) => {
      const m = s.split(/\s+as\s+/);
      return m.length === 2 ? `${m[0].trim()}: ${m[1].trim()}` : m[0].trim();
    });
    return `{ ${pairs.join(', ')} } = __require(${JSON.stringify(depId)})`;
  }
  if (c.startsWith('*')) {
    const name = c.replace(/^\*\s*as\s*/, '').trim();
    return `${name} = __require(${JSON.stringify(depId)})`;
  }
  return `${c} = __require(${JSON.stringify(depId)}).default`;
}

async function load(file) {
  const abs = resolve(file);
  const id = idOf(abs);
  if (mods.has(id)) return id;
  let src = await readFile(abs, 'utf8');
  const exported = new Set();
  const deps = [];

  src = src.replace(/^import\s+([^'"]+?)\s+from\s+['"]([^'"]+)['"];?/gm, (full, clause, dep) => {
    if (!dep.startsWith('.')) return full;
    const depId = idOf(resolve(dirname(abs), dep));
    deps.push(depId);
    return `const ${importBinding(clause, depId)};`;
  });

  // Export every name in a declaration: `export const A = 1, B = 2;` must export both.
  // Split only on top-level commas so object/array/parameter commas do not create fake names.
  const splitTopLevel = (text) => {
    const parts = []; let cur = '', depth = 0, quote = null;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (quote) { cur += ch; if (ch === quote && text[i - 1] !== '\\') quote = null; continue; }
      if (ch === '"' || ch === "'" || ch === '`') { quote = ch; cur += ch; continue; }
      if (ch === '(' || ch === '[' || ch === '{') depth++;
      else if (ch === ')' || ch === ']' || ch === '}') depth--;
      if (ch === ',' && depth === 0) { parts.push(cur); cur = ''; continue; }
      cur += ch;
    }
    if (cur.trim()) parts.push(cur);
    return parts;
  };
  src = src.replace(/^export\s+(const|let|var)\s+([^;]+);/gm, (full, kind, decl) => {
    for (const part of splitTopLevel(decl)) {
      const name = part.trim().split(/\s*=\s*/)[0].trim();
      if (/^[A-Za-z_$][\w$]*$/.test(name)) exported.add(name);
    }
    return `${kind} ${decl};`;
  });
  src = src.replace(/^export\s+(class|function)\s+([A-Za-z0-9_$]+)/gm, (full, kind, name) => {
    exported.add(name);
    return `${kind} ${name}`;
  });
  src = src.replace(/^export\s*\{([^}]*)\};?/gm, (full, names) => {
    for (const part of names.split(',')) {
      const p = part.trim(); if (!p) continue;
      const [orig, alias] = p.split(/\s+as\s+/);
      exported.add(alias || orig);
    }
    return '';
  });

  const expCode = [...exported].map((n) => `__exports[${JSON.stringify(n)}] = ${n};`).join('\n');
  mods.set(id, `__mods[${JSON.stringify(id)}] = function (__exports, __require) {\n${src}\n${expCode}\n};`);
  for (const dep of deps) await load(resolve(ROOT, dep));
  return id;
}

const html = await readFile(resolve(ROOT, 'index.html'), 'utf8');
const css = await readFile(resolve(ROOT, 'styles.css'), 'utf8').catch(() => '');
const entry = await load(resolve(ROOT, 'src/main.js'));

const prelude = `const __mods = Object.create(null);
const __cache = Object.create(null);
function __require(id) {
  if (__cache[id]) return __cache[id];
  const __exports = {};
  __cache[id] = __exports;
  if (!__mods[id]) throw new Error('missing module: ' + id);
  __mods[id](__exports, __require);
  return __exports;
}
`;
const body = [...mods.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([, v]) => v).join('\n');
const code = `${prelude}\n${body}\n__require(${JSON.stringify(entry)});\n`;

let out = html.replace(/<link rel="stylesheet" href="styles.css"\s*\/?>/, `<style>\n${css}\n</style>`);
out = out.replace(/<script type="module" src="src\/main.js"><\/script>/, `<script type="module">\n${code}\n</script>`);
await mkdir(resolve(ROOT, 'dist'), { recursive: true });
await writeFile(resolve(ROOT, 'dist/rubric.html'), out);
console.log(`Wrote dist/rubric.html (${(out.length / 1024).toFixed(1)} kB) with ${CHAPTERS.length} chapters.`);
