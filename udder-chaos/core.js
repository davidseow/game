// The rules: when to let go, how full the bucket is, how cross the cow is, and who scores. No drawing here.
// One player at each side of the phone. `rot` turns words round to face them.
export const PLAYERS = [
  { name: 'Brie', side: 'bottom', color: '#1f6fe0', ux: 0, uy: 1, rot: 0 }, { name: 'Colby', side: 'right', color: '#e0561a', ux: 1, uy: 0, rot: -90 },
  { name: 'Jack', side: 'top', color: '#0f8a4f', ux: 0, uy: -1, rot: 180 }, { name: 'Ed', side: 'left', color: '#8a35c9', ux: -1, uy: 0, rot: 90 },
];
export const COWS = [
  { id: 'daisy', name: 'Daisy', line: 'Easy-going. Has seen worse hands than yours.', bpm: 88, fuss: 0.9, quirk: '', ground: '#4f9a54', hide: '#fff6e6', patch: '#7a4a2b', udder: '#ff9fb0' },
  { id: 'mooriel', name: 'Moo-riel', line: 'Swishes her tail when you least need it.', bpm: 96, fuss: 1, quirk: 'swish', ground: '#1f8f9c', hide: '#ffffff', patch: '#2a2730', udder: '#ff94ad' },
  { id: 'dracula', name: 'Cow-nt Dracula', line: 'Only does the night shift. Turns the lights off.', bpm: 100, fuss: 1.05, quirk: 'dark', ground: '#4b2a6b', hide: '#d9d3e6', patch: '#3a2a4d', udder: '#e58bb4' },
  { id: 'cowsmonaut', name: 'The Cow-smonaut', line: 'One small step for man, one giant heap for cow-kind. She drifts.', bpm: 106, fuss: 1.15, quirk: 'drift', ground: '#1c2f66', hide: '#f3f6ff', patch: '#7f8fb5', udder: '#ffa3a3' },
  { id: 'mootallica', name: 'Mootallica', line: 'Very loud. Very fast. Very full.', bpm: 120, fuss: 1.25, quirk: '', ground: '#a32424', hide: '#fff1dc', patch: '#17131a', udder: '#ff8f9c' },
];
export const PERFECT = 85, GOOD = 170, REACH = 380; // milliseconds either side of the beat
export const SHARE = { herd: .67, mood: .72 }; // stricter with a traitor about, so that a few slips matter
const COUNT_IN = 4, SECONDS = 45;
export const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];

// Each pattern is one bar of four beats: which beats each player lets go on.
const BARS = {
  round: [[0], [1], [2], [3]], facing: [[0], [2], [0], [2]], left: [[0], [2], [2], [0]], right: [[0], [0], [2], [2]],
  gallop: [[0, 2], [1, 3], [0, 2], [1, 3]], canter: [[0, 2], [0, 2], [1, 3], [1, 3]], all: [[0, 2], [0, 2], [0, 2], [0, 2]],
};
/** The tune of one round: a list of { p, beat, t, all } sorted by time. `all` marks beats where everyone lets go together. */
export function makeChart(bpm, r = Math.random) {
  const ms = 60000 / bpm, bars = Math.round(SECONDS * 1000 / (ms * 4)), per = [[], [], [], []];
  for (let b = 0; b < bars; b++) {
    const f = b / bars;
    const kind = b === bars - 1 || b % 4 === 3 ? 'all' : pick(f < .2 ? ['round', 'facing'] : f < .55 ? ['facing', 'left', 'right', 'gallop'] : ['gallop', 'canter', 'gallop', 'left'], r);
    BARS[kind].forEach((beats, p) => { for (const x of beats) {
      const beat = COUNT_IN + b * 4 + x, last = per[p].at(-1);
      if (last && beat - last.beat < 2) { if (kind !== 'all') continue; per[p].pop(); } // a thumb needs two beats to pull again
      per[p].push({ p, beat, t: beat * ms, all: false, done: null });
    } });
  }
  const cues = per.flat().sort((a, b) => a.t - b.t);
  for (const c of cues) c.all = per.every(l => l.some(o => o.beat === c.beat));
  return { cues, ms, end: (COUNT_IN + bars * 4) * ms + 500 };
}

