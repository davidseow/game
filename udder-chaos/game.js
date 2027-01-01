// Screens, thumbs and drawing. The rules are in core.js.
import { CORNERS, Round, makeChart, seats, herd, accuracy, verdict, pick, COWS } from './core.js';
import { cowHead, GLASS, milkPath, belly, udder, teatPath, hoof, tail, rump, nailFile, snooze } from './cow.js';
import { NAMES, LINES, BLIND, EXITS, SITS, BORED, WIN, PLACES, CAPTIONS, REVIEWS } from './lines.js';
import { sfx, beat as band, wake, suspend, inRound, isMuted, setMuted } from './sound.js';
import { track } from './analytics.js';
import * as cam from './photo.js';

const $ = id => document.getElementById(id), app = $('app'), sheet = $('sheet'), barn = $('barn'), cv = $('splash'), cx2 = cv.getContext('2d');
const test = new URLSearchParams(location.search).has('test'), INK = '#2a1a22';
const headSvg = (cow, mood, cls = '') => `<svg class="head ${cls}" viewBox="-78 -88 156 160">${cowHead(cow, mood)}</svg>`;

let screen = 'title', cow = COWS[0], round = null, chart = null, t0 = 0, last = null, timers = [];
// names: who sits in each corner ('' for an empty one). crew: who is still in. out: who has been kicked, first to go first.
let names = ['', '', '', ''], crew = seats(4), out = [], wins = [0, 0, 0, 0], cows = [], games = 0, tally = []; // tally: each corner's pulls added up over the whole game, for the cow's reviews
const sat = new Set(); // who was sat on instead of kicked
const bots = new Set(), later = (ms, f) => timers.push(setTimeout(f, ms)), clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

// ---- The udder and the bowls -------------------------------------------------------------------------------------
let W = 390, H = 844, S = 1, el = {};
const teats = CORNERS.map(c => ({ ...c, x: 0, y: 0, vx: 0, vy: 0, held: null, pull: 0, wantO: 0, wantS: 0, full: false, glow: 0, tint: '#fff', word: '', wordT: 0, botAt: 0, fill: 0, fillTo: 0, slosh: 0, swell: 0, puff: 0, pv: 0 }));
function layout() {
  W = innerWidth; H = innerHeight; S = Math.min(W / 390, H / 720, 1.6);
  for (const q of teats) { // the same reach for everyone; the bowls sit out in the corners
    q.bx = q.ux * 104 * S; q.by = q.uy * 104 * S; q.rx = q.ux * 160 * S; q.ry = q.uy * 160 * S; q.max = 66 * S; q.rest = 56 * S; if (q.held === null) { q.x = q.rx; q.y = q.ry; }
    q.wx = q.sx * (Math.min(W / 2, 290 * S) - 60 * S); q.wy = q.sy * Math.min(H / 2 - 74 * S, 330 * S);
  }
  const d = Math.min(devicePixelRatio || 1, 2); cv.width = W * d; cv.height = H * d; cx2.setTransform(d, 0, 0, d, 0, 0);
  app.style.setProperty('--sy', `${Math.round(Math.min(292 * S, H / 2 - 56))}px`); app.style.setProperty('--sw', `${Math.round(Math.min(170 * S, W - 232 * S))}px`); build();
}
function build() {
  barn.setAttribute('viewBox', `${-W / 2} ${-H / 2} ${W} ${H}`); app.style.setProperty('--ground', cow.ground);
  const grass = Array.from({ length: 26 }, (_, i) => { const x = ((i * 83) % 100 / 100 - .5) * W, y = ((i * 47 + 13) % 100 / 100 - .5) * H; return `<path d="M${x} ${y} q5 -13 1 -20 M${x + 5} ${y} q3 -9 10 -13" stroke="#fff" stroke-opacity=".2" stroke-width="3.5" fill="none" stroke-linecap="round"/>`; }).join('');
  const label = (q, i, y, s, size) => `<text text-anchor="middle" y="${y * S}" font-size="${Math.min(size, 186 / Math.max(6, names[i].length)) * S}" font-weight="900" fill="#fff" stroke="${INK}" stroke-width="4" paint-order="stroke">${s}</text>`;
  const bowl = (q, i) => { const turn = q.sy < 0 ? 180 : 0;
    if (!names[i]) return ''; if (out.includes(i)) return `<g opacity=".75" transform="translate(${q.wx} ${q.wy}) rotate(${turn})"><text text-anchor="middle" y="${12 * S}" font-size="${40 * S}">${sat.has(i) ? '🍑' : '🥾'}</text>${label(q, i, 40, names[i], 15)}</g>`;
    return `<g id="w${i}" transform="translate(${q.wx} ${q.wy})"><g transform="rotate(${turn})">${label(q, i, 60, names[i], 16)}<g id="j${i}"><clipPath id="c${i}"><path d="${GLASS}"/></clipPath><path d="${GLASS}" fill="${INK}" fill-opacity=".38"/><g clip-path="url(#c${i})"><path id="m${i}" fill="#fff"/>
      <path d="M-50 -14 h13 M-46 3 h11 M-37 20 h9" stroke="${q.color}" stroke-width="3.5"/></g><path d="${GLASS}" fill="none" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/><path d="${GLASS}" fill="none" stroke="${q.color}" stroke-width="5" stroke-linejoin="round"/><path d="M34 -24 C33 -4 27 10 18 18" stroke="#fff" stroke-opacity=".6" stroke-width="5" fill="none" stroke-linecap="round"/></g>
      <text id="p${i}" text-anchor="middle" y="${9 * S}" font-size="${24 * S}" font-weight="900" fill="#fff" stroke="${INK}" stroke-width="5" paint-order="stroke"></text><text id="k${i}" text-anchor="middle" y="${-42 * S}" font-size="${25 * S}"></text></g></g>`; };
  barn.innerHTML = `<rect x="${-W}" y="${-H}" width="${W * 2}" height="${H * 2}" fill="${cow.ground}"/>${grass}
    <g id="rig">${belly(cow, W, S)}</g><g id="bowls">${teats.map(bowl).join('')}</g>
    <g id="hoof">${hoof}</g><g id="rig2"><g id="bag">${udder(CORNERS, S)}</g>
    ${crew.map(i => { const q = teats[i]; return `<path id="t${i}" fill="url(#tip)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path id="s${i}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="${6 * S}" stroke-linecap="round"/><circle id="b${i}" cx="${q.bx}" cy="${q.by}" r="${17 * S}" fill="${q.color}" stroke="#fff" stroke-width="4"/><circle id="d${i}" r="0" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`; }).join('')}</g>
    ${[0, 1].map(k => `<g transform="rotate(${k * 180}) translate(0 ${178 * S})"><g id="f${k}"><g id="face${k}"></g><ellipse id="hot${k}" cy="-4" rx="31" ry="38" fill="#f0142b" opacity="0"/>${[-24, 22, -9, 30, 10].map((x, n) => `<path id="sw${k}${n}" d="M0 -8 C5 0 6 3 6 6 A6 6 0 0 1 -6 6 C-6 3 -5 0 0 -8Z" fill="#8fdcff" stroke="${INK}" stroke-width="2" opacity="0" data-x="${x}"/>`).join('')}</g></g>`).join('')}
    <g id="tail"></g>
    <g id="rings">${crew.map(i => { const q = teats[i]; return `<circle id="r${i}" cx="${q.bx}" cy="${q.by}" fill="none" stroke="#fff" stroke-width="6"/><text id="g${i}" text-anchor="middle" font-size="${17 * S}" font-weight="900" stroke="${INK}" stroke-width="4" paint-order="stroke" transform="rotate(${q.rot}) translate(0 ${66 * S})"/>`; }).join('')}</g><g id="bored"></g><g id="rump"></g>`;
  el = {}; for (const n of barn.querySelectorAll('[id]')) el[n.id] = n; el.tail.innerHTML = tail(cow); el.rump.innerHTML = rump(cow); el.rump.style.display = el.tail.style.display = el.hoof.style.display = 'none'; shownFace = '';
}
let shownFace = '', faceAt = 0, jolt = '', joltTill = 0, temper = 0, pulls = [], strain = 0, tug = 0, look = 0, lookTo = 0, rageBar = 0, rageTo = 0, toil = 0, swishAt = -1e9, kickAt = -1e9, kicked = -1, beatN = -1;
const drops = [];
/** Milk flies from the teat into that player's bowl. */
function squirt(i) {
  const q = teats[i]; q.swell = 0; q.pv -= 1.3; const ox = W / 2 + q.x, oy = H / 2 + q.y;
  const top = -q.sy * 24 * S; pulls.push(performance.now()); q.slosh = 1;
  for (let k = 0; k < 24; k++) drops.push({ x: ox, y: oy, ox, oy, tx: W / 2 + q.wx + (Math.random() - .5) * 62 * S, ty: H / 2 + q.wy + top + (Math.random() - .5) * 10 * S, t: -k * .006, d: .2 + Math.random() * .12, r: (2.5 + Math.random() * 5) * S, hit: true, splat: 0 });
  sfx.squirt(i, q.fillTo);
}
function flood(x = 0, y = 0) { for (let k = 0; k < 130; k++) { const a = Math.random() * 7, v = (60 + Math.random() * 420) * S, ox = W / 2 + x, oy = H / 2 + y; drops.push({ x: ox, y: oy, ox, oy, tx: ox + Math.cos(a) * v, ty: oy + Math.sin(a) * v, t: 0, d: .25 + Math.random() * .35, r: (5 + Math.random() * 15) * S, hit: false, splat: 0 }); } }

