// Hero, props, icons, map ground and battle backdrops.
import { G, ramp, flat, tex, px, pack, noise, hash, bayer, clamp, lerp, rgb } from './pixel.js';
const PI = Math.PI;
const SKIN = ramp('#e0a878'), HAIR = ramp('#7a4424'), TUNIC = ramp('#2f8a86'), LEATH = ramp('#7a4e2c'), SCARF = ramp('#d23c3c'), STEEL = ramp('#a8b8cc'), GOLD = ramp('#d9a032'), WOOD = ramp('#8a5a34'), CLOAK = ramp('#3a4a7a'), TROU = ramp('#5a4a58'), BONE = ramp('#e0d4b0');

// ---------- battle hero: faces right, ground y=68 ----------
/** Hats for sale at camp. need: a save test, for hats that are earned rather than bought. */
export const HATS = {
  straw: { n: 'Straw hat', gold: 60 }, pot: { n: 'Cooking pot', gold: 90 }, party: { n: 'Party hat', gold: 120 }, wizard: { n: 'Wizard hat', gold: 180 },
  antlers: { n: 'Antlers', gold: 0, need: S => Object.values(S.pages || {}).filter(p => p.done).length >= 10, why: 'Master 10 beasts' },
  crown: { n: 'Dragon crown', gold: 0, need: S => !!S.bosses?.[4], why: 'Beat Vyrmaxia' },
};
/** A hat on a head centred at x, y with radius r. */
function hatOn(g, k, x, y, r) {
  if (k === 'straw') { g.e(x, y - r * .55, r * 1.85, r * .42, ramp('#e0c068'), { t: tex.fold(0, .9, .2) }).e(x, y - r * .95, r * .92, r * .62, ramp('#e8cc78'), { c: (X, Y) => Y < y - r * .5, t: tex.fold(0, .9, .2) }).l([[x - r * .9, y - r * .62, r * .14], [x + r * .9, y - r * .62, r * .14]], SCARF); }
  if (k === 'pot') { g.e(x, y - r * .45, r * 1.1, r * .95, STEEL, { c: (X, Y) => Y < y - r * .3 }).l([[x - r * 1.15, y - r * .35, r * .16], [x + r * 1.15, y - r * .35, r * .16]], STEEL).l([[x + r * 1.1, y - r * .5, r * .16], [x + r * 2, y - r * .7, r * .16]], WOOD); }
  if (k === 'party') { g.p([[x - r * .75, y - r * .6], [x + r * .75, y - r * .6], [x + r * .15, y - r * 2.5]], ramp('#e86aa8'), { bev: 1, t: (X, Y) => ((Y - X) / (r * .7) & 1) ? -.25 : 0 }).e(x + r * .15, y - r * 2.6, r * .35, r * .35, ramp('#ffe070')); }
  if (k === 'wizard') { g.e(x, y - r * .6, r * 1.7, r * .4, ramp('#4a3a9a')).p([[x - r * 1.05, y - r * .7], [x + r * 1.05, y - r * .7], [x + r * .9, y - r * 1.9], [x + r * 1.7, y - r * 2.6], [x + r * .1, y - r * 2.2]], ramp('#4a3a9a'), { bev: 1.2 }); g.d(x - r * .3, y - r * 1.2, '#ffe070').d(x + r * .4, y - r * 1.6, '#ffe070'); }
  if (k === 'antlers') [-1, 1].forEach(s => g.l([[x + s * r * .45, y - r * .7, r * .18], [x + s * r * .9, y - r * 1.6, r * .16], [x + s * r * .7, y - r * 2.3, r * .13]], WOOD).l([[x + s * r * .85, y - r * 1.35, r * .14], [x + s * r * 1.5, y - r * 1.8, r * .12]], WOOD));
  if (k === 'crown') { g.p([[x - r * .85, y - r * .55], [x - r * .95, y - r * 1.6], [x - r * .45, y - r * 1.1], [x, y - r * 1.8], [x + r * .45, y - r * 1.1], [x + r * .95, y - r * 1.6], [x + r * .85, y - r * .55]], ramp('#ffc83c'), { bev: 1 }).e(x, y - r * .85, r * .2, r * .2, ramp('#e8485a')); }
}
export function hero(g, { pose = 'idle', f = 0, stone, hat } = {}) {
  if (stone) g.mod = () => ramp('#8c8c94');
  const b = [0, .6, 1, .6][f], W = Math.sin(f * PI / 2);
  if (pose === 'down') {
    g.p([[8, 66], [20, 58], [44, 57], [56, 66]], CLOAK, { t: tex.fold(1, .5, .2) }).l([[36, 62, 6], [20, 64, 5], [8, 66, 4]], TUNIC).e(47, 61, 8, 7, SKIN).e(49, 57, 9, 6, HAIR, { t: tex.fur() }).l([[40, 62, 3.4], [36, 64, 3]], SCARF); return;
  }
  const lean = { slash: 5, smash: 4, dodge: -3, hurt: -5, cast: 2, bow: -1 }[pose] || 0, cr = pose === 'guard' ? 5 : pose === 'dodge' ? 8 : pose === 'smash' ? 3 : 0;
  const y = b + cr, X = 28 + lean;
  // cloak and scarf tail
  g.p([[X - 7, 27 + y], [X + 5, 26 + y], [X + 4, 50 + y * .6], [X - 8, 60 + y * .3], [X - 17 - W * 1.5 - lean * .5, 57 + y * .3], [X - 13, 42 + y]], CLOAK, { t: tex.fold(.25, .55, .24) });
  g.l([[X - 4, 25 + y, 3], [X - 13, 25 + y + W, 2.6], [X - 21 - lean * .4, 29 + y - W * 2, 1.4]], SCARF, { t: tex.fold(.5, .8, .15) });
  // legs
  const st = pose === 'slash' || pose === 'smash' ? 8 : pose === 'dodge' ? 9 : 3;
  g.l([[X - 3, 46 + y, 5], [X - 5 - st * .6, 55 + y * .5, 4], [X - 5 - st, 64, 3.6]], TROU).l([[X - 5 - st, 60, 4.4], [X - 5 - st, 65, 4]], LEATH).e(X - 2 - st, 66.4, 5.4, 2.6, LEATH);
  g.l([[X + 4, 46 + y, 5], [X + 5 + st * .7, 55 + y * .5, 4], [X + 4 + st, 64, 3.6]], TROU).l([[X + 4 + st, 60, 4.4], [X + 4 + st, 65, 4]], LEATH).e(X + 8 + st, 66.4, 5.4, 2.6, LEATH);
  // body
  g.l([[X, 32 + y, 8.5], [X, 44 + y, 7.5]], TUNIC, { t: tex.fold(.2, .6, .14) }).p([[X - 8, 44 + y], [X + 8, 44 + y], [X + 10, 53 + y], [X + 2, 51 + y], [X - 9, 54 + y]], TUNIC, { t: tex.fold(0, .8, .2) });
  g.l([[X - 8, 44.5 + y, 1.8], [X + 8, 44.5 + y, 1.8]], LEATH).e(X + 3, 44.5 + y, 2.2, 2.2, GOLD).l([[X - 6, 28 + y, 1.4], [X + 7, 42 + y, 1.4]], LEATH);
  // head
  const hx = X + 3 + (pose === 'hurt' ? -2 : 0), hy = 17 + y;
  g.e(hx, hy, 9, 9, SKIN).e(hx + 8, hy + 1.6, 2, 1.8, SKIN, { j: 1 });
  g.e(hx - 2, hy - 4, 10.5, 7.5, HAIR, { t: tex.fur(.8, .6), c: (x, yy) => yy < hy - 1 || x < hx - 3 }).l([[hx - 9, hy - 2, 4], [hx - 8, hy + 5, 2.6]], HAIR, { t: tex.fur(.8, .6) });
  for (const [a, c, l] of [[hx + 4, -2.3, 5], [hx - 1, -2.5, 7], [hx - 6, -2.8, 7]]) g.l([[a, hy - 8, 3], [a + Math.cos(c) * l, hy - 8 + Math.sin(c) * l, .6]], HAIR);
  g.l([[hx - 9, hy - 4, 1.6], [hx + 8, hy - 4.5, 1.6]], SCARF); if (hat) hatOn(g, hat, hx - 1, hy - 2, 9.5);
  if (pose === 'hurt') g.ln(hx + 2, hy - 1, hx + 6, hy + 2, '#2a1420').ln(hx + 2, hy + 2, hx + 6, hy - 1, '#2a1420'); else g.d(hx + 4, hy - 1, '#2a1420', 2, 3).d(hx + 5, hy - 1, '#ffffff').ln(hx + 2, hy - 3, hx + 6, hy - 3, '#4a2818');
  if (pose === 'hurt' || pose === 'smash' || pose === 'slash') g.e(hx + 4, hy + 5, 2.4, 1.6, flat('#5a1428'), { deco: 1 }); else g.ln(hx + 3, hy + 5, hx + 6, hy + 5, '#8a4a38');
  g.l([[X - 5, 26 + y, 3.2], [X + 6, 27 + y, 3.2]], SCARF, { t: tex.fold(.9, .9, .15) });
  const sh = [X - 1, 31 + y], arm = (ex, ey, hxx, hyy) => g.l([[...sh, 4.4], [ex, ey, 3.6], [hxx, hyy, 3]], TUNIC).e(hxx, hyy, 3.4, 3.4, LEATH);
  const sword = (x, yy, a, l = 24) => { const c = Math.cos(a), s = Math.sin(a); g.p([[x - s * 2.4, yy + c * 2.4], [x + c * l - s * 2, yy + s * l + c * 2], [x + c * (l + 5), yy + s * (l + 5)], [x + c * l + s * 2, yy + s * l - c * 2], [x + s * 2.4, yy - c * 2.4]], STEEL, { bev: 1.6 }).l([[x - s * 5, yy + c * 5, 1.6], [x + s * 5, yy - c * 5, 1.6]], GOLD); };
  const shield = (x, yy, r = 10) => { g.e(x, yy, r * .72, r, WOOD, { t: tex.fold(0, 1.2, .14) }).e(x, yy, r * .34, r * .42, STEEL); for (const a of [0, 1, 2, 3]) g.d(x + Math.cos(a * PI / 2 + .8) * r * .5, yy + Math.sin(a * PI / 2 + .8) * r * .72, '#f0dca0'); };
  if (pose === 'slash') { sword(X + 22, 34 + y, .15, 26); arm(X + 11, 36 + y, X + 20, 34 + y); g.glow(X + 32, 26 + y, 14, '#e8f4ff', .6, 1); } else if (pose === 'smash') { g.l([[X + 12, 40 + y, 2], [X + 32, 50 + y, 2]], WOOD).p([[X + 27, 40 + y], [X + 38, 45 + y], [X + 32, 60 + y], [X + 21, 55 + y]], STEEL, { t: tex.rock(.5, .25), bev: 3 }); arm(X + 9, 40 + y, X + 18, 43 + y); } else if (pose === 'bow') {
    const bx = X + 20, by = 31 + y; g.l([[bx - 3, by - 17, 1], [bx + 3, by - 9, 1.8], [bx + 4, by, 2], [bx + 3, by + 9, 1.8], [bx - 3, by + 17, 1]], WOOD).ln(bx - 3, by - 17, X + 5, by, '#f0ead8').ln(bx - 3, by + 17, X + 5, by, '#f0ead8').l([[X + 5, by, .9], [bx + 8, by, .9]], BONE).k(bx + 8, by, 0, 5, 2, STEEL); g.l([[...sh, 4], [X - 6, 34 + y, 3.4], [X + 5, by, 3]], TUNIC); arm(X + 10, 32 + y, bx + 1, by);
  } else if (pose === 'cast') { arm(X + 10, 30 + y, X + 20, 25 + y); g.glow(X + 25, 22 + y, 9, '#fff2b0', 1, 1); } else if (pose === 'guard') { arm(X + 6, 38 + y, X + 12, 34 + y); shield(X + 15, 33 + y, 15); } else if (pose === 'drink') { arm(X + 10, 34 + y, X + 12, 23 + y); g.l([[X + 12, 22 + y, 3.4], [X + 11, 17 + y, 1.6]], ramp('#e0405a')); } else if (pose === 'study') { arm(X + 8, 40 + y, X + 14, 37 + y); g.p([[X + 8, 32 + y], [X + 16, 34 + y], [X + 24, 31 + y], [X + 24, 41 + y], [X + 16, 44 + y], [X + 8, 42 + y]], BONE, { t: tex.bands(3, .2, 0) }).ln(X + 16, 34 + y, X + 16, 43 + y, '#8a6a48'); } else {
    shield(X - 9, 40 + y, 8); sword(X + 14, 43 + y, pose === 'hurt' ? .9 : -.85, 22); arm(X + 6, 40 + y, X + 13, 42 + y);
  }
}

