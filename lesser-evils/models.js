// Every creature, built from a few simple shapes with painted corners. They all face right (+x).
import * as THREE from './lib/three.module.min.js';
import { HEROES } from './data.js';

const V = THREE.Vector3, col = new THREE.Color(), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e3 = new THREE.Euler();
/** Paint a shape one colour and put it somewhere. `to` fades the colour towards the bottom. */
export function part(geo, color, x = 0, y = 0, z = 0, o = {}) {
  geo = geo.clone(); const s = o.s || [1, 1, 1], r = o.r || [0, 0, 0]; m4.compose(new V(x, y, z), q4.setFromEuler(e3.set(...r)), new V(...(Array.isArray(s) ? s : [s, s, s]))); geo.applyMatrix4(m4);
  const n = geo.attributes.position.count, c = new Float32Array(n * 3), pos = geo.attributes.position; col.set(color); const a = [col.r, col.g, col.b]; let b = a; if (o.to !== undefined) { col.set(o.to); b = [col.r, col.g, col.b]; } geo.computeBoundingBox(); const y0 = geo.boundingBox.min.y, h = geo.boundingBox.max.y - y0 || 1;
  for (let i = 0; i < n; i++) { const t = o.to === undefined ? 0 : 1 - (pos.getY(i) - y0) / h; for (let k = 0; k < 3; k++) c[i * 3 + k] = a[k] + (b[k] - a[k]) * t; }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return geo;
}
export function merge(list) {
  let nv = 0, ni = 0; for (const g of list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v = 0, i = 0;
  for (const g of list) { P.set(g.attributes.position.array, v * 3); N.set(g.attributes.normal.array, v * 3); C.set(g.attributes.color.array, v * 3); if (g.index) for (const k of g.index.array) I[i++] = k + v; else for (let k = 0; k < g.attributes.position.count; k++) I[i++] = k + v; v += g.attributes.position.count; g.dispose(); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.BufferAttribute(N, 3)); out.setAttribute('color', new THREE.BufferAttribute(C, 3)); out.setIndex(new THREE.BufferAttribute(I, 1)); return out;
}
const S = new THREE.SphereGeometry(1, 18, 13), S2 = new THREE.SphereGeometry(1, 10, 8), CY = new THREE.CylinderGeometry(1, 1, 1, 12), CO = new THREE.ConeGeometry(1, 1, 10), BX = new THREE.BoxGeometry(1, 1, 1), TO = new THREE.TorusGeometry(1, .34, 9, 20), HALF = new THREE.SphereGeometry(1, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2);
export const G = { S, S2, CY, CO, BX, TO, HALF };
const ball = (c, x, y, z, sx, sy = sx, sz = sx, o = {}) => part(S, c, x, y, z, { ...o, s: [sx, sy, sz] });
const dot = (c, x, y, z, r) => part(S2, c, x, y, z, { s: r });
/** A tapered rod from a to b. */
export function rod(c, a, b, r0, r1 = r0) { const A = new V(...a), B = new V(...b), d = B.clone().sub(A), L = d.length(), g = new THREE.CylinderGeometry(r1, r0, L, 8); const q = new THREE.Quaternion().setFromUnitVectors(new V(0, 1, 0), d.normalize()); g.applyQuaternion(q); g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); return part(g, c); }
const DARK = 0x2a1b2e;
const eyes = (x, y, z, r, o = {}) => [-1, 1].flatMap(s => [dot(o.white ?? 0xffffff, x, y, s * z, r), dot(DARK, x + r * .62, y + (o.up ?? 0) * r, s * (z + r * .22), r * .56), dot(0xffffff, x + r * 1.0, y + r * .34, s * (z + r * .3), r * .2)].concat(o.brow ? [part(BX, DARK, x + r * .5, y + r * .95, s * z, { s: [r * 1.2, r * .3, r * 1.5], r: [0, 0, -.35] })] : []));

