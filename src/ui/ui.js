// DOM screens, chapter grid, HUD, settings, toasts and page-turn transitions.
import { CHAPTERS, ROMAN } from '../game/chapters.js';
import { spreadSealCount, spreadVialCount, totalCollected, isChapterUnlocked, chapterComplete } from '../game/save.js';
import { CUTSCENES } from '../story/cutscenes.js';
import { GALLERY } from '../story/gallery.js';
import { playtestTotals, playtestMarkdown, fmtPlay } from '../game/playtest.js';

export class UI {
  constructor({ onAction, onSettings }) {
    this.onAction = onAction;
    this.onSettings = onSettings;
    this.screens = new Map();
    for (const s of document.querySelectorAll('.screen')) this.screens.set(s.dataset.screen, s);
    this.current = 'title';
    this.hudEl = document.getElementById('hud');
    this.toastT = null;
    this.bind();
  }

  el(id) { return document.getElementById(id); }
  bind() {
    for (const b of document.querySelectorAll('[data-action]')) {
      b.addEventListener('click', (e) => { e.preventDefault(); this.onAction(b.dataset.action, b); });
    }
    for (const id of ['master', 'music', 'sfx', 'mute', 'shake', 'motion', 'colorblind', 'pips', 'invincible', 'hints', 'fold', 'speed', 'imprint', 'crease', 'playtest']) {
      const input = this.el(`set-${id}`);
      if (input) input.addEventListener('input', () => this.onSettings(this.readSettings()));
    }
  }

  show(name) {
    for (const [key, s] of this.screens) s.classList.toggle('active', key === name);
    this.current = name;
    const gameScreens = new Set(['play', 'paused']);
    this.hudEl.classList.toggle('on', name === 'play' || name === 'paused');
    this.el('pause-badge').classList.toggle('hidden', name !== 'paused');
  }
  hud(on) { this.hudEl.classList.toggle('on', !!on); }

  refreshRemapLabels(bindings) {
    const pretty = (c) => c.replace('Key', '').replace('Arrow', '').replace('Left', 'L').replace('Right', 'R');
    for (const [a, codes] of Object.entries(bindings || {})) {
      const el = this.el(`remap-${a}`);
      if (el) el.textContent = codes.map(pretty).join(' / ');
    }
  }

  cutscene(on) {
    for (const id of ['letterbox-top', 'letterbox-bottom']) this.el(id)?.classList.toggle('hidden', !on);
    this.el('cutscene-box')?.classList.toggle('hidden', !on);
    if (!on) { const t = this.el('cutscene-text'); if (t) t.textContent = ''; }
  }
  cutsceneLine(who, text, hint) {
    const w = this.el('cutscene-who'); if (w) w.textContent = who || '';
    const t = this.el('cutscene-text'); if (t) t.textContent = text || '';
    const h = this.el('cutscene-hint'); if (h) h.textContent = hint || 'Space / X ❯';
  }

  fade(on, ms = 380) {
    const f = this.el('fade');
    f.classList.toggle('on', on);
    return new Promise((res) => setTimeout(res, ms));
  }
  pageTurn() {
    const stage = document.getElementById('stage');
    stage.classList.remove('turning'); void stage.offsetWidth; stage.classList.add('turning');
    setTimeout(() => stage.classList.remove('turning'), 700);
  }

  toast(text, ms = 2200) {
    const t = this.el('toast');
    t.textContent = text;
    t.classList.remove('hidden');
    clearTimeout(this.toastT);
    this.toastT = setTimeout(() => t.classList.add('hidden'), ms);
  }
  hideToast() { clearTimeout(this.toastT); this.el('toast').classList.add('hidden'); }