// ---------- little map hero, 24x32 ----------
export function chibi(g, dir, f, hat) {
  const s = [0, 1, 0, -1][f], y = Math.abs(s) * -1, X = 14;
  const leg = (x, o) => g.l([[x, 23, 2.6], [x + (dir === 'side' ? o * 3 : 0), 28 - (dir !== 'side' && o > 0 ? 1.6 : 0), 2.4]], TROU).e(x + (dir === 'side' ? o * 3 + 1 : 0), 29.4 - (dir !== 'side' && o > 0 ? 1.6 : 0), 3.2, 2, LEATH);
  if (dir !== 'up') g.p([[X - 6, 14 + y], [X + 6, 14 + y], [X + 7, 26 + y], [X - 7, 26 + y]], CLOAK);
  leg(X - 3, s); leg(X + 3, -s);
  g.l([[X, 17 + y, 5.4], [X, 22 + y, 5]], TUNIC).l([[X - 5, 22 + y, 1.1], [X + 5, 22 + y, 1.1]], LEATH);
  if (dir === 'side') g.l([[X, 16 + y, 2.4], [X + 1 + s * 3, 21 + y, 2]], TUNIC); else { g.l([[X - 5, 16 + y, 2.2], [X - 6, 21 + y + s, 2]], TUNIC).l([[X + 5, 16 + y, 2.2], [X + 6, 21 + y - s, 2]], TUNIC); }
  if (dir === 'up') g.p([[X - 5, 13 + y], [X + 5, 13 + y], [X + 7, 26 + y], [X - 7, 26 + y]], CLOAK, { t: tex.fold(0, .9, .2) });
  g.e(X, 8 + y, 7, 7, SKIN);
  if (dir === 'up') g.e(X, 7 + y, 7.6, 7, HAIR, { t: tex.fur(.6) }); else g.e(X - (dir === 'side' ? 1.5 : 0), 5 + y, 7.6, 5, HAIR, { t: tex.fur(.6), c: (x, q) => q < 7 + y || (dir === 'side' && x < X - 2) });
  g.l([[X - 6.5, 5.5 + y, 1.1], [X + 6.5, 5.5 + y, 1.1]], SCARF); if (hat) hatOn(g, hat, X, 6 + y, 7);
  if (dir === 'down') g.d(X - 3, 8 + y, '#2a1420', 1, 2).d(X + 2, 8 + y, '#2a1420', 1, 2); if (dir === 'side') g.d(X + 3, 8 + y, '#2a1420', 1, 2);
  g.l([[X - 4, 14 + y, 1.8], [X + 4, 14 + y, 1.8]], SCARF);
}

