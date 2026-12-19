// Hole Foods: drag a hole around a supermarket; groceries that fit tip in and it grows.
// Swallow as much as you can in 60 seconds.
import * as THREE from './lib/three.module.min.js';

const ROOM_W = 7;           // half-width of the room
const ROOM_D = 10;          // half-depth
const START_R = 0.45;       // hole radius at the start
const MAX_R = 2.3;          // it stops growing at a third of the room's width
const ROUND = 60;           // seconds
const RESTOCK = 2;          // seconds until a swallowed item is replaced
const DROP_HEIGHT = 8;
const END_PAUSE = 500;      // ms the end screen ignores taps, so a swipe can't skip it
const BEST_KEY = 'hole-foods.best';
const GROWTH = 33;          // points needed to double the hole's area
const FIT = 0.95;           // an item fits once its size is under this share of the hole
const MAX_SPEED = 24;       // hole speed cap, so a fast flick can't jump over items
const DRAG_GAIN = 2.3;      // one comfortable swipe crosses the room
const GRAVITY = 22;
const PITCH = 1.05;         // camera angle above the floor, in radians
const FOV = 40;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const $ = (id) => document.getElementById(id);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// ---------- scene ----------

const canvas = $('view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new THREE.Scene();
scene.background = new THREE.Color('#2b2340');
const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 80);
scene.add(new THREE.HemisphereLight('#ffffff', '#b59a8c', 2.2));
const sun = new THREE.DirectionalLight('#fff4e0', 1.8);
sun.position.set(-4, 9, 5);
scene.add(sun);

// Shared by the floor and shadows (cut out the hole) and the items (darken with depth).
const hole = { value: new THREE.Vector3(0, 0, START_R) };   // x, z, radius
const depth = { value: 3 };

function cutHole(material) {
  material.onBeforeCompile = (s) => {
    s.uniforms.uHole = hole;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vFloor;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 fp = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          fp = instanceMatrix * fp;
        #endif
        vFloor = (modelMatrix * fp).xz;`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vFloor;\nuniform vec3 uHole;')
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        if (distance(vFloor, uHole.xy) < uHole.z) discard;`);
  };
  return material;
}

function darkenBelowFloor(material) {
  material.onBeforeCompile = (s) => {
    s.uniforms.uDepth = depth;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vHeight;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vHeight = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).y;`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vHeight;\nuniform float uDepth;')
      .replace('#include <opaque_fragment>', `outgoingLight *= smoothstep(-uDepth, 0.0, vHeight);
        #include <opaque_fragment>`);
  };
  return material;
}

function tileTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#fff3e2'; g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#f6d9c4'; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(ROOM_W / 2, ROOM_D / 2);
  t.anisotropy = 4;
  return t;
}

const flat = (geometry) => geometry.rotateX(-Math.PI / 2);

scene.add(new THREE.Mesh(
  flat(new THREE.PlaneGeometry(ROOM_W * 2, ROOM_D * 2)),
  cutHole(new THREE.MeshLambertMaterial({ map: tileTexture() })),
));

const wallMaterial = new THREE.MeshLambertMaterial({ color: '#ff7a66' });
for (const [w, h, d, x, z] of [
  [ROOM_W * 2 + 0.8, 1.2, 0.4, 0, -ROOM_D - 0.2],
  [ROOM_W * 2 + 0.8, 0.4, 0.4, 0, ROOM_D + 0.2],
  [0.4, 0.8, ROOM_D * 2, -ROOM_W - 0.2, 0],
  [0.4, 0.8, ROOM_D * 2, ROOM_W + 0.2, 0],
]) {
  const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMaterial);
  wall.position.set(x, h / 2, z);
  scene.add(wall);
}

// Ground outside the walls, so the well never shows through beyond the room.
const outside = new THREE.MeshBasicMaterial({ color: scene.background });
for (const [w, d, x, z] of [
  [60, 20, 0, ROOM_D + 10.2],
  [20, ROOM_D * 2 + 1, -ROOM_W - 10.2, 0],
  [20, ROOM_D * 2 + 1, ROOM_W + 10.2, 0],
]) {
  const ground = new THREE.Mesh(flat(new THREE.PlaneGeometry(w, d)), outside);
  ground.position.set(x, 0, z);
  scene.add(ground);
}

