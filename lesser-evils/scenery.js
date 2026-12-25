// Turns a stage into meshes: ground, props, and a backdrop for each area.
import * as THREE from './lib/three.module.min.js';
import { part, merge, rod, G, toon, ink } from './models.js';
import { rng } from './level.js';

const { S, S2, CY, CO, BX, TO, HALF } = G, mixc = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t).getHex(), SEG = 26;
export const DEPTH = 2.5;
const zOf = mask => mask === 3 ? [0, DEPTH * 2] : mask === 1 ? [DEPTH / 2, DEPTH] : [-DEPTH / 2, DEPTH];

export const LOOK = {
  garden: { cap: 0x6cc443, cap2: 0x8fdc58, far: 0x57ab3a, soil: 0x9a6338, deep: 0x4a2c1c, stone: 0xc49a6c, block: [0x9a93a8, 0x5f586e], shelf: [0x86d850, 0x3f9a3a], petal: 0xff9ecb, spring: 0xf0553f, haze: .3 },
  cellar: { cap: 0x46b08f, cap2: 0x73d8ae, far: 0x388f78, soil: 0x5a3b58, deep: 0x1f1428, stone: 0x8a6a94, block: [0xb98552, 0x6d4630], shelf: [0xd46bd8, 0x7f3a95], petal: 0xffd27a, spring: 0x5cc8ff, haze: .35 },
  pantry: { cap: 0xd9b88a, cap2: 0xf0d6a8, far: 0xc4a074, soil: 0x9a7a66, deep: 0x4a3440, stone: 0xb99a82, block: [0xc9b7a6, 0xa8968c], shelf: [0xb0693a, 0x7a4426], petal: 0xffe08a, spring: 0xf2b632, haze: .3 },
  night: { cap: 0x4a9a86, cap2: 0x78c9a8, far: 0x3a7d74, soil: 0x4c3f6d, deep: 0x181433, stone: 0x7a6fa8, block: [0x6d668c, 0x3a3558], shelf: [0x6fb0a0, 0x2f5f66], petal: 0xc9b2ff, spring: 0xff7ac0, haze: .35 },
};

class Bins { constructor() { this.bins = new Map(); } add(x, ...g) { const k = Math.floor(x / SEG); if (!this.bins.has(k)) this.bins.set(k, []); this.bins.get(k).push(...g); } meshes(mat, o = {}) { return [...this.bins.values()].map(l => { const m = new THREE.Mesh(merge(l), mat); m.receiveShadow = !!o.receive; m.castShadow = !!o.cast; return m; }); } }
/** A box with a slightly rounded top. */
function slab(w, h, d, bevel = .1) { const s = new THREE.Shape(); const a = w / 2, b = h / 2, r = Math.min(bevel, a, b); s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 3 }); g.translate(0, 0, -d / 2); return g; }

