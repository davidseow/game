// Draws the world. Reads it every frame and never changes it.
import * as THREE from './lib/three.module.min.js';
import { creature, part, merge, rod, G, toon, ink } from './models.js';
import { splitIcon } from './icons.js';
import { buildStage, sky, LOOK, DEPTH, GEO } from './scenery.js';
import { LANE_Z, maskOf } from './world.js';
import { POWERS, ELITES } from './data.js';

const { S, S2, CY, CO, BX, TO, HALF } = G, lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, transparent: true, ...o });
const paint = toon(), glow = new THREE.MeshBasicMaterial({ vertexColors: true });
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), C = new THREE.Color(), UP = new THREE.Vector3(0, 1, 0), HIDE = new THREE.Matrix4().makeScale(0, 0, 0);
const zoneZ = mask => mask === 3 ? [0, DEPTH * 2] : [mask === 1 ? DEPTH / 2 : -DEPTH / 2, DEPTH];
const PIXELS = 200; // about how many big pixels fit across the short side of the screen; raise it for a finer picture
const PARTS = 320, DEWS = 160;

export class View {
  constructor(canvas, over) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap; this.r.toneMapping = THREE.NeutralToneMapping; this.r.toneMappingExposure = 1.05;
    this.over = over; this.c2 = over.getContext('2d'); this.cam = new THREE.PerspectiveCamera(40, 1, .5, 200); this.time = 0; this.shake = 0; this.resize();
  }
  resize() { const w = innerWidth, h = innerHeight; this.W = w; this.H = h; this.px = Math.max(2, Math.round(Math.min(w, h) / PIXELS)); this.r.setPixelRatio(1); this.r.setSize(Math.ceil(w / this.px), Math.ceil(h / this.px), false); const d = Math.min(devicePixelRatio, 2); this.over.width = w * d; this.over.height = h * d; this.D = d; this.tall = w / h < .9; this.cam.fov = this.tall ? 52 : 36; this.cam.aspect = w / h; const t = Math.tan(this.cam.fov * Math.PI / 360); this.dist = this.tall ? Math.max(12, 10.4 / 2 / t / this.cam.aspect) : Math.max(9.4 / 2 / t, 13 / 2 / t / this.cam.aspect); this.cam.updateProjectionMatrix(); }

  load(w, gear, twin) {
    this.w = w; this.scene?.traverse(o => { if (o.isMesh && !o.userData.keep) { o.geometry.dispose(); } }); const A = w.level.area, sc = this.scene = new THREE.Scene(); this.look = LOOK[A.deco]; const dark = A.deco === 'cellar' || A.deco === 'night';
    sc.fog = new THREE.Fog(A.fog, this.dist + 1.5, this.dist + 34); this.sky = sky(A); sc.add(this.sky);
    if (!this.pm) this.pm = new THREE.PMREMGenerator(this.r); this.env?.dispose(); const es = new THREE.Scene(); es.add(sky(A)); this.env = this.pm.fromScene(es, .02); sc.environment = this.env.texture; sc.environmentIntensity = dark ? .75 : .5;
    sc.add(new THREE.HemisphereLight(dark ? 0xc8c0ff : 0xe8f4ff, this.look.soil, dark ? 1.5 : 1.25)); const sun = this.sun = new THREE.DirectionalLight(A.sun, dark ? 2 : 2.6); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); const s = sun.shadow.camera; s.left = -15; s.right = 15; s.top = 13; s.bottom = -11; s.near = 1; s.far = 50; sun.shadow.bias = -.0012; sun.shadow.normalBias = .07; sc.add(sun, sun.target);
    sc.add(buildStage(w.level));
    this.map = new Map(); this.gear = gear; this.twinGear = twin; this.floats = []; this.says = []; this.parts = []; this.cameo = null;
    this.hero = creature(w.s.hero, gear); sc.add(this.hero); this.hero.userData.turn = 0; this.lane = LANE_Z[w.p.lane];
    this.bubble = new THREE.Mesh(new THREE.SphereGeometry(.85, 18, 14), new THREE.MeshStandardMaterial({ color: 0x9fe8ff, transparent: true, opacity: .28, roughness: .05, depthWrite: false })); sc.add(this.bubble);
    this.pin = new THREE.Mesh(new THREE.RingGeometry(.42, .54, 26), basic(0xffffff, { opacity: .75, depthWrite: false })); this.pin.rotation.x = -Math.PI / 2; sc.add(this.pin);
    this.swipe = new THREE.Mesh(new THREE.RingGeometry(.5, 1, 22, 1, -1, 2), basic(0xffffff, { side: THREE.DoubleSide, depthWrite: false })); this.swipe.visible = false; sc.add(this.swipe);
    const inst = (g, mat, n) => { const m = new THREE.InstancedMesh(g, mat, n); m.frustumCulled = false; for (let i = 0; i < n; i++) m.setMatrixAt(i, HIDE); sc.add(m); return m; };
    this.pm3 = inst(new THREE.SphereGeometry(1, 7, 5), new THREE.MeshBasicMaterial(), PARTS); for (let i = 0; i < PARTS; i++) this.pm3.setColorAt(i, C.set(0xffffff)); this.pi = 0;
    this.dewM = inst(merge([part(CY, 0xf0a020, 0, 0, 0, { s: [.2, .07, .2], r: [Math.PI / 2, 0, 0] }), part(CY, 0xffd94d, 0, 0, 0, { s: [.15, .085, .15], r: [Math.PI / 2, 0, 0] }), part(BX, 0xfff3b0, 0, 0, 0, { s: [.05, .17, .1] })]), glow, DEWS);
    const crate = A.deco === 'pantry' ? [part(GEO.slab(.95, .95, .95, .1), 0xe9b56c, 0, .475, 0, { to: 0xb5773a }), part(BX, 0x8a5228, 0, .475, 0, { s: [.97, .12, .97] })] : [part(GEO.slab(.95, .95, .95, .08), 0xc98a4b, 0, .475, 0, { to: 0x8a5a2f }), ...[.1, .475, .85].map(y => part(BX, 0x6f4422, 0, y, 0, { s: [.98, .09, .98] }))]; this.crateG = merge(crate); this.crates = new Map();
    for (const c of w.crates) { const m = new THREE.Mesh(this.crateG, paint); m.position.set(c.x, c.y, LANE_Z[c.lane]); m.castShadow = m.receiveShadow = true; ink(m); sc.add(m); this.crates.set(c.id, m); }
    const L = this.look; const spring = merge([part(CY, 0xf6ead6, 0, .15, 0, { s: [.3, .36, .3] }), part(HALF, L.spring, 0, .26, 0, { s: [.86, .4, .86] }), ...[[.4, .55, .3], [-.35, .58, .35], [0, .64, -.1], [.1, .5, .62]].map(([x, y, z]) => part(S2, 0xffffff, x, y, z, { s: [.14, .07, .14] }))]);
    this.springs = w.springs.map(q => { const g = new THREE.Group(); for (const l of [0, 1]) if (q.mask & 1 << l) { const m = new THREE.Mesh(spring, paint); m.castShadow = true; m.position.z = LANE_Z[l]; g.add(m); } g.position.set(q.x, q.y, 0); sc.add(g); return g; });
    this.petals = w.solids.filter(s => s.kind === 'petal').map(s => { const [z, d] = zoneZ(s.mask), m = new THREE.Mesh(merge([part(S2, L.petal, 0, -.1, 0, { s: [(s.x1 - s.x0) / 2 + .1, .13, d / 2 - .15] }), part(S2, 0xffffff, 0, -.05, 0, { s: [(s.x1 - s.x0) / 3, .1, d / 4] })]), paint); m.castShadow = m.receiveShadow = true; m.position.set((s.x0 + s.x1) / 2, s.y1, z); sc.add(m); return { s, m }; });
    this.movers = w.movers.map(q => { const [z, d] = zoneZ(q.mask), m = new THREE.Mesh(merge([part(GEO.slab(q.w, .34, d - .3, .14), 0xd9a262, 0, -.17, 0, { to: 0x9a6a3a }), part(BX, 0x6f4422, 0, -.38, 0, { s: [.4, .12, 1.2] }), ...[-1, 1].map(k => part(S2, L.cap2, k * q.w * .36, .0, d * .32, { s: [.22, .05, .16] }))]), paint); m.castShadow = m.receiveShadow = true; m.position.z = z; sc.add(m); return { q, m }; });
    this.flags = w.flags.map(f => { const g = new THREE.Group(), pole = new THREE.Mesh(merge([rod(0xe8d3a6, [0, 0, 0], [0, 2.7, 0], .055, .04), part(S2, 0xffd24a, 0, 2.75, 0, { s: .12 })]), paint), cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .7, 8, 2).translate(.55, 0, 0), new THREE.MeshStandardMaterial({ color: 0x9aa0b5, side: THREE.DoubleSide, roughness: .8 })); pole.castShadow = true; cloth.position.y = .5; g.add(pole, cloth); g.position.set(f.x, f.y, -2.1); sc.add(g); return { f, g, cloth, up: 0 }; });
    this.seeds = w.seeds.map(d => { const m = new THREE.Mesh(merge([part(new THREE.OctahedronGeometry(1), 0xff8af0, 0, 0, 0, { s: [.24, .36, .24], to: 0x8a3fe8 }), part(BX, 0xffffff, -.06, .1, .17, { s: [.06, .12, .04], r: [0, 0, .4] })]), d.old ? basic(0xffe9a8, { opacity: .35 }) : glow); const halo = new THREE.Mesh(new THREE.CircleGeometry(.62, 20), basic(0xd9a2ff, { opacity: d.old ? .08 : .3, depthWrite: false, blending: THREE.AdditiveBlending })); m.add(halo); m.position.set(d.x, d.y, LANE_Z[d.lane]); sc.add(m); return { d, m }; });
    if (w.shrine) this.shrine = this.makeShrine(w.shrine); else this.shrine = null;
    this.makeExit(w.level.exit); this.gates = [];
    this.focus = { x: w.p.x + 2, y: w.p.y + 1 }; this.boss = null;
  }
  makeShrine(s) {
    const g = new THREE.Group(), stone = new THREE.Mesh(merge([part(GEO.slab(3.4, .3, 1.5, .1), 0xe9dcc4, 0, .15, -2.2, { to: 0xb09a7c }), ...[-1, 1].flatMap(k => [part(CY, 0xf3e8d2, k * 1.25, 1.35, -2.2, { s: [.2, 2.2, .2], to: 0xbfa988 }), part(S2, 0xffd24a, k * 1.25, 2.55, -2.2, { s: .26 })]), part(TO, 0xf3e8d2, 0, 2.4, -2.2, { s: [1.25, .8, .5], to: 0xbfa988 })]), paint); stone.castShadow = true;
    const orbs = [0xff7a5c, 0x5cc8ff].map((c, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.34, 16, 12), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .8, roughness: .15 })); m.position.set(i ? .55 : -.55, 1.5, -2.1); g.add(m); return m; }); g.add(stone); g.position.set(s.x, s.y, 0); this.scene.add(g); return { g, orbs };
  }
  makeExit(e) { const g = new THREE.Mesh(merge([part(TO, 0xc98a4b, 0, 1.2, 0, { s: [1.25, 1.35, 1.2], to: 0x7a4a26 }), part(CY, 0xfff3b8, 0, 1.2, -.12, { s: [1.05, .1, 1.15], r: [Math.PI / 2, 0, 0] })]), glow); g.position.set(e.x + 1.4, e.y, -1.6); g.rotation.y = -.35; this.scene.add(g); this.exit = g; }

  // ---------- each frame ----------
  frame(dt, paused) {
    const w = this.w; if (!w) return; this.time += dt; const t = this.time, p = w.p, sc = this.scene; if (!paused) this.shake = Math.max(0, this.shake - dt * 2.4);
    // Camera: leads the way you face, and frames the whole ring in a boss fight
    const a = w.fight, lead = a ? 0 : p.face * (this.tall ? .9 : 2) + p.vx * .1; let fx = p.x + lead, fy = Math.max(p.ground ? p.y : Math.min(p.y, this.focus.y + 1.2), p.y - 1.5); if (a) { const mid = (a.x0 + a.x1) / 2, span = (a.x1 - a.x0) / 2; const vis = this.dist * Math.tan(this.cam.fov * Math.PI / 360) * this.cam.aspect; fx = Math.abs(span) < vis ? mid : clamp(lerp(p.x, mid, .35), a.x0 + vis - 1, a.x1 - vis + 1); }
    this.focus.x = damp(this.focus.x, fx, a ? 3 : 5, dt); this.focus.y = damp(this.focus.y, fy, p.y < this.focus.y - 1 ? 9 : 4, dt);
    const sh = this.shake * this.shake * .5, D = this.dist, F = this.focus, up = this.tall ? -1.9 : document.body.classList.contains('keys') ? 1.5 : .1; // on a touch screen, lift the action clear of the buttons
     this.cam.position.set(F.x + Math.sin(t * 61) * sh, F.y + up + (this.tall ? 5.2 : 3.4) + Math.cos(t * 53) * sh, D); this.cam.lookAt(F.x, F.y + up, 0);
    this.sky.position.copy(this.cam.position); this.sun.position.set(F.x - 7, F.y + 17, 11); this.sun.target.position.set(F.x, F.y, 0);
    this.drawHero(dt, t, p); this.drawFoes(dt, t); this.drawThings(dt, t); this.drawParts(paused ? 0 : dt); this.r.render(sc, this.cam); this.drawOver(dt);
  }
  /** Bend a twin to match what it is doing. Used for the hero and the twin. */
  pose(g, s, dt, t) {
    const u = g.userData, R = u.rig, run = Math.min(1, Math.abs(s.vx) / 5), k = u.phase = (u.phase || 0) + dt * (5 + Math.abs(s.vx) * 2.1);
    let thrust = 0, tilt = -run * .16, squash = 1, hy = 1.02, hr = 0;
    if (s.poke < .22) { const q = s.poke / .22; thrust = Math.sin(Math.min(1, q * 1.6) * Math.PI) * (s.combo === 2 ? .55 : .36); hr = s.combo === 1 ? .35 * (1 - q) : s.combo === 2 ? -.3 * (1 - q) : 0; tilt = -.22; }
    if (!s.ground) { tilt = clamp(s.vy * .014, -.25, .2); squash = 1 + clamp(Math.abs(s.vy) * .009, 0, .14); }
    if (s.landed > 0) squash = 1 - s.landed * 1.3; if (s.tell) { tilt = .28; squash = .93 + Math.sin(t * 40) * .02; } if (s.dizzy) { hr = Math.sin(t * 6) * .25; tilt = .1; }
    R.position.x = damp(R.position.x, thrust, 40, dt); R.rotation.z = damp(R.rotation.z, tilt, 18, dt); R.position.y = Math.abs(Math.sin(k)) * .07 * run + (run < .1 ? Math.sin(t * 3) * .012 : 0); R.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
    u.head.position.y = hy + (run < .1 ? Math.sin(t * 3 + .6) * .02 : Math.sin(k * 2) * .02); u.head.rotation.z = damp(u.head.rotation.z, hr + (s.tell ? .4 : 0), 22, dt);
    u.feet.forEach((f, i) => { const q = k + i * Math.PI; f.position.x = s.ground ? Math.cos(q) * .24 * run : (i ? .14 : -.14); f.position.y = .23 + (s.ground ? Math.max(0, Math.sin(q)) * .17 * run : .04); f.rotation.z = s.ground ? -Math.sin(q) * .4 * run : -.4; });
    u.arms.forEach((f, i) => { f.rotation.z = s.ground ? Math.cos(k + i * Math.PI) * (i ? .3 : .8) * run + (i ? .55 : 0) : (i ? .9 : 1.2) + Math.sin(t * 22 + i) * .2; });
    // The sword arm: cut down, cut up, then a big lunge
    const arm = u.arms[1]; if (s.poke < .24) { const q = Math.min(1, s.poke / .13), e = 1 - (1 - q) ** 3; arm.rotation.z = s.combo === 1 ? -1.1 + e * 2.7 : s.combo === 2 ? .35 - e * .2 : 2.1 - e * 2.7; } else if (s.tell) arm.rotation.z = 2.2; else if (s.dive) arm.rotation.z = -.4;
    if (s.roll) { u.spin = (u.spin || 0) - dt * 19; R.rotation.z = u.spin; R.position.y = .08; u.feet.forEach(f => { f.visible = false; }); } else { u.spin = 0; u.feet.forEach(f => { f.visible = true; }); }
  }
  turn(g, face, dt) { const want = face > 0 ? -.38 : Math.PI + .38, u = g.userData; u.turn = damp(u.turn ?? want, want, 20, dt); g.rotation.y = u.turn; }
  drawHero(dt, t, p) {
    const g = this.hero, lz = LANE_Z[p.lane]; this.lane = damp(this.lane, lz, 17, dt); const arc = Math.max(0, 1 - Math.abs(this.lane - lz) / 2.5), hop = p.hop < .2 && p.ground ? Math.sin(Math.min(1, p.hop / .2) * Math.PI) * .45 : 0; this.landT = Math.max(0, (this.landT || 0) - dt);
    g.position.set(p.x, p.y + hop, this.lane); this.turn(g, p.face, dt); this.pose(g, { vx: p.vx, vy: p.vy, ground: p.ground, poke: p.poke, combo: p.combo, landed: this.landT, roll: p.roll > 0 || p.dashT > 0 && false, dizzy: p.stun > 0 }, dt, t);
    g.visible = p.dead <= 0 ? !(p.inv > 0 && p.hop > .3 && p.roll <= 0 && Math.sin(t * 38) > .35) : true; if (p.dead > 0) { g.rotation.z = damp(g.rotation.z, Math.PI, 7, dt); g.position.y += .4; } else g.rotation.z = p.dive ? -.9 * p.face : 0;
    const m = g.userData.mat; m.emissive.setHex(p.spite ? 0x8a1f00 : p.web > 0 ? 0x445566 : 0); if (p.gliding) for (const a of g.userData.arms) a.rotation.x = Math.sin(t * 20) * .4;
    this.bubble.visible = !!p.bubble && p.dead <= 0; this.bubble.position.set(p.x, p.y + .6, this.lane); this.bubble.scale.setScalar(1 + Math.sin(t * 4) * .03);
    const fl = this.w.floorAt(p.x, p.lane, p.y + .2); this.pin.visible = fl !== null && p.dead <= 0; if (fl !== null) this.pin.position.set(p.x, fl + .03, this.lane); this.pin.material.opacity = p.ground ? .4 : .85; this.pin.scale.setScalar(1 + Math.max(0, p.y - (fl ?? 0)) * .06);
    const q = p.poke / .17; this.swipe.visible = q < 1 && p.dead <= 0 && !p.dive; if (this.swipe.visible) { const last = p.combo === 2, k = this.w.s.reach * (last ? 1.15 : .95); this.swipe.position.set(p.x + p.face * (.1 + q * .35), p.y + .72, this.lane + .1); this.swipe.scale.set(p.face * k, k * (p.combo === 1 ? -.62 : .62), 1); this.swipe.material.opacity = (1 - q) * .8; this.swipe.material.color.setHex(last ? 0xffd75e : 0xffffff); this.swipe.rotation.z = (p.combo === 1 ? 1 : -1) * p.face * (q - .5) * .9; }
  }
  sync(list, key, make) { const seen = new Set(); for (const e of list) { const k = key + (e.num ?? e.id); seen.add(k); if (!this.map.has(k)) { const o = make(e); o.userData.k = key; this.scene.add(o); this.map.set(k, o); } } for (const [k, o] of this.map) if (o.userData.k === key && !seen.has(k)) { this.scene.remove(o); this.map.delete(k); } }
  drawFoes(dt, t) {
    const w = this.w; this.sync(w.foes, 'f', f => { const g = f.id === 'twin' ? creature(this.twinGear.id, { snout: this.twinGear.snout, shell: this.twinGear.shell, crown: !f.fake && !f.duel }) : creature(f.bee ? 'fairy' : f.id); g.userData.lz = LANE_Z[f.lane]; if (f.elite) g.userData.mat.color.setHex(ELITES[f.elite].tint).lerp(C.set(0xffffff), .35); if (f.id === 'twin' && f.guard !== undefined) { const b = this.bubble.clone(); b.material = this.bubble.material.clone(); b.material.color.setHex(0xff9fb0); b.position.set(0, .6, 0); g.add(b); g.userData.guard = b; } return g; });
    for (const f of w.foes) {
      const g = this.map.get('f' + f.num), u = g.userData; u.lz = damp(u.lz, f.both ? 0 : LANE_Z[f.lane], 14, dt); g.position.set(f.x, f.y, u.lz); this.turn(g, f.face, dt); let k = f.bee ? .7 : f.size; const far = Math.abs(f.x - w.p.x) > 26; g.visible = !far && !(f.hidden && !f.shake);
      u.mat.emissive.setHex(f.flash > 0 ? 0xffffff : f.bristle ? 0xff1f3a : f.iced > 0 ? 0x2a7fd0 : f.dot ? (f.dot.kind === 'fire' ? 0x9c3a00 : 0x3f8a1a) : f.tell ? 0x8a1a00 : 0); u.mat.emissiveIntensity = f.flash > 0 ? .85 : f.tell ? .5 + .5 * Math.sin(t * 30) : .6;
      if (u.person) { this.pose(g, { vx: f.vx, vy: f.vy, ground: f.ground || f.floaty, poke: f.t - (f.poking ?? -9), combo: f.swingN || 0, tell: f.tell, dizzy: f.dizzy || f.eating, roll: f.rolling }, dt, t); if (u.guard) u.guard.visible = !!f.guard; g.scale.setScalar(k * (f.fake ? 1 : 1.08)); if (f.webbed > 0) u.mat.emissive.setHex(0x667788); continue; }
      const R = u.rig, sp = Math.abs(f.vx), ph = u.phase = (u.phase || f.r * 6) + dt * (4 + sp * 2.6); let sy = 1, rz = 0, y = 0;
      if (u.legs) u.legs.forEach((l, i) => { const q = ph + i * Math.PI, on = Math.min(1, sp); if (u.biped) { l.position.x = Math.sin(q) * .15 * on; l.position.y = Math.max(0, Math.cos(q)) * .1 * on; } else { l.rotation.z = sp > .1 || f.fly ? Math.sin(q) * .22 : 0; l.position.y = Math.max(0, Math.cos(q)) * .05 * on; } });
      if (u.wings) for (const h of u.wings) h.rotation.x = h.userData.s * (.3 + Math.sin(t * (f.bee ? 40 : 17) + f.r * 9) * .75);
      if (f.tell) { sy = .84 + Math.sin(t * 45) * .03; rz = .14; } else if (f.lunge) { sy = .95; rz = -.12; } else if (f.dizzy) rz = Math.sin(t * 7) * .1;
      if (!f.fly && !f.ground && !f.hidden) sy = 1.12; if (sp < .1 && !f.tell) sy *= 1 + Math.sin(t * 3 + f.r * 6) * .025;
      if (f.rolling) { u.spin = (u.spin || 0) - dt * 14; rz = u.spin; y = .1; } else u.spin = 0; if (f.id === 'louse') { u.legs[0].visible = u.legs[1].visible = !f.rolling; R.position.y = f.rolling ? .35 : 0; if (f.rolling) { u.body.position.y = -.35; } else u.body.position.y = 0; if (f.dizzy) rz = Math.PI, y = .7; }
      if (f.id === 'worm') { const up = f.hidden ? 0 : clamp((f.t - f.up) * 6, 0, 1); y = f.shake ? -1.15 + Math.sin(t * 50) * .04 : (up - 1) * 1.3; rz = Math.sin(t * 4) * .12; }
      if (f.id === 'mite' && f.fizz) k *= 1 + Math.abs(Math.sin(t * 24)) * .3; if (f.id === 'slug') { sy *= 1 + Math.sin(ph) * .04; k = .92; if (f.swing && f.t - f.swing < .4) R.rotation.y = (f.t - f.swing) / .4 * 6.28; else R.rotation.y = 0; }
      if (f.id === 'stag' && f.swing && f.t - f.swing < .3) rz = .5; if (u.extra) { if (f.id === 'guard') { u.extra.position.set(f.open > 0 ? .1 : .48, f.open > 0 ? .2 : .6, f.open > 0 ? .4 : 0); u.extra.rotation.x = f.open > 0 ? 1.2 : 0; } if (f.id === 'mantis') { const q = f.swing ? f.t - f.swing : 9; u.extra.rotation.z = q < .3 ? -1.5 + q * 3 : f.tell ? 1.1 : Math.sin(t * 2) * .1; } } if (f.id === 'mantis') k = .92;
      R.rotation.z = f.rolling || f.id === 'louse' && f.dizzy ? rz : damp(R.rotation.z, rz, 20, dt); R.position.y = y + (f.id === 'louse' && f.rolling ? .3 : 0); g.scale.set(k / Math.sqrt(sy), k * sy, k / Math.sqrt(sy));
      if (u.thread) { const h = Math.max(.1, f.home.y + 9 - f.y); u.thread.scale.y = h / k; u.thread.position.y = f.h * .8 / k; u.thread.visible = f.id !== 'spider' || f.y > f.arena.y + .3; } if (u.glow) u.glow.scale.setScalar(1 + Math.sin(t * 6) * .15 + (f.tell ? .7 : 0));
      if (f.webbed > 0) u.mat.emissive.setHex(0x667788); if (f.both && f.id === 'slug') g.position.z = 0;
    }
    // Your own helpers
    this.sync(w.pals, 'p', q => { const g = q.kind === 'decoy' ? creature(w.s.hero, this.gear) : creature('fairy'); g.scale.setScalar(q.kind === 'bee' ? .62 : q.kind === 'moth' ? .7 : 1); if (q.kind === 'decoy') { g.userData.mat.transparent = true; g.userData.mat.opacity = .6; g.userData.mat.emissive.setHex(0x3a2a66); } return g; });
    for (const q of w.pals) { const g = this.map.get('p' + q.id), u = g.userData; u.lz = damp(u.lz ?? LANE_Z[q.lane], LANE_Z[q.lane], 10, dt); g.position.set(q.x, q.y, u.lz); this.turn(g, q.face, dt); if (u.wings) for (const h of u.wings) h.rotation.x = h.userData.s * (.3 + Math.sin(t * 34 + q.id) * .75); if (u.person) this.pose(g, { vx: 0, vy: 0, ground: true, poke: 9 }, dt, t); }
    if (this.cameo) { const c = this.cameo; c.t += dt; c.g.position.set(c.x + c.t * 5.2, c.y + Math.abs(Math.sin(c.t * 5)) * .9, -4.3); this.pose(c.g, { vx: 5, vy: 3, ground: Math.abs(Math.sin(c.t * 5)) < .3, poke: 9 }, dt, t); if (c.t > 4.5) { this.scene.remove(c.g); this.cameo = null; } }
  }
  /** Your twin runs past in the background with whatever you just gave away. */
  twinPasses(text) { const p = this.w.p, g = creature(this.twinGear.id, this.twinGear); g.rotation.y = -.3; g.scale.setScalar(1.15); this.scene.add(g); this.cameo = { g, x: p.x - 5, y: p.y + .3, t: 0 }; this.says.push({ text, at: () => this.cameo && this.cameo.g === g ? [g.position.x, g.position.y + 1.7, -4.3] : null, life: 4 }); }

  drawThings(dt, t) {
    const w = this.w;
    for (const [id, m] of this.crates) if (!w.crates.some(c => c.id === id)) { this.scene.remove(m); this.crates.delete(id); }
    w.springs.forEach((q, i) => { const k = q.squash, s = 1 - Math.sin(k * 9) * k * .55; this.springs[i].scale.set(1 / Math.sqrt(s), s, 1); });
    for (const { s, m } of this.petals) { m.position.y = s.gone ? m.position.y - dt * 12 : s.y1 + (s.fall > 0 ? Math.sin(t * 50) * .05 : Math.sin(t * 2 + s.x0) * .04); m.visible = !s.gone || m.position.y > s.y1 - 9; } for (const { q, m } of this.movers) { m.position.x = (q.x0 + q.x1) / 2 || q.cx; m.position.y = q.y1 ?? q.cy; }
    for (const f of this.flags) { f.up = damp(f.up, f.f.up ? 1 : 0, 6, dt); f.cloth.position.y = .6 + f.up * 1.65; f.cloth.material.color.setHex(f.f.up ? 0xff5c4d : 0x9aa0b5); const a = f.cloth.geometry.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, Math.sin(a.getX(i) * 5 - t * 7) * .1 * a.getX(i)); a.needsUpdate = true; }
    for (const s of this.seeds) { s.m.visible = w.seeds.includes(s.d); s.m.rotation.y = Math.sin(t * 1.5) * .6; s.m.position.y = s.d.y + Math.sin(t * 2.5 + s.d.x) * .12; s.m.children[0].scale.setScalar(1 + Math.sin(t * 5) * .12); }
    if (this.shrine) this.shrine.orbs.forEach((o, i) => { o.position.y = 1.5 + Math.sin(t * 2 + i * 2) * .12; o.visible = !w.shrine.used; });
    let n = 0; const put = (x, y, z, k) => { if (n < DEWS) this.dewM.setMatrixAt(n++, M.compose(P3.set(x, y, z), Q.setFromAxisAngle(UP, t * 3.4 + x), S3.set(k, k, k))); }; const x0 = this.focus.x - 17, x1 = this.focus.x + 17;
    for (const d of w.dew) if (d.x > x0 && d.x < x1) put(d.x, d.y + Math.sin(t * 3 + d.x) * .06, LANE_Z[d.lane], 1); for (const d of w.drops) if (d.kind !== 'berry') put(d.x, d.y, LANE_Z[d.lane], d.n > 1 ? 1.5 : .85); for (let i = n; i < (this.dewN || 0); i++) this.dewM.setMatrixAt(i, HIDE); this.dewN = n; this.dewM.instanceMatrix.needsUpdate = true;
    for (const d of w.drops) d.id ??= w.nextId++; this.sync(w.drops.filter(d => d.kind === 'berry'), 'b', () => new THREE.Mesh(merge([part(S, 0xf0386b, 0, .2, 0, { s: .26 }), part(CO, 0x5cb344, 0, .48, 0, { s: [.16, .14, .16] })]), paint)); for (const d of w.drops) if (d.kind === 'berry') this.map.get('b' + d.id).position.set(d.x, d.y, LANE_Z[d.lane]);
    // Shots
    this.sync(w.shots, 's', q => { const c = SHOT[q.kind] || SHOT.seed, m = new THREE.Mesh(c.g ??= merge(c.make()), c.glow ? glow : paint); m.castShadow = true; const o = new THREE.Group(); o.add(m); if (q.wave && q.mask === 3) { const b = m.clone(); m.position.z = LANE_Z[0]; b.position.z = LANE_Z[1]; o.add(b); o.userData.wide = true; } return o; });
    for (const q of w.shots) { const o = this.map.get('s' + q.id); o.position.set(q.x, q.y, o.userData.wide || q.mask === 3 ? 0 : LANE_Z[q.mask === 1 ? 0 : 1]); const m = o.children[0]; if (q.kind === 'berry') { o.position.y += .55; m.rotation.z -= dt * Math.sign(q.vx) * 11; } else if (q.kind === 'wave') { o.scale.set(Math.sign(q.vx), 1 + Math.sin(t * 25) * .12, 1); } else if (q.kind === 'blade') m.rotation.z = q.a || 0; else if (q.kind === 'web') { m.rotation.z += dt * 5; } else m.rotation.z = Math.atan2(q.vy, q.vx); if (q.team === 'foe' && Math.random() < .3 && q.kind !== 'wave') this.puff(q.x, q.y, o.position.z, 1, 0xff8a5c, .07, .5); else if (q.back) this.puff(q.x, q.y, o.position.z, 1, 0xffe27a, .09, .5); }
    this.drawZones(dt, t);
    // The ring's thorny walls
    if (w.gates.length && !this.gates.length) this.gates = w.gates.map(q => { const L = []; for (let i = 0; i < 9; i++) for (const z of [-1.9, -.6, .7, 2]) L.push(part(CO, i % 2 ? 0x7a3f8f : 0x9a4fae, (i % 3 - 1) * .16, .5 + i * .95, z, { s: [.26, 1.5, .26], r: [0, 0, (i % 2 ? .5 : -.5)] })); const m = new THREE.Mesh(merge(L), paint); m.position.set((q.x0 + q.x1) / 2, q.y0 - 9, 0); m.userData.y = q.y0 + .6; this.scene.add(m); return m; }); const open = !w.gates.length; for (const m of this.gates) m.position.y = damp(m.position.y, open ? m.userData.y - 11 : m.userData.y, 7, dt); if (open && this.gates.length && this.gates[0].position.y < this.gates[0].userData.y - 10) { this.gates.forEach(m => this.scene.remove(m)); this.gates = []; }
  }
  drawZones(dt, t) {
    const w = this.w; this.sync(w.zones, 'z', z => { const g = new THREE.Group(), [cz, d] = zoneZ(z.mask), wd = z.x1 - z.x0; g.userData.cz = cz;
      if (z.team === 'foe' && (z.lead > 0 || z.kind === 'slime')) { const base = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), basic(z.kind === 'slime' ? 0xb8d94a : 0xff2f3f, { opacity: .3, depthWrite: false })), fill = new THREE.Mesh(base.geometry, basic(0xff2f3f, { opacity: .45, depthWrite: false })); for (const m of [base, fill]) { m.rotation.x = -Math.PI / 2; m.scale.set(wd, d - .2, 1); } fill.position.y = .012; g.add(base, fill); g.userData.base = base; g.userData.fill = fill; }
      const f = ZONE[z.kind]; if (f) { const o = f(z, wd, d); o.visible = false; g.add(o); g.userData.fx = o; } if (z.kind === 'rain') { const o = new THREE.Mesh(this.w.level.area.deco === 'pantry' ? merge([part(BX, 0x59627a, 0, .7, 0, { s: [.8, .5, .8] }), part(BX, 0x7a859f, 0, 1.0, 0, { s: [1.1, .22, .9] }), part(BX, 0x59627a, 0, .3, 0, { s: [.9, .3, .9] })]) : merge([part(CO, 0xb9b2c9, 0, .85, 0, { s: [.5, 1.7, .5], r: [Math.PI, 0, 0], to: 0x5f586e })]), paint); o.castShadow = true; g.add(o); g.userData.drop = o; } return g; });
    for (const z of w.zones) {
      const g = this.map.get('z' + z.id), u = g.userData, live = z.delay <= 0, k = z.lead ? 1 - clamp(z.delay / z.lead, 0, 1) : 1; const fl = w.floorAt((z.x0 + z.x1) / 2, z.mask === 2 ? 1 : 0, z.y0 + 1); g.position.set((z.x0 + z.x1) / 2, (fl ?? z.y0 + .4) + .04, u.cz);
      if (u.base) { u.base.visible = z.kind === 'slime' || !live; u.fill.visible = !live && z.kind !== 'slime'; u.fill.scale.y = u.base.scale.y * k; u.base.material.opacity = .22 + Math.sin(t * 18) * .07; } if (u.fx) { u.fx.visible = live || z.kind === 'warn'; u.fx.userData.anim?.(z, live, t, dt); } if (u.drop) { u.drop.position.y = Math.max(0, (1 - k * k) * 11); u.drop.visible = z.delay < z.lead; }
    }
  }

  // ---------- sparks ----------
  puff(x, y, z, n, color, size = .1, speed = 3, o = {}) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, b = Math.random() * speed; this.parts[this.pi = (this.pi + 1) % PARTS] = { x, y, z, vx: Math.cos(a) * b + (o.vx || 0), vy: Math.sin(a) * b + (o.up || 0), vz: (Math.random() - .5) * speed * .7, life: (o.life || .5) * (.6 + Math.random() * .6), t: 0, size: size * (.6 + Math.random() * .8), color: Array.isArray(color) ? color[i % color.length] : color, g: o.g ?? 7 }; } }
  drawParts(dt) { let any = false; for (let i = 0; i < PARTS; i++) { const q = this.parts[i]; if (!q) continue; q.t += dt; if (q.t > q.life) { this.pm3.setMatrixAt(i, HIDE); this.parts[i] = null; any = true; continue; } q.vy -= q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; const k = q.size * (1 - (q.t / q.life) ** 2); this.pm3.setMatrixAt(i, M.compose(P3.set(q.x, q.y, q.z), Q.identity(), S3.set(k, k, k))); this.pm3.setColorAt(i, C.set(q.color)); any = true; } if (any) { this.pm3.instanceMatrix.needsUpdate = true; this.pm3.instanceColor.needsUpdate = true; } }

  /** React to something that just happened. */
  on(e) {
    const z = LANE_Z[e.lane || 0], L = this.look, dust = L.cap2;
    switch (e.type) {
      case 'jump': case 'flap': this.puff(e.x, e.y + .1, z, 6, e.type === 'flap' ? 0xffffff : dust, .09, 2); break;
      case 'land': this.landT = e.hard ? .16 : .09; this.puff(e.x, e.y + .05, z, e.hard ? 10 : 5, dust, .1, 2.4); break;
      case 'hop': this.puff(e.x, e.y + .3, 0, 7, 0xffffff, .08, 2.2); break; case 'foehop': this.puff(e.x, e.y + .3, 0, 5, 0xffb0a0, .08, 2); break;
      case 'hit': { this.puff(e.x, e.y, z + .3, e.last || e.luck ? 14 : 7, e.luck ? [0xffe14d, 0xffffff] : [0xffffff, 0xffb35c], e.last ? .14 : .1, e.last ? 7 : 5, { life: .32, g: 2 }); this.float(e.x, e.y + .5, z, e.n, e.luck ? '#ffe14d' : e.kind === 'dot' ? '#a8f05c' : '#fff', e.luck ? 30 : e.last ? 24 : 19); if (e.last || e.luck) this.shake = Math.max(this.shake, .28); break; }
      case 'fell': this.puff(e.x, e.y + e.h / 2, z, e.boss ? 70 : 20, [0xffffff, 0xffd24a, 0xff8a5c], e.boss ? .26 : .17, e.boss ? 11 : 6.5, { life: .7 }); this.shake = Math.max(this.shake, e.boss ? 1 : .32); break;
      case 'pop': case 'puff': this.puff(e.x, e.y + .5, z, e.big ? 26 : 12, 0xe9dcff, .17, e.big ? 6 : 4); break;
      case 'hurt': this.shake = Math.max(this.shake, e.tick ? .2 : .6); this.puff(e.x, e.y + .6, z, 12, [0xff4d5e, 0xffffff], .12, 6); this.float(e.x, e.y + 1.4, z, '-' + e.n, '#ff5c6c', 24); break;
      case 'block': case 'dodge': this.puff(e.x, e.y, z + .3, 8, 0xbfe6ff, .08, 5); this.float(e.x, e.y + .5, z, e.type === 'dodge' ? 'missed' : 'blocked', '#bfe6ff', 17); break;
      case 'blocked': case 'bubblepop': this.puff(e.x, e.y + .6, z, 22, 0x9fe8ff, .1, 7); this.float(e.x, e.y + 1.3, z, 'pop!', '#9fe8ff', 20); break;
      case 'stomp': this.puff(e.x, e.y, z, 10, [0xffffff, 0xffe14d], .12, 5); break;
      case 'thud': case 'slam': this.shake = Math.max(this.shake, .6); this.puff(e.x, e.y + .1, z, 22, [dust, L.stone], .16, 7, { up: 2 }); break;
      case 'bang': this.shake = Math.max(this.shake, e.small ? .45 : .7); this.puff(e.x, e.y + .5, z, e.small ? 22 : 40, [0xffe14d, 0xff7a3d, 0xffffff], .22, 9, { g: 1 }); break;
      case 'burst': this.puff(e.x, e.y + .1, z, 18, [L.soil, L.stone], .14, 6, { up: 3, g: 14 }); break;
      case 'splat': this.puff(e.x, e.y, z, 5, SHOTC[e.kind] || 0xffffff, .1, 3); break;
      case 'smash': this.puff(e.x, e.y + .5, z, 16, [0xc98a4b, 0x8a5a2f, 0xffe0a8], .14, 6, { g: 14 }); this.shake = Math.max(this.shake, .15); break;
      case 'spring': this.puff(e.x, e.y + .5, z, 10, [0xffffff, L.spring], .11, 5, { up: 4 }); break;
      case 'dew': this.puff(e.x, e.y, z, 3, 0x9ff0ff, .06, 2, { life: .3 }); break; case 'seed': this.puff(e.x, e.y, z, 34, [0xffd24a, 0xffffff], .13, 7, { g: 1, life: .9 }); this.float(e.x, e.y + 1, z, e.old ? 'again!' : 'gem!', '#ffd24a', 24); break;
      case 'heal': this.puff(e.x, e.y + .6, z, 16, [0x9cf27a, 0xffffff], .1, 3, { up: 3, g: -2 }); this.float(e.x, e.y + 1.4, z, '+' + e.n, '#9cf27a', 24); break; case 'foeheal': this.puff(e.x, e.y + .6, z, 16, 0x9cf27a, .1, 3, { up: 3, g: -2 }); this.float(e.x, e.y + 1.4, z, 'yum', '#9cf27a', 22); break;
      case 'bolt': this.beam(e.x, e.y, z, 0xfff6a0); this.shake = Math.max(this.shake, .4); break; case 'parry': this.float(e.x, e.y + 1.5, z, 'nice hop!', '#d5b8ff', 24); this.puff(e.x, e.y + .5, z, 24, 0xd5b8ff, .1, 7); break;
      case 'hook': this.line(e); break; case 'reflect': this.float(e.x, e.y + .6, z, 'returned!', '#ffe14d', 20); this.puff(e.x, e.y, z, 14, 0xffe14d, .1, 6); this.shake = Math.max(this.shake, .25); break;
      case 'moult': case 'second': case 'rise': case 'back': this.puff(e.x, e.y + .5, z, 34, [0xffffff, 0xffe9a8], .15, 6, { g: 0 }); if (e.type === 'moult') this.float(e.x, e.y + 1.6, z, 'encore!', '#fff', 26); if (e.type === 'second') this.float(e.x, e.y + 1.6, z, 'hang in there!', '#fff', 24); if (e.type === 'rise') { this.focus.x = e.x; this.focus.y = e.y; } break;
      case 'flag': this.puff(e.x, e.y + 2, -2, 20, [0xff5c4d, 0xffd24a, 0xffffff], .11, 5); this.float(e.x, e.y + 3, -2, 'flag!', '#fff', 22); break; case 'down': this.shake = 1; this.puff(e.x, e.y + .5, z, 40, [0xffffff, 0xff8a9a], .16, 8); break;
      case 'nosap': this.float(this.w.p.x, this.w.p.y + 1.5, z, 'not enough mana', '#ffd98a', 17); break; case 'bristle': this.float(e.x, e.y + 1.4, z, 'prickly!', '#ff7a8a', 20); break; case 'rush': this.puff(e.x, e.y + .5, z, 26, 0xffe14d, .1, 7); break;
      case 'drain': this.float(e.x, e.y + 1.4, z, 'slurp', '#d5b8ff', 18); break; case 'webbed': this.float(e.x, e.y + 1.4, z, 'stuck!', '#fff', 20); break; case 'eat': this.float(e.x, e.y + 1.6, z, 'drinking: hit now!', '#ffd24a', 20); break; case 'fizz': this.float(e.x, e.y + 1, z, 'fzzz', '#ffb35c', 20); break;
      case 'zone': if (['cut', 'jab', 'thud', 'drop', 'leg', 'rain', 'thorn', 'worm', 'boom'].includes(e.kind) && e.kind !== 'jab') { this.shake = Math.max(this.shake, e.team === 'foe' ? .3 : .15); this.puff(e.x, e.y + .5, z, 8, dust, .12, 4, { up: 2 }); } break;
      case 'say': this.say(e.text, e.f); break; case 'twinpower': this.say(POWERS[e.id].icon + ' ' + POWERS[e.id].name, e.f, 1.5); break;
    }
  }
  say(text, f, life = 3.2) { this.says = this.says.filter(s => s.f !== f); this.says.push({ text, f, life, at: () => f.dead ? null : [f.x, f.y + f.h + .75, LANE_Z[f.lane]] }); }
  float(x, y, z, text, color, size) { if (this.floats.length > 26) this.floats.shift(); this.floats.push({ x: x + (Math.random() - .5) * .4, y, z, text: String(text), color, size, t: 0 }); }
  beam(x, y, z, c) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.16, .3, 13, 8), basic(c, { blending: THREE.AdditiveBlending, depthWrite: false })); m.position.set(x, y + 6.5, z); this.scene.add(m); const i = { t: 0 }; (this.fades ||= []).push({ m, life: .25, i }); }
  line(e) { const len = Math.hypot(e.tx - e.x, e.ty - e.y - .5), m = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, len, 6), basic(e.foe ? 0xff8a9a : 0xffe0b0)); m.position.set((e.x + e.tx) / 2, (e.y + .5 + e.ty) / 2, LANE_Z[e.lane]); m.rotation.z = Math.atan2(e.ty - e.y - .5, e.tx - e.x) - Math.PI / 2; this.scene.add(m); (this.fades ||= []).push({ m, life: .22, i: { t: 0 } }); }

  project(x, y, z) { P3.set(x, y, z).project(this.cam); return [(P3.x + 1) / 2 * this.W, (1 - P3.y) / 2 * this.H]; }
  drawOver(dt) {
    for (const f of this.fades || []) { f.i.t += dt; f.m.material.opacity = 1 - f.i.t / f.life; if (f.i.t > f.life) { this.scene.remove(f.m); f.gone = true; } } if (this.fades) this.fades = this.fades.filter(f => !f.gone);
    const c = this.c2, w = this.w; c.setTransform(this.D, 0, 0, this.D, 0, 0); c.clearRect(0, 0, this.W, this.H); c.textAlign = 'center'; c.lineJoin = 'round'; const font = n => { c.font = `${Math.round(n * .95)}px Pixel, monospace`; };
    for (const f of w.foes) { if (f.hidden || f.boss || Math.abs(f.x - this.focus.x) > 15) continue; if (f.hp < f.max && !f.fake) { const [x, y] = this.project(f.x, f.y + f.h * 1.05 + .3, LANE_Z[f.lane]); c.fillStyle = '#0009'; c.beginPath(); c.rect(x - 19, y - 4, 38, 7, 3.5); c.fill(); c.fillStyle = f.elite ? '#ffc93d' : '#ff6a5c'; c.beginPath(); c.rect(x - 18, y - 3, Math.max(4, 36 * f.hp / f.max), 5, 2.5); c.fill(); } }
    for (const f of w.foes) if (f.tell && !f.hidden) { const [x, y] = this.project(f.x, f.y + f.h + .7, LANE_Z[f.lane]); font(f.boss ? 38 : 30); c.lineWidth = 6; c.strokeStyle = '#7a0f1a'; c.fillStyle = '#ffe14d'; c.strokeText('!', x, y); c.fillText('!', x, y); }
    this.floats = this.floats.filter(f => (f.t += dt) < .85); for (const f of this.floats) { const [x, y] = this.project(f.x, f.y + f.t * 1.5, f.z), k = Math.min(1, f.t * 9); c.globalAlpha = Math.min(1, (0.85 - f.t) * 4); font(f.size * (.6 + .4 * k) | 0); c.lineWidth = 5; c.strokeStyle = '#23122fcc'; c.strokeText(f.text, x, y); c.fillStyle = f.color; c.fillText(f.text, x, y); } c.globalAlpha = 1;
    this.says = this.says.filter(s => (s.life -= dt) > 0); for (const s of this.says) { const at = s.at(); if (!at) { s.life = 0; continue; } let [x, y] = this.project(...at); font(16); const [pic, words] = splitIcon(s.text), wd = Math.min(this.W - 20, c.measureText(words).width + 26 + (pic ? 28 : 0)); x = clamp(x, wd / 2 + 8, this.W - wd / 2 - 8); y = Math.max(96, y); c.fillStyle = '#1e1028'; c.fillRect(x - wd / 2 - 3, y - 27, wd + 6, 40); c.fillStyle = '#fff5df'; c.fillRect(x - wd / 2, y - 24, wd, 34); c.fillRect(x - 5, y + 10, 10, 5); c.fillRect(x - 2, y + 15, 5, 4); c.fillStyle = '#1e1028'; if (pic) { c.imageSmoothingEnabled = false; c.drawImage(pic, x - wd / 2 + 9, y - 20, 27, 27); } c.fillText(words, x + (pic ? 14 : 0), y - 1, wd - 14); }
  }
}
const SHOTC = { slime: 0xb8d94a, flour: 0xb56bff, web: 0xffffff, seed: 0xff8a3d, note: 0xffd24a, berry: 0x9a93a8, wave: 0xffe0a0 };
const SHOT = {
  seed: { glow: true, make: () => [part(S2, 0xffe27a, .06, 0, 0, { s: .17 }), part(S2, 0xff7a2e, -.06, 0, 0, { s: [.3, .22, .22] }), part(CO, 0xe8452c, -.36, 0, 0, { s: [.17, .4, .17], r: [0, 0, Math.PI / 2] })] }, note: { glow: true, make: () => [part(new THREE.OctahedronGeometry(1), 0xffe27a, 0, 0, 0, { s: [.3, .15, .15] }), part(new THREE.OctahedronGeometry(1), 0xffffff, 0, 0, 0, { s: [.1, .28, .1] })] },
  slime: { make: () => [part(S2, 0xc6e05a, 0, 0, 0, { s: [.4, .34, .34], to: 0x7a9a2a })] }, flour: { make: () => [part(S2, 0xb56bff, 0, -.05, 0, { s: .3 }), part(CY, 0xe9dcff, 0, .28, 0, { s: [.09, .18, .09] }), part(CY, 0x9a6236, 0, .4, 0, { s: [.11, .08, .11] })] },
  web: { glow: true, make: () => [0, 1, 2].map(i => rod(0xffffff, [-Math.cos(i * 1.047) * .5, -Math.sin(i * 1.047) * .5, 0], [Math.cos(i * 1.047) * .5, Math.sin(i * 1.047) * .5, 0], .025)).concat([.2, .36].map(r => part(new THREE.TorusGeometry(r, .022, 5, 12), 0xffffff))) },
  berry: { make: () => [part(new THREE.IcosahedronGeometry(1, 1), 0xa59db5, 0, 0, 0, { s: .58, to: 0x5f586e }), part(BX, 0x6fae4f, 0, .5, 0, { s: [.4, .12, .4] }), part(BX, 0x3a3550, .2, .1, .5, { s: [.3, .07, .08], r: [0, 0, .6] })] },
  wave: { glow: true, make: () => [0, 1, 2].map(i => part(CO, [0xffd98a, 0xffeec2, 0xffffff][i], -i * .3, .42 - i * .1, 0, { s: [.26, .95 - i * .24, .85], r: [0, 0, -.35] })) },
  blade: { glow: true, make: () => [part(new THREE.TorusGeometry(.42, .09, 6, 16, 2.6), 0xe6ff9a), part(new THREE.TorusGeometry(.42, .09, 6, 16, 2.6), 0xc2f05a, 0, 0, 0, { r: [0, 0, 3.14] })] },
};
const ZONE = {
  thorn: (z, w, d) => { const L = []; for (let i = 0; i < 4; i++) L.push(part(CO, i % 2 ? 0xd9f6ff : 0x8fdcff, (i % 2 - .5) * w * .5, .75, (i / 3 - .5) * d * .7, { s: [.2, 1.6 + (i % 2) * .4, .2], to: 0x3f8fd8 })); return pop(L); },
  leg: (z, w, d) => pop([part(CO, 0x4a3569, 0, 1.6, 0, { s: [.4, 4.4, .4], r: [Math.PI, 0, 0], to: 0x1d1430 })]), worm: () => new THREE.Group(),
  cut: (z, w, d) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 8), basic(0xffffff, { opacity: .85, depthWrite: false })); m.position.y = .7; m.scale.set(w / 2, .16, d * .3); m.userData.anim = q => { const k = clamp(q.life / .16, 0, 1); m.material.opacity = k * .9; m.scale.y = .26 * k; }; return m; },
  beam: (z, w) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(w / 2, w / 2, 16, 16, 1, true), basic(0xf6ff9a, { blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })); m.position.y = 8; m.userData.anim = q => { m.material.opacity = clamp(q.life / .16, 0, 1) * .8; }; return m; },
  spore: (z, w, d) => { const g = new THREE.Group(), geo = new THREE.SphereGeometry(1, 10, 8), mat = basic(z.team === 'foe' ? 0xb04fc4 : 0x8fd64a, { opacity: .26, depthWrite: false }); for (let i = 0; i < 11; i++) { const m = new THREE.Mesh(geo, mat); m.userData = { a: i * 2.4, r: .45 + (i % 4) * .16 }; m.position.set((i / 10 - .5) * w * .85, .5 + (i % 3) * .5, ((i * 7 % 5) / 4 - .5) * d * .7); g.add(m); } g.userData.anim = (q, l, t) => { mat.opacity = .26 * clamp(q.life * 1.5, 0, 1); for (const m of g.children) m.scale.setScalar(m.userData.r * (1 + Math.sin(t * 2 + m.userData.a) * .18)); }; return g; },
  boom: () => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), basic(0xffb84d, { opacity: .8, depthWrite: false })); m.userData.anim = q => { const k = 1 - q.life / .16; m.scale.setScalar(.5 + k * 1.3); m.material.opacity = (1 - k) * .85; }; return m; },
};
ZONE.bang = z => { const m = ZONE.boom(); m.userData.anim = q => { const k = 1 - q.life / .1; m.scale.setScalar(.6 + k * 1.8); m.material.opacity = (1 - k) * .85; }; return m; };
function pop(list) { const m = new THREE.Mesh(merge(list), paint); m.castShadow = true; m.userData.anim = (z, live) => { m.scale.y = live ? clamp(m.scale.y + .25, 0, 1) : .01; if (z.life < .12) m.scale.y = clamp(z.life / .12, .01, 1); }; m.scale.y = .01; return m; }
