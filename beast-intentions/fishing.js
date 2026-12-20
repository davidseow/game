// Fishing: rings on the water mark a fish. Tap when the float goes under, hold to reel, let go when the fish darts.
// step() is plain logic with no DOM, so it can be tested in node. The scene itself is in game.js.
import { G, ramp, flat, tex, hash } from './pixel.js';
import { MW, MH, CAMP, flood } from './map.js';
const PI = Math.PI;
/** rare: 0 common, 1 uncommon, 2 rare. cm: smallest and largest. look: [length, height, body, belly, extra]. */
export const FISH = {
  minnow: { n: 'Minnow Problem', area: 0, rare: 0, cm: [4, 11], t: 'Small. Keeps coming up.', look: [15, 6, '#7aa8b8', '#e0ecec'] },
  carp: { n: 'Carpe Diem', area: 0, rare: 1, cm: [30, 70], t: 'Seizes every day, and most bait.', look: [21, 10, '#c88a3a', '#f0dca0', 'whisker'] },
  trout: { n: 'Sir Loin Trout', area: 0, rare: 2, cm: [60, 110], t: 'A knight among fish. Tastes of beef.', look: [24, 10, '#8a5a9a', '#f0c0a0', 'crown'] },
  eel: { n: 'Eel Advised', area: 1, rare: 0, cm: [40, 90], t: 'Has never once made a good choice.', look: [26, 4, '#4a6a4a', '#a8b880'] },
  bass: { n: 'Bass Clef', area: 1, rare: 1, cm: [35, 75], t: 'Hums when you hold it. Low notes only.', look: [21, 11, '#5a7a4a', '#d8dca8', 'spine'] },
  cat: { n: 'Cattish', area: 1, rare: 2, cm: [80, 160], t: 'Not quite a cat. It is sore about it.', look: [25, 11, '#6a5a6a', '#c8b8b0', 'whisker'] },
  bream: { n: 'Bone Bream', area: 2, rare: 0, cm: [20, 45], t: 'All skeleton, no regrets.', look: [19, 9, '#d8d0b4', '#f4f0dc', 'bone'] },
  kipper: { n: 'Grim Kipper', area: 2, rare: 1, cm: [30, 60], t: 'It comes for us all, usually at breakfast.', look: [21, 8, '#3a3450', '#8a80a8', 'spine'] },
  mackerel: { n: 'Holy Mackerel', area: 2, rare: 2, cm: [50, 100], t: 'Glows gently. Forgives you.', look: [24, 9, '#e0d48a', '#fffbe0', 'halo'] },
  krill: { n: 'Chill Krill', area: 3, rare: 0, cm: [3, 9], t: 'Extremely relaxed about being caught.', look: [13, 6, '#e08a8a', '#f8d0c8', 'whisker'] },
  cod: { n: 'Cold Shoulder Cod', area: 3, rare: 1, cm: [45, 95], t: 'Will not look at you.', look: [23, 10, '#7aa0c8', '#e8f4fc', 'spine'] },
  shark: { n: 'Snow Shark', area: 3, rare: 2, cm: [120, 240], t: 'Shaped like a drift. Behaves like one.', look: [27, 11, '#c8d8e8', '#ffffff', 'fin'] },
  herring: { n: 'Red Hot Herring', area: 4, rare: 0, cm: [15, 35], t: 'A clue to nothing at all.', look: [18, 7, '#e04a2a', '#ffc070'] },
  smelt: { n: 'Smelt', area: 4, rare: 1, cm: [20, 50], t: 'Was a sword once.', look: [22, 7, '#8a94a8', '#ffb050', 'spine'] },
  magma: { n: 'Magma Carpa', area: 4, rare: 2, cm: [90, 215], t: 'Grants you certain basic rights.', look: [26, 12, '#5a2a30', '#ff9a3c', 'crown'] },
};
/** Draw a fish facing left. */
export function drawFishInto(g, id, x = 32, y = 20) {
  const [l, h, a, b, extra] = FISH[id].look, A = ramp(a), B = ramp(b), dark = ramp(a, 1.1);
  if (extra === 'halo') g.glow(x - l * .5, y, 20, '#fff0a0', .5);
  g.p([[x + l * .7, y], [x + l + 9, y - h * .9], [x + l + 5, y], [x + l + 9, y + h * .9]], dark, { bev: 1.2 });
  if (extra === 'fin') g.p([[x - 4, y - h * .7], [x + 6, y - h * 1.8], [x + 9, y - h * .6]], dark, { bev: 1.2 });
  if (extra === 'spine') for (let i = 0; i < 5; i++) g.k(x - 9 + i * 5, y - h * .7, -PI / 2 + .4, h * .75, 1.8, dark);
  if (extra === 'bone') { g.l([[x - 8, y, 1.6], [x + l, y, 1.2]], A); for (let i = 0; i < 6; i++) g.l([[x - 5 + i * 4, y - h * (.95 - i * .1), 1], [x - 4 + i * 4, y, 1], [x - 5 + i * 4, y + h * (.95 - i * .1), 1]], A); g.e(x - 13, y, 7.5, h * .85, A); } else {
    g.e(x, y, l, h, A, { t: tex.scales(4, .16) }).e(x - 2, y + h * .42, l * .78, h * .5, B, { deco: 1 });
    g.p([[x - 2, y + 1], [x + 8, y + h * .9], [x + 8, y - 1]], dark, { bev: 1 });
  }
  const ex = extra === 'bone' ? x - 14 : x - l * .62; g.e(ex, y - h * .22, 2.8, 2.8, flat('#f8f4e0')).e(ex - .6, y - h * .2, 1.4, 1.4, flat('#1c1020'));
  if (extra === 'whisker') g.ln(x - l + 2, y + 2, x - l - 4, y + 7, '#3a2a2a').ln(x - l + 4, y + 4, x - l, y + 10, '#3a2a2a');
  if (extra === 'crown') g.p([[ex - 4, y - h * .75], [ex - 5, y - h * .75 - 7], [ex - 1, y - h * .75 - 3], [ex + 2, y - h * .75 - 8], [ex + 4, y - h * .75 - 3], [ex + 8, y - h * .75 - 6], [ex + 7, y - h * .75 + 1]], ramp('#ffc83c'), { bev: 1 });
  if (extra === 'halo') g.l([[ex - 4, y - h - 4, 1], [ex + 5, y - h - 5, 1]], ramp('#ffe070'));
  return g;
}
export const fishCanvas = (id, map) => drawFishInto(new G(76, 44), id).finish().canvas(map);
/** A 24-pixel picture for menus. */
export const fishIcon = (id, map) => drawFishInto(new G(24, 24, .36, 0, 5), id).finish().canvas(map);

