// Every creature, built from a few simple shapes with painted corners. They all face right (+x).
// The ids are from an earlier insect theme; data.js has the names people see.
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

/** Four or more legs in two sets, for beasts that trot. */
function legs(c, y, xs, z, out, r = .045) {
  const sets = [[], []]; xs.forEach((x, i) => { for (const s of [-1, 1]) { const set = sets[(i + (s > 0 ? 1 : 0)) % 2], lean = (i - (xs.length - 1) / 2) * -.12; set.push(rod(c, [x, y, s * z], [x - lean, y * .95 + .08, s * (z + out)], r, r), rod(c, [x - lean, y * .95 + .08, s * (z + out)], [x - lean * 1.8, 0, s * (z + out * 1.35)], r, r * .7)); } });
  return sets.map(s => merge(s));
}
/** Two boots. */
const boots = (c, y, z, r = .09, leg = c) => [-1, 1].map(s => merge([rod(leg, [0, y, s * z], [0, r, s * z], r * .75), ball(c, r * .5, r * .75, s * z, r * 1.6, r * .85, r * 1.05)]));
const wingGeo = (len, w, c = 0xffffff) => part(S2, c, -len * .5, 0, 0, { s: [len * .62, .02, w] });
const horn = (c, x, y, z, s, r) => part(CO, c, x, y, z, { s, r });
const box = (c, x, y, z, w, h, d, o = {}) => part(BX, c, x, y, z, { ...o, s: [w, h, d] });

