// The rules, with no drawing. The valley is W wide. The hour at any spot is a straight line from A (left edge) to B (right edge).
// Dawn walks from the left, Dusk from the right. Every hazard is safe at some hours and not others.
export const W = 8, WALK = 10.5, START = .42, MEET = .22; // seconds to meet; where they start; how close counts as together
export const BRIDGE = 0, BEAR = 1, TIDE = 2, GHOST = 3, GEYSER = 4, STORM = 5;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const ease = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
export const hourAt = (x, A, B) => A + (B - A) * x / W;
/** How safe hazard h is at place x and hour t: 0 deadly, 1 fine. Over .5 counts as safe. The shader has its own copy of this. */
export function safe(h, x, t) {
  if (h.k === STORM) return ease(h.w - .15, h.w + .15, Math.abs(x - h.x - h.v * (t - 12)));
  if (Math.abs(x - h.x) > h.w) return 1;
  const p = h.p || 24, d = Math.abs(((t - h.c + p * 1.5) % p + p) % p - p / 2);
  return 1 - ease(h.h - .5, h.h + .5, d);
}
/** Where the two of them are, s going from 0 (home) to 1 (together). */
export const places = s => { const d = (W / 2 - MEET - START) * s; return [START + d, W - START - d]; };

// ---- Is this day winnable? Try every pair of hours at every step, letting each thumb move r half-hours per step.
const N = 49, STEPS = 90, SIZE = N * N;
function spread(src, r) { // everywhere the thumbs could get to from here
  if (!r) return src;
  const mid = new Uint8Array(SIZE), out = new Uint8Array(SIZE);
  for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) if (src[a * N + b]) for (let j = Math.max(0, b - r); j <= Math.min(N - 1, b + r); j++) mid[a * N + j] = 1;
  for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) if (mid[a * N + b]) for (let i = Math.max(0, a - r); i <= Math.min(N - 1, a + r); i++) out[i * N + b] = 1;
  return out;
}
function allowed(level) {
  const all = [];
  for (let k = 0; k <= STEPS; k++) {
    const ok = new Uint8Array(SIZE), [x1, x2] = places(k / STEPS);
    const fine = (x, t) => level.hazards.every(h => safe(h, x, t - .5) > .5 && safe(h, x, t + .5) > .5 && safe(h, x, t) > .5);
    for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) ok[a * N + b] = fine(x1, hourAt(x1, a / 2, b / 2)) && fine(x2, hourAt(x2, a / 2, b / 2)) ? 1 : 0;
    all.push(ok);
  }
  return all;
}
function sweep(ok, r, back) {
  const out = []; let cur = null;
  for (let i = 0; i <= STEPS; i++) {
    const k = back ? STEPS - i : i, next = cur ? spread(cur, r).slice() : new Uint8Array(SIZE).fill(1);
    let any = 0; for (let j = 0; j < SIZE; j++) any |= next[j] &= ok[k][j];
    if (!any) return null;
    out[k] = cur = next;
  }
  return out;
}
export function solvable(level, r) { return !!sweep(allowed(level), r); }
/** One winning way to move the thumbs: [[A, B], ...], one pair for each step. Used by the tests. Goes through the letter if asked. */
export function solve(level, r, letter = false) {
  const ok = allowed(level);
  if (letter && level.letter) { const { x, t } = level.letter; let best = 0, gap = 9, who = 0;
    for (let k = 0; k <= STEPS; k++) places(k / STEPS).forEach((p, i) => { if (Math.abs(p - x) < gap) { gap = Math.abs(p - x); best = k; who = i; } });
    const px = places(best / STEPS)[who]; for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) if (Math.abs(hourAt(px, a / 2, b / 2) - t) > .8) ok[best][a * N + b] = 0; }
  const back = sweep(ok, r, true); if (!back) return null;
  let a = -1, b = -1; const path = [];
  for (let k = 0; k <= STEPS; k++) {
    let best = 1e9, na = 0, nb = 0;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (back[k][i * N + j] && (a < 0 || (Math.abs(i - a) <= r && Math.abs(j - b) <= r))) {
      const cost = a < 0 ? Math.abs(i - 24) + Math.abs(j - 24) : Math.abs(i - a) + Math.abs(j - b); if (cost < best) { best = cost; na = i; nb = j; } }
    a = na; b = nb; path.push([a / 2, b / 2]);
  }
  return path;
}

// ---- Making new days
export function dice(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;
function hazard(k, x, rnd) {
  const w = r2(.42 + rnd() * .12), any = r1(3 + rnd() * 18);
  if (k === BRIDGE) return { k, x, w: r2(w + .08), c: any, h: r1(2.2 + rnd() * 1.2) };
  if (k === BEAR) return { k, x, w, c: r1(rnd() < .5 ? rnd() * 3 : 21 + rnd() * 3), h: r1(3 + rnd() * 1.5) };
  if (k === TIDE) return { k, x, w: r2(w + .1), c: r1(rnd() * 12), h: r1(1.8 + rnd() * .8), p: 12 };
  if (k === GHOST) return { k, x, w, c: r1(10 + rnd() * 5), h: r1(3 + rnd() * 1.6) };
  if (k === GEYSER) return { k, x, w, c: r1(rnd() * 6), h: r1(1.3 + rnd() * .4), p: 6 };
  return { k, x: r2(2.5 + rnd() * 3), w: r2(.7 + rnd() * .35), v: r2((rnd() < .5 ? -1 : 1) * (.25 + rnd() * .3)) };
}
/** Make a day. count: things in the way; kinds: which sorts; r: how fast the thumbs must move (0: one still cut is enough). Always winnable. */
export function makeDay(seed, { count, kinds, r }) {
  const rnd = dice(seed);
  for (let go = 0; go < 120; go++) {
    const spots = count > 4 ? [1.32, 2.62, 4, 5.38, 6.68] : count > 3 ? [1.32, 2.7, 5.3, 6.68] : count > 2 ? [1.9, 4, 6.1] : [2.1, 5.9];
    const hazards = []; let bag = [], storms = 0;
    for (const s of spots) {
      if (!bag.length) bag = kinds.slice();
      const k = bag.splice(Math.floor(rnd() * bag.length), 1)[0];
      if (k === STORM && storms++) { hazards.push(hazard(BRIDGE, s, rnd)); continue; }
      hazards.push(hazard(k, r2(s + (s === 4 ? 0 : (rnd() - .5) * .24)), rnd));
    }
    const level = { hazards }, ok = allowed(level);
    if ((r > 0 && sweep(ok, r - 1)) || !sweep(ok, r)) continue;
    // The letter goes somewhere you can reach and still win, but as far as possible from the easy way.
    const f = sweep(ok, r + 1), b = sweep(ok, r + 1, true); let best = null;
    for (let n = 0; n < 14; n++) {
      const k = 14 + Math.floor(rnd() * 62), who = rnd() < .5 ? 0 : 1, x = places(k / STEPS)[who], ts = [];
      for (let i = 0; i < SIZE; i++) if (f[k][i] && b[k][i]) ts.push(hourAt(x, Math.floor(i / N) / 2, i % N / 2));
      if (!ts.length) continue;
      const mean = ts.reduce((p, q) => p + q, 0) / ts.length;
      for (const t of [Math.min(...ts), Math.max(...ts)]) if (t > 1.5 && t < 22.5 && (!best || Math.abs(t - mean) > best.far)) best = { x: r2(x), t: r1(t), far: Math.abs(t - mean) };
    }
    if (best) { level.letter = { x: best.x, t: best.t }; return level; }
  }
  return makeDay(seed + 7919, { count, kinds, r: Math.max(0, r - 1) });
}