export function buildStage(level) {
  const L = LOOK[level.area.deco], R = rng(level.id * 77 + 5), r = (a, b) => a + (b - a) * R(), group = new THREE.Group(), ground = new Bins(), props = new Bins(), back = new Bins(), deco = level.area.deco;
  for (const s of level.solids) {
    const w = s.x1 - s.x0, cx = (s.x0 + s.x1) / 2, [z, d] = zOf(s.mask), hz = z + d / 2;
    if (s.kind === 'ground') {
      for (let x = s.x0; x < s.x1; x += SEG) {
        const x1 = Math.min(s.x1, x + SEG), ww = x1 - x, mx = (x + x1) / 2; if (ww < .05) continue;
        ground.add(x, part(BX, L.soil, mx, s.y1 - 4.2, z, { s: [ww, 8, d - .1], to: L.deep }), part(slab(ww + .12, .36, d + .1, .14), L.cap, mx, s.y1 - .18, z));
        if (s.mask & 2) ground.add(x, part(BX, L.far, mx, s.y1 + .003, -DEPTH / 2, { s: [ww, .01, DEPTH - .06] }));
        if (s.mask === 3) for (let i = x + .6; i < x1 - .3; i += 1.3) ground.add(x, part(S2, L.cap2, i, s.y1 + .01, 0, { s: [.16, .035, .06] }));
        // Drips of grass, moss or icing along the front edge
        for (let i = x + .15; i < x1; i += .36) ground.add(x, part(S2, R() < .5 ? L.cap : L.cap2, i, s.y1 - .28, hz + .02, { s: [.2, r(.12, .36), .09] }));
        for (let i = x + r(.3, 2); i < x1 - .3; i += r(.7, 2)) { const y = s.y1 - r(.9, 5.5); ground.add(x, part(S2, mixc(L.stone, L.deep, Math.min(1, (s.y1 - y) / 7)), i, y, hz - .06, { s: [r(.08, .32), r(.07, .2), .1], r: [0, 0, r(-.5, .5)] })); }
        tufts(props, L, deco, x, x1, s.y1, s.mask, r, R);
      }
    } else if (s.kind === 'block') {
      const h = s.y1 - s.y0;
      if (deco === 'pantry') { const n = Math.max(1, Math.round(w / 1.5)), k = Math.max(1, Math.round(h / 1.4)), dz = s.mask === 3 ? 2 : 1; for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) for (let q = 0; q < dz; q++) props.add(cx, part(slab(w / n - .05, h / k - .04, d / dz - .1, .07), (i + j + q) % 2 ? L.block[0] : L.block[1], s.x0 + (i + .5) * w / n, s.y0 + (j + .5) * h / k, z + (dz === 2 ? (q - .5) * d / 2 : 0))); }
      else { props.add(cx, part(slab(w, h - .12, d - .1, .3), L.block[0], cx, s.y0 + h / 2 - .06, z, { to: L.block[1] }), part(slab(w + .1, .3, d, .12), L.cap, cx, s.y1 - .15, z)); for (let i = s.x0 + .4; i < s.x1; i += .8) props.add(cx, part(S2, L.block[1], i, s.y0 + r(.4, h - .5), hz - .04, { s: [.14, .1, .06] }), part(S2, L.cap2, i, s.y1 - .28, hz, { s: [.2, r(.1, .3), .08] })); }
    } else if (s.kind === 'shelf') {
      if (deco === 'cellar') props.add(cx, part(HALF, L.shelf[0], cx, s.y1 - .42, z, { s: [w / 2 + .05, .42, d / 2 - .1], to: L.shelf[1] }), part(CY, 0xf0dfe8, cx, s.y1 - 2.6, z, { s: [.25, 4.4, .25], to: L.deep }), part(S2, 0xffe3ff, cx - w * .2, s.y1 - .1, z + d * .2, { s: [.2, .06, .2] }));
      else if (deco === 'pantry') { props.add(cx, part(slab(w, .34, d - .3, .12), L.shelf[0], cx, s.y1 - .17, z, { to: L.shelf[1] })); for (let i = 0; i < w * 2; i++) props.add(cx, part(S2, 0x5a3420, s.x0 + r(.2, w - .2), s.y1 - r(0, .2), z + r(-1, 1) * (d / 2 - .25), { s: [.1, .06, .1] })); }
      else props.add(cx, part(S2, L.shelf[0], cx, s.y1 - .13, z, { s: [w / 2 + .12, .15, d / 2 - .1], to: L.shelf[1] }), rod(L.cap2, [s.x0, s.y1 - .02, z], [s.x1, s.y1 - .02, z], .035), rod(L.shelf[1], [cx, s.y1 - .2, z - .4], [cx - .5, s.y1 - 5, z - .8], .06, .09));
    } else if (s.kind === 'roof') { props.add(cx, part(CY, 0x8a5a35, cx, (s.y0 + s.y1) / 2, z, { s: [(s.y1 - s.y0) / 2 + .04, w, d / 2], r: [0, 0, Math.PI / 2], to: 0x5f3b20 }), part(slab(w, .25, d - .4, .1), L.cap, cx, s.y1 - .06, z)); for (const x of [s.x0, s.x1]) props.add(cx, part(CY, 0xe0b97f, x, (s.y0 + s.y1) / 2, z, { s: [(s.y1 - s.y0) / 2 - .06, .06, d / 2 - .1], r: [0, 0, Math.PI / 2] })); }
  }
  for (const s of level.spikes) { const [z, d] = zOf(s.mask); for (let x = s.x0 + .2; x < s.x1; x += .42) for (let q = -d / 2 + .3; q < d / 2 - .1; q += .55) props.add(s.x0, part(CO, 0xf6e7c8, x + r(-.08, .08), s.y + .24, z + q + r(-.08, .08), { s: [.12, r(.45, .62), .12], to: deco === 'night' ? 0x9a3f8f : 0xb5364a, r: [r(-.15, .15), 0, r(-.15, .15)] })); }
  backdrop(back, level, L, deco, r, R);
  const worldMat = toon(), propMat = toon(), backMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  group.add(...ground.meshes(worldMat, { receive: true }), ...props.meshes(propMat, { receive: true, cast: true }), ...back.meshes(backMat));
  return group;
}