/** Six legs in two sets of three, so they can walk the way real insects do. */
function legs(c, y, xs, z, out, r = .045) {
  const sets = [[], []]; xs.forEach((x, i) => { for (const s of [-1, 1]) { const set = sets[(i + (s > 0 ? 1 : 0)) % 2], lean = (i - (xs.length - 1) / 2) * -.12; set.push(rod(c, [x, y, s * z], [x - lean, y * .95 + .08, s * (z + out)], r, r), rod(c, [x - lean, y * .95 + .08, s * (z + out)], [x - lean * 1.8, 0, s * (z + out * 1.35)], r, r * .7)); } });
  return sets.map(s => merge(s));
}
const wingGeo = (len, w, c = 0xffffff) => part(S2, c, -len * .5, 0, 0, { s: [len * .62, .02, w] });

// ---------- the weevils ----------
const SNOUT = {
  plain: b => [rod(b, [.2, 0, 0], [.52, -.02, 0], .085, .06), rod(b, [.52, -.02, 0], [.8, -.13, 0], .06, .075), dot(DARK, .82, -.14, 0, .075)],
  needle: () => [rod(0xb8c7d6, [.2, 0, 0], [1.05, -.02, 0], .07, .008), part(TO, 0x5fae4f, .26, 0, 0, { s: [.09, .09, .12], r: [0, Math.PI / 2, 0] })],
  hammer: b => [rod(0x9a6a3a, [.2, 0, 0], [.78, 0, 0], .07), part(CY, 0x8d97a8, .84, 0, 0, { s: [.2, .52, .2] }), part(CY, 0x6b7485, .84, .26, 0, { s: [.22, .06, .22] }), part(CY, 0x6b7485, .84, -.26, 0, { s: [.22, .06, .22] })],
  fork: () => [rod(0xc9d3e0, [.2, 0, 0], [.66, 0, 0], .06), part(BX, 0xc9d3e0, .68, 0, 0, { s: [.09, .07, .46] }), ...[-.2, 0, .2].map(z => rod(0xdfe7f1, [.68, 0, z], [1.08, .02, z], .038, .012))],
  trumpet: () => [rod(0xf2b632, [.2, 0, 0], [.66, 0, 0], .06), part(CO, 0xffcf55, .82, 0, 0, { s: [.27, .42, .27], r: [0, 0, Math.PI / 2] }), part(TO, 0xf2b632, .42, -.13, 0, { s: [.1, .12, .12] })],
  screw: () => [rod(0xa9b4c4, [.2, 0, 0], [1.02, 0, 0], .035, .01), ...[.36, .5, .64, .78, .9].map((x, i) => part(TO, 0xd3dbe6, x, 0, 0, { s: [.12 - i * .014, .12 - i * .014, .08], r: [0, Math.PI / 2 - .35, 0] })), part(CY, 0x9a5a34, .25, 0, 0, { s: [.1, .1, .1], r: [0, 0, Math.PI / 2] })],
  golden: () => [rod(0xffc93d, [.2, 0, 0], [.52, .02, 0], .1, .08), rod(0xffd865, [.52, .02, 0], [.92, -.12, 0], .08, .09), dot(0xfff0b0, .93, -.12, 0, .1), part(TO, 0xff5c7a, .4, 0, 0, { s: [.09, .09, .12], r: [0, Math.PI / 2, 0] })],
};
const COAT = {
  plain: () => [], royal: () => [part(CO, 0xffd24a, -.02, 1.36, 0, { s: [.05, .16, .05] }), ...[-.13, .13].map(z => part(CO, 0xffd24a, -.02, 1.33, z, { s: [.045, .13, .045] })), part(CY, 0xffc02e, -.02, 1.25, 0, { s: [.17, .08, .17] })],
  acorn: () => [part(HALF, 0x8a5a2f, .02, 1.12, 0, { s: [.33, .25, .33], to: 0x6f4422 }), rod(0x5f3b1d, [0, 1.35, 0], [-.05, 1.5, 0], .035)],
  leaf: () => [part(S2, 0x6fcf52, -.32, .62, 0, { s: [.1, .42, .3], r: [0, 0, .25], to: 0x3f9a3a }), rod(0x3f9a3a, [-.25, .98, 0], [-.45, .25, 0], .02)],
  bottle: () => [part(CY, 0xffd27a, -.42, .62, 0, { s: [.15, .34, .15] }), part(CY, 0xc98a4b, -.42, .84, 0, { s: [.08, .1, .08] })],
  dung: () => [ball(0x7a4f2c, -.32, .72, 0, .3, .28, .3), dot(0x9a6a3e, -.4, .95, .1, .09), dot(0x5f3b1d, -.55, .7, -.1, .1)],
  thorn: () => Array.from({ length: 9 }, (_, i) => { const a = i / 8 * 2.4 + .9; return part(CO, 0xe9d6a4, -.06 + Math.cos(a) * .42, .56 + Math.sin(a) * .42, (i % 3 - 1) * .17, { s: [.055, .24, .055], r: [0, 0, a - Math.PI / 2] }); }),
};
function weevil(id, gear = {}) {
  const h = HEROES[id], c = new THREE.Color(h.shell), dk = c.clone().multiplyScalar(.55).getHex(), b = h.belly;
  const body = [ball(h.shell, -.07, .52, 0, .36, .4, .35, { to: dk }), ball(b, .1, .47, 0, .27, .33, .28), part(TO, dk, -.07, .53, 0, { s: [.36, .405, .02] }), ...[[-.28, .72, .19], [-.36, .5, .2], [-.18, .84, .12]].flatMap(([x, y, z]) => [dot(h.accent, x, y, z, .065), dot(h.accent, x, y, -z, .065)])];
  if (id === 'aphid') body.push(rod(h.shell, [-.35, .7, .12], [-.55, .95, .16], .04), rod(h.shell, [-.35, .7, -.12], [-.55, .95, -.16], .04));
  body.push(...(COAT[gear.shell]?.() || []));
  const arm = [rod(dk, [0, 0, 0], [.16, -.12, .02], .045), dot(dk, .17, -.13, .02, .062)], foot = [rod(dk, [0, 0, 0], [0, -.15, 0], .055), ball(dk, .05, -.18, 0, .12, .065, .085)];
  const head = [ball(h.shell, 0, 0, 0, .27, .25, .26, { to: b }), ...eyes(.13, .07, .13, .105), ...(SNOUT[gear.snout] || SNOUT.plain)(dk)];
  for (const s of [-1, 1]) head.push(rod(dk, [.08, .18, s * .1], [.02, .42, s * .2], .022), rod(dk, [.02, .42, s * .2], [.17, .52, s * .25], .022), dot(h.accent, .18, .53, s * .25, .052));
  if (id === 'eve') head.push(dot(0xff8fb0, -.1, .23, .12, .09), dot(0xff8fb0, -.1, .23, -.12, .09), dot(0xffd75e, -.1, .27, 0, .06)); if (id === 'nev') head.push(part(CY, 0xffd75e, -.02, .2, 0, { s: [.2, .05, .2] }), part(CO, 0xff7a4f, -.02, .3, 0, { s: [.12, .2, .12] }));
  if (gear.crown) head.push(part(CY, 0xffc02e, -.03, .25, 0, { s: [.21, .09, .21] }), ...[0, 1, 2, 3, 4].map(i => part(CO, 0xffdb63, -.03 + Math.cos(i * 1.257) * .18, .36, Math.sin(i * 1.257) * .18, { s: [.05, .16, .05] })), dot(0xff3f6c, .18, .26, 0, .05));
  return { body: merge(body), head: merge(head), arm: merge(arm), foot: merge(foot) };
}