// ---- Thumbs ----------------------------------------------------------------------------------------------------
const thumbs = new Map(), active = () => screen === 'lobby' || screen === 'play';
const cornerOf = e => teats.findIndex(q => (e.clientX >= W / 2) === (q.sx > 0) && (e.clientY >= H / 2) === (q.sy > 0));
let heckled = 0;
addEventListener('pointerdown', e => {
  if (!active() || e.target.closest('#quit')) return; if (screen === 'lobby') { wake(); return start(); }
  const i = cornerOf(e), q = teats[i];
  if (out.includes(i) && performance.now() - heckled > 2500) { heckled = performance.now(); wake(); moo(1); say(`${names[i]}: ${pick(LINES.heckle)}`, 1100); } // kicked out, but not silenced
  if (q.held !== null || bots.has(i) || !crew.includes(i)) return;
  q.held = e.pointerId; q.wantO = q.wantS = 0; q.full = false; q.px = e.clientX; q.py = e.clientY; thumbs.set(e.pointerId, i); sfx.grab(i);
});
addEventListener('pointermove', e => { const q = teats[thumbs.get(e.pointerId)]; if (!q) return; const dx = e.clientX - q.px, dy = e.clientY - q.py; q.wantO = Math.max(-14 * S, Math.min(q.max, dx * q.ux + dy * q.uy)); q.wantS = Math.max(-34 * S, Math.min(34 * S, -dx * q.uy + dy * q.ux)); });
function place(q, out, side = 0) { q.pull = Math.max(0, out); q.x = q.rx + q.ux * out - q.uy * side; q.y = q.ry + q.uy * out + q.ux * side; q.vx = q.vy = 0; }
/** A held teat is stretchy: it follows the thumb at its own pace, about half a second to a full pull. */
function stretch(q, dt) { const now = (q.x - q.rx) * q.ux + (q.y - q.ry) * q.uy, side = -(q.x - q.rx) * q.uy + (q.y - q.ry) * q.ux, step = q.max / .5 * dt; place(q, now + Math.max(-step * 2, Math.min(step, q.wantO - now)), side + (q.wantS - side) * Math.min(1, dt * 14)); if (enough(q) && !q.full) { q.full = true; sfx.creak(); } }
const enough = q => q.pull >= q.max * .72; // far enough for a full squirt
addEventListener('pointerup', e => { const i = thumbs.get(e.pointerId); if (i === undefined) return; thumbs.delete(e.pointerId); wake(); letGo(i, clock(e)); });
/** When a touch happened. Some phones stamp touches with a clock that has drifted, so a stamp that is not from just now is ignored. */
function clock(e) { const now = performance.now(), age = now - e.timeStamp; return age >= 0 && age < 120 ? e.timeStamp : now; }
addEventListener('pointercancel', e => { // a palm or a fifth finger: the phone drops everyone, so nobody is blamed
  const i = thumbs.get(e.pointerId); if (i === undefined) return; thumbs.delete(e.pointerId); teats[i].held = null; teats[i].pull = 0; 
});
for (const n of ['touchstart', 'touchmove']) document.addEventListener(n, e => { if (active() && !e.target.closest?.('button')) e.preventDefault(); }, { passive: false });
for (const n of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(n, e => e.preventDefault());
function dropAll() { thumbs.clear(); for (const q of teats) { q.held = null; q.pull = 0; } }
function letGo(i, at) {
  const q = teats[i], ok = enough(q); q.held = null; q.pull = 0; q.vx = -q.ux * 700; q.vy = -q.uy * 700; if (screen !== 'play') return;
  if (!ok) { if (!round.result && at - t0 >= chart.ms * 3) round.stats[i].short++; sfx.boing(); note(q, 'Pull further!', '#fff'); return; }
  if (at - t0 < chart.ms * 3) { sfx.boing(); return note(q, 'Wait for it!', '#fff'); } // still counting in
  const r = round.release(i, at - t0); squirt(i); graded(i, r);
}
let slips = 0, spoke = 0;
const WORDS = { perfect: 'Perfect!', good: 'Good!' };
function note(q, word, tint) { q.word = word; q.wordT = 1; q.tint = tint; }
function graded(i, r) { // every pull fills the bowl; only the good ones get a word
  if (!r) return; const q = teats[i], ok = r.grade === 'perfect' || r.grade === 'good'; q.fillTo = round.bowl(i);
  if (ok) { note(q, WORDS[r.grade], r.grade === 'perfect' ? '#ffe14d' : '#9df08a'); q.glow = 1; } else if (r.grade !== 'free' && ++slips % 3 === 0) { react('shock', 520); moo(1); }
  if (r.together) { react('bliss', 900); say(pick(LINES.all), 1100, true); sfx.together(); moo(0); }
}
let mooed = 0;
/** She moos often, but never over herself. */
function moo(kind, gap = 1800) { const now = performance.now(); if (now - mooed < gap) return; mooed = now; sfx.moo(kind, cow.voice); }

// ---- The cow speaks, to both ends of the phone -------------------------------------------------------------------
let sayTimer;
function say(s, ms = 1900, big = false) { for (const n of app.querySelectorAll('.say')) { n.textContent = s; n.classList.toggle('big', big); n.classList.add('on'); } clearTimeout(sayTimer); sayTimer = setTimeout(hush, ms); spoke = performance.now(); }
function hush() { for (const n of app.querySelectorAll('.say')) n.classList.remove('on'); }

/** A face she cannot help, for a moment. */
function react(face, ms) { jolt = face; joltTill = performance.now() + ms; faceAt = 0; }

// ---- Every frame -------------------------------------------------------------------------------------------------
let before = performance.now();
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.033, (now - before) / 1000); before = now;
  if (screen === 'photo') return cameraFrame(); if (!active() && screen !== 'over') return;
  const t = now - t0;
  if (screen === 'play') step(t, now);
  for (const i of crew) {
    const q = teats[i];
    if (bots.has(i) && screen === 'play') bot(i, q, t);
    else if (q.held !== null) stretch(q, dt);
    else if (gag?.p === i && tugged((now - gag.at) / 1000)) place(q, q.max * tugged((now - gag.at) / 1000));
    else for (let k = 0; k < 2; k++) { const h = dt / 2; q.vx += (-(q.x - q.rx) * 900 - q.vx * 15) * h; q.vy += (-(q.y - q.ry) * 900 - q.vy * 15) * h; q.x += q.vx * h; q.y += q.vy * h; }
    el['t' + i].setAttribute('d', teatPath(q.bx, q.by, q.x, q.y, q.rest, S));
    const mx = q.x - q.bx, my = q.y - q.by, l = Math.hypot(mx, my) || 1, nx = -my / l, ny = mx / l, side = (nx + ny < 0 ? 9 : -9) * S * Math.min(1, q.rest / l); // a wet shine along the lit side
    el['s' + i].setAttribute('d', `M${q.bx + mx * .52 + nx * side} ${q.by + my * .52 + ny * side} L${q.bx + mx * .86 + nx * side} ${q.by + my * .86 + ny * side}`);
    q.swell = Math.min(1, q.swell + dt * 1.1); q.pv += ((q.swell * .075 - q.pull / q.max * .05 - q.puff) * 260 - q.pv * 9) * dt; q.puff += q.pv * dt; // each quarter fills up between pulls, and wobbles when it is squeezed
    const lobe = `translate(${q.sx * 24 * S * q.puff} ${q.sy * 24 * S * q.puff}) scale(${1 + q.puff})`; el['q' + i].setAttribute('transform', lobe); el['o' + i].setAttribute('transform', lobe);
    const bead = q.held === null ? Math.max(0, q.swell - .45) * 13 * S : 0; el['d' + i].setAttribute('r', bead); el['d' + i].setAttribute('cx', q.x + mx / l * (11 * S + bead * .5)); el['d' + i].setAttribute('cy', q.y + my / l * (11 * S + bead * .5)); // a bead of milk that cannot wait
    q.glow = Math.max(0, q.glow - dt * 2.6); q.wordT = Math.max(0, q.wordT - dt * 1.3); q.fill += (q.fillTo - q.fill) * Math.min(1, dt * 5);
    el['b' + i].setAttribute('fill', q.glow > .05 ? q.tint : q.color); el['b' + i].setAttribute('r', (17 + q.glow * 5) * S); q.slosh = Math.max(0, q.slosh - dt * 1.5);
    el['m' + i].setAttribute('d', milkPath(q.fill, q.slosh, now / 1000)); el['m' + i].setAttribute('opacity', q.fill > .004 ? 1 : 0); el['p' + i].textContent = round ? Math.round(q.fill * 100) + '%' : ''; const hop = Math.sin(q.slosh * Math.PI) * .1; el['j' + i].setAttribute('transform', `translate(0 ${2 * S}) scale(${S * (1 + hop)} ${S * (1 - hop)})`);
    el['g' + i].textContent = q.wordT > 0 ? q.word : ''; el['g' + i].setAttribute('fill', q.tint);
    const c = screen === 'play' && round && !round.result ? round.next(i) : null, left = c ? (c.t - t) / (chart.ms * 2) : 2, ring = el['r' + i]; // the ring closes on the beat
    if (left < 1 && left > -.25) { ring.setAttribute('r', (17 + 28 * Math.max(0, left)) * S); ring.setAttribute('opacity', Math.min(1, (1 - left) * 4)); ring.setAttribute('stroke', c.all ? '#ffe14d' : '#fff'); ring.setAttribute('stroke-width', left < .06 ? 10 : 6); } else ring.setAttribute('opacity', 0);
  }
  rageBar += (rageTo - rageBar) * Math.min(1, dt * 3); feel(now, dt, t);
  const drift = cow.quirk === 'drift' && screen === 'play' ? 1 : 0, dx = Math.sin(t / 1300) * 11 * S * drift, dy = Math.sin(t / 1900) * 18 * S * drift; for (const n of [el.rig, el.rig2, el.rings]) n.setAttribute('transform', `translate(${dx} ${dy}) rotate(${Math.sin(t / 1700) * 4 * drift})`);
  const w = (now - swishAt) / 2400; el.tail.style.display = w < 1 ? '' : 'none'; if (w < 1) el.tail.setAttribute('transform', `translate(${W * .62} ${-H * .06}) scale(${S * .85}) rotate(${40 + 100 * Math.sin(Math.min(1, w * 1.15) * Math.PI) * (1 + .1 * Math.sin(now / 90))})`);
  if (kicked >= 0) (sat.has(kicked) ? sit : boot)((now - kickAt) / 1000); else if (dither) hover((now - ditherAt) / 1000); if (gag) fidget((now - gag.at) / 1000); splash(dt);
}
/** Her face: she winces at each tug, grits her teeth when the pulls come quickly, and gets hot, sweaty and worn out as the round goes on. */
function feel(now, dt, t) {
  const live = screen === 'play' && round, most = Math.max(0, ...crew.map(p => teats[p].pull / teats[p].max)); pulls = pulls.filter(x => now - x < 2000);
  toil += ((live || screen === 'over' ? Math.max(...crew.map(p => teats[p].fill)) : 0) - toil) * Math.min(1, dt * 2); const quick = Math.max(0, Math.min(1, (pulls.length / crew.length - .5) / 1.1));
  strain += (Math.min(1, quick * .65 + toil * .45) - strain) * Math.min(1, dt * 3); tug += (most - tug) * Math.min(1, dt * 14);
  const face = now < joltTill ? jolt : screen === 'over' ? 'furious' : most > .45 ? (strain > .42 ? 'grimace' : 'wince') : rageBar > .8 ? 'furious' : rageBar > .5 ? 'cross' : toil > .6 ? 'tired' : strain > .3 ? 'uneasy' : live && toil > .15 ? 'calm' : 'happy';
  if (face !== shownFace && now - faceAt > 170) { for (const k of [0, 1]) el['face' + k].innerHTML = cowHead(cow, face); shownFace = face; faceAt = now; }
  const step = rageBar > .8 ? 3 : rageBar > .55 ? 2 : rageBar > .3 ? 1 : 0; if (step > temper && live) moo(step === 3 ? 3 : 2); temper = step;
  look += (lookTo - look) * Math.min(1, dt * 5); const shake = (strain * tug + (face === 'furious' ? .7 : 0)) * Math.sin(now / 19) * 3.5, nod = 1 + .035 * Math.max(0, Math.cos(t / (chart?.ms ?? 600) * Math.PI * 2));
  for (const k of [0, 1]) {
    el['f' + k].setAttribute('transform', `translate(${shake} 0) rotate(${k ? -look : look}) scale(${.84 * S * nod * (1 + tug * .07)} ${.84 * S * nod * (1 - tug * .09)})`); el['hot' + k].setAttribute('opacity', Math.min(.42, toil * .2 + rageBar * .25 + strain * tug * .14));
    for (let n = 0; n < 5; n++) { // beads of sweat: more of them, and faster, as she tires
      const d = el['sw' + k + n], wet = Math.max(0, Math.min(1, (Math.max(toil, strain * .7) - .12 - n * .14) * 6)), u = (now / (1500 - toil * 600) + n * .37) % 1, x = +d.dataset.x; d.setAttribute('opacity', wet * Math.min(1, u * 6, (1 - u) * 4)); d.setAttribute('transform', `translate(${x * (1 + u * .45)} ${-38 + u * u * 78}) scale(${.8 + u * .35})`);
    }
  }
}
let dither = null, ditherAt = 0; // the two farmers her hoof cannot choose between
const DITHER = 2.7; // seconds from the first twitch to the kick
/** Before the kick her hoof hangs over one farmer, then another, then stops to scratch her ear. Only for show: the loser is already known. */
function hover(k) {
  const over = i => [teats[i].wx * .8 - teats[i].ux * 40 * S, teats[i].wy * .8 - teats[i].uy * 40 * S], [a, b] = dither, side = teats[b].sx, end = teats[b].sy, itch = [side * 58 * S, end * 172 * S];
  const stops = [[0, [0, 0]], [.25, over(a)], [.8, over(a)], [1.15, over(b)], [1.65, over(b)], [1.85, itch], [2.45, itch], [2.6, [0, 0]], [9, [0, 0]]];
  const n = Math.max(1, stops.findIndex(s => s[0] > k)), [t1, p] = stops[n - 1], [t2, q] = stops[n], u = Math.min(1, Math.max(0, (k - t1) / (t2 - t1))), e = u * u * (3 - 2 * u), scratch = k > 1.85 && k < 2.45;
  const x = p[0] + (q[0] - p[0]) * e + (scratch ? Math.sin(k * 50) * 7 * S : 0), y = p[1] + (q[1] - p[1]) * e + Math.sin(k * (scratch ? 50 : 11)) * 5 * S;
  el.hoof.style.display = ''; el.hoof.setAttribute('transform', `translate(${x} ${y}) rotate(${Math.atan2(-x, y) * 180 / Math.PI}) scale(${.72 * S})`);
}
/** Her leg shoots out from the middle and sends the loser's bowl off the phone. */
function boot(k) {
  const q = teats[kicked], far = Math.hypot(q.wx, q.wy), nx = q.wx / far, ny = q.wy / far, reach = k < 0 ? 0 : k < .14 ? k / .14 : k < .55 ? 1 : Math.max(0, 1 - (k - .55) / .4);
  el.hoof.style.display = reach > 0 ? '' : 'none'; const d = far * reach - 40 * S; el.hoof.setAttribute('transform', `translate(${nx * d} ${ny * d}) rotate(${Math.atan2(-nx, ny) * 180 / Math.PI}) scale(${.72 * S})`);
  const f = Math.max(0, k - .12); el['w' + kicked]?.setAttribute('transform', `translate(${q.wx + nx * f * 1500} ${q.wy + ny * f * 1500}) rotate(${f * 1100})`);
}
const SIT = .3, LAND = 1.65; // how often she sits instead of kicking, and the seconds until she lands
let fate = new URLSearchParams(location.search).has('sit') || null; // for testing: ?sit always sits, and uc.sit(false) always kicks
/** Her bottom backs in from the far side in three goes, pauses, then drops on the loser's bowl and gets comfy. */
function sit(k) {
  const q = teats[kicked], ease = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, far = -q.sx * (W / 2 + 150 * S), u = [0, .45, .9].reduce((a, t) => a + ease((k - t) / .34) / 3, 0);
  const fall = Math.max(0, Math.min(1, (k - LAND + .15) / .15)) ** 2, after = Math.max(0, k - LAND), flat = after ? .28 * Math.exp(-after * 5) * Math.cos(after * 22) : 0, wiggle = after > .5 && after < 1.5 ? Math.sin((after - .5) * Math.PI * 6) * 7 : 0;
  el.hoof.style.display = 'none'; el.rump.style.display = '';
  el.rump.setAttribute('transform', `translate(${far + (q.wx - far) * u + wiggle * S} ${q.wy - q.sy * (118 - 82 * fall) * S}) rotate(${(q.sy < 0 ? 180 : 0) + wiggle}) scale(${S * (1 + flat)} ${S * (1 - flat)})`);
  el.rump.querySelector('.wag').setAttribute('transform', `rotate(${Math.sin(k * 7) * 14} 0 -84)`);
  if (after) el['w' + kicked].setAttribute('transform', `translate(${q.wx} ${q.wy + q.sy * 34 * S}) scale(1.5 .14)`);
}
const BORED_EVERY = 8000, BORED_ODDS = new URLSearchParams(location.search).has('bored') ? 1 : .3; // ?bored: a gag every time, for testing
const TUGS = [1.4, 2.3, 3.2]; // when she lets go of her own teat, in seconds
let gag = null, lastGag = '';
/** How hard she is pulling her own teat, 0 to 1. */
const tugged = k => { const n = TUGS.find(t => t > k); return n && n - k < .6 ? 1 - (n - k) / .6 : 0; };
/** Nobody has started the round, so she finds something to do. Only for show: the bowls stay empty. */
function bored() {
  const kind = pick(Object.keys(BORED).filter(g => g !== lastGag)), [open, close] = BORED[kind], p = kind === 'milk' ? pick(crew) : -1; lastGag = kind; gag = { kind, p, at: performance.now() }; track('bored', { gag: kind });
  el.bored.innerHTML = kind === 'milk' ? `<g class="paw">${hoof}</g>` : [0, 1].map(k => `<g transform="rotate(${k * 180}) translate(0 ${178 * S}) scale(${.84 * S})">${kind === 'file' ? nailFile(cow) : snooze}</g>`).join('');
  say(pick(open), 3000); react(kind === 'snore' ? 'asleep' : kind === 'file' ? 'calm' : 'cross', kind === 'milk' ? 3300 : 3900);
  if (kind === 'file') for (let i = 0; i < 9; i++) later(300 + i * 350, () => sfx.rasp());
  if (kind === 'snore') { later(100, () => sfx.snore()); later(2000, () => sfx.snore()); later(3900, () => sfx.pop()); }
  if (kind === 'milk') for (const t of TUGS) later(t * 1000, () => sip(p));
  later(3900, () => { react(kind === 'snore' ? 'shock' : 'bliss', 1500); say(pick(close), 1600, kind === 'snore'); if (kind === 'snore') moo(1, 0); }); later(5500, unbored);
}
function unbored() { gag = null; el.bored.innerHTML = ''; }
/** A squirt from her own teat, straight into her mouth. */
function sip(p) {
  const q = teats[p], ox = W / 2 + q.x, oy = H / 2 + q.y; q.pull = 0; q.vx = -q.ux * 700; q.vy = -q.uy * 700; q.swell = 0; q.pv -= 1.3; sfx.squirt(p, .3);
  for (let k = 0; k < 20; k++) drops.push({ x: ox, y: oy, ox, oy, tx: W / 2 + (Math.random() - .5) * 26 * S, ty: H / 2 + q.sy * (204 + Math.random() * 10) * S, t: -k * .006, d: .2 + Math.random() * .1, r: (2.5 + Math.random() * 4) * S, hit: true, splat: 0 });
}
/** One frame of a gag, `k` seconds in. */
function fidget(k) {
  const all = (s, f) => el.bored.querySelectorAll(s).forEach(f), slide = Math.min(1, k / .4, Math.max(0, (5.4 - k) / .4));
  if (gag.kind === 'file') { all('.saw', n => n.setAttribute('transform', `translate(0 ${k < 3.5 ? Math.sin(k * Math.PI / .35) * 20 : 0})`)); all('.shine', n => n.setAttribute('opacity', k > 3.7 ? .5 + .5 * Math.sin(k * 14) : 0)); el.bored.setAttribute('opacity', slide); }
  if (gag.kind === 'snore') {
    all('.snot', n => { n.setAttribute('r', 3 + 11 * (1 - Math.cos(k * Math.PI * 2 / 1.9)) / 2 + k * 2); n.setAttribute('opacity', k < 3.9 ? 1 : 0); }); el.bored.setAttribute('opacity', 1);
    all('.z', n => { const i = [...n.parentNode.querySelectorAll('.z')].indexOf(n), u = (k / 1.9 + i / 3) % 1; n.setAttribute('transform', `translate(${58 + u * 46 + Math.sin(u * 9) * 6} ${12 - u * 50}) scale(${.4 + u * .8})`); n.setAttribute('opacity', k < 3.9 && k > i * .4 ? Math.min(1, u * 5, (1 - u) * 4) : 0); });
  }
  if (gag.kind === 'milk') { const q = teats[gag.p], away = (1 - slide) * 260 * S; el.bored.setAttribute('opacity', 1); el.bored.firstChild.setAttribute('transform', `translate(${q.x + q.sx * (away + 12 * S)} ${q.y}) rotate(${q.sx * 90}) scale(${.42 * S})`); }
}
function splash(dt) {
  cx2.clearRect(0, 0, W, H); if (!drops.length) return;
  for (const o of [6, 0]) for (const d of drops) { if (d.t < 0) continue; cx2.globalAlpha = d.splat ? Math.max(0, Math.min(1, 3 - d.splat)) : 1; cx2.fillStyle = o ? 'rgba(42,26,34,.75)' : '#fff'; cx2.beginPath(); cx2.arc(d.x, d.y, d.r * (d.splat ? 1.25 : 1) + o / 3, 0, 7); cx2.fill(); }
  cx2.globalAlpha = 1;
  for (const d of drops) if (d.splat) d.splat += dt * 1.6; else { d.t += dt; const u = Math.max(0, Math.min(1, d.t / d.d)); d.x = d.ox + (d.tx - d.ox) * u; d.y = d.oy + (d.ty - d.oy) * u; if (u >= 1) d.splat = d.hit ? 2.75 : .01; }
  let n = 0; for (const d of drops) if (d.splat < 3) drops[n++] = d; drops.length = n; if (n > 420) drops.splice(0, n - 420);
}
function bot(i, q, t) { // only for testing (?test): steady, not perfect
  const c = round && !round.result ? round.next(i) : null; if (!c) { q.x += (q.rx - q.x) * .2; q.y += (q.ry - q.y) * .2; return; }
  if (q.cue !== c) { q.cue = c; q.botAt = c.t + (Math.random() + Math.random() - 1) * (120 + i * 70); }
  const left = q.botAt - t; if (left <= 0) { place(q, q.max); q.cue = null; letGo(i, t0 + q.botAt); } else if (left < 480) place(q, q.max * (1 - left / 480));
}
/** One frame of a round: the band, missed pulls, tricks, and the end. */
function step(t, now) {
  const n = Math.floor((t + 140) / chart.ms); // book each beat a little early so the band never stumbles
  while (beatN < n) { beatN++; if (!round.result) band(cow, beatN, beatN * chart.ms - t, chart.ms, chart.cues.filter(c => c.beat === beatN)); onBeat(beatN, now, t); }
  round.tick(t);
  if (round.result) finish();
}
function badges() { const r = round.ranking(); for (const p of crew) el['k' + p].textContent = p === r[0] ? '👑' : p === r.at(-1) ? '🥾' : ''; } // who leads, and who is about to get the boot
function onBeat(n, now, t) {
  if (n < 4) { say(n < 3 ? String(3 - n) : 'MILK!', chart.ms * .8, true); return; }
  rageTo = Math.min(1, round.anger / 100); if (n % 4) return; const bar = n / 4, quiet = now - spoke > 2600;
  if (bar > 1) badges(); if (bar % 2 === 0) lookTo = teats[bar > 2 && Math.random() < .6 ? round.ranking().at(-1) : pick(crew)].sx * -9;
  if ((cow.quirk === 'swish' && bar % 4 === 2) || (rageTo > .6 && bar % 5 === 0)) { swishAt = now; sfx.swish(); if (quiet) return say(pick(LINES.swish)); }
  if (bar % 3 === 0) moo(strain > .4 ? 2 : 0);
  if (quiet) { if (rageTo > .8) say(pick(LINES.fury), 1500, true); else if (slips) say(pick(rageTo > .45 ? LINES.cross : LINES.slip)); else if (bar % 2) say(pick(LINES.good)); }
  slips = 0;
}