function tufts(bin, L, deco, x0, x1, y, mask, r, R) {
  for (let x = x0 + r(.2, 1); x < x1 - .2; x += r(.5, 1.5)) {
    const rear = mask & 2 && R() < .75, z = rear ? -DEPTH + r(-.05, .25) : mask & 1 ? DEPTH - r(0, .15) : -.1, k = R(), tall = rear ? 1 : .5;
    if (deco === 'pantry') { if (k < .4) bin.add(x0, part(BX, 0xb99a82, x, y + .08, z, { s: [r(.15, .3), .18, .2], r: [0, r(0, 1), 0] })); else if (k < .5 && rear) bin.add(x0, rod(0x7a4426, [x, y, z], [x, y + 1.1, z], .05), part(CO, 0xffb02e, x, y + 1.35, z, { s: [.14, .45, .14] }), part(S2, 0xfff0a0, x, y + 1.22, z + .05, { s: .08 })); continue; }
    const n = 2 + Math.floor(R() * 3); for (let i = 0; i < n; i++) { const h = r(.3, .9) * tall; bin.add(x0, part(CO, i % 2 ? L.cap : L.cap2, x + (i - n / 2) * .11, y + h / 2 - .03, z + r(-.06, .06), { s: [.05, h, .035], r: [0, 0, (n / 2 - i) * .16] })); }
    if (rear && k < .3) { if (deco === 'garden' || deco === 'night') { const c = deco === 'night' ? [0xb9a2ff, 0x8fd6ff][k * 7 | 0 && 1] : [0xffffff, 0xffd24a, 0xff8fb8, 0xb98cff][Math.floor(k * 13.3) % 4], h = r(.7, 1.4); bin.add(x0, rod(L.shelf[1], [x, y, z], [x + .05, y + h, z], .025), part(S2, 0xffc62e, x + .05, y + h, z + .05, { s: [.1, .1, .08] }), ...[0, 1, 2, 3, 4].map(i => part(S2, c, x + .05 + Math.cos(i * 1.257) * .15, y + h + Math.sin(i * 1.257) * .15, z, { s: [.1, .1, .04] }))); } else { const h = r(.3, .8); bin.add(x0, part(CY, 0xe9dff0, x, y + h / 2, z, { s: [.06, h, .06] }), part(HALF, k < .15 ? 0x5cc8ff : 0xd46bd8, x, y + h - .05, z, { s: [.22, .18, .22] })); } }
  }
}