// ---------- the rest of the garden ----------
const FOE = {
  aphid: () => ({ body: [ball(0x9bd64a, -.1, .36, 0, .34, .3, .3, { to: 0x6fae35 }), ball(0xb4e663, .24, .4, 0, .2, .19, .2), ...eyes(.34, .46, .1, .085), rod(0x6fae35, [-.3, .5, .1], [-.48, .74, .14], .035), rod(0x6fae35, [-.3, .5, -.1], [-.48, .74, -.14], .035), rod(DARK, [.3, .56, .06], [.42, .74, .12], .016), rod(DARK, [.3, .56, -.06], [.42, .74, -.12], .016)], legs: legs(0x5b8f2c, .24, [-.2, .02, .2], .16, .14) }),
  ant: () => ({ body: [ball(0xa8402c, -.34, .4, 0, .27, .23, .23, { to: 0x6d2418 }), ball(0xb84a32, .02, .38, 0, .17, .15, .15), ball(0xc4553a, .34, .46, 0, .22, .2, .22), ...eyes(.44, .53, .11, .08, { brow: true }), rod(DARK, [.44, .62, .08], [.62, .82, .16], .02), rod(DARK, [.44, .62, -.08], [.62, .82, -.16], .02), rod(0xf0d9a0, [.52, .38, .07], [.68, .32, .02], .035, .01), rod(0xf0d9a0, [.52, .38, -.07], [.68, .32, -.02], .035, .01)], legs: legs(0x6d2418, .34, [-.14, .02, .18], .1, .22) }),
  hopper: () => ({ body: [ball(0x79c23c, -.1, .42, 0, .46, .19, .19, { r: [0, 0, .12], to: 0xd3e08a }), ball(0x8cd34c, .36, .54, 0, .19, .21, .18), ...eyes(.42, .64, .11, .085), rod(0x4f8f2a, [-.05, .42, .2], [-.35, .84, .26], .06, .05), rod(0x4f8f2a, [-.35, .84, .26], [-.5, .02, .28], .045, .03), rod(0x4f8f2a, [-.05, .42, -.2], [-.35, .84, -.26], .06, .05), rod(0x4f8f2a, [-.35, .84, -.26], [-.5, .02, -.28], .045, .03), rod(DARK, [.42, .7, .06], [.2, 1.05, .16], .015), rod(DARK, [.42, .7, -.06], [.2, 1.05, -.16], .015)], legs: legs(0x4f8f2a, .32, [.08, .24], .12, .12) }),
  snail: () => ({ body: [ball(0xe8c998, .05, .16, 0, .56, .16, .2), ball(0xe8c998, .44, .4, 0, .15, .26, .15), rod(0xe8c998, [.48, .56, .07], [.58, .84, .1], .035), rod(0xe8c998, [.48, .56, -.07], [.58, .84, -.1], .035), dot(0xffffff, .59, .88, .1, .075), dot(DARK, .645, .89, .11, .042), dot(0xffffff, .59, .88, -.1, .075), dot(DARK, .645, .89, -.11, .042), ball(0xd9764a, -.12, .62, 0, .43, .43, .27, { to: 0x9c4730 }), part(TO, 0xf3b27a, -.12, .62, .2, { s: [.24, .24, .2] }), part(TO, 0xf3b27a, -.12, .62, -.2, { s: [.24, .24, .2] }), dot(0xffd9a8, -.12, .62, .27, .09), part(S2, 0xffe2b8, .28, .55, 0, { s: [.09, .36, .32] })] }),
  wasp: () => ({ body: [ball(0xffc928, -.22, .36, 0, .3, .2, .2, { r: [0, 0, .3] }), part(TO, DARK, -.18, .38, 0, { s: [.185, .185, .12], r: [0, Math.PI / 2, 0] }), part(TO, DARK, -.34, .33, 0, { s: [.15, .15, .1], r: [0, Math.PI / 2, 0] }), part(CO, DARK, -.55, .24, 0, { s: [.05, .22, .05], r: [0, 0, Math.PI / 2 + .3] }), ball(0x3a2a22, .06, .44, 0, .16), ball(0xffd44a, .26, .46, 0, .17), ...eyes(.33, .51, .1, .085, { brow: true }), rod(DARK, [.33, .6, .05], [.5, .74, .1], .016), rod(DARK, [.33, .6, -.05], [.5, .74, -.1], .016)], wings: [.55, .16, .02, .56] }),
  louse: () => ({ body: [...[-.36, -.2, -.02, .16, .32].map((x, i) => ball(i % 2 ? 0x8b95b5 : 0x727ca0, x, .36, 0, .17, .3 - Math.abs(x + .02) * .32, .3 - Math.abs(x + .02) * .25)), ball(0xa9b2cf, .43, .34, 0, .13, .14, .15), ...eyes(.49, .4, .09, .065)], legs: legs(0x4d5474, .2, [-.24, 0, .2], .18, .1), roll: true }),
  puffer: () => ({ body: [part(CY, 0xf4e6cf, 0, .32, 0, { s: [.2, .62, .2], to: 0xd8bf9c }), part(HALF, 0xb04fc4, 0, .58, 0, { s: [.5, .44, .5], to: 0x7a2f96 }), ball(0xe7c8f0, 0, .59, 0, .46, .06, .46), ...[[.2, .92, .2], [-.24, .86, .2], [0, 1.0, -.1], [.33, .78, -.12], [-.05, .84, .4]].map(([x, y, z]) => dot(0xffd1f3, x, y, z, .075)), ...eyes(.14, .4, .1, .07)] }),
  worm: () => ({ body: [...[0, 1, 2, 3, 4, 5].map(i => ball(i % 2 ? 0xe88a8f : 0xf09da0, Math.sin(i * .7) * .07, .1 + i * .2, 0, .23 - i * .01, .15, .23 - i * .01)), ball(0xf7b0ae, .06, 1.24, 0, .23, .21, .23), ...eyes(.2, 1.32, .1, .075), ball(0x7a2f3e, .27, 1.18, 0, .06, .08, .09)] }),
  dangler: () => ({ body: [ball(0x574a86, -.18, .42, 0, .3, .29, .29, { to: 0x382e5e }), ball(0x6c5da3, .16, .4, 0, .2, .19, .2), ...eyes(.27, .46, .09, .085), dot(0xffffff, .3, .57, .05, .035), dot(0xffffff, .3, .57, -.05, .035), part(BX, 0xffffff, -.22, .72, 0, { s: [.14, .04, .14] })], legs: legs(0x382e5e, .38, [-.16, -.02, .1, .22], .15, .34, .035), thread: true }),
  moth: () => ({ body: [ball(0xe7d3b1, -.12, .4, 0, .34, .2, .2, { r: [0, 0, .25], to: 0xb99a70 }), ball(0xfff3dc, .1, .5, 0, .2, .2, .22), ball(0xe7d3b1, .28, .52, 0, .16), ...eyes(.34, .57, .1, .085), ...[-1, 1].flatMap(s => [0, 1, 2].map(i => rod(0xb99a70, [.3 + i * .05, .64 + i * .06, s * .07], [.36 + i * .07, .74 + i * .07, s * (.2 + i * .02)], .02)))], wings: [.75, .42, .06, .5, 0xe9cfa4, .95] }),
  roach: () => ({ body: [ball(0x7c4322, -.12, .26, 0, .5, .15, .28, { to: 0x4c2712 }), ball(0x9a5a30, .3, .28, 0, .2, .13, .22), ball(0x5f3319, .46, .26, 0, .12, .11, .13), ...eyes(.5, .33, .08, .06, { brow: true }), rod(DARK, [.52, .33, .05], [.92, .62, .26], .015), rod(DARK, [.52, .33, -.05], [.92, .62, -.26], .015), rod(0xb9743f, [.2, .4, 0], [-.55, .32, 0], .015)], legs: legs(0x4c2712, .2, [-.24, 0, .24], .2, .22) }),
  guard: () => ({ body: [ball(0x3f7a72, -.1, .56, 0, .34, .46, .33, { to: 0x25504c }), ball(0x5aa093, .1, .98, 0, .22, .19, .22), ...eyes(.2, 1.02, .1, .075, { brow: true }), part(HALF, 0xc9d3e0, .07, 1.08, 0, { s: [.25, .19, .25] }), part(CO, 0xd8464f, .02, 1.38, 0, { s: [.07, .26, .07] })], legs: legs(0x25504c, .26, [-.14, .1], .15, .1, .06), extra: [part(CY, 0xd9a441, 0, 0, 0, { s: [.46, .07, .46], r: [0, 0, Math.PI / 2] }), part(CY, 0xb23a3a, .03, 0, 0, { s: [.36, .05, .36], r: [0, 0, Math.PI / 2] }), dot(0xffe08a, .07, 0, 0, .13)], extraAt: [.48, .6, 0] }),
  mite: () => ({ body: [ball(0xe0402f, 0, .3, 0, .27, .25, .26, { to: 0x9c2018 }), ...eyes(.17, .36, .1, .08), rod(0x7a5230, [-.04, .52, 0], [-.1, .72, 0], .025), dot(0xffd24a, -.11, .75, 0, .055)], legs: legs(0x7a1a12, .16, [-.12, .02, .15], .16, .12, .035) }),
  firefly: () => ({ body: [ball(0x3f3560, 0, .44, 0, .28, .17, .18), ball(0xd2503c, .26, .48, 0, .16, .15, .17), ...eyes(.33, .53, .09, .08), rod(DARK, [.33, .62, .05], [.46, .8, .12], .016), rod(DARK, [.33, .62, -.05], [.46, .8, -.12], .016)], wings: [.55, .2, 0, .56], glow: [part(S, 0xf4ff8a, 0, 0, 0, { s: [.25, .2, .2] })], glowAt: [-.32, .4, 0] }),
  stag: () => ({ body: [ball(0x33284f, -.22, .58, 0, .56, .46, .46, { to: 0x1b1530 }), ball(0x463768, .32, .56, 0, .3, .32, .38), ball(0x33284f, .6, .52, 0, .2, .2, .28), ...eyes(.72, .6, .18, .075, { brow: true }), ...[-1, 1].flatMap(s => [rod(0xa2652f, [.7, .52, s * .14], [1.02, .72, s * .32], .085, .07), rod(0xb97a3d, [1.02, .72, s * .32], [1.36, .8, s * .1], .07, .02), rod(0xb97a3d, [1.12, .74, s * .26], [1.2, .92, s * .16], .04, .01)])], legs: legs(0x1b1530, .38, [-.42, -.08, .26], .34, .26, .075) }),
  mozzie: () => ({ body: [ball(0x8a5fa8, -.16, .4, 0, .27, .12, .12, { r: [0, 0, .5] }), ball(0x6d4788, .06, .5, 0, .15), ball(0x8a5fa8, .22, .52, 0, .13), ...eyes(.27, .57, .08, .075), rod(0xd9c6e8, [.3, .48, 0], [.66, .3, 0], .025, .006)], legs: legs(0x4f3366, .36, [-.06, .05, .16], .06, .22, .018), wings: [.5, .13, 0, .62] }),
  slug: () => ({ body: [ball(0xc98f3a, -.25, .62, 0, 1.25, .66, .82, { to: 0x8a5a22 }), ball(0xd9a24a, .72, .92, 0, .62, .84, .7, { to: 0xa8702c }), ball(0xf0cf8e, .95, .72, 0, .46, .55, .52), rod(0xd9a24a, [.85, 1.5, .25], [1.05, 2.05, .38], .1, .08), rod(0xd9a24a, [.85, 1.5, -.25], [1.05, 2.05, -.38], .1, .08), ...eyes(1.06, 2.12, .38, .21, { brow: true }), ball(0x6b2f26, 1.34, .86, 0, .12, .1, .3), ...[[-.9, 1.05, .3], [-.4, 1.22, .35], [.1, 1.2, .5], [-.7, .9, .65], [-.2, .95, .75]].flatMap(([x, y, z]) => [dot(0x9c6826, x, y, z, .13), dot(0x9c6826, x - .1, y, -z, .13)]), part(CY, 0x9aa5b4, -.35, 1.22, 0, { s: [.4, .16, .4] }), part(HALF, 0x7f8a9b, -.35, 1.28, 0, { s: [.36, .3, .36] })] }),
  spider: () => ({ body: [ball(0x35264f, -.62, .86, 0, .86, .78, .78, { to: 0x1d1430 }), ball(0x4a3569, .28, .72, 0, .46, .42, .46), ...eyes(.56, .86, .19, .16), ...eyes(.48, 1.1, .1, .08), ...eyes(.42, 1.04, .34, .07), part(CO, 0xf3ead8, .7, .44, .13, { s: [.06, .26, .06], r: [0, 0, Math.PI] }), part(CO, 0xf3ead8, .7, .44, -.13, { s: [.06, .26, .06], r: [0, 0, Math.PI] }), ...[0, 1, 2].map(i => part(BX, 0xff5c8a, -.62 - i * .02, 1.6 - i * .05, 0, { s: [.4 - i * .1, .06, .4 - i * .1], r: [0, .78, .1] })), part(CY, 0xd8b45a, .3, 1.16, 0, { s: [.32, .05, .32] }), part(CY, 0xc39a3e, .28, 1.3, 0, { s: [.2, .26, .2] })], legs: legs(0x1d1430, .9, [-.2, .05, .3, .5], .36, .9, .07), thread: true }),
  mantis: () => ({ body: [ball(0x8fbf3f, -.55, .95, 0, .78, .24, .26, { r: [0, 0, .32], to: 0x5f8a26 }), rod(0x9fce4d, [-.05, 1.05, 0], [.28, 1.85, 0], .15, .1), ball(0xb3de62, .4, 2.05, 0, .24, .19, .3), ...eyes(.46, 2.14, .24, .14, { white: 0xffe08a, brow: true }), rod(DARK, [.46, 2.22, .08], [.75, 2.6, .2], .016), rod(DARK, [.46, 2.22, -.08], [.75, 2.6, -.2], .016), part(BX, 0xf4f1e6, .12, 1.52, 0, { s: [.3, .1, .3], r: [0, 0, -.35] })], legs: legs(0x5f8a26, .95, [-.45, -.1], .16, .5, .05), extra: [rod(0x7fb038, [0, 0, .16], [.42, -.28, .2], .07, .06), rod(0x7fb038, [0, 0, -.16], [.42, -.28, -.2], .07, .06), rod(0xc6e87a, [.42, -.28, .2], [.8, .32, .18], .075, .015), rod(0xc6e87a, [.42, -.28, -.2], [.8, .32, -.18], .075, .015)], extraAt: [.25, 1.62, 0] }),
};

