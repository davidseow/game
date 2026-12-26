// Screens, thumbs and drawing. The rules are in core.js.
import { PLAYERS, COWS, Round, SHARE, makeChart, pickTraitor, score, titles, accuracy, pick } from './core.js';
import { cowHead, belly, teatPath, hoof, tail } from './cow.js';
import { LINES, END, VERDICT, CAPTIONS } from './lines.js';
import { sfx, beat as band, wake, suspend, isMuted, setMuted } from './sound.js';
import { track } from './analytics.js';
import * as cam from './photo.js';

const $ = id => document.getElementById(id), app = $('app'), sheet = $('sheet'), barn = $('barn'), cv = $('splash'), cx2 = cv.getContext('2d');
const test = new URLSearchParams(location.search).has('test'), KEY = 'udder-chaos.save';
let save = { cow: 0, cheese: [0, 0, 0, 0] }; try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY)) }; } catch {}
const keepSave = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };
const headSvg = (cow, mood, cls = '') => `<svg class="head ${cls}" viewBox="-78 -88 156 160">${cowHead(cow, mood)}</svg>`;

let screen = 'title', mode = 'herd', cow = COWS[save.cow % 5], round = null, chart = null, t0 = 0, played = 0, traitor = -1, last = null, timers = [];
const bots = new Set(), later = (ms, f) => timers.push(setTimeout(f, ms)), clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