const tower = (c, roof, h, w = 1) => [part(CY, c, 0, h / 2, 0, { s: [w, h, w], to: mixc(c, 0x2a1b2e, .35) }), part(CY, c, 0, h + .1, 0, { s: [w * 1.2, .5, w * 1.2] }), ...(roof ? [part(CO, roof, 0, h + 1.3, 0, { s: [w * 1.35, 2, w * 1.35] }), rod(0xffe27a, [0, h + 2.2, 0], [0, h + 3, 0], .05), part(BX, 0xe8452c, .3, h + 2.8, 0, { s: [.55, .3, .04] })] : [0, 1, 2, 3, 4, 5].map(i => part(BX, c, Math.cos(i * 1.047) * w, h + .55, Math.sin(i * 1.047) * w, { s: [.35, .45, .35] }))), ...[.4, .72].map(k => part(BX, 0xffe27a, 0, h * k, w * .96, { s: [.28, .5, .12] }))];
const THINGS = {
  garden: [
    r => { const h = r(1, 1.7); return [part(CY, 0x7a4a2a, 0, h / 2, 0, { s: [.2, h, .2] }), ...[0, 1, 2].map(i => part(CO, [0x2f7a4a, 0x3a9452, 0x4bb05f][i], 0, h + .5 + i * .8, 0, { s: [1.15 - i * .28, 1.4, 1.15 - i * .28], to: 0x1f5c3f }))]; }, // pine
    r => { const h = r(1.4, 2.2); return [rod(0x8a5a35, [0, 0, 0], [0, h, 0], .26, .18), ...[[0, .9, 0, 1.05], [-.8, .4, .1, .75], [.8, .45, .1, .8], [.2, .3, .6, .7]].map(([x, y, z, k], i) => part(S2, i ? 0x5cb344 : 0x7ccb4a, x, h + y, z, { s: k, to: 0x2f7a3a }))]; }, // oak
    r => [part(S2, 0x5cb344, 0, .4, 0, { s: [1, .75, .7], to: 0x2f7a3a }), part(S2, 0x7ccb4a, .7, .3, .2, { s: [.65, .5, .6], to: 0x3a8a3f }), ...[[.2, .9, .6], [-.4, .7, .6], [.8, .6, .7]].map(([x, y, z]) => part(S2, 0xff6a7a, x, y, z, { s: .1 }))],
    r => [part(new THREE.IcosahedronGeometry(1, 0), 0xa59db5, 0, .5, 0, { s: [1, .9, .8], to: 0x5f586e }), part(BX, 0x6fae4f, -.1, 1.25, 0, { s: [.8, .14, .6] })],
    r => r(0, 1) < .4 ? tower(0xc9c0d6, 0xe8574a, r(2.6, 4)) : [part(CY, 0x7a4a2a, 0, .8, 0, { s: [.1, 1.6, .1] }), part(BX, 0xc98a4b, .3, 1.4, .1, { s: [1.1, .4, .1] }), part(CO, 0xc98a4b, 1, 1.4, .1, { s: [.2, .3, .05], r: [0, 0, -1.571] })],
  ],
  cellar: [
    r => { const h = r(1.6, 4.4), c = [0xc75be0, 0x5b8ff0, 0x46c7a8][Math.floor(r(0, 3))]; return [part(CY, 0xe3d2ea, 0, h / 2, 0, { s: [.3, h, .3], to: 0x6a4a7c }), part(HALF, c, 0, h - .1, 0, { s: [1.5, 1.05, 1.5], to: mixc(c, 0x20103a, .45) }), ...[0, 1, 2, 3].map(i => part(S2, 0xffe9ff, Math.cos(i * 1.7) * .9, h + .5, Math.sin(i * 1.7) * .9 + .2, { s: [.2, .16, .2] }))]; },
    r => { const c = [0x6fe0ff, 0xc98aff, 0x7dffb0][Math.floor(r(0, 3))]; return [0, 1, 2, 3].map(i => part(new THREE.OctahedronGeometry(1), c, (i - 1.5) * .5, .7 + (i % 2) * .5, (i % 2) * .3, { s: [.3, 1 + (i % 2) * .7, .3], r: [0, 0, (1.5 - i) * .25], to: mixc(c, 0x2b1d4f, .6) })); }, // crystals
    r => { const h = r(4, 8); return [part(CO, 0x6d5080, 0, 13 - h / 2, 0, { s: [.7, h, .7], r: [Math.PI, 0, 0], to: 0x9a78ac })]; }, // stalactite
    r => { const h = r(1.5, 3.4); return [part(CO, 0x5f4672, 0, h / 2, 0, { s: [.8, h, .8], to: 0x3a2850 }), part(CO, 0x6d5080, .8, h * .3, .2, { s: [.45, h * .6, .45] })]; },
    r => [part(S2, 0xf3ead8, 0, .7, 0, { s: [.75, .7, .65], to: 0xb9a890 }), part(BX, 0xf3ead8, .1, .15, .2, { s: [.7, .3, .7] }), part(S2, 0x2a1b2e, -.25, .75, .55, { s: [.19, .22, .14] }), part(S2, 0x2a1b2e, .3, .75, .55, { s: [.19, .22, .14] })], // giant skull
  ],
  pantry: [
    r => tower(0xb9a59c, r(0, 1) < .6 ? 0x4a6fc4 : 0, r(2.6, 5)),
    r => [part(BX, 0xb9a59c, 0, 1.2, 0, { s: [3.4, 2.4, .8], to: 0x7a675f }), ...[-1.4, -.7, 0, .7, 1.4].map(x => part(BX, 0xc9b7a6, x, 2.6, 0, { s: [.42, .5, .84] })), part(BX, 0x8a2f3f, 0, 1.4, .43, { s: [.8, 1.5, .05] }), part(CO, 0x8a2f3f, 0, .52, .43, { s: [.4, .4, .03], r: [Math.PI, 0, 0] }), part(new THREE.OctahedronGeometry(1), 0xffd24a, 0, 1.5, .47, { s: [.2, .3, .04] })], // wall with a banner
    r => [0, 1, 2].flatMap(i => { const x = [-.55, .55, 0][i], y = i === 2 ? 1.65 : .55; return [part(CY, 0xa8683a, x, y, 0, { s: [.5, 1.1, .5], to: 0x7a4426 }), ...[-.3, .3].map(k => part(CY, 0x5f586e, x, y + k, 0, { s: [.53, .1, .53] }))]; }), // barrels
    r => { const h = r(3, 4.5); return [part(CY, 0xd9c8b8, 0, h / 2, 0, { s: [.4, h, .4], to: 0x9a857a }), part(BX, 0xe9dcd0, 0, h, 0, { s: [1.1, .3, 1.1] }), part(BX, 0xb9a59c, 0, .2, 0, { s: [1.1, .4, 1.1] }), part(CO, 0xffb02e, 0, h + .5, 0, { s: [.3, .8, .3] }), part(CO, 0xfff0a0, 0, h + .4, .1, { s: [.15, .5, .15] })]; }, // brazier
    r => [part(S2, 0xffc93d, 0, .1, 0, { s: [1.4, .6, .9], to: 0xc98a1f }), part(BX, 0x8a4a2a, .3, .7, 0, { s: [.9, .55, .6] }), part(BX, 0xffd94d, .3, .75, .31, { s: [.16, .2, .05] })], // treasure
  ],
  night: [
    r => { const k = r(.7, 1.4), o = []; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; o.push(part(S2, i % 2 ? 0xf08a35 : 0xd9732a, Math.cos(a) * .55 * k, .8 * k, Math.sin(a) * .55 * k, { s: [.6 * k, .82 * k, .6 * k], to: 0x8a3a1a })); } o.push(rod(0x4f7a3a, [0, 1.5 * k, 0], [.15, 2 * k, 0], .12, .08)); for (const [x, y, s] of [[-.35, 1, .16], [.35, 1, .16], [-.25, .55, .11], [0, .5, .13], [.25, .55, .11]]) o.push(part(BX, 0xfff08a, x * k, y * k, 1.1 * k, { s: [s * 2 * k, s * 2 * k, .16] })); return o; },
    r => [part(slab(1, 1.5, .3, .45), 0x8a83a8, 0, .7, 0, { to: 0x4a4468 }), part(BX, 0x4a4468, 0, .95, .17, { s: [.5, .1, .04] }), part(BX, 0x4a4468, 0, .95, .17, { s: [.1, .5, .04] })], // gravestone
    r => { const h = r(2.4, 4); return [rod(0x3a2f58, [0, 0, 0], [.1, h, 0], .28, .12), ...[[-1, .8, .55], [1.1, .7, .7], [-.7, .5, .85], [.6, .6, 1]].map(([x, y, k]) => rod(0x3a2f58, [.06, h * k, 0], [x, h * k + y, .1], .12, .03))]; }, // bare tree
    r => tower(0x5a5280, 0x8a3f8f, r(3, 5.4)),
    r => [part(S2, 0x4a4078, 0, .5, 0, { s: [1.5, .9, 1], to: 0x2c2450 })],
  ],
};
function backdrop(bin, level, L, deco, r, R) {
  const things = THINGS[deco], fog = level.area.fog, base = Math.min(0, level.low) - 2.2;
  for (const [z0, z1, step, size, sink] of [[-4.4, -7, 2.6, 1.0, 1.6], [-10, -16, 3.6, 1.9, 2.6], [-20, -32, 6, 3.4, 4]]) for (let x = -24; x < level.length + 34; x += step * r(.7, 1.3)) {
    const list = things[Math.floor(R() * things.length)](r), z = r(z1, z0), k = size * r(.75, 1.25), y = deco === 'cellar' && false ? 0 : (z0 > -8 ? near(level, x) - sink : base + 1.4 - sink + 2);
    for (const g of list) { g.scale(k, k, k); g.rotateY(0); g.translate(x, y, z); } bin.add(x, ...list);
  }
  for (let x = -40; x < level.length + 60; x += SEG) bin.add(x, part(BX, mixc(L.far, fog, .25), x + SEG / 2, base - 3, -34, { s: [SEG + .1, 6, 56] }));
}
/** Height of the ground near x, so close scenery sits just behind it. */
function near(level, x) { let y = -9; for (const s of level.solids) if (s.kind === 'ground' && s.x0 <= x + 3 && s.x1 >= x - 3) y = Math.max(y, s.y1); return y < -8 ? 0 : y; }

