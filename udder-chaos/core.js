// The rules: when to let go, how full each bowl is, how cross the cow is, and who gets kicked out. No drawing here.
// One player in each corner, all at 45 degrees with the same reach. `rot` turns words round to face them.
const D = Math.SQRT1_2;
export const CORNERS = [
  { corner: 'bottom left', color: '#1f6fe0', sx: -1, sy: 1, ux: -D, uy: D, rot: 45 }, { corner: 'bottom right', color: '#e0561a', sx: 1, sy: 1, ux: D, uy: D, rot: -45 },
  { corner: 'top right', color: '#0f8a4f', sx: 1, sy: -1, ux: D, uy: -D, rot: -135 }, { corner: 'top left', color: '#8a35c9', sx: -1, sy: -1, ux: -D, uy: -D, rot: 135 },
];
/** Which corners play: two people sit opposite each other. */
export const seats = n => n === 2 ? [0, 2] : n === 3 ? [0, 1, 2] : [0, 1, 2, 3];
export const COWS = [
  { id: 'daisy', name: 'Daisy', line: 'Fresh as me. Be gentle.', bpm: 92, voice: 1.08, quirk: '', ground: '#4f9a54', hide: '#fff6e6', patch: '#8a5632', udder: '#ff9fb0', lips: '#e8416f', lid: '#ffc2d1', iris: '#5b3a1e' },
  { id: 'mooriel', name: 'Moo-riel', line: 'I’ve just had my hair done. Mind the tail.', bpm: 98, voice: 1, quirk: 'swish', ground: '#1f8f9c', hide: '#ffffff', patch: '#3a3540', udder: '#ff94ad', lips: '#d6246e', lid: '#8fd8e8', iris: '#1f7f8c' },
  { id: 'rouge', name: 'Moo-lin Rouge', line: 'Be gentle, darling. I bruise like a brie.', bpm: 104, voice: 0.92, quirk: '', ground: '#8c1f4a', hide: '#fff0e8', patch: '#5a2a3a', udder: '#ff9db4', lips: '#cf1030', lid: '#c79bf0', iris: '#2f7a4a' },
  { id: 'ballerina', name: 'The Cow-llerina', line: 'I never stand still. On pointe, please.', bpm: 108, voice: 1.16, quirk: 'drift', ground: '#6a5bb8', hide: '#fffafc', patch: '#c9a3b8', udder: '#ffa8bd', lips: '#ef5a8c', lid: '#ffd0ea', iris: '#5a6fd0' },
  { id: 'disco', name: 'Saturday Night Heifer', line: 'Stayin’ a-hive? No, that’s bees. Dance!', bpm: 118, voice: 1.04, quirk: '', ground: '#d2571e', hide: '#fff1dc', patch: '#2c1f2e', udder: '#ff8fa6', lips: '#e0218a', lid: '#ffd84a', iris: '#6a3fb0' },
];
export const PERFECT = 85, GOOD = 150, REACH = 380; // milliseconds either side of the beat
const COUNT_IN = 4, SECONDS = 75;
/** How much of the bowl one pull fills. Any full pull counts, so twenty always fill it; good timing needs only seven or so. */
export const FILL = { perfect: .16, good: .12, any: .05 };
const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];

// Each pattern is one bar of four beats: which beats each of four turns lets go on.
const BARS = {
  round: [[0], [1], [2], [3]], facing: [[0], [2], [0], [2]], left: [[0], [2], [2], [0]], right: [[0], [0], [2], [2]],
  gallop: [[0, 2], [1, 3], [0, 2], [1, 3]], canter: [[0, 2], [0, 2], [1, 3], [1, 3]], all: [[0, 2], [0, 2], [0, 2], [0, 2]],
};
/** The tune of one round for the corners in `crew`: a list of { p, beat, t, all } sorted by time. `all` marks beats where everyone lets go together. */
export function makeChart(bpm, crew, r = Math.random) {
  const ms = 60000 / bpm, bars = Math.round(SECONDS * 1000 / (ms * 4)), per = [[], [], [], []];
  for (let b = 0; b < bars; b++) {
    const f = Math.min(1, b * ms * 4 / 7000); // busy after about seven seconds
    const kind = b % 4 === 3 ? 'all' : pick(f < .2 ? ['round', 'facing'] : f < .55 ? ['facing', 'left', 'right', 'gallop'] : ['gallop', 'canter', 'gallop', 'left'], r);
    const part = shuffle([0, 1, 2, 3], r); // deal the turns afresh each bar: it is a race, so always going first would be unfair
    for (const p of crew) for (const x of BARS[kind][part[p]]) {
      const beat = COUNT_IN + b * 4 + x, last = per[p].at(-1);
      if (last && beat - last.beat < 2) { if (kind !== 'all') continue; per[p].pop(); } // a thumb needs two beats to pull again
      per[p].push({ p, beat, t: beat * ms, all: false, done: null });
    }
  }
  const cues = per.flat().sort((a, b) => a.t - b.t);
  for (const c of cues) c.all = crew.every(p => per[p].some(o => o.beat === c.beat));
  return { cues, ms, crew, end: (COUNT_IN + bars * 4) * ms + 500 };
}

