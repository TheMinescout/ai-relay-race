// Procedural Web Audio: all music and effects are synthesised, no samples or external files.
const THEMES = {
  1: { root: 146.83, scale: [0, 2, 3, 5, 7, 8, 10], chords: [[0, 3, 7], [5, 8, 12], [3, 7, 10], [7, 10, 14]], bpm: 72, wave: 'triangle', pluck: 0.055, pad: 0.035 },
  2: { root: 196.00, scale: [0, 2, 4, 7, 9], chords: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]], bpm: 96, wave: 'triangle', pluck: 0.06, pad: 0.03 },
  3: { root: 220.00, scale: [0, 2, 3, 5, 7, 8, 10], chords: [[0, 3, 7], [5, 8, 12], [8, 12, 15], [3, 7, 10]], bpm: 84, wave: 'sine', pluck: 0.055, pad: 0.04 },
  4: { root: 164.81, scale: [0, 2, 3, 5, 7, 8, 10], chords: [[0, 3, 7], [3, 7, 10], [5, 8, 12], [7, 10, 14]], bpm: 66, wave: 'triangle', pluck: 0.05, pad: 0.045 },
  5: { root: 277.18, scale: [0, 2, 3, 5, 7, 8, 11], chords: [[0, 3, 7], [5, 8, 12], [7, 10, 14], [0, 3, 10]], bpm: 60, wave: 'sine', pluck: 0.05, pad: 0.04, tick: true },
  6: { root: 174.61, scale: [0, 1, 3, 5, 6, 8, 10], chords: [[0, 3, 7], [1, 5, 8], [3, 7, 10], [0, 3, 6]], bpm: 56, wave: 'sine', pluck: 0.045, pad: 0.04 },
  7: { root: 146.83, scale: [0, 1, 3, 5, 6, 8, 10], chords: [[0, 3, 7], [1, 5, 8], [5, 8, 12], [0, 3, 6]], bpm: 100, wave: 'sawtooth', pluck: 0.045, pad: 0.03, tick: true, drone: true },
  8: { root: 174.61, scale: [0, 2, 4, 5, 7, 9, 11], chords: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]], bpm: 64, wave: 'sine', pluck: 0.05, pad: 0.045 },
};
const midi = (root, semis) => root * Math.pow(2, semis / 12);

export class AudioEngine {
  constructor() {
    this.ctx = null; this.master = null; this.musicGain = null; this.sfxGain = null;
    this.settings = { master: 0.85, music: 0.5, sfx: 0.8, mute: false };
    this.noiseBuf = null; this.timer = null; this.musicChapter = 0; this.beat = 0;
    this.nextTime = 0; this.beatDur = 0.5; this.ducked = false; this.started = false;
  }

  init() {
    if (this.ctx) return;
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.settings.mute ? 0 : this.settings.master;
    this.master.connect(this.ctx.destination);
    this.musicGain = this.ctx.createGain(); this.musicGain.gain.value = this.settings.music;
    this.musicFilter = this.ctx.createBiquadFilter(); this.musicFilter.type = 'lowpass'; this.musicFilter.frequency.value = 16000; this.musicFilter.Q.value = 0.7;
    this.musicGain.connect(this.musicFilter); this.musicFilter.connect(this.master);
    this.sfxGain = this.ctx.createGain(); this.sfxGain.gain.value = this.settings.sfx;
    this.sfxGain.connect(this.master);
    const len = this.ctx.sampleRate;
    this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.started = true;
  }

