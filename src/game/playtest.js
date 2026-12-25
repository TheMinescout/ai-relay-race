// Temporary playtest log (this build only): a running per-spread tally of
// deaths, time, and completion, shown in the Folio and exported as a Markdown
// table. Persisted in localStorage AND POSTed to /api/playtest, which writes
// playtest.json / playtest.md / playtest.csv into <personal folder>/.rubric-folio.
const KEY = 'rubric.unbound.folio.playtest.v1';

export const fmtPlay = (s) => `${Math.floor((s || 0) / 60)}:${String(Math.floor((s || 0) % 60)).padStart(2, '0')}`;

const blank = () => ({ version: 1, startedAt: Date.now(), updatedAt: Date.now(), finishedAt: null, exported: false, entries: {} });
const apiBase = () => (typeof location !== 'undefined' && /^https?:$/.test(location.protocol)) ? '' : null;
const mem = new Map();
const store = {
  get(k) { try { return globalThis.localStorage ? localStorage.getItem(k) : mem.get(k) ?? null; } catch { return mem.get(k) ?? null; } },
  set(k, v) { try { if (globalThis.localStorage) localStorage.setItem(k, v); else mem.set(k, v); } catch { mem.set(k, v); } },
  remove(k) { try { if (globalThis.localStorage) localStorage.removeItem(k); else mem.delete(k); } catch { mem.delete(k); } },
};

export function loadPlaytest() {
  const raw = store.get(KEY);
  if (!raw) return blank();
  try { const p = JSON.parse(raw); return { ...blank(), ...p, entries: p.entries && typeof p.entries === 'object' ? p.entries : {} }; }
  catch { return blank(); }
}

export async function fetchRemotePlaytest() {
  if (apiBase() === null || typeof fetch !== 'function') return null;
  try { const r = await fetch('/api/playtest', { cache: 'no-store' }); if (!r.ok) return null; const d = await r.json(); return d && d.version ? d : null; } catch { return null; }
}

let pushTimer = null;
export function savePlaytest(pt, immediate = false) {
  pt.updatedAt = Date.now();
  store.set(KEY, JSON.stringify(pt));
  if (apiBase() === null || typeof fetch !== 'function') return;
  const push = () => fetch('/api/playtest', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(pt) }).catch(() => {});
  clearTimeout(pushTimer);
  if (immediate) push(); else pushTimer = setTimeout(push, 400);
}

export function resetPlaytest() { store.remove(KEY); return blank(); }

/** Record (accumulate) one attempt on a spread. `order` sorts the table. */
export function recordAttempt(pt, { id, title, chapter, order, seconds, deaths, completed }) {
  if (!pt.entries[id]) pt.entries[id] = { id, title, chapter, order, seconds: 0, deaths: 0, attempts: 0, completed: false, finishedAt: null };
  const e = pt.entries[id];
  e.title = title; e.chapter = chapter; e.order = order;
  e.seconds = (e.seconds || 0) + Math.max(0, seconds || 0);
  e.deaths = (e.deaths || 0) + Math.max(0, deaths || 0);
  e.attempts = (e.attempts || 0) + 1;
  if (completed) { e.completed = true; e.finishedAt = Date.now(); }
  return e;
}

export function playtestTotals(pt) {
  const entries = Object.values(pt.entries || {}).sort((a, b) => a.order - b.order);
  return {
    entries,
    levelsDone: entries.filter((e) => e.completed).length,
    levelsSeen: entries.length,
    deaths: entries.reduce((n, e) => n + (e.deaths || 0), 0),
    seconds: entries.reduce((n, e) => n + (e.seconds || 0), 0),
  };
}

/** Markdown table for handing to a developer. */
export function playtestMarkdown(pt) {
  const t = playtestTotals(pt);
  const lines = [
    '# RUBRIC — Playtest Report', '',
    `- Started: ${pt.startedAt ? new Date(pt.startedAt).toISOString() : '—'}`,
    `- Finished: ${pt.finishedAt ? new Date(pt.finishedAt).toISOString() : 'in progress'}`,
    `- Spreads completed: ${t.levelsDone} / ${t.levelsSeen}`,
    `- Total deaths: ${t.deaths}`,
    `- Total play time: ${fmtPlay(t.seconds)} (${Math.round(t.seconds)}s)`, '',
    '| # | Spread | Title | Completed | Deaths | Time | Attempts |',
    '|---|---|---|---|---|---|---|',
    ...t.entries.map((e, i) => `| ${i + 1} | ${e.id} | ${e.title} | ${e.completed ? 'yes' : 'no'} | ${e.deaths || 0} | ${fmtPlay(e.seconds)} | ${e.attempts || 1} |`),
    '',
  ];
  return lines.join('\n');
}