// ---------- props: 40x56 cell, base at (20, 52) ----------
export const PROPS = {
  oak(g, v) { const L = ramp(['#4a8a3a', '#5a9640', '#7a9a3a'][v % 3]); g.l([[20, 51, 5], [19, 38, 3.4], [21, 28, 3]], WOOD, { t: tex.fold(0, 1.2, .25) }); for (const [x, y, r] of [[11, 29, 9], [29, 28, 10], [20, 33, 9], [14, 18, 10], [27, 17, 10], [20, 10, 9]]) g.e(x, y, r, r * .85, L, { t: tex.wart(.55, .25) }); if (v === 2) for (let i = 0; i < 6; i++) g.e(8 + hash(i, 3) * 24, 10 + hash(i, 5) * 24, 1.7, 1.7, ramp('#e0483a')); },
  bush(g, v) { const L = ramp('#4f8f3c'); for (const [x, y, r] of [[12, 44, 8], [28, 44, 8], [20, 40, 10]]) g.e(x, y, r, r * .85, L, { t: tex.wart(.5, .25) }); for (let i = 0; i < 5; i++) g.e(10 + hash(i, v) * 20, 36 + hash(i, v + 5) * 10, 1.6, 1.6, ramp(['#f0d040', '#e86a9a', '#ffffff'][v % 3])); },
  rock(g, v) { const R = ramp('#8a8a94'); g.e(20, 44, 14, 10, R, { t: tex.rock(.7) }).e(28, 48, 7, 5, R, { t: tex.rock(.5) }).e(15, 37, 7, 3, ramp('#5f8a44'), { t: tex.shag(.5) }); },
  willow(g, v) { const L = ramp('#5a7a4a'); g.l([[20, 51, 5], [22, 36, 3.6], [18, 22, 3]], ramp('#5a4a3e'), { t: tex.fold(0, 1.2, .3) }); g.e(19, 16, 16, 12, L, { t: tex.shag(.6, .7) }); for (let i = 0; i < 8; i++) { const x = 4 + i * 4.4; g.l([[x, 16, 2.4], [x + Math.sin(i) * 2, 30 + hash(i, v) * 12, .9]], L, { t: tex.fur(.5) }); } },
  deadtree(g, v) { const R = ramp('#5a4a4e'); g.l([[20, 51, 5], [21, 36, 3.6], [18, 22, 2.4], [22, 8, .6]], R, { t: tex.fold(0, 1.2, .3) }).l([[20, 32, 2.4], [32, 22, 1.6], [36, 10, .5]], R).l([[19, 26, 2], [8, 18, 1.4], [5, 8, .5]], R).l([[30, 23, 1.2], [38, 22, .5]], R); },
  reeds(g, v) { for (let i = 0; i < 11; i++) { const x = 7 + i * 2.6, h = 14 + hash(i, v) * 16; g.l([[x, 51, 1.3], [x + (hash(i, 8) - .5) * 5, 51 - h, .7]], ramp('#7a9a4a')); if (i % 3 === 0) g.l([[x + (hash(i, 8) - .5) * 5, 51 - h, 1.8], [x + (hash(i, 8) - .5) * 5, 45 - h, 1.8]], ramp('#6a4028')); } },
  shroom(g, v) { g.l([[20, 51, 5], [20, 34, 4]], BONE).e(20, 31, 16, 10, ramp(v & 1 ? '#7a5ab0' : '#b04a6a'), { c: (x, y) => y < 34 }); for (const [x, y] of [[12, 28], [22, 24], [29, 30]]) g.e(x, y, 2.4, 2, ramp('#c8f0c0')); g.glow(20, 34, 17, '#a0f0c0', .4); },
  pillar(g, v) { const R = ramp('#8c8698'), top = v === 2 ? 26 : 8; g.p([[9, 46], [31, 46], [33, 52], [7, 52]], R, { t: tex.rock(.5, .3) }).p([[12, top], [28, top + (v === 2 ? 5 : 0)], [28, 47], [12, 47]], R, { t: tex.fold(0, 1.3, .2) }); if (v !== 2) g.p([[8, 3], [32, 3], [30, 10], [10, 10]], R, { t: tex.rock(.5, .3) }); g.l([[12, 40, 1], [18, 30, 1], [15, 20, .7]], ramp('#5a7a4a')); },
  grave(g, v) { const R = ramp('#83808e'); if (v & 1) g.p([[17, 22], [23, 22], [23, 30], [31, 30], [31, 36], [23, 36], [23, 51], [17, 51], [17, 36], [9, 36], [9, 30], [17, 30]], R, { t: tex.rock(.5, .4) }); else { g.l([[20, 32, 9], [20, 34, 9]], R, { t: tex.rock(.5, .35) }).p([[11, 34], [29, 34], [30, 51], [10, 51]], R, { j: 1, t: tex.rock(.5, .35) }).ln(15, 34, 25, 34, '#3a3648').ln(15, 38, 24, 38, '#3a3648').ln(16, 42, 25, 42, '#3a3648'); } g.e(20, 51, 13, 3, ramp('#4a5a44'), { t: tex.shag(.5) }); },
  wall(g, v) { const R = ramp('#6f6a80'); g.p([[0, 14 + v * 3], [14, 10], [28, 14], [40, 12 + v * 2], [40, 52], [0, 52]], R, { bev: 1, t: (x, y) => { const r = Math.floor(y / 8), q = ((x + (r & 1) * 6) % 13 + 13) % 13; return (y % 8 < 1.2 || q < 1.2 ? -.3 : 0) + (noise(x * .4, y * .4) - .5) * .25; } }); if (v === 1) { g.l([[20, 36, 1.4], [20, 28, 1.4]], STEEL).flame(20, 29, 5, 12, v); g.glow(20, 24, 12, '#ffb040', .7); } },
  pine(g, v) { const L = ramp('#3a6a5a'), S = ramp('#e4eef8'); g.l([[20, 52, 3.4], [20, 42, 3]], WOOD); for (let i = 0; i < 4; i++) { const y = 42 - i * 10, w = 16 - i * 3.2; g.p([[20, y - 15], [20 + w, y + 3], [20 + w * .4, y + 1], [20, y + 5], [20 - w * .4, y + 1], [20 - w, y + 3]], L, { t: tex.shag(.6, .5), bev: 1 }).p([[20, y - 15], [20 + w * .62, y - 4], [20 + w * .2, y - 6], [20, y - 3], [20 - w * .3, y - 6], [20 - w * .68, y - 2]], S, { bev: 1 }); } },
  icerock(g, v) { const I = ramp('#8ac0e4'); for (const [x, a, l, w] of [[14, -1.9, 22, 6], [27, -1.2, 24, 6], [20, -1.55, 36, 8]]) g.p([[x - w, 51], [x - w * .6 + Math.cos(a) * l * .7, 51 + Math.sin(a) * l * .75], [x + Math.cos(a) * l, 51 + Math.sin(a) * l], [x + w * .7 + Math.cos(a) * l * .6, 51 + Math.sin(a) * l * .7], [x + w, 51]], I, { t: tex.ice(.5), bev: 2.4 }); g.e(20, 51, 15, 3, ramp('#e4eef8')); },
  spire(g, v) { const R = ramp('#4c4048'); for (const [x, t, w] of [[11, 26, 7], [29, 20, 7], [20, 5 + v * 4, 10]]) g.p([[x - w, 52], [x - w * .5, (t + 52) / 2], [x - 1, t], [x + 2, t + 2], [x + w * .6, (t + 52) / 2], [x + w, 52]], R, { t: tex.rock(.6, .5), bev: 2 }); g.ln(17, 50, 20, 38, '#ff8a2c').ln(20, 38, 18, 30, '#e04a1c').ln(28, 50, 30, 42, '#ff8a2c'); },
  crystal(g, v) { const C = ramp(['#d04a6a', '#e0803a', '#a04ac0'][v % 3]); g.glow(20, 40, 19, '#ff8a5a', .5); for (const [x, dx, l, w] of [[13, -5, 18, 5], [28, 5, 20, 5], [20, 0, 32, 7]]) g.p([[x - w, 50], [x - w + dx, 52 - l], [x + dx, 46 - l], [x + w + dx, 52 - l], [x + w, 50]], C, { t: (X) => X < x + dx * .5 ? .12 : -.14, bev: 1.4 }); },
  camp(g, f) { g.p([[2, 50], [12, 18], [26, 18], [22, 50]], ramp('#c8843c'), { t: tex.fold(.2, .6, .12) }).p([[26, 18], [40, 49], [22, 50]], ramp('#a0602c')).p([[25, 28], [33, 50], [23, 50]], flat('#2a1820')).l([[26, 20, 1], [26, 12, 1]], WOOD).p([[26, 10], [35, 13], [26, 17]], SCARF); },
  fire(g, f) { g.glow(20, 44, 20, '#ffb040', .6); for (const [a, c] of [[11, 29], [29, 11]]) g.l([[a, 51, 2.6], [c, 48, 2.2]], WOOD); for (let i = 0; i < 7; i++) g.e(8 + i * 4, 52 + (i % 2), 2.6, 2, ramp('#82808a')); g.flame(20, 50, 8, 22, f); },
  owl(g, f) { const B = ramp('#8a6a4a'), b = f & 2 ? 1 : 0; g.e(20, 40 + b, 10, 11.5, B, { t: tex.shag(.5, .5) }).e(20, 43 + b, 6, 8, ramp('#e0cba0'), { t: tex.scales(3, .2) }).l([[10, 36 + b, 3], [9, 46 + b, 2]], B).l([[30, 36 + b, 3], [31, 46 + b, 2]], B).e(20, 26 + b, 10, 8.5, B, { t: tex.fur(.4) }); for (const x of [15.5, 24.5]) g.e(x, 26 + b, 4.6, 4.6, GOLD).e(x, 26 + b, 3.4, 3.4, ramp('#f8f4e0')).d(x - .5, 25 + b, '#1c1020', 2, 2); g.p([[18.5, 28 + b], [21.5, 28 + b], [20, 32 + b]], ramp('#f0a030')).p([[8, 17 + b], [20, 12 + b], [32, 17 + b], [20, 21 + b]], ramp('#3a3460')).ln(31, 17 + b, 32, 23 + b, '#ffc83c').l([[16, 52, 1.4], [16, 50, 1.2]], ramp('#f0a030')).l([[24, 52, 1.4], [24, 50, 1.2]], ramp('#f0a030')); },
  pedlar(g, f) { const b = f & 2 ? 1 : 0, H = ramp('#7a4a8a'); g.e(25, 32 + b, 12, 13, ramp('#b08048'), { t: tex.fold(.3, .8, .2) }).l([[25, 19 + b, 3], [25, 16 + b, 4]], ramp('#c89858')).p([[10, 30 + b], [24, 30 + b], [28, 52], [6, 52]], H, { t: tex.fold(0, 1, .2) }).e(16, 26 + b, 8, 7.5, H).e(14.5, 27 + b, 5, 5, ramp('#9ab86a')).d(12, 26 + b, '#ffe040', 2, 2).d(16, 26 + b, '#ffe040', 2, 2).ln(12, 30 + b, 17, 30 + b, '#3a5a2a').l([[9, 36 + b, 2], [5, 42 + b, 1.8]], H).e(5, 45 + b, 3.4, 3.8, ramp('#e0b050')); },
  shrine(g, f) { const R = ramp('#7c86a0'); g.glow(20, 28, 19, '#6ad0ff', .35 + .12 * (f & 1)); g.e(20, 50, 13, 4, R, { t: tex.rock(.5) }).p([[11, 50], [13, 18], [20, 10], [27, 18], [29, 50]], R, { t: tex.rock(.5, .3), bev: 2.5 }).e(20, 26, 5, 6, ramp('#48b8f0')).d(18, 23, '#ffffff', 2, 2).ln(16, 37, 24, 37, '#8ae0ff').ln(20, 35, 20, 44, '#8ae0ff').ln(16, 41, 24, 41, '#8ae0ff'); },
  beetle(g, f) { const b = [0, 1, 2, 1][f], Y = 42 - b * 2; g.glow(20, Y, 15, '#ffe060', .5); for (const s of [-1, 1]) g.l([[20 + s * 4, Y - 3, 1], [20 + s * 14, Y - 9 - (f & 1) * 5, 4]], ramp('#d8f0ff')); g.e(20, Y + 1, 8, 7, GOLD, { t: tex.scales(4, .15) }).e(20, Y - 7, 4.6, 3.6, ramp('#a8641c')).ln(20, Y - 4, 20, Y + 7, '#7a4a10').ln(18, Y - 10, 15, Y - 14, '#3a2010').ln(22, Y - 10, 25, Y - 14, '#3a2010').d(17, Y - 8, '#1c1020', 2, 2).d(22, Y - 8, '#1c1020', 2, 2); },
  sign(g) { g.l([[20, 52, 2], [20, 30, 2]], WOOD).p([[6, 22], [32, 21], [37, 28], [32, 35], [6, 36]], ramp('#a87848'), { t: tex.fold(PI / 2, 1, .15) }).ln(10, 26, 28, 26, '#4a2c1c').ln(10, 29, 24, 29, '#4a2c1c').ln(10, 32, 27, 31, '#4a2c1c'); },
};
export const propCanvas = (name, v = 0) => { const g = new G(40, 56, 1, 0, 0); PROPS[name](g, v); return g.finish().canvas(); };
export function gate(open, seals, need) {
  const g = new G(76, 72, 1, 2, 2), R = ramp('#7a7688');
  g.p([[2, 12], [18, 8], [18, 68], [0, 68]], R, { t: tex.rock(.7, .35), bev: 3 }).p([[54, 8], [70, 12], [72, 68], [54, 68]], R, { t: tex.rock(.7, .35), bev: 3 }).p([[0, 14], [14, 2], [58, 2], [72, 14], [56, 20], [16, 20]], R, { t: tex.rock(.7, .35), bev: 3 });
  if (open) { g.p([[18, 20], [54, 20], [54, 68], [18, 68]], flat('#120a1a')); g.glow(36, 46, 22, '#a04ad0', .8, 1); } else { g.p([[18, 20], [36, 20], [36, 68], [18, 68]], WOOD, { t: tex.fold(0, 1.1, .16) }).p([[36, 20], [54, 20], [54, 68], [36, 68]], WOOD, { t: tex.fold(0, 1.1, .16) }); for (const y of [30, 56]) g.l([[18, y, 2], [54, y, 2]], STEEL); }
  for (let i = 0; i < need; i++) { const x = 36 + (i - (need - 1) / 2) * 13; g.e(x, 11, 4.6, 4.6, ramp(i < seals ? '#ffd040' : '#3a3448')); if (i < seals) g.glow(x, 11, 9, '#ffe88a', .8, 1); }
  return g.finish().canvas();
}