// ---------- weapons: held at the origin, pointing right ----------
const STEEL = 0xdfe8f5, STEEL2 = 0x9fb0cc, WOOD = 0x9a6236, GOLD = 0xffc93d;
const WEAPON = {
  plain: () => [rod(WOOD, [-.1, 0, 0], [.1, 0, 0], .04), box(GOLD, .13, 0, 0, .06, .26, .1), box(STEEL, .46, 0, 0, .62, .11, .045), horn(STEEL, .82, 0, 0, [.056, .13, .03], [0, 0, -Math.PI / 2])],
  needle: () => [rod(0x5c2a4a, [-.1, 0, 0], [.1, 0, 0], .035), part(HALF, GOLD, .12, 0, 0, { s: [.13, .1, .13], r: [0, 0, Math.PI / 2] }), rod(STEEL, [.12, 0, 0], [1.08, 0, 0], .032, .008)],
  hammer: () => [rod(WOOD, [-.16, 0, 0], [.66, 0, 0], .045), box(STEEL2, .76, 0, 0, .32, .56, .32), box(GOLD, .76, 0, 0, .34, .1, .34), box(STEEL, .76, .3, 0, .36, .08, .36), box(STEEL, .76, -.3, 0, .36, .08, .36)],
  fork: () => [rod(WOOD, [-.3, 0, 0], [.72, 0, 0], .035), box(GOLD, .74, 0, 0, .07, .42, .08), ...[-.18, 0, .18].map(y => horn(STEEL, .95, y, 0, [.05, y ? .34 : .46, .05], [0, 0, -Math.PI / 2]))],
  trumpet: () => [rod(0x6b3f8f, [-.08, 0, 0], [.5, .02, 0], .035, .025), part(S2, 0xffe27a, .58, .02, 0, { s: .1 }), ...[0, 1, 2, 3].map(i => horn(0xfff6c0, .58 + Math.cos(i * 1.571) * .13, .02 + Math.sin(i * 1.571) * .13, 0, [.045, .14, .045], [0, 0, i * 1.571 - 1.571]))],
  screw: () => [rod(0x7a4a2a, [-.4, 0, 0], [.74, 0, 0], .042), part(TO, GOLD, .84, 0, 0, { s: [.15, .15, .14] }), ball(0xc46bff, .84, 0, 0, .11)],
  golden: () => [rod(0x8a2440, [-.1, 0, 0], [.1, 0, 0], .045), box(0xfff0b0, .14, 0, 0, .08, .34, .12), box(GOLD, .5, 0, 0, .68, .15, .06), box(0xfff0b0, .5, 0, 0, .6, .045, .07), horn(GOLD, .9, 0, 0, [.076, .17, .04], [0, 0, -Math.PI / 2]), dot(0xff3f6c, .14, 0, .06, .05)],
};
/** What you wear, over the tunic. */
const COAT = {
  plain: () => ({}), leaf: () => ({ cape: 0x49b04a }), royal: () => ({ cape: 0x8a3fc4, trim: true }),
  acorn: () => ({ head: [part(HALF, STEEL2, -.01, .06, 0, { s: [.36, .34, .36] }), box(STEEL, .1, .2, 0, .42, .06, .07), box(STEEL2, .33, .02, 0, .05, .22, .06), horn(0xe8452c, -.05, .5, 0, [.07, .26, .07])], plate: STEEL2 }),
  bottle: () => ({ body: [box(0x8a5a2f, -.36, .58, 0, .24, .34, .38), box(0x6f4422, -.36, .76, 0, .27, .08, .4), ball(0x5cc8ff, -.36, .86, .1, .08, .12, .08)] }),
  dung: () => ({ body: [ball(0xc99a4a, -.38, .5, 0, .24, .27, .26), ball(GOLD, -.38, .76, 0, .13, .06, .14), dot(GOLD, -.2, .78, .16, .05)] }),
  thorn: () => ({ plate: 0x59627a, body: [-1, 1].flatMap(s => [ball(0x59627a, 0, .74, s * .27, .14), horn(STEEL, 0, .9, s * .32, [.05, .2, .05], [s * .4, 0, 0])]) }),
};
const crown = (y, r = .24) => [part(CY, GOLD, -.02, y, 0, { s: [r, .1, r] }), ...[0, 1, 2, 3, 4, 5].map(i => horn(0xffe27a, -.02 + Math.cos(i * 1.047) * r * .88, y + .11, Math.sin(i * 1.047) * r * .88, [.05, .16, .05])), dot(0xff3f6c, r - .02, y, 0, .055)];
const face = (skin, o = {}) => [ball(skin, 0, 0, 0, .3, .29, .28), ...[-1, 1].flatMap(s => [box(DARK, .27, .0, s * .11, .05, .13, .075), box(0xffffff, .295, .035, s * .1, .02, .045, .035)]), box(DARK, .28, -.13, 0, .03, .03, .1), ...(o.ears ? [-1, 1].map(s => horn(skin, -.02, .03, s * .4, [.1, .32, .07], [s * 1.35, 0, 0])) : [-1, 1].map(s => dot(skin, -.02, -.01, s * .28, .07)))];

