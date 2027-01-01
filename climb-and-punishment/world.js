// Builds the mountain: one connected map of 20 by 12 tile rooms. The same seed always gives the same mountain. No drawing.
import { AIR, ROCK, LEDGE, LADDER, SPIKE, LAVA, CRACK, SEAL, SPRING, CRUMB, BELTL, BELTR, T } from './move.js';
import { LANDS } from './data.js';
export const RW = 20, RH = 12;
const PLAN = ['.....SS...', '...FSSSF..', '.FFFFFFFF.', '.FFFFFFFF.', 'KKKKKKKKKK', 'WWWKKKKWWW', 'WWWWTTWWWW', 'MMMMMMMMMM', 'MMMMMMMMMM', 'EEEEEEEEEE', '.EEEEEEEE.'];
export const COLS = 10, ROWS = PLAN.length;
// Ways between lands, and the relic each one needs. Everything else is joined at random inside its own land.
const GATES = [[3, 6, 'r', 'door'], [5, 6, 'r', 'door'], [4, 6, 'r', 'door'], [0, 7, 'u', 'ladder'], [0, 7, 'r', 'crack'], [4, 6, 'u', 'high'], [2, 4, 'u', 'wall'], [5, 9, 'u', 'ladder'], [5, 9, 'r', 'door'], [4, 9, 'r', 'door'], [3, 1, 'r', 'seal'], [4, 1, 'r', 'door'], [5, 1, 'r', 'door'], [6, 1, 'u', 'ladder'], [5, 0, 'r', 'door']];
const LOCKED = new Set(['0,7', '5,9', '4,1', '5,1', '6,1', '6,0']); // joined only by the gates above
export const BOSSES = { '9,5': 'bailiff', '9,8': 'mole', '9,4': 'clock', '8,2': 'cold', '8,10': 'prosecutor', '5,0': 'judge' };
const BOSSWAY = { '9,5': '8,5', '9,8': '8,8', '9,4': '8,4', '8,2': '7,2', '8,10': '7,10' };
export const CAMPS = ['4,6', '7,6', '1,6', '8,5', '1,7', '5,8', '8,8', '4,5', '1,4', '8,4', '2,3', '5,3', '7,2', '3,1', '5,9', '2,9', '7,10', '4,1', '6,0'];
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
};
const PLAIN = Array(9).fill('.'.repeat(18)).concat('#'.repeat(18));
const SPECIAL = {
  town: PLAIN, camp: ['..................', '..................', '..................', '..................', '..................', '..................', '..................', '..................', '..................', '##################'],
  boss: ['..................', '..................', '..................', '..................', '..................', '..................', '..====......====..', '..................', '..................', '##################'],
  high: ['..................', '..................', '..................', '..................', '..................', '..................', '..................', '...............b..', '..m............m..', '##################'],
  lake: ['..................', '..................', '..................', '..................', '..................', '..................', '..................', '..................', '..................', '#~~~~~~~~~~~~~~~~#'],
};
export const maker = seed => { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
export const SEEDS = [5, 1, 4, 6, 8, 9, 12, 14, 16, 24]; // all proved by check.mjs; each retrial uses the next one
const CODE = { '#': ROCK, '=': LEDGE, '^': SPIKE, '~': LAVA, o: SPRING, z: CRUMB, '<': BELTL, '>': BELTR };

export class World {
  constructor(seed = SEEDS[0]) {
    this.seed = seed; this.w = COLS * RW; this.h = ROWS * RH; this.t = new Uint8Array(this.w * this.h).fill(ROCK); this.rooms = {}; this.spots = []; this.links = []; this.crumbs = new Map(); const r = this.r = maker(seed * 7919);
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) { const L = PLAN[y][x]; if (L !== '.') this.rooms[x + ',' + y] = { x, y, id: x + ',' + y, land: L, ways: {}, kind: '' }; }
    this.join(); for (const k in this.rooms) this.fill(this.rooms[k]); for (const l of this.links) this.open(l); for (const k in this.rooms) this.stock(this.rooms[k]); this.levels();
  }
  at(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? ROCK : this.t[y * this.w + x]; }
  set(x, y, v) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.t[y * this.w + x] = v; }
  roomAt(px, py) { return this.rooms[Math.floor(px / T / RW) + ',' + Math.floor(py / T / RH)]; }
  smash(x, y) { const todo = [[x, y]], out = []; while (todo.length) { const [a, b] = todo.pop(); if (this.at(a, b) !== CRACK && this.at(a, b) !== SEAL) continue; this.set(a, b, AIR); out.push([a, b]); todo.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); } this.onSmash?.(out); return out; }
  crumble(px, py) { const y = Math.floor(py / T), k = [px - 4, px + 4].map(p => y * this.w + Math.floor(p / T)); for (const q of k) if (this.t[q] === CRUMB && !this.crumbs.has(q)) { this.crumbs.set(q, 0); this.onCrumble?.(q % this.w, y); } }
  gone(x, y) { const c = this.crumbs.get(y * this.w + x); return c > 34; }
  tickCrumbs() { for (const [k, v] of this.crumbs) if (v > 210) this.crumbs.delete(k); else this.crumbs.set(k, v + 1); }
  link(a, b, dir, kind) { this.links.push({ a, b, dir, kind, up: this.r() < .3 && kind === 'door' && dir === 'r', at: 5 + Math.floor(this.r() * 10) }); const A = this.rooms[a], B = this.rooms[b], back = { r: 'l', u: 'd' }; A.ways[dir] = kind; B.ways[back[dir]] = kind; }
  join() {
    const step = { r: [1, 0], u: [0, -1] }, done = new Set(); for (const [x, y, d, k] of GATES) { const b = (x + step[d][0]) + ',' + (y + step[d][1]); this.link(x + ',' + y, b, d, k); done.add(x + ',' + y + d); }
    const edges = []; for (const k in this.rooms) for (const d of ['r', 'u']) {
      const A = this.rooms[k], b = (A.x + step[d][0]) + ',' + (A.y + step[d][1]), B = this.rooms[b]; if (!B || B.land !== A.land || done.has(k + d) || LOCKED.has(k) || LOCKED.has(b)) continue; if ((BOSSES[k] && BOSSWAY[k] !== b) || (BOSSES[b] && BOSSWAY[b] !== k)) continue; edges.push([k, b, d]);
    }
    for (let i = edges.length - 1; i > 0; i--) { const j = Math.floor(this.r() * (i + 1)); [edges[i], edges[j]] = [edges[j], edges[i]]; }
    const top = {}, find = k => top[k] === undefined || top[k] === k ? k : top[k] = find(top[k]), lake = e => e.includes('4,9') || e.includes('6,9');
    // A lava lake is a crossing: keep it a simple corridor. The left and right woods only meet through the village.
    for (const e of edges) { const [a, b, d] = e; if (lake(e) && d === 'u') continue; const p = find(a), q = find(b); if (p !== q) { top[p] = q; this.link(a, b, d, d === 'r' ? 'door' : 'ladder'); } else if (this.r() < .3) this.link(a, b, d, d === 'r' ? 'door' : 'ladder'); }
  }
  fill(R) {
    const high = ['high', 'wall'].includes(R.ways.u); R.kind = R.land === 'T' ? 'town' : BOSSES[R.id] ? 'boss' : CAMPS.includes(R.id) ? 'camp' : ['4,9', '6,9'].includes(R.id) ? 'lake' : ''; R.boss = BOSSES[R.id];
    let L = high && R.kind !== 'town' ? SPECIAL.high : SPECIAL[R.kind]; if (!L) { const pool = this.r() < .42 ? ROOMS[R.land] : ROOMS.any; do L = pool[Math.floor(this.r() * pool.length)]; while (pool.length > 1 && L === this.last); this.last = L; if (this.r() < .5) L = L.map(s => [...s.padEnd(18, '.').slice(0, 18)].reverse().join('').replace(/[<>]/g, c => c === '<' ? '>' : '<')); }
    const ox = R.x * RW, oy = R.y * RH; R.marks = []; L.forEach((s, j) => { for (let i = 0; i < 18; i++) { const c = s[i], code = CODE[c]; this.set(ox + 1 + i, oy + 1 + j, code ?? AIR); if (code === undefined && c !== '.') R.marks.push({ c, x: ox + 1 + i, y: oy + 1 + j }); } });
  }
  open({ a, b, dir, kind, up, at }) {
    const A = this.rooms[a], B = this.rooms[b], ox = A.x * RW, oy = A.y * RH;
    if (dir === 'r') {
      if (A.kind || B.kind) up = false; const y0 = oy + (up ? 1 : 7), c = kind === 'crack' ? CRACK : kind === 'seal' ? SEAL : AIR; for (let y = y0; y < y0 + 3; y++) for (const x of [ox + 19, ox + 20]) this.set(x, y, c);
      for (let y = y0; y < y0 + 3; y++) for (const x of [ox + 17, ox + 18, ox + 21, ox + 22]) if (this.at(x, y) !== LADDER) this.set(x, y, AIR);
      const wide = kind === 'door' && !up && !A.boss && !B.boss && 'WTFS'.includes(A.land) && 'WTFS'.includes(B.land); if (wide) for (let y = oy + 2; y < oy + 7; y++) for (const x of [ox + 19, ox + 20]) this.set(x, y, AIR); // outdoors, rooms run into each other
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
      else if (F && this.r() < .88) { const fly = ['eagle', 'owl', 'ghost', 'imp', 'juror', 'gargoyle', 'wisp'], still = ['toad', 'clerk', 'wisp', 'spider'], pool = F.filter(f => m.c === 'f' ? fly.includes(f) || f === 'spider' : m.c === 't' ? still.includes(f) || !fly.includes(f) : !fly.includes(f)); const f = (pool.length ? pool : F)[Math.floor(this.r() * (pool.length || F.length))]; spot('foe', f === 'spider' ? this.roof(m) : m.c === 'f' ? m : this.down(m), { foe: f, n: n++ }); }
    }
    const mid = { x: R.x * RW + 10, y: R.y * RH + 9 }; if (R.kind === 'camp') spot('fire', { x: this.clear(R), y: mid.y }); if (R.boss) spot('foe', { x: mid.x + 4, y: mid.y }, { foe: R.boss, boss: 1 });
    if (R.id === '4,6') { spot('fire', { x: mid.x + 6, y: mid.y }); spot('board', { x: mid.x - 4, y: mid.y }); spot('npc', { x: mid.x - 7, y: mid.y }, { who: 'bless' }); }
    if (R.id === '5,6') ['hob', 'dolores', 'forge', 'pavlova', 'slick'].forEach((who, i) => spot('npc', { x: R.x * RW + 2 + i * 4, y: mid.y }, { who }));
  }
  clear(R) { const o = R.x * RW; for (const d of [10, 7, 13, 4, 15]) { let ok = true; for (let y = 7; y < 10; y++) for (let x = d - 1; x <= d + 1; x++) if (this.at(o + x, R.y * RH + y) !== AIR) ok = false; if (ok) return o + d; } return o + 10; }
  down(m) { let y = m.y; while (this.at(m.x, y + 1) === AIR && y < this.h) y++; return [SPIKE, LAVA].includes(this.at(m.x, y + 1)) ? m : { ...m, y }; }
  roof(m) { let y = m.y; while (this.at(m.x, y - 1) === AIR && y > 0) y--; return { ...m, y }; }
  /** Foes get stronger the further a room is from where you enter its land. */
  levels() {
    const near = {}, go = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] }, start = ['4,6']; near['4,6'] = 0; const inLand = { '4,6': 0 };
    while (start.length) { start.sort((a, b) => near[a] - near[b]); const k = start.shift(), R = this.rooms[k]; for (const d in R.ways) { const b = (R.x + go[d][0]) + ',' + (R.y + go[d][1]); if (near[b] !== undefined || !this.rooms[b]) continue; near[b] = near[k] + 1; inLand[b] = this.rooms[b].land === R.land ? inLand[k] + 1 : 0; start.push(b); } }
    const far = {}; for (const k in inLand) far[this.rooms[k].land] = Math.max(far[this.rooms[k].land] || 1, inLand[k]); for (const k in this.rooms) { const R = this.rooms[k], [a, b] = LANDS[R.land].lv; R.far = near[k]; R.lv = Math.round(a + (b - a) * Math.min(1, (inLand[k] || 0) / far[R.land])); }
  }
}