/** Two water tiles you can stand beside. They move each time you rest. */
export function fishSpots(map, rests) {
  const land = new Set(flood(map.cell, CAMP, (x, y) => map.ents.some(e => e.fix && e.x === x && e.y === y)).cells), out = [];
  const near = [...map.cell.keys()].filter(k => map.cell[k] === 2 && (k / MW | 0) > 4 && (k / MW | 0) < MH - 2 && [1, -1, MW, -MW].some(d => land.has(k + d))).sort((a, b) => hash(a, rests + map.area * 7) - hash(b, rests + map.area * 7));
  for (const k of near) { const x = k % MW, y = k / MW | 0; if (out.length < 2 && out.every(o => Math.abs(o.x - x) + Math.abs(o.y - y) > 8)) out.push({ type: 'fish', id: 'fish' + out.length, x, y }); }
  return out;
}

// [weight, weight under a full moon, pull, seconds of good reeling needed, safe band low, safe band high]
const TIERS = [[10, 6, .9, 2, .34, .86], [5, 6, 1.2, 2.8, .4, .84], [1.6, 5, 1.45, 3.4, .42, .82]];
const BITE = .85;
const settle = (F, rnd) => { F.phase = 'wait'; F.t = 0; F.dip = 0; const n = rnd() * 3 | 0; F.nibbles = Array.from({ length: n }, (_, i) => .9 + i * .9 + rnd() * .4); F.biteAt = 1.2 + n * .9 + rnd() * 1.4; };
/** Drop a line in `area`. */
export function cast(area, moonlit, rnd = Math.random) {
  const ids = Object.keys(FISH).filter(i => FISH[i].area === area), w = ids.map(i => TIERS[FISH[i].rare][moonlit ? 1 : 0]); let r = rnd() * w.reduce((a, b) => a + b, 0), id = ids[0];
  for (let i = 0; i < ids.length; i++) if ((r -= w[i]) <= 0) { id = ids[i]; break; }
  const [lo, hi] = FISH[id].cm, F = { id, area, cm: Math.round(lo + (hi - lo) * Math.pow(rnd(), 1.6)), was: true, ten: .5, got: .3, surge: 0, calm: 1 }; [, , F.pull, F.need, F.lo, F.hi] = TIERS[FISH[id].rare]; settle(F, rnd); return F;
}
/** Move time on. `hold`: a finger is on the screen. Returns what just happened, or null. */
export function step(F, dt, hold, rnd = Math.random) {
  const tapped = hold && !F.was; F.was = hold; F.t += dt; F.dip = Math.max(0, F.dip - dt);
  if (F.phase === 'wait') {
    if (tapped) { settle(F, rnd); return 'scare'; }
    if (F.nibbles.length && F.t > F.nibbles[0]) { F.nibbles.shift(); F.dip = .22; return 'nibble'; }
    if (F.t > F.biteAt) { F.phase = 'bite'; F.t = 0; return 'bite'; }
  } else if (F.phase === 'bite') {
    if (tapped) { F.phase = 'reel'; F.t = 0; F.ten = .5; F.got = .3; F.calm = 1.2; F.surge = 0; return 'hook'; }
    if (F.t > BITE) { settle(F, rnd); return 'missed'; }
  } else if (F.phase === 'reel') {
    let ev = null;
    if (F.surge > 0) { F.surge -= dt; F.bite = Math.min(1, F.bite + dt * 3.5); if (F.surge <= 0) F.calm = .8 + rnd() * 1.2; } else if ((F.calm -= dt) <= 0) { F.surge = .5 + rnd() * .4; F.bite = .1; ev = 'dart'; }
    F.ten += dt * (F.surge > 0 ? hold ? F.pull * 1.1 * F.bite : F.pull * .1 : hold ? .55 : -.5); F.ten = Math.max(0, F.ten);
    F.got += F.ten > F.lo && F.ten < F.hi ? dt * .7 / F.need : -dt * .13;
    if (F.ten >= 1) { F.phase = 'done'; return 'snap'; } if (F.got <= 0) { F.phase = 'done'; return 'gone'; } if (F.got >= 1) { F.phase = 'done'; return 'caught'; }
    return ev;
  }
  return null;
}
/** The cook's order for the day: one common or uncommon fish from a land you have opened, the same all day. */
export const wanted = (day, open) => {
  const ids = Object.keys(FISH).filter(i => FISH[i].area <= open && FISH[i].rare < 2); let h = [...day].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 2654435761), 7);
  h = Math.imul(h ^ h >>> 15, 2246822507); h ^= h >>> 13; return ids[(h >>> 0) % ids.length];
};
/** What the Guild cook pays. */
export const price = (id, cm) => { const f = FISH[id], [lo, hi] = f.cm; return Math.round((9 + f.area * 8) * [1, 1.8, 3.4][f.rare] * (.8 + .6 * (cm - lo) / (hi - lo))); };