// ---- The udder -------------------------------------------------------------------------------------------------
let W = 390, H = 844, S = 1, el = {};
const teats = PLAYERS.map(p => ({ ...p, x: 0, y: 0, vx: 0, vy: 0, held: null, pull: 0, glow: 0, tint: '#fff', word: '', wordT: 0, botAt: 0 }));
function layout() {
  W = innerWidth; H = innerHeight; S = Math.min(W / 390, H / 720, 1.6);
  for (const q of teats) { q.bx = q.ux * 62 * S; q.by = q.uy * 62 * S; q.rx = q.ux * 118 * S; q.ry = q.uy * 118 * S; q.max = 63 * S; q.rest = 56 * S; if (q.held === null) { q.x = q.rx; q.y = q.ry; } } // the same reach for all four sides
  const d = Math.min(devicePixelRatio || 1, 2); cv.width = W * d; cv.height = H * d; cx2.setTransform(d, 0, 0, d, 0, 0);
  app.style.setProperty('--sx', `${Math.round(W / 4 + 8)}px`); app.style.setProperty('--sy', `${Math.round(Math.min(222 * S, H / 2 - 84))}px`); app.style.setProperty('--sw', `${Math.round(Math.min(150, W / 2 - 42))}px`); build();
}
function build() {
  barn.setAttribute('viewBox', `${-W / 2} ${-H / 2} ${W} ${H}`); app.style.setProperty('--ground', cow.ground);
  const INK = '#2a1a22', bar = (n, kind) => `<g transform="rotate(${n * 90}) translate(${90 * S} ${90 * S}) rotate(-45)"><rect x="${-41 * S}" y="${-9 * S}" width="${82 * S}" height="${18 * S}" rx="${9 * S}" fill="#fff" stroke="${INK}" stroke-width="3.5"/><clipPath id="clip${n}"><rect x="${-38 * S}" y="${-6 * S}" width="${76 * S}" height="${12 * S}" rx="${6 * S}"/></clipPath><rect class="${kind}" clip-path="url(#clip${n})" x="${-38 * S}" y="${-6 * S}" width="0" height="${12 * S}" fill="${kind === 'milk' ? '#49b6f2' : '#e5262f'}"/><text y="${27 * S}" text-anchor="middle" font-size="${17 * S}">${kind === 'milk' ? '🥛' : '😡'}</text></g>`; // each side sees one of each
  barn.innerHTML = `<rect x="${-W}" y="${-H}" width="${W * 2}" height="${H * 2}" fill="${cow.ground}"/>${Array.from({ length: 26 }, (_, i) => `<path d="M${((i * 83) % 100 / 100 - .5) * W} ${((i * 47 + 13) % 100 / 100 - .5) * H} q5 -13 1 -20 M${((i * 83) % 100 / 100 - .5) * W + 5} ${((i * 47 + 13) % 100 / 100 - .5) * H} q3 -9 10 -13" stroke="#fff" stroke-opacity=".2" stroke-width="3.5" fill="none" stroke-linecap="round"/>`).join('')}
    <g id="rig">${belly(cow, W, S)}${teats.map((q, i) => `<path id="t${i}" fill="${cow.udder}" stroke="${INK}" stroke-width="4"/><path id="s${i}" fill="none" stroke="${q.color}" stroke-width="${9 * S}" stroke-linecap="round"/>`).join('')}
    <ellipse rx="${84 * S}" ry="${84 * S}" fill="${cow.udder}" stroke="${INK}" stroke-width="4"/><path d="M${-68 * S} ${-26 * S} Q${-58 * S} ${-56 * S} ${-26 * S} ${-68 * S}" stroke="#fff" stroke-opacity=".5" stroke-width="${8 * S}" fill="none" stroke-linecap="round"/>
    <g id="face"></g>${teats.map((q, i) => `<circle id="b${i}" cx="${q.bx}" cy="${q.by}" r="${15 * S}" fill="${q.color}" stroke="#fff" stroke-width="4"/>`).join('')}</g>
    ${bar(0, 'milk')}${bar(1, 'rage')}${bar(2, 'milk')}${bar(3, 'rage')}<g id="tail"></g><rect id="night" x="${-W}" y="${-H}" width="${W * 2}" height="${H * 2}" fill="#0b0613" opacity="0" />
    <g id="rings">${teats.map((q, i) => `<circle id="r${i}" cx="${q.bx}" cy="${q.by}" fill="none" stroke="#fff" stroke-width="6"/><text id="w${i}" text-anchor="middle" font-size="${16 * S}" font-weight="900" fill="#fff" stroke="${INK}" stroke-width="4" paint-order="stroke" transform="rotate(${q.rot}) translate(0 ${98 * S})"/>`).join('')}</g><g id="hoof" transform="translate(0 ${-H})">${hoof}</g>`;
  el = {}; for (const n of barn.querySelectorAll('[id]')) el[n.id] = n; el.milks = barn.querySelectorAll('.milk'); el.rages = barn.querySelectorAll('.rage'); el.tail.innerHTML = tail(cow); el.tail.style.display = 'none'; shownMood = -1;
}
let shownMood = -1, look = 0, lookTo = 0, milkBar = 0, rageBar = 0, milkTo = 0, rageTo = 0, swishAt = -1e9, darkFrom = -1e9, darkTo = -1e9, kickAt = -1e9, beatN = -1;
const drops = [];
function squirt(i) {
  const q = teats[i], ox = W / 2 + q.x, oy = H / 2 + q.y;
  for (let k = 0; k < 26; k++) { const v = (320 + Math.random() * 520) * S * (q.ux ? .3 : 1), a = Math.atan2(q.uy, q.ux) + (Math.random() - .5) * .42; drops.push({ x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: (2.5 + Math.random() * 6) * S, life: .18 + Math.random() * .28, splat: 0 }); }
  sfx.squirt(i);
}
function flood() { for (let k = 0; k < 150; k++) { const a = Math.random() * 7, v = (200 + Math.random() * 1100) * S; drops.push({ x: W / 2, y: H / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: (5 + Math.random() * 17) * S, life: .2 + Math.random() * .45, splat: 0 }); } }