  resume() { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); }

  apply(settings) {
    this.settings = { ...this.settings, ...settings };
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(this.settings.mute ? 0 : this.settings.master, t, 0.05);
    this.musicGain.gain.setTargetAtTime(this.settings.music * (this.ducked ? 0.35 : 1), t, 0.08);
    this.sfxGain.gain.setTargetAtTime(this.settings.sfx, t, 0.05);
  }
  duck(on) { this.ducked = on; this.apply({}); }

  /** Adaptive GDD filter: paper-muted when folded, submerged-shimmer when diving. */
  setFilter(mode) {
    if (!this.musicFilter) return;
    const f = mode === 'folded' ? 750 : mode === 'dive' ? 950 : 16000;
    if (this._filterMode === mode) return;
    this._filterMode = mode;
    this.musicFilter.frequency.setTargetAtTime(f, this.ctx.currentTime, 0.18);
  }

  tone(freq, dur, o = {}) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + (o.delay || 0);
    const osc = this.ctx.createOscillator(), g = this.ctx.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(Math.max(20, freq), t0);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t0 + dur);
    if (o.detune) osc.detune.value = o.detune;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(o.gain ?? 0.12, t0 + (o.attack ?? 0.006));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    let node = osc;
    if (o.filter) {
      const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.filter; f.Q.value = o.q ?? 1;
      osc.connect(f); node = f;
    }
    node.connect(g);
    g.connect(o.bus === 'music' ? this.musicGain : this.sfxGain);
    osc.start(t0); osc.stop(t0 + dur + 0.03);
  }

  noise(dur, o = {}) {
    if (!this.ctx || !this.noiseBuf) return;
    const t0 = this.ctx.currentTime + (o.delay || 0);
    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
    const f = this.ctx.createBiquadFilter(); f.type = o.type || 'bandpass';
    f.frequency.setValueAtTime(o.freq || 900, t0);
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t0 + dur);
    f.Q.value = o.q ?? 0.8;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(o.gain ?? 0.1, t0 + (o.attack ?? 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(o.bus === 'music' ? this.musicGain : this.sfxGain);
    src.start(t0); src.stop(t0 + dur + 0.03);
  }

  sfx(name) {
    if (!this.ctx || this.settings.mute) return;
    switch (name) {
      case 'jump': this.tone(320, 0.13, { to: 620, type: 'triangle', gain: 0.1 }); break;
      case 'walljump': this.tone(260, 0.14, { to: 540, type: 'square', gain: 0.06 }); this.noise(0.08, { freq: 1600, gain: 0.05 }); break;
      case 'land': this.tone(120, 0.12, { to: 62, type: 'sine', gain: 0.14 }); this.noise(0.07, { freq: 500, gain: 0.06 }); break;
      case 'dive': this.noise(0.22, { freq: 500, to: 180, gain: 0.1, q: 1.2 }); this.tone(180, 0.18, { to: 90, type: 'sine', gain: 0.08 }); break;
      case 'burst': this.tone(300, 0.2, { to: 900, type: 'triangle', gain: 0.1 }); this.noise(0.16, { freq: 900, to: 2200, gain: 0.06 }); break;
      case 'nib': this.tone(1400, 0.05, { type: 'square', gain: 0.05 }); this.noise(0.04, { freq: 3000, gain: 0.04 }); break;
      case 'clang': this.tone(1180, 0.18, { type: 'triangle', gain: 0.08 }); this.tone(1760, 0.12, { type: 'sine', gain: 0.04 }); break;
      case 'pogo': this.tone(380, 0.16, { to: 980, type: 'sine', gain: 0.11 }); break;
      case 'bounce': this.tone(260, 0.22, { to: 820, type: 'sine', gain: 0.12 }); break;
      case 'splat': this.noise(0.18, { freq: 340, to: 120, gain: 0.14, q: 0.6 }); this.tone(90, 0.14, { to: 50, type: 'sine', gain: 0.1 }); break;
      case 'blot': this.noise(0.2, { freq: 280, to: 90, gain: 0.13 }); break;
      case 'fold': this.noise(0.42, { freq: 700, to: 2400, gain: 0.07, q: 1.1, type: 'bandpass' }); break;
      case 'thwack': this.tone(110, 0.16, { to: 55, type: 'sine', gain: 0.15 }); this.noise(0.14, { freq: 800, to: 300, gain: 0.08 }); break;
      case 'thwackUp': this.tone(150, 0.13, { to: 80, type: 'sine', gain: 0.1 }); this.noise(0.12, { freq: 900, to: 400, gain: 0.06 }); break;
      case 'pin': this.tone(720, 0.06, { type: 'square', gain: 0.06 }); this.tone(1080, 0.08, { type: 'sine', gain: 0.05 }); break;
      case 'recall': this.tone(540, 0.08, { to: 340, type: 'triangle', gain: 0.06 }); break;
      case 'seal': [0, 4, 7, 12].forEach((s, i) => this.tone(660 * Math.pow(2, s / 12), 0.3, { type: 'sine', gain: 0.06, delay: i * 0.055 })); break;
      case 'vial': [0, 7, 12].forEach((s, i) => this.tone(880 * Math.pow(2, s / 12), 0.35, { type: 'sine', gain: 0.05, delay: i * 0.07 })); break;
      case 'checkpoint': [0, 5, 9].forEach((s, i) => this.tone(440 * Math.pow(2, s / 12), 0.5, { type: 'triangle', gain: 0.05, delay: i * 0.08 })); break;
      case 'exit': [0, 4, 7, 12, 16].forEach((s, i) => this.tone(392 * Math.pow(2, s / 12), 0.7, { type: 'sine', gain: 0.055, delay: i * 0.08 })); break;
      case 'bossHit': this.tone(160, 0.2, { to: 70, type: 'sawtooth', gain: 0.1, filter: 700 }); this.noise(0.18, { freq: 600, gain: 0.1 }); break;
      case 'bossDown': [0, 3, 7, 10, 12, 15].forEach((s, i) => this.tone(196 * Math.pow(2, s / 12), 1.1, { type: 'triangle', gain: 0.05, delay: i * 0.1 })); break;
      case 'death': this.tone(420, 0.5, { to: 70, type: 'triangle', gain: 0.12 }); this.noise(0.4, { freq: 700, to: 200, gain: 0.08 }); break;
      case 'respawn': this.tone(180, 0.35, { to: 520, type: 'sine', gain: 0.07 }); break;
      case 'noteShot': this.tone(660, 0.12, { to: 880, type: 'triangle', gain: 0.05 }); break;
      case 'bell': [0, 2, 5, 9].forEach((s) => this.tone(880 * Math.pow(2, s / 12), 0.8, { type: 'sine', gain: 0.035 })); break;
      case 'snipe': this.tone(1600, 0.06, { type: 'square', gain: 0.05 }); break;
      case 'snip': this.tone(1100, 0.07, { to: 700, type: 'triangle', gain: 0.06 }); break;
      case 'jam': this.tone(90, 0.25, { type: 'square', gain: 0.07, filter: 300 }); break;
      case 'squirt': this.noise(0.14, { freq: 900, to: 300, gain: 0.1 }); break;
      case 'unlock': [0, 7, 12, 19].forEach((s, i) => this.tone(523 * Math.pow(2, s / 12), 0.6, { type: 'sine', gain: 0.05, delay: i * 0.09 })); break;
      case 'scrape': this.noise(0.3, { freq: 2400, to: 600, gain: 0.05, q: 1.6 }); break;
      case 'roar': this.tone(90, 0.5, { to: 55, type: 'sawtooth', gain: 0.07, filter: 400 }); this.noise(0.4, { freq: 300, gain: 0.06 }); break;
      case 'quill': this.noise(0.18, { freq: 1800, to: 700, gain: 0.05 }); break;
      case 'chirp': this.tone(1180, 0.09, { to: 1560, type: 'sine', gain: 0.07 }); this.tone(1560, 0.1, { to: 1180, type: 'sine', gain: 0.06, delay: 0.1 }); break;
      case 'crumbleWarn': this.noise(0.14, { freq: 500, gain: 0.07 }); break;
      case 'crumble': this.noise(0.3, { freq: 300, type: 'lowpass', gain: 0.14 }); this.tone(90, 0.22, { to: 45, type: 'sine', gain: 0.12 }); break;
      case 'ui': this.tone(620, 0.05, { type: 'triangle', gain: 0.04 }); break;
      case 'page': this.noise(0.55, { freq: 500, to: 1600, gain: 0.06, q: 0.9 }); break;
      case 'singeWarn': this.tone(220, 0.12, { type: 'square', gain: 0.04 }); break;
      case 'singeBurn': this.noise(0.5, { freq: 1200, to: 200, gain: 0.1 }); break;
      default: break;
    }
  }

  startMusic(chapter = 8) {
    this.init(); if (!this.ctx) return;
    this.stopMusic();
    this.musicChapter = chapter;
    const th = THEMES[chapter] || THEMES[8];
    this.theme = th; this.beatDur = 60 / th.bpm; this.beat = 0;
    this.nextTime = this.ctx.currentTime + 0.08;
    this.musicGain.gain.setTargetAtTime(this.settings.music * (this.ducked ? 0.35 : 1), this.ctx.currentTime, 0.2);
    this.timer = setInterval(() => this.schedule(), 180);
  }

  schedule() {
    if (!this.ctx || !this.theme) return;
    const ahead = this.ctx.currentTime + 0.45;
    while (this.nextTime < ahead) { this.playBeat(this.beat, this.nextTime); this.beat++; this.nextTime += this.beatDur; }
  }

  playBeat(beat, t) {
    const th = this.theme, bar = Math.floor(beat / 4) % th.chords.length;
    const chord = th.chords[bar];
    const root = midi(th.root, 0);
    const delay = Math.max(0, t - this.ctx.currentTime);
    if (beat % 4 === 0) {
      for (const semi of chord) {
        this.tone(midi(th.root / 2, semi), this.beatDur * 4.2, { type: th.wave, gain: th.pad, attack: 0.5, delay, filter: 900, bus: 'music', detune: (Math.random() - 0.5) * 6 });
      }
      if (th.drone) this.tone(root / 2, this.beatDur * 4.5, { type: 'sine', gain: 0.035, attack: 0.8, delay, bus: 'music' });
    }
    if (beat % 4 === 2 && th.drone) this.tone(root, this.beatDur * 2, { type: 'sine', gain: 0.025, attack: 0.2, delay, bus: 'music' });
    if (beat % 2 === 1 || Math.random() < 0.25) {
      const semi = th.scale[Math.floor(Math.random() * th.scale.length)];
      this.tone(midi(th.root * 2, semi), this.beatDur * 0.9, { type: 'sine', gain: th.pluck, attack: 0.01, delay, bus: 'music' });
    }
    if (beat % 8 === 0) {
      const semi = th.scale[Math.floor(Math.random() * th.scale.length)];
      this.tone(midi(th.root * 4, semi), this.beatDur * 1.8, { type: 'triangle', gain: th.pluck * 0.7, attack: 0.01, delay, bus: 'music' });
    }
    if (th.tick && beat % 2 === 0) this.noise(0.04, { freq: 2600, gain: 0.012, delay, q: 2, bus: 'music' });
  }

  stopMusic() {
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
    this.theme = null;
    if (this.ctx && this.musicGain) this.musicGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.08);
  }
}
