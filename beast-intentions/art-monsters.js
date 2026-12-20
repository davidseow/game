// Monster sprites. Each draws into a ~120x112 space, ground at y=104, facing left.
// q = { pose, f: idle frame 0-3, b: breathing -1..1, st: battle state }
import { ramp, flat, tex, px } from './pixel.js';
const PI = Math.PI, BONE = ramp('#d9cfa8'), CLAW = ramp('#e8dfc0'), MOUTH = ramp('#5a1428'), DARK = ramp('#2c2238'), STEEL = ramp('#8d9bb0'), GOLD = ramp('#d9a032'), WOOD = ramp('#7a4e2c'), TONGUE = ramp('#d6566e');
const each = (a, f) => a.forEach(f);
const claws = (g, x, y, ang, n, len, R = CLAW, gap = 3.2) => { for (let i = 0; i < n; i++) g.k(x + i * gap, y, ang + (i - n / 2) * .12, len, 1.6, R); };
const stars = (g, x, y, f) => { for (let i = 0; i < 4; i++) { const a = i * PI / 2 + f * .4; g.star(x + Math.cos(a) * 16, y + Math.sin(a) * 4); } };

export const ART = {
  gloop(g, { pose, f, b, st }) {
    const R = ramp('#4fb84a'), blobs = st.blobs || 0;
    each([[98, 13], [18, 10]].slice(0, blobs), ([x, r], i) => {
      g.e(x, 104 - r * .8 - Math.abs(b) * (i + 1), r, r * .85, R).e(x - 3, 99 - r * .9, r * .3, r * .2, flat('#d8ffb0'), { deco: 1 });
      g.eye(x - 4, 103 - r, 2, '#ffffff').eye(x + 3, 103 - r, 2, '#ffffff');
    });
    const [w, h] = pose === 'tall' ? [25, 47 + b * 2] : pose === 'flat' ? [47, 11] : pose === 'quiver' ? [36 + (f & 1) * 4, 27 - (f & 1) * 3] : [36 + b * 2, 28 - b * 2];
    const cx = pose === 'tall' ? 52 : 58, cy = 104 - h * .92;
    g.e(cx + 2, 99, w * 1.12, 6, R);
    g.e(cx, cy, w, h, R, { j: 1, c: (x, y) => y < 104 });
    // things floating inside
    g.e(cx + w * .45, cy + h * .35, w * .16, h * .1, ramp('#357a42'), { deco: 1 });
    g.l([[cx + w * .2, cy + h * .52, 1.5], [cx + w * .55, cy + h * .42, 1.5]], ramp('#9fc07a'), { deco: 1 }).e(cx + w * .2, cy + h * .56, 2.4, 2, ramp('#9fc07a'), { deco: 1 });
    each([[.5, -.2, 2.6], [.62, .1, 1.7], [-.55, .5, 2], [.1, -.6, 1.6]], ([u, v, r]) => g.e(cx + w * u, cy + h * v, r, r, ramp('#8fe07a'), { deco: 1 }));
    g.e(cx - w * .42, cy - h * .55, w * .22, h * .13, flat('#e4ffc4'), { deco: 1, r: -.5 }).d(cx - w * .16, cy - h * .76, '#e4ffc4', 3, 2);
    const ey = pose === 'flat' ? cy - 1 : cy - h * .12;
    if (pose === 'flat') { each([cx - 20, cx - 4], x => g.ln(x - 3, ey - 3, x + 3, ey + 3, '#10301c').ln(x - 3, ey + 3, x + 3, ey - 3, '#10301c')); stars(g, cx, cy - 14, f); }
    else {
      const br = pose === 'idle' ? 0 : 1.6;
      g.eye(cx - 17, ey, 5, '#ffffff', { brow: br }).eye(cx + 1, ey, 5.6, '#ffffff');
      const my = ey + 11;
      g.e(cx - 9, my, pose === 'tall' ? 9 : 7, pose === 'tall' ? 8 : 3.4, MOUTH, { deco: 1 });
      if (pose === 'tall') g.e(cx - 9, my + 4, 5, 3, TONGUE, { deco: 1 });
      g.teeth(cx - 15, my - 2, cx - 3, my - 2, 3, 3);
    }
  },

  bristleback(g, { pose, f, b }) {
    const H = ramp('#8a5a36'), Q = ramp('#5b4046'), T = ramp('#e6d3a0'), S = ramp('#d8a878');
    const quill = (cx, cy, rx, ry, a0, a1, n, len) => { for (let ring = 0; ring < 3; ring++) for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (i + (ring & 1) * .5) / n, k = 1 - ring * .24; g.l([[cx + Math.cos(a) * rx * k * .8, cy + Math.sin(a) * ry * k * .8, 2.6], [cx + Math.cos(a) * (rx * k + len * .6), cy + Math.sin(a) * (ry * k + len * .6), 1.7]], Q).l([[cx + Math.cos(a) * (rx * k + len * .5), cy + Math.sin(a) * (ry * k + len * .5), 1.7], [cx + Math.cos(a) * (rx * k + len), cy + Math.sin(a) * (ry * k + len), .4]], T, { j: 1 }); } };
    if (pose === 'ball') {
      g.e(60, 74, 28, 28, Q);
      quill(60, 74, 26, 26, f * .25, f * .25 + PI * 2, 17, 13);
      g.e(54, 78, 9, 7, H, { t: tex.fur() }).e(47, 80, 3, 2.4, DARK).ln(54, 74, 59, 73, '#170d1f');
      return;
    }
    if (pose === 'belly') {
      quill(62, 84, 34, 14, .1, PI - .1, 12, 8);
      g.e(62, 80, 36, 19, H, { t: tex.fur(1.2) }).e(60, 74, 26, 12, S, { t: tex.fur(1, .25) });
      each([[36, 66, -2.2], [52, 60, -1.8], [76, 60, -1.3], [90, 66, -.9]], ([x, y, a], i) => g.l([[x, y + 6, 5], [x + Math.cos(a) * 12, y + Math.sin(a) * 12 + (i + f & 1) * 3, 3.6]], H, { t: tex.fur() }));
      g.e(24, 84, 13, 11, H, { t: tex.fur() }).e(13, 87, 6, 5, S).e(8, 86, 3, 2.6, DARK);
      g.ln(20, 79, 26, 85, '#170d1f').ln(20, 85, 26, 79, '#170d1f'); stars(g, 24, 66, f);
      return;
    }
    const lo = pose === 'snort' ? 5 : 0;
    each([[84, 88], [52, 90]], ([x, y]) => g.l([[x, y, 8], [x + 1, 100, 5]], ramp('#6a4430'), { t: tex.fur() }));
    g.e(66, 76 + b, 36, 23, H, { t: tex.fur(1.2) });
    quill(70, 72 + b, 32, 20, -PI * .98, .25, 13, 17);
    each([[94, 88], [42, 90]], ([x, y]) => { g.l([[x, y, 9], [x - 2, 100, 5.5]], H, { t: tex.fur() }); g.e(x - 4, 102, 6.5, 3, DARK); });
    g.e(30, 78 + lo + b, 17, 15, H, { t: tex.fur(1, .6) }).e(37, 63 + lo + b, 5, 6, S, { r: .4 });
    g.e(16, 84 + lo + b, 9, 7.5, S).e(9, 83 + lo + b, 4, 4.6, ramp('#b0606a')).d(8, 82 + lo + b, '#2a1020', 1, 2).d(11, 82 + lo + b, '#2a1020', 1, 2);
    each([[17, 90, -2.2], [23, 91, -1.9]], ([x, y, a]) => g.l([[x, y + lo + b, 2.6], [x + Math.cos(a) * 7, y + lo - 5 + b, 1.8], [x + Math.cos(a) * 9 + 3, y + lo - 12 + b, .5]], BONE));
    g.eye(25, 74 + lo + b, 3.4, pose === 'snort' ? '#ff5a3c' : '#ffd24a', { brow: 1.6 });
    if (pose === 'snort') { g.glow(2, 92, 7 + f, '#d8d0dc', 1, 1).glow(8, 97, 5, '#f4eef6', 1, 1); }
  },

  sporeling(g, { pose, f, b }) {
    const C = ramp('#c8403e'), St = ramp('#e4d2b0'), big = pose === 'swell', w = big ? 46 + (f & 1) * 2 : 38, h = big ? 35 : 27, ty = big ? 46 : 50, dx = pose === 'butt' ? -9 : 0;
    g.l([[44, 92, 7], [40, 102, 6]], St).l([[74, 92, 7], [78, 102, 6]], St);
    g.l([[59 + dx * .5, 62, 15], [60, 80, 19], [60, 92, 18]], St, { t: tex.fold(0, .55, .12) });
    g.e(58 + dx * .5, 66, 19, 5, ramp('#c9a984'), { t: tex.fold(0, 1.6, .3) });
    g.l([[40 + dx, 72, 4], [27 + dx, 80 + b * 2, 3.6], [22 + dx, 88 + b * 2, 5]], St).l([[80, 72, 4], [92, 80 - b * 2, 3.6], [96, 88 - b * 2, 5]], St);
    g.e(58 + dx, ty + b + h * .62, w * .97, 7, ramp('#e9c9a6'), { t: tex.fold(0, 1.3, .35) });
    g.e(58 + dx, ty + b + h * .4, w, h * 1.15, C, { c: (x, y) => y < ty + b + h * .62, t: tex.wart(1.6, .1) });
    each([[-.62, .16, 5, 4], [-.22, -.35, 8, 6], [.3, -.1, 7, 6], [.7, .28, 4.5, 4], [.1, .4, 4, 3], [-.4, .45, 3, 2], [.42, -.5, 4, 3]], ([u, v, a, c]) => g.e(58 + dx + u * w, ty + b + v * h, a * (big ? 1.25 : 1), c * (big ? 1.25 : 1), ramp(big ? '#ffd86a' : '#f6ead0'), { b: .05 }));
    g.eye(50 + dx * .6, 78, 4, '#fff2c0', { brow: 1.3 }).eye(66 + dx * .6, 78, 4, '#fff2c0', {});
    g.e(57 + dx * .6, 88, big ? 5 : 6, big ? 5 : 2.6, MOUTH, { deco: 1 });
    g.e(43 + dx * .6, 85, 3, 2, ramp('#e09a8c'), { deco: 1 }).e(72 + dx * .6, 85, 3, 2, ramp('#e09a8c'), { deco: 1 });
    if (big) { g.glow(58, 36, 46, '#e8c23c', .35).dots(58, 20, 92, 40, 34, f + 3, ['#ffe27a', '#e8a83c', '#fff6c0']); }
    else g.dots(60, 24, 70, 20, 7, f + 20, ['#ffe27a']);
    if (pose === 'stun') stars(g, 58, 18, f);
  },

  gloamwing(g, { pose, f, b }) {
    const B = ramp('#5d4a86'), W = ramp('#8a3f6a'), E = ramp('#d47a94'), ground = pose === 'stun', y = ground ? 82 : pose === 'dive' ? 62 : 46 + b * 4;
    const flap = ground ? 14 : pose === 'listen' ? -4 : [-22, -6, 12, -4][f];
    const wing = s => {
      const X = 60, tipx = X + s * 52, tipy = y + flap;
      g.p([[X + s * 8, y - 6], [X + s * 26, y - 16 + flap * .5], [tipx, tipy - 8], [X + s * 49, y + 20 + flap * .5], [X + s * 38, y + 11 + flap * .5], [X + s * 30, y + 25 + flap * .3], [X + s * 20, y + 12], [X + s * 10, y + 20]], W, { t: tex.fold(s * .9, .5, .13), bev: 1 });
      each([[49, 20], [30, 25]], ([u, v]) => g.l([[X + s * 26, y - 15 + flap * .5, 1.8], [X + s * u, y + v + flap * .4, .9]], B));
      g.l([[X + s * 8, y - 4, 4], [X + s * 26, y - 16 + flap * .5, 3], [tipx, tipy - 8, 1.6]], B).k(X + s * 26, y - 17 + flap * .5, -PI / 2 - s * .4, 7, 1.8, CLAW);
    };
    wing(1); wing(-1);
    g.e(60, y + 8, 14, 18, B, { t: tex.shag(1, .6) }).e(58, y + 12, 9, 11, ramp('#8c78ac'), { t: tex.shag(1, .5) });
    const hx = 54, hy = y - 8, ear = pose === 'listen' ? 1.5 : 1;
    each([[-9, -2.1], [9, -1.05]], ([o, a]) => { g.l([[hx + o, hy - 6, 6.5], [hx + o + Math.cos(a) * 16 * ear, hy - 6 + Math.sin(a) * 20 * ear, 1]], B, { t: tex.fur() }); g.l([[hx + o, hy - 8, 3.6], [hx + o + Math.cos(a) * 12 * ear, hy - 6 + Math.sin(a) * 15 * ear, .6]], E, { deco: 1 }); });
    g.e(hx, hy, 15, 13, B, { t: tex.shag(1, .55) });
    const shut = pose === 'listen';
    if (ground) { each([-6, 6], o => g.ln(hx + o - 3, hy - 4, hx + o + 3, hy + 2, '#170d1f').ln(hx + o - 3, hy + 2, hx + o + 3, hy - 4, '#170d1f')); stars(g, 56, hy - 18, f); }
    else g.eye(hx - 7, hy - 2, 3.2, '#ffcf3c', { shut, brow: shut ? 0 : 1.4 }).eye(hx + 5, hy - 2, 3.2, '#ffcf3c', { shut });
    g.e(hx - 2, hy + 3, 3.4, 2.4, E);
    g.e(hx - 2, hy + 8, 5, pose === 'dive' ? 5 : 2.6, MOUTH, { deco: 1 }).k(hx - 5, hy + 6, PI / 2, 5, 1.3, CLAW).k(hx + 1, hy + 6, PI / 2, 5, 1.3, CLAW);
    each([54, 66], x => claws(g, x - 2, y + 25, PI / 2, 3, 5, CLAW, 2.2));
    if (shut) for (let i = 1; i < 4; i++) for (let a = -8; a < 9; a++) if ((i * 3 + f * 4) % 4 < 3) g.d(hx - 14 - (i * 8 + f * 2) * Math.cos(a * .1), hy + (i * 8 + f * 2) * Math.sin(a * .1), '#e8dcff');
  },

  burrow(g, { pose, f, b }) {
    const F = ramp('#5a4a5e'), S = ramp('#e08a94'), D = ramp('#7a5434'), T = tex.shag(1, .55), claw = ramp('#f0e4c4');
    const dirt = (x, y, r) => g.e(x, y, r, r * .62, D, { t: tex.rock(.5, .5) });
    if (pose === 'dig') {
      each([[20, 98, 11], [100, 98, 12], [38, 92, 14], [82, 92, 14], [60, 84 + (f & 1) * 2, 20]], a => dirt(...a));
      each([[44, 78, -2], [76, 78, -1.1]], ([x, y, a]) => { for (let i = -1; i < 2; i++) g.k(x + i * 4, y, a + i * .25, 13, 2.4, claw); });
      g.dots(60, 62, 70, 34, 22, f, ['#a87848', '#5a3a28', '#c89868']);
      for (let i = 0; i < 4; i++) g.ln(6 + i * 30, 103, 16 + i * 30, 99 + (f + i & 1) * 2, '#3a2418');
      return;
    }
    const y = b, up = pose === 'swipe';
    g.l([[90, 92, 9], [106, 98, 4], [116, 94, 1.4]], S);
    each([[78, 98], [48, 99]], ([x, q]) => { g.e(x, q, 13, 6, F, { t: T }); claws(g, x - 13, q + 3, PI * .95, 3, 6, claw, 4); });
    g.e(66, 70 + y, 34, 32, F, { t: T }).e(56, 78 + y, 20, 20, ramp('#8a7688'), { t: tex.shag(1, .4) });
    g.l([[82, 62 + y, 10], [98, 72 + y, 8], [100, 84 + y, 8]], F, { t: T }); claws(g, 94, 90 + y, PI * .6, 4, 13, claw, 4);
    g.e(48, 50 + y, 24, 20, F, { t: T }).l([[40, 54 + y, 13], [24, 58 + y, 8], [16, 57 + y, 5]], F, { t: T });
    for (let i = 0; i < 9; i++) { const a = i * PI * 2 / 9 + f * .06; g.l([[14 + Math.cos(a) * 4, 57 + y + Math.sin(a) * 4, 2.4], [13 + Math.cos(a) * 12, 57 + y + Math.sin(a) * 12, 1.4]], S); }
    g.e(14, 57 + y, 5.6, 5.6, ramp('#c85a70')).d(11, 56 + y, '#3a1020', 2, 2).d(15, 56 + y, '#3a1020', 2, 2);
    if (pose === 'stun') { g.ln(34, 42, 40, 48, '#f0e0ff').ln(34, 48, 40, 42, '#f0e0ff').ln(48, 41, 54, 47, '#f0e0ff').ln(48, 47, 54, 41, '#f0e0ff'); stars(g, 48, 22, f); } else g.eye(37, 46 + y, 2.2, '#ffffff').eye(50, 45 + y, 2.2, '#ffffff');
    g.l([[30, 39 + y, 3], [44, 34 + y, 4], [58, 38 + y, 3]], ramp('#c89a3a')).e(43, 32 + y, 5, 4, ramp('#fff0a0'), { b: .2 }).glow(42, 31 + y, 11, '#fff0a0', .6);
    g.e(30, 68 + y, 8, 3, MOUTH, { deco: 1 }).teeth(25, 66 + y, 33, 66 + y, 2, 5);
    const h = up ? [20, 22] : [22, 86 + y]; g.l([[46, 68 + y, 10], [28, up ? 46 : 76 + y, 8], [h[0], h[1], 8]], F, { t: T }); claws(g, h[0] - 8, h[1] + (up ? -4 : 4), up ? -2 : PI * .7, 4, 14, claw, 4.6);
  },

  troll(g, { pose, f, b, st }) {
    const S = ramp('#6f8f58'), Sk = ramp('#7c5236'), M = ramp('#3f5c3a'), up = pose === 'club', eat = pose === 'eat', bk = pose === 'back';
    // far arm
    const fa = eat ? [[86, 46, 9], [78, 62, 8], [48, 50, 7]] : bk ? [[84, 46, 10], [104, 56, 8], [112, 44, 8]] : [[86, 46, 10], [98, 64, 8], [94, 82 + b, 8]];
    g.l([[74, 80, 13], [80, 92, 10], [80, 101, 8]], S, { t: tex.wart() }).e(76, 102, 13, 4, S);
    g.l([[50, 80, 13], [44, 92, 10], [44, 101, 8]], S, { t: tex.wart() }).e(39, 102, 13, 4, S);
    claws(g, 28, 102, PI * .95, 2, 4, BONE, 5);
    g.l(fa, S, { t: tex.wart() });
    g.e(64, 58 + b, 31, 30, S, { t: tex.wart(1.2) }).e(58, 66 + b, 22, 19, ramp('#9db074'), { t: tex.wart(1, .2) });
    g.e(56, 69 + b, 1.6, 1.6, DARK, { deco: 1 });
    g.p([[34, 76], [94, 74], [92, 90], [82, 86], [76, 95], [66, 88], [56, 97], [48, 88], [38, 92]], Sk, { t: tex.shag(1, .6) });
    g.l([[34, 76, 3], [64, 79, 3], [94, 74, 3]], WOOD).e(60, 79, 5, 5, BONE).d(58, 78, '#170d1f', 1, 2).d(61, 78, '#170d1f', 1, 2);
    // mossy shoulders
    each([[84, 38, 13, 8], [42, 38, 10, 7]], ([x, y, a, c]) => g.e(x, y + b, a, c, M, { t: tex.shag(.7, .8) }));
    // head
    const hy = 34 + b;
    g.l([[60, hy + 2, 5], [74, hy - 6, 5], [84, hy - 5, 1]], S);
    g.e(46, hy, 18, 16, S, { t: tex.wart() }).e(36, hy + 12, 13, 8, S, { t: tex.wart(1, .2) });
    g.l([[34, hy - 8, 3.6], [56, hy - 9, 4]], S, { b: -.06 });
    each([[38, -2.4], [46, -1.9], [54, -1.4], [60, -1]], ([x, a]) => g.l([[x, hy - 13, 4], [x + Math.cos(a) * 11, hy - 13 + Math.sin(a) * 12, 1]], M, { t: tex.shag(.7, .8) }));
    g.eye(37, hy - 1, 3.2, '#ffe04a', { brow: 1 }).eye(51, hy - 2, 3.4, '#ffe04a');
    g.l([[38, hy + 2, 4], [29, hy + 8, 5.4]], S).e(27, hy + 10, 2, 1.4, DARK, { deco: 1 });
    const open = eat ? 6 : up ? 5 : 2;
    g.e(37, hy + 16, 10, open, MOUTH, { deco: 1 });
    g.k(30, hy + 19, -PI / 2 - .2, 10, 2.4, BONE).k(46, hy + 19, -PI / 2 + .2, 9, 2.4, BONE);
    if (eat) { g.l([[36, 49, 3], [50, 46, 3]], BONE).e(32, 50, 8, 6, ramp('#b8553a'), { t: tex.fur() }).e(50, 48, 6, 6, S); g.dots(30, 62, 20, 12, 8, f, ['#b8553a', '#e8b080']); }
    // club arm
    const cl = (x0, y0, x1, y1) => { g.l([[x0, y0, 3], [(x0 + x1) / 2, (y0 + y1) / 2, 6], [x1, y1, 10]], WOOD, { t: tex.fold(1.2, .5, .25) }); each([-.8, .2, 1.2], (a, i) => g.k(x1 + Math.cos(a * 2 + 2) * 8, y1 + Math.sin(a * 2 + 2) * 8, a * 2 + 2, 6, 2.2, STEEL)); };
    if (up) { cl(40, 22, 72, 6); g.l([[38, 60, 10], [14, 44, 8.5], [38, 18, 8]], S, { t: tex.wart() }); }
    else if (bk) { cl(20, 78, 8, 96); g.l([[40, 60, 10], [26, 66, 8.5], [21, 77, 8]], S, { t: tex.wart() }); }
    else { cl(20, 74 + b, 12, 97); g.l([[40, 60, 10], [24, 66, 8.5], [22, 76 + b, 8]], S, { t: tex.wart() }); }
    if (!st.burn && pose !== "stun") g.dots(62, 54, 70, 70, 14, f + 9, ['#a8ff7a', '#e0ffb0']);
    if (st.burn) { g.flame(84, 40, 9, 20, f).flame(58, 86, 8, 15, f + 5); }
    if (pose === 'stun') stars(g, 46, 12, f);
  },

  toad(g, { pose, f, b }) {
    const S = ramp('#6b8a3a'), B = ramp('#d8c878'), gape = pose === 'gape', t = pose === 'tongue';
    g.e(88, 84, 20, 18, S, { t: tex.wart(1.3) }).l([[96, 96, 8], [108, 100, 6], [94, 102, 5]], S, { t: tex.wart() });
    g.e(60, 76 - (gape ? 6 : 0) + b, 42, gape ? 32 : 27, S, { t: tex.wart(1.5, .35) });
    g.e(52, 88 + b * .5, 36, gape ? 18 : 14, B, { t: tex.fold(PI / 2, .6, .1) });
    if (gape) {
      g.e(38, 70, 29, 25 + (f & 1), ramp('#8a2740')).e(38, 73, 22, 18, ramp('#3a0c20'), { deco: 1 }).e(36, 86, 16, 7, TONGUE);
      g.teeth(18, 51, 58, 49, 6, 5);
      g.glow(38, 72, 17, '#b8e04a', 1, 1);
      for (let i = 0; i < 7; i++) g.ln(2 + (i * 5 + f * 4) % 18, 52 + i * 7, 8 + (i * 5 + f * 4) % 18, 54 + i * 5.5, '#e0f0b0');
    } else {
      g.l([[16, 80 + b, 2.4], [36, 86 + b, 2.6], [62, 83 + b, 2.4], [82, 73 + b, 1.6]], ramp('#4a5f2a'));
      if (t) { g.e(22, 84, 9, 6, MOUTH, { deco: 1 }); g.l([[26, 84, 4], [12, 80, 3.4], [0, 84 + (f & 1) * 3, 5]], TONGUE); }
    }
    const ey = gape ? 40 : 50 + b;
    each([[34, 12], [66, 13]], ([x, r]) => { g.e(x, ey, r, r, S, { t: tex.wart() }); g.eye(x - 2, ey - 1, r * .62, '#f6b83a', { slit: 0, sq: gape ? .6 : .85, look: -.2 }); g.l([[x - r + 1, ey - 5, 2.5], [x + r - 1, ey - 7, 2.5]], ramp('#56702f')); });
    g.d(14, 74, '#26331a', 2, 2);
    g.l([[78, 90, 9], [62, 98, 6], [56, 101, 5]], S, { t: tex.wart() }).l([[32, 90, 8], [22, 100, 5]], S, { t: tex.wart() });
    each([[10, 102], [17, 103], [24, 102], [46, 102], [54, 103], [62, 102]], ([x, y]) => g.e(x, y, 4.5, 2.6, S));
    g.l([[70, 42 + b, 1.4], [82, 34 + b, 1.2], [94, 35 + b, .8]], ramp('#3f6a30')).e(95, 35 + b, 6, 3, ramp('#58a04a'), { r: .3 }).e(85, 33 + b, 5, 2.6, ramp('#58a04a'), { r: -.5 });
    if (pose === 'stun') { g.dots(60, 50, 80, 50, 24, f, ['#383040', '#7a6a70']); stars(g, 52, 28, f); }
  },

  wisp(g, { pose, f, b, st }) {
    const big = pose === 'bright', dim = pose === 'dim', y = 56 + b * 4, k = (big ? 1.25 : dim ? .72 : 1) * (1 + (st.fed || 0) * .12);
    const cols = dim ? ['#1f3a5a', '#2f5f8a', '#4a94b0', '#8ad0d8'] : ['#1e6a8a', '#2fb8b8', '#8af0d0', '#f4fff0'];
    g.glow(60, y, 54 * k, dim ? '#2f5f8a' : '#3fd0c0', big ? .9 : .5);
    g.flame(60, y + 28 * k, 25 * k, 70 * k, f, cols);
    each([[-34, 12, 7], [32, -6, 6], [24, 26, 5]], ([dx, dy, w], i) => g.flame(60 + dx * k, y + dy + (f + i & 1) * 3, w, w * 2.6, f + i * 3, cols));
    g.over2 = 1;
    const I = '#0c2a3c';
    const eye = (x, yy, r) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j * .5 <= r * r * .7) { const X = Math.round((x + i) * g.s + g.ox), Y = Math.round((yy + j) * g.s + g.oy); if (X >= 0 && Y >= 0 && X < g.w && Y < g.h) g.over[Y * g.w + X] = px(i === -1 && j === -2 ? '#ffffff' : I); } };
    const r = big ? 5 : 4;
    eye(50, y + 6, r); eye(66, y + 6, r);
    for (let i = -7; i <= 7; i++) for (let j = 0; j < (big ? 6 : 3); j++) { const X = Math.round((58 + i) * g.s + g.ox), Y = Math.round((y + 16 + j + (dim ? Math.abs(i) * .4 : -Math.abs(i) * .5)) * g.s + g.oy); if (X >= 0 && X < g.w && Y >= 0 && Y < g.h) g.over[Y * g.w + X] = px(I); }
    if (pose === 'stun') g.dots(60, y, 80, 80, 40, f, ['#d8f4ff', '#8ac8f0', '#ffffff']);
  },

  crab(g, { pose, f, b, st }) {
    const S = ramp('#c85a34'), plates = st.plates ?? 3, K = ramp(st.hot ? '#b0583a' : '#78788a'), up = pose === 'raise';
    for (let s of [1, -1]) for (let i = 0; i < 3; i++) { const x = 60 + s * (18 + i * 8); g.l([[x, 82, 5], [x + s * 12, 78 + i * 4 + (f + i & 1), 4], [x + s * (15 + i * 2), 102, 1.6]], S, { t: tex.wart() }); }
    g.e(62, 82 + b * .5, 34, 17, S, { t: tex.wart(1.2) });
    if (plates > 0) {
      g.e(66, 60 + b * .5, 39, 32, K, { t: tex.rock(1, .55), c: (x, y) => y < 80 });
      g.e(44, 42, 13, 10, K, { t: tex.rock(.8, .5) }).e(86, 40, 11, 9, K, { t: tex.rock(.7, .5) });
      each([[62, 30, 9, 4], [84, 52, 8, 3], [38, 56, 6, 3]], ([x, y, a, c]) => g.e(x, y, a, c, ramp('#5a8a4a'), { t: tex.shag(.5, .8) }));
      g.l([[70, 30, 1], [68, 18, .8]], ramp('#4a7a3c')).e(67, 17, 3, 2.4, ramp('#f0a0c0'));
      const crack = (x, y, s) => { g.ln(x, y, x + 5 * s, y + 8, '#1c1020').ln(x + 5 * s, y + 8, x + 1 * s, y + 15, '#1c1020').ln(x + 1 * s, y + 15, x + 8 * s, y + 25, '#1c1020').ln(x + 5 * s, y + 8, x + 12 * s, y + 10, '#1c1020').ln(x + 1 + 5 * s, y + 8, x + 1 + s, y + 15, '#1c1020'); };
      if (plates < 3) crack(52, 36, 1); if (plates < 2) { crack(80, 40, -1); crack(66, 34, 1); g.e(90, 60, 7, 6, ramp('#e8a890')); }
      if (st.hot) g.dots(64, 28, 60, 24, 14, f, ['#ffb43c', '#ff7a2c']);
    } else {
      g.e(64, 68 + b, 30, 20, ramp('#eaa58c'), { t: tex.fold(.2, .5, .12) });
      each([[36, 98, 8], [92, 99, 9], [102, 100, 5]], ([x, y, r]) => g.e(x, y, r, r * .6, K, { t: tex.rock(.5) }));
    }
    each([[44, 66], [58, 65]], ([x, y]) => { g.l([[x + 2, 78, 2], [x, y, 1.8]], S); g.eye(x, y - 2, 4, '#fff2d0', { brow: plates ? 1 : 0 }); });
    g.e(50, 86, 8, 3, MOUTH, { deco: 1 }).teeth(43, 84, 57, 84, 4, 3);
    const claw = (x, y, r, a) => { g.e(x, y, r, r * .8, S, { r: a, t: tex.wart() }); const c = Math.cos(a), s = Math.sin(a); g.l([[x + c * r * .5 - s * r * .5, y + s * r * .5 + c * r * .5, r * .42], [x + c * r * 1.7 - s * r * .5, y + s * r * 1.7 + c * r * .5, 1]], S).l([[x + c * r * .5 + s * r * .5, y + s * r * .5 - c * r * .5, r * .36], [x + c * r * 1.6 + s * r * .75, y + s * r * 1.6 - c * r * .75, 1]], S); };
    if (up) { g.l([[34, 80, 5], [20, 60, 5], [26, 40, 5]], S); claw(28, 30, 15, -1.5); } else { g.l([[34, 82, 5], [20, 84, 5]], S); claw(pose === 'snip' ? 10 : 16, 82 + b, 13, PI + (pose === 'snip' ? .3 * (f & 1) : 0)); }
    g.l([[90, 82, 5], [104, 72, 4]], S); claw(106, 64, 9, -1.2);
    if (pose === 'stun') stars(g, 52, 44, f);
  },

  mudling(g, { pose, f, b }) {
    const ice = pose === 'frozen', M = ice ? ramp('#86b8dc') : ramp('#7a5538'), W = ice ? ramp('#b8e0f4') : ramp('#9a7048'), T = ice ? tex.ice() : tex.rock(1.3, .4), fist = pose === 'fist', ooze = pose === 'ooze', sink = ooze ? 14 : 0;
    g.e(60, 101, 46 + (ooze ? 8 : 0), 7, M, { t: tex.wart(1.4) });
    g.l([[88, 46 + sink, 12], [104, 62 + sink, 10], [102, 84 + sink * .5, 12]], M, { t: T });
    g.l([[60, 46 + sink + b, 27], [61, 74, 32], [60, 92, 36]], M, { t: T, c: (x, y) => y < 104 });
    g.e(52, 78, 15, 12, W, { deco: 1, t: T });
    // swampy bits
    if (!ice) each([[46, 92], [78, 70], [84, 50], [58, 30]], ([x, y], i) => g.l([[x, y + sink * .7, 1.4], [x + 5, y - 9 + sink * .7, 1], [x + 12, y - 11 + sink * .7, .6]], ramp('#5a8a3c')));
    g.e(80, 88, 6, 4, BONE, { deco: 1 }).d(78, 87, '#2a1a20', 1, 2).d(81, 87, '#2a1a20', 1, 2);
    const hy = 34 + sink + b;
    g.e(52, hy, 21, 18, M, { t: T }).l([[34, hy - 8, 5], [52, hy - 12, 6], [68, hy - 8, 4]], W, { t: T });
    each([[42, hy], [58, hy]], ([x, y]) => g.e(x, y, 5.5, 4.4, flat('#1c1020'), { deco: 1 }).e(x - 1, y, 2.6, 2.6, ramp(ice ? '#ffffff' : '#ffb63c'), { deco: 1, b: .3 }));
    g.e(48, hy + 11, 9, ice ? 2 : 4 + (fist ? 2 : 0), flat('#2a1018'), { deco: 1 });
    if (!ice) for (let i = 0; i < 6; i++) g.l([[30 + i * 11, 88, 2.4], [30 + i * 11, 92 + (i * 3 + f * 2) % 8, 1.6]], W);
    if (fist) g.l([[34, 46, 12], [18, 34, 10], [22, 16, 16]], M, { t: T }).ln(12, 12, 30, 9, '#4a2f24').ln(11, 18, 32, 16, '#4a2f24');
    else g.l([[34, 52 + sink, 12], [18, 66 + sink, 10], [18, 86 + sink * .4, 13]], M, { t: T });
    if (ooze) g.dots(60, 94, 100, 16, 24, f, ['#b08050', '#5a8a3c']);
    if (ice) { each([[30, 20, -2], [74, 18, -1.1], [104, 50, -.6], [14, 70, -2.7], [60, 8, -1.5]], ([x, y, a]) => g.k(x, y, a, 13, 4, ramp('#c8ecfa'))); g.dots(60, 56, 96, 90, 20, f, ['#ffffff']); }
  },

  siren(g, { pose, f, b }) {
    const K = ramp('#8fc4a8'), H = ramp('#b0406a'), S = ramp('#3a8a7a'), L = ramp('#5a9a48'), T = tex.scales(5, .2), y = b, sing = pose === 'song', w = Math.sin(f * PI / 2) * 2;
    g.e(62, 99, 50, 7, L, { t: tex.fold(.2, .4, .16) }).p([[62, 99], [104, 92], [112, 98]], ramp('#2a5a3a'), { deco: 1 });
    each([[100, 92, 9], [94, 88, 7]], ([x, q, r], i) => g.e(x, q, r, r * .6, ramp(i ? '#ffd0e8' : '#e87ab0')));
    g.l([[60, 74 + y, 13], [74, 88, 11], [94, 90, 7], [108, 78, 4], [106, 66, 2]], S, { t: T }).p([[106, 68], [94, 56 + w], [105, 59], [112, 48 - w], [114, 62], [122, 60]], ramp('#58c0a0'), { t: tex.fold(.8, .8, .2) });
    // hair behind
    g.l([[56, 18 + y, 14], [74, 34 + y, 12], [80 + w, 56 + y, 9], [74 - w, 76 + y, 3]], H, { t: tex.shag(.9, .6) });
    g.l([[58, 46 + y, 10], [58, 60 + y, 9], [61, 74 + y, 12]], K).p([[47, 43 + y], [69, 43 + y], [68, 58 + y], [71, 72 + y], [49, 72 + y], [48, 58 + y]], S, { t: T }).l([[47, 70 + y, 2.6], [74, 70 + y, 2.6]], GOLD);
    each([[52, 72], [64, 73]], ([x, q]) => g.e(x, q + y, 2.4, 2.4, ramp('#f0e8ff')));
    g.l([[56, 32 + y, 4.6], [57, 42 + y, 5]], K);
    g.e(52, 24 + y, 13, 13.5, K).p([[63, 20 + y], [76, 12 + y], [72, 22 + y], [77, 27 + y], [64, 28 + y]], ramp('#58c0a0'), { t: tex.fold(.3, .9, .2) });
    g.l([[40, 16 + y, 5], [52, 10 + y, 7], [65, 16 + y, 7], [67, 28 + y, 4]], H, { t: tex.shag(.9, .6) }).l([[40, 16 + y, 4], [39, 28 + y, 2]], H, { t: tex.shag(.9, .6) });
    g.e(50, 5 + y, 5, 4, ramp('#e87ab0')).e(50, 5 + y, 2, 2, GOLD, { deco: 1 });
    if (pose === 'stun') { g.ln(43, 22, 48, 27, '#1c1020').ln(43, 27, 48, 22, '#1c1020').ln(54, 22, 59, 27, '#1c1020').ln(54, 27, 59, 22, '#1c1020'); stars(g, 52, -4, f); } else g.eye(46, 24 + y, 2.8, '#ffe04a', { shut: sing, slit: 1 }).eye(57, 24 + y, 2.8, '#ffe04a', { shut: sing, slit: 1 });
    g.e(49, 32 + y, sing ? 3.4 : 4.6, sing ? 3.6 : 1.6, MOUTH, { deco: 1 }); if (!sing) g.teeth(45, 31 + y, 53, 31 + y, 4, 2.6);
    const arm = p => g.l(p, K), hand = (x, q, a) => { for (let i = -1; i < 3; i++) g.k(x, q, a + i * .3, 8, 1.5, K); };
    if (sing) { arm([[49, 46 + y, 4.6], [34, 42 + y, 3.6], [24, 26 + y, 3]]); hand(23, 24 + y, -2); arm([[68, 46 + y, 4.6], [84, 40 + y, 3.6], [94, 24 + y, 3]]); hand(95, 22 + y, -1.2); for (let i = 0; i < 4; i++) { const X = 14 + i * 5 - f * 3, Y = 44 - i * 13 + (f + i & 1) * 3; g.e(X, Y, 3, 2.4, ramp('#ffa8e0')).ln(X + 2, Y, X + 2, Y - 9, '#ffa8e0').ln(X + 2, Y - 9, X + 7, Y - 7, '#ffa8e0'); } g.glow(40, 30, 34, '#ff8ad0', .35); }
    else if (pose === 'wave') { arm([[49, 46 + y, 4.6], [30, 44, 3.6], [16, 30, 3]]); hand(15, 28, -2.4); const A = ramp('#3f9ac8'); g.l([[14, 98, 18], [2, 78, 15], [4, 56 + w, 11], [18, 46 + w, 7], [28, 52 + w, 2]], A, { t: tex.fold(.5, .5, .2) }).e(22, 101, 26, 5, A); each([[6, 46], [14, 40], [22, 41], [29, 47]], ([x, q]) => g.e(x, q + w, 4, 3.4, ramp('#e8f8ff'))); g.dots(16, 40, 40, 30, 14, f, ['#ffffff', '#a8e0f8']); }
    else { const s = pose === 'slap' ? -8 : 0; arm([[49, 46 + y, 4.6], [36, 60 + y, 3.6], [26 + s, 54 + y, 3]]); hand(24 + s, 53 + y, PI); arm([[68, 46 + y, 4.6], [78, 60 + y, 3.6], [70, 68 + y, 3]]); }
  },

  copycat(g, { pose, f, b }) {
    const F = ramp('#e08a3c'), W = ramp('#f6e8d0'), S = ramp('#8a4a24'), R = ramp('#d23c3c'), fur = { t: tex.fur(.8) };
    const tail = (x, y, up) => g.l([[x, y, 5], [x + 18, y - 6, 4.6], [x + 26, y - 22 * up, 4.2], [x + 18 + (f & 2), y - 36 * up, 3.4]], F, fur).l([[x + 24, y - 27 * up, 3.6], [x + 18 + (f & 2), y - 37 * up, 3]], S, { j: 1 });
    /** Head at x, y; mood: wide, shut, dizzy or sly. */
    const head = (x, y, mood) => {
      each([[-13, -.35], [11, .35]], ([dx, t]) => g.p([[x + dx - 7, y - 10], [x + dx + t * 12, y - 30], [x + dx + 7, y - 10]], F, { bev: 1.6 }).p([[x + dx - 3, y - 12], [x + dx + t * 9, y - 23], [x + dx + 3, y - 12]], ramp('#e8a0a0'), { bev: 1 }));
      g.e(x, y, 20, 16, F, fur).e(x - 6, y + 7, 11, 7, W, { t: tex.fur(.5, .15) });
      each([-7, 0, 7], dx => g.l([[x + dx, y - 15, 1.6], [x + dx * .8, y - 8, .6]], S, { deco: 1 }));
      each([4, 8], dy => g.ln(x + 13, y + dy - 2, x + 25, y + dy, '#fff4e0').ln(x - 15, y + dy - 1, x - 26, y + dy + 2, '#fff4e0'));
      if (mood === 'dizzy') each([x - 11, x + 5], X => g.ln(X - 3, y - 4, X + 3, y + 2, '#2a1420').ln(X - 3, y + 2, X + 3, y - 4, '#2a1420'));
      else if (mood === 'shut') each([x - 12, x + 4], X => g.ln(X - 4, y - 2, X, y, '#2a1420').ln(X, y, X + 4, y - 2, '#2a1420'));
      else each([x - 12, x + 4], X => g.eye(X, y - 1, mood === 'wide' ? 5 : 4, '#a8e060', { slit: mood !== 'wide', brow: mood === 'sly' ? 1.4 : 0 }));
      g.p([[x - 9, y + 4], [x - 4, y + 4], [x - 6.5, y + 7]], ramp('#e06a7a'), { bev: 1 }).ln(x - 6, y + 7, x - 10, y + 10, '#5a2a20').ln(x - 6, y + 7, x - 2, y + 10, '#5a2a20');
    };
    const scarf = (x, y) => g.l([[x - 11, y, 4.6], [x + 1, y + 3, 5], [x + 12, y - 1, 4.4]], R, { t: tex.fold(.2, .7, .15) }).l([[x + 10, y, 3.6], [x + 22, y + 5 + (f & 1) * 2, 3], [x + 30, y + 2 + (f & 1) * 3, 2]], R);
    if (pose === 'tumble') {
      g.l([[88, 90, 5], [102, 98, 4.6], [112, 88, 3.6]], F, fur); g.e(62, 74, 22, 22, F, fur).e(54, 72, 13, 15, W, { t: tex.fur(.6, .2) });
      each([[46, 54, -2.2], [64, 50, -1.7], [78, 56, -1.1]], ([x, y, a], i) => { const X = x + Math.cos(a) * 14, Y = y + Math.sin(a) * 14 + (f + i & 1) * 3; g.l([[x, y + 5, 6], [X, Y, 5]], F, fur).e(X, Y - 2, 3.4, 2.8, ramp('#e8a0a0')); });
      scarf(50, 88); g.e(36, 93, 20, 12, F, fur).e(30, 88, 11, 6, W); each([26, 42], X => g.ln(X - 3, 91, X + 3, 97, '#2a1420').ln(X - 3, 97, X + 3, 91, '#2a1420')); g.p([[20, 100], [26, 112], [32, 101]], F, { c: (x, y) => y < 105 }); stars(g, 36, 72, f); return;
    }
    if (pose === 'roll') {
      tail(88, 96, .55); g.e(62, 80, 30, 24, F, fur); each([74, 84], x => g.l([[x, 60, 2], [x + 5, 74, 1]], S, { deco: 1 })); g.l([[78, 94, 9], [66, 101, 5], [58, 101, 4]], F, fur); scarf(46, 74); head(34, 84 + b, 'shut'); g.l([[52, 92, 6], [34, 101, 5], [26, 100, 4.4]], F, fur); return;
    }
    if (pose === 'pounce') {
      const w = (f & 1) * 4 - 2; tail(90, 62 + w, 1.1); g.e(82 + w, 74, 22, 20, F, fur).e(60, 84, 24, 15, F, fur); each([78 + w, 88 + w], x => g.l([[x, 54, 2], [x + 4, 66, 1]], S, { deco: 1 }));
      g.l([[88 + w, 86, 9], [90, 99, 6], [82, 101, 4.6]], F, fur).l([[52, 92, 7], [34, 101, 5], [22, 101, 4.6]], F, fur); scarf(48, 84); head(36, 74, 'wide'); claws(g, 14, 101, PI * .95, 3, 4); return;
    }
    // upright, on her hind legs like a hunter
    tail(78, 96, 1); g.l([[72, 88, 11], [76, 98, 7], [66, 101, 5]], F, fur).l([[54, 88, 11], [50, 98, 7], [42, 101, 5]], F, fur);
    if (pose === 'stare') g.l([[78, 66 + b, 6], [88, 78, 5], [74, 82, 4.6]], F, fur); else g.l([[78, 64 + b, 6], [90, 76, 5], [86, 88 + b, 4.6]], F, fur);
    g.e(64, 76 + b, 20, 23, F, fur).e(57, 78 + b, 12, 17, W, { t: tex.fur(.6, .2) }); each([64, 74, 84], y => g.l([[84, y + b, 1.8], [75, y + 2 + b, .7]], S, { deco: 1 }));
    scarf(58, 57 + b); head(52, 40 + b, pose === 'stare' ? 'wide' : 'sly');
    if (pose === 'claw') { g.l([[50, 66, 6.5], [32, 58, 5.6], [20, 44, 5.4]], F, fur); each([-2.5, -2.05, -1.6], a => g.k(19 + Math.cos(a) * 4, 42 + Math.sin(a) * 4, a, 11, 1.8, CLAW)); } else if (pose === 'lid') {
      g.l([[50, 68, 6], [38, 70, 5.4]], F, fur).e(29, 70, 15, 20, STEEL, { t: tex.fold(0, .4, .08) }).e(29, 70, 11, 15.5, ramp('#a4b2c6')).e(27, 70, 3.4, 4, DARK).d(22, 58, '#ffffff', 3, 2);
    } else if (pose === 'stare') { g.p([[28, 72], [48, 68], [52, 86], [32, 90]], ramp('#8a3a4a'), { bev: 1.4 }).p([[31, 74], [47, 71], [50, 84], [34, 87]], BONE, { bev: 1 }); each([76, 79, 82], y => g.ln(35, y + 1, 46, y - 1, '#8a6a48')); g.l([[50, 68, 6], [40, 90, 4.6]], F, fur).l([[72, 82, 4.4], [54, 76, 3.6]], F, fur).ln(52, 76, 46, 68, '#f8f4e0'); } else g.l([[50, 66, 6], [40, 76, 5], [44, 86 + b, 4.6]], F, fur);
  },
  stag(g, { pose, f, b }) {
    const B = ramp('#a8bce8'), P = ramp('#e8f0ff'), A = ramp('#f4ecc0'), K = ramp('#4a5488'), T = tex.fur(.35), jab = pose === 'jab', leap = pose === 'leap', kneel = pose === 'kneel', off = pose === 'stun', up = pose === 'stars', y = b * .7 + (leap ? -14 : kneel ? 16 : 0), cx = 76, cy = 62 + y;
    g.glow(cx - 10, cy - 10, 56, '#9ac0ff', .45);
    const leg = (x, q, kx, fx, fy, j) => g.l([[x, q, 5], [kx, (q + fy) / 2, 3], [fx, fy - 4, 2.1]], B, { t: T, b: j ? -.18 : 0 }).l([[fx, fy - 3, 2.6], [fx - 1, fy, 3]], K);
    const front = leap ? [[38, 74], [44, 80]] : kneel ? [[46, 102], [54, 103]] : [[56, 103], [64, 104]], back = leap ? [[112, 96], [106, 102]] : [[92, 103], [100, 104]];
    leg(94, cy + 6, leap ? 106 : 100, back[1][0] + 2, back[1][1], 1); leg(60, cy + 6, leap ? 46 : kneel ? 48 : 62, front[1][0], front[1][1], 1);
    g.l([[96, cy - 5, 3], [106, cy - 9 + b, 4], [108, cy - 2 + b, 1.6]], P, { t: tex.shag(.5, .5) }); // tail
    g.l([[94, cy, 13], [76, cy + 1, 11.5], [60, cy - 1, 13]], B, { t: T });
    for (let i = 0; i < 7; i++) g.d(72 + (i * 11) % 30, cy - 8 + (i * 7) % 11, '#ffffff', 2, 2);
    leg(90, cy + 7, leap ? 102 : 95, back[0][0], back[0][1]); leg(57, cy + 7, leap ? 40 : kneel ? 42 : 55, front[0][0], front[0][1]);
    const [hx, hy] = jab ? [28, 60 + y] : kneel ? [30, 66 + y] : up ? [42, 22 + y] : leap ? [34, 32 + y] : [36, 32 + y];
    g.l([[58, cy - 4, 11], [(58 + hx) / 2 + 2, (cy + hy) / 2 - 3, 7.5], [hx + 4, hy, 6]], B, { t: T }).l([[52, cy + 2, 7], [(54 + hx) / 2, (cy + hy) / 2 + 5, 4]], P, { t: tex.shag(.6, .6) });
    const dn = jab || kneel ? 1 : 0, tip = up ? [hx - 13, hy - 5] : dn ? [hx - 9, hy + 12] : [hx - 15, hy + 5]; // muzzle
    const ant = (s, j) => { const r = (dn ? -1.15 : up ? .45 : -.12) + s * .16, c = Math.cos(r), n = Math.sin(r), w = (u, v) => [hx + 3 + s * 3 + u * c - v * n, hy - 5 + u * n + v * c], o = { b: j ? -.2 : 0 }, L = (...p) => g.l(p.map(([u, v, z]) => [...w(u, v), z]), A, o); L([0, 0, 2.2], [5, -11, 1.9], [13, -19, 1.6], [13, -29, .6]); L([3, -8, 1.6], [-5, -14, 1.2], [-7, -21, .5]); L([8, -14, 1.5], [4, -22, 1.1], [4, -29, .5]); L([13, -19, 1.3], [20, -22, 1], [23, -28, .5]); };
    ant(1.6, 1); g.l([[hx + 6, hy - 3, 3], [hx + 15, hy - (dn ? 8 : 5), .8]], B);
    g.e(hx + 1, hy, 8, 7, B, { t: T }).l([[hx, hy + 1, 6], [...tip, 3.4]], B, { t: T }).e(tip[0] - 1.5, tip[1], 2.4, 2.2, K);
    ant(-.6);
    if (off) g.ln(hx - 6, hy - 4, hx - 1, hy + 1, '#1c1428').ln(hx - 6, hy + 1, hx - 1, hy - 4, '#1c1428'); else if (kneel || up) g.ln(hx - 5, hy - 1, hx, hy - 1, '#1c1428'); else g.eye(hx - 3, hy - 2, 2.6, '#ffe88a', { brow: jab ? 1 : 0 });
    g.l([[hx + 1, hy - 10, 1.1], [hx - 2, hy - 7, 1.5], [hx + 1, hy - 4, 1.1]], flat('#ffffff')); // crescent on the brow
    if (up) for (let i = 0; i < 6; i++) { const q = (i * 29 + f * 13) % 92, x = 112 - (i * 31) % 104 - q * .25; g.ln(x + 8, q - 10, x + 2, q - 2, '#8ac0ff'); g.star(x, q, '#fff4b0'); }
    if (off) stars(g, hx, hy - 24, f); else g.dots(cx - 12, cy - 12, 104, 88, 12, f, ['#ffffff', '#b8d4ff']);
  },
  snail(g, { pose, f, b }) {
    const B = ramp('#9ab86a'), Sh = ramp('#b8784a'), Sk = ramp('#d8b47a'), rear = pose === 'rear', y = rear ? -8 : 0;
    // foot and slime
    g.e(64, 103, 50, 3, flat('#c8e8d0'), { deco: 1 }); g.l([[106, 100, 5], [70, 98, 12], [34, 96 + y * .5, 11], [26, 82 + y * 2, 10]], B, { t: tex.wart(.5, .2) });
    // the shell, a spiral
    const cx = 76, cy = 66 + y * .4; g.e(cx, cy, 30, 29, Sh, { t: (x, yy) => { const a = Math.atan2(yy - cy, x - cx), r = Math.hypot(x - cx, yy - cy); return ((r / 7 - a / (2 * PI) * 1.1 + 10) % 1) < .22 ? -.32 : 0; } });
    g.e(cx + 2, cy + 2, 5, 5, Sk); each([[86, 48], [98, 66], [60, 50]], ([x, q]) => g.e(x, q + y * .4, 2.6, 2, ramp('#6a8a3a'), { deco: 1 }));
    // head and eyestalks
    const hx = 24, hy = 70 + y * 2.2;
    g.e(hx, hy, 14, 12, B, { t: tex.wart(.5, .2) });
    if (pose === 'muddle') { g.l([[hx - 2, hy - 8, 2.2], [hx + 8, hy - 22, 1.8], [hx - 8, hy - 26, 1.8]], B).l([[hx + 4, hy - 8, 2.2], [hx - 6, hy - 20, 1.8], [hx + 6, hy - 28, 1.8]], B); g.e(hx - 8, hy - 27, 3.4, 3.4, ramp('#f8f4e0')).e(hx + 6, hy - 29, 3.4, 3.4, ramp('#f8f4e0')).d(hx - 7, hy - 27, '#1c1020', 2, 2).d(hx + 4, hy - 29, '#1c1020', 2, 2); stars(g, hx, hy - 40, f); g.ln(hx - 8, hy + 5, hx - 2, hy + 4, '#3a4a2a'); return; }
    const sq = pose === 'spit', tip = (dx, a) => [hx + dx + Math.cos(a) * 20, hy - 8 + Math.sin(a) * 20];
    each([[-4, -2.1 - (f & 1) * .05], [5, -1.8 + (f & 1) * .05]], ([dx, a]) => { const [x, q] = tip(dx, a); g.l([[hx + dx, hy - 8, 2.4], [x, q, 1.8]], B).e(x, q, 3.4, sq ? 2 : 3.4, ramp('#f8f4e0')).d(x - 1, q - (sq ? 0 : 1), '#1c1020', 2, sq ? 1 : 2); });
    if (sq) { g.e(hx - 10, hy + 3, 3, 3, MOUTH, { deco: 1 }); g.e(hx - 15, hy + 3, 2, 2, ramp('#c8f0a0')); } else if (pose === 'ponder') { g.ln(hx - 9, hy + 4, hx - 3, hy + 5, '#3a4a2a'); g.e(hx + 16, hy - 40, 9, 5, ramp('#f4f4ff')).e(hx + 26, hy - 42, 7, 5, ramp('#f4f4ff')); } else g.e(hx - 8, hy + 4, 4, 2.4, MOUTH, { deco: 1 });
  },
  plume(g, { pose, f, b, st }) {
    const B = ramp('#2f62c8'), G = ramp('#2f9a6a'), L = ramp('#6a5a4a'), T = tex.scales(5, .2), fan = pose === 'display', bow = pose === 'bow', peck = pose === 'peck', leap = pose === 'leap', off = pose === 'stun', y = b - (leap ? 14 : 0), cx = 66, cy = 72 + y;
    const feather = (a, len, i) => { const x = cx + 8 + Math.cos(a) * len, q = cy + 2 + Math.sin(a) * len; g.l([[cx + 8, cy + 2, 2.4], [cx + 8 + Math.cos(a) * len * .7, cy + 2 + Math.sin(a) * len * .7, 4.6], [x, q, 6]], G, { t: tex.fold(a, .9, .3) }); g.e(x, q, 5.6, 5.6, ramp('#d8a840'), { deco: 1 }).e(x, q, 4, 4, ramp('#2fb8c8'), { deco: 1 }).e(x, q, 2.1, 2.1, flat(fan && (i + f) % 4 === 0 ? '#ffffff' : '#2a1a6a'), { deco: 1 }); };
    if (fan) { for (let i = 0; i < 11; i++) feather(-PI * 1.02 + i * PI * 1.04 / 10, 46, i); for (let i = 0; i < 8; i++) feather(-PI * .95 + i * PI * .9 / 7, 29, i + 2); } else for (let i = 0; i < 5; i++) feather((bow ? -.75 : .12) + i * .13, 42 + (i & 1) * 6, i);
    each([[60, 0], [73, 0]], ([x], i) => { const q = leap ? 92 : 102, z = leap ? x - 14 + i * 4 : x; g.l([[x, cy + 12, 3], [x + 2, (cy + q) / 2 + 6, 1.8], [z, q, 1.8]], L); each([-6, -2, 3], k => g.l([[z, q, 1.5], [z + k, q + 2, .9]], L)); });
    g.e(cx, cy, 20, 15, B, { t: T, r: -.25 }).e(cx + 8, cy + 1, 14, 9, ramp('#8a6a4a'), { t: tex.bands(4, .3, .6), r: .15 }); // body and wing
    if (leap) g.p([[60, cy - 4], [92, cy - 34], [104, cy - 22], [98, cy - 8], [80, cy + 4]], ramp('#8a6a4a'), { t: tex.bands(5, .3, .6) });
    const [hx, hy] = bow ? [26, 92] : peck ? [28, 46 + y] : [44, 30 + y];
    g.l([[cx - 10, cy - 4, 10], [(cx + hx) / 2 - (bow ? 2 : 6), (cy + hy) / 2 - (bow ? 8 : 0), 7], [hx, hy, 6.4]], B, { t: T }).e(hx - 1, hy - 1, 8, 7.4, B);
    g.l([[hx - 6, hy, 3.4], [hx - 17, hy + (bow ? 5 : 3), .5]], ramp('#e0b040')).e(hx - 4, hy - 3, 5, 2.6, flat('#f4f0ff'), { deco: 1 });
    for (let i = 0; i < 4; i++) { const a = -PI / 2 - .35 + i * .3 + (bow ? -.5 : 0), x = hx + 2 + Math.cos(a) * 15, q = hy - 5 + Math.sin(a) * 12; g.l([[hx + 2, hy - 5, .9], [x, q, .8]], B).e(x, q, 2.3, 2.3, ramp('#48d0d8')); }
    if (off) g.ln(hx - 6, hy - 5, hx - 1, hy, '#1c1020').ln(hx - 6, hy, hx - 1, hy - 5, '#1c1020'); else if (fan || bow) g.ln(hx - 6, hy - 2, hx - 1, hy - 2, '#1c1020').ln(hx - 6, hy - 3, hx - 4, hy - 4, '#1c1020'); else g.eye(hx - 3, hy - 2, 2.8, st.cross ? '#ff8a6a' : '#ffffff', { brow: 1.4 });
    const [rx, ry, ra] = bow ? [10, -8, 1] : peck ? [10, 7, -.9] : [1, 12, 0]; g.e(hx + rx, hy + ry, 9, 3.4, ramp('#f0ecf8'), { t: tex.fold(0, 1.4, .3), r: ra }).e(hx + rx - 2, hy + ry + 2, 2, 2, ramp('#e8485a')); // ruff
    if (st.cross) { g.ln(hx + 8, hy - 14, hx + 14, hy - 20, '#ff5040').ln(hx + 10, hy - 10, hx + 18, hy - 12, '#ff5040'); }
    if (fan) g.glow(cx, cy - 20, 60, '#ffe89a', .5); if (off) stars(g, hx, hy - 22, f);
  },

  hydra(g, { pose, f, b, st }) {
    const S = ramp('#3f8a78'), U = ramp('#d0c27a'), T = tex.scales(6, .2), n = st.heads ?? 3;
    g.l([[86, 88, 14], [108, 94, 8], [118, 82, 4], [112, 74, 1]], S, { t: T });
    g.l([[88, 90, 11], [92, 101, 7]], S, { t: T }).l([[48, 90, 10], [42, 101, 7]], S, { t: T });
    g.e(68, 82, 32, 21, S, { t: T }).e(50, 86, 17, 14, U, { t: tex.bands(4, .3, 0) });
    claws(g, 34, 102, PI * .9, 3, 5, CLAW, 4); claws(g, 84, 102, PI * .9, 3, 5, CLAW, 4);
    for (let i = 0; i < 4; i++) g.k(76 + i * 8, 64 + i * 5, -1 + i * .12, 10, 3, ramp('#c2563c'));
    const slots = [[22, 38], [52, 20], [84, 26], [12, 62], [104, 46]];
    const order = [4, 2, 1, 3, 0];
    order.forEach(i => {
      const [x, y0] = slots[i], bx = 46 + i * 5, sway = Math.sin(f * PI / 2 + i * 1.4) * 2.5;
      const lunge = pose === 'lunge' && i === 0 ? -8 : 0, rear = pose === 'rear' ? -6 : 0, x1 = x + sway + lunge, y = y0 + rear;
      if (i >= n) {
        if (i === n && st.stump) { const tx = (bx + x) / 2, ty = (74 + y) / 2 + 6; g.l([[bx + 6, 76, 9], [tx, ty, 6.5]], S, { t: T }).e(tx, ty - 3, 6, 3.4, ramp('#c03848')); g.e(tx - 4, ty - 7, 3.6, 4, ramp('#8ad0a0')).e(tx + 4, ty - 8 - (f & 1), 3.6, 4, ramp('#8ad0a0')); }
        return;
      }
      g.l([[bx + 8, 76, 9], [(bx + x1) / 2 + (x < 50 ? -5 : 7), (72 + y) / 2, 7.5], [x1 + 6, y + 3, 6]], S, { t: T });
      for (let q = 0; q < 3; q++) g.k(lerp(bx + 14, x1 + 12, q / 3), lerp(64, y, q / 3), -.3, 5, 1.8, ramp('#c2563c'));
      const op = pose === 'idle' || pose === 'stun' ? 2 : 6;
      g.l([[x1 + 4, y + 4 + op * .5, 5], [x1 - 9, y + 6 + op, 2.6]], S, { t: T }).e(x1 - 3, y + 4 + op * .3, 8, op * .8, MOUTH, { deco: 1 });
      g.e(x1 + 4, y, 9.5, 8, S, { t: T }).l([[x1 + 2, y, 6], [x1 - 11, y + 1, 3.6]], S, { t: T });
      g.teeth(x1 - 13, y + 4, x1 + 1, y + 4, 3, 4);
      g.k(x1 + 10, y - 5, -.5, 9, 2.4, BONE).k(x1 + 6, y - 7, -.9, 7, 2, BONE);
      g.eye(x1, y - 2, 2.6, '#ff8a3c', { slit: 1, brow: 1 }).d(x1 - 12, y, '#12242a', 1, 1);
    });
    if (pose === 'rear') g.glow(50, 30, 40, '#b8e04a', .3);
  },

  bones(g, { pose, f, b }) {
    const B = ramp('#ded2ae'), R = ramp('#7a3038'), I = ramp('#77787e');
    const skull = (x, y, tilt = 0) => {
      g.e(x, y, 14, 13, B, { t: tex.rock(1, .18) }).e(x - 4, y + 10, 9, 5.5, B);
      g.e(x - 8, y + 1, 4, 4.4, flat('#1a0f1e'), { deco: 1 }).e(x + 3, y + 1, 4.4, 4.6, flat('#1a0f1e'), { deco: 1 });
      g.d(x - 9, y, '#7affc0', 2, 2).d(x + 2, y, '#7affc0', 2, 2).p([[x - 4, y + 4], [x - 1, y + 8], [x - 6, y + 8]], flat('#1a0f1e'), { deco: 1 });
      for (let i = 0; i < 5; i++) g.ln(x - 11 + i * 3, y + 10, x - 11 + i * 3, y + 14, '#4a3a38');
      g.p([[x - 14, y - 4], [x - 13, y - 11], [x - 4, y - 17], [x + 8, y - 15], [x + 15, y - 5], [x + 15, y + 2], [x + 10, y - 4]], I, { t: tex.rock(.6, .5) }).k(x + 1, y - 15, -1.5, 9, 2.6, I);
      g.ln(x + 5, y - 13, x + 8, y - 6, '#2a2430');
    };
    if (pose === 'pile') {
      each([[30, 98, .2], [50, 100, -.15], [72, 99, .3], [88, 97, -.4], [60, 93, .1], [40, 92, -.5], [78, 91, .6]], ([x, y, a]) => g.l([[x - Math.cos(a) * 11, y - Math.sin(a) * 11, 3], [x, y, 1.8], [x + Math.cos(a) * 11, y + Math.sin(a) * 11, 3]], B));
      g.e(86, 90, 14, 14, I, { t: tex.rock(.7) }).e(86, 90, 4, 4, GOLD);
      skull(56, 80 - (f & 1) * 2); g.glow(56, 86, 34, '#5affb0', .45).dots(58, 70, 60, 40, 10, f, ['#7affc0']);
      return;
    }
    const up = pose === 'over', y = b;
    // shield arm behind
    g.l([[76, 48 + y, 3.4], [88, 60, 2.6], [84, 70, 2.6]], B);
    each([[68, 74, 78, 102], [54, 74, 46, 102]], ([x0, y0, x1, y1]) => { g.l([[x0, y0, 3.6], [(x0 + x1) / 2 + 1, 88, 2.4], [(x0 + x1) / 2 + 1, 89, 3.6], [x1, y1 - 2, 2]], B).e(x1 - 4, y1, 7, 2.6, B); });
    g.l([[63, 40 + y, 3], [64, 70, 3]], B, { t: tex.bands(3.5, .4, 0) });
    g.p([[48, 68], [78, 68], [76, 78], [72, 90], [66, 82], [60, 94], [54, 82], [49, 86]], R, { t: tex.fold(0, .6, .25) }).e(63, 70, 14, 5, B);
    for (let i = 0; i < 4; i++) { const ry = 44 + i * 6 + y, w = 16 - i * 1.6; g.l([[62, ry, 1.6], [62 - w, ry + 1, 1.9], [60 - w * .5, ry + 5, 1.5]], B).l([[64, ry, 1.6], [64 + w, ry + 1, 1.9], [66 + w * .5, ry + 5, 1.5]], B); }
    g.l([[44, 43 + y, 3.4], [63, 41 + y, 2.4], [80, 43 + y, 3.4]], B).e(80, 43 + y, 8, 6, I, { t: tex.rock(.6) });
    g.e(90, 68 + y, 14, 15, I, { t: tex.rock(.7) }).e(90, 68 + y, 10, 11, R, { t: tex.rock(.5, .2) }).e(89, 68 + y, 4, 4, GOLD);
    skull(58, 26 + y);
    const sword = (x, yy, a) => { const c = Math.cos(a), s = Math.sin(a); g.p([[x - s * 3.4, yy + c * 3.4], [x + c * 38 - s * 3, yy + s * 38 + c * 3], [x + c * 45, yy + s * 45], [x + c * 38 + s * 3, yy + s * 38 - c * 3], [x + s * 3.4, yy - c * 3.4]], I, { t: tex.rock(.5, .4) }); g.l([[x - s * 8, yy + c * 8, 2], [x + s * 8, yy - c * 8, 2]], GOLD); };
    if (up) { sword(36, 16, -.5); g.l([[46, 43 + y, 3.4], [30, 34, 2.6], [35, 18, 3.4]], B); }
    else { const a = pose === 'slash' ? PI : -2.2; sword(22, 66 + y, a); g.l([[46, 43 + y, 3.4], [34, 58 + y, 2.6], [22, 66 + y, 3.4]], B); }
    if (pose === 'stun') stars(g, 58, 6, f);
  },

  mimic(g, { pose, f, b }) {
    const W = ramp('#8a5630'), I = ramp('#a88a44'), P = ramp('#8a3f80'), T = (x, y) => tex.fold(PI / 2, .9, .1)(x, y) + tex.fold(.1, .25, .08)(x, y);
    const open = pose === 'shut' ? 0 : pose === 'lure' ? 12 : 26, y = 74, lidy = y - open;
    if (open) {
      g.p([[26, y + 2], [30, lidy], [94, lidy], [98, y + 2]], ramp('#3a0c20'), { bev: 0, round: 0 });
      each([[40, 4], [78, 5]], ([x, r]) => g.eye(x + 2, y - open * .45, Math.min(r, open * .35), '#ffe04a', { slit: 1 }));
    }
    g.p([[22, y], [102, y], [98, 103], [26, 103]], W, { t: T });
    each([[22, 33], [91, 102]], ([a, c]) => g.p([[a, y], [c, y], [c - 2, 103], [a + 2, 103]], I, { t: tex.rock(.5, .25) }));
    g.p([[20, y - 1], [104, y - 1], [104, y + 6], [20, y + 6]], I, { t: tex.rock(.5, .25) });
    if (open) g.teeth(24, y - 1, 100, y - 1, 10, -Math.min(11, open * .6));
    const L = lidy;
    g.part(20, L - 28, 104, L + 1, W, (x, yy) => { const u = (x - 62) / 42, v = (yy - L) / 27; return v > 0 || Math.pow(Math.abs(u), 3) + v * v > 1 ? null : .75 + v * -.12 - Math.abs(u) * .2 + (v < -.8 ? .15 : 0) + T(x, yy); });
    each([26, 98], x => g.part(x - 6, L - 28, x + 6, L + 1, I, (X, Y) => { const u = (X - 62) / 43, v = (Y - L) / 28; return v > 0 || Math.pow(Math.abs(u), 3) + v * v > 1.03 ? null : .7 - v * .2 - Math.abs(X - x) * .03; }));
    g.p([[19, L - 6], [105, L - 6], [105, L + 1], [19, L + 1]], I, { t: tex.rock(.5, .25) });
    for (let i = 0; i < 6; i++) g.d(28 + i * 14, L - 4, '#fff0b0', 2, 2);
    if (open) g.teeth(24, L, 100, L, 9, Math.min(11, open * .6));
    if (!open) { g.p([[55, y - 5], [69, y - 5], [69, y + 9], [55, y + 9]], GOLD).e(62, y + 1, 2, 2, DARK, { deco: 1 }).d(61, y + 2, '#1c1020', 2, 4); if (f === 3) g.d(38, y - 1, '#ffe04a', 5, 1).d(82, y - 1, '#ffe04a', 5, 1); }
    if (pose === 'lure') { g.l([[58, y - 3, 5], [36, y + 12, 5], [12, y + 20 + b, 6]], P).e(8, y + 14 + b, 6, 6, GOLD).e(8, y + 14 + b, 3, 3.6, ramp('#ffdc6a'), { deco: 1 }).glow(8, y + 14, 12, '#ffe27a', .8); }
    if (pose === 'tongue') { g.l([[58, y - 5, 7], [38, y + 10, 8], [14, y + 24, 9], [2, y + 27, 5]], P, { t: tex.wart(1, .2) }); stars(g, 62, L - 34, f); }
    if (pose === 'open') { g.l([[60, y - 4, 6], [52, y - 20, 5], [40 + b * 4, y - 14, 4]], P); g.dots(50, y, 70, 20, 8, f, ['#d0f0c0']); }
    g.dots(62, y - 2, 60, 4, 3, f, ['#ffe27a']);
  },

  wraith(g, { pose, f, b }) {
    const solid = pose === 'solid', C = ramp(solid ? '#5a5478' : '#5f7fb0'), D = flat('#0e0a1a'), y = b * 3 + (solid ? 8 : 0), H = ramp(solid ? '#b8b4a0' : '#a8d8e8');
    const old = g.mod; if (!solid) g.ghost = 1;
    g.glow(60, 56 + y, 56, solid ? '#403a60' : '#5a90d0', .35);
    const hem = [[92, 72 + y], [102, 94 + y], [90, 90 + y], [86, 104 + y], [76, 92 + y], [66, 106 + y - (f & 1) * 3], [58, 93 + y], [46, 103 + y], [42, 88 + y], [32, 94 + y]];
    g.p([[50, 16 + y], [70, 16 + y], [84, 36 + y], ...hem, [38, 66 + y], [38, 36 + y]], C, { t: tex.fold(.12, .42, .26), round: 1.2 });
    g.l([[78, 44 + y, 9], [92, 56 + y, 8], [94, 66 + y, 11]], C, { t: tex.fold(.6, .5, .2) });
    g.e(56, 28 + y, 21, 22, C, { t: tex.fold(.5, .35, .15) }).l([[62, 12 + y, 9], [78, 8 + y, 4], [86, 12 + y, 1]], C);
    g.e(50, 32 + y, 14, 16, D).e(49, 36 + y, 8, 10, ramp(solid ? '#8d8878' : '#5a88a8'), { deco: 1, b: -.15 });
    g.e(45, 33 + y, 2.8, 3.4, flat('#ffffff'), { deco: 1 }).e(55, 33 + y, 2.8, 3.4, flat('#ffffff'), { deco: 1 }).glow(45, 33 + y, 6, '#a8f0ff', .7, 1).glow(55, 33 + y, 6, '#a8f0ff', .7, 1);
    g.e(49, 43 + y, 3, 3.6, D, { deco: 1 });
    const hand = (x, yy, a) => { g.e(x, yy, 5, 4.4, H); for (let i = -2; i < 3; i++) g.l([[x, yy, 1.8], [x + Math.cos(a + i * .33) * 10, yy + Math.sin(a + i * .33) * 10, 1.5], [x + Math.cos(a + i * .22) * 17, yy + Math.sin(a + i * .22) * 17, .4]], H); };
    const p = pose === 'strike' ? [16, 30, PI * .8] : pose === 'reach' ? [8, 54, PI] : [22, 66, PI * .75];
    g.l([[40, 46 + y, 9], [(40 + p[0]) / 2, (50 + p[1]) / 2 + 4 + y, 7], [p[0] + 8, p[1] + y, 9]], C, { t: tex.fold(.8, .5, .2) }); hand(p[0], p[1] + y, p[2]);
    if (pose === 'reach') { g.l([[42, 54 + y, 8], [22, 70 + y, 8]], C); hand(14, 72 + y, PI); g.glow(4, 62, 22, '#8a5ad0', .7, 1); } else hand(94, 76 + y, 1.9);
    g.l([[38, 60 + y, 1], [58, 70 + y, 1], [84, 60 + y, 1]], STEEL, { t: tex.bands(2, .5, 1) });
    if (solid) stars(g, 56, 2, f);
  },

  mummy(g, { pose, f, b, st }) {
    const B = ramp('#cbb88c'), T = tex.bands(5, .38, .3), T2 = tex.bands(4.4, .38, -.5), G1 = ramp('#3f6a5a'), grab = pose === 'grab';
    g.l([[72, 70, 11], [76, 88, 9], [76, 101, 7]], B, { t: T2 }).e(71, 102, 10, 3.6, B, { t: T2 });
    g.l([[52, 70, 11], [46, 88, 9], [46, 101, 7]], B, { t: T }).e(41, 102, 10, 3.6, B, { t: T });
    g.l([[78, 44, 8], [92, 50 + b, 6.5], [grab ? 70 : 88, grab ? 52 : 68 + b, 6]], B, { t: T2 });
    g.l([[62, 46 + b, 20], [62, 70, 16]], B, { t: T });
    g.p([[46, 37 + b], [78, 37 + b], [72, 52 + b], [62, 56 + b], [52, 52 + b]], GOLD, { t: tex.bands(3.4, .4, 0) }).e(62, 46 + b, 4, 4, ramp('#3aa0b0'));
    g.p([[50, 70], [74, 70], [69, 94], [56, 94]], G1, { t: tex.bands(5, .3, 0) }).l([[46, 70, 3], [78, 70, 3]], GOLD);
    g.p([[38, 14 + b], [58, 4 + b], [78, 14 + b], [82, 42 + b], [72, 38 + b], [46, 38 + b], [38, 44 + b]], ramp('#2f6f9a'), { t: tex.bands(4, .5, 0) });
    g.e(56, 24 + b, 14, 15, B, { t: T }).l([[41, 13 + b, 2.6], [56, 10 + b, 2.6], [72, 13 + b, 2.6]], GOLD).l([[54, 9 + b, 2.4], [50, 1 + b, 2]], GOLD).e(50, 1 + b, 3, 2.4, GOLD);
    g.e(49, 23 + b, 4.6, 3.6, flat('#160c18'), { deco: 1 }).e(49, 23 + b, 2, 2, flat(st.burn ? '#ff4020' : '#8aff6a'), { deco: 1 }).glow(49, 23 + b, 6, '#8aff6a', .5, 1);
    g.e(62, 23 + b, 4, 3, flat('#160c18'), { deco: 1 }).e(61, 23 + b, 1.6, 1.6, flat(st.burn ? '#ff4020' : '#8aff6a'), { deco: 1 });
    g.e(54, 33 + b, 5, 2.4, flat('#2a1018'), { deco: 1 });
    const a = grab ? [[44, 44, 8], [26, 42, 6.5], [8, 40 + b * 2, 6]] : pose === 'swipe' ? [[44, 44, 8], [26, 30, 6.5], [18, 16, 6]] : [[44, 44, 8], [28, 54, 6.5], [16, 50 + b, 6]];
    g.l(a, B, { t: T2 }); const [hx, hy] = a[2]; claws(g, hx - 4, hy, PI * .95, 3, 8, ramp('#6a5a48'), 2);
    if (grab) { g.l([[46, 56, 8], [26, 58, 6.5], [8, 60 - b * 2, 6]], B, { t: T2 }); claws(g, 4, 60, PI, 3, 8, ramp('#6a5a48'), 2); }
    each([[hx, hy + 5, 16], [86, 70, 18], [70, 34, 14]], ([x, y, l], i) => g.l([[x, y, 2], [x + 4 * Math.sin(f * 1.5 + i), y + l * .5, 1.7], [x - 5 * Math.sin(f * 1.5 + i), y + l, 1]], B));
    if (st.burn) each([[62, 70, 12, 34], [46, 50, 8, 22], [78, 50, 9, 24], [58, 16, 9, 18]], ([x, y, w, h], i) => g.flame(x, y, w, h, f + i * 4));
    if (pose === 'stun') stars(g, 58, 0, f);
  },

  gargoyle(g, { pose, f, b, st }) {
    const live = pose === 'live' || pose === 'pounce', S = live ? ramp('#8a5a7a') : ramp('#84848e'), W = live ? ramp('#a83a5a') : ramp('#70707c'), T = live ? tex.wart(1, .22) : tex.rock(.8, .5), y = live ? b : 0, E = live ? '#ffe04a' : '#9a9aa4', R = ramp('#6a6674');
    const wing = s => { g.p([[60 + s * 10, 50 + y], [60 + s * 24, 18 + y], [60 + s * 46, 4 + y], [60 + s * 56, 34 + y], [60 + s * 45, 30 + y], [60 + s * 42, 52 + y], [60 + s * 30, 44 + y], [60 + s * 24, 62 + y]], W, { t: live ? tex.fold(s * .8, .45, .16) : tex.rock(1, .4), bev: 1.4 }).l([[60 + s * 10, 50 + y, 4], [60 + s * 24, 18 + y, 3], [60 + s * 46, 4 + y, 1.2]], S, { t: T }); };
    wing(1); wing(-1);
    if (!live) g.p([[22, 92], [98, 92], [104, 104], [16, 104]], R, { t: tex.rock(.7, .35), bev: 3 });
    const q = live ? 8 : 0;
    g.l([[82, 84 + q, 5], [100, 82 + q, 3.4], [108, 68 + q, 2]], S, { t: T }).k(108, 66 + q, -1.4, 9, 3.4, W);
    each([[80, 74, 84, 90], [42, 74, 38, 90]], ([a, c, d, e]) => { g.l([[a, c + q * .6, 11], [d, e - 3 + q, 7]], S, { t: T }).e(d - 3, e + q, 10, 4, S, { t: T }); claws(g, d - 12, e + 1 + q, PI * .9, 3, 6, live ? CLAW : R, 4); });
    g.e(60, 62 + y, 23, 24, S, { t: T }).e(56, 66 + y, 14, 15, live ? ramp('#b88a9a') : ramp('#9a9aa4'), { t: T });
    const hx = 52, hy = 34 + y;
    each([[-10, -2.1], [12, -1]], ([o, a]) => g.l([[hx + o, hy - 8, 4.6], [hx + o + Math.cos(a) * 13, hy - 16, 3.4], [hx + o + Math.cos(a) * 12, hy - 30, .6]], live ? BONE : R, { t: live ? tex.bands(3, .25, 1) : T }));
    g.k(hx + 14, hy, -.3, 16, 5, S).k(hx - 14, hy, PI + .3, 13, 4.4, S).e(hx, hy, 18, 16, S, { t: T }).e(hx - 5, hy + 10, 12, 8, S, { t: T }).l([[hx - 15, hy - 5, 3.4], [hx + 12, hy - 7, 3.6]], S, { t: T });
    g.eye(hx - 8, hy, 3.6, E, { blank: !live, slit: 1, brow: live ? 1.5 : 0 }).eye(hx + 6, hy - 1, 3.8, E, { blank: !live, slit: 1 });
    g.e(hx - 6, hy + 4, 4, 2.6, S, { t: T }).e(hx - 5, hy + 12, 9, live ? 4.4 : 2, live ? MOUTH : flat('#2a2832'), { deco: 1 }).teeth(hx - 13, hy + 10, hx + 3, hy + 10, 4, live ? 5 : 4, live ? undefined : R);
    if (pose === 'pounce' || (live && pose !== 'stone')) { g.l([[42, 56 + y, 8], [22, 48 + y, 6], [10, 34 + y, 6]], S, { t: T }); claws(g, 2, 30 + y, PI * 1.15, 4, 11, CLAW, 3.6); }
    else { g.l([[42, 58, 8], [30, 74, 6], [38, 86, 6]], S, { t: T }); claws(g, 30, 90, PI * .6, 3, 6, R, 4); }
    g.l([[78, 58 + y, 8], [90, 72 + y, 6], [82, 84 + y, 6]], S, { t: T });
    if (!live) g.l([[34, 88, 1.2], [44, 78, 1.2], [42, 66, .8]], ramp('#5a7a4a')).e(84, 92, 8, 3, ramp('#5a7a4a'), { t: tex.shag(.5) });
    if (pose === 'live') stars(g, 52, 0, f);
  },

  twins(g, { pose, f, b }) {
    const S = ramp('#7d8fb0'), S2 = ramp('#a3a0c4'), C = ramp('#7c3f52'), H = ramp('#d8b048'), up = pose !== 'idle' && pose !== 'brawl', wart = { t: tex.wart(.9) };
    // one body in a patched tunic
    g.l([[78, 82, 13], [84, 94, 10], [82, 101, 8]], S, wart).e(78, 102, 12, 4, S).l([[50, 82, 13], [46, 94, 10], [46, 101, 8]], S, wart).e(41, 102, 12, 4, S);
    const club = (x0, y0, x1, y1) => { g.l([[x0, y0, 3], [(x0 + x1) / 2, (y0 + y1) / 2, 5.5], [x1, y1, 9]], WOOD, { t: tex.fold(1.2, .5, .25) }); each([0, 1.5, 3, 4.5], t => g.k(x1 + Math.cos(t) * 7, y1 + Math.sin(t) * 7, t, 5, 2, STEEL)); };
    if (up) { club(106, 50 + b, 92, 10 + b); g.l([[88, 62, 9], [106, 66, 7.5], [106, 50 + b, 7]], S, wart); } else if (pose === 'idle') { club(104, 92, 112, 62); g.l([[88, 62, 9], [102, 76, 7.5], [104, 90, 7]], S, wart); }
    g.e(64, 70 + b, 30, 25, C, { t: tex.fold(.2, .5, .14) }).p([[36, 78], [92, 78], [95, 94], [84, 90], [74, 96], [62, 90], [52, 96], [42, 90], [33, 94]], C, { t: tex.fold(0, .6, .16), j: 1 });
    g.p([[48, 68], [60, 66], [62, 78], [50, 80]], ramp('#5a7a5c'), { bev: 1 }).ln(47, 71, 50, 70, '#e8dfc0').ln(61, 74, 64, 73, '#e8dfc0').ln(54, 65, 55, 69, '#e8dfc0'); g.l([[36, 80, 2.6], [64, 84, 2.6], [92, 80, 2.6]], ramp('#5a3a28')).e(62, 84, 4, 4, GOLD);
    /** One head. liar: red ears and a bead of sweat; wild: mid-quarrel. */
    const head = (x, y, skin, liar, wild, who) => {
      const E = liar ? ramp('#e8303c') : skin, t = liar ? 1 + (f & 1) : 0; g.l([[x + (who ? -6 : 6), y + 24, 8], [x, y + 8, 8]], skin, wart);
      each([-1, 1], d => g.p([[x + d * 13, y - 5], [x + d * (27 + t), y - 13 - t], [x + d * 24, y + 1], [x + d * 13, y + 5]], E, { bev: 1.6 }));
      if (liar) each([-1, 1], d => g.glow(x + d * 22, y - 5, 9, '#ff5a4a', .6));
      g.e(x, y, 16, 15, skin, wart).e(x - 3, y + 9, 12, 7.5, skin, { t: tex.wart(.7, .2) });
      if (who) g.p([[x - 11, y - 10], [x + 11, y - 12], [x + 8, y - 22], [x - 6, y - 21]], ramp('#4a3a6a'), { bev: 1.4 }).l([[x - 14, y - 10, 2], [x + 14, y - 12, 2]], ramp('#4a3a6a')); else each([-9, -3, 3, 9], (d, i) => g.l([[x + d, y - 12, 3], [x + d * 1.5, y - 21 - (i & 1) * 3, .8]], H, { t: tex.shag(.5) }));
      if (wild) { each([-7, 4], d => g.eye(x + d, y - 2, 3.4, '#ffffff', { brow: 2 })); g.e(x - 3, y + 9, 7, 4.4, MOUTH, { deco: 1 }); g.teeth(x - 8, y + 6, x + 3, y + 6, 4, 3); } else { each([-7, 4], d => g.eye(x + d, y - 2, 3, '#ffe878', liar ? { look: d < 0 ? .5 : .5, ly: -.4 } : {})); if (liar) g.l([[x - 8, y + 8, 1.1], [x - 2, y + 10, 1.1], [x + 4, y + 6, 1.1]], DARK, { deco: 1 }); else g.e(x - 3, y + 9, 6, 3 + (f & 1), MOUTH, { deco: 1 }); }
      g.e(x - 5, y + 3, 3.4, 2.8, skin); g.k(x - 8, y + 12, -PI / 2, 5, 1.6, BONE); if (liar) g.l([[x + 9, y - 13 + f, .6], [x + 10, y - 9 + f, 1.8]], ramp('#8ad8ff'));
    };
    if (pose === 'brawl') { const w = (f & 1) * 5; head(84 - w, 36, S2, 0, 1, 1); head(42 + w, 36, S, 0, 1, 0); g.l([[40, 64, 8], [30, 50, 7], [50 + w, 20, 6.5]], S, wart).l([[88, 64, 8], [100, 48, 7], [80 - w, 24, 6.5]], S, wart); stars(g, 64, 8, f); g.e(64, 30, 5, 5, flat('#fff4b0'), { deco: 1 }); return; }
    head(86, 36 + b, S2, pose === 'nib', 0, 1); head(42, 38 - b, S, pose === 'fib', 0, 0);
    if (up) g.l([[40, 64, 8.5], [24, 70, 7.5], [24, 56, 6.5]], S, wart).l([[24, 52, 3], [22, 43, 2]], S); else g.l([[40, 64, 8.5], [28, 76, 7.5], [32, 88, 6.5]], S, wart);
  },
  baron(g, { pose, f, b }) {
    if (pose === 'mist') {
      for (let i = 0; i < 9; i++) { const x = 60 + Math.sin(i * 2.1 + f * .5) * 36, y = 26 + i * 8; g.glow(x, y, 26, i & 1 ? '#8a3a5a' : '#b890b8', .8).glow(120 - x, y + 5, 18, '#d8c8e0', .5); }
      g.glow(48, 38, 5, '#ff3040', 3, 1).glow(62, 38, 5, '#ff3040', 3, 1); return;
    }
    const K = ramp('#33294a'), R = ramp('#a82238'), S = ramp('#cfd0c4'), V = ramp('#6a2444'), closed = pose === 'cloak', fang = pose === 'fangs', gob = pose === 'goblet';
    g.p([[62, 34 + b], [88, 38 + b], [100, 70], [106, 102], [94, 98], [86, 104], [40, 104], [28, 99], [22, 103], [28, 66], [42, 36 + b]], R, { t: tex.fold(.1, .35, .25) });
    if (!closed) {
      g.l([[56, 76, 6], [52, 100, 5]], K).l([[70, 76, 6], [74, 100, 5]], K).e(48, 102, 8, 3, DARK).e(70, 102, 8, 3, DARK);
      g.l([[62, 48 + b, 14], [62, 72, 10]], V, { t: tex.fold(.1, .7, .12) }).p([[54, 38 + b], [70, 38 + b], [62, 62 + b]], ramp('#e8e0d8'));
      g.e(62, 45 + b, 3, 3, ramp('#e03048')); each([54, 62, 70], y => g.d(62, y + b, '#f0c850', 2, 2)); g.l([[51, 76, 2], [73, 76, 2]], GOLD);
    }
    const hy = 24 + b - (fang ? 3 : 0), hx = fang ? 52 : 58;
    g.p([[38, 46 + b], [34, 18 + b], [52, 36 + b], [76, 36 + b], [90, 16 + b], [86, 46 + b]], K, { t: tex.fold(.3, .3, .1) });
    g.e(hx, hy, 13, 15, S).l([[hx - 4, hy + 8, 6], [hx - 6, hy + 13, 4]], S).k(hx + 10, hy, -.6, 12, 4, S);
    g.p([[hx - 13, hy - 3], [hx - 12, hy - 14], [hx + 2, hy - 19], [hx + 14, hy - 10], [hx + 13, hy + 6], [hx + 8, hy - 5], [hx, hy - 9], [hx - 5, hy - 3], [hx - 8, hy - 9]], K, { t: tex.fold(1, .6, .2) });
    g.eye(hx - 8, hy + 1, 2.6, '#ff3848', { brow: 1.4 }).eye(hx + 3, hy + 1, 2.8, '#ff3848', { brow: -1.2 }).l([[hx - 4, hy + 2, 1.6], [hx - 7, hy + 6, 2.2]], S, { j: 1 });
    g.e(hx - 5, hy + 11, fang ? 6 : 4, fang ? 5 : 1.4, MOUTH, { deco: 1 }).k(hx - 8, hy + (fang ? 8 : 11), PI / 2, fang ? 7 : 4, 1.4, CLAW).k(hx - 2, hy + (fang ? 8 : 11), PI / 2, fang ? 7 : 4, 1.4, CLAW);
    const hand = (x, y, a) => { g.e(x, y, 4, 4, S); for (let i = -1; i < 3; i++) g.k(x, y, a + i * .35, 10, 1.6, S); };
    if (closed) { g.p([[40, 42 + b], [60, 38 + b], [86, 44 + b], [96, 100], [60, 104], [24, 100]], K, { t: tex.fold(.15, .3, .3) }); g.l([[44, 44 + b, 8], [28, 48 + b, 9], [34, 36 + b, 5]], K); hand(32, 32 + b, -1.2); g.p([[58, 40 + b], [62, 40 + b], [58, 103], [52, 103]], R); }
    else {
      g.p([[82, 42 + b], [92, 46 + b], [104, 80], [96, 76], [90, 84], [84, 70]], K, { t: tex.fold(.2, .4, .25) });
      if (gob) { g.l([[48, 46, 6], [32, 48, 5], [30, 30, 4]], V); g.l([[29, 26, 1.6], [29, 20, 1.6]], GOLD).e(29, 27, 5, 2, GOLD).e(29, 13, 8, 8, GOLD, { c: (x, y) => y > 10 }).e(29, 10, 8, 2.4, ramp('#e02840')).glow(29, 10, 12, '#ff4050', .6); g.e(30, 24, 4, 4, S); }
      else if (fang) { g.l([[48, 46, 6], [28, 40, 5], [14, 30, 4]], V); hand(12, 28, PI * 1.1); g.l([[74, 46, 6], [90, 34, 5], [100, 22, 4]], V); hand(102, 20, -1); }
      else { g.l([[48, 46 + b, 6], [36, 60 + b, 5], [24, 60 + b, 4]], V); hand(21, 60 + b, PI * .95); }
    }
    if (pose === 'stun') stars(g, 58, 2, f);
  },

  rime(g, { pose, f, b, st }) {
    const wet = st.melt > 0, I = ramp(wet ? '#5a8ab0' : '#8cc4e8'), D = ramp(wet ? '#4a6a88' : '#5a90c8'), up = pose === 'slam', T = wet ? tex.wart(1.4, .2) : tex.ice(.8);
    const chunk = (x, y, w, h, R, r = 0) => { const p = [[-.5, -.2], [-.2, -.55], [.3, -.5], [.52, -.1], [.4, .42], [0, .55], [-.42, .4]].map(([u, v]) => { const X = u * w, Y = v * h; return [x + X * Math.cos(r) - Y * Math.sin(r), y + X * Math.sin(r) + Y * Math.cos(r)]; }); g.p(p, R, { t: T, bev: wet ? 1 : 3.4 }); };
    chunk(80, 92, 26, 26, D, .1); chunk(46, 92, 28, 26, D, -.1);
    if (up) { chunk(94, 36, 22, 26, D, .5); chunk(86, 14, 26, 26, I, .2); } else { chunk(98, 54 + b, 22, 28, D, .2); chunk(102, 78 + b, 26, 28, I, 0); }
    chunk(64, 56 + b, 64, 58, I); chunk(58, 72 + b, 40, 26, D); chunk(44, 48 + b, 22, 24, D, .3);
    if (!wet) each([[48, 26, -2, 18], [78, 28, -1.2, 22], [92, 38, -.7, 18], [64, 22, -1.5, 16], [34, 40, -2.6, 13]], ([x, y, a, l]) => g.k(x, y + b, a, l, 6, ramp('#c4ecfc'), { t: tex.ice(.5) }));
    g.e(66, 58 + b, 8, 8, ramp(wet ? '#ffd24a' : '#3a5ac0')).glow(66, 58 + b, wet ? 18 : 10, wet ? '#ffe87a' : '#6a8aff', .6, 1);
    chunk(46, 28 + b, 34, 28, I, -.1); chunk(40, 38 + b, 26, 12, D);
    g.p([[28, 25 + b], [40, 28 + b], [39, 31 + b], [29, 30 + b]], flat('#0c1838'), { deco: 1 }).p([[46, 28 + b], [58, 25 + b], [57, 30 + b], [46, 31 + b]], flat('#0c1838'), { deco: 1 }).d(33, 28 + b, '#ffffff', 3, 2).d(50, 28 + b, '#ffffff', 3, 2);
    if (up) { chunk(26, 34, 22, 26, D, -.5); chunk(34, 12, 28, 26, I, -.2); } else { chunk(26, 54 + b, 22, 26, D, -.3); chunk(pose === 'jab' ? 10 : 18, 76 + b, 28, 28, I, .1); }
    if (wet) { for (let i = 0; i < 12; i++) g.d(22 + i * 8, 60 + (i * 17 + f * 9) % 42, '#c8f0ff', 1, 3); g.e(62, 103, 44, 3, ramp('#7ab8e0')); } else g.dots(62, 60, 110, 90, 16, f, ['#ffffff', '#d0f0ff']);
    if (pose === 'stun') { stars(g, 48, 8, f); }
  },

  yeti(g, { pose, f, b, st }) {
    const W = ramp('#d4dce8'), S = ramp('#6a7a9c'), T = tex.shag(1.3, .6), H = ramp('#6a5648');
    if (!st.rage && pose !== 'stun') {
      const out = pose === 'out', k = out ? 0 : 6;
      g.e(70, 82 - k * .5, 46, 24 + k, W, { t: T }).e(76, 66 - k, 28, 17, W, { t: T });
      g.l([[104, 92, 10], [92, 100, 9], [78, 101, 7]], W, { t: T }).e(74, 102, 10, 3.6, S);
      g.e(30, 82, 22, 19, W, { t: T }).e(22, 85, 13, 12, S);
      g.l([[36, 66, 4], [46, 56, 3.4], [44, 46, 1]], H, { t: tex.bands(3, .3, 0) }).l([[18, 68, 4], [10, 58, 3.4], [14, 48, 1]], H, { t: tex.bands(3, .3, 0) });
      g.ln(13, 81, 19, 83, '#170d1f').ln(24, 83, 30, 81, '#170d1f').ln(13, 80, 19, 82, '#170d1f').ln(24, 82, 30, 80, '#170d1f');
      g.e(20, 87, 4, 2.6, ramp('#3c4668'));
      g.e(21, 93, out ? 8 : 4, out ? 5.5 : 1.6, MOUTH, { deco: 1 }); g.k(16, 96, -PI / 2, 5, 1.6, BONE).k(27, 96, -PI / 2, 5, 1.6, BONE);
      g.l([[66, 86, 12], [46, 98, 10], [30, 102, 7]], W, { t: T }); claws(g, 18, 103, PI, 3, 5, ramp('#4a4458'), 3);
      if (out) { const z = (x, y, s) => g.ln(x, y, x + s, y, '#ffffff').ln(x + s, y, x, y + s, '#ffffff').ln(x, y + s, x + s, y + s, '#ffffff'); z(10 - f, 66 - f * 2, 5); z(2, 50 - f * 2, 8); z(8, 28 - f * 2, 11); }
      else for (let i = 0; i < 5; i++) g.ln(2 + (f * 3 + i * 5) % 9, 90 + i * 3, 6 + (f * 3 + i * 5) % 9, 90 + i * 2.6, '#c0e0ff');
      return;
    }
    const heavy = pose === 'smash';
    g.l([[80, 78, 14], [84, 98, 11]], W, { t: T }).l([[48, 78, 14], [42, 98, 11]], W, { t: T }).e(78, 102, 13, 4, S).e(36, 102, 13, 4, S);
    g.l(heavy ? [[88, 42, 13], [104, 26, 11], [94, 10, 11]] : [[90, 44, 13], [106, 62, 11], [102, 80, 11]], W, { t: T });
    g.e(66, 56 + b, 35, 34, W, { t: T }).e(60, 60 + b, 17, 18, S, { t: tex.fold(PI / 2, .35, .15) });
    g.l([[60, 20 + b, 4.6], [74, 10 + b, 4], [76, -2 + b, 1]], H, { t: tex.bands(3, .3, 0) }).l([[36, 20 + b, 4.6], [22, 12 + b, 4], [20, 0 + b, 1]], H, { t: tex.bands(3, .3, 0) });
    g.e(48, 30 + b, 22, 20, W, { t: T }).e(42, 33 + b, 14, 13, S);
    g.eye(36, 28 + b, 3.2, '#ff4a3c', { brow: 1.6 }).eye(49, 28 + b, 3.2, '#ff4a3c', { brow: -1 });
    g.e(41, 39 + b, 9, 6, MOUTH, { deco: 1 }).teeth(34, 35 + b, 48, 35 + b, 4, 4).k(35, 44 + b, -PI / 2, 7, 2, BONE).k(48, 44 + b, -PI / 2, 7, 2, BONE);
    g.l(heavy ? [[40, 44, 13], [22, 28, 11], [30, 10, 11]] : [[40, 46, 13], [22, 58, 11], [12, 70, 11]], W, { t: T });
    claws(g, heavy ? 26 : 4, heavy ? 4 : 74, heavy ? -1.8 : 2.6, 4, 8, ramp('#4a4458'), 3.4);
    if (pose === 'stun') stars(g, 46, 6, f);
  },

  basilisk(g, { pose, f, b, st }) {
    const stone = pose === 'stone', S = stone ? ramp('#8a8a90') : ramp('#7a9a3c'), U = stone ? ramp('#a0a0a4') : ramp('#e0cf8a'), C = stone ? ramp('#76767e') : ramp('#c8482c'), T = stone ? tex.rock(1, .5) : tex.scales(6, .2);
    const gaze = pose === 'gaze', bite = pose === 'bite', lash = pose === 'lash';
    g.l(lash ? [[92, 90, 13], [112, 74, 9], [106, 48, 6], [84, 40, 3], [72, 44, 1]] : [[90, 92, 13], [112, 92, 9], [116, 78, 6], [106, 72, 3], [100, 76, 1]], S, { t: T });
    g.e(66, 92, 38, 12, S, { t: T }).l([[40, 94, 10], [70, 84, 12], [92, 90, 12]], S, { t: T });
    const hx = bite ? 30 : 42, hy = (bite ? 22 : 28) + b;
    for (let i = 0; i < 6; i++) g.k(72 - i * 1.5 - (i > 3 ? (i - 3) * 5 : 0), 76 - i * 10 + b, -.35 - i * .08, 12, 4, C);
    g.l([[64, 88, 14], [72, 66, 12], [62, 46 + b, 11], [hx + 8, hy + 4, 10]], S, { t: T }).l([[56, 88, 8], [63, 66, 6.5], [54, 48 + b, 6], [hx + 4, hy + 10, 5]], U, { t: tex.bands(4, .35, 0) });
    g.l([[60, 92, 7], [48, 100, 5]], S, { t: T }); claws(g, 40, 101, PI * .9, 3, 6, CLAW, 3.4); g.l([[86, 94, 7], [78, 101, 5]], S, { t: T }); claws(g, 70, 102, PI * .9, 3, 5, CLAW, 3.4);
    // frill
    g.p([[hx + 6, hy + 8], [hx + 26, hy + 12], [hx + 22, hy + 2], [hx + 32, hy - 8], [hx + 20, hy - 10], [hx + 18, hy - 24], [hx + 8, hy - 12]], C, { t: tex.fold(.9, .7, .25) });
    const o = bite ? 9 : gaze || stone ? 4 : 2;
    g.l([[hx + 6, hy + 6 + o * .4, 6], [hx - 16, hy + 8 + o, 3]], S, { t: T }).e(hx - 4, hy + 5 + o * .4, 13, o, MOUTH, { deco: 1 }).l([[hx - 2, hy + 6 + o * .5, 1.4], [hx - 22, hy + 6 + o * .5 + b * 2, 1]], stone ? S : TONGUE);
    g.e(hx + 4, hy - 1, 14, 11, S, { t: T }).l([[hx, hy, 8], [hx - 19, hy + 2, 4.4]], S, { t: T }).teeth(hx - 21, hy + 5, hx, hy + 5, 5, 5);
    g.k(hx - 18, hy - 1, -1.9, 7, 2.4, stone ? S : BONE).l([[hx - 8, hy - 8, 2.6], [hx + 8, hy - 10, 3]], C);
    g.eye(hx - 1, hy - 3, gaze ? 5.4 : 4, stone ? '#b0b0b4' : gaze ? '#ff50e0' : '#ffd23c', { slit: 1 });
    if (gaze) { g.glow(hx - 1, hy - 3, 18 + f * 2, '#ff8af0', .9, 1); for (let i = -2; i < 3; i++) g.ln(hx - 8, hy - 3, -4, hy + 16 + i * 14 + f, i & 1 ? '#ff8af0' : '#ffd0fa'); }
  },

  snatchkin(g, { pose, f, b, st }) {
    const S = ramp('#7a6ac0'), H = ramp('#3a6a8a'), B = ramp('#a8793c'), run = pose === 'flee' || pose === 'flee2', ice = pose === 'frozen', dir = run ? 1 : -1, k = 22 + Math.min(3, st.loot || 0) * 4, X = x => 60 + dir * -(x - 60);
    const x = run ? v => 120 - v : v => v, dx = pose === 'flee2' ? 14 : 0, y = b * 2 - (run ? Math.abs((f & 1) * 5) : 0), R = (pts, M, o) => g.l(pts.map(([a, c, r]) => [x(a) + dx, c + y, r]), M, o);
    g.e(x(84) + dx, 58 + y, k, k * .95, B, { t: tex.fold(.7, .3, .22) }).l([[x(66) + dx, 42 + y, 5], [x(60) + dx, 36 + y, 7]], B, { t: tex.fold(0, 1, .3) });
    g.p([[x(88) + dx, 60 + y], [x(98) + dx, 58 + y], [x(99) + dx, 68 + y], [x(89) + dx, 70 + y]], ramp('#c05a4a')); g.e(x(74) + dx, 38 + y, 4, 4, GOLD).e(x(96) + dx, 38 + y, 3, 3, GOLD).dots(x(84) + dx, 40, 40, 14, 6, f, ['#ffe27a']);
    const lg = run ? (f & 1 ? 12 : -10) : 0;
    R([[64, 78, 7], [68 + lg, 90, 5], [68 + lg * 1.6, 100, 4]], S); R([[52, 78, 7], [48 - lg, 90, 5], [46 - lg * 1.6, 100, 4]], S);
    g.e(x(64 + lg * 1.6) + dx, 102 + y * .3, 9, 3.4, ramp('#8a3a4a')).e(x(42 - lg * 1.6) + dx, 102 + y * .3, 9, 3.4, ramp('#8a3a4a'));
    R([[56, 58, 13], [58, 76, 13]], H, { t: tex.fold(.2, .5, .2) }); R([[46, 72, 2.6], [71, 72, 2.6]], WOOD); g.e(x(57) + dx, 72 + y, 3.4, 3.4, GOLD);
    const hx = 46, hy = 34;
    R([[hx + 10, hy, 6], [hx + 26, hy - 8, 4], [hx + 36, hy - 6, .6]], S); R([[hx - 6, hy - 8, 10], [hx + 8, hy - 16, 9], [hx + 26, hy - 24, 5], [hx + 34, hy - 18, 2]], H, { t: tex.fold(.8, .4, .2) });
    g.e(x(hx) + dx, hy + y, 17, 14, S); R([[hx - 12, hy - 8, 3], [hx + 12, hy - 8, 3]], ramp('#58a0b8'), { t: tex.fur(1, .8) }); R([[hx + 35, hy - 17, 4], [hx + 35, hy - 16, 4]], ramp('#58a0b8'));
    R([[hx - 8, hy + 2, 5], [hx - 22, hy + 5, 4], [hx - 26, hy + 9, 2]], S);
    g.eye(x(hx - 9) + dx, hy - 1 + y, 4.2, '#fff04a', { look: run ? .4 : -.3 }).eye(x(hx + 3) + dx, hy - 1 + y, 4.2, '#fff04a', { look: run ? .4 : -.3 });
    g.e(x(hx - 4) + dx, hy + 9 + y, 8, 3.6, MOUTH, { deco: 1 }).teeth(x(hx - 4) + dx - 7, hy + 7 + y, x(hx - 4) + dx + 7, hy + 7 + y, 5, 3.4);
    const hand = (a, c) => { for (let i = -1; i < 3; i++) { const q = run ? 0 : PI; g.k(x(a) + dx, c + y, q + i * .35 * (run ? -1 : 1), 9, 1.8, S); } };
    if (pose === 'grab') { R([[48, 54, 5], [28, 50, 4], [10, 44, 4]], S); hand(9, 44); R([[50, 60, 5], [30, 64, 4], [12, 62, 4]], S); hand(11, 62); }
    else { R([[60, 52, 5], [72, 46, 4], [64, 38, 4.4]], S); R([[46, 56, 5], [32, 66, 4], [26, 60, 4]], S); hand(26, 60); }
    if (ice) { g.p([[18, 104], [24, 84], [34, 88], [40, 70], [52, 82], [64, 72], [74, 86], [86, 80], [92, 104]], ramp('#a8dcf4'), { t: tex.ice(.6) }); g.dots(56, 80, 80, 40, 18, f, ['#ffffff']); }
  },

  snowman(g, { pose, f, b }) {
    const W = ramp('#dce8f4'), HAT = ramp('#3a3448'), O = ramp('#f08030'), C = ramp('#c83a4a'), K = flat('#1c1428'), y = b, T = tex.wart(1.6, .07), off = pose === 'stun', gust = pose === 'gust';
    g.e(62, 101, 46, 5, ramp('#b8cce0')).e(64, 84, 33, 21, W, { t: T }).e(62, 56 + y * .5, 25, 21, W, { t: T });
    const stick = p => g.l(p, WOOD, { t: tex.fold(1, .9, .25) });
    stick([[84, 52, 2.4], [102, 42 + y, 2], [112, 26 + y, 1.2]]); stick([[103, 41 + y, 1.6], [114, 42 + y, .8]]);
    each([[48, 50], [47, 60], [50, 78]], ([x, q]) => g.e(x, q, 2.8, 2.8, K));
    const hx = 56, hy = 28 + y;
    g.e(hx, hy, 18, 16, W, { t: T });
    g.l([[40, 41 + y, 4.6], [56, 45 + y, 5], [73, 40 + y, 4.6]], C, { t: tex.bands(5, .3, 3) }).l([[70, 42 + y, 4.4], [80 + (gust ? 10 : 0), 54 + y - (gust ? 12 : 0), 4], [82 + (gust ? 22 : 2), 68 + y - (gust ? 24 : 0), 3.4]], C, { t: tex.bands(5, .3, 0) });
    if (off) { each([hx - 8, hx + 4], x => g.ln(x - 3, hy - 4, x + 3, hy + 2, '#1c1428').ln(x - 3, hy + 2, x + 3, hy - 4, '#1c1428')); } else each([hx - 8, hx + 4], x => { g.e(x, hy - 2, 3.4, 3.8, K, { deco: 1 }); g.d(x - 1, hy - 3, '#7adcff', 2, 2); });
    if (!off) g.ln(hx - 13, hy - 8, hx - 5, hy - 5, '#1c1428').ln(hx + 1, hy - 5, hx + 9, hy - 8, '#1c1428');
    g.l([[hx - 4, hy + 2, 3.6], [hx - 18, hy + 4, 2.4], [hx - 29, hy + 4, .5]], O, { t: tex.bands(4, .25, 2) });
    for (let i = 0; i < 6; i++) g.d(hx - 10 + i * 4, hy + 9 + (off ? -1 : 1) * Math.round(Math.sin(i / 5 * PI) * 2.4), '#1c1428', 2, 2);
    const hat = (x, q, r) => { const c = Math.cos(r), s = Math.sin(r), P = pts => pts.map(([u, v]) => [x + u * c - v * s, q + u * s + v * c]); g.p(P([[-12, -22], [12, -22], [11, 0], [-11, 0]]), HAT, { t: tex.fold(r, .7, .12) }).p(P([[-11, -6], [11, -6], [11, 0], [-11, 0]]), ramp('#8a4ac0')).p(P([[-20, 0], [20, 0], [18, 4], [-18, 4]]), HAT); g.star(x + 12 * c, q + 12 * s - 10, '#c890ff'); };
    if (off) hat(98, 98, .3); else if (gust) { hat(hx + 6, hy - 22 - (f & 1) * 3, .35); for (let i = 0; i < 6; i++) g.ln(4 + (i * 23 + f * 9) % 60, 8 + i * 15, 26 + (i * 23 + f * 9) % 60, 6 + i * 15, '#e8f6ff'); g.dots(60, 50, 120, 100, 26, f, ['#ffffff']); } else hat(hx + 1, hy - 12, -.06);
    if (pose === 'roll') { stick([[40, 52, 2.4], [26, 38, 2], [26, 24, 1.6]]); stick([[84, 52, 2.4], [64, 30, 2], [44, 18, 1.6]]); g.e(32, 8, 20, 17, W, { t: T }); } else if (pose === 'throw') { stick([[40, 52, 2.4], [24, 44, 2], [12, 28, 1.2]]); g.e(10, 22, 8, 7.4, W, { t: T }); } else { stick([[40, 54, 2.4], [24, 60 + y, 2], [10, 52 + y, 1.2]]); stick([[23, 60 + y, 1.6], [12, 66 + y, .8]]); }
    if (off) stars(g, hx, 4, f); else g.dots(60, 50, 110, 96, 9, f, ['#ffffff']);
  },

  knight(g, { pose, f, b, st }) {
    const jam = pose === 'jam' || pose === 'stun' || pose === 'salute', up = pose === 'cleave' ? 12 : 0, R = ramp('#b98a3e'), S = ramp('#71809a'), P = ramp('#b8364a'), T = tex.wart(.5, .12), y = jam ? 7 : 0, t = f & 1;
    // wind-up key on its back
    g.l([[84, 58 + y, 3], [102, 56 + y, 3]], GOLD).e(108, 47 + y, 8, 9, GOLD).e(108, 66 + y, 8, 9, GOLD).e(108, 47 + y, 3.6, 4.6, DARK, { deco: 1 }).e(108, 66 + y, 3.6, 4.6, DARK, { deco: 1 });
    // legs
    each([[74, 1], [46, 0]], ([x]) => { g.l([[x, 80 + y, 8], [x, 94, 6.5]], S, { t: tex.bands(4, .25, 1) }).e(x, 88, 7.5, 6, R).p([[x - 17, 104], [x - 14, 96], [x - 4, 92], [x + 9, 93], [x + 11, 104]], S, { bev: 2 }); });
    // far arm
    g.l([[84, 50 + y, 8], [94, 66 + y, 6], [86, 78 + y, 6]], S, { t: tex.bands(5, .25, 1) }).e(83, 48 + y, 12, 10, R, { t: T }).e(85, 80 + y, 7, 6.5, R);
    // barrel body and clock face
    g.e(60, 64 + y, 28, 26, R, { t: T }).l([[36, 78 + y, 3], [60, 84 + y, 3.6], [84, 78 + y, 3]], S).l([[40, 45 + y, 2.6], [60, 41 + y, 3], [80, 45 + y, 2.6]], S);
    g.e(54, 63 + y, 18, 18, GOLD).e(54, 63 + y, 14.5, 14.5, flat(jam ? '#b8a888' : '#f2e6c4'), { deco: 1 });
    for (let i = 0; i < 12; i++) { const a = i * PI / 6; g.d(Math.round(54 + Math.cos(a) * 12), Math.round(63 + y + Math.sin(a) * 12), '#4a3226', i % 3 ? 1 : 2, i % 3 ? 1 : 2); }
    const ha = f * PI / 2 - PI / 2; g.ln(54, 63 + y, 54 + Math.cos(ha) * 10, 63 + y + Math.sin(ha) * 10, '#2a1a2c').ln(54, 63 + y, 49, 58 + y, '#a02a3a').e(54, 63 + y, 2, 2, GOLD, { deco: 1 });
    // helmet, tilting side to side with the tick
    const hx = 54 + (jam ? -8 : t ? 1 : -1), hy = 27 + y + (jam ? 7 : 0);
    g.l([[hx + 3, hy - 16, 4], [hx + 14, hy - 24 + t, 6], [hx + 27, hy - 17 + t, 5], [hx + 33, hy - 5 + t, 2]], P, { t: tex.shag(.6) });
    g.e(hx, hy, 18, 18, S, { t: T }).p([[hx - 23, hy + 3], [hx - 14, hy - 6], [hx + 13, hy - 5], [hx + 16, hy + 14], [hx - 12, hy + 17]], S, { bev: 2.4 }).l([[hx - 4, hy - 18, 2], [hx - 8, hy - 8, 2]], R).e(hx + 14, hy + 2, 4, 4, R);
    g.p([[hx - 20, hy + 1], [hx + 9, hy], [hx + 9, hy + 5], [hx - 19, hy + 5]], flat('#170d1f'), { deco: 1 });
    if (pose === 'salute') each([-14, -1], o => g.d(hx + o, hy + 1, '#ffd040', 4, 2)); else if (jam) each([-13, -1], o => g.ln(hx + o - 2, hy, hx + o + 2, hy + 4, '#ffd040').ln(hx + o - 2, hy + 4, hx + o + 2, hy, '#ffd040')); else each([-14, -1], o => g.d(hx + o, hy + 1, '#ffd040', 4, 3).d(hx + o + 1, hy + 2, '#ffffff', 1, 1));
    each([-14, -8, -2], o => g.ln(hx + o, hy + 9, hx + o, hy + 13, '#2a2438'));
    // near arm and sword
    const ax = jam ? 20 : 24, ay = jam ? 88 : 66 - up + (t ? 1 : 0);
    if (jam) g.p([[ax + 4, ay + 8], [ax - 18, ay + 13], [ax - 17, ay + 16], [ax + 4, ay + 14]], STEEL, { bev: 1.4 }); else g.p([[ax - 4, ay - 2], [ax - 5, ay - 46], [ax, ay - 55], [ax + 5, ay - 46], [ax + 4, ay - 2]], STEEL, { bev: 2 }).ln(ax, ay - 46, ax, ay - 6, '#5a6a84');
    if (!jam) g.l([[ax - 10, ay - 3, 2.4], [ax + 10, ay - 3, 2.4]], GOLD).l([[ax, ay, 2], [ax, ay + 10, 2]], WOOD);
    g.l([[38, 50 + y, 8], [27, 64 + y, 6], [ax, ay + 4, 6]], S, { t: tex.bands(5, .25, 1) }).e(38, 48 + y, 12, 10, R, { t: T }).e(ax, ay + 5, 7, 6.5, R);
    if (jam && pose !== 'salute') { for (let i = 0; i < 6; i++) g.l([[64 + i * 5, 58 - i * 7 + y, 1.2], [76 + i * 5, 54 - i * 7 + y, 1.2], [69 + i * 5, 51 - i * 7 + y, 1.2]], STEEL); stars(g, hx, hy - 20, f); }
  },
  sniffles(g, { pose, f, b }) {
    const F = ramp('#a8623a'), D = ramp('#7c4630'), N = ramp('#c88a6a'), T = tex.shag(1.2, .55), up = pose === 'sneeze', sad = pose === 'sad', ok = pose === 'happy', off = pose === 'stun', y = b + (sad ? 5 : 0), hx = up ? 50 : 44, hy = (up ? 42 : 47) + y;
    g.l([[104, 62 + b, 3], [113, 72 + b, 2], [110, 82 + (ok ? (f & 1) * -12 : 0), 2.6]], D, { t: T }); // tail
    each([[62, 0], [94, 0]], ([x]) => g.l([[x, 76, 10], [x - 1, 97, 8.5]], D, { t: T }));
    g.e(78, 62 + b * .5, 32, 26, F, { t: T }).e(66, 42 + b, 17, 13, F, { t: T });
    for (let i = 0; i < 5; i++) g.l([[64 + i * 4, 80 + b * .5, 4], [63 + i * 4, 88 + (i % 2) * 3, .8]], F, { t: T });
    each([[54, 0], [86, 0]], ([x]) => { g.l([[x, 78, 10.5], [x - 1, 97, 9]], F, { t: T }); each([-6, 0, 6], k => g.e(x - 1 + k, 102, 2.8, 2.4, CLAW)); });
    g.e(hx + 21, hy + 4, 10, 15, D, { t: T, r: -.25 }).e(hx + 20, hy + 5, 6, 10, N, { r: -.25 }); // ear
    g.e(hx, hy, 21, 20, F, { t: T }).e(hx + 2, hy - 15, 12, 8, F, { t: T });
    // trunk with a very sore tip
    const tr = up ? [[hx - 12, hy + 4, 8], [hx - 26, hy - 2, 6.4], [hx - 33, hy - 17, 5.4], [hx - 27, hy - 31, 5]] : pose === 'swing' ? [[hx - 12, hy + 5, 8], [hx - 18, hy + 22, 6.4], [hx - 6, hy + 34, 5.4], [hx + 10, hy + 36, 5]] : ok ? [[hx - 12, hy + 5, 8], [hx - 26, hy + 8, 6.4], [hx - 36, hy - 2, 5.4], [hx - 34, hy - 14, 5]] : [[hx - 12, hy + 5, 8], [hx - 20, hy + 20, 6.4], [hx - 22, hy + 34, 5.4], [hx - 30, hy + 42, 5]], [ex, ey] = tr[3];
    g.l([[hx - 6, hy + 13, 3.4], [hx - 15, hy + 24, 2.8], [hx - 25, hy + 23, .6]], BONE);
    g.l(tr, N, { t: tex.bands(4, .28, .1) }).e(ex, ey, 6, 5.4, ramp(ok ? '#d89a78' : '#e8584a'));
    if (!ok && !up) g.e(ex - 1, ey + 8 + (f & 1) * 3, 1.8, 3, flat('#a8e878'));
    if (up) g.dots(ex, ey - 13, 30, 14, 12, f, ['#d8f0ff', '#a8e878']);
    // eyes
    if (off) each([hx - 8, hx + 8], x => g.ln(x - 3, hy - 6, x + 3, hy, '#1c1020').ln(x - 3, hy, x + 3, hy - 6, '#1c1020')); else if (up || ok) each([hx - 8, hx + 8], x => { const s = ok ? -1 : 1; g.ln(x - 4, hy - 3, x, hy - 3 + 3 * s, '#1c1020').ln(x, hy - 3 + 3 * s, x + 4, hy - 3, '#1c1020').ln(x - 4, hy - 2, x, hy - 2 + 3 * s, '#1c1020').ln(x, hy - 2 + 3 * s, x + 4, hy - 2, '#1c1020'); });
    else { each([hx - 8, hx + 8], x => g.eye(x, hy - 3, sad ? 5.4 : 4, '#ffffff', { look: -.2, ly: sad ? -.1 : .1 })); if (sad) each([hx - 12, hx + 11], x => g.e(x, hy + 4 + (f & 1) * 2, 1.6, 2.4, flat('#8adcff'), { deco: 1 })); }
    if (!ok) each([hx - 13, hx + 13], x => g.e(x, hy + 5, 3.4, 2, flat('#e87a5a'), { deco: 1 })); // flushed cheeks
    if (!ok) { g.e(hx + 3, hy - 22, 15, 7, ramp('#6ab0e0'), { r: .06, t: tex.fold(.8, .5, .2) }).e(hx + 3, hy - 30, 5, 3.6, ramp('#e8e8f0')).e(hx + 3, hy - 33, 3, 2, STEEL); } else for (let i = 0; i < 3; i++) g.star(hx - 24 + i * 34, hy - 26 - ((i + f) & 1) * 5, '#ff9ab0');
    if (off) stars(g, hx, hy - 38, f);
  },

  mirror(g, { pose, f, b, st }) {
    const M = ramp('#a8b8d4'), K = ramp('#4a5680'), P = ramp('#8a4ac0'), up = pose === 'heavy', quick = pose === 'quick';
    const glow = { blade: '#e8f0ff', hammer: '#d8a060', bow: '#a0e070', fire: '#ff8030', frost: '#70d0ff', spark: '#ffe850' }[st.last] || '#c8d8f0';
    const T = (x, y) => Math.sin((x * .8 + y) * .22 + f * .5) > .86 ? .4 : 0;
    g.p([[72, 36 + b], [92, 42 + b], [104, 78], [108, 102], [96, 97], [86, 103], [72, 96]], P, { t: tex.fold(.15, .4, .25) });
    each([[74, 72], [52, 72]], ([x], i) => { const z = i ? -4 : 4; g.l([[x, 72, 9], [x + z, 86, 7]], M, { t: T }).l([[x + z, 87, 7.4], [x + z, 99, 6]], M, { t: T }).e(x + z, 86, 6, 5.4, K).p([[x + z - 13, 103], [x + z - 8, 96], [x + z + 7, 96], [x + z + 8, 103]], M); });
    g.l([[82, 44 + b, 7], [94, 56 + b, 6], [88, 68 + b, 6]], M, { t: T });
    g.p([[42, 38 + b], [62, 32 + b], [84, 38 + b], [80, 60 + b], [72, 72], [54, 72], [46, 60 + b]], M, { t: T, bev: 3 }).ln(62, 36 + b, 62, 70, '#4a5680');
    g.p([[48, 70], [78, 70], [82, 84], [72, 80], [63, 88], [54, 80], [45, 84]], K, { t: tex.bands(4, .3, 0) }).l([[48, 71, 2.6], [78, 71, 2.6]], GOLD);
    g.e(82, 40 + b, 12, 9, M, { t: T }).l([[90, 34 + b, 3], [98, 26 + b, 1]], M).e(44, 40 + b, 11, 9, M, { t: T });
    g.l([[62, 10 + b, 4], [78, 2 + b, 5], [92, 10 + b, 4], [96, 24 + b, 1]], P, { t: tex.fur(1, .6) });
    g.p([[44, 12 + b], [58, 4 + b], [74, 10 + b], [76, 28 + b], [68, 36 + b], [54, 38 + b], [44, 30 + b]], M, { t: T, bev: 3 });
    g.p([[42, 19 + b], [64, 18 + b], [64, 23 + b], [42, 24 + b]], flat('#10081c'), { deco: 1 }).d(46, 20 + b, glow, 4, 2).d(55, 20 + b, glow, 4, 2).glow(48, 21 + b, 7, glow, .7, 1);
    for (let i = 0; i < 4; i++) g.ln(45 + i * 4, 27 + b, 46 + i * 4, 34 + b, '#3a4468');
    const sw = (x, y, a) => { const c = Math.cos(a), s = Math.sin(a); g.p([[x - s * 4, y + c * 4], [x + c * 42 - s * 3, y + s * 42 + c * 3], [x + c * 50, y + s * 50], [x + c * 42 + s * 3, y + s * 42 - c * 3], [x + s * 4, y - c * 4]], ramp(glow), { bev: 2.4 }); g.l([[x - s * 9, y + c * 9, 2.4], [x + s * 9, y - c * 9, 2.4]], GOLD); };
    if (up) { sw(92, 22, -2.2); g.l([[84, 44, 7], [98, 34, 6], [92, 22, 6]], M, { t: T }); } else if (quick) { sw(96, 64 + b, PI * 1.02); g.e(94, 64 + b, 6, 6, M); } else sw(90, 70 + b, -1.2), g.e(89, 69 + b, 6, 6, M);
    // mirror shield, coloured by the last thing that hit it
    const sx = quick ? 34 : 28, sy = 58 + b;
    g.e(sx, sy, 16, 23, GOLD, { t: tex.rock(.4, .2) }).e(sx, sy, 12.5, 19, ramp(glow), { t: (x, y) => ((x * 1 + y * .7 + f * 3) % 18 + 18) % 18 < 5 ? .3 : -.06 });
    each([[0, -23], [0, 23], [-16, 0], [16, 0]], ([u, v]) => g.e(sx + u, sy + v, 2.6, 2.6, ramp('#e04868')));
    if (pose === 'stun') stars(g, 60, -2, f);
  },

  fuseling(g, { pose, f, b, st }) {
    const fuse = st.fuse ?? 3, out = st.out > 0, hot = !out && fuse <= 1, S = ramp(out ? '#5a6a88' : hot ? '#d84a2c' : '#4a4458'), L = ramp('#d06a3c'), k = hot ? 1 + (f & 1) * .08 : 1, y = 64 + b * 2;
    g.l([[70, 86, 5], [74, 99, 4]], L).l([[48, 86, 5], [44, 99, 4]], L).e(70, 102, 9, 3.6, L).e(40, 102, 9, 3.6, L);
    g.l([[88, 62, 4.5], [100, 56 - b * 4, 4], [104, 44 - b * 4, 5]], L);
    g.l([[70, 40 + b, 7], [74, 32 + b, 6]], STEEL);
    const len = out ? 1 : fuse / 3, pts = [[74, 32 + b, 2], [76, 32 - 14 * len + b, 1.8], [84 + 8 * len, 30 - 20 * len + b, 1.6]]; g.l(pts, ramp('#d8c090'), { t: tex.bands(2, .5, .5) });
    const [tx, ty] = pts[2];
    if (!out) { g.glow(tx, ty, 12, '#ffb030', .9, 1).flame(tx, ty + 4, 5, 13, f); g.dots(tx, ty - 4, 26, 20, 9, f, ['#fff2a0', '#ffa030']); } else { g.e(tx, ty, 4, 4, ramp('#b8e4fa')); g.glow(tx, ty - 8, 6, '#c8c8d8', .7); }
    g.e(59, y, 32 * k, 30 * k, S, { t: hot ? tex.rock(1.2, .4) : undefined });
    if (hot) g.glow(59, y, 48, '#ff6a2c', .5);
    if (out) g.dots(59, y, 60, 56, 26, 4, ['#d8f4ff', '#ffffff']);
    g.e(42, y - 15, 7, 4, ramp(out ? '#a0b4d0' : '#a89cc0'), { deco: 1, r: -.6 });
    g.k(38, y - 26, -2.2, 11, 4, BONE).k(56, y - 32, -1.7, 9, 3.4, BONE);
    const scared = out;
    g.eye(42, y - 2, 5.4, '#ffe04a', { brow: scared ? -1.6 : 1.8, browc: '#ffa040' }).eye(60, y - 2, 6, '#ffe04a', { brow: scared ? 1.6 : -1.4, browc: '#ffa040' });
    g.e(49, y + 13, 13, out ? 4 : 7, MOUTH, { deco: 1 }).teeth(38, y + 8, 60, y + 8, 5, 4.6).teeth(40, y + 18, 58, y + 18, 4, -4);
    const ax = pose === 'tackle' ? 8 : 22; g.l([[34, y + 4, 4.5], [26, y + 8 - b * 3, 4], [ax, y - 4 - b * 3, 5]], L); claws(g, ax - 3, y - 7, -2, 3, 6, ramp('#3a2a30'), 2.6);
    if (pose === 'stun') stars(g, 56, 24, f);
  },

  volt(g, { pose, f, b, st }) {
    const c = st.charge || 0, S = ramp('#3a5a9a'), E = ramp(['#4a6ab0', '#5a8ac8', '#8ab8e8', '#e8e070'][c]), K = ramp('#2c3050'), Y = '#fff06a', ram = pose === 'ram';
    g.glow(64, 64, 34 + c * 10, '#ffe850', c * .22);
    each([[90, 0], [72, 1], [50, 0]], ([x, o], i) => g.l([[x, 82, 4.5], [x + 10 - i * 8, 74 + (f + o & 1) * 2, 3.6], [x + 14 - i * 14, 102, 1.4]], K));
    g.e(70, 66 + b, 38, 27, S, { t: tex.rock(1.4, .15) });
    g.e(74, 58 + b, 36, 25, E, { t: (x, y) => Math.abs(((x - 74) * .9 + (y - 58)) % 15) < 1.6 ? -.25 : 0 }).l([[44, 44 + b, 1.2], [76, 34 + b, 1.2], [109, 62 + b, 1.2]], K);
    each([[58, 46], [82, 44], [96, 58], [70, 60]], ([x, y], i) => g.e(x, y + b, 4.4, 4.4, ramp(i < c + 1 ? '#fff6a0' : '#2c4a88'), { b: i < c + 1 ? .25 : 0 }));
    g.e(36, 72 + b, 17, 15, S).e(42, 58 + b, 15, 9, K);
    g.l([[28, 66 + b, 6], [14, 50 + b, 5], [8, 30 + b, 4], [14, 16 + b, 1]], K).l([[18, 54 + b, 3], [4, 46 + b, 1]], K).l([[10, 36 + b, 3], [22, 28 + b, 1]], K);
    g.eye(28, 72 + b, 4, c > 2 ? '#ffffff' : '#ff7a4a', { brow: 1.4 }).eye(41, 72 + b, 3.6, c > 2 ? '#ffffff' : '#ff7a4a');
    g.l([[24, 82 + b, 3], [12, 86 + b + (ram ? 3 : 0), 1]], K).l([[30, 85 + b, 3], [20, 93 + b, 1]], K);
    g.l([[40, 84, 4], [30, 90, 3.4], [26, 102, 1.4]], K);
    const bolt = (x, y, s) => { let X = x, Y = y; for (let i = 0; i < 5; i++) { const nx = X + (((i * 7 + f * 5 + s) % 9) - 4) * 2, ny = Y - 5; g.ln(X, Y, nx, ny, Y_(i)); X = nx; Y = ny; } }, Y_ = i => i & 1 ? '#ffffff' : Y;
    for (let i = 0; i < c * 2; i++) bolt(22 + i * 17, 42 - (i & 1) * 10, i * 3);
    if (pose === 'burst') g.glow(64, 60, 56, '#fff6a0', .7, 1);
    if (pose === 'stun') stars(g, 40, 44, f);
  },

  prism(g, { pose, f, b, st }) {
    const c = { fire: '#ff5030', frost: '#3a8cff', spark: '#ffd820' }[st.eye] || '#ff5030', S = ramp('#8a5a8c'), y = 54 + b * 4, beam = pose === 'beam', shut = pose === 'stun';
    g.glow(60, y, 56, c, .4).e(62, 103, 24, 3, ramp('#2c1a30'));
    each([[-2.75, 0], [-2.3, 1], [-1.85, 0], [-1.4, 1], [-.95, 0], [-.4, 1]], ([a, o], i) => { const l = 45 + o * 6, s = Math.sin(f * 1.5 + i) * 3, x1 = 60 + Math.cos(a) * l + s, y1 = y + Math.sin(a) * l; g.l([[60 + Math.cos(a) * 26, y + Math.sin(a) * 26, 5], [60 + Math.cos(a + .15) * 38, y + Math.sin(a + .15) * 38, 3.4], [x1, y1, 3.6]], S, { t: tex.wart() }); g.eye(x1, y1, 3.6, ['#ff5030', '#3a8cff', '#ffd820'][i % 3], { slit: 1, shut }); });
    each([[40, 1], [56, 0], [72, 1], [84, 0]], ([x, o], i) => g.l([[x, y + 24, 6], [x + Math.sin(f + i) * 4, y + 36, 4], [x + Math.sin(f + i + 1) * 8, y + 46 + o * 4, 1]], S, { t: tex.wart() }));
    g.e(60, y, 34, 32, S, { t: tex.wart(1.5, .25) });
    g.e(52, y - 5, 22, shut ? 5 : 20, ramp('#f0e4dc')); if (!shut) { for (let i = 0; i < 8; i++) { const a = i * .8 + .3; g.ln(52 + Math.cos(a) * 20, y - 5 + Math.sin(a) * 18, 52 + Math.cos(a + .2) * 14, y - 5 + Math.sin(a + .2) * 13, '#d06a70'); } g.e(48, y - 5, beam ? 14 : 12, beam ? 14 : 12, ramp(c), { t: (x, yy) => Math.sin(Math.atan2(yy - y + 5, x - 48) * 14) * .16 }).e(47, y - 5, 2.6, 9, flat('#10061a'), { deco: 1 }).e(43, y - 11, 3, 2.4, flat('#ffffff'), { deco: 1 }); }
    g.l([[30, y - 20, 4], [50, y - 27, 4.6], [74, y - 20, 4]], S, { b: -.04, t: tex.wart() });
    g.e(50, y + 20, 14, 4.6, MOUTH, { deco: 1 }).teeth(38, y + 17, 62, y + 17, 6, 4.4).teeth(40, y + 24, 60, y + 24, 5, -3.6);
    if (beam) g.glow(48, y - 5, 24 + f * 2, c, .8, 1);
    if (shut) stars(g, 56, y - 12, f);
  },

  ticktock(g, { pose, f, b, st }) {
    const B = ramp('#b8803c'), I = ramp('#5a5a70'), C = ramp('#c8663c'), beat = st.beat ?? 0, vent = pose === 'vent', up = pose === 'slam', T = tex.rock(.6, .15), j = f & 1;
    const gear = (x, y, r, R, a) => { const n = 8; for (let i = 0; i < n; i++) { const q = a + i * PI * 2 / n; g.l([[x + Math.cos(q) * r * .8, y + Math.sin(q) * r * .8, r * .22], [x + Math.cos(q) * r * 1.15, y + Math.sin(q) * r * 1.15, r * .18]], R, { j: i > 0 }); } g.e(x, y, r, r, R, { j: 1 }).e(x, y, r * .35, r * .35, DARK, { deco: 1 }); };
    gear(94, 34, 13, I, f * .3); gear(104, 52, 8, B, -f * .4);
    each([[78, 8], [50, -6]], ([x, o]) => { g.l([[x, 76, 6], [x + o * .4, 88, 5]], I).p([[x - 8 + o * .4, 86], [x + 8 + o * .4, 86], [x + 11 + o * .4, 103], [x - 13 + o * .4, 103]], B, { t: T }).e(x + o * .4, 86, 5, 5, C); });
    g.l([[88, 46, 7], [102, 60, 5], [102, 76, 6]], I).e(102, 60, 5, 5, C); g.p([[95, 74], [110, 74], [108, 88], [97, 88]], B, { t: T });
    g.p([[38, 34], [90, 34], [94, 56], [86, 78], [44, 78], [34, 56]], B, { t: T, bev: 4 });
    each([[42, 38], [86, 38], [46, 74], [82, 74]], ([x, y]) => g.e(x, y, 2, 2, ramp('#f0cc80')));
    if (vent) { g.p([[46, 40], [40, 44], [30, 74], [40, 76]], C, { t: T }); g.e(64, 56, 18, 18, ramp('#3a1428')); gear(58, 52, 8, B, f * .8); gear(72, 60, 7, I, -f * .9); g.e(64, 57, 6, 6, ramp('#ff9a4a'), { b: .3 }).glow(64, 57, 22, '#ffb04a', .8, 1); for (let i = 0; i < 5; i++) g.glow(92 + Math.sin(i + f) * 8, 22 - i * 5, 12, '#e4e4ee', .7).glow(30 - i * 4, 30 - i * 4, 9, '#e4e4ee', .7); }
    else {
      g.e(64, 56, 18, 18, I).e(64, 56, 15, 15, ramp('#f0e6c8'));
      for (let i = 0; i < 4; i++) { const a = -PI / 2 + i * PI / 2; g.e(64 + Math.cos(a) * 11, 56 + Math.sin(a) * 11, 2.4, 2.4, ramp(i === beat ? '#e03a2c' : i === 3 ? '#ffb030' : '#5a5060'), { deco: 1 }); }
      const a = -PI / 2 + beat * PI / 2; g.l([[64, 56, 1.8], [64 + Math.cos(a) * 9, 56 + Math.sin(a) * 9, .8]], DARK, { deco: 1 }).e(64, 56, 2.4, 2.4, GOLD, { deco: 1 });
    }
    const hy = 20 + (j && !vent ? -1 : 0);
    g.l([[60, 34, 6], [60, 30, 6]], I).p([[42, 10 + hy - 14], [56, hy - 12], [74, hy - 6], [76, hy + 10], [44, hy + 12], [38, hy + 4]], B, { t: T, bev: 3 }).p([[38, hy + 2], [60, hy + 2], [58, hy + 12], [42, hy + 13]], I, { t: tex.bands(3, .5, 0) });
    g.eye(48, hy - 3, 4.2, vent ? '#5a5060' : '#7ae8ff', { blank: 1 }).eye(62, hy - 3, 4.2, vent ? '#5a5060' : '#7ae8ff', { blank: 1 }).l([[66, hy - 9, 2], [70, hy - 18, 1.4]], I).e(70, hy - 19, 3, 3, ramp('#e04a3a'));
    const A = up ? [[42, 44, 7], [24, 32, 5], [26, 18, 6]] : pose === 'jab' ? [[42, 46, 7], [26, 52, 5], [12, 54, 6]] : [[42, 46, 7], [26, 58, 5], [24, 72, 6]]; g.l(A, I).e(A[1][0], A[1][1], 5, 5, C);
    const [x, y] = A[2]; g.p([[x - 12, y - 10], [x + 10, y - 10], [x + 11, y + 8], [x - 12, y + 8]], C, { t: T, bev: 3 }).ln(x - 10, y - 4, x + 8, y - 4, '#5a2a24').ln(x - 10, y + 2, x + 8, y + 2, '#5a2a24');
    if (st.jam) g.dots(64, 50, 70, 60, 24, f, ['#fff06a', '#ffffff']);
  },

  simon(g, { pose, f, b }) {
    const R = ramp('#d8483a'), L = ramp('#f0a04a'), K = ramp('#3a2440'), P = ramp('#f2e6c4'), sulk = pose === 'sulk', trick = pose === 'trick', y = sulk ? 12 : b;
    // wings and a forked tail
    each([-1, 1], d => { const x = 64 + d * 16, t = sulk ? 16 : (f & 1) * 5; g.p([[x, 62 + y], [x + d * 34, 34 + t + y], [x + d * 40, 52 + t + y], [x + d * 29, 54 + t + y], [x + d * 27, 68 + t + y], [x + d * 16, 64 + y], [x + d * 6, 76 + y]], K, { t: tex.fold(.5, .6, .14), bev: 1.4 }); });
    g.l([[76, 90, 4], [94, 98, 3], [106, 88 + (f & 2), 2.4], [102, 76 + (f & 2), 2]], R).p([[102, 62 + (f & 2)], [110, 76 + (f & 2)], [102, 73 + (f & 2)], [94, 76 + (f & 2)]], K, { bev: 1.2 });
    // hooves, round belly, black waistcoat
    each([50, 76], x => g.l([[x, 86, 8], [x - 1, 96, 6]], R).e(x - 3, 101, 8, 4, K)); g.e(63, 76 + y * .6, 22, 20, R, { t: tex.wart(.6, .2) }).e(59, 79 + y * .6, 13, 14, L);
    g.p([[42, 64 + y * .6], [54, 60 + y * .6], [50, 92], [42, 84]], K, { bev: 1.4 }).p([[84, 64 + y * .6], [70, 60 + y * .6], [75, 92], [84, 84]], K, { bev: 1.4 }); each([72, 79], q => g.e(50, q + y * .4, 1.6, 1.6, GOLD));
    // head: horns, pointed ears, a referee's face
    const hy = 42 + y; each([-1, 1], d => g.p([[60 + d * 17, hy - 2], [60 + d * 35, hy - 10 + (sulk ? 16 : 0)], [60 + d * 18, hy + 9]], R, { bev: 1.6 }).l([[60 + d * 11, hy - 14, 4.4], [60 + d * 19, hy - 25, 3.2], [60 + d * 14, hy - 35, .7]], K));
    g.e(60, hy, 21, 19, R, { t: tex.wart(.6, .2) }).e(55, hy + 10, 13, 8, L, { t: tex.wart(.5, .15) });
    if (sulk) { each([47, 63], x => g.eye(x, hy - 2, 4.6, '#fff0a0', { ly: .5, look: 0 }).l([[x - 5, hy - 8, 1.6], [x + 5, hy - 6, 1.6]], R)); g.l([[48, hy + 13, 1.2], [54, hy + 10, 1.2], [61, hy + 13, 1.2]], DARK, { deco: 1 }); g.l([[69, hy + 2, 1], [70, hy + 8, 2.2]], ramp('#8ad8ff')); } else {
      each([47, 63], (x, i) => g.eye(x, hy - 2, trick && i ? 3 : 5, '#fff0a0', { slit: 1, shut: trick && i, lid: '#7a2420', brow: 1.5 }));
      g.e(54, hy + 11, 8, trick ? 3 : 4.4 + (f & 1), MOUTH, { deco: 1 }).teeth(47, hy + 9, 62, hy + 9, 5, 3); }
    // the rule book, and a finger in the air
    const bx = sulk ? 34 : 88, by = sulk ? 98 : 78; g.p([[bx - 13, by - 11], [bx, by - 8], [bx + 13, by - 11], [bx + 13, by + 7], [bx, by + 11], [bx - 13, by + 7]], ramp('#5a3a8a'), { bev: 1.2 }).p([[bx - 11, by - 12], [bx, by - 9], [bx, by + 7], [bx - 11, by + 4]], P, { bev: 1 }).p([[bx, by - 9], [bx + 11, by - 12], [bx + 11, by + 4], [bx, by + 7]], P, { bev: 1 }); each([-6, -2], d => g.ln(bx - 9, by + d, bx - 3, by + d + 2, '#8a5a4a').ln(bx + 3, by + d + 2, bx + 9, by + d, '#8a5a4a'));
    if (sulk) { g.l([[44, 72, 6], [36, 84, 5], [42, 94, 4.4]], R).l([[82, 72, 6], [90, 84, 5], [84, 94, 4.4]], R); return; }
    g.l([[80, 66 + b, 6], [96, 72, 5], [90, 80, 4.6]], R);
    if (trick) g.l([[46, 68 + b, 6], [32, 74, 5], [38, 62, 4.4]], R).l([[38, 60, 1.8], [44, 54, 1.6]], R); else { g.l([[46, 68 + b, 6], [28, 60, 5], [23, 44, 4.6]], R).l([[23, 42, 2.2], [22, 30, 1.8]], R).k(22, 31, -PI / 2, 6, 1.6, CLAW); g.glow(22, 26, 10, '#ffd040', .7); }
  },
  grudge(g, { pose, f, b, st }) {
    const k = Math.min(3, st.grudge || 0), S = ramp(['#8a3a34', '#a8402c', '#cc4a24', '#f0641c'][k]), D = ramp('#4a2028'), G2 = ramp('#e8c25a'), T = tex.rock(1, .35), y = b, burst = pose === 'unleash', sw = 1 + k * .05;
    if (k) g.glow(62, 56, 38 + k * 9, '#ff8a2c', .2 + k * .12);
    each([[78, 4], [46, -4]], ([x, o]) => { g.l([[x, 78, 11], [x + o, 90, 8], [x + o, 99, 7]], S, { t: T }).e(x + o - 4, 101, 11, 4, D); claws(g, x + o - 15, 102, PI * .95, 3, 5, CLAW, 4); });
    g.l(burst ? [[86, 44, 11], [104, 32, 9], [106, 14, 9]] : [[86, 46, 11], [102, 60, 9], [94, 76, 9]], S, { t: T });
    g.e(64, 58 + y, 32 * sw, 28 * sw, S, { t: T });
    // wounds that glow as it remembers them
    for (let i = 0; i < 5; i++) { const x = 48 + (i * 17) % 40, q = 46 + (i * 23) % 30 + y, c = i < k * 2 ? '#ffe86a' : '#3a141c'; g.ln(x, q, x + 8, q + 5, c).ln(x + 1, q + 4, x + 6, q - 1, c); }
    g.p([[38, 74 + y], [92, 74 + y], [88, 88], [76, 84], [66, 92], [54, 84], [42, 88]], D, { t: tex.shag(1, .5) }).l([[38, 75 + y, 2.6], [92, 75 + y, 2.6]], G2);
    const hx = 48, hy = 32 + y;
    each([[-11, PI + .6, 1], [14, -.6, 1.1]], ([o, a, z]) => g.l([[hx + o, hy - 8, 5.6], [hx + o + Math.cos(a) * 14 * z, hy - 12, 4.4], [hx + o + Math.cos(a) * 17 * z, hy - 30, .8]], G2, { t: tex.bands(3.4, .25, .6) }));
    g.e(hx, hy, 18, 16, S, { t: T }).l([[hx - 14, hy + 10, 6], [hx + 6, hy + 12, 8]], S, { t: T }).l([[hx - 15, hy - 5, 4.4], [hx + 12, hy - 6, 4.6]], D);
    g.eye(hx - 8, hy + 1, 3.4, k > 1 ? '#ffffff' : '#ffd24a', { brow: 1.6 }).eye(hx + 5, hy + 1, 3.6, k > 1 ? '#ffffff' : '#ffd24a');
    g.e(hx - 5, hy + 12, 10, burst ? 7 : 3, MOUTH, { deco: 1 }).teeth(hx - 14, hy + 9, hx + 4, hy + 9, 5, 4).k(hx - 13, hy + 14, -PI / 2 - .2, 9, 2, BONE).k(hx + 4, hy + 14, -PI / 2 + .2, 9, 2, BONE);
    g.l(burst ? [[38, 62 + y, 10], [18, 42, 9], [16, 16, 9]] : pose === 'punch' ? [[40, 64 + y, 10], [24, 66, 9], [8, 60, 10]] : pose === 'stomp' ? [[38, 62, 10], [14, 44, 9], [22, 18, 10]] : [[40, 64 + y, 10], [24, 70 + y, 8.5], [28, 82 + y, 8.5]], S, { t: T });
    if (burst) { for (const [x, q] of [[16, 10], [106, 10]]) g.flame(x, q + 8, 11, 26, f + x); g.flame(62, 34, 18, 34, f, undefined, 1); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + f * .2; g.ln(60 + Math.cos(a) * 44, 56 + Math.sin(a) * 44, 60 + Math.cos(a) * 54, 56 + Math.sin(a) * 54, '#ffe86a'); } }
    if (pose === 'stun') stars(g, hx, 0, f);
  },

  dragon(g, { pose, f, b, st }) {
    const S = ramp('#a82c34'), U = ramp('#e0b060'), W = ramp('#6a2248'), T = tex.scales(6, .2), fly = pose === 'fly', down = pose === 'stun', red = pose === 'breathR', blue = pose === 'breathB', mixed = pose === 'breathX', breath = red || blue || mixed, tail = pose === 'tail', claw = pose === 'claw';
    const y = fly ? -14 + b * 3 : b, fl = fly ? [-16, 0, 16, 0][f] : down ? 18 : 0;
    const wing = (x, yy, s, M) => { g.p([[x, yy], [x + 10 * s, yy - 34 + fl], [x + 44 * s, yy - 46 + fl], [x + 50 * s, yy - 14 + fl * .6], [x + 38 * s, yy - 22 + fl * .6], [x + 34 * s, yy + 2 + fl * .4], [x + 22 * s, yy - 10 + fl * .4], [x + 14 * s, yy + 8]], M, { t: tex.fold(.8 * s, .4, .16), bev: 1 }); g.l([[x, yy, 4.6], [x + 10 * s, yy - 34 + fl, 3.4], [x + 44 * s, yy - 46 + fl, 1.4]], S).l([[x + 10 * s, yy - 34 + fl, 2], [x + 38 * s, yy - 22 + fl * .6, .8]], S).l([[x + 10 * s, yy - 34 + fl, 2], [x + 22 * s, yy - 10 + fl * .4, .8]], S).k(x + 10 * s, yy - 35 + fl, -1.7, 8, 2.4, CLAW); };
    wing(58, 50 + y, -.8, ramp('#4a1a3c'));
    g.l(tail ? [[92, 84 + y, 13], [114, 88, 9], [104, 102, 6], [60, 103, 4], [24, 101, 2]] : [[92, 84 + y, 13], [114, 92 + y * .5, 9], [120, 76, 5], [112, 64, 2.6]], S, { t: T });
    if (!tail) g.p([[112, 66], [104, 60], [108, 50], [118, 58]], U);
    const ly = fly ? -2 : 0;
    g.l([[92, 82 + y, 13], [98, 94 + y + ly, 8], [90, 101 + y + ly, 6]], S, { t: T }); claws(g, 80, 102 + y + ly, PI * .9, 3, 6, CLAW, 4);
    g.e(74, 70 + y, 31, 24, S, { t: T }).l([[50, 60 + y, 12], [56, 80 + y, 14], [78, 88 + y, 9]], U, { t: tex.bands(4.6, .34, -.2) });
    if (breath) g.glow(52, 64 + y, 20 + f, red ? '#ff7a20' : mixed ? '#b040ff' : '#40c0ff', 1, 1);
    if (st.low) for (let i = 0; i < 7; i++) { const x = 58 + (i * 19) % 42, q = 56 + (i * 13) % 30 + y; g.ln(x, q, x + 4, q + 5, '#ffb040').ln(x + 4, q + 5, x + 3, q + 9, '#ff6a20'); }
    g.l([[58, 82 + y, 9], [50, 94 + y + ly, 7], [46, 101 + y + ly, 6]], S, { t: T }); claws(g, 36, 102 + y + ly, PI * .9, 3, 6, CLAW, 4);
    wing(80, 48 + y, .82, W);
    const hx = down ? 22 : breath ? 34 : 26, hy = down ? 84 : (breath ? 14 : 24) + y * .7;
    const neck = down ? [[54, 60, 13], [40, 74, 10], [hx + 8, hy, 8]] : [[56, 58 + y, 14], [58, 38 + y, 11], [46, 22 + y, 9], [hx + 8, hy + 2, 8]];
    for (let i = 0; i < 4 && !down; i++) g.k(70 - i * 3, 46 - i * 9 + y, -.5 - i * .15, 10, 3.2, U);
    g.l(neck, S, { t: T }); if (!down) g.l([[48, 60 + y, 8], [50, 42 + y, 6], [40, 28 + y, 4.6]], U, { t: tex.bands(4, .34, 0) });
    const o = breath ? 8 : claw || fly ? 4 : 2;
    g.l([[hx + 6, hy + 8 + o * .3, 6], [hx - 18, hy + 9 + o, 3.2]], S, { t: T }).e(hx - 5, hy + 6 + o * .5, 14, o, MOUTH, { deco: 1 });
    if (breath) g.glow(hx - 8, hy + 8, 13, red ? '#ffd040' : mixed ? '#f0a0ff' : '#a0f0ff', 1.6, 1);
    g.e(hx + 5, hy, 13, 11, S, { t: T }).l([[hx, hy + 1, 8.4], [hx - 20, hy + 3, 5.4]], S, { t: T }).teeth(hx - 24, hy + 7, hx, hy + 7, 6, 5.4).e(hx - 22, hy - 1, 3, 2.4, S).d(hx - 23, hy - 1, '#2a0a14', 2, 1);
    g.l([[hx + 10, hy - 7, 4], [hx + 22, hy - 14, 3], [hx + 34, hy - 13, .6]], BONE, { t: tex.bands(3, .25, 1) }).l([[hx + 6, hy - 9, 3.4], [hx + 14, hy - 20, 2.4], [hx + 25, hy - 24, .5]], BONE, { t: tex.bands(3, .25, 1) });
    g.k(hx + 13, hy + 5, .4, 12, 3.4, W).k(hx - 18, hy - 2, -1.5, 5, 2, BONE).l([[hx - 10, hy - 6, 2.4], [hx + 6, hy - 9, 3]], S);
    if (down) { g.ln(hx - 4, hy - 5, hx + 3, hy + 1, '#170d1f').ln(hx - 4, hy + 1, hx + 3, hy - 5, '#170d1f'); stars(g, hx, hy - 24, f); } else g.eye(hx - 1, hy - 2, 3.6, blue ? '#8af0ff' : '#ffe03c', { slit: 1, brow: 1.4 });
    if (claw) { g.l([[52, 66, 10], [34, 52, 8], [20, 50, 8]], S, { t: T }); each([-.7, -.2, .3, .8], a => g.k(17, 50, PI + a, 13, 3, CLAW)); }
    if (!down && !breath && !fly) g.glow(hx - 26, hy - 4 - f, 6, '#b0a0a8', .7);
  },
};
const lerp = (a, b, t) => a + (b - a) * t;
