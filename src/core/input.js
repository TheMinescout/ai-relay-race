// Input abstraction. The simulation only ever talks to the small interface:
//   down(a)  pressed(a)  released(a)  latch()
// `Input` is the browser implementation, `ScriptedInput` is used by tests/bots.
// pressed()/released() are true for exactly ONE simulation step (the first step after the event),
// even when several fixed steps run inside one display frame.

export const ACTIONS = ['left', 'right', 'up', 'down', 'jump', 'dive', 'nib', 'blot', 'fold', 'pin', 'peek', 'pause', 'restart', 'confirm', 'debug'];

export const DEFAULT_BINDINGS = {
  left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'],
  jump: ['Space', 'KeyZ', 'KeyK'], dive: ['ShiftLeft', 'ShiftRight', 'KeyC', 'KeyL'],
  nib: ['KeyX', 'KeyJ'], blot: ['KeyV', 'KeyI'], fold: ['KeyF', 'KeyE'], pin: ['KeyQ', 'KeyU'], peek: ['KeyG'],
  pause: ['Escape', 'KeyP'], restart: ['KeyR'], confirm: ['Enter', 'Space'], debug: ['F1', 'Backquote'],
};

export class Input {
  constructor(bindings = DEFAULT_BINDINGS) {
    this.bindings = bindings;
    this.codeToActions = new Map();
    for (const [a, codes] of Object.entries(bindings)) for (const c of codes) {
      if (!this.codeToActions.has(c)) this.codeToActions.set(c, []);
      this.codeToActions.get(c).push(a);
    }
    this.heldCodes = new Set();
    this.heldActions = new Map();
    this.pendingPress = new Set(); this.pendingRelease = new Set();
    this._pressed = new Set(); this._released = new Set();
    this.anyKey = false;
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
  down(a) { return (this.heldActions.get(a) || 0) > 0; }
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
