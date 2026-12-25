// Builds a stage out of hand-made pieces. The same stage number always gives the same stage.
// Lanes are bits: 1 is the near lane, 2 is the far lane, 3 is both. y is up; the ground starts at 0.
import { AREAS, STAGES } from './data.js';

export function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const DEEP = 14;

class Builder {
  constructor(stage, plus) {
    this.stage = stage; this.area = AREAS[stage.area]; this.rand = rng(977 * stage.id + 31 + plus * 7919); this.plus = plus;
    this.hard = stage.id / 11; this.x = 0; this.y = 0; this.low = 0;
    Object.assign(this, { solids: [], spikes: [], springs: [], movers: [], foes: [], dew: [], crates: [], spots: [], flags: [], rains: [], arenas: [], signs: [], rollers: [], log: [] });
  }
  r(a, b) { return a + (b - a) * this.rand(); }
  int(a, b) { return Math.floor(this.r(a, b + 1)); }
  pick(list) { return list[Math.floor(this.rand() * list.length)]; }
  lane() { return this.rand() < .5 ? 0 : 1; }
  /** Solid ground from dx to dx + w. */
  ground(dx, w, mask = 3, dy = 0) { this.solids.push({ x0: this.x + dx, x1: this.x + dx + w, y0: this.y - DEEP, y1: this.y + dy, mask, kind: 'ground' }); this.low = Math.min(this.low, this.y + dy); }
  block(dx, w, h, mask) { this.solids.push({ x0: this.x + dx, x1: this.x + dx + w, y0: this.y, y1: this.y + h, mask, kind: 'block' }); }
  shelf(dx, dy, w, mask = 3) { this.solids.push({ x0: this.x + dx, x1: this.x + dx + w, y0: this.y + dy - .3, y1: this.y + dy, mask, kind: 'shelf', one: true }); }
  petal(dx, dy, w, mask = 3) { this.solids.push({ x0: this.x + dx, x1: this.x + dx + w, y0: this.y + dy - .25, y1: this.y + dy, mask, kind: 'petal', one: true, fall: 0 }); }
  mover(dx, dy, w, ax, ay, time, mask = 3, phase = 0) { this.movers.push({ cx: this.x + dx, cy: this.y + dy, w, ax, ay, time, mask, phase, one: true, kind: 'mover' }); }
  spike(dx, w, mask) { this.spikes.push({ x0: this.x + dx, x1: this.x + dx + w, y: this.y, mask }); }
  spring(dx, dy = 0, mask = 3, power = 21) { this.springs.push({ x: this.x + dx, y: this.y + dy, mask, power, squash: 0 }); }
  foe(dx, id = this.pick(this.area.foes), dy = 0, lane = this.lane(), elite) {
    if (!elite && this.stage.id > 1 && this.rand() < .05 + .05 * this.hard + .08 * this.plus) elite = this.pick(['big', 'swift', 'spiky']);
    if (id === 'mite') for (let i = 1; i < 3; i++) this.foes.push({ id, x: this.x + dx + i * .9, y: this.y + dy, lane: i % 2 });
    this.foes.push({ id, x: this.x + dx, y: this.y + dy, lane, elite: id === 'mite' ? undefined : elite });
  }
  drops(dx, dy, n, lane, step = .9, arc = 0) { for (let i = 0; i < n; i++) this.dew.push({ x: this.x + dx + i * step, y: this.y + dy + arc * Math.sin(Math.PI * i / Math.max(1, n - 1)), lane }); }
  crate(dx, dy = 0, lane = this.lane()) { this.crates.push({ x: this.x + dx, y: this.y + dy, lane }); }
  spot(dx, dy, lane) { this.spots.push({ x: this.x + dx, y: this.y + dy, lane }); }
  go(w) { this.x += w; }
  walker() { const w = this.area.foes.filter(f => !['worm', 'dangler'].includes(f)); return this.pick(w); }
}

