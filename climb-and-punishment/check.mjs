// Proves the mountain works: with the relics you would have, every room, chest and campfire can be reached, and the gates hold without them.
// It plays the real movement code through every position it can find. Run `node check.mjs`, `node check.mjs judge` for one stage, or `node check.mjs 1 20` to look for good seeds from 1 to 20.
import { World, SEEDS, RW, RH } from './world.js';
import { body, step, T, SEAL, CRACK, FALSE, LADDER, touching } from './move.js';
const KEYS = []; for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const j of [0, 1]) KEYS.push({ x, y, j });
export function reach(W, m, from, limit = 4e6, until = '') {
  const seen = new Uint8Array(42336000 / 8), rooms = new Set(), bits = new Uint8Array(400 * 400), tiles = { has: k => { const y = Math.round(k / 1000); return bits[(y + 200) * 400 + k - y * 1000 + 100] === 1; } }, start = body(from[0], from[1]), todo = [start]; W.crumble = () => {};
  let n = 0; const key = h => (h.x / 8 + 40 | 0) + 500 * ((h.y / 8 + 240 | 0) + 504 * (((h.vy + 10) / 3 | 0) + 7 * ((h.climb ? 1 : 0) + 2 * ((h.on ? 1 : 0) + 2 * ((h.cling ? 1 : 0) + 2 * (h.air || 0))))));
  while (todo.length && n < limit && !rooms.has(until)) {
    const h = todo.pop(); const k = key(h); if (seen[k >> 3] & 1 << (k & 7)) continue; seen[k >> 3] |= 1 << (k & 7); n++; rooms.add(Math.floor(h.x / T / RW) + ',' + Math.floor((h.y - 1) / T / RH));
    const near = h.on || h.climb || [-20, -8, 2, 12, 24].some(d => W.at(h.x / T | 0, (h.y + d) / T | 0) === LADDER); // up and down only matter near something to climb
    for (const K of KEYS) { if (K.y && !near) continue; if (K.j && !(h.on || h.climb || h.air || h.cling || h.coyote)) continue; const c = { ...h }; let dead = false; for (let f = 0; f < 7 && !dead; f++) { step(c, { x: K.x, y: K.y, jump: K.j && f === 0, held: K.j || c.vy < 0 }, W, m); bits[(Math.floor((c.y - 1) / T) + 200) * 400 + Math.floor(c.x / T) + 100] = 1; if (touching(c, W, m) === 'lava') dead = true; } if (!dead) todo.push(c); }
  } return { rooms, tiles, n };
}
const home = [14 * 1 + (4 * RW + 8) * T, (6 * RH + 10) * T];
// What you can do by the time you fight each boss, and which lands that should open. The last old stage also proves every secret.
const STAGES = { bailiff: [{}, 'WT'], mole: [{ ram: 1 }, 'WTM'], clock: [{ ram: 1, spring: 1 }, 'WTMK'], cold: [{ ram: 1, spring: 1, sticky: 1 }, 'WTMKF'], prosecutor: [{ ram: 1, spring: 1, sticky: 1, cold: 1 }, 'WTMKFE'], judge: [{ ram: 1, spring: 1, sticky: 1, cold: 1, appeal: 1 }, 'WTMKFES'] };
// The upper lands hang in a chain, each behind the last one's boss, so each is proved alone: [what you can do, land, where you come in, the door you came through, the first room of the next land].
const ALL = { ram: 1, spring: 1, sticky: 1, cold: 1, appeal: 1 }, UP = { manager: [ALL, 'C', '4,0', 'r', '9,-2'], godmother: [{ ...ALL, glide: 1 }, 'L', '9,-2', 'l', '1,-4'], tiger: [{ ...ALL, glide: 1 }, 'R', '1,-4', 'r', '9,-6'], warden: [{ ...ALL, glide: 1, loop: 1 }, 'D', '9,-6', 'l', '1,-8'], bill: [{ ...ALL, glide: 1, loop: 1 }, 'H', '1,-8', 'r'] };
const brick = (W, room, d) => { const R = W.rooms[room]; for (let k = 0; k < (d === 'u' ? RW : RH); k++) W.set(d === 'u' ? R.x * RW + k : R.x * RW + (d === 'r' ? RW - 1 : 0), d === 'u' ? R.y * RH : R.y * RH + k, 1); };
export function test(seed, loud, only = null, quick = false) {
  const bad = []; for (const boss in { ...STAGES, ...UP }) {
    const up = UP[boss], [m, lands, from, came, next] = up || STAGES[boss]; if ((only && boss !== only) || (quick && bad.length)) continue;
    const late = !up && boss !== 'judge', W = new World(seed); for (let i = 0; i < W.t.length; i++) if ((m.ram && W.t[i] === CRACK) || (m.appeal && W.t[i] === SEAL) || (!late && W.t[i] === FALSE)) W.t[i] = 0; // false walls stay shut until the last stage
    if (up) { brick(W, from, came); if (next) brick(W, next, 'u'); } else brick(W, '4,0', 'r'); const F = up && W.rooms[from];
    const r = reach(W, m, up ? [(F.x * RW + 4) * T, (F.y * RH + 10) * T] : home), near = s => { const x = s.x / T | 0, y = Math.floor((s.y - 1) / T); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (r.tiles.has(x + a + (y + b) * 1000)) return true; return false; }; let miss = 0, found = 0;
    for (const k in W.rooms) { const R = W.rooms[k], want = lands.includes(R.land); if (want && !r.rooms.has(k) && !(late && R.vault)) { bad.push(`${boss}: cannot reach ${k} (${R.land})`); miss++; } if (!want && r.rooms.has(k) && !['0,7', '5,9', '4,9', '6,9', next].includes(k)) bad.push(`${boss}: gate leaks into ${k} (${R.land})`); }
    for (const s of W.spots) { const R = W.rooms[s.room]; if (!['chest', 'fire', 'npc', 'coins', 'board', 'piece', 'sign'].includes(s.k) || !lands.includes(R.land)) continue; const ok = near(s); if (s.k === 'piece' && ok) found++; if (!ok && !(late && (R.vault || s.k === 'piece'))) bad.push(`${boss}: cannot reach the ${s.k} in ${s.room}`); }
    const all = Object.keys(W.rooms).filter(k => lands.includes(W.rooms[k].land)); for (const L of new Set(all.map(k => W.rooms[k].land))) if (L !== 'T' && W.secrets.filter(q => q.land === L).length !== 5) bad.push(`${L} has ${W.secrets.filter(q => q.land === L).length} secrets`);
    if (next && !r.rooms.has(next)) bad.push(`${boss}: no way on to ${next}`);
    // Once inside a secret room you must be able to walk out again.
    if (!late) for (const k of all) if (W.rooms[k].vault) { const R = W.rooms[k], o = reach(W, m, [(R.x * RW + 3) * T, (R.y * RH + 10) * T], 3e4, W.rooms[k].vault); if (!o.rooms.has(R.vault)) bad.push(`stuck in secret room ${k}`); }
    if (loud) console.log(`seed ${seed}`.padEnd(8), boss.padEnd(11), r.rooms.size, 'rooms', found, 'secrets', r.n, 'states', miss ? 'MISSING ' + miss : 'ok');
  } return bad;
}
/** Run jobs side by side, one process each, leaving two cores free. */
async function share(jobs) { const { spawn } = await import('node:child_process'), { cpus } = await import('node:os'); await Promise.all(Array.from({ length: Math.max(1, cpus().length - 2) }, async () => { while (jobs.length) { const j = jobs.shift(); await new Promise(ok => spawn(process.execPath, [process.argv[1], ...j], { stdio: 'inherit' }).on('exit', c => { if (c) process.exitCode = 1; ok(); })); } })); }
if (import.meta.url === 'file://' + process.argv[1]) {
  const [a, b, c] = process.argv.slice(2);
  if (a === 'one') { const r = test(+b, 1, c); if (r.length) { console.log('seed', b, r.join('\n')); process.exitCode = 1; } }
  else if (a === 'try') { const r = test(+b, 0, null, true); console.log(b, r.length ? r[0] : 'GOOD'); }
  else if (a && !isNaN(a)) await share(Array.from({ length: +(b || a) - a + 1 }, (_, i) => ['try', String(+a + i)]));
  else await share([...Object.keys(STAGES).reverse(), ...Object.keys(UP)].filter(s => !a || s === a).flatMap(s => SEEDS.map(n => ['one', String(n), s])));
}