export class Round {
  constructor(chart, fuss = 1, share = .67) { // fuss: how fast this cow loses her temper; share: how much of a perfect round fills the bucket
    this.fuss = fuss;
    this.cues = chart.cues; this.end = chart.end; this.milk = 0; this.anger = 0; this.result = null;
    this.goal = share * (chart.cues.length + chart.cues.filter(c => c.all).length / 2);
    this.stats = PLAYERS.map(() => ({ perfect: 0, good: 0, early: 0, late: 0, miss: 0, dry: 0 }));
  }
  /** The next pull a player still has to make. */
  next(p) { return this.cues.find(c => c.p === p && !c.done); }
  /** A thumb let go after a proper pull. Returns the grade. */
  release(p, t) {
    if (this.result) return null;
    const c = this.cues.find(c => c.p === p && !c.done && Math.abs(c.t - t) <= REACH);
    if (!c && t < this.cues[0].t) return null; // still counting in
    if (!c) { this.stats[p].dry++; this.#mood(1.5); return { grade: 'dry' }; }
    const d = t - c.t, a = Math.abs(d);
    return this.#settle(c, a <= PERFECT ? 'perfect' : a <= GOOD ? 'good' : d < 0 ? 'early' : 'late');
  }
  /** Call every frame: finds pulls nobody made, and ends the round. */
  tick(t) {
    const missed = [];
    for (const c of this.cues) { if (c.t + REACH >= t) break; if (!c.done && !this.result) missed.push(this.#settle(c, 'miss')); }
    if (!this.result && t > this.end) this.result = 'time';
    return missed;
  }
  /** The phone dropped every touch (a palm, a fifth finger): nobody is blamed for pulls due about now. */
  forgive(t) { for (const c of this.cues) if (!c.done && Math.abs(c.t - t) < 700) c.done = 'void'; }
  #settle(c, grade) {
    c.done = grade; this.stats[c.p][grade]++;
    const ok = grade === 'perfect' || grade === 'good'; let together = false;
    if (ok) { this.milk += grade === 'perfect' ? 1 : .8; this.#mood(grade === 'perfect' ? -1.6 : -.8); } else this.#mood(grade === 'miss' ? 8.2 : 7.4);
    if (c.all && ok && this.cues.filter(o => o.beat === c.beat).every(o => o.done === 'perfect' || o.done === 'good')) { together = true; this.milk += 2; this.#mood(-4); }
    if (!this.result && this.milk >= this.goal) this.result = 'full';
    return { grade, p: c.p, together };
  }
  #mood(d) { this.anger = Math.max(0, this.anger + (d > 0 ? d * this.fuss : d)); if (this.anger >= 100 && !this.result) this.result = 'kick'; }
}

/** Who is the bad moo-d? One round in five it is nobody (-1). */
export const pickTraitor = (r = Math.random) => r() < .2 ? -1 : Math.floor(r() * 4);
/** Cheese won by each player. `accused` is a player, or -1 when the table blamed nobody. */
export function score({ won, traitor, accused }) {
  return PLAYERS.map((_, p) => p === traitor ? (won ? 0 : 2) + (accused === traitor ? 0 : 1)
    : (won ? 1 : 0) + (accused === traitor ? 1 : 0) + (traitor < 0 && accused === p ? 1 : 0));
}
export const accuracy = s => { const n = s.perfect + s.good + s.early + s.late + s.miss; return n ? (s.perfect + s.good) / n : 0; };
/** A silly title for each player, no two the same. */
export function titles(stats, traitor = -1) {
  const out = Array(4).fill(''), free = () => [0, 1, 2, 3].filter(p => !out[p]);
  if (traitor >= 0) out[traitor] = 'The Bad Moo-d';
  const give = (title, f, min) => { const p = free().sort((a, b) => f(stats[b]) - f(stats[a]))[0]; if (p !== undefined && f(stats[p]) >= min) out[p] = title; };
  give('Legen-dairy', accuracy, .5);
  give('Lactose and found', s => s.miss, 5);
  give('Past your sell-by', s => s.late, 3);
  give('Too quick to curdle', s => s.early, 3);
  give('Pulls for no reason', s => s.dry, 4);
  give('Cream of the crop', accuracy, .75);
  const kind = ['Grate hands', 'Smooth operator', 'Very cultured'], rude = ['Udder disgrace', 'Butter fingers', 'Curd be better', 'Milked it'];
  for (const p of free()) out[p] = (accuracy(stats[p]) >= .75 ? kind : rude).shift() ?? 'Milked it';
  return out;
}