/** The sky: a gradient with a sun, or a moon and stars. */
export function sky(area) {
  const night = area.deco === 'night', dark = night || area.deco === 'cellar';
  return new THREE.Mesh(new THREE.SphereGeometry(90, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color(area.sky[0]) }, b: { value: new THREE.Color(area.sky[1]) }, sun: { value: new THREE.Vector3(.32, .3, -.9).normalize() }, s: { value: new THREE.Color(area.sun) }, k: { value: night ? 2 : dark ? 1 : 0 } },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 a, b, s, sun; uniform float k; float h(vec2 p){ return fract(sin(dot(p, vec2(12.98, 78.23))) * 43758.5); }
      void main(){ vec3 n = normalize(d); float t = smoothstep(-.06, .55, n.y); vec3 c = mix(b, a, t); float q = dot(n, sun);
      if (k < .5) { c += s * (smoothstep(.985, .989, q) * .5 + pow(max(q, 0.), 18.) * .3); vec2 u = vec2(n.x / (n.y + .25), 1. / (n.y + .25)); float w = sin(u.x * 3. + sin(u.y * 2.)) * sin(u.y * 2.3 + 1.) ; c = mix(c, vec3(1.), smoothstep(.45, .9, w) * .45 * smoothstep(0., .2, n.y)); }
      if (k > 1.5) { float m = smoothstep(.978, .981, q); float cr = h(floor(n.xy * 34.)); c = mix(c, vec3(1., .96, .82) * (.93 + .07 * cr), m); c += vec3(.5, .5, .8) * pow(max(q, 0.), 22.) * .5; vec2 g = floor(n.xy * 70.); float st = step(.985, h(g)) * smoothstep(.5, .1, length(fract(n.xy * 70.) - .5)); c += st * t * (1. - m); }
      gl_FragColor = vec4(c, 1.);
#include <colorspace_fragment>
}` }));
}
export const GEO = { S, S2, CY, CO, BX, TO, HALF, slab };