export class Round {
  constructor(chart) {
    this.cues = chart.cues; this.crew = chart.crew; this.end = chart.end; this.anger = 0; this.result = null; this.winner = -1; this.luck = CORNERS.map(() => Math.random()); // luck splits a tie between farmers who never got any milk
    this.stats = CORNERS.map(() => ({ milk: 0, at: 0, pulls: 0, perfect: 0, good: 0, early: 0, late: 0, miss: 0, free: 0, short: 0 })); // at: when the last milk went in, to split a tie
  }
  /** The next ring a player could hit. */
  next(p) { return this.cues.find(c => c.p === p && !c.done); }
  /** How full a bowl is, 0 to 1. */
  bowl(p) { return Math.min(1, this.stats[p].milk); }
  /** A thumb let go after a full pull. It always fills the bowl a bit, and more if it was on the ring. The first full bowl ends the round. */
  release(p, t) {
    if (this.result || !this.crew.includes(p)) return null;
    const c = this.cues.find(c => c.p === p && !c.done && Math.abs(c.t - t) <= REACH), s = this.stats[p], d = c ? t - c.t : 0, a = Math.abs(d);
    const grade = !c ? 'free' : a <= PERFECT ? 'perfect' : a <= GOOD ? 'good' : d < 0 ? 'early' : 'late', ok = grade === 'perfect' || grade === 'good';
    if (c) c.done = grade; s[grade]++; s.pulls++; s.at = t; s.milk = Math.round((s.milk + (FILL[grade] ?? FILL.any)) * 1000) / 1000; this.#mood(ok ? -2.5 : 1.6);
    const together = ok && c.all && this.cues.filter(o => o.beat === c.beat).every(o => o.done === 'perfect' || o.done === 'good');
    if (s.milk >= 1) { this.result = 'full'; this.winner = p; }
    return { grade, p, together };
  }
  /** Call every frame: lets go of rings nobody hit, and ends a round that nobody finishes. */
  tick(t) {
    for (const c of this.cues) { if (c.t + REACH >= t) break; if (!c.done) { c.done = 'miss'; this.stats[c.p].miss++; this.#mood(1); } }
    if (!this.result && t > this.end) { this.result = 'time'; this.winner = this.ranking()[0]; }
  }
  /** Best bowl first. The last one is kicked out. Equal bowls are split by who got there first, and empty ones by luck. */
  ranking() { return [...this.crew].sort((a, b) => this.stats[b].milk - this.stats[a].milk || (this.stats[a].at || 1e9) - (this.stats[b].at || 1e9) || this.luck[a] - this.luck[b]); }
  /** Did the two lowest bowls finish level? */
  tied() { const [a, b] = this.ranking().slice(-2); return this.stats[a].milk === this.stats[b].milk; }
  #mood(d) { this.anger = Math.max(0, Math.min(100, this.anger + d * 4 / this.crew.length)); } // only for her face and her tail
}
/** The cows for one game, slowest first: one for each farmer who has to go. */
export function herd(n, r = Math.random) { const mid = COWS[1 + Math.floor(r() * 3)]; return n === 4 ? [COWS[0], mid, COWS[4]] : n === 3 ? [mid, COWS[4]] : [r() < .5 ? COWS[0] : mid]; }
/** The share of pulls that were on the ring. */
export const accuracy = s => s.pulls ? (s.perfect + s.good) / s.pulls : 0;
/** What kind of farmer this was, from their pulls over a whole game. It judges the hands, not the result: a masher can win and still get two stars. */
export function verdict(s) {
  const ok = s.perfect + s.good, rings = ok + s.early + s.late + s.miss;
  if (s.short > s.pulls) return 'tickle'; // never pulled far enough
  if (!s.pulls) return 'absent';
  if (s.free / s.pulls >= .22) return 'masher'; // pulls with no ring anywhere near
  if (s.miss / rings >= .5) return 'lazy';
  if (ok / s.pulls >= .8) return s.perfect >= ok * .7 ? 'star' : 'smooth';
  if (s.late / s.pulls >= .3 && s.late >= s.early * 2) return 'late';
  if (s.early / s.pulls >= .3 && s.early >= s.late * 2) return 'early';
  return 'clumsy';
}
