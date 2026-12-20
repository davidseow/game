// Balance check: node sim.mjs. Compares a fighter who knows every trick with one who does not.
import { MON, IDS, Battle, stats, newPage, TOOLS } from './monsters.js';
const N = +process.argv[2] || 60, LV = [[1, 3], [4, 6], [7, 8], [9, 11], [12, 14]];
const kit = a => ['blade', 'hammer', 'bow', 'fire', ...(a > 0 ? ['frost'] : []), ...(a > 1 ? ['spark'] : [])];
const mk = (id, lv) => { const a = MON[id].area, s = stats(lv, { mail: a >> 1, edge: a >> 1, vial: a > 2 ? 2 : 0 }); return new Battle({ ...s, hp: s.max, mp: s.mpMax, tools: kit(a), potions: 2, gold: 50 }, id, newPage()); };
const copy = b => { const c = Object.create(Battle.prototype); Object.assign(c, b, { p: structuredClone(b.p), m: structuredClone(b.m), stolen: { ...b.stolen }, used: {}, ev: [], sim: 1, page: b.page }); return c; };
const val = b => b.over === 'won' ? 5 - .1 * b.turns + b.p.hp / b.p.max : b.over === 'fled' ? -.5 : b.p.hp <= 0 ? -5 : b.p.hp / b.p.max - 1.5 * b.m.hp / b.m.max + .03 * b.p.mp + .15 * b.p.potions + (b.m.stun > 0 ? .1 : 0);
const acts = b => [...Object.keys(TOOLS), 'guard', 'dodge', 'instinct', ...(['plume', 'stag', 'simon'].includes(b.id) ? ['study'] : []), ...(b.p.hp < b.p.max * .5 || b.def.given ? ['potion'] : [])].filter(a => b.can(a));
const look = (b, d) => { if (b.over || !d) return val(b); let best = -9; for (const a of acts(b)) { const c = copy(b); c.act(a); best = Math.max(best, look(c, d - 1)); } return best; };
const savvy = b => { let best = -99, pick; for (const a of acts(b)) { let v = 0; for (let i = 0; i < 2; i++) { const c = copy(b); c.act(a); v += look(c, 2); } if (v > best) { best = v; pick = a; } } return pick; };
// Naive: reads nothing. Hits with whatever comes to hand, drinks when low.
const naive = b => { if (b.p.hp < b.p.max * .35 && b.can('potion')) return 'potion'; const o = acts(b).filter(a => a !== 'potion'); const w = o.filter(a => TOOLS[a]); return Math.random() < .8 && w.length ? w[Math.random() * w.length | 0] : o[Math.random() * o.length | 0]; };
const masher = t => b => b.p.hp < b.p.max * .35 && b.can('potion') ? 'potion' : b.can(t) ? t : 'guard';
const run = (id, lv, f, n) => { let w = 0, t = 0, h = 0; const facts = {}; for (let i = 0; i < n; i++) { const b = mk(id, lv); while (!b.over && b.turns < 60) b.act(f(b)); if (b.over === 'won') { w++; h += b.p.hp / b.p.max; } t += b.turns; for (const k in b.page.facts) if (b.page.facts[k] === 2) facts[k] = (facts[k] || 0) + 1; } return { w: Math.round(100 * w / n), t: (t / n).toFixed(1), h: w ? Math.round(100 * h / w) : 0, facts }; };
console.log('monster'.padEnd(13), 'lv  SAVVY win turns hp% secret%   NAIVE win turns   best masher');
for (const id of IDS) {
  const d = MON[id], lv = LV[d.area][d.boss ? 1 : 0] , s = run(id, lv, savvy, Math.min(N, 24)), n = run(id, lv, naive, N * 4);
  const ms = kit(d.area).map(t => [t, run(id, lv, masher(t), N).w]).sort((a, b) => b[1] - a[1])[0];
  console.log(id.padEnd(13), String(lv).padEnd(3), String(s.w).padStart(8), s.t.padStart(6), String(s.h).padStart(4), String(Math.round(100 * (s.facts[d.facts[0][0]] || 0) / Math.min(N, 24))).padStart(6), String(n.w).padStart(13), n.t.padStart(6), '   ', ms.join(' '));
}
