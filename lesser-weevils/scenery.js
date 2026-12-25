// Turns a stage into meshes: ground, props, and a backdrop for each area.
import * as THREE from './lib/three.module.min.js';
import { part, merge, rod, G } from './models.js';
import { rng } from './level.js';

const { S, S2, CY, CO, BX, TO, HALF } = G, mixc = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t).getHex(), SEG = 26;
export const DEPTH = 2.5;
const zOf = mask => mask === 3 ? [0, DEPTH * 2] : mask === 1 ? [DEPTH / 2, DEPTH] : [-DEPTH / 2, DEPTH];

export const LOOK = {
  garden: { cap: 0x6cc443, cap2: 0x8fdc58, far: 0x57ab3a, soil: 0x9a6338, deep: 0x4a2c1c, stone: 0xc49a6c, block: [0xe0523f, 0x9c2c2a], shelf: [0x86d850, 0x3f9a3a], petal: 0xff9ecb, spring: 0xf0553f, haze: .3 },
  cellar: { cap: 0x46b08f, cap2: 0x73d8ae, far: 0x388f78, soil: 0x5a3b58, deep: 0x1f1428, stone: 0x8a6a94, block: [0xb98552, 0x6d4630], shelf: [0xd46bd8, 0x7f3a95], petal: 0xffd27a, spring: 0x5cc8ff, haze: .35 },
  pantry: { cap: 0xfff2d6, cap2: 0xffffff, far: 0xf0dbb4, soil: 0xc4854a, deep: 0x6d3f22, stone: 0xe0aa6c, block: [0xffffff, 0xd9d2e6], shelf: [0xe9b168, 0xa86a34], petal: 0xffe08a, spring: 0xf2b632, haze: .3 },
  night: { cap: 0x4a9a86, cap2: 0x78c9a8, far: 0x3a7d74, soil: 0x4c3f6d, deep: 0x181433, stone: 0x7a6fa8, block: [0xf08a35, 0xa8501f], shelf: [0x6fb0a0, 0x2f5f66], petal: 0xc9b2ff, spring: 0xff7ac0, haze: .35 },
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
  const worldMat = new THREE.MeshLambertMaterial({ vertexColors: true }), propMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75 }), backMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  group.add(...ground.meshes(worldMat, { receive: true }), ...props.meshes(propMat, { receive: true, cast: true }), ...back.meshes(backMat));
  return group;
}

function tufts(bin, L, deco, x0, x1, y, mask, r, R) {
  for (let x = x0 + r(.2, 1); x < x1 - .2; x += r(.5, 1.5)) {
    const rear = mask & 2 && R() < .75, z = rear ? -DEPTH + r(-.05, .25) : mask & 1 ? DEPTH - r(0, .15) : -.1, k = R(), tall = rear ? 1 : .5;
    if (deco === 'pantry') { if (k < .35) bin.add(x0, part(BX, 0xffffff, x, y + .1, z, { s: .2, r: [r(0, 1), r(0, 1), 0] })); else if (k < .6) bin.add(x0, part(S2, 0xd9893f, x, y + .06, z, { s: [r(.1, .22), .1, .14] })); else if (k < .7 && rear) bin.add(x0, part(CY, 0xcfd6e2, x, y + .5, z - .3, { s: [.05, 1.1, .05], r: [0, 0, r(-.4, .4)] }), part(S2, 0xe4e9f1, x, y + 1.1, z - .3, { s: [.2, .3, .08] })); continue; }
    const n = 2 + Math.floor(R() * 3); for (let i = 0; i < n; i++) { const h = r(.3, .9) * tall; bin.add(x0, part(CO, i % 2 ? L.cap : L.cap2, x + (i - n / 2) * .11, y + h / 2 - .03, z + r(-.06, .06), { s: [.05, h, .035], r: [0, 0, (n / 2 - i) * .16] })); }
    if (rear && k < .3) { if (deco === 'garden' || deco === 'night') { const c = deco === 'night' ? [0xb9a2ff, 0x8fd6ff][k * 7 | 0 && 1] : [0xffffff, 0xffd24a, 0xff8fb8, 0xb98cff][Math.floor(k * 13.3) % 4], h = r(.7, 1.4); bin.add(x0, rod(L.shelf[1], [x, y, z], [x + .05, y + h, z], .025), part(S2, 0xffc62e, x + .05, y + h, z + .05, { s: [.1, .1, .08] }), ...[0, 1, 2, 3, 4].map(i => part(S2, c, x + .05 + Math.cos(i * 1.257) * .15, y + h + Math.sin(i * 1.257) * .15, z, { s: [.1, .1, .04] }))); } else { const h = r(.3, .8); bin.add(x0, part(CY, 0xe9dff0, x, y + h / 2, z, { s: [.06, h, .06] }), part(HALF, k < .15 ? 0x5cc8ff : 0xd46bd8, x, y + h - .05, z, { s: [.22, .18, .22] })); } }
  }
}

