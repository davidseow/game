// Flat pixel art: every shape is filled with three plain tones and one dark outline, like hand-placed pixels. No dithering, no glow, few colours.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16);
export const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;

export const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const pack = (r, g, b, a = 255) => ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
const packHex = new Map();
export const px = h => { if (typeof h === 'number') return h; if (!packHex.has(h)) packHex.set(h, pack(...rgb(h))); return packHex.get(h); };
const mix = (a, b, t) => pack(...a.map((v, i) => Math.round(v + (b[i] - v) * t))), ramps = new Map();
/** Dark, middle and light of a colour. Shadows slide towards plum, lights towards cream. */
export function ramp(c) { if (!ramps.has(c)) { const q = rgb(c); ramps.set(c, [mix(q, [42, 14, 44], .5), pack(...q), mix(q, [255, 250, 214], .42)]); } return ramps.get(c); }
export const flat = h => [px(h)];

export function hash(x, y) {
  let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
export function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash(xi, yi), hash(xi + 1, yi), u), lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v);
}

export const OUT = '#20101c';
export class G {
  constructor(w, h, s = 1, ox = 0, oy = 0) { Object.assign(this, { w, h, s, ox, oy, n: 0 }); this.c = new Uint32Array(w * h); this.id = new Uint16Array(w * h); }
  /** f gives how lit a point is, from 0 to 1, or null for outside. */
  part(x0, y0, x1, y1, R, f, o = {}) {
    const { ox, oy, w, h } = this, id = o.j ? this.n : ++this.n; for (let j = Math.max(0, Math.floor(y0 + oy)); j <= Math.min(h - 1, Math.ceil(y1 + oy)); j++) for (let i = Math.max(0, Math.floor(x0 + ox)); i <= Math.min(w - 1, Math.ceil(x1 + ox)); i++) {
      const X = i + .5 - ox, Y = j + .5 - oy; if (o.c && !o.c(X, Y)) continue; let v = f(X, Y); if (v === null) continue; v += (o.b || 0) + (o.t ? o.t(X, Y) : 0); const k = j * w + i; this.c[k] = R.length === 1 ? R[0] : R[v > .74 ? 2 : v > .36 ? 1 : 0]; if (!o.deco || !this.id[k]) this.id[k] = id;
    } return this;
  }
  e(x, y, rx, ry, R, o = {}) { return this.part(x - rx, y - ry, x + rx, y + ry, R, (X, Y) => { const u = (X - x) / rx, v = (Y - y) / ry; return u * u + v * v > 1 ? null : .58 - v * .42 - u * .16; }, o); }
  /** A tapered limb through [x, y, radius] points. */
  l(pts, R, o = {}) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), m = Math.max(...pts.map(p => p[2])) + .5; return this.part(Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m, R, (X, Y) => { let b = 1, n = 0; for (let i = 0; i < pts.length - 1; i++) { const [ax, ay, ar] = pts[i], [bx, by, br] = pts[i + 1], vx = bx - ax, vy = by - ay, t = clamp(((X - ax) * vx + (Y - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1), r = Math.max(.55, lerp(ar, br, t)), dx = (X - ax - vx * t) / r, dy = (Y - ay - vy * t) / r, d = Math.hypot(dx, dy); if (d < b) { b = d; n = dx * .3 + dy; } } return b >= 1 ? null : .56 - n * .34; }, o);
  }
  p(pts, R, o = {}) { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), x0 = Math.min(...xs), x1 = Math.max(...xs); return this.part(x0, y0, x1, y1, R, (X, Y) => { let q = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) q = !q; } return q ? .84 - (Y - y0) / (y1 - y0 + .01) * .52 - (X - x0) / (x1 - x0 + .01) * .16 : null; }, o); }
  k(x, y, a, len, r, R, o) { return this.l([[x, y, r], [x + Math.cos(a) * len, y + Math.sin(a) * len, .3]], R, o); }
  set(X, Y, c) { if (X >= 0 && Y >= 0 && X < this.w && Y < this.h) { const k = Y * this.w + X; this.c[k] = c; if (!this.id[k]) this.id[k] = ++this.n; } }
  d(x, y, col, w = 1, h = 1) { const X = Math.floor(x + this.ox), Y = Math.floor(y + this.oy); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(X + i, Y + j, px(col)); return this; }
  ln(x0, y0, x1, y1, col) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1; for (let i = 0; i <= n; i++) this.set(Math.floor(lerp(x0, x1, i / n) + this.ox), Math.floor(lerp(y0, y1, i / n) + this.oy), px(col)); return this; }
  /** Plain two-pixel eyes read best at this size. */
  eye(x, y, r, col = '#ffffff') { if (r < 1.4) return this.d(x, y - 1, '#20101c', 1, 2); const q = Math.round(r); this.d(x - q + 1, y - q, col, q * 2 - 1, q * 2); this.d(x + (q > 1 ? 0 : 0), y - q + 1, '#20101c', Math.max(1, q - 1), Math.max(2, q)); return this; }
  teeth(x0, y0, x1, y1, n, len) { for (let i = 0; i < n; i++) this.d(lerp(x0, x1, (i + .5) / n), y0, '#fff6e0', 1, Math.max(1, Math.round(Math.abs(len) * .8))); return this; }
  flame(x, y, w, h, t, cols = ['#dd4422', '#ff9922', '#ffee88']) { for (let c = 0; c < 3; c++) { const k = 1 - c * .3; this.part(x - w, y - h, x + w, y, flat(cols[c]), (X, Y) => { const u = (y - Y) / (h * k); if (u < 0 || u > 1) return null; const sway = Math.sin(t * 2 + u * 4) * w * .3 * u, wd = w * k * Math.sin(Math.min(1, u * 1.1 + .22) * Math.PI) ** .8; return Math.abs(X - x - sway) < wd ? .5 : null; }, { j: c > 0 }); } return this; }
  star(x, y, col = '#ffee88') { for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [0, -2], [2, 0], [-2, 0], [0, 2]]) this.d(x + i, y + j, col); return this; }
  dots(x, y, w, h, n, seed, cols) { for (let i = 0; i < n; i++) { const X = Math.round(x + (hash(i, seed) - .5) * w + this.ox), Y = Math.round(y + (hash(seed, i + 99) - .5) * h + this.oy), k = Y * this.w + X; if (X >= 0 && Y >= 0 && X < this.w && Y < this.h && this.id[k]) this.c[k] = px(cols[i % cols.length]); } return this; }
  /** Stamp letters as pixels. map turns a letter into a colour. */
  art(rows, x, y, map) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = map[r[i]]; if (c !== undefined) this.set(Math.round(x + this.ox) + i, Math.round(y + this.oy) + j, typeof c === 'string' ? px(c) : c); } }); return this; }
  finish(outline = OUT) { const { w, h, c, id } = this, o = this.out = new Uint32Array(w * h), ol = px(outline); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x; if (id[k]) o[k] = c[k]; else if ((x && id[k - 1]) || (x < w - 1 && id[k + 1]) || (y && id[k - w]) || (y < h - 1 && id[k + w])) o[k] = ol; } return this; }
  canvas() { const cv = document.createElement('canvas'); cv.width = this.w; cv.height = this.h; const im = new ImageData(this.w, this.h); new Uint32Array(im.data.buffer).set(this.out); cv.getContext('2d').putImageData(im, 0, 0); return cv; }
}