/** The twins. `gear` shows: the sword you see is the sword you bought. */
function person(id, gear = {}) {
  const h = HEROES[id], k = COAT[gear.shell]?.() || {}, dk = h.dark, tunic = k.plate || h.main;
  const body = [part(CY, tunic, 0, .52, 0, { s: [.22, .4, .24], to: k.plate ? 0x6d7a94 : dk }), part(CO, h.main, 0, .42, 0, { s: [.32, .42, .31], to: dk }), part(CY, WOOD, 0, .43, 0, { s: [.245, .07, .26] }), box(GOLD, .235, .43, 0, .05, .1, .11), ball(k.trim ? GOLD : h.trim, 0, .72, 0, .2, .06, .22), ...(k.body || [])];
  if (k.cape || id === 'eve') { const c = k.cape || dk; body.push(box(c, -.3, .47, 0, .06, .56, .5, { r: [0, 0, -.22], to: new THREE.Color(c).multiplyScalar(.6).getHex() })); }
  const head = face(h.skin, { ears: id === 'minion' });
  if (id === 'eve') { head.push(part(HALF, h.hair, -.05, .02, 0, { s: [.345, .34, .335], r: [0, 0, .3] }), box(h.hair, .2, .2, 0, .16, .1, .42), ball(h.hair, -.36, .1, 0, .16, .13, .13), rod(h.hair, [-.4, .1, 0], [-.6, -.34, 0], .12, .03), box(h.trim, -.02, .22, 0, .5, .06, .6, { r: [0, 0, .12] })); }
  if (id === 'nev') { head.push(part(HALF, h.hair, -.06, -.02, 0, { s: [.33, .3, .32], r: [0, 0, .45] }), box(h.hair, .24, -.2, 0, .1, .12, .16)); if (!k.head) head.push(part(CY, h.main, -.02, .2, 0, { s: [.5, .05, .5] }), part(CO, h.main, -.07, .5, 0, { s: [.32, .62, .32], r: [0, 0, .16], to: dk }), part(CY, h.trim, -.03, .26, 0, { s: [.315, .07, .315] }), dot(h.trim, -.12, .8, 0, .06)); }
  if (id === 'minion') head.push(horn(h.skin, .34, -.03, 0, [.07, .2, .07], [0, 0, -1.7]), box(0xffffff, .29, -.16, .06, .03, .07, .04));
  if (k.head && !gear.crown) head.push(...k.head); if (gear.crown) head.push(...crown(id === 'nev' ? .24 : .3, id === 'nev' ? .3 : .24));
  const sleeve = k.plate || h.main, arm = held => [rod(sleeve, [0, 0, 0], [.13, -.13, 0], .075, .065), ball(h.skin, .17, -.17, 0, .075), ...(held ? held.map(g => { g.translate(.19, -.17, 0); return g; }) : [])], foot = [rod(dk, [0, 0, 0], [0, -.14, 0], .07), ball(0x5a3a26, .045, -.17, 0, .13, .075, .09)];
  return { body: merge(body), head: merge(head), arm: merge(arm()), sword: merge(arm((WEAPON[gear.snout] || WEAPON.plain)())), foot: merge(foot) };
}

