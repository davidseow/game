// Area maps: fixed per area (seeded), so the player can learn their way around. No DOM.
import { noise } from './pixel.js';
import { MON, IDS } from './monsters.js';
export const MW = 18, MH = 32, CAMP = [9, 28], GATE = [9, 3];
export function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
/** Cells reachable from `from`; returns distance-from map. */
export function flood(solid, from, blocked = () => false) {
  const prev = new Int32Array(MW * MH).fill(-1), q = [from[1] * MW + from[0]]; prev[q[0]] = q[0];
  for (let i = 0; i < q.length; i++) { const x = q[i] % MW, y = q[i] / MW | 0; for (const [a, b] of D4) { const X = x + a, Y = y + b, k = Y * MW + X; if (X < 0 || Y < 0 || X >= MW || Y >= MH || prev[k] >= 0 || solid[k] || blocked(X, Y)) continue; prev[k] = q[i]; q.push(k); } }
  return { prev, cells: q };
}
export function makeMap(area) {
  for (let tryN = 0; ; tryN++) {
    const r = rng(area * 977 + 31 + tryN * 7919), s = area * 53 + tryN * 17, cell = new Uint8Array(MW * MH), path = new Uint8Array(MW * MH), at = (x, y) => y * MW + x;
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const e = x < 1 || y < 3 || x > MW - 2 || y > MH - 2; cell[at(x, y)] = e ? 1 : noise(x * .36 + s, y * .36) > .6 ? 1 : noise(x * .24 + s + 90, y * .24) > .68 ? 2 : 0; }
    let [x, y] = CAMP; const carve = (X, Y, w) => { for (let j = -w; j <= w; j++) for (let i = -w; i <= w; i++) { const a = X + i, b = Y + j; if (a > 0 && b > 2 && a < MW - 1 && b < MH - 1) cell[at(a, b)] = 0; } };
    carve(x, y, 2); let tx = x;
    while (y > GATE[1] + 1) { if (r() < .22) tx = 3 + (r() * (MW - 6) | 0); if (y < 8) tx = GATE[0]; if (x !== tx && r() < .62) x += Math.sign(tx - x); else y--; path[at(x, y)] = 1; carve(x, y, 1); }
    while (x !== GATE[0]) { x += Math.sign(GATE[0] - x); path[at(x, y)] = 1; carve(x, y, 1); }
    path[at(...GATE)] = 1; cell[at(...GATE)] = 0;
    cell[at(GATE[0] - 1, GATE[1])] = cell[at(GATE[0] + 1, GATE[1])] = 3;
    const f = flood(cell, CAMP); for (let i = 0; i < cell.length; i++) if (!cell[i] && f.prev[i] < 0) cell[i] = 1;
    if (f.cells.length < 190) continue;
    const ents = [{ type: 'gate', x: GATE[0], y: GATE[1] }, { type: 'camp', x: CAMP[0] - 1, y: CAMP[1] - 1 }], used = (X, Y, d) => ents.some(e => Math.abs(e.x - X) + Math.abs(e.y - Y) < d);
    const open = f.cells.map(k => [k % MW, k / MW | 0]).filter(([X, Y]) => Math.abs(X - CAMP[0]) + Math.abs(Y - CAMP[1]) > 4 && Y > 5);
    const place = (o, ok, gap) => { for (let i = 0; i < 400; i++) { const [X, Y] = open[r() * open.length | 0]; if (used(X, Y, gap) || !ok(X, Y)) continue; ents.push({ ...o, x: X, y: Y }); const g = flood(cell, CAMP, (a, b) => ents.some(e => e.fix && e.x === a && e.y === b)); if (!o.fix || g.cells.length >= f.cells.length - ents.filter(e => e.fix).length) return; ents.pop(); } };
    for (let i = 0; i < 4; i++) place({ type: 'chest', id: i, fix: 1 }, (X, Y) => !path[at(X, Y)], 5);
    for (let i = 0; i < 2; i++) place({ type: 'sign', id: i, fix: 1 }, (X, Y) => !path[at(X, Y)] && D4.some(([a, b]) => path[at(X + a, Y + b)]), 6);
    const sp = IDS.filter(id => MON[id].area === area && !MON[id].boss && !MON[id].moon);
    for (let n = 0; n < 2; n++) for (const id of sp) place({ type: 'mon', mon: id, id: id + n, fix: MON[id].chest ? 1 : 0 }, (X, Y) => !MON[id].chest || !path[at(X, Y)], 3);
    if (ents.length !== 8 + sp.length * 2) continue;
    return { area, cell, path, ents };
  }
}