// ---- Thumbs ----------------------------------------------------------------------------------------------------
const thumbs = new Map(), active = () => screen === 'lobby' || screen === 'play';
const sideOf = e => teats.findIndex(q => (e.clientX - W / 2) * q.ux + (e.clientY - H / 2) * q.uy >= Math.max(Math.abs(e.clientX - W / 2), Math.abs(e.clientY - H / 2)));
addEventListener('pointerdown', e => {
  if (!active() || e.target.closest('button')) return; const i = sideOf(e), q = teats[i]; if (q.held !== null || bots.has(i)) return;
  q.held = e.pointerId; q.px = e.clientX; q.py = e.clientY; thumbs.set(e.pointerId, i); if (screen === 'lobby') wake(); sfx.grab(i);
});
addEventListener('pointermove', e => { const q = teats[thumbs.get(e.pointerId)]; if (q) drag(q, e.clientX - q.px, e.clientY - q.py); });
function drag(q, dx, dy) { // the teat follows the thumb, but only so far
  const out = dx * q.ux + dy * q.uy, side = -dx * q.uy + dy * q.ux, o = Math.max(-14, Math.min(q.max, out)), s = Math.max(-34, Math.min(34, side));
  q.pull = Math.max(0, o); q.x = q.rx + q.ux * o - q.uy * s; q.y = q.ry + q.uy * o + q.ux * s; q.vx = q.vy = 0;
}
const enough = q => q.pull >= 26 * S;
addEventListener('pointerup', e => { const i = thumbs.get(e.pointerId); if (i === undefined) return; thumbs.delete(e.pointerId); wake(); letGo(i, e.timeStamp || performance.now()); });
addEventListener('pointercancel', e => { // a palm or a fifth finger: the phone drops everyone, so nobody is blamed
  const i = thumbs.get(e.pointerId); if (i === undefined) return; thumbs.delete(e.pointerId); teats[i].held = null; teats[i].pull = 0; round?.forgive(performance.now() - t0);
});
for (const n of ['touchstart', 'touchmove']) document.addEventListener(n, e => { if (active() && !e.target.closest?.('button')) e.preventDefault(); }, { passive: false });
for (const n of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(n, e => e.preventDefault());
function dropAll() { thumbs.clear(); for (const q of teats) { q.held = null; q.pull = 0; } }
function letGo(i, at) {
  const q = teats[i], ok = enough(q); q.held = null; q.pull = 0; q.vx = -q.ux * 700; q.vy = -q.uy * 700; if (!active()) return;
  if (!ok) return sfx.boing(); squirt(i); if (screen === 'play' && round) graded(i, round.release(i, at - t0));
}
let slips = 0, spoke = 0;
const WORDS = { perfect: 'Perfect!', good: 'Good', early: 'Too soon', late: 'Too late', miss: 'Missed!', dry: 'Not yet' }, TINT = { perfect: '#ffe14d', good: '#9df08a', early: '#ff5147', late: '#ff5147', miss: '#ff5147', dry: '#ff5147' };
function graded(i, r) {
  if (!r) return; const bad = r.grade !== 'perfect' && r.grade !== 'good', q = teats[i];
  if (mode === 'herd') { q.word = WORDS[r.grade]; q.wordT = 1; q.tint = TINT[r.grade]; q.glow = 1; } // with a traitor about, the phone tells nobody who slipped
  if (bad) slips++;
  if (r.together) { say(pick(LINES.all), 1100, true); sfx.together(); track('together', { cow: cow.id }); }
}

// ---- The cow speaks, to all four sides of the phone -------------------------------------------------------------------
let sayTimer;
function say(s, ms = 1900, big = false) { for (const n of app.querySelectorAll('.say')) { n.textContent = s; n.classList.toggle('big', big); n.classList.add('on'); } clearTimeout(sayTimer); sayTimer = setTimeout(hush, ms); spoke = performance.now(); }
function hush() { for (const n of app.querySelectorAll('.say')) n.classList.remove('on'); }

// ---- Every frame -------------------------------------------------------------------------------------------------
let before = performance.now();
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.033, (now - before) / 1000); before = now;
  if (screen === 'photo') return cameraFrame(); if (!active() && screen !== 'over') return;
  const t = now - t0;
  if (screen === 'play') step(t, now);
  for (const [i, q] of teats.entries()) {
    if (bots.has(i) && screen === 'play') bot(i, q, t);
    else if (q.held === null) for (let k = 0; k < 2; k++) { const h = dt / 2; q.vx += (-(q.x - q.rx) * 900 - q.vx * 15) * h; q.vy += (-(q.y - q.ry) * 900 - q.vy * 15) * h; q.x += q.vx * h; q.y += q.vy * h; }
    el['t' + i].setAttribute('d', teatPath(q.bx * .8, q.by * .8, q.x, q.y, q.rest * 1.22, S));
    const a = .62, mx = q.x - q.bx, my = q.y - q.by, l = Math.hypot(mx, my) || 1, nx = -my / l * 9 * S, ny = mx / l * 9 * S; // a coloured band shows whose it is
    el['s' + i].setAttribute('d', `M${q.bx + mx * a + nx} ${q.by + my * a + ny} L${q.bx + mx * a - nx} ${q.by + my * a - ny}`);
    q.glow = Math.max(0, q.glow - dt * 2.6); q.wordT = Math.max(0, q.wordT - dt * 1.3);
    el['b' + i].setAttribute('fill', q.glow > .05 ? q.tint : q.color); el['b' + i].setAttribute('r', (15 + q.glow * 5) * S);
    el['w' + i].textContent = q.wordT > 0 ? q.word : ''; el['w' + i].setAttribute('fill', q.tint);
    const c = screen === 'play' && round && !round.result ? round.next(i) : null, lead = chart ? chart.ms * 2 : 1, left = c ? (c.t - t) / lead : 2; // the ring closes on the beat
    if (left < 1 && left > -.25) { el['r' + i].setAttribute('r', (15 + 27 * Math.max(0, left)) * S); el['r' + i].setAttribute('opacity', Math.min(1, (1 - left) * 4)); el['r' + i].setAttribute('stroke', c.all ? '#ffe14d' : '#fff'); el['r' + i].setAttribute('stroke-width', left < .06 ? 10 : 6); } else el['r' + i].setAttribute('opacity', 0);
  }
  const mood = screen === 'lobby' ? 0 : round?.result === 'full' ? 0 : round?.result === 'kick' ? 3 : rageBar < .3 ? 0 : rageBar < .55 ? 1 : rageBar < .8 ? 2 : 3;
  if (mood !== shownMood) { el.face.innerHTML = cowHead(cow, mood); if (shownMood >= 0 && mood > shownMood && screen === 'play') sfx.moo(mood); shownMood = mood; }
  look += (lookTo - look) * Math.min(1, dt * 5); const shake = rageBar > .8 ? Math.sin(now / 22) * 2.5 : 0;
  el.face.setAttribute('transform', `translate(${shake} 0) rotate(${look}) scale(${.62 * S * (1 + .03 * Math.max(0, Math.cos(t / (chart?.ms ?? 600) * Math.PI * 2)))})`);
  milkBar += (milkTo - milkBar) * Math.min(1, dt * 3); rageBar += (rageTo - rageBar) * Math.min(1, dt * 3);
  for (const n of el.milks) n.setAttribute('width', 76 * S * milkBar); for (const n of el.rages) n.setAttribute('width', 76 * S * rageBar);
  const drift = cow.quirk === 'drift' && screen === 'play' ? 1 : 0, dx = Math.sin(t / 1300) * 13 * S * drift, dy = Math.sin(t / 1900) * 18 * S * drift; for (const n of [el.rig, el.rings]) n.setAttribute('transform', `translate(${dx} ${dy}) rotate(${Math.sin(t / 1700) * 4 * drift})`);
  const w = (now - swishAt) / 2400; el.tail.style.display = w < 1 ? '' : 'none'; if (w < 1) el.tail.setAttribute('transform', `translate(${W * .62} ${-H * .06}) scale(${S * .85}) rotate(${40 + 100 * Math.sin(Math.min(1, w * 1.15) * Math.PI) * (1 + .1 * Math.sin(now / 90))})`);
  el.night.setAttribute('opacity', t > darkFrom && t < darkTo ? Math.min(.93, (t - darkFrom) / 250, (darkTo - t) / 250) : 0);
  const k = (now - kickAt) / 1000; el.hoof.setAttribute('transform', `translate(0 ${k < 0 || k > 1.5 ? -H * 2 : k < .13 ? -H * .8 * (1 - k / .13) : k < .7 ? 0 : -H * 1.3 * (k - .7) / .8}) scale(${1.5 * S})`);
  splash(dt);
}
function splash(dt) {
  cx2.clearRect(0, 0, W, H); if (!drops.length) return;
  for (const o of [6, 0]) for (const d of drops) { cx2.globalAlpha = d.splat ? Math.min(1, 3 - d.splat) : 1; cx2.fillStyle = o ? 'rgba(42,26,34,.75)' : '#fff'; cx2.beginPath(); cx2.arc(d.x, d.y, d.r * (d.splat ? 1.25 : 1) + o / 3, 0, 7); cx2.fill(); }
  cx2.globalAlpha = 1;
  for (const d of drops) if (d.splat) d.splat += dt * 1.6; else { d.x += d.vx * dt; d.y += d.vy * dt; if ((d.life -= dt) < 0) d.splat = .01; }
  let n = 0; for (const d of drops) if (d.splat < 3) drops[n++] = d; drops.length = n; if (n > 420) drops.splice(0, n - 420);
}
function bot(i, q, t) { // the milking machine: steady, not perfect
  const c = round && !round.result ? round.next(i) : null; if (!c) { q.x += (q.rx - q.x) * .2; q.y += (q.ry - q.y) * .2; return; }
  if (q.cue !== c) { q.cue = c; q.botAt = c.t + (Math.random() + Math.random() - 1) * 150; }
  const left = q.botAt - t; if (left <= 0) { drag(q, q.ux * q.max * .7, q.uy * q.max * .7); q.cue = null; letGo(i, t0 + q.botAt); } else if (left < 420) { const o = q.max * .7 * (1 - left / 420); drag(q, q.ux * o, q.uy * o); }
}
/** One frame of a round: the band, missed pulls, tricks, and the end. */
function step(t, now) {
  const n = Math.floor((t + 140) / chart.ms); // book each beat a little early so the band never stumbles
  while (beatN < n) { beatN++; if (beatN * chart.ms < chart.end - 500) band(cow, beatN, beatN * chart.ms - t, chart.ms, chart.cues.filter(c => c.beat === beatN)); onBeat(beatN, now, t); }
  for (const m of round.tick(t)) graded(m.p, m);
  if (round.result) finish(round.result);
}
function onBeat(n, now, t) {
  if (n < 4) { say(n < 3 ? String(3 - n) : 'MILK!', chart.ms * .8, true); return; }
  if (n % 4 === 0 || mode === 'herd') { milkTo = Math.min(1, round.milk / round.goal); rageTo = Math.min(1, round.anger / 100); } // once a bar with a traitor, so a jump gives nobody away
  if (n % 4) return; const bar = n / 4, quiet = now - spoke > 2600;
  if (bar % 2 === 0) lookTo = pick([0, 90, -90, 180, 45, -45]);
  if ((cow.quirk === 'swish' && bar % 4 === 2) || (rageTo > .6 && bar % 5 === 0)) { swishAt = now; sfx.swish(); if (quiet) return say(pick(LINES.swish)); }
  if (cow.quirk === 'dark' && bar % 4 === 0) { darkFrom = t + 140; darkTo = darkFrom + chart.ms * 6; return say(pick(LINES.dark), 1300); }
  if (quiet) { if (rageTo > .8) say(pick(LINES.fury), 1500, true); else if (slips) say(pick(rageTo > .45 ? LINES.cross : LINES.slip)); else if (bar % 2) say(pick(LINES.good)); }
  slips = 0;
}

