// Input abstraction. The simulation only ever talks to the small interface:
//   down(a)  pressed(a)  released(a)  latch()
// `Input` is the browser implementation, `ScriptedInput` is used by tests/bots.
// pressed()/released() are true for exactly ONE simulation step (the first step after the event),
// even when several fixed steps run inside one display frame.

export const ACTIONS = ['left', 'right', 'up', 'down', 'jump', 'dive', 'nib', 'blot', 'fold', 'pin', 'peek', 'preview', 'pause', 'restart', 'confirm', 'debug'];

export const DEFAULT_BINDINGS = {
  left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'],
  jump: ['Space', 'KeyZ', 'KeyK'], dive: ['ShiftLeft', 'ShiftRight', 'KeyC', 'KeyL'],
  nib: ['KeyX', 'KeyJ'], blot: ['KeyV', 'KeyI'], fold: ['KeyF', 'KeyE'], pin: ['KeyQ', 'KeyU'], peek: ['KeyG'], preview: ['KeyH'],
  pause: ['Escape', 'KeyP'], restart: ['KeyR'], confirm: ['Enter', 'Space'], debug: ['F1', 'Backquote'],
};

const GP_BUTTONS = { 0: 'jump', 1: 'dive', 2: 'nib', 3: 'blot', 4: 'fold', 5: 'pin', 6: 'peek', 8: 'restart', 9: 'pause' };

export class Input {
  constructor(bindings = DEFAULT_BINDINGS) {
    this.bindings = { ...bindings };
    this.heldCodes = new Set();
    this.heldActions = new Map();
    this.pendingPress = new Set(); this.pendingRelease = new Set();
    this._pressed = new Set(); this._released = new Set();
    this.anyKey = false;
    this.gpHeld = new Set();
    this.rebuildMap();
  }
  rebuildMap() {
    this.codeToActions = new Map();
    for (const [a, codes] of Object.entries(this.bindings)) for (const c of codes) {
      if (!this.codeToActions.has(c)) this.codeToActions.set(c, []);
      this.codeToActions.get(c).push(a);
    }
  }
  setBinding(action, codes) {
    this.bindings[action] = [...codes];
    this.rebuildMap();
  }
  /** Poll the first connected gamepad (standard mapping). Call once per rAF. */
  pollGamepad() {
    const pads = globalThis.navigator?.getGamepads?.() || [];
    const gp = [...pads].find(Boolean);
    const next = new Set();
    if (gp) {
      for (const [i, a] of Object.entries(GP_BUTTONS)) if (gp.buttons[Number(i)]?.pressed) next.add(a);
      const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
      if (ax < -0.45) next.add('left'); else if (ax > 0.45) next.add('right');
      if (ay < -0.45) next.add('up'); else if (ay > 0.45) next.add('down');
      if (gp.buttons[14]?.pressed) next.add('left');
      if (gp.buttons[15]?.pressed) next.add('right');
      if (gp.buttons[12]?.pressed) next.add('up');
      if (gp.buttons[13]?.pressed) next.add('down');
      if (next.size) this.anyKey = true;
    }
    for (const a of next) if (!this.gpHeld.has(a)) this.pendingPress.add(a);
    for (const a of this.gpHeld) if (!next.has(a)) this.pendingRelease.add(a);
    this.gpHeld = next;
  }
  attach(target = window) {
    const kd = (e) => {
      if (this.codeToActions.has(e.code)) e.preventDefault();
      if (e.repeat) return;
      this.heldCodes.add(e.code); this.anyKey = true;
      for (const a of this.codeToActions.get(e.code) || []) {
        this.heldActions.set(a, (this.heldActions.get(a) || 0) + 1);
        this.pendingPress.add(a);
      }
    };
    const ku = (e) => {
      if (!this.heldCodes.has(e.code)) return;
      this.heldCodes.delete(e.code);
      for (const a of this.codeToActions.get(e.code) || []) {
        this.heldActions.set(a, Math.max(0, (this.heldActions.get(a) || 0) - 1));
        this.pendingRelease.add(a);
      }
    };
    const blur = () => { this.heldCodes.clear(); this.heldActions.clear(); };
    target.addEventListener('keydown', kd); target.addEventListener('keyup', ku); target.addEventListener('blur', blur);
  }
  down(a) { return (this.heldActions.get(a) || 0) > 0 || this.gpHeld.has(a); }
  pressed(a) { return this._pressed.has(a); }
  released(a) { return this._released.has(a); }
  latch() { this._pressed = this.pendingPress; this._released = this.pendingRelease; this.pendingPress = new Set(); this.pendingRelease = new Set(); }
}

/** Deterministic input for tests: call feed(['right','jump']) before every step. */
export class ScriptedInput {
  constructor() { this.held = new Set(); this.prev = new Set(); this._pressed = new Set(); this._released = new Set(); }
  feed(actions) {
    this.prev = this.held; this.held = new Set(actions);
    this._pressed = new Set([...this.held].filter((a) => !this.prev.has(a)));
    this._released = new Set([...this.prev].filter((a) => !this.held.has(a)));
  }
  down(a) { return this.held.has(a); }
  pressed(a) { return this._pressed.has(a); }
  released(a) { return this._released.has(a); }
  latch() {}
}