// ---------- tool icons, 22x22 ----------
export const ICONS = {
  blade(g) { g.p([[5, 14], [17, 2], [20, 2], [20, 5], [8, 17]], STEEL, { bev: 1.6 }).l([[3, 12, 1.4], [10, 19, 1.4]], GOLD).l([[6, 16, 1.5], [2, 20, 1.5]], WOOD); },
  hammer(g) { g.l([[4, 20, 1.6], [14, 9, 1.6]], WOOD).p([[8, 5], [14, 1], [21, 9], [16, 14]], STEEL, { bev: 2 }); },
  bow(g) { g.l([[5, 2, .8], [14, 5, 1.6], [17, 11, 1.8], [14, 17, 1.6], [5, 20, .8]], WOOD).ln(5, 2, 5, 20, '#f0ead8').l([[1, 11, .8], [18, 11, .8]], BONE).k(17, 11, 0, 4, 2, STEEL); },
  fire(g) { g.flame(11, 21, 8, 20, 2); },
  frost(g) { const I = ramp('#9adcff'); for (let i = 0; i < 3; i++) { const a = i * PI / 3 + PI / 2, c = Math.cos(a), s = Math.sin(a); g.l([[11 - c * 9, 11 - s * 9, 1.1], [11 + c * 9, 11 + s * 9, 1.1]], I, { j: i > 0 }); for (const q of [1, -1]) for (const e of [.7, -.7]) g.l([[11 + c * 5 * q, 11 + s * 5 * q, .8], [11 + c * 8 * q + Math.cos(a + e) * 3 * q, 11 + s * 8 * q + Math.sin(a + e) * 3 * q, .6]], I, { j: 1 }); } },
  spark(g) { g.p([[13, 1], [4, 12], [10, 12], [7, 21], [18, 8], [12, 8], [16, 1]], ramp('#ffd830'), { bev: 1.6 }); },
  guard(g) { g.p([[3, 3], [11, 1], [19, 3], [18, 12], [11, 21], [4, 12]], ramp('#5a7ac0'), { bev: 2.2 }).p([[9, 5], [13, 5], [13, 9], [16, 9], [16, 12], [13, 12], [13, 16], [9, 16], [9, 12], [6, 12], [6, 9], [9, 9]], GOLD, { bev: 1 }); },
  dodge(g) { g.l([[10, 3, 3.6], [10, 13, 3.4]], LEATH).l([[10, 16, 3.6], [17, 17, 2.8]], LEATH).l([[6, 20, 1], [20, 20, 1]], ramp('#4a3020')).l([[7, 4, 1.2], [13, 4, 1.2]], BONE); for (const y of [8, 12, 16]) g.ln(1, y, 4, y, '#e8f4ff'); },
  study(g) { g.e(9, 9, 8, 8, GOLD).e(9, 9, 5.8, 5.8, ramp('#a8e0f0')).l([[15, 15, 1.8], [20, 20, 1.8]], WOOD).d(6, 6, '#ffffff', 2, 1).d(5, 7, '#ffffff', 1, 2); },
  potion(g) { g.e(11, 14, 7.5, 7, ramp('#e0405a')).l([[11, 8, 2.6], [11, 3, 2.4]], ramp('#c8dce8')).l([[9, 2, 1.4], [13, 2, 1.4]], WOOD).d(7, 11, '#ffffff', 2, 2).e(13, 16, 1.4, 1.4, ramp('#ff9aa8')); },
  lock(g) { g.l([[7, 11, 1.4], [7, 6, 1.4], [11, 3, 1.4], [15, 6, 1.4], [15, 11, 1.4]], ramp('#6a6478')).p([[4, 10], [18, 10], [18, 20], [4, 20]], ramp('#6a6478')).d(10, 13, '#1c1428', 2, 4); },
  book(g) { g.p([[2, 4], [11, 6], [20, 4], [20, 18], [11, 20], [2, 18]], ramp('#8a3a4a')).p([[4, 3], [11, 5], [11, 17], [4, 15]], BONE).p([[11, 5], [18, 3], [18, 15], [11, 17]], BONE).ln(6, 7, 9, 8, '#8a6a48').ln(6, 10, 9, 11, '#8a6a48').ln(13, 8, 16, 7, '#8a6a48').ln(13, 11, 16, 10, '#8a6a48'); },
  pot(g) { g.l([[4, 5, 1], [11, 1, 1], [18, 5, 1]], STEEL).e(11, 13, 9, 7.5, ramp('#4a4658')).e(11, 8, 8.5, 2.8, ramp('#d88a3a')).l([[12, 8, 1.4], [18, 1, 1.2]], WOOD).e(8, 8, 1.6, 1, ramp('#7ad858')); g.flame(6, 22, 2.5, 4, 1).flame(15, 22, 2.5, 4, 3); },
  coin(g) { g.e(11, 11, 8, 9, GOLD).e(11, 11, 5, 6, ramp('#f0c850')).d(10, 8, '#a8741c', 2, 6); },
  mail(g) { g.p([[2, 4], [7, 2], [11, 5], [15, 2], [20, 4], [18, 10], [17, 20], [5, 20], [4, 10]], STEEL, { t: tex.scales(3, .2), bev: 1.4 }); },
  vial(g) { g.l([[11, 15, 5], [11, 8, 3]], ramp('#4a7ae0')).l([[11, 5, 2], [11, 2, 2]], WOOD).d(8, 12, '#ffffff', 2, 2); },
  edge(g) { g.p([[2, 12], [16, 6], [20, 10], [20, 14], [6, 20], [2, 16]], ramp('#8a96a0'), { t: tex.rock(.5, .3), bev: 2 }); },
  seal(g) { g.e(11, 11, 9, 9, ramp('#ffc830')).p([[11, 4], [13, 9], [18, 9], [14, 12], [16, 17], [11, 14], [6, 17], [8, 12], [4, 9], [9, 9]], ramp('#c8741c'), { bev: 1 }); },
};
export const iconCanvas = n => { const g = new G(24, 24, 1, 1, 1); ICONS[n](g); return g.finish().canvas(); };