// ---- Screens -----------------------------------------------------------------------------------------------------
function show(html, wire = {}) { sheet.innerHTML = html; sheet.classList.add('on'); sheet.scrollTop = 0; for (const [id, f] of Object.entries(wire)) sheet.querySelector('#' + id)?.addEventListener('click', e => { wake(); sfx.tick(1); f(e); }); }
function go(name) { clearTimers(); hush(); dropAll(); screen = name; $('photo').hidden = name !== 'photo'; sheet.classList.toggle('on', !['lobby', 'play', 'over', 'photo'].includes(name)); $('quit').hidden = !active(); $('foot').innerHTML = ''; }
function title() {
  go('title'); bots.clear(); cow = COWS[save.cow % 5]; build();
  show(`<h1>Udder<br>Chaos</h1>${headSvg(cow, 0)}<p>Four people, one phone, one cow. Lay the phone flat and sit one at each side.</p>
    <button class="go hot" id="herd">Herd Together<small>All four of you against ${cow.name}</small></button>
    <button class="go" id="mood">One Bad Moo-d<small>One of you is secretly ruining it</small></button>
    <div class="row"><button class="soft" id="mute">${isMuted() ? 'Sound is off' : 'Sound is on'}</button>${save.cheese.some(Boolean) ? '<button class="soft" id="wipe">Reset the cheese</button>' : ''}</div>`,
  { herd: () => begin('herd'), mood: () => begin('mood'), mute: () => { setMuted(!isMuted()); $('mute').textContent = isMuted() ? 'Sound is off' : 'Sound is on'; }, wipe: () => { save.cheese = [0, 0, 0, 0]; keepSave(); title(); } });
}
function begin(m) { mode = m; traitor = -1; cow = COWS[(m === 'herd' ? save.cow : played) % 5]; build(); track('mode', { mode: m }); if (m === 'mood') { traitor = pickTraitor(); bots.clear(); roles(0); } else lobby(); }
function roles(p) { // pass the phone round; both cards look alike from across the table
  go('roles'); const q = PLAYERS[p], bad = p === traitor;
  show(`<h2>Pass the phone to ${q.name}</h2><p>${q.name} sits at the ${q.side} of the phone. Everyone else, look at the ceiling.</p>
    <div class="card" id="card" style="border-color:${q.color}"><b>Hold here</b><span>to see your secret</span></div><button class="go" id="next" disabled>${p < 3 ? 'Hide it and pass on' : 'Hide it and lay the phone flat'}</button>`, { next: () => p < 3 ? roles(p + 1) : lobby() });
  const card = $('card'), hide = () => { card.innerHTML = '<b>Hold here</b><span>to see your secret</span>'; };
  card.addEventListener('pointerdown', e => { e.preventDefault(); card.innerHTML = bad ? '<b>Bad Moo-d</b><span>Let go a little late, now and then. Spoil the milk, and don’t get caught.</span>' : '<b>Good Farmer</b><span>Let go on the beat and fill the bucket. Watch the others’ thumbs.</span>'; $('next').disabled = false; });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) card.addEventListener(n, hide);
}
let heldSince = 0;
function lobby(note = '') {
  go('lobby'); milkTo = rageTo = milkBar = rageBar = 0; round = null; chart = null; darkTo = swishAt = kickAt = -1e9; heldSince = 0; shownMood = -1; lookTo = 0; track('lobby', { mode, cow: cow.id });
  const tips = [note || 'Phone flat. One thumb on each teat!', 'Pull towards you. Let go when your ring closes.', ...LINES.lobby]; let i = 0; const talk = () => { say(tips[i++ % tips.length], 3400); later(3700, talk); }; talk();
  const check = () => {
    const n = teats.filter((q, i) => q.held !== null || bots.has(i)).length;
    if (n === 4) { heldSince ||= performance.now(); if (performance.now() - heldSince > 700) return start(); } else heldSince = 0;
    later(100, check);
  }; check();
  if (mode === 'herd') later(6000, () => { $('foot').innerHTML = '<button id="short">Short of hands? Hold yours, then tap here</button>'; $('short').addEventListener('pointerup', () => { wake(); const on = teats.map(q => q.held !== null); if (!on.some(Boolean)) return say('Thumbs on first. Then tap that.'); on.forEach((h, i) => { if (!h) bots.add(i); }); say('The milking machine will fill in.'); }); });
}
function start() {
  clearTimers(); $('foot').innerHTML = ''; screen = 'play'; chart = makeChart(cow.bpm); round = new Round(chart, cow.fuss, SHARE[mode]); t0 = performance.now() + 500; beatN = -1; slips = 0; played++;
  track('round_start', { mode, cow: cow.id, round: played, humans: 4 - bots.size });
}
function finish(result) {
  const now = performance.now(), secs = Math.round((now - t0) / 1000); go('over'); milkTo = Math.min(1, round.milk / round.goal); rageTo = Math.min(1, round.anger / 100);
  const acc = PLAYERS.map((_, p) => p).filter(p => !bots.has(p)).map(p => accuracy(round.stats[p]));
  last = { result, won: result === 'full', titles: titles(round.stats, traitor), pts: null, cow, captions: [pick(CAPTIONS)] }; last.captions.push(pick(CAPTIONS.filter(c => c !== last.captions[0])));
  track('round_end', { mode, cow: cow.id, outcome: result, seconds: secs, accuracy: Math.round(100 * acc.reduce((a, b) => a + b, 0) / Math.max(1, acc.length)), milk: Math.round(milkTo * 100), anger: Math.round(round.anger), round: played, humans: 4 - bots.size });
  if (result === 'kick') { kickAt = now; later(130, () => { sfx.kick(); flood(); app.classList.add('shake'); navigator.vibrate?.([60, 40, 160]); }); later(800, () => app.classList.remove('shake')); say('RIGHT. THAT’S IT.', 1500, true); }
  else if (result === 'full') { sfx.win(); flood(); say(pick(LINES.full), 1900, true); if (mode === 'herd') { save.cow = (save.cow + 1) % 5; keepSave(); } }
  else { sfx.lose(); say('Moo. Time’s up.', 1800, true); }
  later(2300, mode === 'mood' ? accuse : results);
}
function accuse() {
  go('accuse'); const e = END[last.result];
  show(`${headSvg(cow, last.won ? 1 : 3, 'small')}<h2>${e.head}</h2><p>Was it bad luck, or a bad moo-d? Argue about it. Then everyone points at once.</p><button class="go hot" id="point">Count us in</button>`, { point: () => {
    let n = 3; const tick = () => { if (n) { show(`<p>Point on “MOO!”</p><div class="count">${n}</div>`); sfx.tick(0); n--; later(800, tick); } else { show('<div class="count">MOO!</div>'); sfx.moo(1); later(1500, vote); } }; tick();
  } });
}
const whoButton = (p, extra, id) => `<${id ? 'button' : 'div'} class="who" ${id ? `id="v${p}"` : ''} style="--c:${PLAYERS[p].color}"><b>${PLAYERS[p].name}</b>${extra}</${id ? 'button' : 'div'}>`;
function vote() {
  show(`<h2>Who got the most fingers?</h2><div class="grid cross">${[2, 3, 1, 0].map(p => whoButton(p, `at the ${PLAYERS[p].side}`, 1)).join('')}</div><button class="go" id="v4">Nobody, or a tie</button>`, Object.fromEntries([0, 1, 2, 3, 4].map(p => ['v' + p, () => reveal(p === 4 ? -1 : p)])));
}
function reveal(accused) {
  show('<h2>The cow remembers every thumb…</h2>' + headSvg(cow, 2)); sfx.drum();
  last.pts = score({ won: last.won, traitor, accused }); save.cheese = save.cheese.map((c, p) => c + last.pts[p]); keepSave();
  const v = traitor < 0 ? (accused < 0 ? 'calm' : 'paranoid') : accused === traitor ? 'caught' : 'escaped'; track('verdict', { verdict: v, outcome: last.result, cow: cow.id });
  later(1700, () => { sfx.moo(v === 'caught' || v === 'calm' ? 0 : 3); results(v); });
}
function results(v) {
  go('results'); const e = END[last.result], mood = mode === 'mood', best = Math.max(...save.cheese);
  const head = mood ? VERDICT[v][0] : e.head, sub = mood ? (traitor >= 0 ? `It was ${PLAYERS[traitor].name}. ${VERDICT[v][1]}` : VERDICT[v][1]) : last.won && save.cow === 0 ? 'That’s all five cows. You are the Big Cheeses.' : e.sub;
  show(`${headSvg(cow, last.won ? 0 : 3, 'small')}<h2>${head}</h2><p>${sub}</p>
    <div class="grid">${[2, 3, 1, 0].map(p => whoButton(p, `${last.titles[p]}<i>${mood ? `+${last.pts[p]} 🧀 · ${save.cheese[p]}${save.cheese[p] === best && best ? ' 👑' : ''}` : bots.has(p) ? 'Milking machine' : Math.round(accuracy(round.stats[p]) * 100) + '% on the beat'}</i>`)).join('')}</div>
    <button class="go hot" id="cheese">Say cheese 📸<small>Group photo, phone stays flat</small></button><button class="go" id="again">${mood ? 'Another round' : last.won ? `Next: ${COWS[save.cow].name}` : `Try ${cow.name} again`}</button><button class="soft" id="home">Back to the barn</button>`,
  { cheese: photo, again: () => { track('again', { mode, outcome: last.result }); begin(mode); }, home: title });
  back = () => results(v);
}