// --- 5x7 bitmap font, one column per byte, ASCII 32-126 ---
const F = '0000000000 00005F0000 0007000700 147F147F14 242A7F2A12 2313086462 3649562050 0008070300 001C224100 0041221C00 2A1C7F1C2A 08083E0808 0080703000 0808080808 0000606000 2010080402 3E5149453E 00427F4000 7249494946 2141494D33 1814127F10 2745454539 3C4A494931 4121110907 3649494936 464949291E 0000140000 0040340000 0008142241 1414141414 0041221408 0201590906 3E415D594E 7C1211127C 7F49494936 3E41414122 7F4141413E 7F49494941 7F09090901 3E41415173 7F0808087F 00417F4100 2040413F01 7F08142241 7F40404040 7F021C027F 7F0408107F 3E4141413E 7F09090906 3E4151215E 7F09192946 2649494932 03017F0103 3F4040403F 1F2040201F 3F4038403F 6314081463 0304780403 6159494D43 007F414141 0204081020 004141417F 0402010204 4040404040 0003070800 2054547840 7F28444438 3844444428 384444287F 3854545418 00087E0902 18A4A49C78 7F08040478 00447D4000 2040403D00 7F10284400 00417F4000 7C04780478 7C08040478 3844444438 FC18242418 18242418FC 7C08040408 4854545424 04043F4424 3C4040207C 1C2040201C 3C4030403C 4428102844 4C9090907C 4464544C44 0008364100 0000770000 0041360800 0201020402'
  .split(' ').map((h, i) => {
    let c = h.match(/../g).map(b => parseInt(b, 16));
    if (i === 0) return [0, 0, 0];
    while (c.length > 1 && !c[0]) c.shift();
    while (c.length > 1 && !c[c.length - 1]) c.pop();
    return c;
  });
const glyph = ch => F[ch.charCodeAt(0) - 32] || F[31];
export function textWidth(s, z = 1) { let w = 0; for (const ch of s) w += (glyph(ch).length + 1) * z; return w - z; }
const textCache = new Map();
function textCanvas(s, col, z) {
  const key = s + '|' + col + '|' + z;
  let cv = textCache.get(key);
  if (cv) return cv;
  if (textCache.size > 900) textCache.clear();
  cv = document.createElement('canvas'); cv.width = Math.max(1, textWidth(s, z)); cv.height = 8 * z;
  const c = cv.getContext('2d'); c.fillStyle = col;
  let x = 0;
  for (const ch of s) { const g = glyph(ch); g.forEach((b, i) => { for (let j = 0; j < 8; j++) if (b >> j & 1) c.fillRect(x + i * z, j * z, z, z); }); x += (g.length + 1) * z; }
  textCache.set(key, cv);
  return cv;
}
/** o: align 'l'|'c'|'r', z scale, sh shadow colour (null for none) */
export function text(ctx, s, x, y, col = '#f4ead0', o = {}) {
  s = String(s);
  const z = o.z || 1, w = textWidth(s, z);
  x = Math.round(o.align === 'c' ? x - w / 2 : o.align === 'r' ? x - w : x); y = Math.round(y);
  const sh = o.sh === undefined ? '#140b1c' : o.sh;
  if (sh) ctx.drawImage(textCanvas(s, sh, z), x + z, y + z);
  ctx.drawImage(textCanvas(s, col, z), x, y);
  return w;
}
export function wrap(s, w) {
  const out = []; let line = '';
  for (const word of s.split(' ')) { const t = line ? line + ' ' + word : word; if (textWidth(t) > w && line) { out.push(line); line = word; } else line = t; }
  if (line) out.push(line);
  return out;
}
