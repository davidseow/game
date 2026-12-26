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
  { id: 'daisy', name: 'Daisy', line: 'Easy-going. Has seen worse hands than yours.', bpm: 88, fuss: 0.9, quirk: '', ground: '#4f9a54', hide: '#fff6e6', patch: '#7a4a2b', udder: '#ff9fb0' },
  { id: 'mooriel', name: 'Moo-riel', line: 'Swishes her tail when you least need it.', bpm: 96, fuss: 1, quirk: 'swish', ground: '#1f8f9c', hide: '#ffffff', patch: '#2a2730', udder: '#ff94ad' },
  { id: 'dracula', name: 'Cow-nt Dracula', line: 'Only does the night shift. Turns the lights off.', bpm: 100, fuss: 1.05, quirk: 'dark', ground: '#4b2a6b', hide: '#d9d3e6', patch: '#3a2a4d', udder: '#e58bb4' },
  { id: 'cowsmonaut', name: 'The Cow-smonaut', line: 'One small step for man, one giant heap for cow-kind. She drifts.', bpm: 106, fuss: 1.15, quirk: 'drift', ground: '#1c2f66', hide: '#f3f6ff', patch: '#7f8fb5', udder: '#ffa3a3' },
  { id: 'mootallica', name: 'Mootallica', line: 'Very loud. Very fast. Very full.', bpm: 120, fuss: 1.25, quirk: '', ground: '#a32424', hide: '#fff1dc', patch: '#17131a', udder: '#ff8f9c' },
];
export const PERFECT = 85, GOOD = 170, REACH = 380; // milliseconds either side of the beat
const COUNT_IN = 4, SECONDS = 32;
export const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];

// Each pattern is one bar of four beats: which beats each player lets go on.
const BARS = {
  round: [[0], [1], [2], [3]], facing: [[0], [2], [0], [2]], left: [[0], [2], [2], [0]], right: [[0], [0], [2], [2]],
  gallop: [[0, 2], [1, 3], [0, 2], [1, 3]], canter: [[0, 2], [0, 2], [1, 3], [1, 3]], all: [[0, 2], [0, 2], [0, 2], [0, 2]],
};
/** The tune of one round for the corners in `crew`: a list of { p, beat, t, all } sorted by time. `all` marks beats where everyone lets go together. */
export function makeChart(bpm, crew, r = Math.random) {
  const ms = 60000 / bpm, bars = Math.round(SECONDS * 1000 / (ms * 4)), per = [[], [], [], []];
  for (let b = 0; b < bars; b++) {
    const f = b / bars;
    const kind = b === bars - 1 || b % 4 === 3 ? 'all' : pick(f < .2 ? ['round', 'facing'] : f < .55 ? ['facing', 'left', 'right', 'gallop'] : ['gallop', 'canter', 'gallop', 'left'], r);
    for (const p of crew) for (const x of BARS[kind][p]) {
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
  constructor(chart, fuss = 1) { // fuss: how fast this cow loses her temper
    this.cues = chart.cues; this.crew = chart.crew; this.end = chart.end; this.fuss = fuss; this.anger = 0; this.result = null;
    this.stats = CORNERS.map(() => ({ milk: 0, off: 0, perfect: 0, good: 0, early: 0, late: 0, miss: 0, dry: 0 })); // off: total milliseconds away from the beat, to split a tie
  }
  /** The next pull a player still has to make. */
  next(p) { return this.cues.find(c => c.p === p && !c.done); }
  /** How full a bowl is, 0 to 1. Judged against that player's own number of pulls, so a corner with one more turn has no head start. */
  bowl(p) { const n = this.cues.filter(c => c.p === p && c.done !== 'void').length; return n ? Math.min(1, this.stats[p].milk / n) : 0; }
  /** A thumb let go after a proper pull. Returns the grade. */
  release(p, t) {
    if (this.result || !this.crew.includes(p)) return null;
    const c = this.cues.find(c => c.p === p && !c.done && Math.abs(c.t - t) <= REACH), s = this.stats[p];
    if (!c && t < this.cues[0].t) return null; // still counting in
    if (!c) { s.dry++; s.milk = Math.max(0, s.milk - .25); this.#mood(1.5); return { grade: 'dry' }; } // pulling at random spills some
    const d = t - c.t, a = Math.abs(d); s.off += a;
    return this.#settle(c, a <= PERFECT ? 'perfect' : a <= GOOD ? 'good' : d < 0 ? 'early' : 'late');
  }
  /** Call every frame: finds pulls nobody made, and ends the round. */
  tick(t) {
    const missed = [];
    for (const c of this.cues) { if (c.t + REACH >= t) break; if (!c.done && !this.result) { this.stats[c.p].off += REACH; missed.push(this.#settle(c, 'miss')); } }
    if (!this.result && t > this.end) this.result = 'time';
    return missed;
  }
  /** The phone dropped every touch (a palm, a fifth finger): nobody is blamed for pulls due about now. */
  forgive(t) { for (const c of this.cues) if (!c.done && Math.abs(c.t - t) < 700) c.done = 'void'; }
  /** Best bowl first. The last one is kicked out. Equal bowls are split by who was closer to the beat. */
  ranking() { return [...this.crew].sort((a, b) => this.bowl(b) - this.bowl(a) || this.stats[a].off - this.stats[b].off); }
  #settle(c, grade) {
    c.done = grade; const s = this.stats[c.p], ok = grade === 'perfect' || grade === 'good'; s[grade]++;
    if (ok) { s.milk += grade === 'perfect' ? 1 : .75; this.#mood(grade === 'perfect' ? -1.6 : -.8); } else this.#mood(grade === 'miss' ? 5.6 : 5);
    const together = c.all && ok && this.cues.filter(o => o.beat === c.beat).every(o => o.done === 'perfect' || o.done === 'good');
    if (together) this.#mood(-4);
    return { grade, p: c.p, together };
  }
  #mood(d) { this.anger = Math.max(0, this.anger + (d > 0 ? d * this.fuss * 4 / this.crew.length : d)); if (this.anger >= 100 && !this.result) this.result = 'kick'; } // she ends the round early
}
/** The cows for one game, slowest first: one for each farmer who has to go. */
export function herd(n, r = Math.random) { const mid = COWS[1 + Math.floor(r() * 3)]; return n === 4 ? [COWS[0], mid, COWS[4]] : n === 3 ? [mid, COWS[4]] : [r() < .5 ? COWS[0] : mid]; }
export const accuracy = s => { const n = s.perfect + s.good + s.early + s.late + s.miss; return n ? (s.perfect + s.good) / n : 0; };
