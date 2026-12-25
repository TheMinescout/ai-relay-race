// Deterministic gameplay RNG (mulberry32). Seeded per-World when ctx.seed is
// given so bot completability runs are reproducible instead of flaky.
// Visual-only randomness (particles, audio noise, shake) keeps Math.random.
let state = 0x9e3779b9;
export function seedRand(seed) {
  state = (seed >>> 0) || 0x9e3779b9;
}
export function rand() {
  state = (state + 0x6d2b79f5) >>> 0;
  let t = state;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