// ---------- everyone else ----------
const GOB = 0x86c04a, ORC = 0x5f8f5a;
const FOE = {
  aphid: () => ({ body: [part(CO, 0x8a5a2f, 0, .3, 0, { s: [.24, .42, .22], to: 0x5f3b1d }), ...face(GOB, { ears: true }).map(g => { g.translate(.04, .58, 0); return g; }), horn(GOB, .38, .54, 0, [.06, .18, .06], [0, 0, -1.7]), rod(WOOD, [.2, .28, .24], [.5, .5, .24], .035, .07)], legs: boots(0x5f3b1d, .16, .11, .075, GOB), biped: true }),
  ant: () => ({ body: [ball(0x6d4a34, -.04, .42, 0, .34, .3, .32, { to: 0x40291c }), box(STEEL2, .02, .56, 0, .5, .14, .56), ball(ORC, .26, .62, 0, .24, .22, .23), ...eyes(.38, .68, .1, .055, { white: 0xffe14d, brow: true }), ...[-1, 1].flatMap(s => [horn(0xfff3d6, .42, .56, s * .1, [.035, .14, .035]), horn(0xf0e2c0, .3, .84, s * .2, [.06, .3, .06], [s * .5, 0, -.5])])], legs: boots(0x40291c, .2, .15, .1, ORC), biped: true }),
  hopper: () => ({ body: [ball(0x4fc9e8, 0, .32, 0, .44, .34, .4, { to: 0x1f7fc4 }), ball(0xc9f6ff, -.12, .5, .16, .1, .06, .07), ...[-1, 1].flatMap(s => [box(DARK, .38, .38, s * .13, .06, .14, .08), box(0xffffff, .41, .42, s * .12, .02, .05, .04)]), box(DARK, .42, .24, 0, .04, .04, .14)] }),
  snail: () => ({ body: [ball(0x8fc46a, .1, .3, 0, .46, .2, .3), ball(0x9fd47a, -.42, .42, 0, .18), part(HALF, 0xc98a4b, .06, .34, 0, { s: [.52, .5, .44], to: 0x7a4a26 }), ...[[.2, .74, 0], [-.1, .76, .1], [.34, .56, .2], [.34, .56, -.2]].map(([x, y, z]) => horn(0xf3e2b8, x, y, z, [.08, .2, .08], [z * 2, 0, -x])), ball(0x9fd47a, .52, .4, 0, .19, .17, .18), ...eyes(.6, .47, .1, .06), box(STEEL2, .66, .3, 0, .06, .36, .5), box(GOLD, .69, .3, 0, .04, .1, .52)], legs: legs(0x6fa04f, .2, [-.2, .28], .22, .06, .08) }),
  wasp: () => ({ body: [ball(0x6a4a9c, 0, .38, 0, .24, .24, .23, { to: 0x3d2a66 }), ...[-1, 1].map(s => horn(0x6a4a9c, .02, .66, s * .13, [.09, .24, .07], [s * .25, 0, 0])), ...eyes(.16, .44, .09, .07, { white: 0xffe14d }), ...[-1, 1].map(s => horn(0xffffff, .22, .25, s * .06, [.025, .1, .025], [Math.PI, 0, 0]))], wings: [.75, .26, 0, .44, 0x8a63c4, 1] }),
  fairy: () => ({ body: [part(CO, 0xff8fd0, 0, .3, 0, { s: [.19, .4, .19], to: 0xc44f9c }), ball(0xffdcb8, .02, .58, 0, .18), part(HALF, 0xffe27a, -.03, .6, 0, { s: [.2, .19, .2], r: [0, 0, .3] }), box(DARK, .18, .58, .06, .03, .08, .04), box(DARK, .18, .58, -.06, .03, .08, .04), rod(0xffffff, [.12, .36, .1], [.44, .5, .1], .018), dot(0xffe14d, .46, .51, .1, .06)], wings: [.55, .2, -.05, .45, 0xc9f6ff, .8] }),
  louse: () => ({ body: [ball(0x9a93a8, 0, .4, 0, .42, .4, .4, { to: 0x5f586e }), box(0xb5afc2, .14, .66, .08, .36, .22, .36, { r: [.3, .4, .2] }), box(0x837b93, -.2, .3, -.1, .4, .36, .5, { r: [.2, .3, .5] }), box(0x6fae4f, -.08, .78, 0, .3, .07, .3), box(DARK, .37, .46, .12, .1, .1, .1), box(DARK, .37, .46, -.12, .1, .1, .1), box(0xffb35c, .41, .46, .12, .04, .06, .06), box(0xffb35c, .41, .46, -.12, .04, .06, .06)], legs: boots(0x5f586e, .14, .16, .11), roll: true }),
  puffer: () => ({ body: [part(CY, 0xf4e6cf, 0, .32, 0, { s: [.22, .62, .22], to: 0xd8bf9c }), part(HALF, 0xc4427a, 0, .56, 0, { s: [.54, .48, .54], to: 0x7a2458 }), ball(0xf0c8dc, 0, .57, 0, .5, .06, .5), ...[[.24, .92, .2], [-.24, .88, .2], [0, 1.02, -.1], [.36, .76, -.12], [-.05, .84, .44]].map(([x, y, z]) => dot(0xffffff, x, y, z, .085)), box(DARK, .2, .4, .09, .05, .12, .06), box(DARK, .2, .4, -.09, .05, .12, .06), box(DARK, .21, .24, 0, .04, .05, .16)] }),
  worm: () => ({ body: [rod(0xf3ead8, [0, 0, 0], [0, .62, 0], .06), ...[.3, .43, .56].map((y, i) => part(TO, 0xf3ead8, 0, y, 0, { s: [.13 + i * .03, .13 + i * .03, .12], r: [Math.PI / 2, 0, 0] })), ball(0xfff8e8, .04, .92, 0, .27, .26, .25), box(0xf3ead8, .14, .7, 0, .22, .12, .24), box(DARK, .27, .92, .1, .08, .14, .11), box(DARK, .27, .92, -.1, .08, .14, .11), dot(0xff5c4d, .31, .92, .1, .035), dot(0xff5c4d, .31, .92, -.1, .035), rod(0xf3ead8, [0, .6, .2], [.34, .5, .24], .045), rod(0xf3ead8, [0, .6, -.2], [.3, .66, -.24], .045), rod(STEEL2, [.3, .4, .24], [.62, 1.02, .24], .05, .02), part(HALF, 0x7a5a3a, 0, 1.0, 0, { s: [.3, .22, .28] })] }),
  dangler: () => ({ body: [ball(0x574a86, -.18, .42, 0, .3, .29, .29, { to: 0x382e5e }), ball(0x6c5da3, .16, .4, 0, .2, .19, .2), ...eyes(.27, .46, .09, .085, { white: 0xff7a7a }), box(0xffffff, -.22, .72, 0, .14, .04, .14)], legs: legs(0x382e5e, .38, [-.16, -.02, .1, .22], .15, .34, .035), thread: true }),
  moth: () => ({ body: [rod(WOOD, [-.6, .22, 0], [.62, .3, 0], .035), horn(0xe0b04a, -.74, .21, 0, [.13, .36, .13], [0, 0, -1.55]), part(CO, 0x4a3569, -.02, .44, 0, { s: [.26, .5, .24], to: 0x2a1c44 }), ball(0x9fd47a, .06, .72, 0, .19), horn(0x9fd47a, .27, .69, 0, [.045, .18, .045], [0, 0, -1.75]), box(DARK, .22, .76, .07, .04, .07, .05), box(DARK, .22, .76, -.07, .04, .07, .05), part(CY, 0x4a3569, .02, .86, 0, { s: [.34, .04, .34] }), part(CO, 0x4a3569, -.03, 1.08, 0, { s: [.2, .46, .2], r: [0, 0, .2] }), part(CY, 0xff7ac0, .02, .9, 0, { s: [.205, .06, .205] })] }),
  roach: () => ({ body: [ball(0x6d7896, -.12, .42, 0, .46, .19, .2, { to: 0x3f4763 }), ball(0x8994b3, .2, .48, 0, .22, .24, .24), ball(0x8994b3, .46, .56, 0, .18, .16, .16), box(0x6d7896, .64, .5, 0, .22, .1, .13), dot(DARK, .76, .53, 0, .045), ...[-1, 1].flatMap(s => [horn(0x6d7896, .42, .76, s * .1, [.06, .18, .05]), box(0xffe14d, .6, .62, s * .09, .05, .05, .04), horn(0xffffff, .68, .42, s * .04, [.02, .08, .02], [Math.PI, 0, 0])]), rod(0x6d7896, [-.5, .48, 0], [-.82, .72, 0], .08, .02)], legs: legs(0x3f4763, .36, [-.34, .22], .1, .03, .055) }),
  guard: () => ({ body: [part(CY, STEEL2, 0, .48, 0, { s: [.27, .44, .28], to: 0x5f6d8a }), part(CO, 0x9c2f3f, 0, .36, 0, { s: [.34, .34, .33], to: 0x5c1a28 }), ball(STEEL, 0, .94, 0, .27, .28, .26, { to: STEEL2 }), box(DARK, .22, .95, 0, .12, .07, .34), box(STEEL, .26, .84, 0, .07, .16, .05), horn(0xe8452c, -.06, 1.28, 0, [.08, .3, .08], [0, 0, .3]), rod(STEEL, [.1, .5, .32], [.66, .8, .32], .04, .015)], legs: boots(0x5f6d8a, .2, .13, .1), biped: true, extra: [box(0x3b63d8, 0, 0, 0, .09, .66, .56), box(GOLD, .02, 0, 0, .08, .1, .58), box(GOLD, .02, 0, 0, .08, .68, .1), dot(0xffe08a, .07, 0, 0, .1)], extraAt: [.48, .56, 0] }),
  mite: () => ({ body: [ball(0x3a3550, 0, .34, 0, .28, .28, .28, { to: 0x1b1530 }), part(CY, 0x8a86a0, 0, .62, 0, { s: [.09, .08, .09] }), rod(0xd9b27a, [0, .64, 0], [-.12, .82, 0], .025), dot(0xffb02e, -.13, .85, 0, .07), box(0xffffff, .25, .38, .09, .05, .11, .07), box(0xffffff, .25, .38, -.09, .05, .11, .07), box(0xff4d3d, .28, .37, .085, .02, .06, .04), box(0xff4d3d, .28, .37, -.085, .02, .06, .04)], legs: boots(0xe8452c, .1, .11, .07), biped: true }),
  firefly: () => ({ body: [ball(0xfff3ea, 0, .44, 0, .34, .34, .34, { to: 0xe0a8b0 }), ...[0, 1, 2, 3, 4].map(i => rod(0xc4425c, [-.2, .44, 0], [-.52, .44 + Math.sin(i * 1.257) * .34, Math.cos(i * 1.257) * .3], .05, .015)), part(HALF, 0xc4425c, -.02, .48, 0, { s: [.36, .35, .36], r: [0, 0, .5] })], glow: [part(CY, 0x7dff9a, 0, 0, 0, { s: [.17, .05, .17], r: [0, 0, Math.PI / 2] }), part(CY, DARK, .03, 0, 0, { s: [.075, .05, .075], r: [0, 0, Math.PI / 2] })], glowAt: [.32, .42, 0] }),
  stag: () => ({ body: [part(CY, 0x9c4f2e, -.05, .68, 0, { s: [.42, .62, .44], to: 0x5f2c1c }), ball(0xb5603a, 0, .92, 0, .46, .3, .5), part(CO, 0x5c3a7a, -.04, .4, 0, { s: [.48, .42, .48], to: 0x3a2250 }), ball(0x8a4428, .4, 1.06, 0, .28, .27, .26), box(0xd99a6c, .64, .97, 0, .18, .2, .26), part(TO, GOLD, .75, .88, 0, { s: [.07, .07, .06], r: [0, Math.PI / 2, 0] }), box(0xffe14d, .6, 1.14, .13, .05, .06, .07), box(0xffe14d, .6, 1.14, -.13, .05, .06, .07), ...[-1, 1].flatMap(s => [rod(0xf3e2b8, [.36, 1.2, s * .2], [.42, 1.32, s * .5], .08, .06), rod(0xf3e2b8, [.42, 1.32, s * .5], [.64, 1.62, s * .54], .06, .01)]), rod(WOOD, [.3, .4, .5], [.9, 1.3, .5], .05), part(CY, STEEL2, .86, 1.24, .5, { s: [.3, .06, .3], r: [Math.PI / 2, 0, 0] })], legs: boots(0x2a1b2e, .3, .22, .14, 0x5f2c1c), biped: true }),
  mozzie: () => ({ body: [ball(0xe9f0ff, 0, .5, 0, .28, .28, .27), part(CO, 0xe9f0ff, 0, .3, 0, { s: [.3, .5, .29], r: [Math.PI, 0, 0], to: 0x9fb8f0 }), part(CY, 0xe9f0ff, 0, .38, 0, { s: [.28, .3, .27], to: 0xb9cbf5 }), ...[-1, 1].flatMap(s => [box(DARK, .25, .54, s * .1, .05, .13, .08), ball(0xe9f0ff, .16, .36, s * .28, .1, .07, .07)]), ball(DARK, .27, .38, 0, .04, .08, .07)] }),
  slug: () => ({ body: [ball(0x5fd06a, 0, .86, 0, 1.3, .92, 1.0, { to: 0x1f7f4f }), ball(0x7fe084, .1, 1.3, 0, .9, .6, .75), ball(0xd9ffd6, -.35, 1.6, .4, .24, .13, .16), ...[-1, 1].flatMap(s => [box(DARK, 1.1, 1.18, s * .34, .16, .34, .2), box(0xffffff, 1.18, 1.27, s * .32, .05, .11, .09), box(DARK, 1.06, 1.46, s * .34, .16, .08, .32, { r: [s * -.3, 0, 0] })]), box(DARK, 1.24, .82, 0, .12, .16, .6), ...[-.18, 0, .18].map(z => horn(0xffffff, 1.28, .85, z, [.05, .11, .05], [Math.PI, 0, 0])), ...crown(1.94, .46), ...[[-.6, .7, .7], [-.2, .5, .85], [-.8, 1, -.2]].map(([x, y, z]) => ball(0xb5f7a8, x, y, z, .12))] }),
  spider: () => ({ body: [ball(0x35264f, -.62, .86, 0, .86, .78, .78, { to: 0x1d1430 }), ball(0x4a3569, .28, .72, 0, .46, .42, .46), ...eyes(.56, .86, .19, .16, { white: 0xff6a6a }), ...eyes(.48, 1.1, .1, .08, { white: 0xff6a6a }), ...eyes(.42, 1.04, .34, .07, { white: 0xff6a6a }), ...[-1, 1].map(s => horn(0xf3ead8, .7, .44, s * .13, [.06, .26, .06], [0, 0, Math.PI])), box(0xf3ead8, -.62, 1.5, 0, .3, .26, .3), box(DARK, -.46, 1.52, .08, .04, .1, .08), box(DARK, -.46, 1.52, -.08, .04, .1, .08), part(CY, 0xd8b45a, .3, 1.16, 0, { s: [.32, .05, .32] }), part(CY, 0xc39a3e, .28, 1.3, 0, { s: [.2, .26, .2] })], legs: legs(0x1d1430, .9, [-.2, .05, .3, .5], .36, .9, .07), thread: true }),
  mantis: () => ({ body: [part(CY, 0x4a4560, 0, 1.12, 0, { s: [.4, .8, .42], to: 0x262238 }), part(CO, 0x9c2434, 0, .86, 0, { s: [.56, .8, .54], to: 0x5c1220 }), box(0x9c2434, -.46, 1.1, 0, .08, 1.3, .9, { r: [0, 0, -.18], to: 0x4a0f1c }), ...[-1, 1].flatMap(s => [ball(0x6d6788, 0, 1.52, s * .46, .24), horn(STEEL, 0, 1.76, s * .56, [.07, .28, .07], [s * .5, 0, 0])]), ball(0x6d6788, .04, 1.88, 0, .3, .32, .28), box(DARK, .28, 1.9, 0, .14, .09, .4), box(0xff4d3d, .33, 1.9, .1, .06, .06, .09), box(0xff4d3d, .33, 1.9, -.1, .06, .06, .09), ...[-1, 1].map(s => rod(0xf3e2b8, [0, 2.06, s * .22], [.12, 2.42, s * .46], .08, .015)), rod(0x4a4560, [.05, 1.45, -.46], [.4, 1.1, -.4], .1)], legs: boots(0x262238, .5, .2, .16), biped: true, extra: [rod(0x4a4560, [-.2, .1, .2], [.2, -.2, .16], .11), rod(0x5c1220, [.1, -.3, .16], [.34, .02, .16], .05), box(GOLD, .37, .06, .16, .4, .1, .16, { r: [0, 0, .92] }), box(STEEL, .78, .62, .16, 1.4, .2, .06, { r: [0, 0, .92] }), box(0xffffff, .78, .62, .16, 1.36, .05, .075, { r: [0, 0, .92] })], extraAt: [.25, 1.42, .3] }),
};

