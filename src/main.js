// Boot, fixed-step loop, session flow and the bridge between simulation, renderer, audio and UI.
import { STEP } from './core/config.js';
import { Input } from './core/input.js';
import { World } from './world/world.js';
import { Renderer } from './render/renderer.js';
import { AudioEngine } from './audio/audio.js';
import { UI, fmtTime } from './ui/ui.js';
import { CHAPTERS, ROMAN } from './game/chapters.js';
import { TUTORIAL_CHAPTER } from './levels/tutorial.js';
import {
  loadSave, writeSave, clearSave, recordSpread, firstPlayableSpread,
  totalCollected, spreadSealCount, spreadVialCount,
} from './game/save.js';

class Game {
  constructor() {
    this.save = loadSave();
    this.audio = new AudioEngine();
    this.audio.apply(this.save.settings);
    this.canvas = document.getElementById('game');
    this.renderer = new Renderer(this.canvas);
    this.input = new Input();
    this.input.attach(window);
    this.ui = new UI({ onAction: (a, b) => this.action(a, b), onSettings: (s) => this.applySettings(s) });
    this.state = 'title'; this.world = null; this.chapter = CHAPTERS[0]; this.spread = CHAPTERS[0].spreads[0];
    this.ci = 0; this.si = 0; this.elapsed = 0; this.deaths = 0; this.acc = 0;
    this.last = performance.now(); this.newGameArmed = 0; this.returnScreen = 'title';
    this.audioReady = false; this.controlsT = 0; this.noteOpen = false; this.noteRef = null; this.tutorial = false;
    this.ui.applyComfort(this.save.settings);
    this.ui.setSettings(this.save.settings);
    this.ui.titleProgress(this.save);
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
      extraPips: s.extraPips, invincible: s.invincible, foldMode: s.foldMode, imprintMult: 1,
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

  finishSpread() {
    if (this.state !== 'play') return;
    if (this.tutorial) { this.finishTutorial(); return; }
    const seals = this.world.sealsTaken, sealsMax = spreadSealCount(this.spread);
    const vial = this.world.vialTaken, vialMax = spreadVialCount(this.spread);
    recordSpread(this.save, this.chapter, this.spread, { seals, vial, time: this.elapsed, deaths: this.world.deaths });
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
    this.state = 'chapter';
    this.ui.chapterComplete({ chapter: ch, roman: ROMAN[this.ci], seals, sealsMax: maxSeals, vials, vialsMax: maxVials, last });
    this.ui.hud(false);
    this.audio.sfx('exit');
    this.audio.duck(true);
    this.ui.pageTurn();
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
    this.createWorld();
    this.state = 'play'; this.ui.show('play'); this.audio.duck(false);
    this.ui.toast('The spread begins again.');
  }

  openChapters() {
    this.state = 'chapters';
    this.ui.buildChapterGrid(this.save);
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
  }

  menuKey(e) {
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
      noteShot: 'noteShot', quill: 'quill', scrape: 'scrape', colophon: 'seal',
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
    const dt = Math.min(0.05, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    if (this.state === 'play') this.step(dt);
    if (this.world && (this.state === 'play' || this.state === 'paused' || this.state === 'spread' || this.state === 'chapter')) {
      this.renderer.render(this.world, { state: this.state }, dt);
    } else {
      this.renderer.renderMenu(dt);
    }
    requestAnimationFrame(this.loop);
  }
}

const boot = () => { if (!window.__rubric) window.__rubric = new Game(); };
if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', boot); else boot();