// The well is one unit wide and deep, and gets scaled to the hole's size.
const well = new THREE.Group();
const pipeGeometry = new THREE.CylinderGeometry(1, 1, 1, 48, 1, true).translate(0, -0.5, 0);
const pipeColors = [];
for (let i = 0; i < pipeGeometry.attributes.position.count; i++) {
  const c = new THREE.Color(pipeGeometry.attributes.position.getY(i) > -0.5 ? '#8a5a78' : '#0d0814');
  pipeColors.push(c.r, c.g, c.b);
}
pipeGeometry.setAttribute('color', new THREE.Float32BufferAttribute(pipeColors, 3));
well.add(
  new THREE.Mesh(pipeGeometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })),
  new THREE.Mesh(flat(new THREE.CircleGeometry(1, 48)).translate(0, -1, 0), new THREE.MeshBasicMaterial({ color: '#0d0814' })),
);
const rim = new THREE.Mesh(flat(new THREE.RingGeometry(0.98, 1.07, 48)), new THREE.MeshBasicMaterial({ color: '#4b3358' }));
rim.position.y = 0.015;
scene.add(well, rim);

// ---------- groceries ----------

// Join coloured parts into one geometry, so each kind of item is a single draw call.
function merge(parts) {
  const position = [], normal = [], color = [];
  for (const [part, hex] of parts) {
    const g = part.index ? part.toNonIndexed() : part;
    const c = new THREE.Color(hex);
    for (const v of g.attributes.position.array) position.push(v);
    for (const v of g.attributes.normal.array) normal.push(v);
    for (let i = 0; i < g.attributes.position.count; i++) color.push(c.r, c.g, c.b);
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  out.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
  return out;
}

const ball = (x, y, z) => [new THREE.IcosahedronGeometry(0.13, 1).translate(x, y, z), '#ffffff'];
const tube = (r, h, y) => new THREE.CylinderGeometry(r, r, h, 20).translate(0, y, 0);

// size: footprint radius, used for fitting in the hole. Every geometry stands on y = 0.
const KINDS = [
  {
    name: 'cereal', count: 12, size: 0.8, points: 10,
    tints: ['#ff8a5c', '#ffd166', '#6ec6ff'],
    geometry: merge([
      [new THREE.BoxGeometry(1.4, 2, 0.5).translate(0, 1, 0), '#ffffff'],
      [new THREE.BoxGeometry(1.42, 0.35, 0.52).translate(0, 1.6, 0), '#7a3b5e'],
      [new THREE.CylinderGeometry(0.42, 0.42, 0.54, 24).rotateX(Math.PI / 2).translate(0, 0.75, 0), '#fff8e8'],
    ]),
  },
  {
    name: 'tin', count: 28, size: 0.5, points: 4,
    tints: ['#ff5d5d', '#ffb03b', '#4fb3ff', '#ff8fc7'],
    geometry: merge([
      [tube(0.48, 1, 0.5), '#ffffff'],
      [tube(0.5, 0.08, 0.04), '#b9bcc9'],
      [tube(0.5, 0.08, 1), '#b9bcc9'],
    ]),
  },
  {
    name: 'grapes', count: 60, size: 0.3, points: 1,
    tints: ['#8e4fd0', '#a53d8f', '#7560e0'],
    geometry: merge([
      ball(0, 0.13, 0.17), ball(0.15, 0.13, -0.08), ball(-0.15, 0.13, -0.08),
      ball(0.1, 0.32, 0.07), ball(-0.1, 0.32, 0.07), ball(0, 0.32, -0.11), ball(0, 0.48, 0),
      [new THREE.CylinderGeometry(0.025, 0.035, 0.2, 6).translate(0, 0.66, 0), '#c9b27a'],
    ]),
  },
];

const items = [];
const total = KINDS.reduce((sum, k) => sum + k.count, 0);
const shadows = new THREE.InstancedMesh(
  flat(new THREE.CircleGeometry(1, 20)),
  cutHole(new THREE.MeshBasicMaterial({ color: '#5a3550', transparent: true, opacity: 0.25, depthWrite: false })),
  total,
);
shadows.position.y = 0.008;
shadows.frustumCulled = false;
scene.add(shadows);

function freeSpot(size) {
  const mx = ROOM_W - size - 0.3, mz = ROOM_D - size - 0.3;
  for (let tries = 0; tries < 200; tries++) {
    const spot = { x: (Math.random() * 2 - 1) * mx, z: (Math.random() * 2 - 1) * mz };
    if (Math.hypot(spot.x - hole.value.x, spot.z - hole.value.y) > hole.value.z + size + 1 &&
        items.every((o) => o.state === 'gone' ||
          Math.hypot(o.x - spot.x, o.z - spot.z) > o.kind.size + size + 0.05)) return spot;
  }
  return null;
}

const UP = new THREE.Vector3(0, 1, 0);
const m = new THREE.Matrix4(), p = new THREE.Vector3(), s = new THREE.Vector3();
const q = new THREE.Quaternion(), qYaw = new THREE.Quaternion(), axis = new THREE.Vector3();

function place(item) {
  axis.set(item.dirZ, 0, -item.dirX);       // tips the top towards (dirX, dirZ)
  q.setFromAxisAngle(axis, item.tilt).multiply(qYaw.setFromAxisAngle(UP, item.yaw));
  m.compose(p.set(item.x, item.y, item.z), q, s.setScalar(item.state === 'gone' ? 0 : 1));
  item.kind.mesh.setMatrixAt(item.index, m);
  item.kind.mesh.instanceMatrix.needsUpdate = true;
}

function placeShadow(item, scale) {
  m.makeScale(scale, 1, scale).setPosition(item.x + 0.06, 0, item.z - 0.04);
  shadows.setMatrixAt(item.id, m);
  shadows.instanceMatrix.needsUpdate = true;
}

// Put an item on the floor, or in the air above it. If there's no room, try again shortly.
function stock(item, y) {
  const spot = freeSpot(item.kind.size);
  if (spot) {
    Object.assign(item, spot, {
      y, yaw: (Math.random() - 0.5) * 1.2, tilt: 0, vy: 0, state: y > 0 ? 'dropping' : 'standing',
    });
  } else {
    item.state = 'gone';
    item.wait = 0.5;
  }
  place(item);
  placeShadow(item, shadowSize(item));
}

const shadowSize = (item) => item.state === 'gone' ? 0 : item.kind.size * 1.1 * (1 - item.y / DROP_HEIGHT * 0.8);

for (const kind of KINDS) {
  kind.mesh = new THREE.InstancedMesh(
    kind.geometry,
    darkenBelowFloor(new THREE.MeshLambertMaterial({ vertexColors: true })),
    kind.count,
  );
  kind.mesh.frustumCulled = false;
  scene.add(kind.mesh);
  for (let index = 0; index < kind.count; index++) {
    const item = {
      kind, index, id: items.length, x: 0, y: 0, z: 0,
      yaw: 0, tilt: 0, spin: 0, vy: 0, dirX: 1, dirZ: 0, wait: 0, state: 'gone',
    };
    items.push(item);
    kind.mesh.setColorAt(index, new THREE.Color(pick(kind.tints)));
  }
}

// ---------- input: the hole copies the thumb's movement from wherever it lands ----------

const target = { x: 0, z: 0 };
let thumb = null, unitsPerPixel = 0.01;

canvas.addEventListener('pointerdown', (e) => {
  if (phase === 'over') {
    if (performance.now() - endedAt > END_PAUSE) newGame();
    return;
  }
  if (thumb) return;
  thumb = { id: e.pointerId, x: e.clientX, y: e.clientY };
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (!thumb || e.pointerId !== thumb.id) return;
  target.x += (e.clientX - thumb.x) * unitsPerPixel * DRAG_GAIN;
  target.z += (e.clientY - thumb.y) * unitsPerPixel * DRAG_GAIN / Math.sin(PITCH);
  thumb.x = e.clientX;
  thumb.y = e.clientY;
  keepTargetInRoom();
  if (phase === 'ready') {
    phase = 'playing';
    $('hint').classList.add('gone');
  }
});
const release = (e) => { if (thumb && e.pointerId === thumb.id) thumb = null; };
canvas.addEventListener('pointerup', release);
canvas.addEventListener('pointercancel', release);
document.addEventListener('gesturestart', (e) => e.preventDefault());   // iOS pinch zoom
document.addEventListener('contextmenu', (e) => e.preventDefault());

function keepTargetInRoom() {
  const h = hole.value;
  target.x = clamp(target.x, -ROOM_W + h.z, ROOM_W - h.z);
  target.z = clamp(target.z, -ROOM_D + h.z, ROOM_D - h.z);
}

// ---------- game loop ----------

let phase = 'ready';         // ready -> playing -> over
let points = 0, timeLeft = ROUND, endedAt = 0;
let best = 0;
try { best = Number(localStorage.getItem(BEST_KEY)) || 0; } catch { /* storage blocked: no saved best */ }

function newGame() {
  phase = 'ready';
  points = 0;
  timeLeft = ROUND;
  thumb = null;
  hole.value.set(0, 0, START_R);
  target.x = target.z = 0;
  for (const item of items) item.state = 'gone';
  for (const item of items) stock(item, 0);      // biggest first, so they find room
  $('score').textContent = 0;
  $('end').hidden = true;
  $('hint').classList.remove('gone');
  showTime();
}

function endGame() {
  phase = 'over';
  endedAt = performance.now();
  thumb = null;
  target.x = hole.value.x;
  target.z = hole.value.y;
  for (const item of items) if (item.state === 'falling') score(item);   // already in: it counts
  const beaten = points > best;
  if (beaten) {
    best = points;
    try { localStorage.setItem(BEST_KEY, best); } catch { /* storage blocked */ }
  }
  $('final').textContent = points;
  $('best').textContent = beaten ? 'New best!' : `Best ${best}`;
  $('end').hidden = false;
}

function score(item) {
  points += item.kind.points;
  $('score').textContent = points;
}

function showTime() {
  const text = String(Math.ceil(timeLeft));
  if ($('time').textContent !== text) $('time').textContent = text;
  $('time').classList.toggle('low', timeLeft <= 10);
}

function tick(dt) {
  if (phase !== 'playing') return;
  timeLeft = Math.max(0, timeLeft - dt);
  showTime();
  if (timeLeft === 0) endGame();
}

function moveHole(dt) {
  const h = hole.value;
  const goal = Math.min(MAX_R, START_R * Math.sqrt(1 + points / GROWTH));
  h.z += (goal - h.z) * (1 - Math.exp(-8 * dt));
  keepTargetInRoom();
  const dx = target.x - h.x, dz = target.z - h.y, d = Math.hypot(dx, dz);
  const step = d > 0 ? Math.min(1, MAX_SPEED * dt / d) : 0;
  h.x += dx * step;
  h.y += dz * step;
  depth.value = 1.6 + h.z * 2.2;
  well.position.set(h.x, 0, h.y);
  well.scale.set(h.z, depth.value, h.z);
  rim.position.set(h.x, 0.015, h.y);
  rim.scale.set(h.z, 1, h.z);
}

function updateItem(item, dt, now) {
  if (item.state === 'gone') {
    item.wait -= dt;
    if (item.wait <= 0 && phase === 'playing') stock(item, DROP_HEIGHT);
    return;
  }
  if (item.state === 'dropping') {
    item.vy -= GRAVITY * dt;
    item.y = Math.max(0, item.y + item.vy * dt);
    if (item.y === 0) { item.vy = 0; item.state = 'standing'; }
    place(item);
    placeShadow(item, shadowSize(item));
    return;
  }

  const h = hole.value, size = item.kind.size;
  let dx = h.x - item.x, dz = h.y - item.z;
  const d = Math.hypot(dx, dz);

  if (item.state === 'standing') {
    if (phase === 'over') return;
    const over = d < h.z;                   // its middle is past the edge
    if (over || item.tilt) {
      if (d > 0.001) { item.dirX = dx / d; item.dirZ = dz / d; }
      if (over && size <= h.z * FIT) {
        item.state = 'falling';
        item.spin = 2.5;
        placeShadow(item, 0);
      } else {
        item.tilt = over ? 0.05 * Math.sin(now * 0.03) : 0;   // too big: just wobble
      }
      place(item);
    }
    return;
  }

  // Falling: tip over the edge, drop, and stay inside the well even if the hole moves.
  item.spin += 14 * dt;
  item.tilt = Math.min(item.tilt + item.spin * dt, 2.6);
  if (item.tilt > 0.35) item.vy -= GRAVITY * dt;
  item.y += item.vy * dt;
  const room = Math.max(0, h.z - size);
  if (d > room) {
    const pull = (d - room) / d * (1 - Math.exp(-14 * dt));
    item.x += dx * pull;
    item.z += dz * pull;
    dx = h.x - item.x; dz = h.y - item.z;
    const far = Math.hypot(dx, dz);
    if (far > h.z) {                        // hole moved away fast: carry it along
      item.x = h.x - dx / far * h.z;
      item.z = h.y - dz / far * h.z;
    }
  }
  if (item.y < -depth.value) {
    item.state = 'gone';
    item.wait = RESTOCK;
    if (phase === 'playing') score(item);
  }
  place(item);
}

const look = new THREE.Vector3();

function moveCamera(dt) {
  const h = hole.value;
  const aspect = canvas.clientWidth / canvas.clientHeight;
  const halfTan = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  const distance = (3.6 + h.z * 1.3) / (halfTan * Math.min(aspect, 0.8));
  unitsPerPixel = 2 * distance * halfTan / canvas.clientHeight;
  const ease = 1 - Math.exp(-7 * dt);
  look.x += (h.x * 0.85 - look.x) * ease;
  look.z += (clamp(h.y, -ROOM_D + 5, ROOM_D - 5) - look.z) * ease;   // less empty space past the walls
  camera.position.set(look.x, Math.sin(PITCH) * distance, look.z + Math.cos(PITCH) * distance);
  camera.lookAt(look);
}

function resize() {
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  camera.aspect = canvas.clientWidth / canvas.clientHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

newGame();
let last = performance.now();
renderer.setAnimationLoop((now) => {
  const dt = clamp((now - last) / 1000, 0, 0.05);   // no big jump after the app was in the background
  last = now;
  tick(dt);
  moveHole(dt);
  for (const item of items) updateItem(item, dt, now);
  moveCamera(dt);
  renderer.render(scene, camera);
});