const cache = new Map();
const steps = new THREE.DataTexture(new Uint8Array([105, 165, 225, 255]), 4, 1, THREE.RedFormat); steps.minFilter = steps.magFilter = THREE.NearestFilter; steps.needsUpdate = true;
export const toon = () => new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: steps });
const shellMat = toon(), inkMat = new THREE.MeshBasicMaterial({ color: 0x1e1028, side: THREE.BackSide }); inkMat.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * .038;'); };
/** A dark line round a mesh, like the edge of a sprite. */
export function ink(m) { const o = new THREE.Mesh(m.geometry, inkMat); o.userData.ink = true; m.add(o); return m; }
const wingMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .8, side: THREE.DoubleSide });
const glowMat = new THREE.MeshBasicMaterial({ vertexColors: true });
function mesh(geo, mat, shadow = true) { const m = new THREE.Mesh(geo, mat); m.castShadow = shadow; return shadow ? ink(m) : m; }

/** Make a creature. Its parts hang off userData so view.js can move them. */
export function creature(id, gear = {}) {
  const mat = shellMat.clone(), g = new THREE.Group(), u = g.userData; u.mat = mat; u.id = id;
  if (HEROES[id]) {
    const key = id + (gear.snout || '') + (gear.shell || '') + (gear.crown ? 'c' : ''); if (!cache.has(key)) cache.set(key, person(id, gear)); const w = cache.get(key);
    u.rig = new THREE.Group(); u.body = mesh(w.body, mat); u.head = mesh(w.head, mat); u.head.position.set(.02, 1.02, 0); u.arms = [-1, 1].map(s => { const a = mesh(s > 0 ? w.sword : w.arm, mat); a.position.set(.04, .66, s * .27); return a; }); u.feet = [-1, 1].map(s => { const f = mesh(w.foot, mat); f.position.set(0, .23, s * .13); return f; }); u.rig.add(u.body, u.head, ...u.arms); g.add(u.rig, ...u.feet); u.person = true; return g;
  }
  if (!cache.has(id)) { const d = FOE[id](); cache.set(id, { body: merge(d.body), legs: d.legs, biped: d.biped, wing: d.wings && wingGeo(d.wings[0], d.wings[1], d.wings[4]), wings: d.wings, extra: d.extra && merge(d.extra), extraAt: d.extraAt, glow: d.glow && merge(d.glow), glowAt: d.glowAt, thread: d.thread }); }
  const c = cache.get(id); u.rig = new THREE.Group(); u.body = mesh(c.body, mat); u.rig.add(u.body); g.add(u.rig);
  if (c.legs) { u.biped = c.biped; u.legs = c.legs.map(l => mesh(l, mat)); u.rig.add(...u.legs); }
  if (c.wing) { const wm = c.wings[5] ? wingMat.clone() : wingMat; if (c.wings[5]) wm.opacity = c.wings[5]; u.wings = [-1, 1].map(s => { const h = new THREE.Group(), w = mesh(c.wing, wm, false); w.rotation.y = s * -.7; h.add(w); h.position.set(c.wings[2], c.wings[3], s * .06); h.userData.s = s; return h; }); u.rig.add(...u.wings); }
  if (c.extra) { u.extra = mesh(c.extra, mat); u.extra.position.set(...c.extraAt); u.rig.add(u.extra); }
  if (c.glow) { u.glow = mesh(c.glow, glowMat, false); u.glow.position.set(...c.glowAt); u.rig.add(u.glow); }
  if (c.thread) { u.thread = mesh(part(CY, 0xffffff, 0, .5, 0, { s: [.018, 1, .018] }), glowMat, false); g.add(u.thread); }
  return g;
}
export { shellMat };