// ---- Screens -----------------------------------------------------------------------------------------------------
function show(html, wire = {}) { sheet.innerHTML = html; sheet.classList.add('on'); sheet.scrollTop = 0; for (const [id, f] of Object.entries(wire)) sheet.querySelector('#' + id)?.addEventListener('click', e => { wake(); sfx.tick(1); f(e); }); }
function go(name) { unbored(); inRound(name === 'over'); clearTimers(); hush(); dropAll(); screen = name; $('photo').hidden = name !== 'photo'; sheet.classList.toggle('on', !['lobby', 'play', 'over', 'photo'].includes(name)); $('quit').hidden = !active(); $('begin').hidden = true; }
function title() {
  go('title'); cow = COWS[0]; build();
  show(`<h1>Udder<br>Chaos</h1>${headSvg(cow, 0)}<p>First full bowl ends the round. The emptiest gets kicked out, until one farmer is left.</p>
    <h2>How many farmers?</h2><div class="row">${[2, 3, 4].map(n => `<button class="go hot num" id="n${n}">${n}</button>`).join('')}</div><button class="soft" id="mute">${isMuted() ? 'Sound is off' : 'Sound is on'}</button><button class="soft" id="games">More games</button><p class="tiny credit">Real cows by JarredGibb. Instruments: FluidR3 by Frank Wen, <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>.</p>`,
  { n2: () => setup(2), n3: () => setup(3), n4: () => setup(4), games: () => { track('more_games'); location.href = '../'; }, mute: () => { setMuted(!isMuted()); $('mute').textContent = isMuted() ? 'Sound is off' : 'Sound is on'; } });
}
function setup(n) { names = ['', '', '', '']; wins = [0, 0, 0, 0]; games = 0; track('setup', { players: n }); choose(seats(n), 0); }
/** Each farmer picks a name in turn. Names already taken are not offered. */
function choose(who, k) {
  go('names'); const p = who[k], c = CORNERS[p]; let offer;
  const deal = () => { const old = offer ?? []; offer = NAMES.filter(n => !names.includes(n) && !old.includes(n)).sort(() => Math.random() - .5).slice(0, 6);
    show(`<p class="where" style="background:${c.color}">Farmer ${k + 1} of ${who.length} · ${c.corner} corner</p><h2>Pick your name</h2><div class="grid">${offer.map((n, i) => `<button class="who" id="c${i}" style="--c:${c.color}"><b>${n}</b></button>`).join('')}</div>
      <button class="go" id="more">None of these. Moo-re!</button><button class="soft" id="back">${k ? 'Back one farmer' : 'Back to the barn'}</button>`,
    { ...Object.fromEntries(offer.map((n, i) => ['c' + i, () => { names[p] = n; k + 1 < who.length ? choose(who, k + 1) : newGame(); }])), more: deal, back: () => { if (!k) return title(); names[who[k - 1]] = ''; choose(who, k - 1); } }); };
  deal();
}
function newGame() { sat.clear(); crew = seats(names.filter(Boolean).length); out = []; tally = CORNERS.map(() => ({})); cows = herd(crew.length); games++; track('game_start', { players: crew.length, game_number: games }); lobby(); }
/** The cow introduces herself. One tap anywhere starts the count-in, so a round can never get stuck waiting for somebody. */
function lobby(note = '') {
  cow = cows[out.length]; round = null; chart = null; kicked = -1; dither = null; rageTo = rageBar = strain = temper = joltTill = 0; pulls = []; for (const q of teats) q.fill = q.fillTo = q.wordT = q.glow = 0; build(); go('lobby'); swishAt = -1e9; lookTo = 0; $('begin').hidden = false;
  const tips = [note || (crew.length === 2 ? pick(LINES.last) : `I’m ${cow.name}. ${cow.line}`), 'Lay the phone flat. One teat each!', 'Pull right to your bowl, then let go. Every pull counts!', 'Let go as your ring closes to fill up faster.', ...LINES.lobby]; let i = 0; const talk = () => { if (!gag) say(tips[i++ % tips.length], 3400); later(3700, talk); }, idle = () => { if (Math.random() < BORED_ODDS) bored(); later(BORED_EVERY, idle); }; later(BORED_EVERY, idle); talk(); later(500, () => moo(0, 0)); // hello
  if (bots.size) later(900, start); // only with ?test
}
function start() {
  clearTimers(); if (gag) { unbored(); hush(); joltTill = 0; } $('begin').hidden = true; screen = 'play'; inRound(true); chart = makeChart(cow.bpm, crew); round = new Round(chart); t0 = performance.now() + 300; beatN = -1; slips = 0;
  track('round_start', { cow: cow.id, players: crew.length, round: out.length + 1, game_number: games });
}
function finish() {
  const now = performance.now(), secs = Math.round((now - t0) / 1000), rank = round.ranking(), loser = rank.at(-1), sits = fate ?? Math.random() < SIT, acc = crew.map(p => accuracy(round.stats[p])); go('over'); joltTill = 0; rageTo = 1; for (const p of crew) for (const [k, v] of Object.entries(round.stats[p])) tally[p][k] = (tally[p][k] ?? 0) + v; for (const p of crew) { teats[p].fillTo = round.bowl(p); el['k' + p].textContent = ''; }
  track('round_end', { cow: cow.id, outcome: round.result, ending: sits ? 'sit' : 'kick', seconds: secs, accuracy: Math.round(100 * acc.reduce((a, b) => a + b, 0) / acc.length), best_bowl: Math.round(100 * round.bowl(rank[0])), worst_bowl: Math.round(100 * round.bowl(loser)), players: crew.length, round: out.length + 1, game_number: games });
  say(round.result === 'full' ? `${names[round.winner]} is full! That ends it.` : 'Time’s up! The emptiest bowl is…', 1800, true); if (round.result === 'full') flood(teats[round.winner].wx, teats[round.winner].wy); sfx.win(); const tie = round.tied(), level = tie && round.bowl(loser) > 0, start = 1900 + (tie ? 1900 : 0), kick = level ? 4700 : start + DITHER * 1000; // a tie needs explaining before the kick
  if (!level) { // when she has just said who is safe, there is nothing left to tease
    const a = pick(crew.filter(p => p !== loser)), b = pick(crew.filter(p => p !== a)), eye = p => { lookTo = teats[p].sx * -14; };
    later(start, () => { dither = [a, b]; ditherAt = performance.now(); eye(a); say(`${names[a]}?`, 1000, true); });
    later(start + 1000, () => { eye(b); say(`Or ${names[b]}?`, 800, true); });
    later(start + 1800, () => { react('bliss', 700); say('Hang on. Itch.', 850, true); });
  }
  if (tie) later(1900, () => say(round.bowl(loser) ? `Dead heat! ${names[rank.at(-2)]} got there first.` : pick(BLIND), level ? 2500 : 1800, true));
  later(kick - 1500, () => sfx.drum());
  if (sits) {
    later(kick, () => { sat.add(loser); kicked = loser; lookTo = teats[loser].sx * -14; kickAt = performance.now(); sfx.reverse(); say('Beep. Beep. Reversing.', 1500, true); });
    later(kick + LAND * 1000, () => { react('bliss', 3600); sfx.squish(); flood(teats[loser].wx, teats[loser].wy); app.classList.add('shake'); navigator.vibrate?.([120, 40, 60]); later(700, () => app.classList.remove('shake')); });
    later(kick + 2050, () => say(pick(SITS).replace('{name}', names[loser]), 1450, true)); later(kick + 3500, () => say(EXITS[names[loser]], 1800, true));
  } else later(kick, () => { kicked = loser; lookTo = teats[loser].sx * -14; kickAt = performance.now(); say(`${names[loser]}, OUT!`, 1200, true); later(1100, () => say(EXITS[names[loser]], 2200, true)); later(110, () => { sfx.kick(); moo(3, 0); flood(teats[loser].wx, teats[loser].wy); app.classList.add('shake'); navigator.vibrate?.([60, 40, 160]); }); later(800, () => app.classList.remove('shake')); });
  later(kick + (sits ? 5200 : 3200), () => { const bowls = Object.fromEntries(rank.map(p => [p, round.bowl(p)])); out.push(loser); crew = crew.filter(p => p !== loser); crew.length === 1 ? champion() : knockedOut(loser, rank, bowls); });
}
const card = (p, extra, cls = '') => `<div class="who ${cls}" style="--c:${CORNERS[p].color}"><b>${names[p]}</b>${extra}</div>`;
function knockedOut(loser, rank, bowls) {
  go('results'); show(`${headSvg(cow, 3, 'small')}<h2>${EXITS[names[loser]]}</h2><div class="grid">${rank.map(p => card(p, `<i>${p === loser ? (sat.has(p) ? '🍑 Sat on' : '🥾 Kicked out') : `Bowl ${Math.round(bowls[p] * 100)}% full`}</i>`, p === loser ? 'gone' : '')).join('')}</div>
    <p>${crew.length} farmers left. Next up: ${cows[out.length].name}.</p><button class="go hot" id="on">Moo-ve on</button><p class="tiny">Kicked out? Tap your corner to heckle.</p>`, { on: () => lobby() });
}
/** What the cow thinks of each farmer. No joke is told twice in one game. */
function reviews(who) {
  const used = [], said = {};
  for (const p of who) { const r = REVIEWS[verdict(tally[p])], line = pick(r.lines.filter(s => !used.includes(s))); used.push(line); said[p] = { stars: r.stars, line: line.replace(/\{(\w+)\}/, (_, k) => tally[p][k]) }; }
  return said;
}
function champion() {
  const w = crew[0], order = [w, ...[...out].reverse()]; wins[w]++; go('results'); sfx.win(); track('game_end', { players: order.length, game_number: games });
  last = { tags: order.map((p, i) => ({ p, name: names[p], title: i === order.length - 1 ? PLACES[3] : PLACES[i] })), captions: [...CAPTIONS].sort(() => Math.random() - .5).slice(0, 2) }; const quip = pick(WIN), said = reviews(order);
  back = () => { go('results'); show(`${headSvg(cow, 0, `small${order.length > 2 ? ' spare' : ''}`)}<h2>${names[w]}! 🧀</h2><p>${quip}</p><div class="reviews">${order.map((p, i) => card(p, `<span class="stars">${'★'.repeat(said[p].stars)}${'☆'.repeat(5 - said[p].stars)}</span><q>${said[p].line}</q><i>${last.tags[i].title} · ${wins[p]} ${wins[p] === 1 ? 'win' : 'wins'}${i ? '' : ' 👑'}</i>`)).join('')}</div>
    <div class="pair"><button class="go hot" id="cheese">Say cheese 📸<small>Group photo</small></button><button class="go" id="again">Again!<small>Same farmers</small></button></div><button class="soft" id="home">Change farmers</button>`, { cheese: photo, again: () => { track('again', { players: order.length, game_number: games }); newGame(); }, home: title }); }; back();
}