const cache = new Map();
const shellMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .38, metalness: .05 });
const wingMat = new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: .55, roughness: .2, side: THREE.DoubleSide, depthWrite: false });
const glowMat = new THREE.MeshBasicMaterial({ vertexColors: true });
function mesh(geo, mat, shadow = true) { const m = new THREE.Mesh(geo, mat); m.castShadow = shadow; return m; }

/** Make a creature. Its parts hang off userData so view.js can move them. */
export function creature(id, gear = {}) {
  const mat = shellMat.clone(), g = new THREE.Group(), u = g.userData; u.mat = mat; u.id = id;
  if (HEROES[id]) {
    const key = id + (gear.snout || '') + (gear.shell || '') + (gear.crown ? 'c' : ''); if (!cache.has(key)) cache.set(key, weevil(id, gear)); const w = cache.get(key);
    u.rig = new THREE.Group(); u.body = mesh(w.body, mat); u.head = mesh(w.head, mat); u.head.position.set(.14, .98, 0); u.arms = [-1, 1].map(s => { const a = mesh(w.arm, mat); a.position.set(.12, .6, s * .3); return a; }); u.feet = [-1, 1].map(s => { const f = mesh(w.foot, mat); f.position.set(0, .23, s * .15); return f; }); u.rig.add(u.body, u.head, ...u.arms); g.add(u.rig, ...u.feet); u.weevil = true; return g;
  }
  if (!cache.has(id)) { const d = FOE[id](); cache.set(id, { body: merge(d.body), legs: d.legs, wing: d.wings && wingGeo(d.wings[0], d.wings[1], d.wings[4]), wings: d.wings, extra: d.extra && merge(d.extra), extraAt: d.extraAt, glow: d.glow && merge(d.glow), glowAt: d.glowAt, thread: d.thread }); }
  const c = cache.get(id); u.rig = new THREE.Group(); u.body = mesh(c.body, mat); u.rig.add(u.body); g.add(u.rig);
  if (c.legs) { u.legs = c.legs.map(l => mesh(l, mat)); u.rig.add(...u.legs); }
  if (c.wing) { const wm = c.wings[5] ? wingMat.clone() : wingMat; if (c.wings[5]) wm.opacity = c.wings[5]; u.wings = [-1, 1].map(s => { const h = new THREE.Group(), w = mesh(c.wing, wm, false); w.rotation.y = s * -.7; h.add(w); h.position.set(c.wings[2], c.wings[3], s * .06); h.userData.s = s; return h; }); u.rig.add(...u.wings); }
  if (c.extra) { u.extra = mesh(c.extra, mat); u.extra.position.set(...c.extraAt); u.rig.add(u.extra); }
  if (c.glow) { u.glow = mesh(c.glow, glowMat, false); u.glow.position.set(...c.glowAt); u.rig.add(u.glow); }
  if (c.thread) { u.thread = mesh(part(CY, 0xffffff, 0, .5, 0, { s: [.018, 1, .018] }), glowMat, false); g.add(u.thread); }
  return g;
}
export { shellMat };