// ---------- impact effects, 80x80, four frames each ----------
export const HITS = {
  blade(g, f) { const a0 = -2.5 + f * .35; for (const [r, w, c] of [[34, 5, '#8fb8e8'], [32, 3, '#ffffff']]) { const pts = []; for (let i = 0; i <= 8; i++) { const a = a0 + i * (.12 + f * .06); pts.push([40 + Math.cos(a) * r, 44 + Math.sin(a) * r * .8, Math.max(.4, Math.sin(i / 8 * PI) * w * (1 - f * .18))]); } g.l(pts, flat(c)); } },
  hammer(g, f) { const r = 10 + f * 9; for (let i = 0; i < 9; i++) { const a = i * PI * 2 / 9 + .2; g.k(40 + Math.cos(a) * r, 42 + Math.sin(a) * r, a, 12 - f * 2, 4 - f * .8, ramp(i & 1 ? '#ffe9a8' : '#e0a050')); } if (f < 2) g.e(40, 42, 11 - f * 3, 11 - f * 3, flat('#ffffff')); },
  bow(g, f) { g.l([[14 - f * 2, 34, 1], [44, 42, 1]], BONE).k(44, 42, .25, 7, 2.6, STEEL); for (const o of [-3, 3]) g.l([[12 - f * 2, 33 + o, .8], [19 - f * 2, 35.5 + o * .4, .8]], ramp('#e05a5a')); for (let i = 0; i < 5; i++) { const a = 2.2 + i * .45; g.ln(44 + Math.cos(a) * (8 + f * 4), 42 + Math.sin(a) * (8 + f * 4), 44 + Math.cos(a) * (13 + f * 5), 42 + Math.sin(a) * (13 + f * 5), '#ffffff'); } },
  fire(g, f) { const k = [.7, 1, 1.05, .8][f]; g.glow(40, 44, 38 * k, '#ff9a30', .9); for (const [x, y, w, h] of [[40, 72, 17, 62], [24, 70, 10, 38], [57, 70, 10, 42]]) g.flame(x, y, w * k, h * k, f * 2 + x); },
  frost(g, f) { const I = ramp('#a8e0fa'), k = Math.min(1, .5 + f * .25); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + .25, r0 = f * 5, l = (i & 1 ? 20 : 31) * k; g.p([[40 + Math.cos(a) * r0, 42 + Math.sin(a) * r0], [40 + Math.cos(a - .24) * (r0 + l * .5), 42 + Math.sin(a - .24) * (r0 + l * .5)], [40 + Math.cos(a) * (r0 + l), 42 + Math.sin(a) * (r0 + l)], [40 + Math.cos(a + .24) * (r0 + l * .5), 42 + Math.sin(a + .24) * (r0 + l * .5)]], I, { bev: 1.2 }); } g.dots(40, 42, 76, 70, 22, f, ['#ffffff', '#c8f0ff']); },
  spark(g, f) { g.glow(40, 44, 36, '#fff08a', .8 - f * .15); for (let b = 0; b < 3; b++) { let x = 22 + b * 18 + hash(f, b) * 10 - 5, y = 0; while (y < 74) { const nx = x + (hash(y, f * 7 + b) - .5) * 24, ny = y + 8 + hash(b, y) * 6; for (const [o, c] of [[-1, '#ffd830'], [1, '#ffd830'], [0, '#ffffff']]) g.ln(x + o, y, nx + o, ny, c); x = nx; y = ny; } } },
};
export const hitCanvas = (t, f) => { const g = new G(80, 80); HITS[t](g, f); if (t === 'spark') g.id.forEach((id, k) => { if (id) g.over[k] = g.c[k]; }); return g.finish(t === 'spark' || t === 'blade' || t === 'fire' ? null : '#170d1f').canvas(); };

