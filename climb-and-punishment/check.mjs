// Proves the mountain works: with the relics you would have, every room, chest and campfire can be reached, and the gates hold without them.
// It plays the real movement code through every position it can find. Run `node check.mjs`, or `node check.mjs 1 20` to look for good seeds from 1 to 20.
import { World, SEEDS, BOSSES, RW, RH } from './world.js';
import { body, step, T, SEAL, CRACK, LADDER, touching } from './move.js';
const KEYS = []; for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const j of [0, 1]) KEYS.push({ x, y, j });
export function reach(W, m, from, limit = 4e6) {
  const seen = new Set(), rooms = new Set(), tiles = new Set(), start = body(from[0], from[1]), todo = [start]; W.crumble = () => {};
  const key = h => (h.x / 8 | 0) + (h.y / 8 | 0) * 500 + ((h.vy + 10) / 3 | 0) * 1e6 + (h.climb ? 1 : 0) * 1e7 + (h.air || 0) * 2e7 + (h.on ? 4e7 : 0) + (h.cling ? 8e7 : 0);
  while (todo.length && seen.size < limit) {
    const h = todo.pop(); const k = key(h); if (seen.has(k)) continue; seen.add(k); rooms.add(Math.floor(h.x / T / RW) + ',' + Math.floor((h.y - 1) / T / RH));
    const near = h.on || h.climb || [-20, -8, 2, 12, 24].some(d => W.at(h.x / T | 0, (h.y + d) / T | 0) === LADDER); // up and down only matter near something to climb
    for (const K of KEYS) { if (K.y && !near) continue; if (K.j && !(h.on || h.climb || h.air || h.cling || h.coyote)) continue; const c = { ...h }; let dead = false; for (let f = 0; f < 7 && !dead; f++) { step(c, { x: K.x, y: K.y, jump: K.j && f === 0, held: K.j || c.vy < 0 }, W, m); tiles.add(Math.floor(c.x / T) + Math.floor((c.y - 1) / T) * 1000); if (touching(c, W, m) === 'lava') dead = true; } if (!dead) todo.push(c); }
  } return { rooms, tiles, n: seen.size };
}
const home = [14 * 1 + (4 * RW + 8) * T, (6 * RH + 10) * T];
export function test(seed, loud, only = null, quick = false) {
  const bad = [], stages = [[{}, 'WT', 'bailiff'], [{ ram: 1 }, 'WTM', 'mole'], [{ ram: 1, spring: 1 }, 'WTMK', 'clock'], [{ ram: 1, spring: 1, sticky: 1 }, 'WTMKF', 'cold'], [{ ram: 1, spring: 1, sticky: 1, cold: 1 }, 'WTMKFE', 'prosecutor'], [{ ram: 1, spring: 1, sticky: 1, cold: 1, appeal: 1 }, 'WTMKFES', 'judge']];
  for (const [m, lands, boss] of stages) {
    if ((only && boss !== only) || (quick && bad.length)) continue;
    const W = new World(seed); for (let i = 0; i < W.t.length; i++) if ((m.ram && W.t[i] === CRACK) || (m.appeal && W.t[i] === SEAL)) W.t[i] = 0;
    const r = reach(W, m, home); let miss = 0;
    for (const k in W.rooms) { const R = W.rooms[k], want = lands.includes(R.land); if (want && !r.rooms.has(k)) { bad.push(`${boss}: cannot reach ${k} (${R.land})`); miss++; } if (!want && r.rooms.has(k) && !['0,7', '5,9', '4,9', '6,9'].includes(k)) bad.push(`${boss}: gate leaks into ${k} (${R.land})`); }
    for (const s of W.spots) if (['chest', 'fire', 'npc', 'coins', 'board'].includes(s.k) && lands.includes(W.rooms[s.room].land)) { const x = s.x / T | 0, y = (s.y - 1) / T | 0; let ok = false; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (r.tiles.has(x + a + (y + b) * 1000)) ok = true; if (!ok) bad.push(`${boss}: cannot reach the ${s.k} in ${s.room}`); }
    if (loud) console.log(boss.padEnd(11), r.rooms.size, 'rooms', r.n, 'states', miss ? 'MISSING ' + miss : 'ok');
  } return bad;
}
if (import.meta.url === 'file://' + process.argv[1]) {
  const [a, b] = process.argv.slice(2), STAGES = ['bailiff', 'mole', 'clock', 'cold', 'prosecutor', 'judge'];
  if (a && !isNaN(a)) { for (let s = +a; s <= +(b || a); s++) { const r = test(s, 0, null, true); console.log(s, r.length ? r[0] : 'GOOD'); } }
  else if (a) for (const s of SEEDS) { const r = test(s, 1, a); if (r.length) { console.log('seed', s, r.join('\n')); process.exitCode = 1; } }
  else { const { spawn } = await import('node:child_process'); await Promise.all(STAGES.map(x => new Promise(ok => spawn(process.execPath, [process.argv[1], x], { stdio: 'inherit' }).on('exit', c => { if (c) process.exitCode = 1; ok(); })))); } // one process a stage, side by side
  void BOSSES;
}