// Each piece draws itself from the builder's cursor and moves the cursor on. All start and end on both lanes.
const PIECES = {
  meadow(b) { const w = b.int(11, 15); b.ground(0, w); const n = 3 + (b.hard > .3) + (b.rand() < b.hard); for (let i = 0; i < n; i++) b.foe(4 + i * (w - 5) / n); b.drops(3, .5, 5, b.lane()); if (b.rand() < .5) b.crate(w - 2.5); b.go(w); },
  gap(b) { const g = b.r(2.2, 3.3); b.ground(0, 5); b.drops(4.6, 1.6, 4, b.lane(), g / 3, .9); b.ground(5 + g, 6); b.foe(5 + g + 4); if (b.hard > .4) b.foe(5 + g + 2.6); b.go(11 + g); },
  // Holes in one lane at a time: hop across as you run
  weave(b) { b.ground(0, 4); let x = 4, side = b.lane(); const n = b.int(3, 5); for (let i = 0; i < n; i++) { b.ground(x, 3.6, side ? 2 : 1); b.drops(x + .9, .5, 3, side); x += 3.6; b.ground(x, 1.9); x += 1.9; side = 1 - side; } b.ground(x, 3); b.foe(x + 1.5); b.spot(4 + 1.8, 1.9, 1 - (b.dew.at(-n * 3)?.lane ?? 0)); b.go(x + 3); },
  // Walls in one lane at a time
  slalom(b) { const n = b.int(3, 4); let side = b.lane(); b.ground(0, 4 + n * 5); for (let i = 0; i < n; i++) { const x = 4 + i * 5; b.block(x, 1.5, 4.2, 1 << side); if (i) b.foe(x - 1.6, b.walker(), 0, 1 - side); if (i === 1) b.spot(x - .9, .7, side); side = 1 - side; } b.go(4 + n * 5); },
  steps(b) { const up = b.y < 2.5; b.ground(0, 4); for (let i = 1; i < 4; i++) b.ground(4 + (i - 1) * 3.2, 3.2, 3, (up ? 1 : -1) * i * 1.1); const old = b.y; b.go(13.6); b.y = old + (up ? 3.3 : -3.3); b.ground(0, 5); b.foe(3); if (b.hard > .15) b.foe(4.2); b.drops(.6, .5, 4, b.lane()); b.go(5); },
  briar(b) { const n = b.int(3, 5); b.ground(0, 5 + n * 3.4); let side = b.lane(); for (let i = 0; i < n; i++) { b.spike(4 + i * 3.4, 2, 1 << side); b.drops(4.3 + i * 3.4, .5, 2, 1 - side); side = 1 - side; } if (b.hard > .3) b.foe(4 + n * 3.4, b.walker()); b.go(5 + n * 3.4); },
  lilies(b) { const n = b.int(3, 4); b.ground(0, 4); let x = 4; for (let i = 0; i < n; i++) { x += b.r(1.8, 2.5); const dy = b.r(-.4, 1); b.shelf(x, dy, 2.6); b.drops(x + .7, dy + .5, 2, b.lane()); if (i === 1) b.spot(x + 1.3, dy + 2.9, b.lane()); x += 2.6; } x += 2; b.ground(x, 5); b.foe(x + 3.4); b.go(x + 5); },
  petals(b) { const n = b.int(3, 5); b.ground(0, 4); let x = 4; for (let i = 0; i < n; i++) { x += 1.7; b.petal(x, (i % 2) * .5, 2.2); b.drops(x + .6, 1 + (i % 2) * .5, 2, i % 2); x += 2.2; } x += 1.7; b.ground(x, 4); b.go(x + 4); },
  ferry(b) { b.ground(0, 4); b.mover(4 + 4.2, 0, 3, 2.7, 0, 4.4); b.drops(5, 1.6, 7, b.lane()); b.ground(12.6, 5); b.foe(15.4); b.spot(8.4, 3.2, b.lane()); b.go(17.6); },
  lift(b) { b.ground(0, 5); b.block(5 + 3.2, 6, 4.6, 3); b.ground(5 + 3.2, 6); b.mover(6.6, 2.1, 2.4, 0, 2.4, 4.2); b.ground(5, 3.2); b.drops(9, 5.1, 5, b.lane()); b.crate(12.6, 4.6); b.spot(13.4, 5.3, b.lane()); b.go(14.2); b.ground(0, 5); b.foe(3.4); b.go(5); },
  // The far lane climbs to a high road; the near lane stays down with the foes
  highroad(b) { b.ground(0, 20); b.shelf(3.5, 1.7, 2.2, 2); b.shelf(6.6, 3.3, 9, 2); b.drops(7.2, 3.8, 8, 1); b.crate(14.6, 3.3, 1); b.spot(15, 5.4, 1); b.foe(8, b.walker(), 0, 0); b.foe(13, b.walker(), 0, 0); if (b.hard > .3) b.foe(10.5, b.walker(), 3.3, 1); b.drops(8, .5, 4, 0); b.go(20); },
  bounce(b) { b.ground(0, 5); b.spring(4.1); b.block(6.4, 8.5, 5, 3); b.ground(5, 9.9); b.drops(4.1, 2.5, 4, b.lane(), 0); b.dew.slice(-4).forEach((d, i) => { d.y += i; }); b.foe(12.6, b.walker(), 5); b.spot(4.1, 7.6, b.lane()); b.go(14.9); b.ground(0, 4); b.go(4); },
  shrooms(b) { b.ground(0, 4); let x = 4; const n = b.int(2, 3); for (let i = 0; i < n; i++) { x += 2.6; b.shelf(x - .9, -1, 1.8); b.spring(x, -1, 3, 16.5); b.drops(x - .5, 2.4, 3, b.lane(), .5); x += 2.4; } b.spot(x - 2.4, 4.2, b.lane()); b.ground(x + .4, 5); b.foe(x + 3.4); b.go(x + 5.4); },
  tunnel(b) { b.ground(0, 14); b.block(3, 9, 3.6, 0); b.solids.pop(); b.solids.push({ x0: b.x + 3, x1: b.x + 12, y0: b.y + 2.6, y1: b.y + 4.2, mask: 3, kind: 'roof' }); b.foe(6, b.walker()); b.foe(9.6, b.walker()); b.shelf(1.2, 2.1, 1.6); b.drops(4.5, 4.7, 6, b.lane()); b.spot(11, 5, b.lane()); b.go(14); },
  // Things fall from above in a rhythm, one lane and then the other
  rain(b) { const n = b.int(3, 4); b.ground(0, 5 + n * 3.6); for (let i = 0; i < n; i++) { b.rains.push({ x: b.x + 4.6 + i * 3.6, y: b.y, lane: i % 2, every: 2.6 - .5 * b.hard, phase: i * .45 }); b.drops(4.2 + i * 3.6, .5, 2, i % 2); } b.foe(5 + n * 3.6 - 1.4); b.go(5 + n * 3.6); },
  // Something round comes rolling down the lanes
  rollers(b) { b.ground(0, 18); b.rollers.push({ x: b.x + 17, y: b.y, every: 2.5 - .4 * b.hard, reach: 16 }); b.drops(4, .5, 6, 0, 1.8); b.spot(15, 1.8, 1); b.block(17.6, 1.2, 1.6, 3); b.go(18); b.ground(0, 5); b.foe(3.6); b.go(5); },
  pantry(b) { b.ground(0, 12); b.crate(4, 0, 0); b.crate(5.2, 0, 0); b.crate(4.6, 1, 0); b.crate(7.4, 0, 1); b.crate(8.6, 0, 1); b.foe(10); b.foe(6.4); b.go(12); },
  spikeshelf(b) { const n = b.int(2, 3); b.ground(0, 5 + n * 5); b.spike(4, n * 5 - .6, 3); for (let i = 0; i < n; i++) { b.shelf(3.6 + i * 5 + .4, 1.5, 3, i % 2 ? 1 : 3); b.drops(4.6 + i * 5, 2, 2, 0); } b.go(5 + n * 5); },
  ambush(b) { b.ground(0, 18); const f = () => ({ id: b.walker(), lane: b.lane() }), waves = [[f(), f(), f()].slice(0, 2 + (b.hard > .3)), [f(), f(), { ...f(), elite: b.stage.id > 0 ? b.pick(['big', 'swift', 'spiky']) : undefined }]]; b.arenas.push({ x0: b.x + 2, x1: b.x + 16, y: b.y, waves, prize: true }); b.go(18); },
};
const TEACH = { gap: 0, meadow: 0, highroad: 0, weave: 0, steps: 0, pantry: 0, bounce: 0, slalom: 0, lilies: 1, briar: 1, petals: 2, rain: 3, ferry: 3, tunnel: 3, shrooms: 3, lift: 4, rollers: 6, spikeshelf: 5 };