// ---- Say cheese ----------------------------------------------------------------------------------------------------
const video = $('cam'), shot = $('shot'), g = shot.getContext('2d'), raw = document.createElement('canvas'); raw.width = cam.W; raw.height = cam.H;
let back = title, info = null, frameN = 0, state = '', why = '';
async function photo() {
  go('photo'); state = 'wait'; info = null; g.fillStyle = '#17131a'; g.fillRect(0, 0, cam.W, cam.H); $('note').textContent = 'Say yes to the camera. Photos stay on this phone.'; tools();
  const [i, w] = await Promise.all([cam.prepare({ cow, tags: last.tags, captions: last.captions }), cam.openCamera(video)]);
  if (screen !== 'photo') return cam.closeCamera(video); if (w === 'closed') return; info = i; why = w; track('photo_open', { result: w || 'ok' });
  if (w) { snap(); $('note').textContent = w === 'denied' ? 'The camera is blocked, so the cow sat for you. Allow it in your browser settings, then try again.' : 'No camera here, so the cow sat for you. Opening the game in Safari or Chrome may help.'; }
  else { state = 'live'; $('note').textContent = 'Phone flat. Everyone lean in and look at the lens.'; tools(); }
}
function paint() { g.drawImage(raw, 0, 0); cam.drawFrame(g, frameN, info); }
function cameraFrame() { if (state !== 'live' && state !== 'count') return; cam.drawScene(g, video, video.videoWidth, video.videoHeight, true, info); cam.drawFrame(g, frameN, info); }
function snap() { cam.drawScene(raw.getContext('2d'), why ? null : video, video.videoWidth, video.videoHeight, true, info); state = 'done'; paint(); tools(); }
function countdown() {
  state = 'count'; tools(); const c = $('count'); let n = 3;
  const tick = () => { if (n) { c.className = ''; c.textContent = n--; sfx.tick(0); later(900, tick); } else { c.className = 'word'; c.textContent = 'Say cheese!'; moo(0, 0); later(650, () => { c.textContent = ''; $('flash').className = 'on'; later(420, () => { sfx.shutter(); snap(); $('flash').className = ''; $('note').textContent = 'Un-brie-lievable. No way up is the wrong way up.'; track('photo_taken', { frame: cam.FRAMES[frameN], players: names.filter(Boolean).length }); }); }); } }; tick(); // the white screen lights up faces
}
function tools() {
  const b = state === 'done' ? [['frame', 'Frame'], why ? ['retry', 'Try camera'] : ['retry', 'Retake'], ['keep', 'Save or share', 1], ['done', 'Done']] : [['frame', 'Frame'], ['snap', 'Say cheese!', 1], ['done', 'Back']];
  $('tools').innerHTML = b.map(([id, s, hot]) => `<button id="p-${id}" class="${hot ? 'hot' : ''}" ${state === 'count' || (state === 'wait' && id !== 'done') ? 'disabled' : ''}>${s}</button>`).join('');
  const on = (id, f) => $('p-' + id)?.addEventListener('click', () => { wake(); f(); });
  on('frame', () => { frameN = (frameN + 1) % cam.FRAMES.length; if (state === 'done') paint(); }); on('snap', countdown);
  on('retry', () => { if (why) return photo(); state = 'live'; $('note').textContent = 'Again! This time with feeling.'; tools(); });
  on('keep', async () => { const r = await cam.keep(shot); track('photo_keep', { result: r, frame: cam.FRAMES[frameN] }); if (r === 'downloaded') $('note').textContent = 'Saved to your downloads.'; if (r === 'failed') $('note').textContent = 'That didn’t save. Take a screenshot instead.'; });
  on('done', leavePhoto);
}
function leavePhoto() { cam.closeCamera(video); $('count').textContent = ''; $('flash').className = ''; back(); }

