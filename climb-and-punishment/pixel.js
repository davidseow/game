// Tiny pixel-art "sculptor": shapes are lit per pixel, then snapped to a short
// colour ramp with ordered dithering and outlined, so the result reads as bitmap art.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16);
export const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;

export const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const pack = (r, g, b, a = 255) => ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
const packHex = new Map();
export const px = h => { if (!packHex.has(h)) packHex.set(h, pack(...rgb(h))); return packHex.get(h); };

function toHsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, l];
  const s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function fromHsl(h, s, l) {
  h = ((h % 360) + 360) % 360;
  const a = s * Math.min(l, 1 - l);
  const f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
  return pack(f(0), f(8), f(4));
}
const toward = (h, target, amt) => { const d = ((target - h + 540) % 360) - 180; return h + clamp(d, -amt, amt); };

const ramps = new Map();
/** Seven shades around a base colour; shadows lean purple, highlights lean yellow. */
export function ramp(base, spread = 1) {
  const key = base + spread;
  if (ramps.has(key)) return ramps.get(key);
  const [h, s, l] = toHsl(rgb(base)), out = [];
  for (let i = 0; i < 7; i++) {
    const k = (i - 3.6) / 3.6;
    const L = k < 0 ? l * (1 + k * .78 * spread) : l + (Math.min(.96, l + .38) - l) * k * 1.5 * spread;
    const H = k < 0 ? toward(h, 262, -k * 34) : toward(h, 52, k * 22);
    out.push(fromHsl(H, clamp(s * (k < 0 ? 1 + k * .15 : 1 - k * .1), 0, 1), clamp(L, .03, .97)));
  }
  ramps.set(key, out);
  return out;
}
export const flat = h => [px(h)];
const golds = new Map();
/** Recolour a ramp towards polished gold, keeping its light and dark steps. */
export function gild(R) {
  if (!golds.has(R)) golds.set(R, R.map(c => { const r = c & 255, g = c >> 8 & 255, b = c >> 16 & 255, l = clamp(((r * .35 + g * .5 + b * .15) / 255 - .06) * 1.55, 0, 1), k = .86; return pack(clamp(r * (1 - k) + (84 + l * 185) * k, 0, 255) | 0, clamp(g * (1 - k) + (34 + l * 208) * k, 0, 255) | 0, clamp(b * (1 - k) + (18 + l * l * l * 165) * k, 0, 255) | 0); }));
  return golds.get(R);
}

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

// --- textures: return a brightness nudge for a point ---
export const tex = {
  fur: (k = 1, a = .5) => (x, y) => (noise(x * .8 / k, y * .25 / k) - .5) * a,
  shag: (k = 1, a = .5) => (x, y) => (noise((x + y * .3) * .6 / k, y * .18 / k) - .5) * a - (((x + y * .3) * .33 / k + noise(x * .2, 9) * 2) % 1 < .16 ? .12 : 0),
  scales: (z = 4, a = .22) => (x, y) => {
    const row = Math.floor(y / z), fx = (((x / z + (row & 1) * .5) % 1) + 1) % 1 - .5, fy = y / z - row;
    const d = Math.hypot(fx, fy * .62); return d > .52 ? (d < .68 ? -a * 1.5 : a * .2) : a * .25;
  },
  rock: (k = 1, a = .45) => (x, y) => {
    const n = noise(x * .16 / k, y * .16 / k) * .6 + noise(x * .5 / k, y * .5 / k) * .4 - .5;
    return n * a - (Math.abs(noise(x * .11 / k + 7, y * .11 / k) - .5) < .025 ? .28 : 0);
  },
  wart: (k = 1, a = .3) => (x, y) => { const n = noise(x * .35 / k, y * .35 / k); return n > .68 ? a : n > .6 ? -a * .6 : 0; },
  fold: (ang = 0, f = .5, a = .22) => (x, y) => Math.sin((x * Math.cos(ang) + y * Math.sin(ang)) * f + noise(x * .1, y * .1) * 3) * a,
  bands: (z = 4, a = .35, tilt = .25) => (x, y) => { const q = ((((y + x * tilt + noise(x * .12, y * .1) * 4) / z) % 1) + 1) % 1; return q < .22 ? -a : (q - .6) * -.18; },
  ice: (k = 1) => (x, y) => (noise((x + y * .6) * .13 / k, (y - x * .4) * .07 / k) > .5 ? .16 : -.1),
};