export function build(id, plus = 0) {
  const stage = STAGES[id], b = new Builder(stage, plus);
  b.ground(-14, 22); b.solids.push({ x0: -16, x1: -14, y0: -DEEP, y1: 30, mask: 3, kind: 'wall' });
  b.go(8);
  if (id === 0) b.signs.push({ x: 2, text: 'move' });
  const flag = () => { b.ground(0, 4); b.flags.push({ x: b.x + 2, y: b.y }); b.go(4); };
  const known = Object.keys(TEACH).filter(k => TEACH[k] <= id + plus * 12), fresh = known.filter(k => TEACH[k] === id && id);
  const n = stage.kind === 'boss' ? 4 : 12 + Math.min(4, stage.area + (stage.n === 2 ? 1 : 0));
  const first = id === 0 ? ['meadow', 'gap', 'weave', 'pantry', 'highroad'] : fresh;
  let last = '', bag = [];
  for (let i = 0; i < n; i++) {
    if (!bag.length) bag = [...known].sort(() => b.rand() - .5);
    let k = i && first.length && (id === 0 || i % 2) ? first.shift() : bag.pop();
    if (k === last) k = bag.pop() || 'meadow';
    if (stage.kind !== 'boss' && i === Math.floor(n * .75)) k = 'ambush';
    if (id === 0 && i === 0) k = 'meadow';
    const from = b.x; PIECES[k](b); last = k; b.log.push({ k, x0: from, x1: b.x });
    if (stage.kind !== 'boss' && i === Math.floor(n / 2) - 1) { flag(); b.ground(0, 9); b.shrine = { x: b.x + 4.5, y: b.y }; b.go(9); }
    if (i === Math.floor(n / 4) - 1 && stage.kind !== 'boss' || i === Math.floor(n * .75)) flag();
  }
  if (stage.kind !== 'run') { flag(); b.ground(0, 30); b.arenas.push({ x0: b.x + 5, x1: b.x + 24, y: b.y, boss: stage.kind === 'boss' ? b.area.boss : 'twin', duel: stage.kind === 'duel' }); b.go(30); }
  b.ground(0, 26); b.exit = { x: b.x + 6, y: b.y }; b.go(6);
  b.solids.push({ x0: b.x + 14, x1: b.x + 16, y0: -DEEP, y1: b.y + 30, mask: 3, kind: 'wall' });
  // Three golden seeds, spread along the stage
  const spots = b.spots.sort((p, q) => p.x - q.x), seeds = [];
  if (stage.kind === 'boss') seeds.push(...spots.slice(0, 1)); else for (let i = 0; i < 3 && spots.length; i++) seeds.push(spots.splice(Math.floor(i * spots.length / Math.max(1, 3 - i) * .8), 1)[0]);
  seeds.sort((p, q) => p.x - q.x);
  // Nobody should start inside a foe's reach, right after a flag or in the first steps
  b.foes = b.foes.filter(f => f.x > 9);
  return { id, stage, area: b.area, plus, solids: b.solids, spikes: b.spikes, springs: b.springs, movers: b.movers, foes: b.foes, dew: b.dew, crates: b.crates, seeds, flags: b.flags, rains: b.rains, rollers: b.rollers, arenas: b.arenas, shrine: b.shrine, exit: b.exit, signs: b.signs, log: b.log, length: b.x, low: b.low };
}