// ---- Start ---------------------------------------------------------------------------------------------------------
$('quit').addEventListener('click', () => { track('quit', { screen, cow: cow.id, players: crew.length }); title(); });
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return; suspend();
  if (screen === 'play') lobby('You wandered off. Thumbs back on!'); else if (screen === 'photo' && state !== 'done') leavePhoto(); // never leave the camera running behind other apps
});
addEventListener('resize', layout); layout(); title(); requestAnimationFrame(frame);
if (test) window.uc = { bots: () => [0, 1, 2, 3].forEach(i => bots.add(i)), quick: n => { names = ['', '', '', '']; const l = [...NAMES].sort((a, b) => b.length - a.length); seats(n).forEach((p, i) => { names[p] = l[i]; }); newGame(); }, cow: n => { cows = cows.map(() => COWS[n]); lobby(); }, end: r => { round.result = r; }, sit: (on = true) => { fate = on; }, get state() { return { screen, crew, out, names, wins, cow: cow.id, bowls: round && crew.map(p => +round.bowl(p).toFixed(2)), stats: round?.stats, photo: state, face: shownFace }; }, get round() { return round; }, get chart() { return chart; }, get tally() { return tally; }, get t0() { return t0; }, teats };
if ('serviceWorker' in navigator && (location.protocol === 'https:' || test)) navigator.serviceWorker.register('sw.js').catch(() => {});