const THINGS = {
  garden: [
    (r) => { const o = [], c = 0x7ccb4a; for (let i = 0; i < 9; i++) { const a = i * 2.4, q = .4 + i * .11; o.push(part(S2, i % 2 ? 0x9ade62 : c, Math.cos(a) * q, 1 + (9 - i) * .13, Math.sin(a) * q, { s: [.75, .8, .22], r: [0, -a + 1.57, 0], to: 0x4b9a3a })); } return o; }, // lettuce
    (r) => [part(HALF, 0xf58a2e, 0, 0, 0, { s: [.6, .7, .6], to: 0xd9661a }), ...[0, 1, 2, 3, 4, 5].map(i => rod(0x4aa53a, [0, .6, 0], [Math.cos(i) * .9, 2.6 + (i % 3) * .5, Math.sin(i) * .5], .07, .02)), ...[0, 1, 2, 3, 4, 5].map(i => part(S2, 0x64bf48, Math.cos(i) * .8, 2.4 + (i % 3) * .5, Math.sin(i) * .4, { s: [.35, .55, .2] }))], // carrot
    (r) => [part(HALF, 0xa82a5c, 0, 0, 0, { s: [.95, 1.1, .95], to: 0x701a48 }), ...[-1, 0, 1].flatMap(i => [rod(0xc43a68, [0, 1, 0], [i * .8, 2.7, 0], .08, .05), part(S2, 0x4fa53f, i * .9, 3.1, 0, { s: [.45, .75, .12], r: [0, 0, -i * .3] })])], // beet
    (r) => [rod(0x4d9a38, [0, 0, 0], [.2, 5.2, 0], .14, .09), part(S2, 0x7a4a22, .25, 5.3, .15, { s: [.62, .62, .2] }), ...Array.from({ length: 12 }, (_, i) => part(S2, 0xffcb2e, .25 + Math.cos(i * .524) * .95, 5.3 + Math.sin(i * .524) * .95, .05, { s: [.42, .17, .06], r: [0, 0, i * .524] })), part(S2, 0x5cae44, .7, 2.6, 0, { s: [.7, .25, .1], r: [0, 0, .5] })], // sunflower
    (r) => [rod(0x3f8a34, [0, 0, 0], [0, 3.6, 0], .08), ...[[.4, 2.8], [-.45, 2.1], [.35, 1.3]].map(([x, y]) => part(S, 0xf0452f, x, y, .1, { s: [.5, .45, .5], to: 0xb82a22 })), part(S2, 0x5cb344, -.4, 3.1, 0, { s: [.6, .2, .3], r: [0, 0, .4] }), part(S2, 0x5cb344, .4, 3.6, 0, { s: [.6, .2, .3], r: [0, 0, -.4] })], // tomatoes
  ],
  cellar: [
    (r) => { const h = r(1.6, 4.4), c = [0xc75be0, 0x5b8ff0, 0x46c7a8][Math.floor(r(0, 3))]; return [part(CY, 0xe3d2ea, 0, h / 2, 0, { s: [.3, h, .3], to: 0x6a4a7c }), part(HALF, c, 0, h - .1, 0, { s: [1.5, 1.05, 1.5], to: mixc(c, 0x20103a, .45) }), ...[0, 1, 2, 3].map(i => part(S2, 0xffe9ff, Math.cos(i * 1.7) * .9, h + .5, Math.sin(i * 1.7) * .9 + .2, { s: [.2, .16, .2] }))]; },
    (r) => [part(HALF, 0xf3e8d8, 0, .8, 0, { s: [1.1, .9, 1.1], r: [Math.PI + .35, 0, .3], to: 0xc9b49c })], // eggshell
    (r) => [part(CY, 0xf0dfae, 0, 1.1, 0, { s: [.35, 1.6, .35] }), part(HALF, 0xc94a3a, 0, 1.75, 0, { s: [.85, .55, .85] }), part(HALF, 0xc94a3a, 0, .5, 0, { s: [.85, .5, .85], r: [Math.PI, 0, 0] }), rod(0x6d4630, [0, 2.2, 0], [.2, 2.8, 0], .06)], // apple core
    (r) => { const h = r(4, 8); return [part(CO, 0x4b3350, 0, 13 - h / 2, 0, { s: [.4, h, .4], r: [Math.PI, 0, 0], to: 0x8a5f7f })]; }, // roots from above
    (r) => [part(TO, 0xd98a35, 0, .9, 0, { s: [.9, .9, 1.4], r: [.2, .5, 0], to: 0x8a4c1c })],
  ],
  pantry: [
    (r) => { const h = r(2.4, 4.2), c = [0xd9483f, 0xf0a63a, 0x8a4fb8, 0x6fae3f][Math.floor(r(0, 4))]; return [part(CY, c, 0, h / 2, 0, { s: [1.15, h, 1.15], to: mixc(c, 0x3a1a10, .4) }), part(CY, 0xfff3dc, 0, h * .5, 0, { s: [1.18, h * .4, 1.18] }), part(CY, 0xd8b45a, 0, h + .16, 0, { s: [1.05, .4, 1.05] })]; }, // jar
    (r) => { const n = Math.floor(r(3, 8)); return Array.from({ length: n }, (_, i) => part(CY, i % 2 ? 0xd99a52 : 0xe9b56c, r(-.12, .12), .2 + i * .42, 0, { s: [1.1, .36, 1.1], to: 0xa8682f })); }, // biscuits
    (r) => [part(S, 0xf0e2c4, 0, 1.4, 0, { s: [1.5, 1.7, 1.1], to: 0xc7ad80 }), part(CO, 0xe0cda6, 0, 3.2, 0, { s: [.7, .9, .6], r: [Math.PI, 0, 0] }), part(TO, 0xb5473a, 0, 2.95, 0, { s: [.36, .36, .4], r: [Math.PI / 2, 0, 0] })], // flour sack
    (r) => [part(CY, 0xb9c3d1, 0, 1.3, 0, { s: [.95, 2.6, .95] }), part(CY, 0x3f8fc7, 0, 1.3, 0, { s: [.98, 1.7, .98] }), part(CY, 0xe4eaf2, 0, 2.6, 0, { s: [1, .1, 1] })], // tin
  ],
  night: [
    (r) => { const k = r(.8, 1.7), o = []; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; o.push(part(S2, i % 2 ? 0xf08a35 : 0xd9732a, Math.cos(a) * .55 * k, .8 * k, Math.sin(a) * .55 * k, { s: [.6 * k, .82 * k, .6 * k], to: 0x8a3a1a })); } o.push(rod(0x4f7a3a, [0, 1.5 * k, 0], [.15, 2 * k, 0], .12, .08)); if (r(0, 1) < .6) for (const [x, y, s] of [[-.35, 1, .16], [.35, 1, .16], [-.25, .55, .11], [0, .5, .13], [.25, .55, .11]]) o.push(part(S2, 0xfff08a, x * k, y * k, 1.1 * k, { s: [s * k, s * k, .08] })); return o; }, // pumpkin
    (r) => { const h = r(4, 6.5); return [rod(0x3f6f5a, [0, 0, 0], [0, h, 0], .13, .07), ...[1, 2, 3, 4].map(i => part(S2, 0x4f8a6a, (i % 2 ? .6 : -.6), h * i / 5, 0, { s: [.85, .13, .16], r: [0, 0, i % 2 ? .7 : -.7] })), part(S2, 0xd8b84a, .22, h * .62, .1, { s: [.2, .55, .2] }), part(CO, 0xc9a86a, 0, h + .3, 0, { s: [.2, .8, .2] })]; }, // corn
    (r) => [part(S, 0x6b5a8f, 0, .8, 0, { s: [1.3, .95, 1], to: 0x2c2450 })],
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
