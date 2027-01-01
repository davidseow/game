// Builds the mountain: one connected map of 20 by 12 tile rooms. The same seed always gives the same mountain. No drawing.
import { AIR, ROCK, LEDGE, LADDER, SPIKE, LAVA, CRACK, SEAL, SPRING, CRUMB, BELTL, BELTR, FALSE, WIND, T } from './move.js';
import { LANDS, FOES } from './data.js';
export const RW = 20, RH = 12;
const PLAN = ['.....SS...', '...FSSSF..', '.FFFFFFFF.', '.FFFFFFFF.', 'KKKKKKKKKK', 'WWWKKKKWWW', 'WWWWTTWWWW', 'MMMMMMMMMM', 'MMMMMMMMMM', 'EEEEEEEEEE', '.EEEEEEEE.'];
export const COLS = 10, ROWS = PLAN.length, TOP = 10; // TOP: how many rows of rooms sit above row 0. Their y is below zero, so the rooms in old saves keep their names
// Ways between lands, and the relic each one needs. Everything else is joined at random inside its own land.
const GATES = [[3, 6, 'r', 'door'], [5, 6, 'r', 'door'], [4, 6, 'r', 'door'], [0, 7, 'u', 'ladder'], [0, 7, 'r', 'crack'], [4, 6, 'u', 'high'], [2, 4, 'u', 'wall'], [5, 9, 'u', 'ladder'], [5, 9, 'r', 'door'], [4, 9, 'r', 'door'], [3, 1, 'r', 'seal'], [4, 1, 'r', 'door'], [5, 1, 'r', 'door'], [6, 1, 'u', 'ladder'], [5, 0, 'r', 'door']];
const LOCKED = new Set(['0,7', '5,9', '4,1', '5,1', '6,1', '6,0']); // joined only by the gates above
export const BOSSES = { '9,5': 'bailiff', '9,8': 'mole', '9,4': 'clock', '8,2': 'cold', '8,10': 'prosecutor', '5,0': 'judge' };
const BOSSWAY = { '9,5': '8,5', '9,8': '8,8', '9,4': '8,4', '8,2': '7,2', '8,10': '7,10' };
export const CAMPS = ['4,6', '7,6', '1,6', '8,5', '1,7', '5,8', '8,8', '4,5', '1,4', '8,4', '2,3', '5,3', '7,2', '3,1', '5,9', '2,9', '7,10', '4,1', '6,0'];
// The upper mountain, one land at a time, each with its own dice, so a change to one never moves another. way: joins to what is already there. boss: [room, who, the room you come from].
const UPPER = {
  C: { rows: { 0: '....C.....', '-1': 'CCCCC.....', '-2': '.CCCCCCCC.' }, way: [[4, 0, 'r', 'door'], [4, 0, 'u', 'ladder']], boss: ['8,-2', 'manager', '7,-2'], camps: ['4,0', '1,-1', '4,-2', '7,-2'] },
  L: { rows: { '-2': '.........L', '-3': '...LLLLLLL', '-4': '..LLLLLLL.' }, way: [[8, -2, 'r', 'door'], [9, -2, 'u', 'ladder']], boss: ['2,-4', 'godmother', '3,-4'], camps: ['9,-2', '6,-3', '3,-4'] },
  R: { rows: { '-4': '.R........', '-5': '.RRRRRRR..', '-6': '..RRRRRRR.' }, way: [[1, -4, 'r', 'door'], [1, -4, 'u', 'ladder']], boss: ['8,-6', 'tiger', '7,-6'], camps: ['1,-4', '4,-5', '7,-6'] },
  D: { rows: { '-6': '.........D', '-7': '...DDDDDDD', '-8': '..DDDDDDD.' }, way: [[8, -6, 'r', 'door'], [9, -6, 'u', 'ladder']], boss: ['2,-8', 'warden', '3,-8'], camps: ['9,-6', '6,-7', '3,-8'] },
  H: { rows: { '-8': '.H........', '-9': '.HHHHHHH..', '-10': '..HHHHHHHH' }, way: [[1, -8, 'r', 'door'], [1, -8, 'u', 'ladder'], [8, -10, 'r', 'door']], boss: ['8,-10', 'bill', '7,-10'], camps: ['1,-8', '4,-9', '7,-10', '9,-10'] },
};
for (const k in UPPER) { const U = UPPER[k]; BOSSES[U.boss[0]] = U.boss[1]; BOSSWAY[U.boss[0]] = U.boss[2]; CAMPS.push(...U.camps); LOCKED.add(U.camps[0]); } LOCKED.add('9,-10');
// Secret rooms: [room, the room beside it, which wall of that room hides the way in, and how: low, high (needs a relic) or boss (behind one)].
const VAULTS = {
  W: [['-1,5', '0,5', 'l', 'low'], ['10,6', '9,6', 'r', 'high']], M: [['-1,8', '0,8', 'l', 'low'], ['10,7', '9,7', 'r', 'high']], K: [['-1,4', '0,4', 'l', 'high'], ['10,4', '9,4', 'r', 'boss']],
  F: [['9,3', '8,3', 'r', 'low'], ['0,2', '1,2', 'l', 'high']], E: [['0,10', '1,10', 'l', 'low'], ['9,10', '8,10', 'r', 'boss']], S: [['7,0', '6,0', 'r', 'low'], ['6,-1', '6,0', 'u', 'high']],
  C: [['5,-1', '4,-1', 'r', 'low'], ['0,-2', '0,-1', 'u', 'high']], L: [['2,-3', '3,-3', 'l', 'low'], ['9,-4', '8,-4', 'r', 'high']], R: [['0,-5', '1,-5', 'l', 'low'], ['1,-6', '2,-6', 'l', 'high']],
  D: [['2,-7', '3,-7', 'l', 'low'], ['9,-8', '9,-7', 'u', 'high']], H: [['0,-9', '1,-9', 'l', 'low'], ['1,-10', '2,-10', 'l', 'high']],
};
// # rock, = ledge, ^ spikes, ~ lava, o spring, z crumbling ledge, < > moving belt, m walker, f flier, t sits still, c coins, b pot, C chest
const ROOMS = {
  any: [
    ['..................', '..................', '......c...f.......', '.....=====........', '.............C....', '............====..', '...====...........', '..........b.......', '....m....====..m..', '##################'],
    ['..................', '.......cc.........', '.......f..........', '...====...====....', '..................', '..................', '.C....======...b..', '====..........====', '......m....m......', '##################'],
    ['..................', '..............c...', '..f..........===..', '.............===..', '.======...........', '..............m...', '........=====.....', '...b..............', '..===...m......t..', '########^^########'],
    ['..................', '..................', '...C.....f........', '..====......====..', '..................', '.......b..........', '......#####.......', '.....########.....', '.m..#########.m...', '##################'],
    ['..................', '....c.......c.....', '.........f........', '....==......==....', '..................', '..................', '....==..==..==....', '..............b...', '.t.............m..', '####^^^^^^########'],
    ['..................', '...............C..', '..............====', '.........f........', '.........===......', '..................', '....====..........', '..............b...', '.o......m...m.....', '##################'],
    ['..................', '..................', '.cc......f......c.', '====..........====', '....==......==....', '..................', '.......====.......', '..b............b..', '.....m...t...m....', '##################'],
    ['..................', '.....f............', '..........cc......', '.........=====....', '...===............', '..............===.', '.......===........', '.C................', '.===....m......m..', '##########^^######'],
  ],
  W: [
    ['..................', '........cc........', '..f....====....f..', '..................', '...====....====...', '..................', '.......====.......', '.b............b...', '....m...t....m....', '##################'],
    ['..................', '.................C', '..............====', '..........f.......', '..........===.....', '..................', '....o...====......', '...###............', '.m.###.....m...b..', '##################'],
  ],
  M: [
    ['..................', '..f...............', '......c...........', '.....zzzz...===...', '..................', '.===..........C...', '.............====.', '......zzzz........', '.b..........m...m.', '####^^^^^^^^######'],
    ['####..........####', '###............###', '##....f.....f...##', '#....====..........', '..................', '..................', '.....====.====....', '..b.............C.', '...m.......m..###.', '##################'],
  ],
  K: [
    ['..................', '...c..........c...', '..................', '.>>>>>>....<<<<<<.', '..................', '..................', '....<<<<<.>>>>>...', '..b...............', '...m......t....m..', '##################'],
    ['..................', '....C.............', '...====....f......', '..........====....', '..................', '.................b', '..===<<<<<===.====', '..................', '..m....m......m...', '######^^^^########'],
  ],
  F: [
    ['..................', '..f..........f....', '.......cc.........', '......=====.......', '..................', '..................', '..====......====..', 'C...............b.', '===..m....m....===', '##################'],
    ['...##........##...', '...##........##...', '....#...f....#....', '..................', '....zzz....zzz....', '..................', '.......zzzz.......', '..b.............C.', '....t....m....====', '#####^^^^^^#######'],
  ],
  E: [
    ['..................', '........f.........', '...c..........c...', '..===........===..', '..................', '......==..==......', '...==........==...', '...............b..', '.m..............m.', '####~~~~~~~~~#####'],
    ['..................', '..............f...', '.C................', '====....zzz.......', '.............===..', '......==..........', '..===......===....', '..................', '.b..m.........m...', '#######~~~########'],
  ],
  S: [
    ['..................', '.....c......c.....', '..f............f..', '.====..====..====.', '..................', '..................', '....====..====....', '..b............b..', '...m...m....m.....', '##################'],
    ['..................', '........C.........', '.......====.......', '...f..........f...', '...====....====...', '..................', '.o....======....o.', '.#..............#.', '.#...m....m.....#.', '######^^^^^^######'],
  ],
  C: [
    ['..................', '......c....c......', '...f..........f...', '.zzzz..====..zzzz.', '..................', '..................', '====..zzzzzz..====', '..b............b..', '.o...m....m.....o.', '####^^######^^####'],
    ['..................', '..............C...', '.f..........=====.', '.....zzzz.........', '..................', '.===.........===..', '.......===........', '..b.......f.......', '.....t......m...o.', '##################'],
  ],
  L: [
    ['..................', '..C...........c...', '=====....w...====.', '.........w........', '...f.....w....f...', '.........w........', '..====...w..====..', '.........w........', '.m...m...w....m.b.', '##################'],
    ['..................', '.......c..c.......', '..w..========..w..', '..w............w..', '..w..f.....f...w..', '..w............w..', '..w...======...w..', '..w............w..', '..w.b..m..m..b.w..', '##################'],
  ],
  R: [
    ['..................', '.f......c.......f.', '......=====.......', '..................', '.<<<<<......>>>>>.', '..................', '......=====.......', '..b.............C.', '...m.....m.....===', '####^^^####^^^####'],
    ['..................', '...c..........c...', '..====......====..', '.......f..........', '.......====.......', '..................', '.====........====.', '..................', '...m..t....m..b...', '##################'],
  ],
  D: [
    ['..................', '.C..............c.', '####..........####', '..................', '......>>>>>>......', '....f........f....', '..====......====..', '...............b..', '..m....m....m.....', '##################'],
    ['..................', '..c....f.......c..', '.====........====.', '..................', '......z====z......', '..................', '..====......====..', '................C.', '.b..t...m....m....', '#####^^####^^#####'],
  ],
  H: [
    ['..................', '..f...........f...', '......c....c......', '.....========.....', '..................', '..................', '..====......====..', '...............C..', '.o..m.....m...===.', '##################'],
    ['..................', '..c............c..', '.====...w....====.', '........w.........', '...f....w.....f...', '........w.........', '.....===w===......', '........w.........', '..m..b..w..t..m...', '##################'],
  ],
};
const PLAIN = Array(9).fill('.'.repeat(18)).concat('#'.repeat(18));
const SPECIAL = {
  town: PLAIN, camp: ['..................', '..................', '..................', '..................', '..................', '..................', '..................', '..................', '..................', '##################'],
  boss: ['..................', '..................', '..................', '..................', '..................', '..................', '..====......====..', '..................', '..................', '##################'],
  high: ['..................', '..................', '..................', '..................', '..................', '..................', '..................', '...............b..', '..m............m..', '##################'],
  vault: ['..................', '..................', '..................', '...====....====...', '........P.........', '.......====.......', '..................', '..====......====..', '.b..............b.', '##################'],
  lake: ['..................', '..................', '..................', '..................', '..................', '..................', '..................', '..................', '..................', '#~~~~~~~~~~~~~~~~#'],
};
export const maker = seed => { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
export const SEEDS = [5, 1, 4, 6, 8, 9, 12, 14, 16, 24]; // all proved by check.mjs; each retrial uses the next one
const CODE = { '#': ROCK, '=': LEDGE, '^': SPIKE, '~': LAVA, o: SPRING, z: CRUMB, '<': BELTL, '>': BELTR, w: WIND };

export class World {
  /** plain: no secrets and no upper mountain. Today's Climb uses it, so that everybody gets the very same mountain. */
  constructor(seed = SEEDS[0], { plain } = {}) {
    this.seed = seed; this.x0 = -RW; this.y0 = -TOP * RH; this.w = (COLS + 2) * RW; this.h = (ROWS + TOP) * RH; this.secrets = []; this.dug = new Set(); this.t = new Uint8Array(this.w * this.h).fill(ROCK); this.rooms = {}; this.spots = []; this.links = []; this.crumbs = new Map(); this.r = maker(seed * 7919);
    this.grow(PLAN, GATES); if (!plain) for (const L in UPPER) { this.r = maker(seed * 6007 + L.charCodeAt(0)); this.grow(UPPER[L].rows, UPPER[L].way); } this.levels(); if (!plain) { this.signs(); for (const L in VAULTS) this.hide(L); }
  }
  idx(x, y) { return (y - this.y0) * this.w + x - this.x0; }
  at(x, y) { x -= this.x0; y -= this.y0; return x < 0 || y < 0 || x >= this.w || y >= this.h ? ROCK : this.t[y * this.w + x]; }
  set(x, y, v) { x -= this.x0; y -= this.y0; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.t[y * this.w + x] = v; }
  roomAt(px, py) { return this.rooms[Math.floor(px / T / RW) + ',' + Math.floor(py / T / RH)]; }
  smash(x, y) { const todo = [[x, y]], out = []; while (todo.length) { const [a, b] = todo.pop(); if (![CRACK, SEAL, FALSE].includes(this.at(a, b))) continue; this.set(a, b, AIR); out.push([a, b]); todo.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); } this.onSmash?.(out); return out; }
  crumble(px, py) { const y = Math.floor(py / T), k = [px - 4, px + 4].map(p => Math.floor(p / T)); for (const x of k) { const q = this.idx(x, y); if (this.t[q] === CRUMB && !this.crumbs.has(q)) { this.crumbs.set(q, 0); this.onCrumble?.(x, y); } } }
  gone(x, y) { const c = this.crumbs.get(this.idx(x, y)); return c > 34; }
  tickCrumbs() { for (const [k, v] of this.crumbs) if (v > 210) this.crumbs.delete(k); else this.crumbs.set(k, v + 1); }
  link(a, b, dir, kind) { this.links.push({ a, b, dir, kind, up: this.r() < .3 && kind === 'door' && dir === 'r', at: 5 + Math.floor(this.r() * 10) }); const A = this.rooms[a], B = this.rooms[b], back = { r: 'l', u: 'd' }; A.ways[dir] = kind; B.ways[back[dir]] = kind; }
  join(fresh, ways) {
    const step = { r: [1, 0], u: [0, -1] }, done = new Set(); for (const [x, y, d, k] of ways) { const b = (x + step[d][0]) + ',' + (y + step[d][1]); this.link(x + ',' + y, b, d, k); done.add(x + ',' + y + d); }
    const edges = []; for (const k of fresh) for (const d of ['r', 'u']) {
      const A = this.rooms[k], b = (A.x + step[d][0]) + ',' + (A.y + step[d][1]), B = this.rooms[b]; if (!B || B.land !== A.land || done.has(k + d) || LOCKED.has(k) || LOCKED.has(b)) continue; if ((BOSSES[k] && BOSSWAY[k] !== b) || (BOSSES[b] && BOSSWAY[b] !== k)) continue; edges.push([k, b, d]);
    }
    for (let i = edges.length - 1; i > 0; i--) { const j = Math.floor(this.r() * (i + 1)); [edges[i], edges[j]] = [edges[j], edges[i]]; }
    const top = {}, find = k => top[k] === undefined || top[k] === k ? k : top[k] = find(top[k]), lake = e => e.includes('4,9') || e.includes('6,9');
    // A lava lake is a crossing: keep it a simple corridor. The left and right woods only meet through the village.
    for (const e of edges) { const [a, b, d] = e; if (lake(e) && d === 'u') continue; const p = find(a), q = find(b); if (p !== q) { top[p] = q; this.link(a, b, d, d === 'r' ? 'door' : 'ladder'); } else if (this.r() < .3) this.link(a, b, d, d === 'r' ? 'door' : 'ladder'); }
  }
  fill(R) {
    const high = ['high', 'wall'].includes(R.ways.u); R.kind = R.land === 'T' ? 'town' : BOSSES[R.id] ? 'boss' : CAMPS.includes(R.id) ? 'camp' : ['4,9', '6,9'].includes(R.id) ? 'lake' : ''; R.boss = BOSSES[R.id];
    let L = high && R.kind !== 'town' ? SPECIAL.high : SPECIAL[R.kind]; if (!L) { const pool = this.r() < (UPPER[R.land] ? .6 : .42) ? ROOMS[R.land] : ROOMS.any; do L = pool[Math.floor(this.r() * pool.length)]; while (pool.length > 1 && L === this.last); this.last = L; if (this.r() < .5) L = L.map(s => [...s.padEnd(18, '.').slice(0, 18)].reverse().join('').replace(/[<>]/g, c => c === '<' ? '>' : '<')); }
    const ox = R.x * RW, oy = R.y * RH; R.marks = []; L.forEach((s, j) => { for (let i = 0; i < 18; i++) { const c = s[i], code = CODE[c]; this.set(ox + 1 + i, oy + 1 + j, code ?? AIR); if (code === undefined && c !== '.') R.marks.push({ c, x: ox + 1 + i, y: oy + 1 + j }); } });
  }
  open({ a, b, dir, kind, up, at }) {
    const A = this.rooms[a], B = this.rooms[b], ox = A.x * RW, oy = A.y * RH;
    if (dir === 'r') {
      if (A.kind || B.kind) up = false; const y0 = oy + (up ? 1 : 7), c = kind === 'crack' ? CRACK : kind === 'seal' ? SEAL : AIR; for (let y = y0; y < y0 + 3; y++) for (const x of [ox + 19, ox + 20]) this.set(x, y, c);
      for (let y = y0; y < y0 + 3; y++) for (const x of [ox + 17, ox + 18, ox + 21, ox + 22]) if (this.at(x, y) !== LADDER) this.set(x, y, AIR);
      const wide = kind === 'door' && !up && !A.boss && !B.boss && 'WTFSCLRH'.includes(A.land) && 'WTFSCLRH'.includes(B.land); if (wide) for (let y = oy + 2; y < oy + 7; y++) for (const x of [ox + 19, ox + 20]) this.set(x, y, AIR); // outdoors, rooms run into each other
      if (up) { for (const x of [ox + 16, ox + 17, ox + 18, ox + 21, ox + 22, ox + 23]) if (this.at(x, oy + 4) === AIR) this.set(x, oy + 4, LEDGE); for (const x of [ox + 14, ox + 15, ox + 16, ox + 23, ox + 24, ox + 25]) if (this.at(x, oy + 7) === AIR) this.set(x, oy + 7, LEDGE); for (const x of [ox + 19, ox + 20]) this.set(x, oy + 4, ROCK); }
      else for (const x of [ox + 17, ox + 18, ox + 21, ox + 22]) if (this.at(x, oy + 10) !== LAVA || kind !== 'door') this.set(x, oy + 10, ROCK);
      return;
    }
    if (kind === 'ladder') { const x = ox + at; for (let y = oy - 2; y < oy + 10; y++) this.set(x, y, LADDER); if (this.at(x, oy + 10) !== LADDER) this.set(x, oy + 10, ROCK); for (const q of [x - 1, x + 1]) { this.set(q, oy - 2, ROCK); this.set(q, oy - 3, this.at(q, oy - 3) === ROCK ? AIR : this.at(q, oy - 3)); } for (let y = oy - 4; y < oy - 2; y++) if (this.at(x, y) !== LADDER) this.set(x, y, AIR); return; }
    for (let x = ox + 9; x < ox + 12; x++) { for (let y = oy - 1; y < oy + 10; y++) this.set(x, y, AIR); this.set(x, oy - 2, LEDGE); for (let y = oy - 5; y < oy - 2; y++) this.set(x, y, AIR); }
    if (kind === 'high') for (let x = ox + 9; x < ox + 12; x++) { this.set(x, oy + 5, LEDGE); this.set(x, oy, LEDGE); }
    else for (let y = oy; y < oy + 7; y++) { this.set(ox + 8, y, ROCK); this.set(ox + 12, y, ROCK); }
  }
  /** Turn a room's marks into foes, chests, coins and pots. */
  stock(R) {
    const keep = m => this.at(m.x, m.y) === AIR, F = LANDS[R.land].foes, spot = (k, m, o = {}) => this.spots.push({ k, x: m.x * T + 8, y: m.y * T + T, room: R.id, ...o }); let n = 0;
    for (const m of R.marks) {
      if (!keep(m)) continue; if (m.c === 'C') spot('chest', this.down(m), { rare: this.r() < .22 }); else if (m.c === 'c') spot('coins', this.down(m)); else if (m.c === 'b') spot('pot', this.down(m));
      else if (F && this.r() < .88) { const fly = ['eagle', 'owl', 'ghost', 'imp', 'juror', 'gargoyle', 'wisp', 'memo', 'brolly', 'form', 'bail', 'gull', 'jelly'], still = ['toad', 'clerk', 'wisp', 'spider', 'mug', 'warder'], hangs = f => FOES[f].ai === 'drop', pool = F.filter(f => m.c === 'f' ? fly.includes(f) || hangs(f) : m.c === 't' ? still.includes(f) || !fly.includes(f) : !fly.includes(f)); const f = (pool.length ? pool : F)[Math.floor(this.r() * (pool.length || F.length))]; spot('foe', hangs(f) ? this.roof(m) : m.c === 'f' ? m : this.down(m), { foe: f, n: n++ }); }
    }
    const mid = { x: R.x * RW + 10, y: R.y * RH + 9 }; if (R.kind === 'camp') spot('fire', { x: this.clear(R), y: mid.y }); if (R.boss) spot('foe', { x: mid.x + 4, y: mid.y }, { foe: R.boss, boss: 1 });
    if (R.id === '4,6') { spot('fire', { x: mid.x + 6, y: mid.y }); spot('board', { x: mid.x - 4, y: mid.y }); spot('npc', { x: mid.x - 7, y: mid.y }, { who: 'bless' }); }
    if (R.id === '5,6') ['hob', 'dolores', 'forge', 'pavlova', 'slick'].forEach((who, i) => spot('npc', { x: R.x * RW + 2 + i * 4, y: mid.y }, { who }));
  }
  clear(R) { const o = R.x * RW; for (const d of [10, 7, 13, 4, 15]) { let ok = true; for (let y = 7; y < 10; y++) for (let x = d - 1; x <= d + 1; x++) if (this.at(o + x, R.y * RH + y) !== AIR) ok = false; if (ok) return o + d; } return o + 10; }
  down(m) { let y = m.y; while (this.at(m.x, y + 1) === AIR) y++; return [SPIKE, LAVA].includes(this.at(m.x, y + 1)) ? m : { ...m, y }; }
  roof(m) { let y = m.y; while (this.at(m.x, y - 1) === AIR) y--; return { ...m, y }; }
  /** Wooden signs that say where a way goes and what it takes. d is how many tiles from the left. */
  signs() {
    const put = (room, d, t) => { const R = this.rooms[room]; for (const k of [d, d - 1, d + 1, d - 3, d + 3, d + 5, d - 5]) { const x = R.x * RW + k, y = R.y * RH + 9; if (k > 1 && k < 18 && this.at(x, y) === AIR && this.at(x, y - 1) === AIR && this.at(x, y + 1) === ROCK && !this.spots.some(s => s.room === room && s.k !== 'foe' && Math.abs(s.x / T - x - .5) < 1.6)) { this.spots.push({ k: 'sign', x: x * T + 8, y: y * T + T, room, id: 'sign' + room, t }); return; } } }, L = LANDS, lv = k => `Level ${L[k].lv[0]} and up`;
    const down = this.links.find(l => l.a === '5,9' && l.dir === 'u'); put('5,8', down.at + 3, { to: '5,9', land: 'E', dir: 'Down', lv: L.E.lv[0], say: lv('E') }); put('4,6', 13, { to: '4,5', land: 'K', dir: 'Up', lv: L.K.lv[0], relic: 'spring', say: 'Needs Spring Heels' }); put('2,4', 15, { to: '2,3', land: 'F', dir: 'Up', lv: L.F.lv[0], relic: 'sticky', say: 'Needs Sticky Fingers' }); put('3,1', 15, { to: '4,1', land: 'S', dir: 'This way', lv: L.S.lv[0], relic: 'appeal', say: 'Needs a Letter of Appeal' });
  }
  /** Add rooms to the mountain: lay them out, join them, carve them and fill them. */
  grow(rows, ways) {
    const fresh = [], old = this.links.length; for (const k of Object.keys(rows).sort((a, b) => a - b)) for (let x = 0; x < COLS; x++) { const L = rows[k][x], y = +k; if (L !== '.') { const id = x + ',' + y; this.rooms[id] = { x, y, id, land: L, ways: {}, kind: '' }; fresh.push(id); } }
    this.join(fresh, ways); for (const k of fresh) this.fill(this.rooms[k]); for (const l of this.links.slice(old)) this.open(l); for (const k of fresh) this.stock(this.rooms[k]);
  }
  /** A way in is hidden while its false wall still stands. */
  hidden(R) { return !!R?.vault && this.at(...R.door) === FALSE; }
  /** Five secrets a land: a false floor, a false wall between two rooms, a hollow in a wall, and two secret rooms. Each keeps one piece of that land's treasure. They have their own dice, so nothing else on the mountain moves. */
  hide(L) {
    const r = this.r = maker(this.seed * 131 + L.charCodeAt(0) * 7), mine = Object.values(this.rooms).filter(R => R.land === L), open = mine.filter(R => ['', 'camp'].includes(R.kind) && !['high', 'wall'].includes(R.ways.u)), plain = open.filter(R => !R.kind), used = new Set(), is = (x, y, ...k) => k.includes(this.at(x, y)), R0 = R => [R.x * RW, R.y * RH];
    const free = (R, x0, x1, y0, y1) => !this.spots.some(s => s.room === R.id && s.x / T > x0 - .6 && s.x / T < x1 + 1.6 && (s.y - 1) / T > y0 - 1 && (s.y - 1) / T < y1 + 1), pick = a => { const fresh = a.filter(c => !used.has(c.room)), q = fresh.length ? fresh : a, c = q[Math.floor(r() * q.length)]; if (c) used.add(c.room); return c; };
    const keep = (n, kind, room, cells, x, y) => { for (const c of cells) { this.set(c[0], c[1], FALSE); this.dug.add(this.idx(c[0], c[1])); } this.secrets.push({ id: L + n, land: L, kind, room, cells }); this.spots.push({ k: 'piece', x, y, room, id: L + n }); };
    const pits = (from = plain) => { const out = []; for (const R of from) { const [ox, oy] = R0(R); for (let x = ox + 3; x < ox + 16; x++) { let ok = free(R, x - 1, x + 2, oy + 7, oy + 10); for (let q = x - 1; q <= x + 2; q++) ok &&= is(q, oy + 10, ROCK) && is(q, oy + 11, ROCK) && is(q, oy + 12, ROCK) && is(q, oy + 9, AIR) && is(q, oy + 8, AIR); if (ok) out.push({ room: R.id, cells: [[x, oy + 10], [x + 1, oy + 10], [x, oy + 11], [x + 1, oy + 11]], x: (x + 1) * T, y: (oy + 12) * T }); } } return out; };
    const nooks = () => { const out = []; for (const R of open) { const [ox, oy] = R0(R); for (const s of [1, -1]) { const e = s > 0 ? ox + 19 : ox, i = e - s; for (let y = oy + 3; y <= oy + 9; y++) if (is(i, y, AIR) && is(i, y - 1, AIR) && is(i, y + 1, ROCK, LEDGE) && [y - 2, y - 1, y, y + 1].every(q => is(e, q, ROCK) && is(e + s, q, ROCK)) && free(R, i, i, y - 1, y)) out.push({ room: R.id, cells: [[e, y], [e, y - 1]], x: e * T + 8, y: (y + 1) * T }); } } return out; };
    const passes = () => { const out = []; for (const R of plain) { const B = this.rooms[(R.x + 1) + ',' + R.y]; if (!plain.includes(B) || R.ways.r) continue; const [ox, oy] = R0(R), e = ox + 19; if ([8, 9].every(y => is(e - 1, oy + y, AIR) && is(e, oy + y, ROCK) && is(e + 1, oy + y, ROCK) && is(e + 2, oy + y, AIR)) && [e - 1, e, e + 1, e + 2].every(x => is(x, oy + 10, ROCK))) out.push({ room: R.id, cells: [8, 9].flatMap(y => [[e, oy + y], [e + 1, oy + y]]), x: (e + 1) * T, y: (oy + 10) * T }); } return out; };
    for (const [n, kinds] of [[0, [['floor', pits]]], [1, [['passage', passes], ['floor', pits]]], [2, [['hollow', nooks], ['floor', pits]]]]) for (const [kind, f] of kinds) { const c = pick(f()) || (f === pits && pick(pits(open))); if (c) { keep(n, kind, c.room, c.cells, c.x, c.y); break; } }
    VAULTS[L].forEach(([id, host, d, how], i) => {
      const H = this.rooms[host], [x, y] = id.split(',').map(Number), R = this.rooms[id] = { x, y, id, land: L, ways: {}, kind: 'vault', vault: host, lv: H.lv, far: H.far }, [hx, hy] = R0(H), [ox, oy] = [x * RW, y * RH], cells = [];
      SPECIAL.vault.forEach((s, j) => { for (let q = 0; q < 18; q++) { const c = s[q]; this.set(ox + 1 + q, oy + 1 + j, CODE[c] ?? AIR); if (c === 'b') this.spots.push({ k: 'pot', x: (ox + 1 + q) * T + 8, y: (oy + 2 + j) * T, room: id, id: 'vp' + L + i + q }); } });
      if (d === 'u') { for (let q = hx + 9; q < hx + 12; q++) { for (let k = hy; k > hy - 3; k--) cells.push([q, k]); for (const k of [3, 6]) this.set(q, hy + k, LEDGE); } }
      else { const e = d === 'r' ? hx + 19 : hx, s = d === 'r' ? 1 : -1, ys = how === 'high' ? [1, 2, 3] : [8, 9]; for (const k of ys) { cells.push([e, hy + k], [e + s, hy + k]); for (const q of [e - s, e - 2 * s, e + 2 * s, e + 3 * s]) if (is(q, hy + k, ROCK, SPRING)) this.set(q, hy + k, AIR); } if (how !== 'high') for (const q of [e - s, e - 2 * s]) this.set(q, hy + 10, ROCK); }
      R.door = cells[0]; keep(3 + i, 'room', id, cells, (ox + 10) * T - 8, (oy + 6) * T); this.spots.push({ k: 'chest', x: (ox + (d === 'u' ? 4 : 10)) * T, y: (oy + 10) * T, room: id, id: 'vault' + L + i, rare: 1 });
    });
  }
  /** Foes get stronger the further a room is from where you enter its land. */
  levels() {
    const near = {}, go = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] }, start = ['4,6']; near['4,6'] = 0; const inLand = { '4,6': 0 };
    while (start.length) { start.sort((a, b) => near[a] - near[b]); const k = start.shift(), R = this.rooms[k]; for (const d in R.ways) { const b = (R.x + go[d][0]) + ',' + (R.y + go[d][1]); if (near[b] !== undefined || !this.rooms[b]) continue; near[b] = near[k] + 1; inLand[b] = this.rooms[b].land === R.land ? inLand[k] + 1 : 0; start.push(b); } }
    const far = {}; for (const k in inLand) far[this.rooms[k].land] = Math.max(far[this.rooms[k].land] || 1, inLand[k]); for (const k in this.rooms) { const R = this.rooms[k], [a, b] = LANDS[R.land].lv; R.far = near[k]; R.lv = Math.round(a + (b - a) * Math.min(1, (inLand[k] || 0) / far[R.land])); }
  }
}
