// Zero-dependency static server for the game. `npm start` (default port 12000).
// Also exposes a tiny file-backed store for the temporary playtest build:
//   GET/POST /api/save      -> ~/.rubric-folio/save.json   (auto-save over time)
//   GET/POST /api/playtest  -> ~/.rubric-folio/playtest.json + playtest.md
// The folder can be changed with RUBRIC_DATA_DIR. The shipped game would use
// localStorage only; this exists so a playtester's progress and report survive
// between sessions and can be handed back as a file.
import http from 'node:http';
import { mkdir, readFile, writeFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import { homedir } from 'node:os';

const ROOT = resolve(process.cwd());
const PORT = Number(process.env.PORT || 12000);
const HOST = process.env.HOST || '0.0.0.0';
export const DATA_DIR = process.env.RUBRIC_DATA_DIR || join(homedir(), '.rubric-folio');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
};

async function readBody(req, limit = 2_000_000) {
  let size = 0; const chunks = [];
  for await (const c of req) { size += c.length; if (size > limit) throw new Error('too large'); chunks.push(c); }
  return Buffer.concat(chunks).toString('utf8');
}
async function readData(name) {
  try { return JSON.parse(await readFile(join(DATA_DIR, name), 'utf8')); } catch { return null; }
}
async function writeData(name, obj) {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(join(DATA_DIR, name), JSON.stringify(obj, null, 2));
}
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** Markdown report: totals + one row per spread, ready to hand to a developer. */
export function playtestMarkdown(pt) {
  const entries = Object.values(pt.entries || {}).sort((a, b) => a.order - b.order);
  const done = entries.filter((e) => e.completed);
  const totalDeaths = entries.reduce((n, e) => n + (e.deaths || 0), 0);
  const totalSec = entries.reduce((n, e) => n + (e.seconds || 0), 0);
  const lines = [
    '# RUBRIC — Playtest Report', '',
    `- Started: ${pt.startedAt ? new Date(pt.startedAt).toISOString() : '—'}`,
    `- Finished: ${pt.finishedAt ? new Date(pt.finishedAt).toISOString() : 'in progress'}`,
    `- Spreads completed: ${done.length} / ${entries.length}`,
    `- Total deaths: ${totalDeaths}`,
    `- Total play time: ${fmt(totalSec)} (${Math.round(totalSec)}s)`, '',
    '| # | Spread | Title | Completed | Deaths | Time | Attempts |',
    '|---|---|---|---|---|---|---|',
    ...entries.map((e, i) => `| ${i + 1} | ${e.id} | ${e.title} | ${e.completed ? 'yes' : 'no'} | ${e.deaths || 0} | ${fmt(e.seconds || 0)} | ${e.attempts || 1} |`),
    '',
  ];
  return lines.join('\n');
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    let pathname = decodeURIComponent(url.pathname);

    // ---- temporary file-backed playtest store ----
    if (pathname.startsWith('/api/')) {
      const json = (code, body) => { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(body)); };
      try {
        if (pathname === '/api/save' && req.method === 'GET') { const d = await readData('save.json'); return json(200, d || {}); }
        if (pathname === '/api/save' && req.method === 'POST') {
          const data = JSON.parse(await readBody(req) || '{}');
          await writeData('save.json', data);
          return json(200, { ok: true, dir: DATA_DIR });
        }
        if (pathname === '/api/playtest' && req.method === 'GET') { const d = await readData('playtest.json'); return json(200, d || {}); }
        if (pathname === '/api/playtest' && req.method === 'POST') {
          const data = JSON.parse(await readBody(req) || '{}');
          await writeData('playtest.json', data);
          if (data.exported || data.finished) {
            await mkdir(DATA_DIR, { recursive: true });
            await writeFile(join(DATA_DIR, 'playtest.md'), playtestMarkdown(data));
            await writeFile(join(DATA_DIR, 'playtest.csv'), 'id,title,completed,deaths,seconds,attempts\n' +
              Object.values(data.entries || {}).sort((a, b) => a.order - b.order)
                .map((e) => `${e.id},"${String(e.title).replace(/"/g, '""')}",${e.completed ? 'yes' : 'no'},${e.deaths || 0},${Math.round(e.seconds || 0)},${e.attempts || 1}`).join('\n') + '\n');
          }
          return json(200, { ok: true, dir: DATA_DIR });
        }
        if (pathname === '/api/info' && req.method === 'GET') return json(200, { dir: DATA_DIR, exists: existsSync(DATA_DIR) });
        return json(404, { error: 'unknown api' });
      } catch (e) { return json(400, { error: String(e.message || e) }); }
    }

    if (pathname === '/') pathname = '/index.html';
    const file = normalize(join(ROOT, pathname));
    if (!file.startsWith(ROOT)) { res.writeHead(403); res.end('Forbidden'); return; }
    const info = await stat(file).catch(() => null);
    const target = info && info.isDirectory() ? join(file, 'index.html') : file;
    const data = await readFile(target);
    res.writeHead(200, {
      'Content-Type': MIME[extname(target).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(data);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  }
});
if (process.env.RUBRIC_NO_LISTEN !== '1') {
  server.listen(PORT, HOST, () => {
    console.log(`RUBRIC: The Unbound Folio — serving ${ROOT}`);
    console.log(`  http://localhost:${PORT}/`);
    console.log(`  playtest data folder: ${DATA_DIR}`);
  });
}
export { server };