// ---------- ground and backdrops ----------
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const TH = [
  { sky: ['#5a9ad0', '#a8d4dc', '#f4e8b8'], far: '#7aa8a0', mid: '#4f8a5a', near: '#2f5f3a', g: ['#4a7a32', '#6a9a3c', '#8ab84a'], path: ['#9a7a4a', '#b8985e', '#d0b47a'], pool: ['#2a6a9a', '#3a8ab8', '#8ad0e0'], props: ['oak', 'oak', 'bush', 'rock', 'oak'], fx: '#fff0a0' },
  { sky: ['#2a3a4a', '#4a6a62', '#9aa870'], far: '#4a6658', mid: '#344e42', near: '#22362e', g: ['#34482c', '#465c34', '#5e7440'], path: ['#5a4c34', '#6e5e40', '#847250'], pool: ['#1c3a3a', '#2a5450', '#5a8a6a'], props: ['willow', 'deadtree', 'reeds', 'shroom', 'willow'], fx: '#c8f08a' },
  { sky: ['#1a1428', '#2a2240', '#4a3a5a'], far: '#3a324e', mid: '#2c253e', near: '#1e1830', g: ['#3c384a', '#4c485c', '#5e5a70'], path: ['#5a566a', '#6c687c', '#807c90'], pool: ['#100c1a', '#181222', '#2a2238'], props: ['wall', 'pillar', 'grave', 'wall', 'pillar'], fx: '#a08ae0' },
  { sky: ['#3a5a9a', '#7aa0d0', '#e8d8e4'], far: '#9ab4d4', mid: '#6a8ab4', near: '#46648e', g: ['#b0c4dc', '#cddcec', '#eef6fc'], path: ['#8a98b0', '#a0aec4', '#b8c4d6'], pool: ['#4a8ac0', '#6aaad8', '#b0e0f4'], props: ['pine', 'pine', 'icerock', 'pine', 'icerock'], fx: '#ffffff' },
  { sky: ['#1c0c18', '#5a1a20', '#d05a24'], far: '#4a1c24', mid: '#34161e', near: '#1e0e16', g: ['#2c2228', '#3c2e34', '#4e3c40'], path: ['#5a4844', '#6c5850', '#806a5e'], pool: ['#c83a14', '#f07a1c', '#ffd040'], props: ['spire', 'crystal', 'spire', 'deadtree', 'spire'], fx: '#ff9a3c' },
].map(t => { const o = {}; for (const k in t) o[k] = Array.isArray(t[k]) && t[k][0][0] === '#' ? t[k].map(rgb) : k === 'props' || k === 'fx' ? t[k] : rgb(t[k]); return o; });
export const themeProps = a => TH[a].props, themeFx = a => TH[a].fx;
const pal = (cols, v, x, y) => cols[clamp(Math.floor(v * cols.length + (bayer(x, y) - .5) * .8), 0, cols.length - 1)];
const put = (d, k, c) => { d[k] = pack(c[0] | 0, c[1] | 0, c[2] | 0); };