  titleProgress(save) {
    const { seals, vials, maxSeals, maxVials } = totalCollected(save, CHAPTERS);
    const pages = Object.keys(save.completed).length;
    const total = CHAPTERS.reduce((n, c) => n + c.spreads.length, 0);
    const colo = (save.colophons || []).length;
    this.el('title-progress').textContent = pages
      ? `${pages}/${total} spreads restored · ${seals}/${maxSeals} seals · ${vials}/${maxVials} vials · Colophons ${'✦'.repeat(colo)}${'✧'.repeat(Math.max(0, 7 - colo))}`
      : 'No pages restored yet.';
    const cont = this.el('btn-continue');
    if (cont) cont.disabled = pages === 0 && !save.seenIntro;
  }

  buildChapterGrid(save) {
    const grid = this.el('chapter-grid');
    grid.innerHTML = '';
    for (let ci = 0; ci < CHAPTERS.length; ci++) {
      const ch = CHAPTERS[ci];
      const unlocked = isChapterUnlocked(save, ch.number);
      const card = document.createElement('div');
      card.className = `chapter-card${unlocked ? '' : ' locked'}`;
      card.style.setProperty('--accent', ['#e63222', '#c9621e', '#2f8f57', '#1d4f8f', '#e8c04a', '#8a8a8a', '#ff6a1e', '#d9a82b'][ci] || '#e63222');
      const done = ch.spreads.filter((s) => save.completed[s.id]).length;
      const seals = ch.spreads.reduce((n, s) => n + (save.completed[s.id]?.seals || 0), 0);
      const maxSeals = ch.spreads.reduce((n, s) => n + spreadSealCount(s), 0);
      const vials = ch.spreads.reduce((n, s) => n + (save.completed[s.id]?.vial ? 1 : 0), 0);
      const maxVials = ch.spreads.reduce((n, s) => n + spreadVialCount(s), 0);
      const isEpi = ch.number === 8;
      card.innerHTML = `
        <div class="cc-top"><span class="cc-roman">${ROMAN[ci]}</span><span class="cc-meta">${done}/${ch.spreads.length}</span></div>
        <div class="cc-name">${isEpi ? 'Epilogue · ' : ''}${ch.name}</div>
        <div class="cc-blurb">${ch.blurb || ''}</div>
        <div class="cc-dots"></div>
        <div class="cc-meta"><span>✦ ${seals}/${maxSeals}</span><span>◈ ${vials}/${maxVials}</span></div>`;
      const dots = card.querySelector('.cc-dots');
      for (let si = 0; si < ch.spreads.length; si++) {
        const sp = ch.spreads[si];
        const d = document.createElement('button');
        const rec = save.completed[sp.id];
        const unlockedSpread = unlocked && (si === 0 || !!save.completed[ch.spreads[si - 1].id] || done > 0);
        d.className = `cc-dot${rec ? ' done' : ''}${unlockedSpread && !rec ? ' current' : ''}`;
        d.title = `${sp.id} · ${sp.title}${rec ? ` · ${rec.seals}/${spreadSealCount(sp)} seals` : ''}`;
        d.setAttribute('aria-label', d.title);
        d.style.cursor = unlockedSpread ? 'pointer' : 'not-allowed';
        if (unlockedSpread) d.addEventListener('click', (e) => { e.stopPropagation(); this.onAction('pick-spread', { ci, si }); });
        dots.appendChild(d);
      }
      if (unlocked) card.addEventListener('click', () => this.onAction('pick-chapter', ci));
      else card.addEventListener('click', () => this.toast('That chapter is still sealed.'));
      grid.appendChild(card);
    }
    const { seals, vials, maxSeals, maxVials } = totalCollected(save, CHAPTERS);
    this.el('chapter-totals').textContent = `${seals}/${maxSeals} seals · ${vials}/${maxVials} vials · ${Object.keys(save.completed).length} spreads restored · medals ${'✦'.repeat((save.medals || []).length)}`;
    const apo = this.el('btn-apocrypha');
    if (apo) { apo.disabled = seals < 35; apo.textContent = save.apocryphaDone ? 'Apocrypha ✦ beaten' : `Apocrypha · ${seals}/35 seals`; }
    // Cutscene replay shelf (seen scenes only).
    const shelf = this.el('scene-replay');
    if (shelf) {
      const seen = Object.entries(CUTSCENES).filter(([id]) => save.seenCutscenes?.[id]);
      shelf.innerHTML = seen.length ? `<span class="smallcaps">Scenes:</span> ` : '';
      for (const [id, sc] of seen) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'rubric-btn small'; b.textContent = sc.title;
        b.addEventListener('click', () => this.onAction('replay-scene', id));
        shelf.appendChild(b);
      }
    }
    // Sir Cochlea's Illustrated Gallery.
    const gal = this.el('gallery-list');
    if (gal) {
      gal.innerHTML = `<div class="smallcaps">Sir Cochlea’s Illustrated Gallery — ${seals} seals</div>` + GALLERY.map((g) => {
        const unlocked = seals >= g.need;
        return `<article class="gallery-card${unlocked ? '' : ' locked'}"><h4>${unlocked ? g.title : '???'}</h4><p>${unlocked ? g.text : `Unlocks at ${g.need} seals. The knight is drawing it now.`}</p></article>`;
      }).join('');
    }
  }

  /** Temporary playtest tally: running table of deaths/time/levels + export controls. */
  buildPlaytest(pt, enabled) {
    const box = this.el('playtest-panel');
    if (!box) return;
    if (enabled === false) { box.innerHTML = '<div class="smallcaps">Playtest log is off (Settings → Playtest log).</div>'; return; }
    const t = playtestTotals(pt || { entries: {} });
    const rows = t.entries.map((e) => `<tr><td>${e.id}</td><td class="pt-title">${String(e.title).replace(/</g, '&lt;')}</td><td>${e.completed ? '✓' : '…'}</td><td>${e.deaths || 0}</td><td>${fmtPlay(e.seconds)}</td><td>${e.attempts || 1}</td></tr>`).join('');
    box.innerHTML = `
      <div class="pt-head">
        <div><b>Playtest log</b> <span class="smallcaps">(temporary · saved to ~/.rubric-folio/)</span></div>
        <div class="pt-actions">
          <button type="button" class="rubric-btn small primary" data-pt-action="finish-playtest">${pt.finishedAt ? 'Finish again &amp; re-export' : 'Finish &amp; export report'}</button>
          <button type="button" class="rubric-btn small" data-pt-action="download-playtest">Download table</button>
          <button type="button" class="rubric-btn small" data-pt-action="reset-playtest">Reset log</button>
        </div>
      </div>
      <table class="pt-table"><thead><tr><th>Spread</th><th>Title</th><th>Done</th><th>Deaths</th><th>Time</th><th>Tries</th></tr></thead>
      <tbody>${rows || '<tr><td colspan="6" class="pt-empty">No attempts logged yet — play a spread and come back.</td></tr>'}</tbody>
      <tfoot><tr><td colspan="2"><b>Totals</b></td><td>${t.levelsDone}/${t.levelsSeen}</td><td>${t.deaths}</td><td>${fmtPlay(t.seconds)}</td><td></td></tr></tfoot></table>
      ${pt.finishedAt ? `<div class="pt-finished">Report finalized ${new Date(pt.finishedAt).toLocaleString()} · written to <code>~/.rubric-folio/playtest.md</code>, <code>playtest.csv</code>, <code>playtest.json</code></div>` : ''}`;
    for (const b of box.querySelectorAll('[data-pt-action]')) b.addEventListener('click', (e) => { e.preventDefault(); this.onAction(b.dataset.ptAction, b); });
  }

  intro({ chapter, spread, roman, note }) {
    this.el('intro-roman').textContent = roman;
    this.el('intro-chapter-name').textContent = chapter.tutorial ? 'Tutorial' : `Chapter ${roman} · ${chapter.name}`;
    this.el('intro-spread-title').textContent = spread.title;
    this.el('intro-spread-sub').textContent = spread.subtitle || '';
    this.el('intro-blurb').textContent = chapter.blurb || '';
    const box = this.el('intro-note');
    if (note) {
      box.classList.remove('hidden');
      box.querySelector('.who').textContent = note.who || 'Sir Cochlea';
      box.querySelector('.text').textContent = note.text || '';
    } else box.classList.add('hidden');
    this.show('intro');
  }

  spreadComplete({ spread, seals, sealsMax, vial, vialMax, time, deaths }) {
    const next = this.el('btn-next-spread');
    if (next) { next.textContent = 'Next Spread'; next.dataset.action = 'next-spread'; }
    this.el('spread-complete-title').textContent = spread.title;
    this.el('spread-complete-sub').textContent = `${spread.id} · restored`;
    this.el('stat-seals').textContent = `${seals} / ${sealsMax}`;
    this.el('stat-vial').textContent = vialMax ? (vial ? 'found' : 'missed') : '—';
    this.el('stat-time').textContent = fmtTime(time);
    this.el('stat-deaths').textContent = String(deaths);
    this.show('spread');
  }

  lessonComplete({ time, deaths, seals, sealsMax, vial }) {
    this.el('spread-complete-title').textContent = 'The Lesson Ends';
    this.el('spread-complete-sub').textContent = 'Tutorial · every mark learned';
    this.el('stat-seals').textContent = `${seals} / ${sealsMax}`;
    this.el('stat-vial').textContent = vial ? 'found' : 'missed';
    this.el('stat-time').textContent = fmtTime(time);
    this.el('stat-deaths').textContent = String(deaths);
    const next = this.el('btn-next-spread');
    if (next) { next.textContent = 'Enter the Folio'; next.dataset.action = 'tutorial-done'; }
    this.show('spread');
  }

  chapterComplete({ chapter, roman, seals, sealsMax, vials, vialsMax, last, medal }) {
    this.el('chapter-complete-roman').textContent = roman;
    this.el('chapter-complete-name').textContent = chapter.name;
    this.el('chapter-complete-blurb').textContent = chapter.blurb || '';
    this.el('chapter-complete-stats').textContent = `${seals}/${sealsMax} seals · ${vials}/${vialsMax} vials${medal ? ' · ✦ Master Illuminator (no assists, under par)' : ''}`;
    this.el('btn-next-chapter').textContent = last ? 'Close the Folio' : 'Turn to the Next Chapter';
    this.show('chapter');
  }

  gameComplete({ seals, maxSeals, vials, maxVials, time, deaths }) {
    this.el('final-stats').innerHTML = `
      <div><b>${seals}/${maxSeals}</b><span>seals</span></div>
      <div><b>${vials}/${maxVials}</b><span>vials</span></div>
      <div><b>${fmtTime(time)}</b><span>time</span></div>
      <div><b>${deaths}</b><span>ribbons lost</span></div>
      <div><b>${Object.keys(CHAPTERS.reduce((o, c) => { for (const s of c.spreads) o[s.id] = 1; return o; }, {})).length}</b><span>spreads</span></div>
      <div><b>FINIS</b><span>the folio is unbound</span></div>`;
    this.show('complete');
  }

  setSettings(s) {
    const set = (id, v) => { const e = this.el(`set-${id}`); if (e) { if (e.type === 'checkbox') e.checked = !!v; else e.value = v; } };
    set('master', s.master); set('music', s.music); set('sfx', s.sfx); set('mute', s.mute);
    set('shake', s.screenShake); set('motion', s.reduceMotion); set('colorblind', s.colorblind);
    set('pips', s.extraPips); set('invincible', s.invincible); set('hints', s.hints); set('fold', s.foldMode);
    set('speed', s.gameSpeed ?? 1); set('imprint', s.imprintLong); set('crease', s.creaseGuide !== false); set('playtest', s.playtestLog !== false);
    this.updateOutputs(s);
  }
  readSettings() {
    const get = (id) => this.el(`set-${id}`);
    return {
      master: Number(get('master').value), music: Number(get('music').value), sfx: Number(get('sfx').value),
      mute: get('mute').checked, screenShake: get('shake').checked, reduceMotion: get('motion').checked,
      colorblind: get('colorblind').checked, extraPips: get('pips').checked, invincible: get('invincible').checked,
      hints: get('hints').checked, foldMode: get('fold').value,
      gameSpeed: Number(get('speed')?.value ?? 1), imprintLong: get('imprint')?.checked ?? false,
      creaseGuide: get('crease')?.checked ?? true, playtestLog: get('playtest')?.checked ?? true,
    };
  }
  updateOutputs(s) {
    for (const id of ['master', 'music', 'sfx']) { const o = this.el(`out-${id}`); if (o) o.textContent = `${Math.round((s[id] ?? 0) * 100)}%`; }
    const sp = this.el('out-speed'); if (sp) sp.textContent = `${Math.round((s.gameSpeed ?? 1) * 100)}%`;
  }

  setHud(world, chapter, spread, elapsed, spreadIndex, spreadTotal) {
    const cidx = CHAPTERS.indexOf(chapter);
    this.el('hud-chapter').textContent = chapter.tutorial ? 'Tutorial' : cidx >= 0 ? `Chapter ${ROMAN[cidx] || ''} · ${chapter.name}` : chapter.name;
    this.el('hud-spread').textContent = `${spread.id} · ${spread.title}  (${spreadIndex + 1}/${spreadTotal})`;
    const sealsMax = spreadSealCount(spread), vialsMax = spreadVialCount(spread);
    this.el('hud-seals').textContent = `${world.sealsTaken}/${sealsMax}`;
    this.el('hud-vials').textContent = `${world.vialTaken ? 1 : 0}/${vialsMax}`;
    this.el('hud-time').textContent = fmtTime(elapsed);
    const max = world.maxPips(), pips = Math.max(0, world.player.pips);
    const box = this.el('hud-pips');
    if (box.childElementCount !== max) { box.innerHTML = ''; for (let i = 0; i < max; i++) box.appendChild(document.createElement('i')); }
    [...box.children].forEach((el, i) => { el.className = `pip${i < pips ? '' : ' spent'}`; });
    const boss = world.boss;
    const bossBox = this.el('hud-boss');
    if (boss && !boss.defeated) {
      bossBox.classList.remove('hidden');
      this.el('boss-name').textContent = { chimera: 'The Chimera of Misprints', leviathan: 'Leviathan of the Uncharted Edge', wraith: 'The Pumice Wraith', swarm: 'The Binding of the Codex' }[boss.kind] || 'Boss';
      this.el('boss-fill').style.width = `${Math.round((boss.progress || 0) * 100)}%`;
    } else bossBox.classList.add('hidden');
  }

  note(note, open) {
    const box = this.el('note-box');
    if (!note) { box.classList.add('hidden'); return; }
    box.classList.remove('hidden');
    this.el('note-who').textContent = note.who || 'Sir Cochlea';
    this.el('note-text').textContent = open ? note.text : 'Tap G to read this note.';
    const key = box.querySelector('.note-key');
    if (key) key.innerHTML = open ? 'tap <kbd>G</kbd> to close' : 'tap <kbd>G</kbd> to read';
  }

  hint(text) {
    const h = this.el('hud-hint');
    if (!text) { h.classList.add('hidden'); return; }
    h.classList.remove('hidden');
    h.innerHTML = text;
  }

  pauseStats(text) { this.el('pause-stats').textContent = text; }
  pauseSpread(text) { this.el('pause-spread').textContent = text; }

  applyComfort(settings) {
    document.body.classList.toggle('reduce-motion', !!settings.reduceMotion);
    document.body.classList.toggle('colorblind', !!settings.colorblind);
  }
}

export function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
