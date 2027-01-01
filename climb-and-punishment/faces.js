// Close-up portraits: five villagers, three convicts and eleven bosses, seven expressions, blinking and talking. All drawn in code, 84 by 66 pixels.
import { G, ramp as R, flat, hash, noise } from './pixel.js';
export const FW = 84, FH = 66, MOODS = ['calm', 'happy', 'angry', 'sad', 'sly', 'shock', 'think'];
// Skin is shaded more softly than cloth, or cheeks look bruised.
const mixHex = (h, t, k) => '#' + [1, 3, 5].map((i, j) => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - k) + t[j] * k).toString(16).padStart(2, '0')).join(''), K = h => [mixHex(h, [120, 40, 50], .24), h, mixHex(h, [255, 244, 214], .26)].flatMap(flat);
const INK = '#20101c', INKY = flat('#5a1420'), cache = new Map();
// Brows: how far the inner and outer ends move. Eyes: how tall. Look: where the pupils point.
const M = { calm: [-1, 0, 5, 0, 0], happy: [-2, -1, 0, 0, 0], angry: [3, -2, 4, 0, 0], sad: [-3, 2, 4, 0, 1], sly: [2, -2, 3, 2, 0], shock: [-4, -4, 7, 0, 0], think: [-1, 0, 5, 2, -1] };
/** Eyes, brows and mouth. o says where this face keeps them. */
function looks(g, o, mood, talk, blink) {
  const [inn, out, tall, lx, ly] = M[mood], y = o.ey, up = mood === 'shock' ? 1 : 0;
  for (const s of [-1, 1]) {
    const x = s * o.ex + o.x, h = blink ? 0 : mood === 'think' && s < 0 ? 3 : tall;
    if (!h) { if (mood === 'happy' && !blink) { g.d(x - 3, y, INK, 1, 2); g.d(x - 2, y - 1, INK, 5, 1); g.d(x + 3, y, INK, 1, 2); } else g.d(x - 3, y, INK, 7, 1); }
    else { const t = y - (h >> 1) - up; g.d(x - 3, t, '#fff6e8', 7, h); g.d(x - 3, t, o.shade, 1, 1); g.d(x + 3, t, o.shade, 1, 1); g.d(x - 3, t - 1, INK, 7, 1); g.d(x - 1 + lx, t + Math.max(0, (h - 4 >> 1) + ly + up), o.iris, 3, Math.min(h, 4)); g.d(x + lx, t + Math.max(0, (h - 4 >> 1) + ly + up), INK, 1, Math.min(h, 3)); g.d(x + 1 + lx, t + Math.max(0, (h - 4 >> 1) + ly + up), '#ffffff', 1, 1); g.d(x - 2, t + h, o.shade, 5, 1); }
    if (o.lash) { g.d(x + s * 4, y - 2 - up, INK, 1, 2); g.d(x + s * 5, y - 4 - up, INK, 1, 2); if (o.lid) g.d(x - 3, y - (h >> 1) - 3 - up, o.lid, 7, 2); }
    const b = y - 7 - (o.lid ? 1 : 0), solo = mood === 'think' && s > 0 ? -3 : 0; for (let k = 0; k < (o.thick || 2); k++) g.ln(x - s * 4, b + inn + k + solo, x + s * 4, b + out + k + solo, o.brow);
  }
  const m = o.my, x = o.x, lip = o.lip || o.shade, open = talk || mood === 'shock' || mood === 'happy';
  if (mood === 'shock') { g.d(x - 2, m - 2, INK, 5, 7); g.d(x - 3, m - 1, INK, 7, 5); g.d(x - 1, m + 2, '#bb3344', 3, 2); }
  else if (mood === 'happy') { g.d(x - 6, m - 1, INK, 13, 2); g.d(x - 5, m + 1, INK, 11, 2); g.d(x - 3, m + 3, INK, 7, talk ? 2 : 1); g.d(x - 5, m - 1, '#fff6e8', 11, 2); g.d(x - 2, m + 2, '#dd5566', 5, talk ? 2 : 1); g.d(x - 7, m - 2, o.shade, 1, 2); g.d(x + 7, m - 2, o.shade, 1, 2); }
  else if (mood === 'angry') { g.d(x - 5, m, INK, 11, talk ? 4 : 3); g.d(x - 4, m + 1, '#fff6e8', 9, 1); if (talk) g.d(x - 4, m + 2, '#bb3344', 9, 1); g.d(x - 6, m + 2, INK, 1, 2); g.d(x + 6, m + 2, INK, 1, 2); }
  else if (mood === 'sly') { g.ln(x - 4, m + 1, x + 3, m + 1, INK); g.ln(x + 3, m + 1, x + 7, m - 2, INK); if (talk) { g.d(x - 1, m + 2, INK, 6, 2); g.d(x, m + 2, '#fff6e8', 4, 1); } g.d(x - 2, m + (talk ? 4 : 2), lip, 5, 1); }
  else if (mood === 'sad') { g.d(x - 3, m, INK, 7, talk ? 3 : 1); g.d(x - 5, m + 1, INK, 2, 1); g.d(x + 4, m + 1, INK, 2, 1); g.d(x - 2, m + (talk ? 4 : 2), lip, 5, 1); }
  else { g.d(x - 4, m, INK, 9, 1); if (open) { g.d(x - 3, m, INK, 7, 4); g.d(x - 2, m + 2, '#bb3344', 5, 1); } else if (mood === 'calm') { g.d(x - 5, m - 1, INK, 1, 1); g.d(x + 5, m - 1, INK, 1, 1); } g.d(x - 2, m + (open ? 4 : 1), lip, 5, 1); }
  if (o.lip && !open) g.d(x - 2, m - 1, o.lip, 5, 1);
  // little extras that read from across the room
  const cx = o.ex + o.x; if (mood === 'happy' || mood === 'sly' && o.lash) for (const s of [-1, 1]) g.d(o.x + s * (o.ex + 2) - 2, y + 5, o.blush, 5, 2);
  if (mood === 'angry') for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const a = 26 + i * 6, c = y - 13 + j * 6; g.d(a, c + (j ? 0 : 2), '#dd3344', 4, 2); g.d(a + (i ? 0 : 2), c, '#dd3344', 2, 4); }
  if (mood === 'sad') { g.d(o.x - o.ex - 2, y + 4, '#77ccff', 2, 4); g.d(o.x - o.ex - 2, y + 4, '#ffffff', 1, 1); } if (mood === 'shock') { for (const [a, b] of [[25, y - 8], [30, y - 2]]) { g.d(a + 1, b, '#77ccff', 2, 2); g.d(a, b + 2, '#77ccff', 4, 3); g.d(a + 1, b + 2, '#ffffff', 1, 1); } }
}
const coat = (g, c, o = {}) => { g.p([[-34, 40], [-30, 24], [-16, 18], [16, 18], [30, 24], [34, 40]], R(c)); if (o.neck) g.p([[-7, 8], [7, 8], [9, 21], [0, 26], [-9, 21]], K(o.neck)); };
const stripes = (g, neck) => { coat(g, '#f0e8e0', { neck }); for (let y = 20; y < 40; y += 6) g.part(-36, y, 36, y + 3, R('#3a3550'), (x, Y) => g.c[(Y + g.oy | 0) * g.w + (x + g.ox | 0)] && Math.abs(x) > (y < 26 ? 9 : 0) && Math.abs(x) < 30 + (y - 20) * .2 && y + 3 > Y ? .55 : null, { j: 1 }); };
const WHO = {
  hob(g, m, t, b) {
    coat(g, '#6a4a3a', { neck: '#c8825a' }); g.p([[-17, 22], [17, 22], [20, 40], [-20, 40]], R('#a8602e')); for (const s of [-1, 1]) { g.l([[s * 17, 17, 2.4], [s * 19, 34, 2.4]], R('#884422')); g.e(s * 18, 25, 2.2, 2.2, R('#ffcc44')); g.e(s * 18, -2, 4, 5, K('#d8946a')); }
    g.e(0, -5, 18, 19, K('#d8946a')); g.e(0, 12, 19, 14, R('#d8642a')); for (const [x, y, r] of [[-15, 6, 6], [15, 6, 6], [-11, 18, 7], [11, 18, 7], [0, 23, 7]]) g.e(x, y, r, r, R('#d8642a')); g.e(0, 2, 13, 8, K('#d8946a'));
    g.p([[-19, -13], [19, -13], [17, -19], [-17, -19]], R('#884422')); g.e(0, -20, 15, 8, R('#a8602e'), { c: (x, y) => y < -17 }); g.d(-2, -17, '#ffcc44', 4, 3);
    g.e(0, 3, 5, 4, R('#e07a5a')); for (const s of [-1, 1]) g.e(s * 6, 8.5, 7.5, 3.4, R('#e8783a')); g.dots(0, 18, 26, 14, 22, 5, ['#ff9a55', '#a84418']); g.d(9, -2, '#7a4a3a', 4, 1); g.d(10, 0, '#7a4a3a', 2, 1);
    looks(g, { x: 0, ex: 8, ey: -5, my: 13, brow: '#a84418', thick: 3, iris: '#3377aa', shade: '#a8643f', blush: '#f09070' }, m, t, b); if (m === 'happy') g.d(1, 12, INK, 2, 2);
  },
  dolores(g, m, t, b) {
    g.e(0, -12, 20, 18, R('#4a3a5a')); g.e(0, -28, 9, 7, R('#4a3a5a')); g.l([[-7, -29, .8], [9, -26, .8]], R('#ffcc44')); g.e(-17, 2, 6, 14, R('#4a3a5a')); g.e(17, 2, 6, 14, R('#4a3a5a'));
    coat(g, '#7a3a9a', { neck: '#e0a888' }); for (const s of [-1, 1]) { g.e(s * 27, 27, 10, 8, R('#a8b4c8')); g.l([[s * 20, 28, .8], [s * 34, 26, .8]], R('#667799')); } g.p([[-12, 17], [-5, 23], [0, 27], [5, 23], [12, 17], [14, 24], [0, 34], [-14, 24]], R('#a8b4c8')); g.e(0, 30, 3, 3, R('#dd3344'));
    g.e(0, 0, 14, 19, K('#f0c0a0')); g.p([[-14, -6], [-13, -17], [0, -21], [2, -14], [-8, -11]], R('#5a466e')); g.p([[14, -4], [13, -17], [0, -21], [1, -15], [9, -11]], R('#5a466e')); g.l([[-4, -19, 1], [-11, -14, 1]], flat('#a890c8'));
    for (const s of [-1, 1]) { g.e(s * 15, 8, 2, 2, R('#fff6e8')); g.d(s * 15, 5, '#ffcc44'); } g.l([[0, -2, .8], [1.4, 5, 1.2]], K('#e0a888')); g.d(7, 10, '#5a2a3a', 1, 1); g.d(-9, 6, '#d89a80', 1, 3); g.d(9, 5, '#d89a80', 1, 3);
    looks(g, { x: 0, ex: 6, ey: -2, my: 12, brow: '#3a2a4a', iris: '#7744aa', shade: '#c88a70', lip: '#cc2244', lash: 1, lid: '#a878c8', blush: '#f09a90' }, m, t, b);
  },
  bless(g, m, t, b) {
    coat(g, '#3f9a5a', { neck: '#9a5e3e' }); g.p([[-15, 21], [15, 21], [18, 40], [-18, 40]], R('#f0e8d8')); for (let i = -2; i < 3; i++) { const x = i * 6; g.e(x, 22 + (4 - i * i) * .7, 2, 2, R(i & 1 ? '#dd3344' : '#ffcc44')); }
    for (const s of [-1, 1]) { g.e(s * 18, 1, 3.4, 4.6, K('#a86a46')); g.e(s * 19, 10, 4, 5, R('#ffcc44')); g.e(s * 19, 10, 1.6, 2.4, R('#3f9a5a')); }
    g.e(0, 1, 18, 18, K('#b87850')); g.e(-9, 8, 8, 7, K('#b87850'), { j: 1 }); g.e(0, -14, 19, 11, R('#f2b632')); g.p([[-19, -12], [19, -12], [17, -7], [0, -12], [-17, -7]], R('#dd8822')); g.e(9, -26, 8, 5, R('#f2b632')); g.e(-4, -26, 7, 5, R('#f2b632')); g.e(3, -23, 4, 4, R('#dd8822'));
    for (const [x, y] of [[-12, -17], [-4, -19], [5, -17], [12, -15]]) { g.d(x, y, '#dd3344', 2, 2); g.d(x + 2, y + 2, '#339955', 1, 1); } g.e(0, 5, 4.4, 3.2, R('#c88860')); g.d(-13, 1, '#8a5234', 2, 1); g.d(12, 1, '#8a5234', 2, 1);
    looks(g, { x: 0, ex: 8, ey: -1, my: 12, brow: '#4a2a22', iris: '#6a3a1a', shade: '#8a5234', lip: '#a83a4a', blush: '#dd7a5a' }, m, t, b);
  },
  slick(g, m, t, b) {
    coat(g, '#e0a82a', { neck: '#d89a70' }); g.p([[-9, 18], [9, 18], [5, 40], [-5, 40]], R('#8a3a9a')); g.p([[-10, 17], [-3, 22], [-8, 40], [-20, 40], [-17, 20]], R('#ffcc55')); g.p([[10, 17], [3, 22], [8, 40], [20, 40], [17, 20]], R('#ffcc55')); g.l([[-5, 20, 1], [0, 30, 1], [5, 20, 1]], R('#ffee88')); g.e(0, 31, 3, 3, R('#ffee88'));
    for (const s of [-1, 1]) g.e(s * 14, 0, 3, 4.6, K('#e8b48a')); g.p([[-14, -12], [14, -12], [14, 4], [9, 15], [0, 20], [-9, 15], [-14, 4]], K('#e8b48a')); g.p([[-14, -12], [-11, -12], [-12, 3], [-15, 1]], R('#3a2018')); g.p([[14, -12], [11, -12], [12, 3], [15, 1]], R('#3a2018'));
    g.p([[-15, -14], [15, -14], [12, -31], [3, -28], [-11, -32]], R('#4a3a7a')); g.p([[-15, -14], [15, -14], [14.4, -18], [-14.4, -18]], R('#ff5fa0')); g.e(0, -13, 27, 4, R('#4a3a7a')); g.l([[14, -17, 1], [22, -30, 2]], R('#33bb77'));
    g.l([[1, -3, 1], [3, 5, 1.8]], K('#d89a70')); looks(g, { x: 0, ex: 6, ey: -4, my: 12, brow: '#3a2018', iris: '#447733', shade: '#b87a58', blush: '#f09a80' }, m, t, b); g.ln(0, 8, -6, 8, '#3a2018'); g.ln(-6, 8, -9, 6, '#3a2018'); g.ln(1, 8, 7, 8, '#3a2018'); g.ln(7, 8, 10, 6, '#3a2018'); g.d(-4, 9, '#3a2018', 9, 1); if (m === 'happy' || m === 'sly' && t) g.d(2, m === 'happy' ? 11 : 14, '#ffcc22', 2, 2);
  },
  pavlova(g, m, t, b) {
    const W = R('#fff0e8'); for (const [x, y, r] of [[-16, -8, 9], [16, -8, 9], [-18, 5, 7], [18, 5, 7], [-11, -19, 9], [11, -19, 9], [0, -22, 10]]) g.e(x, y, r, r * .9, W);
    coat(g, '#e0689a', { neck: '#f0c0a0' }); for (let i = -3; i < 4; i++) g.e(i * 7, 23 - i * i * .5 + 3, 5, 4, W); g.e(0, 30, 3.4, 4, R('#77ddff'));
    g.e(0, 1, 14, 17, K('#f8d0b0')); for (const [x, y, r] of [[-9, -15, 7], [1, -17, 7], [10, -14, 6]]) g.e(x, y, r, r * .75, W); g.e(0, -28, 6, 4, W); g.e(1, -31, 3.4, 3.4, R('#dd3344')); g.ln(2, -34, 5, -36, '#339955'); g.dots(0, -18, 34, 16, 12, 8, ['#ff88bb', '#77ddff', '#ffcc44']);
    for (const s of [-1, 1]) { g.l([[s * 15, 8, 1], [s * 15, 12, 1.6]], R('#77ddff')); g.d(s * 9 - 2, 6, '#ff9ab0', 4, 3); } g.l([[0, 1, .8], [1, 5, 1.2]], R('#f0b898')); g.d(-5, 9, INK, 1, 1);
    looks(g, { x: 0, ex: 6, ey: -1, my: 12, brow: '#c87a98', iris: '#3399cc', shade: '#d89a80', lip: '#dd2266', lash: 1, lid: '#77ccee', blush: '#ff8aa0' }, m, t, b);
  },
  robin(g, m, t, b) {
    stripes(g, '#c88a60'); for (const s of [-1, 1]) g.e(s * 16, 0, 3.4, 5, K('#d8a078')); g.p([[-16, -12], [16, -12], [17, 4], [11, 17], [0, 20], [-11, 17], [-17, 4]], K('#d8a078')); g.part(-12, 8, 12, 19, flat('#b88464'), (x, y) => hash(x + 40 | 0, y + 40 | 0) > .62 && Math.abs(x) < 13 - (y - 8) * .5 ? .5 : null, { j: 1 });
    g.p([[-18, -10], [18, -10], [17, -24], [9, -30], [-9, -30], [-17, -24]], R('#4a5568')); g.p([[-19, -8], [19, -8], [19, -14], [-19, -14]], R('#667799')); g.p([[-17, -7], [17, -7], [16, 2], [5, 2], [0, -1], [-5, 2], [-16, 2]], R('#3a3550')); g.e(0, 5, 4, 3, K('#e0906a'));
    looks(g, { x: 0, ex: 8, ey: -2, my: 12, brow: '#20101c', iris: '#886633', shade: '#a87050', blush: '#f09070' }, m, t, b);
  },
  justin(g, m, t, b) {
    stripes(g, '#e0b088'); for (const s of [-1, 1]) g.e(s * 14, 1, 3, 5, K('#f0c8a0')); g.e(0, 1, 13, 18, K('#f0c8a0')); g.e(0, -12, 19, 15, R('#339955'), { c: (x, y) => y < -9 }); g.p([[-19, -9], [19, -9], [18, -13], [-18, -13]], R('#ffcc44')); for (const x of [-9, 0, 9]) g.l([[x, -24 + Math.abs(x) * .3, 1.2], [x * 1.2, -15, 1.2]], R('#116644')); g.l([[-14, -6, 1], [-10, 16, 1], [0, 21, 1], [10, 16, 1], [14, -6, 1]], R('#3a3550'));
    g.l([[0, 0, .8], [1, 6, 1.6]], K('#e8b088')); looks(g, { x: 0, ex: 7, ey: -1, my: 13, brow: '#8a5a33', iris: '#447799', shade: '#c89070', blush: '#f09a80' }, m, t, b);
    for (const s of [-1, 1]) { const x = s * 7; g.d(x - 5, -7, '#3a3550', 11, 1); g.d(x - 5, 5, '#3a3550', 11, 1); g.d(x - 6, -6, '#3a3550', 1, 11); g.d(x + 6, -6, '#3a3550', 1, 11); g.d(x - 4, -5, '#ffffff', 2, 1); } g.d(-1, -2, '#3a3550', 3, 1);
  },
  faye(g, m, t, b) {
    const Y = R('#ffcc55'); for (const s of [-1, 1]) { g.e(s * 15, 4, 7, 20, Y); g.e(s * 17, 18, 6, 9, Y); } g.e(0, -10, 18, 16, Y); stripes(g, '#d8a078'); g.e(0, 1, 14, 18, K('#e8b890')); g.p([[-14, -4], [-14, -17], [2, -19], [-4, -10]], Y); g.p([[14, -2], [14, -17], [0, -19], [7, -10]], Y); g.l([[0, 0, .8], [1, 5, 1.6]], K('#d8a078'));
    looks(g, { x: 0, ex: 6, ey: -2, my: 14, brow: '#b8862e', iris: '#339977', shade: '#b88060', lash: 1, blush: '#f09a80' }, m, t, b); const q = m === 'happy' || m === 'shock' ? -1 : 0; for (const s of [-1, 1]) g.l([[s, 9 + q, 2], [s * 6, 9 + q, 1.8], [s * 10, 7 + q, .8]], R('#5a3020')); g.ln(9, 11 + q, 11, 14 + q, '#fff6e8'); // it is a very good moustache
  },
  bailiff(g, m, t, b) {
    const D = K('#d8a070'), C = K('#fff0d8'); coat(g, '#33558a', {}); g.p([[-9, 17], [9, 17], [6, 40], [-6, 40]], R('#fff6e8')); g.p([[-3, 20], [3, 20], [5, 34], [0, 40], [-5, 34]], R('#dd3344')); g.e(-24, 29, 3.4, 3.4, R('#ffcc44'));
    for (const s of [-1, 1]) g.p([[s * 12, -16], [s * 22, -14], [s * 27, 2], [s * 20, 8], [s * 15, -2]], K('#9a6240')); g.e(0, -3, 20, 17, D); g.e(-9, -5, 7, 8, C); for (const s of [-1, 1]) g.e(s * 9, 10, 12, 10, C); g.e(0, 17, 10, 5, D); g.e(0, 3, 6, 4, R('#3a3040')); g.d(-3, 1, '#a8a0b8', 3, 1); g.ln(0, 7, 0, 11, INK);
    g.p([[-19, -15], [19, -15], [22, -28], [-22, -28]], R('#33558a')); g.p([[-18, -12], [18, -12], [20, -16], [-20, -16]], R('#20283c')); g.e(0, -22, 4, 4, R('#ffcc44')); looks(g, { x: 0, ex: 9, ey: -5, my: 14, brow: '#6a3a24', thick: 2, iris: '#7a4a22', shade: '#b87a50', blush: '#f09a80' }, m, t, b); for (const s of [-1, 1]) g.d(s * 8 - 1, 11, '#fff6e8', 2, 4);
  },
  mole(g, m, t, b) {
    const F = R('#5a486a'); coat(g, '#3a6aaa', {}); for (const s of [-1, 1]) { g.l([[s * 14, 18, 2.4], [s * 16, 40, 2.4]], R('#33558a')); g.e(s * 15, 24, 2.6, 2.6, R('#ffcc44')); } g.e(0, 0, 21, 20, F); for (const s of [-1, 1]) g.e(s * 9, 9, 10, 8, K('#e8d0c0')); g.e(0, 3, 7, 5, R('#ff7799')); g.d(-3, 1, '#ffffff', 2, 1); for (const s of [-1, 1]) for (const k of [0, 3]) g.ln(s * 15, 8 + k, s * 25, 6 + k * 2, '#c8b8d0');
    g.e(0, -14, 21, 15, R('#ffcc33'), { c: (x, y) => y < -12 }); g.p([[-24, -11], [24, -11], [22, -15], [-22, -15]], R('#ee9922')); g.e(0, -20, 5, 5, R('#fff6e8')); g.e(0, -20, 3, 3, R('#99eeff')); looks(g, { x: 0, ex: 9, ey: -4, my: 13, brow: '#2a1a3a', iris: '#885577', shade: '#8a7098', blush: '#ff9ab0' }, m, t, b); g.d(-3, 15, '#fff6e8', 3, 5); g.d(1, 15, '#fff6e8', 3, 5); g.ln(0, 15, 0, 19, INK);
  },
  clock(g, m, t, b) {
    const W = R('#774433'); g.p([[-26, 28], [26, 28], [26, -20], [-26, -20]], W); g.p([[-30, -18], [30, -18], [0, -38]], R('#aa5544')); g.p([[-29, -16], [29, -16], [29, -20], [-29, -20]], R('#ffcc44')); g.e(0, -25, 4, 4, R('#55bbee')); g.p([[-28, 28], [28, 28], [28, 24], [-28, 24]], R('#ffcc44')); g.e(0, 3, 21, 20, R('#ffcc44')); g.e(0, 3, 19, 18, K('#fff0d0'));
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.d(Math.round(Math.cos(a) * 16) - 1, Math.round(3 + Math.sin(a) * 15) - 1, '#774433', 2, 2); } const up = m === 'shock' ? -6 : 0; g.l([[0, 5, 1], [-9, 8 + up, .8]], flat('#3a2018')); g.l([[0, 5, 1], [9, 8 + up, .8]], flat('#3a2018')); g.e(0, 5, 2, 2, R('#dd3344')); // the hands are a moustache
    looks(g, { x: 0, ex: 7, ey: -1, my: 13, brow: '#774433', iris: '#aa5544', shade: '#d8b890', blush: '#ffb0a0' }, m, t, b);
  },
  cold(g, m, t, b) {
    const F = R('#8a5a4a'), I = R('#88ddff'); g.e(0, 26, 38, 16, F); for (const s of [-1, 1]) { g.e(s * 25, -2, 11, 15, F); g.e(s * 25, 0, 6, 10, K('#d89a88')); } g.e(0, -3, 20, 21, F); g.e(0, -24, 13, 8, R('#aa7755')); for (const x of [-10, -4, 2, 8]) g.p([[x - 3, -22], [x + 4, -22], [x + 1, -12]], R('#aa7755'));
    for (const s of [-1, 1]) g.l([[s * 12, 12, 3.6], [s * 19, 21, 3], [s * 27, 18, 1.4]], R('#fff0d8')); g.l([[0, 2, 6], [1, 12, 5.4], [-1, 22, 4.6], [4, 29, 3.6]], F); for (const y of [7, 12, 17, 22]) g.ln(-3, y, 3, y, '#663a30'); g.p([[-38, -38], [-16, -38], [-20, -22], [-28, -14], [-40, -16]], I); g.p([[26, -36], [40, -38], [40, -10], [33, -20]], I); g.ln(-34, -32, -27, -24, '#ffffff'); g.ln(33, -30, 36, -22, '#ffffff');
    looks(g, { x: 0, ex: 11, ey: -5, my: 31, brow: '#4a2a22', thick: 3, iris: '#3388bb', shade: '#6a4034', blush: '#d08070' }, m, t, b);
  },
  prosecutor(g, m, t, b) {
    coat(g, '#2c2438', { neck: '#e8c898' }); g.p([[-12, 17], [12, 17], [0, 40]], R('#fff6e8')); g.p([[-4, 20], [4, 20], [3, 24], [6, 36], [0, 40], [-6, 36], [-3, 24]], R('#dd3344')); g.p([[-14, 16], [-4, 24], [-10, 40], [-24, 40], [-22, 20]], R('#443a55')); g.p([[14, 16], [4, 24], [10, 40], [24, 40], [22, 20]], R('#443a55'));
    const h = m === 'angry' ? 31 : m === 'sad' ? 17 : 26; for (const s of [-1, 1]) g.flame(s * 11, -5, 6, h * .72, s + 2, ['#ff7722', '#ffaa33', '#ffee88']); g.flame(0, -7, 10, h, 2, ['#ff7722', '#ffbb33', '#fff6aa']); g.e(0, 2, 17, 17, R('#dd4433')); for (const s of [-1, 1]) g.e(s * 16, 3, 2.6, 4, R('#dd4433')); g.e(0, 5, 2.6, 2.6, R('#ff7755'));
    looks(g, { x: 0, ex: 7, ey: -1, my: 11, brow: '#551122', thick: 3, iris: '#ff9922', shade: '#992222', blush: '#ff8866' }, m, t, b);
  },
  judge(g, m, t, b) {
    const W = R('#f4f0f8'); for (const [x, y, r] of [[-19, 20, 7], [19, 20, 7], [-20, 9, 7.6], [20, 9, 7.6], [-20, -3, 7.6], [20, -3, 7.6]]) g.e(x, y, r, r * .9, W); coat(g, '#aa2244', { neck: '#f0a888' }); for (const s of [-1, 1]) { g.e(s * 24, 29, 13, 7, W); for (const k of [-5, 1, 6]) g.d(s * 24 + k, 28, INK, 2, 3); } g.p([[-7, 19], [7, 19], [10, 40], [-10, 40]], R('#fff6e8')); g.ln(0, 22, 0, 40, '#b0a8c0');
    g.e(0, 2, 16, 18, K('#ffbb99')); g.e(0, 15, 10, 5, K('#ffbb99')); for (const [x, y, r] of [[-15, -14, 7.4], [15, -14, 7.4], [-8, -22, 8], [8, -22, 8], [0, -25, 8], [0, -16, 6]]) g.e(x, y, r, r * .85, W); for (const s of [-1, 1]) for (const y of [-2, 10, 21]) g.ln(s * 17, y, s * 23, y, '#a8a0bc'); g.e(0, 5, 4.6, 4, K('#ff9a80'));
    looks(g, { x: 0, ex: 7, ey: -3, my: 13, brow: '#c8c0d8', thick: 3, iris: '#7744aa', shade: '#c87a60', blush: '#ff8a80' }, m, t, b); g.ln(4, 2, 11, 2, '#ffcc44'); g.ln(4, -7, 11, -7, '#ffcc44'); g.ln(3, -6, 3, 1, '#ffcc44'); g.ln(12, -6, 12, 1, '#ffcc44'); g.ln(12, 2, 14, 14, '#ffcc44');
  },
  manager(g, m, t, b) {
    coat(g, '#4a5a80', { neck: '#e0a888' }); g.p([[-10, 18], [10, 18], [0, 40]], R('#fff6e8')); g.p([[-3, 20], [3, 20], [5, 34], [0, 40], [-5, 34]], R('#e03a44')); g.p([[18, 24], [30, 24], [30, 36], [18, 36]], R('#fff6e8')); g.d(20, 27, '#3f78c8', 5, 5); g.d(26, 28, '#8a8fa4', 3, 1); g.d(26, 31, '#8a8fa4', 3, 1);
    for (const s of [-1, 1]) { g.e(s * 16, 0, 3.4, 5, K('#f0b898')); g.e(s * 15, -8, 4, 7, R('#8a8fa4')); } g.e(0, -2, 15, 19, K('#f0b898')); for (const k of [-9, -4, 1, 6]) g.ln(k - 4, -19, k + 7, -21, '#8a8fa4'); g.e(0, 4, 4, 3.4, K('#e09a80'));
    looks(g, { x: 0, ex: 7, ey: -3, my: 12, brow: '#6a6f84', iris: '#5577aa', shade: '#c08a70', blush: '#f09a80' }, m, t, b); for (const s of [-1, 1]) { g.d(s * 7 - 5, -8, '#33405e', 11, 1); g.d(s * 7 - 5, 2, '#33405e', 11, 1); g.d(s * 7 - 5, -7, '#33405e', 1, 9); g.d(s * 7 + 5, -7, '#33405e', 1, 9); } g.d(-2, -4, '#33405e', 4, 1);
  },
  godmother(g, m, t, b) {
    const H = R('#d8d0e8'), P = R('#e0508a'); for (let i = 0; i < 6; i++) g.p([[0, -42], [-40 + i * 13.4, -18], [-26.6 + i * 13.4, -18]], i & 1 ? R('#fff2f6') : P); for (const s of [-1, 1]) g.p([[s * 14, 22], [s * 38, 6], [s * 36, 32]], R('#a8e4ff')); for (const [x, y, r] of [[-15, -8, 8], [15, -8, 8], [-9, -17, 8], [9, -17, 8], [0, -20, 8], [-17, 3, 6], [17, 3, 6]]) g.e(x, y, r, r * .9, H);
    coat(g, '#8a4ab8', { neck: '#e0b090' }); g.e(0, 24, 15, 5, P); for (const x of [-22, -14, 15, 23]) g.star(x, 33, '#ffe26a'); g.e(0, 2, 14, 17, K('#f4c8a8')); g.e(0, 5, 3, 2.6, K('#e8a088')); g.d(8, 8, '#8a5a4a', 2, 2);
    looks(g, { x: 0, ex: 6, ey: -2, my: 12, brow: '#a89ac0', iris: '#8a4ab8', shade: '#c89078', lip: '#c02a60', lash: 1, lid: '#a8e4ff', blush: '#ff8aa0' }, m, t, b); for (const s of [-1, 1]) g.e(s * 15, 9, 2, 3, R('#77ccff'));
  },
  tiger(g, m, t, b) {
    const P = R('#fff2dc'), o = flat('#f08a2a'), k = flat('#3a2438'); g.p([[-34, 40], [-24, 18], [24, 18], [34, 40]], P); for (const x of [-22, -12, 10, 20]) g.p([[x, 22], [x + 5, 21], [x + 2, 36]], o); for (const s of [-1, 1]) { g.p([[s * 8, -20], [s * 22, -16], [s * 20, -34]], P); g.p([[s * 12, -21], [s * 19, -19], [s * 18, -29]], R('#ffb0a8')); }
    g.p([[-16, -22], [16, -22], [24, -4], [19, 14], [8, 22], [-8, 22], [-19, 14], [-24, -4]], P); g.ln(-16, -22, -4, 22, '#e0cdae'); g.ln(16, -22, 4, 22, '#e0cdae'); for (const x of [-6, 0, 6]) g.p([[x - 2, -22], [x + 2, -22], [x, -11]], o); for (const s of [-1, 1]) for (const y of [-2, 5, 12]) g.p([[s * 23, y - 2], [s * 23, y + 2], [s * 14, y]], y === 5 ? k : o); g.p([[-10, 7], [10, 7], [12, 17], [0, 21], [-12, 17]], R('#ffffff')); g.p([[-4, 4], [4, 4], [0, 9]], R('#e0607a'));
    for (const s of [-1, 1]) for (const y of [11, 14]) g.ln(s * 11, y, s * 27, y + (y - 12), '#b8a890'); looks(g, { x: 0, ex: 9, ey: -4, my: 14, brow: '#3a2438', thick: 3, iris: '#e0a020', shade: '#d8b890', blush: '#ffc0a0' }, m, t, b); if (m !== 'shock') for (const s of [-1, 1]) g.d(s * 5 - 1, 16, '#ffffff', 2, 4); g.p([[-9, 24], [0, 28], [9, 24], [9, 34], [0, 30], [-9, 34]], R('#e03a44'));
  },
  warden(g, m, t, b) { // two heads that never agree: the other one always wears the opposite face
    coat(g, '#33507a', {}); g.p([[-34, 40], [-30, 24], [-16, 18], [0, 18], [0, 40]], R('#7a3350')); g.d(0, 18, '#fff6b0', 1, 22); for (const s of [-1, 1]) for (const y of [27, 34]) g.e(s * 9, y, 1.8, 1.8, R('#ffcc44')); const other = { calm: 'think', happy: 'sad', angry: 'happy', sad: 'sly', sly: 'shock', shock: 'sly', think: 'angry' };
    for (const s of [-1, 1]) { const x = s * 17, c = s < 0 ? '#e8a890' : '#a8d0b0', u = s < 0 ? '#7a3350' : '#33507a'; g.p([[x - 5, 10], [x + 5, 10], [x + 6, 22], [x - 6, 22]], K(c)); g.e(x, 0, 14, 16, K(c)); g.p([[x - 15, -11], [x + 15, -11], [x + 13, -26], [x - 13, -26]], R(u)); g.p([[x - 16, -9], [x + 16, -9], [x + 16, -13], [x - 16, -13]], R('#20283c')); g.e(x, -18, 3.4, 3.4, R('#ffcc44')); g.e(x, 5, 3, 2.6, K(s < 0 ? '#d88a70' : '#88b898')); looks(g, { x, ex: 5, ey: -1, my: 11, brow: '#3a2438', iris: s < 0 ? '#aa4466' : '#3a8a6a', shade: s < 0 ? '#b87860' : '#7aa88a', blush: '#f09a90' }, s < 0 ? m : other[m], t && s < 0, b); }
  },
  bill(g, m, t, b) {
    const W = R('#f8f4ec'), N = R('#2a4a8a'), O = R('#ff9a2a'); coat(g, '#2a4a8a', {}); g.p([[-12, 18], [12, 18], [9, 40], [-9, 40]], W); for (const y of [26, 33]) g.d(-1, y, '#f2b632', 3, 3); for (const s of [-1, 1]) { g.p([[s * 22, 22], [s * 36, 26], [s * 36, 31], [s * 20, 27]], R('#f2b632')); for (const k of [0, 4, 8]) g.d(s * 24 + s * k, 30, '#f2b632', 1, 5); }
    g.e(0, 10, 12, 14, W); g.e(0, -6, 18, 16, W); g.p([[-19, -15], [19, -15], [17, -29], [-17, -29]], N); g.d(-21, -16, '#f2b632', 43, 3); g.e(0, -23, 4, 4, R('#f2b632')); const gape = t || m === 'shock' || m === 'happy' ? 4 : 0;
    g.p([[-9, 8 + gape], [9, 8 + gape], [13, 20 + gape], [4, 33 + gape], [-4, 33 + gape], [-13, 20 + gape]], R('#ffc46a')); if (gape) g.p([[-10, 6], [10, 6], [9, 13], [-9, 13]], INKY); g.p([[-9, 1], [9, 1], [12, 8], [7, 12], [4, 32], [0, 35], [-4, 32], [-7, 12], [-12, 8]], O); g.ln(0, 3, 0, 31, '#c86a1a'); g.d(-3, 5, '#a8500a', 2, 1); g.d(3, 5, '#a8500a', 2, 1);
    looks(g, { x: 0, ex: 9, ey: -6, my: 60, brow: '#20101c', thick: 3, iris: '#2a7ab8', shade: '#c8bca8', blush: '#ffb0a0' }, m, t, b);
  },
};
// Each boss has their own sky: [sky, far peaks, their light side, near peaks, its speckle, two pines].
const SKY = { manager: ['#aee4ff', '#ffd0e0', '#fff2f6', '#e4eeff', '#ffffff', '#7a9ad0', '#6a88c0'], godmother: ['#ffe2c4', '#f0a8a0', '#ffc8b8', '#8a3a6a', '#d8608a', '#543874', '#3a2450'], tiger: ['#fff0bc', '#7cc08a', '#b4e4a4', '#1f7a50', '#2a9a64', '#14553c', '#0e4432'], warden: ['#d4f2e4', '#8cc4c0', '#b8e0d8', '#5a8490', '#6c98a4', '#446674', '#365460'], bill: ['#8cecff', '#1a9ad0', '#7ae4f4', '#e0b070', '#f8dca0', '#1f9a70', '#15805e'], mole: ['#2b6a80', '#1a4a5c', '#2c7a8a', '#1b1428', '#2a2040', '#120e1c', '#1b1428'], clock: ['#ffdd99', '#ee8866', '#ffaa77', '#bb5566', '#cc6a70', '#7a3358', '#662850'], cold: ['#d8f4ff', '#88bbee', '#ffffff', '#5588cc', '#bbddff', '#33558a', '#2a4878'], prosecutor: ['#ffaa44', '#cc4422', '#ff7733', '#661a22', '#882a22', '#3a1018', '#2a0c14'], judge: ['#ccbbff', '#8866cc', '#aa88ee', '#5a44a0', '#6a55b5', '#33286a', '#2a2058'] };
const AWN = { hob: '#d8642a', dolores: '#8a4ab0', bless: '#339955', slick: '#e0a82a', pavlova: '#e0689a' };
/** Morning on the village street: sky, peaks, pines and the edge of their shop awning. */
function street(who) {
  const c = document.createElement('canvas'); c.width = FW; c.height = FH; const g = c.getContext('2d'), put = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); }; const K7 = SKY[who] || ['#99ffff', '#0099dd', '#33ccff', '#0066aa', '#0099cc', '#115555', '#0a4050']; put(0, 0, FW, FH, K7[0]); const q = who.length * 7;
  for (let x = 0; x < FW; x++) { const a = 18 + Math.abs((x + q) % 52 - 26) * .8 + noise(x / 5, 2) * 4 | 0, b = 30 + Math.abs((x + q + 20) % 38 - 19) * .7 + noise(x / 4, 7) * 4 | 0; for (let y = a; y < FH; y++) put(x, y, 1, 1, y < a + 9 && hash(x >> 1, y) > .55 ? K7[2] : K7[1]); for (let y = b; y < FH; y++) put(x, y, 1, 1, hash(x, y >> 1) > .86 && y < b + 10 ? K7[4] : K7[3]); }
  for (let k = 0; k < 8; k++) { const x = k * 12 - 2 + hash(k, q) * 6 | 0, top = 30 + hash(q, k) * 12 | 0; for (let y = top; y < FH; y++) { const w = ((y - top) % 7) * .7 + (y - top) * .16 | 0; put(x - w, y, w * 2 + 1, 1, k & 1 ? K7[5] : K7[6]); } }
  if (AWN[who]) for (let i = 0; i < 12; i++) { const x = i * 8 - 4; put(x, 0, 8, 6, i & 1 ? '#fff6e8' : AWN[who]); put(x + 1, 6, 6, 1, i & 1 ? '#fff6e8' : AWN[who]); put(x, 5, 8, 1, '#20101c44'); } return c;
}
/** One frame of a face. */
export function face(who, mood = 'calm', talk = false, blink = false) {
  const k = [who, mood, talk, blink].join(); let c = cache.get(k); if (c) return c; const g = new G(FW, FH, 1, FW / 2, 38); WHO[who](g, mood, talk, blink); const f = g.finish().canvas(); let bg = cache.get(who); if (!bg) cache.set(who, bg = street(who)); c = document.createElement('canvas'); c.width = FW; c.height = FH; const x = c.getContext('2d'); x.drawImage(bg, 0, 0); x.drawImage(f, 0, 0); cache.set(k, c); return c;
}