export function ground(area, W, H, T, pathAt, poolAt) {
  const w = W * T, h = H * T, cv = document.createElement('canvas'), im = new ImageData(w, h), d = new Uint32Array(im.data.buffer), th = TH[area];
  cv.width = w; cv.height = h;
  const field = (at, x, y) => { const u = x / T - .5, v = y / T - .5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; return lerp(lerp(at(i, j), at(i + 1, j), a), lerp(at(i, j + 1), at(i + 1, j + 1), a), b); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const n = noise(x * .07, y * .07) * .6 + noise(x * .28, y * .28) * .4, e = (noise(x * .16, y * .16) - .5) * .35, pool = field(poolAt, x, y) + e, pa = field(pathAt, x, y) + e;
    let c;
    if (pool > .5) { const wv = noise(x * .06 + 40, y * .22) * .9 + (pool < .58 ? .5 : 0); c = pal(th.pool, wv - .15, x, y); if (area === 4) c = pal(th.pool, noise(x * .08, y * .1) * 1.3 - .2, x, y); }
    else if (pool > .42) c = mix(th.g[0], [20, 14, 26], .45);
    else if (pa > .5) { c = pal(th.path, n, x, y); if (hash(x >> 1, y >> 1) > .985) c = th.path[0]; }
    else {
      c = pal(th.g, n, x, y);
      if (area === 2) { const r = Math.floor(y / 12), q = (x + (r & 1) * 9) % 18; if (y % 12 === 0 || q === 0) c = mix(th.g[0], [14, 10, 24], .5); else if (y % 12 === 1 || q === 1) c = th.g[2]; } else if (hash(x, y) > .988) c = th.g[2]; else if (hash(x, y - 1) > .988 || hash(x, y + 1) > .992) c = th.g[0];
      const fl = hash(x >> 1, (y >> 1) + 500);
      if (area === 0 && fl > .9965) c = [rgb('#fff4d0'), rgb('#f0d040'), rgb('#e87aa8')][(x >> 1) % 3];
      if (area === 4 && Math.abs(noise(x * .05 + 9, y * .05) - .5) < .012) c = rgb('#e05a1c');
    }
    put(d, y * w + x, c);
  }
  cv.getContext('2d').putImageData(im, 0, 0);
  return cv;
}