// ---- Say cheese ----------------------------------------------------------------------------------------------------
const video = $('cam'), shot = $('shot'), g = shot.getContext('2d'), raw = document.createElement('canvas'); raw.width = cam.W; raw.height = cam.H;
let back = title, info = null, frameN = 0, state = '', why = '';
async function photo() {
  go('photo'); state = 'wait'; info = null; g.fillStyle = '#17131a'; g.fillRect(0, 0, cam.W, cam.H); $('note').textContent = 'Say yes to the camera. Photos stay on this phone.'; tools();
  const [i, w] = await Promise.all([cam.prepare({ cow, titles: last.titles, captions: last.captions, mood: last.won ? 0 : 2 }), cam.openCamera(video)]);
  if (screen !== 'photo') return cam.closeCamera(video); if (w === 'closed') return; info = i; why = w; track('photo_open', { result: w || 'ok' });
  if (w) { snap(); $('note').textContent = w === 'denied' ? 'The camera is blocked, so the cow sat for you. Allow it in your browser settings, then try again.' : 'No camera here, so the cow sat for you. Opening the game in Safari or Chrome may help.'; }
  else { state = 'live'; $('note').textContent = 'Phone flat. Everyone lean in and look at the lens.'; tools(); }
}
function paint() { g.drawImage(raw, 0, 0); cam.drawFrame(g, frameN, info); }
function cameraFrame() { if (state !== 'live' && state !== 'count') return; cam.drawScene(g, video, video.videoWidth, video.videoHeight, true, info); cam.drawFrame(g, frameN, info); }
function snap() { cam.drawScene(raw.getContext('2d'), why ? null : video, video.videoWidth, video.videoHeight, true, info); state = 'done'; paint(); tools(); }
function countdown() {
  state = 'count'; tools(); const c = $('count'); let n = 3;
  const tick = () => { if (n) { c.className = ''; c.textContent = n--; sfx.tick(0); later(900, tick); } else { c.className = 'word'; c.textContent = 'Say cheese!'; sfx.moo(0); later(650, () => { c.textContent = ''; $('flash').className = 'on'; later(420, () => { sfx.shutter(); snap(); $('flash').className = ''; $('note').textContent = 'Un-brie-lievable. No way up is the wrong way up.'; track('photo_taken', { frame: cam.FRAMES[frameN], mode }); }); }); } }; tick(); // the white screen lights up faces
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
$('quit').addEventListener('click', () => { if (screen === 'play') track('quit', { mode, cow: cow.id, seconds: Math.round((performance.now() - t0) / 1000) }); title(); });
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return; suspend();
  if (screen === 'play') lobby('You wandered off. Thumbs back on!'); else if (screen === 'photo' && state !== 'done') leavePhoto(); // never leave the camera running behind other apps
});
addEventListener('resize', layout); layout(); title(); requestAnimationFrame(frame);
if (test) window.uc = { all: () => [0, 1, 2, 3].forEach(i => bots.add(i)), get state() { return { screen, mode, traitor, cow: cow.id, milk: round?.milk / round?.goal, anger: round?.anger, stats: round?.stats, photo: state }; }, begin, lobby, finish, reveal, setCow: n => { save.cow = n; title(); }, traitorIs: p => { traitor = p; }, get round() { return round; }, get chart() { return chart; }, get t0() { return t0; }, teats };
if ('serviceWorker' in navigator && (location.protocol === 'https:' || test)) navigator.serviceWorker.register('sw.js').catch(() => {});
