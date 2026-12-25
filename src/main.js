// Boot, fixed-step loop, session flow and the bridge between simulation, renderer, audio and UI.
import { STEP } from './core/config.js';
import { Input, ScriptedInput, DEFAULT_BINDINGS } from './core/input.js';
import { CUTSCENES, scenesForSpread } from './story/cutscenes.js';
import { loadPlaytest, fetchRemotePlaytest, savePlaytest, resetPlaytest, recordAttempt, playtestTotals, playtestMarkdown, fmtPlay } from './game/playtest.js';
import { APOCRYPHA, APOCRYPHA_CHAPTER, APOCRYPHA_REQUIREMENT } from './levels/apocrypha.js';
import { World } from './world/world.js';
import { Renderer } from './render/renderer.js';
import { AudioEngine } from './audio/audio.js';
import { UI, fmtTime } from './ui/ui.js';
import { CHAPTERS, ROMAN } from './game/chapters.js';
import { TUTORIAL_CHAPTER } from './levels/tutorial.js';
import {
  loadSave, writeSave, clearSave, recordSpread, firstPlayableSpread,
  totalCollected, spreadSealCount, spreadVialCount, fetchRemoteSave, migrateSave,
} from './game/save.js';

class Game {
  constructor() {
    this.save = loadSave();
    this.audio = new AudioEngine();
    this.audio.apply(this.save.settings);
    this.canvas = document.getElementById('game');
    this.renderer = new Renderer(this.canvas);
    this.input = new Input({ ...DEFAULT_BINDINGS, ...(this.save.bindings || {}) });
    this.remapping = null;
    this.input.attach(window);
    this.ui = new UI({ onAction: (a, b) => this.action(a, b), onSettings: (s) => this.applySettings(s) });
    this.state = 'title'; this.world = null; this.chapter = CHAPTERS[0]; this.spread = CHAPTERS[0].spreads[0];
    this.ci = 0; this.si = 0; this.elapsed = 0; this.deaths = 0; this.acc = 0;
    this.last = performance.now(); this.newGameArmed = 0; this.returnScreen = 'title';
    this.audioReady = false; this.controlsT = 0; this.noteOpen = false; this.noteRef = null; this.tutorial = false;
    this.cut = null; this.cutAcc = 0; this.idleInput = new ScriptedInput(); this.apocrypha = false;
    this.playtest = loadPlaytest();
    this.syncRemote();
    this.ui.applyComfort(this.save.settings);
    this.ui.setSettings(this.save.settings);
    this.ui.titleProgress(this.save);
    this.ui.refreshRemapLabels(this.input.bindings);
    this.ui.show('title');
    this.ui.hud(false);
    const wake = () => this.wake();
    window.addEventListener('pointerdown', wake);
    window.addEventListener('keydown', wake);
    window.addEventListener('resize', () => this.renderer.resize());
    window.addEventListener('beforeunload', () => writeSave(this.save));
    document.addEventListener('visibilitychange', () => { if (document.hidden && this.state === 'play') this.pause(); });
    window.addEventListener('keydown', (e) => this.menuKey(e));
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  async syncRemote() {
    // Temporary playtest build: prefer the file-backed save/playtest in <personal folder>/.rubric-folio
    // when it is newer than the browser copy (so progress survives across browsers/reloads).
    try {
      const [rs, rp] = await Promise.all([fetchRemoteSave(), fetchRemotePlaytest()]);
      if (rs && (rs.updatedAt || 0) > (this.save.updatedAt || 0)) {
        this.save = migrateSave(rs);
        this.ui.setSettings(this.save.settings); this.ui.applyComfort(this.save.settings);
        this.ui.titleProgress(this.save);
        if (this.state === 'title') this.ui.show('title');
      } else if ((this.save.updatedAt || 0) > (rs?.updatedAt || 0)) writeSave(this.save);
      if (rp && (rp.updatedAt || 0) > (this.playtest.updatedAt || 0)) this.playtest = { ...this.playtest, ...rp, entries: rp.entries || {} };
    } catch {}
  }

  spreadOrder(id) {
    const flat = CHAPTERS.flatMap((c) => c.spreads);
    const i = flat.findIndex((s) => s.id === id);
    return i < 0 ? 999 : i;
  }

  /** Add the current attempt (or completed run) to the temporary playtest log. */
  recordPlaytest(completed) {
    if (this.save.settings.playtestLog === false) return;
    if (!this.world || !this.spread || this.tutorial || this.apocrypha) return;
    if (this.world._ptRecorded) return;
    this.world._ptRecorded = true;
    recordAttempt(this.playtest, {
      id: this.spread.id, title: this.spread.title, chapter: this.chapter.name,
      order: this.spreadOrder(this.spread.id), seconds: this.elapsed, deaths: this.world.deaths || 0, completed,
    });
    savePlaytest(this.playtest);
  }

  finishPlaytest() {
    this.recordPlaytest(false);
    this.playtest.finishedAt = Date.now(); this.playtest.exported = true;
    savePlaytest(this.playtest, true);
    const md = playtestMarkdown(this.playtest);
    this.lastPlaytestMd = md;
    try {
      const blob = new Blob([md], { type: 'text/markdown' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'rubric-playtest-report.md';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } catch {}
    this.ui.toast('Playtest report saved to ~/.rubric-folio/playtest.md (and downloaded).', 4200);
    this.openChapters();
  }

  wake() {
    this.audio.init();
    this.audio.resume();
    this.audio.apply(this.save.settings);
    if (!this.audioReady) {
      this.audioReady = true;
      const ch = this.state === 'play' || this.state === 'paused' || this.state === 'intro' ? this.chapter.number : 8;
      this.audio.startMusic(ch);
    }
  }

  worldSettings() {
    const s = this.save.settings;
    return {
      screenShake: s.screenShake, reduceMotion: s.reduceMotion, colorblind: s.colorblind,
      extraPips: s.extraPips, invincible: s.invincible, foldMode: s.foldMode, imprintMult: s.imprintLong ? 2 : 1, creaseGuide: s.creaseGuide !== false,
    };
  }

  createWorld() {
    this.world = new World(this.spread, {
      abilities: this.spread.abilities,
      settings: this.worldSettings(),
      listener: (name, data) => this.onEvent(name, data),
    });
    this.elapsed = 0;
    this.deaths = 0;
    this.world._ptRecorded = false;
  }

  showIntro(ci, si) {
    this.tutorial = false;
    this.ci = ci; this.si = si;
    this.chapter = CHAPTERS[ci]; this.spread = this.chapter.spreads[si];
    this.state = 'intro';
    this.ui.hideToast();
    this.ui.intro({ chapter: this.chapter, spread: this.spread, roman: ROMAN[ci], note: this.spread.note });
    this.ui.hud(false);
    this.ui.pageTurn();
    this.audio.startMusic(this.chapter.number);
    this.audio.duck(false);
    this.audio.sfx('page');
  }

  showTutorialIntro() {
    this.tutorial = true;
    this.chapter = TUTORIAL_CHAPTER; this.spread = TUTORIAL_CHAPTER.spreads[0];
    this.ci = 0; this.si = 0; this.state = 'intro';
    this.ui.hideToast();
    this.ui.intro({ chapter: this.chapter, spread: this.spread, roman: '', note: this.spread.note });
    this.ui.hud(false);
    this.ui.pageTurn();
    this.audio.startMusic(1);
    this.audio.duck(false);
    this.audio.sfx('page');
  }

  beginSpread() {
    if (!this.tutorial && !this.apocrypha) {
      const queue = scenesForSpread(this.save, this.ci, this.si, this.spread);
      if (queue.length) { this.startCutsceneQueue(queue); return; }
    }
    this.beginSpreadPlay();
  }

  beginSpreadPlay() {
    this.createWorld();
    this.state = 'play';
    this.ui.show('play');
    this.ui.hud(true);
    this.audio.duck(false);
    this.audio.startMusic(this.chapter.number);
    this.controlsT = 0;
    document.getElementById('hud-controls').classList.remove('hidden');
    this.ui.hint('');
    this.ui.note(null);
    this.noteOpen = false; this.noteRef = null;
    this.ui.pageTurn();
  }

  // ---------------------------------------------------------- cutscenes
  startCutsceneQueue(ids) {
    this.cut = { queue: [...ids], qi: 0, id: null, scene: null, step: 0, stepData: null, chars: 0, promptT: 0, target: { ci: this.ci, si: this.si } };
    this.cutAcc = 0;
    this.loadScene(ids[0]);
  }

  loadScene(id) {
    const scene = CUTSCENES[id];
    if (!scene) { this.endCutscenes(); return; }
    this.cut.id = id; this.cut.scene = scene; this.cut.step = 0;
    if (!this.save.seenCutscenes) this.save.seenCutscenes = {};
    this.save.seenCutscenes[id] = 1; writeSave(this.save);
    const [ci, si] = scene.anchor;
    this.ci = ci; this.si = si; this.chapter = CHAPTERS[ci]; this.spread = this.chapter.spreads[si];
    this.tutorial = false;
    this.createWorld();
    this.world.settings.invincible = true; // staging is safe; story first
    this.state = 'cutscene';
    this.ui.show('play'); this.ui.hud(false); this.ui.hideToast();
    this.ui.cutscene(true);
    this.audio.duck(true);
    this.enterStep(0);
  }

  endCutscenes() {
    const t = this.cut?.target || { ci: this.ci, si: this.si };
    this.cut = null;
    this.ui.cutscene(false);
    this.audio.duck(false);
    this.ci = t.ci; this.si = t.si;
    this.chapter = CHAPTERS[this.ci]; this.spread = this.chapter.spreads[this.si];
    this.beginSpreadPlay();
  }

  skipCutscenes() {
    if (!this.cut) return;
    for (const id of this.cut.queue) { if (!this.save.seenCutscenes) this.save.seenCutscenes = {}; this.save.seenCutscenes[id] = 1; }
    writeSave(this.save);
    this.audio.sfx('page');
    this.endCutscenes();
  }

  setGuest(step) {
    const w = this.world, p = w.player;
    if (!('guest' in step)) return; // actor persists across steps unless restaged/cleared
    if (!step.guest) { w.guest = null; return; }
    const at = step.at || 'right';
    let x = p.x + 95, y = p.y + 13;
    if (at === 'left') x = p.x - 95;
    else if (at === 'trapped') {
      x = Math.min(w.pxW - 80, p.x + 300);
      y = y; // scan down to the first solid surface so the guest is staged visibly
      for (let gy = 32; gy < w.pxH; gy += 8) { if (w.solidAtPx(x, gy)) { y = gy; break; } }
    }
    else if (at === 'above') { x = step.guest === 'hand' ? p.x + 120 : p.x + 170; y = step.guest === 'hand' ? 130 : 120; }
    x = Math.max(60, Math.min(w.pxW - 60, x));
    w.guest = { kind: step.guest, x, y, at, pose: at === 'trapped' ? 'trapped' : 'free', flooded: 0, seed: Math.random() * 6 };
  }

  followGuest() {
    const w = this.world, g = w?.guest, p = w?.player;
    if (!g || !p || g.at === 'above' || g.at === 'trapped') return;
    const dx = g.at === 'left' ? -95 : 95;
    g.x = Math.max(60, Math.min(w.pxW - 60, p.x + dx));
    if (g.at !== 'above') g.y = p.y + 13;
  }

  doAct(act) {
    const w = this.world, p = w.player;
    if (!act || !w) return;
    if (act === 'freeCochlea' && w.guest) {
      w.guest.pose = 'free';
      w.fx.burst(w.guest.x, w.guest.y - 20, 16, { color: '#7fb069', speed: 130, grav: 160 });
      w.fx.addShake(2);
    } else if (act === 'shake') w.fx.addShake(7);
    else if (act === 'tear') w.fx.burst(p.x, p.y - 30, 10, { color: '#e63222', speed: 40, grav: 320, life: 0.9 });
    else if (act === 'floodWraith') {
      if (w.guest) { w.guest.flooded = 1; w.fx.burst(w.guest.x, w.guest.y - 40, 30, { color: '#e63222', speed: 200, grav: 60, life: 1.2 }); }
      w.fx.addShake(3);
    } else if (act === 'stampHeart') {
      w.heartStamp = { x: p.x, y: p.y + 13 };
      w.fx.burst(p.x, p.y, 26, { color: '#e63222', speed: 170, grav: 80, life: 1.1 });
      w.fx.burst(p.x, p.y, 16, { color: '#ffd24a', speed: 220, grav: 40, life: 1.3 });
    } else if (act === 'stitch') {
      for (let i = 0; i < 3; i++) w.fx.burst(p.x + (i - 1) * 46, p.y - 10 - i * 12, 14, { color: '#ffd24a', speed: 160, grav: 30, life: 1 });
      w.fx.addShake(3);
    }
  }

  promptHint(a) {
    const names = { jump: 'Space', nib: 'X', blot: 'V', fold: 'F', dive: 'Shift', move: '← →' };
    return `Your turn — [${names[a] || a}] ❯`;
  }

  enterStep(i) {
    const step = this.cut.scene.steps[i];
    this.cut.step = i; this.cut.stepData = step; this.cut.chars = 0; this.cut.promptT = 0;
    this.setGuest(step);
    if (step.sfx) this.audio.sfx(step.sfx);
    else if (/Cochlea|Rubric/.test(step.who || '')) this.audio.sfx('chirp');
    if (step.act && !step.prompt) this.doAct(step.act);
    if (step.fx) this.doAct(step.fx);
    this.ui.cutsceneLine(step.who, '', step.prompt ? this.promptHint(step.prompt) : 'Space / X ❯');
  }

  advanceCutscene() {
    if (!this.cut || this.state !== 'cutscene') return;
    const step = this.cut.stepData;
    if (step?.prompt) return; // interactive beats complete by doing, not advancing
    if (this.cut.chars < step.text.length) { this.cut.chars = step.text.length; return; }
    this.nextStep();
  }

  nextStep() {
    if (!this.cut) return;
    const step = this.cut.stepData;
    if (step?.act && step?.prompt) this.doAct(step.act);
    const n = this.cut.step + 1;
    if (n < this.cut.scene.steps.length) { this.enterStep(n); return; }
    this.cut.qi++;
    const nextId = this.cut.queue[this.cut.qi];
    if (nextId) this.loadScene(nextId);
    else this.endCutscenes();
  }

  cutsceneStep(dt) {
    if (!this.cut || !this.world) return;
    const step = this.cut.stepData;
    // Typewriter (instant under reduced motion).
    const speed = this.save.settings.reduceMotion ? 1e9 : 52;
    const before = Math.floor(this.cut.chars);
    this.cut.chars = Math.min(step.text.length, this.cut.chars + dt * speed);
    const now = Math.floor(this.cut.chars);
    if (now !== before && now % 5 === 0) this.audio.sfx('quill');
    this.ui.cutsceneLine(step.who, step.text.slice(0, now), step.prompt ? this.promptHint(step.prompt) : (now < step.text.length ? '' : 'Space / X ❯'));
    this.cut.promptT += dt;
    this.cutAcc += dt;
    while (this.cutAcc >= STEP) {
      this.cutAcc -= STEP;
      this.input.latch();
      if (step.prompt) {
        const a = step.prompt;
        let done = a === 'move' ? (this.input.down('left') || this.input.down('right')) : this.input.pressed(a);
        if (done && step.act === 'freeCochlea') {
          const g = this.world.guest, pp = this.world.player;
          done = !!g && Math.hypot(g.x - pp.x, g.y - pp.y) < 120;
        }
        this.idleInput.feed([]);
        this.world.update(STEP, this.input);
        this.followGuest();
        if (done && this.cut.promptT > 0.12) { this.nextStep(); return; }
      } else {
        if (this.input.pressed('jump') || this.input.pressed('nib') || this.input.pressed('confirm')) {
          this.advanceCutscene();
          if (!this.cut) return;
        }
        this.idleInput.feed([]);
        this.world.update(STEP, this.idleInput);
        this.followGuest();
      }
      if (!this.cut) return;
    }
  }

  finishSpread() {
    if (this.state !== 'play') return;
    if (this.tutorial) { this.finishTutorial(); return; }
    if (this.apocrypha) {
      this.apocrypha = false;
      this.save.apocryphaDone = true; writeSave(this.save);
      this.audio.sfx('exit'); this.ui.toast('✦ APOCRYPHA BEATEN — the rewritten surge is yours.', 4000);
      this.transition(() => this.openChapters());
      return;
    }
    const seals = this.world.sealsTaken, sealsMax = spreadSealCount(this.spread);
    const vial = this.world.vialTaken, vialMax = spreadVialCount(this.spread);
    recordSpread(this.save, this.chapter, this.spread, { seals, vial, time: this.elapsed, deaths: this.world.deaths });
    this.recordPlaytest(true);
    this.save.seenIntro = true;
    writeSave(this.save);
    this.state = 'spread';
    this.ui.spreadComplete({ spread: this.spread, seals, sealsMax, vial, vialMax, time: this.elapsed, deaths: this.world.deaths });
    this.ui.hud(false);
    this.audio.sfx('exit');
    this.audio.duck(true);
    this.ui.pageTurn();
  }

  finishTutorial() {
    this.state = 'spread';
    this.ui.lessonComplete({ time: this.elapsed, deaths: this.world.deaths, seals: this.world.sealsTaken, sealsMax: spreadSealCount(this.spread), vial: this.world.vialTaken });
    this.ui.hud(false);
    this.audio.sfx('exit');
    this.audio.duck(true);
    this.ui.pageTurn();
  }

  nextSpread() {
    if (this.si + 1 < this.chapter.spreads.length) this.transition(() => this.showIntro(this.ci, this.si + 1));
    else this.showChapterComplete();
  }

  showChapterComplete() {
    const ch = this.chapter;
    let seals = 0, maxSeals = 0, vials = 0, maxVials = 0;
    for (const s of ch.spreads) {
      const rec = this.save.completed[s.id];
      seals += rec?.seals || 0; vials += rec?.vial ? 1 : 0;
      maxSeals += spreadSealCount(s); maxVials += spreadVialCount(s);
    }
    const last = this.ci === CHAPTERS.length - 1;
    if (!Array.isArray(this.save.colophons)) this.save.colophons = [];
    const isColophonChapter = ch.number >= 1 && ch.number <= 7;
    const freshColophon = isColophonChapter && !this.save.colophons.includes(ch.number);
    if (freshColophon) this.save.colophons.push(ch.number);
    if (!Array.isArray(this.save.medals)) this.save.medals = [];
    let medal = false;
    const st = this.save.settings;
    if (isColophonChapter && !st.invincible && !st.extraPips && (st.gameSpeed || 1) >= 1) {
      const total = ch.spreads.reduce((s, x) => s + (this.save.completed[x.id]?.time || 0), 0);
      if (total > 0 && total <= ch.spreads.length * 25) {
        medal = true;
        if (!this.save.medals.includes(ch.number)) this.save.medals.push(ch.number);
      }
    }
    writeSave(this.save);
    this.state = 'chapter';
    this.ui.chapterComplete({ chapter: ch, roman: ROMAN[this.ci], seals, sealsMax: maxSeals, vials, vialsMax: maxVials, last, medal });
    this.ui.hud(false);
    this.audio.sfx('exit');
    this.audio.duck(true);
    this.ui.pageTurn();
    if (freshColophon) this.ui.toast('✦ Colophon restored to the binding spine!', 3200);
    this.ui.titleProgress(this.save);
    if (last) { this.save.finished = true; writeSave(this.save); }
  }

  nextChapter() {
    if (this.ci + 1 < CHAPTERS.length) this.transition(() => this.showIntro(this.ci + 1, 0));
    else this.showGameComplete();
  }

  showGameComplete() {
    this.save.finished = true; writeSave(this.save);
    const { seals, vials, maxSeals, maxVials } = totalCollected(this.save, CHAPTERS);
    const time = Object.values(this.save.completed).reduce((n, r) => n + (r.time || 0), 0);
    const deaths = Object.values(this.save.completed).reduce((n, r) => n + (r.deaths || 0), 0);
    this.state = 'complete';
    this.ui.gameComplete({ seals, maxSeals, vials, maxVials, time, deaths });
    this.ui.hud(false);
    this.audio.duck(false);
    this.audio.startMusic(8);
    this.audio.sfx('exit');
  }

  pause() {
    if (this.state !== 'play') return;
    this.input.latch();
    this.state = 'paused';
    this.ui.pauseSpread(`${this.spread.id} · ${this.spread.title}`);
    const sealsMax = spreadSealCount(this.spread), vialsMax = spreadVialCount(this.spread);
    this.ui.pauseStats(`${this.world.sealsTaken}/${sealsMax} seals · ${this.world.vialTaken ? 1 : 0}/${vialsMax} vials · ${fmtTime(this.elapsed)} · ${this.world.deaths} ribbons lost`);
    this.ui.show('pause');
    this.audio.duck(true);
    this.audio.sfx('ui');
  }

  resume() {
    if (this.state !== 'paused') return;
    this.input.latch();
    this.state = 'play';
    this.ui.show('play');
    this.audio.duck(false);
    this.audio.sfx('ui');
  }

  restartCheckpoint() {
    if (!this.world) return;
    this.world.respawn();
    this.state = 'play'; this.ui.show('play'); this.audio.duck(false);
    this.ui.toast('Returned to the last ribbon.');
  }

  restartSpread() {
    if (!this.spread) return;
    this.recordPlaytest(false);
    this.createWorld();
    this.state = 'play'; this.ui.show('play'); this.audio.duck(false);
    this.ui.toast('The spread begins again.');
  }

  openChapters() {
    this.state = 'chapters';
    this.ui.buildChapterGrid(this.save);
    this.ui.buildPlaytest(this.playtest, this.save.settings.playtestLog !== false);
    this.ui.show('chapters');
    this.ui.hud(false);
    this.audio.duck(false);
    this.audio.startMusic(8);
    this.audio.sfx('page');
  }

  openTitle() {
    this.tutorial = false;
    this.state = 'title';
    this.ui.titleProgress(this.save);
    this.ui.show('title');
    this.ui.hud(false);
    this.audio.duck(false);
    this.audio.startMusic(8);
  }

  openPanel(name) {
    this.returnScreen = this.state === 'paused' ? 'pause' : (this.state === 'play' ? 'pause' : (this.state === 'complete' ? 'complete' : (this.state === 'chapters' ? 'chapters' : 'title')));
    if (this.state === 'play') this.pause();
    this.state = 'menu';
    this.ui.setSettings(this.save.settings);
    this.ui.show(name);
    this.audio.duck(false);
    this.audio.sfx('ui');
  }

  back() {
    this.audio.sfx('ui');
    if (this.returnScreen === 'pause' && this.world) { this.state = 'paused'; this.ui.show('pause'); this.audio.duck(true); }
    else if (this.returnScreen === 'chapters') this.openChapters();
    else if (this.returnScreen === 'complete') { this.state = 'complete'; this.ui.show('complete'); }
    else this.openTitle();
  }

  async transition(fn) {
    await this.ui.fade(true, 180);
    fn();
    await this.ui.fade(false, 260);
  }

  action(name, el) {
    this.wake();
    if ((this.state === 'play' || this.state === 'paused') && ['chapters', 'title', 'pick-chapter', 'pick-spread', 'apocrypha', 'tutorial', 'replay-scene', 'replay-opening'].includes(name)) this.recordPlaytest(false);
    switch (name) {
      case 'continue': {
        const spot = firstPlayableSpread(this.save, CHAPTERS);
        if (spot) this.showIntro(spot.chapterIndex, spot.spreadIndex);
        else this.openChapters();
        break;
      }
      case 'new': {
        const now = Date.now();
        if (now - this.newGameArmed > 3200) {
          this.newGameArmed = now;
          this.ui.toast('Press New Game again to erase progress and begin anew.', 3000);
          break;
        }
        const settings = this.save.settings;
        this.save = clearSave(); this.save.settings = settings; this.save.seenIntro = true; writeSave(this.save);
        this.ui.titleProgress(this.save);
        this.showIntro(0, 0);
        break;
      }
      case 'tutorial': this.showTutorialIntro(); break;
      case 'tutorial-done': this.tutorial = false; this.transition(() => this.showIntro(0, 0)); break;
      case 'chapters': this.openChapters(); break;
      case 'settings': this.openPanel('settings'); break;
      case 'controls': this.openPanel('controls'); break;
      case 'credits': this.openPanel('credits'); break;
      case 'back': this.back(); break;
      case 'begin': this.beginSpread(); break;
      case 'remap': {
        this.remapping = el?.dataset?.remap;
        this.ui.toast(`Press a key for ${this.remapping}… (Esc cancels)`, 4000);
        break;
      }
      case 'replay-scene': {
        const scene = CUTSCENES[String(el)];
        if (scene) {
          const [ci, si] = scene.anchor;
          this.ci = ci; this.si = si; this.chapter = CHAPTERS[ci]; this.spread = this.chapter.spreads[si]; this.tutorial = false; this.apocrypha = false;
          this.startCutsceneQueue([String(el)]);
        }
        break;
      }
      case 'apocrypha': {
        const { seals } = totalCollected(this.save, CHAPTERS);
        if (seals < APOCRYPHA_REQUIREMENT) { this.ui.toast(`Apocrypha unlocks at ${APOCRYPHA_REQUIREMENT} seals (${seals} so far).`, 3000); break; }
        this.apocrypha = true; this.tutorial = false;
        this.chapter = APOCRYPHA_CHAPTER; this.spread = APOCRYPHA; this.ci = 0; this.si = 0;
        this.createWorld(); this.state = 'play'; this.ui.show('play'); this.ui.hud(true);
        this.audio.startMusic(5); this.ui.pageTurn();
        this.ui.toast('Apocrypha — the rewritten surge. Good luck, little blot.', 3000);
        break;
      }
      case 'finish-playtest': this.finishPlaytest(); break;
      case 'reset-playtest': {
        this.playtest = resetPlaytest(); this.playtest.startedAt = Date.now();
        savePlaytest(this.playtest, true);
        if (this.state === 'chapters') this.openChapters();
        this.ui.toast('Playtest log cleared.');
        break;
      }
      case 'download-playtest': {
        const md = playtestMarkdown(this.playtest);
        try {
          const blob = new Blob([md], { type: 'text/markdown' });
          const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'rubric-playtest-report.md';
          document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        } catch {}
        this.ui.toast('Report downloaded.');
        break;
      }
      case 'cut-skip': this.skipCutscenes(); break;
      case 'cut-advance': this.advanceCutscene(); break;
      case 'replay-opening': {
        this.ci = 0; this.si = 0; this.chapter = CHAPTERS[0]; this.spread = CHAPTERS[0].spreads[0]; this.tutorial = false;
        this.startCutsceneQueue(['prologue', 'rescue']);
        break;
      }
      case 'resume': this.resume(); break;
      case 'restart-checkpoint': this.restartCheckpoint(); break;
      case 'restart-spread': this.restartSpread(); break;
      case 'next-spread': this.nextSpread(); break;
      case 'retry-spread': this.restartSpread(); break;
      case 'next-chapter': this.nextChapter(); break;
      case 'pick-chapter': {
        const ci = Number(el);
        const ch = CHAPTERS[ci];
        let si = ch.spreads.findIndex((s) => !this.save.completed[s.id]);
        if (si < 0) si = 0;
        this.showIntro(ci, si);
        break;
      }
      case 'pick-spread': {
        const { ci, si } = el;
        this.showIntro(ci, si);
        break;
      }
      case 'title': this.openTitle(); break;
      case 'reset-progress': {
        const now = Date.now();
        if (now - this.newGameArmed > 3200) { this.newGameArmed = now; this.ui.toast('Press Erase again to wipe the folio.', 3000); break; }
        const settings = this.save.settings;
        this.save = clearSave(); this.save.settings = settings; writeSave(this.save);
        this.ui.titleProgress(this.save); this.ui.setSettings(this.save.settings);
        this.ui.toast('The folio is blank again.');
        break;
      }
      default: break;
    }
  }

  applySettings(next) {
    this.save.settings = { ...this.save.settings, ...next };
    writeSave(this.save);
    this.audio.apply(this.save.settings);
    this.audio.duck(this.state === 'paused');
    this.ui.applyComfort(this.save.settings);
    this.ui.updateOutputs(this.save.settings);
    if (this.world) this.world.settings = { ...this.world.settings, ...this.worldSettings() };
    if (this.state === 'chapters') this.ui.buildPlaytest(this.playtest, this.save.settings.playtestLog !== false);
  }

  menuKey(e) {
    if (this.remapping) {
      e.preventDefault();
      const action = this.remapping; this.remapping = null;
      if (e.code !== 'Escape') {
        if (!this.save.bindings) this.save.bindings = {};
        this.save.bindings[action] = [e.code];
        writeSave(this.save);
        this.input.setBinding(action, [e.code]);
        this.ui.toast(`${action} → ${e.code.replace('Key', '').replace('Arrow', '')}`);
      } else this.ui.toast('Rebind cancelled.');
      this.ui.refreshRemapLabels?.(this.input.bindings);
      return;
    }
    if (this.state === 'cutscene' && e.code === 'Escape') { this.skipCutscenes(); e.preventDefault(); return; }
    if (this.state === 'cutscene' && e.code === 'Enter') { this.advanceCutscene(); e.preventDefault(); return; }
    if (e.code === 'Escape') {
      if (this.state === 'paused') { this.resume(); e.preventDefault(); }
      else if (this.state === 'menu') { this.back(); e.preventDefault(); }
      else if (this.state === 'chapters' || this.state === 'intro') { this.openChapters(); e.preventDefault(); }
    } else if (e.code === 'Enter' && this.state !== 'play') {
      if (this.state === 'title') { this.action('continue'); e.preventDefault(); }
      else if (this.state === 'intro') { this.beginSpread(); e.preventDefault(); }
      else if (this.state === 'spread') { this.nextSpread(); e.preventDefault(); }
      else if (this.state === 'chapter') { this.nextChapter(); e.preventDefault(); }
      else if (this.state === 'paused') { this.resume(); e.preventDefault(); }
    }
  }

  onEvent(name, data) {
    const map = {
      jump: 'jump', walljump: 'walljump', land: 'land', dive: 'dive', burst: 'burst', surface: 'dive',
      splash: 'blot', slam: 'blot', nib: 'nib', clang: 'clang', pogo: 'pogo', bounce: 'bounce',
      snip: 'snip', bell: 'bell', snipe: 'snipe', enemyDown: 'snipe', seal: 'seal', vial: 'vial',
      checkpoint: 'checkpoint', exit: 'exit', bossHit: 'bossHit', bossPart: 'bossHit', bossDown: 'bossDown',
      unlock: 'unlock', foldStart: 'fold', sweep: 'fold', folded: 'thwack', flat: 'thwackUp',
      thwack: 'thwack', thwackUp: 'thwackUp', jam: 'jam', squirt: 'squirt', stamp: 'seal',
      pin: 'pin', recall: 'recall', pinDenied: 'ui', vault: 'burst', die: 'death', respawn: 'respawn',
      wraithPhase: 'roar', singeWarn: 'singeWarn', singeBurn: 'singeBurn', roar: 'roar',
      noteShot: 'noteShot', quill: 'quill', scrape: 'scrape', colophon: 'seal', crumbleWarn: 'crumbleWarn', crumble: 'crumble',
    };
    if (map[name]) this.audio.sfx(map[name]);
    if (name === 'die') { this.deaths++; this.ui.toast('The page drinks you back…', 1200); }
    else if (name === 'checkpoint') this.ui.toast('Ribbon set.');
    else if (name === 'seal') this.ui.toast('Gold-Leaf Seal found.');
    else if (name === 'vial') this.ui.toast('Pigment Vial found.');
    else if (name === 'bossPart') this.ui.toast('A seal breaks.');
    else if (name === 'bossDown') this.ui.toast('The boss is undone. The exit opens.');
    else if (name === 'unlock') this.ui.toast('The page-corner exit is open.');
    else if (name === 'colophon') this.ui.toast('A signature anchor is lit.');
    else if (name === 'wraithPhase') this.ui.toast('The crease turns. Keep your footing.');
    else if (name === 'singeWarn') this.ui.toast('The fold is burning!');
    else if (name === 'singeBurn') this.ui.toast('The fold burns out.');
    else if (name === 'jam') this.ui.toast('The page jams — no room to fold.');
    else if (name === 'pinDenied') this.ui.toast('No wax pin to spare.');
    else if (name === 'stamp') this.ui.toast('Wet ink leaves an imprint.');
  }

  step(dt) {
    this.acc += dt;
    let guard = 0;
    while (this.acc >= STEP && guard++ < 16) {
      this.input.latch();
      if (this.state !== 'play') { this.acc = 0; return; }
      if (this.input.pressed('pause')) { this.acc = 0; this.pause(); return; }
      if (this.input.pressed('restart')) this.world.respawn();
      if (this.input.pressed('peek') && this.world.activeNote) this.noteOpen = !this.noteOpen;
      this.world.update(STEP, this.input);
      this.elapsed += STEP;
      this.acc -= STEP;
      if (this.world.completed) { this.acc = 0; this.finishSpread(); return; }
    }
    this.ui.setHud(this.world, this.chapter, this.spread, this.elapsed, this.si, this.chapter.spreads.length);
    this.updateHints();
  }

  updateHints() {
    const w = this.world, p = w.player;
    if (w.activeNote) {
      if (this.noteRef !== w.activeNote) { this.noteRef = w.activeNote; this.noteOpen = false; }
      if (this.noteOpen) { this.ui.note(w.activeNote, true); this.ui.hint(''); }
      else { this.ui.note(w.activeNote, false); this.ui.hint(''); }
      return;
    }
    this.noteRef = null; this.noteOpen = false;
    this.ui.note(null);
    if (!this.save.settings.hints) { this.ui.hint(''); return; }
    this.controlsT += STEP;
    if (this.controlsT > 14) document.getElementById('hud-controls').classList.add('hidden');
    let text = '';
    if (this.controlsT < 7) text = this.spreadHint();
    else if (w.locked && w.boss && !w.boss.defeated) text = 'Break every seal to open the page-corner exit.';
    else if (p.state === 'dive') text = 'Release <kbd>Shift</kbd> to Ink-Burst.';
    else if (w.ink.hasPx(p.x, p.y)) text = 'Hold <kbd>Shift</kbd> to Ink-Dive.';
    else if (w.def.surge) text = 'The surge is rising — climb!';
    else if (w.abilities.fold && w.fold.state === 'flat') text = 'Press <kbd>F</kbd> to fold the page along the crease.';
    else if (w.fold.state === 'folded') text = 'Press <kbd>F</kbd> to unfold. <kbd>Q</kbd> pins lifted planks.';
    this.ui.hint(text);
  }

  spreadHint() {
    if (this.tutorial) return 'Tutorial · tap <kbd>G</kbd> to read notes · <kbd>F</kbd> fold · <kbd>Q</kbd> pin · <kbd>Shift</kbd> dive · <kbd>X</kbd> nib · <kbd>V</kbd> blot';
    switch (this.chapter.number) {
      case 1: return 'Move <kbd>←</kbd><kbd>→</kbd> · <kbd>Space</kbd> jump (hold for height) · <kbd>X</kbd> nib · <kbd>F</kbd> fold';
      case 2: return 'Hold <kbd>Shift</kbd> in wet ink to dive; release to burst. Pogo shells with a downward <kbd>X</kbd>.';
      case 3: return 'Fold <kbd>F</kbd> to swing the mirror into reach. <kbd>Q</kbd> pins a lifted plank to your side.';
      case 4: return 'A diagonal crease turns a wall into a road. Watch the wind-rose.';
      case 5: return 'Gold leaf multiplies an Ink-Burst. Ride the volvelles and climb the clock.';
      case 6: return 'Fold to make the Under-Script solid. The erased lines still hold.';
      case 7: return this.world?.def?.surge ? 'Char bites. Climb before the surge reaches the binding table.' : 'The crease is burning. Cross before it opens.';
      default: return 'Walk, little blot. The book is yours.';
    }
  }

  loop(now) {
    const rawDt = Math.min(0.05, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    this.input.pollGamepad();
    const speed = Math.max(0.5, Math.min(1.5, this.save.settings.gameSpeed || 1));
    const dt = rawDt * speed;
    if (this.state === 'play') this.step(dt);
    else if (this.state === 'cutscene') this.cutsceneStep(dt);
    if (this.world && this.audioReady) {
      const p = this.world.player;
      this.audio.setFilter(p?.state === 'dive' ? 'dive' : this.world.fold?.active ? 'folded' : 'normal');
    }
    if (this.world && (this.state === 'play' || this.state === 'paused' || this.state === 'spread' || this.state === 'chapter' || this.state === 'cutscene')) {
      this.renderer.render(this.world, { state: this.state }, dt);
    } else {
      this.renderer.renderMenu(dt);
    }
    requestAnimationFrame(this.loop);
  }
}

const boot = () => { if (!window.__rubric) window.__rubric = new Game(); };
if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', boot); else boot();