export function backdrop(area, w, h, gy) {
  const cv = document.createElement('canvas'), im = new ImageData(w, h), d = new Uint32Array(im.data.buffer), th = TH[area], hz = Math.round(gy * .74);
  cv.width = w; cv.height = h;
  const ridge = (x, s, a, f) => noise(x * f + s, s) * a + noise(x * f * 3.1 + s, s + 4) * a * .35;
  for (let x = 0; x < w; x++) {
    const jag = area === 3 || area === 4;
    const r1 = hz - 34 - ridge(x, 11, jag ? 78 : 40, jag ? .035 : .02), r2 = hz - 12 - ridge(x, 37, 42, .035), r3 = hz - 2 - ridge(x, 71, 20, .09) - (area < 2 ? Math.abs(Math.sin(x * .35)) * 4 : 0);
    for (let y = 0; y < h; y++) {
      let c; const b = bayer(x, y) - .5;
      if (y < hz) {
        const t = clamp(y / hz * 1.05 + b * .09, 0, .999) * 2, i = t | 0, q = Math.round((t - i) * 7) / 7; c = mix(th.sky[i], th.sky[i + 1], q);
        const cl = noise(x * .025 + 5, y * .07) * .7 + noise(x * .08, y * .16) * .3; if (cl > .62 + b * .06 && y < hz * .7) c = mix(c, area === 4 ? [60, 20, 26] : area === 2 ? [80, 66, 110] : [255, 250, 240], cl > .7 ? .4 : .22);
        if (area === 0 || area === 3) { const s = Math.hypot(x - w * .24, y - hz * .22); if (s < 13) c = [255, 248, 214]; else if (s < 24 && (24 - s) / 24 > b + .5) c = mix(c, [255, 246, 200], .6); }
        if (area === 2 || area === 1) { const s = Math.hypot(x - w * .25, y - hz * .24); if (s < 15) c = mix([226, 222, 200], [170, 166, 170], noise(x * .2, y * .2) > .55 ? .8 : 0); else if (s < 30 && (30 - s) / 40 > b + .5) c = mix(c, [200, 190, 210], .4); else if (area === 2 && hash(x, y) > .996) c = [220, 210, 240]; }
        if (y > r1) { c = mix(th.far, th.sky[2], clamp((y - r1) / 90 + b * .1, 0, .6)); if (jag && y < r1 + 16 + noise(x * .2, y * .2) * 16) c = area === 3 ? [236, 244, 252] : mix(c, [120, 40, 30], .4); if (jag && noise(x * .12 + y * .1, y * .05) > .56) c = mix(c, [20, 16, 40], .2); }
        if (y > r2) c = mix(th.mid, th.far, clamp((y - r2) / 46 + b * .2, 0, .7));
        if (y > r3) c = th.near;
        if (area === 2) { const ax = ((x + 20) % 78) - 39, top = hz * .34 + ax * ax * .06; if (Math.abs(ax) > 27 || y < top) { const r = Math.floor(y / 9), q = (x + (r & 1) * 8) % 17; const sh = noise(x * .12, y * .12) * .5 + (y / hz) * .25; c = pal([rgb('#1c162a'), rgb('#2a2338'), rgb('#3a334a'), rgb('#4c445e')], sh + (y % 9 === 0 || q === 0 ? -.35 : 0) + (Math.abs(ax) < 29 ? .25 : 0), x, y); } }
      } else {
        const p = (y - hz) / (h - hz), sc = 1 / (.14 + p), wx = (x - w / 2) * sc, wy = 34 * sc;
        const n = noise(wx * .055 + 60, wy * .5) * .55 + noise(wx * .22, wy * 1.6) * .45; c = pal(th.g, n * .95 + p * .1, x, y);
        const pth = Math.abs(wx - 6) / 92 + (noise(wx * .08, wy * .4) - .5) * .35; if (pth < .62 && p > .06) c = pal(th.path, n, x, y);
        if (area === 2) { const row = Math.floor(wy / 3.2), q = ((wx + (row & 1) * 11) % 22 + 22) % 22; c = pal(th.path, n, x, y); if (q < 1.2 || (wy / 3.2) % 1 < .07) c = mix(th.g[0], [10, 8, 20], .4); }
        if ((area === 4 || area === 1 || area === 3) && pth > 1.15 + noise(wx * .03, 3) * .4) { c = pal(th.pool, noise(wx * .05, wy * 1.2) * 1.2 - .1, x, y); }
        if (y < hz + 3) c = th.near;
        if (p > .75) c = mix(c, [16, 10, 24], Math.round((p - .75) * 8 + b * .6) / 5);
      }
      put(d, y * w + x, c);
    }
  }
  const c = cv.getContext('2d'); c.putImageData(im, 0, 0);
  const pr = th.props, big = (n, v, x, y, s) => { const g = new G(Math.ceil(40 * s), Math.ceil(56 * s), s); PROPS[n](g, v); c.drawImage(g.finish().canvas(), Math.round(x), Math.round(y - 52 * s)); };
  if (area !== 2) { for (let i = 0; i < 7; i++) big(pr[i % 5], i % 3, i * w / 6 - 24, hz + 6 + hash(i, area) * 5, .85 + hash(i, 4) * .4); big(pr[0], 1, w - 46, hz + 12, 1.5); big(pr[2], 0, -14, hz + 16, 1.4); } else { big('pillar', 0, -8, hz + 14, 1.8); big('pillar', 2, w - 50, hz + 12, 1.6); big('grave', 1, w * .4, hz + 5, .9); big('grave', 0, w * .58, hz + 4, .8); }
  return cv;
}
/** Under the water for fishing: light at the top, dark at the bottom, with the bank you stand on at the left. */
export function underwater(area, w, h) {
  const cv = document.createElement('canvas'), im = new ImageData(w, h), d = new Uint32Array(im.data.buffer), th = TH[area]; cv.width = w; cv.height = h;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const edge = 66 - y * .16 + noise(y * .09, 3) * 16, bed = h - 14 - noise(x * .05, 8) * 16, n = noise(x * .07, y * .07) * .6 + noise(x * .28, y * .28) * .4; let c;
    if (x < edge || y > bed) { c = pal(th.g, n * .8, x, y); if (y > 7 || y > bed) c = mix(c, [30, 18, 30], x < edge ? Math.min(.72, .3 + y / h * .6) : .55); if (noise(x * .2, y * .2) > .74) c = mix(c, [120, 112, 120], .35); }
    else { const t = y / h, ray = Math.max(0, noise((x + y * .6) * .05, 2) - .5) * (1 - t) * 1.2; c = mix(th.pool[1], mix(th.pool[0], [8, 6, 26], .55), clamp(Math.round((t + (bayer(x, y) - .5) * .12) * 9) / 9, 0, 1)); c = mix(c, th.pool[2], clamp(ray, 0, .5)); if (y < 2) c = th.pool[2]; }
    put(d, y * w + x, c);
  }
  cv.getContext('2d').putImageData(im, 0, 0); return cv;
}
