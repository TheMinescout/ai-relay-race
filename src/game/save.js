// Persistent progress + settings. localStorage when available; an in-memory store in Node/tests.
const KEY = 'rubric.unbound.folio.save.v1';

export const DEFAULT_SETTINGS = {
  master: 0.85, music: 0.5, sfx: 0.8, mute: false,
  screenShake: true, reduceMotion: false, colorblind: false,
  extraPips: false, invincible: false, foldMode: 'toggle', hints: true,
};

const fresh = () => ({
  version: 1, unlocked: 1, completed: {}, settings: { ...DEFAULT_SETTINGS },
  finished: false, seenIntro: false, lastChapter: 1, totalDeaths: 0, playSeconds: 0,
});

const memory = new Map();
const storage = {
  get(k) { try { return globalThis.localStorage ? localStorage.getItem(k) : memory.get(k) ?? null; } catch { return memory.get(k) ?? null; } },
  set(k, v) { try { if (globalThis.localStorage) localStorage.setItem(k, v); else memory.set(k, v); } catch { memory.set(k, v); } },
  remove(k) { try { if (globalThis.localStorage) localStorage.removeItem(k); else memory.delete(k); } catch { memory.delete(k); } },
};

export function loadSave() {
  const raw = storage.get(KEY);
  if (!raw) return fresh();
  try {
    const data = JSON.parse(raw);
    return {
      ...fresh(), ...data,
      completed: data.completed && typeof data.completed === 'object' ? data.completed : {},
      settings: { ...DEFAULT_SETTINGS, ...(data.settings || {}) },
    };
  } catch { return fresh(); }
}

export function writeSave(save) {
  storage.set(KEY, JSON.stringify(save));
  return save;
}

export function clearSave() { storage.remove(KEY); return fresh(); }

export function chapterComplete(save, chapter) {
  return chapter.spreads.every((s) => save.completed[s.id]);
}

export function isChapterUnlocked(save, chapterNumber) {
  return chapterNumber <= save.unlocked;
}

export function spreadUnlocked(save, chapter, index) {
  if (!isChapterUnlocked(save, chapter.number)) return false;
  if (index === 0) return true;
  return !!save.completed[chapter.spreads[index - 1].id];
}

export function firstPlayableSpread(save, chapters) {
  for (let ci = 0; ci < chapters.length; ci++) {
    const ch = chapters[ci];
    if (!isChapterUnlocked(save, ch.number)) continue;
    for (let si = 0; si < ch.spreads.length; si++) {
      if (!save.completed[ch.spreads[si].id]) return { chapterIndex: ci, spreadIndex: si };
    }
  }
  return null;
}

export function recordSpread(save, chapter, spread, result) {
  const prev = save.completed[spread.id];
  const best = {
    seals: Math.max(result.seals || 0, prev?.seals || 0),
    vial: !!(result.vial || prev?.vial),
    time: prev?.time ? Math.min(prev.time, result.time || prev.time) : (result.time || 0),
    deaths: prev?.deaths ?? result.deaths ?? 0,
  };
  save.completed[spread.id] = best;
  if (chapterComplete(save, chapter)) {
    const next = chaptersAfter(chapter);
    if (next) save.unlocked = Math.max(save.unlocked, next);
    if (chapter.number === 8) save.finished = true;
  }
  save.lastChapter = chapter.number;
  return save;
}

function chaptersAfter(chapter) { return chapter.number < 8 ? chapter.number + 1 : null; }

export function spreadSealCount(def) { return (def.rows.join('').match(/K/g) || []).length; }
export function spreadVialCount(def) { return (def.rows.join('').match(/V/g) || []).length; }

export function totalCollected(save, chapters) {
  let seals = 0, vials = 0, maxSeals = 0, maxVials = 0;
  for (const ch of chapters) for (const s of ch.spreads) {
    const rec = save.completed[s.id];
    seals += rec?.seals || 0; vials += rec?.vial ? 1 : 0;
    maxSeals += spreadSealCount(s); maxVials += spreadVialCount(s);
  }
  return { seals, vials, maxSeals, maxVials };
}