const L = [-.46, -.66, .595];
const shade = (nx, ny, nz) => Math.pow((nx * L[0] + ny * L[1] + nz * L[2]) * .5 + .5, 1.55) * .97 + .13 * Math.max(0, nx * .8 + ny * .25 - .62);

export class G {
  constructor(w, h, s = 1, ox = 0, oy = 0) {
    this.w = w; this.h = h; this.s = s; this.ox = ox; this.oy = oy;
    this.c = new Uint32Array(w * h); this.id = new Uint16Array(w * h);
    this.under = new Uint32Array(w * h); this.over = new Uint32Array(w * h);
    this.n = 0; this.mod = null;
  }
  part(x0, y0, x1, y1, R, f, o = {}) {
    const { s, ox, oy, w, h } = this, id = o.j ? this.n : ++this.n;
    if (this.mod) R = this.mod(R);
    const a = Math.max(0, Math.floor(x0 * s + ox)), b = Math.min(w - 1, Math.ceil(x1 * s + ox));
    const c = Math.max(0, Math.floor(y0 * s + oy)), d = Math.min(h - 1, Math.ceil(y1 * s + oy));
    for (let py = c; py <= d; py++) for (let qx = a; qx <= b; qx++) {
      const X = (qx + .5 - ox) / s, Y = (py + .5 - oy) / s;
      if (o.c && !o.c(X, Y)) continue;
      let v = f(X, Y);
      if (v === null) continue;
      if (o.t) v += o.t(X, Y);
      v += o.b || 0;
      const q = clamp(Math.floor(v * R.length + (bayer(qx, py) - .5) * .75), 0, R.length - 1), k = py * w + qx;
      this.c[k] = R[q];
      if (!o.deco) this.id[k] = id; else if (!this.id[k]) this.id[k] = id;
    }
    return this;
  }
  /** Ellipsoid. */
  e(x, y, rx, ry, R, o = {}) {
    const r = o.r || 0, cs = Math.cos(r), sn = Math.sin(r), m = Math.max(rx, ry);
    return this.part(x - m, y - m, x + m, y + m, R, (X, Y) => {
      const dx = X - x, dy = Y - y, u = (dx * cs + dy * sn) / rx, v = (-dx * sn + dy * cs) / ry, q = u * u + v * v;
      if (q > 1) return null;
      return shade(u * cs - v * sn, u * sn + v * cs, Math.sqrt(1 - q));
    }, o);
  }
  /** Tapered limb through [x, y, radius] points. */
  l(pts, R, o = {}) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const [x, y, r] of pts) { x0 = Math.min(x0, x - r); y0 = Math.min(y0, y - r); x1 = Math.max(x1, x + r); y1 = Math.max(y1, y + r); }
    return this.part(x0, y0, x1, y1, R, (X, Y) => {
      let best = 1, nx = 0, ny = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, ay, ar] = pts[i], [bx, by, br] = pts[i + 1], vx = bx - ax, vy = by - ay;
        const t = clamp(((X - ax) * vx + (Y - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1), r = lerp(ar, br, t) || .01;
        const dx = (X - ax - vx * t) / r, dy = (Y - ay - vy * t) / r, d = Math.hypot(dx, dy);
        if (d < best) { best = d; nx = dx; ny = dy; }
      }
      return best >= 1 ? null : shade(nx, ny, Math.sqrt(1 - best * best));
    }, o);
  }
  /** Bevelled polygon. */
  p(pts, R, o = {}) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const bev = o.bev ?? 2.2, n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
    const sg = area > 0 ? 1 : -1;
    return this.part(x0, y0, x1, y1, R, (X, Y) => {
      let inside = false, dm = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) inside = !inside;
        const vx = xi - xj, vy = yi - yj, len = Math.hypot(vx, vy) || 1;
        const t = clamp(((X - xj) * vx + (Y - yj) * vy) / (len * len), 0, 1), d = Math.hypot(X - xj - vx * t, Y - yj - vy * t);
        if (d < dm) { dm = d; ex = vy / len * sg; ey = -vx / len * sg; }
      }
      if (!inside) return null;
      const gx = (X - (x0 + x1) / 2) / (x1 - x0 + 1) * (o.round ?? .9), gy = (Y - (y0 + y1) / 2) / (y1 - y0 + 1) * (o.round ?? .9);
      return dm < bev ? shade(ex * .75, ey * .75, .66) : shade(gx, gy, Math.sqrt(Math.max(.1, 1 - gx * gx - gy * gy)));
    }, o);
  }
  /** Spike, claw, tooth or straight horn. */
  k(x, y, ang, len, r, R, o) { return this.l([[x, y, r], [x + Math.cos(ang) * len, y + Math.sin(ang) * len, .35]], R, o); }
  d(x, y, col, w = 1, h = 1) {
    const X = Math.round(x * this.s + this.ox), Y = Math.round(y * this.s + this.oy), W = Math.max(1, Math.round(w * this.s)), H = Math.max(1, Math.round(h * this.s));
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) this.set(X + i, Y + j, px(col));
    return this;
  }
  set(X, Y, c) { if (X >= 0 && Y >= 0 && X < this.w && Y < this.h) { const k = Y * this.w + X; this.c[k] = c; if (!this.id[k]) this.id[k] = ++this.n; } }
  ln(x0, y0, x1, y1, col) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * this.s) || 1;
    for (let i = 0; i <= n; i++) this.set(Math.round(lerp(x0, x1, i / n) * this.s + this.ox), Math.round(lerp(y0, y1, i / n) * this.s + this.oy), px(col));
    return this;
  }
  eye(x, y, r, col, o = {}) {
    this.e(x, y, r + 1, (r + 1) * (o.sq || 1), flat(o.rim || '#1c1020'), { deco: 1 });
    if (o.shut) { this.ln(x - r, y, x + r, y, o.lid || '#6b5060'); return this; }
    this.e(x, y, r, r * (o.sq || 1), ramp(col), { deco: 1, b: .12 });
    const lx = x + (o.look ?? -.3) * r, ly = y + (o.ly ?? .1) * r;
    if (o.slit) this.e(lx, ly, Math.max(.6, r * .28), r * .85 * (o.sq || 1), flat('#12081a'), { deco: 1 });
    else if (!o.blank) this.e(lx, ly, Math.max(.8, r * .48), Math.max(.8, r * .48), flat('#12081a'), { deco: 1 });
    this.d(x - r * .5, y - r * .6, '#ffffff');
    if (o.brow) { const q = o.brow; for (let i = 0; i < 2; i++) this.ln(x - r - 1.5, y - r * .2 - q + i - 1, x + r + 1, y - r * .9 + q + i - 1, o.browc || '#1c1020'); }
    return this;
  }
  teeth(x0, y0, x1, y1, n, len, R = ramp('#eee3c0')) {
    for (let i = 0; i < n; i++) { const t = (i + .5) / n; this.k(lerp(x0, x1, t), lerp(y0, y1, t), len > 0 ? Math.PI / 2 : -Math.PI / 2, Math.abs(len) * (i & 1 ? .7 : 1), Math.abs(x1 - x0) / n * .48, R); }
    return this;
  }
  /** Dithered glow behind (or in front of) the sprite. */
  glow(x, y, r, col, dens = .7, front) {
    const buf = front ? this.over : this.under, { s, ox, oy, w, h } = this, c = px(col);
    const cx = x * s + ox, cy = y * s + oy, R = r * s;
    for (let j = Math.max(0, Math.floor(cy - R)); j < Math.min(h, cy + R); j++) for (let i = Math.max(0, Math.floor(cx - R)); i < Math.min(w, cx + R); i++) {
      const d = Math.hypot(i - cx, j - cy) / R;
      if (d < 1 && (1 - d) * dens > bayer(i, j)) buf[j * w + i] = c;
    }
    return this;
  }
  /** Flickering flame; t in frames. cols run outside to core. */
  flame(x, y, w, h, t, cols = ['#c8321e', '#f07a1e', '#ffc83c', '#fff6b4'], back) {
    const { s, ox, oy } = this, buf = back ? this.under : this.over;
    for (let j = Math.floor((y - h) * s + oy); j <= y * s + oy; j++) for (let i = Math.floor((x - w) * s + ox); i <= (x + w) * s + ox; i++) {
      if (i < 0 || j < 0 || i >= this.w || j >= this.h) continue;
      const X = (i + .5 - ox) / s, Y = (j + .5 - oy) / s, k = (y - Y) / h;
      const sway = (noise(Y * .16 + t * 1.7, x) - .5) * w * 1.2 * k;
      const wd = w * Math.sqrt(Math.max(0, 1 - k)) * Math.min(1, .3 + k * 4) * (.7 + noise(X * .35, Y * .22 + t * 2.1) * .6);
      const d = Math.abs(X - x - sway) / (wd || .01) + k * .25;
      if (d < 1) buf[j * this.w + i] = px(cols[Math.min(cols.length - 1, Math.floor((1 - d) * cols.length * 1.15))]);
    }
    return this;
  }
  star(x, y, col = '#ffe066') {
    const X = Math.round(x * this.s + this.ox), Y = Math.round(y * this.s + this.oy);
    for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [0, -2], [2, 0], [-2, 0], [0, 2]]) { const a = X + i, b = Y + j; if (a >= 0 && b >= 0 && a < this.w && b < this.h) this.over[b * this.w + a] = px(i || j ? col : '#ffffff'); }
    return this;
  }
  dots(x, y, w, h, n, seed, cols, front = 1) {
    const buf = front ? this.over : this.under;
    for (let i = 0; i < n; i++) {
      const X = Math.round((x + (hash(i, seed) - .5) * w) * this.s + this.ox), Y = Math.round((y + (hash(seed, i + 99) - .5) * h) * this.s + this.oy);
      if (X >= 0 && Y >= 0 && X < this.w && Y < this.h) buf[Y * this.w + X] = px(cols[i % cols.length]);
    }
    return this;
  }
  finish(outline = '#170d1f') {
    const { w, h, c, id } = this, out = new Uint32Array(w * h), ol = outline && px(outline);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = y * w + x, me = id[k];
      const l = x ? id[k - 1] : 0, r = x < w - 1 ? id[k + 1] : 0, u = y ? id[k - w] : 0, d = y < h - 1 ? id[k + w] : 0;
      if (this.over[k]) out[k] = this.over[k];
      else if (me) {
        let v = c[k];
        if (l > me || r > me || u > me || d > me) v = pack((v & 255) * .5 | 0, (v >> 8 & 255) * .44 | 0, (v >> 16 & 255) * .55 | 0, v >>> 24);
        out[k] = v;
      } else if (ol && (l || r || u || d)) out[k] = ol;
      else out[k] = this.under[k];
    }
    this.out = out;
    return this;
  }
  canvas(map) {
    const cv = document.createElement('canvas'); cv.width = this.w; cv.height = this.h;
    const im = new ImageData(this.w, this.h), d = new Uint32Array(im.data.buffer);
    d.set(map ? this.out.map(map) : this.out);
    cv.getContext('2d').putImageData(im, 0, 0);
    return cv;
  }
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
