import { W, WALK, STORM, BRIDGE, TIDE, safe, hourAt, places, solve } from './core.js';
import { DAYS } from './levels.js'; import { makeScene, sky } from './scene.js'; import { person, letter, heart, COLOUR } from './people.js';
import * as sound from './sound.js'; import { track } from './analytics.js';

const $ = id => document.getElementById(id), app = $('app'), world = $('world'), over = $('over'), sheet = $('sheet'), c = over.getContext('2d');
const KEY = 'half-past-here.save', today = new Date(), stamp = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
const save = { open: 1, letters: {}, tries: {}, daily: null, over: 1, mute: false }; try { Object.assign(save, JSON.parse(localStorage.getItem(KEY))); } catch { /* a private window: play without saving */ }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* same */ } };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, test = new URLSearchParams(location.search).has('test');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), two = n => String(n).padStart(2, '0');
const clock = t => { const m = Math.round(clamp(t, 0, 23.98) * 60 / 5) * 5; return `${two(Math.floor(m / 60) % 24)}:${two(m % 60)}`; };

let draw; try { draw = makeScene(world); } catch (e) { console.error(e); }
let mode = 'title', day, index = 0, hours = [6, 20], s = 0, worry = [0, 0], fate = null, got = false, tries = 0, won = 0, sparks = [], flash = 0, wasSafe = false, moved = [0, 0], auto = null, T = 0, footfall = 0, beat = 0;
let w, h, dpr, sharp = 1, sceneH, mapH, base = 1.15;

// ---- The map of the day: across is place, down is time. It starts foggy; the rope inks it in as it sweeps.
const CELLS = 240, chart = document.createElement('canvas'); chart.width = chart.height = CELLS; const cc = chart.getContext('2d'); let inked, ink, seen, last;
function newMap() {
  inked = cc.createImageData(CELLS, CELLS); ink = cc.createImageData(CELLS, CELLS); seen = new Uint8Array(CELLS * CELLS); last = null;
  for (let j = 0; j < CELLS; j++) { const t = (j + .5) / CELLS * 24, a = sky(t, 1), b = sky(t, 2); for (let i = 0; i < CELLS; i++) {
    const x = (i + .5) / CELLS * W, o = Math.min(...day.hazards.map(z => safe(z, x, t))), n = (j * CELLS + i) * 4, hatch = (i + j) % 12 < 4 ? 1.35 : 1;
    for (let k = 0; k < 3; k++) { const v = a[k] * .45 + b[k] * .55, dark = [38, 14, 40][k] * hatch; inked.data[n + k] = o > .5 ? v * .86 + 26 : dark; ink.data[n + k] = [30, 27, 66][k] + ((i % 10 < 2 && j % 10 < 2) ? 26 : 0); }
    if (o > .36 && o <= .56) { inked.data[n] = 255; inked.data[n + 1] = 120; inked.data[n + 2] = 110; }
    inked.data[n + 3] = ink.data[n + 3] = 255; } }
  cc.putImageData(ink, 0, 0);
}
function sweepInk() {
  const now = [...hours], from = last || now; if (last && now[0] === last[0] && now[1] === last[1]) return;
  let lo = CELLS, hi = -1; for (let i = 0; i < CELLS; i++) { const x = (i + .5) / CELLS * W, p = hourAt(x, ...from), q = hourAt(x, ...now), a = Math.max(0, Math.floor((Math.min(p, q) - .45) * CELLS / 24)), b = Math.min(CELLS - 1, Math.ceil((Math.max(p, q) + .45) * CELLS / 24));
    for (let j = a; j <= b; j++) { const n = j * CELLS + i; if (!seen[n]) { seen[n] = 1; ink.data.set(inked.data.subarray(n * 4, n * 4 + 4), n * 4); lo = Math.min(lo, j); hi = Math.max(hi, j); } } }
  if (hi >= lo) cc.putImageData(ink, 0, 0, 0, lo, CELLS, hi - lo + 1); last = now;
}

// ---- Layout
function size() {
  w = app.clientWidth; h = app.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2.5); const bar = $('bar').offsetHeight, title = mode === 'title';
  sceneH = title ? h : Math.round((h - bar) * .54); mapH = h - bar - sceneH; base = title ? h / (w / W) * .27 : 1.15;
  const gd = Math.min(dpr, 2) * sharp; world.width = Math.round(w * gd); world.height = Math.round(sceneH * gd); world.style.width = w + 'px'; world.style.height = sceneH + 'px';
  over.width = Math.round(w * dpr); over.height = Math.round(h * dpr); over.style.width = w + 'px'; over.style.height = h + 'px';
}
addEventListener('resize', size);
const unit = () => w / W, px = x => x * unit(), dip = x => { let g = 0; for (const z of day.hazards) if (z.k === TIDE) { const q = clamp((Math.abs((x - z.x) / z.w) - .62) / .5, 0, 1); g -= .78 * (1 - q * q * (3 - 2 * q)); } return g; };
const ground = x => sceneH - (base + dip(x)) * unit(), my = t => sceneH + t / 24 * mapH;

// ---- Playing
function begin(d, i) {
  day = d; index = i; hours = [d.a, d.b]; tries = 0; moved = [0, 0]; mode = 'scout'; newMap(); reset(); $('name').textContent = d.name; $('tip').innerHTML = d.tip || ''; show(''); size(); track('day_start', { day: d.id, index: i });
}
function reset() { mode = 'scout'; s = 0; worry = [0, 0]; fate = null; got = false; won = 0; sparks = []; auto = null; app.classList.remove('walking'); $('walk').textContent = tries ? 'Try again' : 'Walk'; }
function walk() { sound.wake(); if (mode === 'walk') { reset(); return; } if (mode !== 'scout') return; mode = 'walk'; tries++; app.classList.add('walking'); $('walk').textContent = 'Call them back'; }
const BLAME = {
  0: t => [`At ${t}, that bridge is mostly air.`, `The bridge keeps office hours. ${t} is not one of them.`, `A bridge at ${t}? Water under the… well, no bridge.`],
  1: t => [`At ${t} the bear is up, and hungry. Unbearable.`, `Never wake a bear at ${t}. Or be near one that already is.`, `${t} is bear time. You had the bare minimum of time.`],
  2: t => [`At ${t} the tide was in. So was the shark.`, `High tide at ${t}. Tide and time wait for no one.`, `${t}: a bit of a wash-out.`],
  3: t => [`At ${t} the ghost clocks on. Dead on time.`, `${t} is the graveyard shift.`, `The ghost comes out at ${t}. You never stood a haunting chance.`],
  4: t => [`At ${t} the geyser blows. What a geezer.`, `${t}: right place, wrong steam.`, `The geyser let off steam at ${t}. Directly at you.`],
  5: t => [`Struck at ${t}. That’s what we call a flash forward.`, `The storm was here at ${t}. Shocking timing.`, `${t}, with a chance of you.`] };
function lose(who, k, t) {
  mode = 'lost'; fate = { who, k, t, age: 0 }; sound.fall(); navigator.vibrate?.(60); track('day_lost', { day: day.id, index, hazard: ['bridge', 'bear', 'tide', 'ghost', 'geyser', 'storm'][k], tries, progress: Math.round(s * 100) });
  const lines = BLAME[k](clock(t)); setTimeout(() => { if (mode !== 'lost') return; show(`<div class="card"><h2>${lines[(tries - 1) % 3]}</h2><button class="big" data-do="retry">Try again</button></div>`, 'over'); }, calm ? 300 : 1000);
}
const TALK = [['You’re early.', 'You’re late.'], ['It’s been a day.', 'Mine was mostly night.'], ['What time do you call this?', 'Yours, now.'], ['I’d cross a day for you.', 'You just did.'], ['Lovely morning.', 'Is it?'], ['Have you got the time?', 'All of it.'], ['Same time tomorrow?', 'Whose tomorrow?'], ['I saw a bear.', 'I saw his feet.'], ['You light up my evening.', 'You ruin my lie-in.'], ['I brought sunshine.', 'I brought the dark. It’s a mood.'], ['Did you miss me?', 'By about nine hours.'], ['I’m a morning person.', 'I noticed.']];
function win() {
  mode = 'won'; won = 0; app.classList.remove('walking'); sound.meet(); navigator.vibrate?.([20, 60, 20]); if (!calm) flash = .5;
  for (let i = 0; i < 26; i++) sparks.push({ x: W / 2, y: .7, vx: (Math.random() - .5) * 3.4, vy: 1 + Math.random() * 3.2, life: 1 + Math.random(), s: .07 + Math.random() * .1, hue: i % 2 });
  if (got) save.letters[day.id === 'daily' ? 'daily-' + stamp : day.id === 'overtime' ? 'over-' + index : day.id] = 1;
  if (day.id === 'daily') { if (!save.daily || save.daily.stamp !== stamp) save.daily = { stamp, tries, letter: got }; else if (got) save.daily.letter = true; } else if (day.id === 'overtime') save.over = Math.max(save.over, index + 1); else save.open = Math.max(save.open, index + 2);
  keep(); track('day_won', { day: day.id, index, tries, letter: got }); setTimeout(wonCard, 1900);
}
function wonCard() {
  if (mode !== 'won') return; const end = day.id === 'day-24', [a, b] = TALK[(index * 5 + (day.id === 'daily' ? today.getDate() : 0)) % TALK.length];
  const say = end ? '<p class="quote"><em>So this is noon.</em><br><em class="k">So this is midnight.</em><br>Dawn and Dusk stayed right there, at half past here.</p>' : `<p class="quote"><em>“${a}”</em><br><em class="k">“${b}”</em></p>`;
  const post = got ? '💌 Letter delivered' : 'The 💌 is still out there';
  show(`<div class="card"><h2>${end ? 'All the time in the world' : tries === 1 ? 'First time lucky' : `Together, on try ${tries}`}</h2>${say}<small>${post}</small>${day.id === 'daily' ? '<button class="big" data-do="share">Share</button><button class="soft" data-do="title">Done</button>' : `<button class="big" data-do="next">${end ? 'Play overtime' : 'Next day'}</button><button class="soft" data-do="retry">${got ? 'Again' : 'Go back for the letter'}</button>`}</div>`, 'over');
}

// ---- Screens
function show(html, kind = '') { sheet.innerHTML = html; sheet.className = (html ? 'on ' : '') + kind; const play = mode !== 'title'; $('hud').style.display = play ? '' : 'none'; $('bar').style.visibility = $('tip').style.visibility = play && !html ? '' : 'hidden'; if (mode === 'title') $('bar').style.visibility = 'hidden'; }
const DEMO = { id: 'title', hazards: [{ k: BRIDGE, x: 2.1, w: .55, c: 9, h: 4 }, { k: 1, x: 6, w: .5, c: 23, h: 4 }] };
function title() {
  mode = 'title'; day = DEMO; s = 0; app.classList.remove('walking'); const done = save.open > DAYS.length, played = save.daily?.stamp === stamp;
  show(`<div><h1>Half Past Here</h1><p>It’s morning on the left and midnight on the right. Bend the day, so Dawn and Dusk can meet.</p></div>
    <div class="col"><button class="big" data-do="play">${done ? 'Overtime ' + save.over : save.open > 1 ? 'Day ' + save.open : 'Play'}</button><div class="row"><button class="soft" data-do="daily">Today’s day${played ? ' ✓' : ''}</button><button class="soft" data-do="days">All 24</button></div><button class="soft" data-do="games">More games</button></div>`, 'title'); size();
}
function days() {
  const cell = (d, i) => { const t = i + .5, a = sky(t, 1), b = sky(t, 2); return `<button data-day="${i}" ${i < save.open || test ? '' : 'disabled'} aria-label="Day ${i + 1}, ${d.name}" style="background:linear-gradient(rgb(${a}),rgb(${b}))">${i + 1}${save.letters[d.id] ? '<i>💌</i>' : ''}</button>`; };
  show(`<h2 style="margin:0">Twenty-four days</h2><div class="grid">${DAYS.map(cell).join('')}</div><button class="soft" data-do="title">Back</button>`, 'days');
}
let maker, waiting = 0;
function made(want) {
  const ticket = ++waiting; show('<div class="card"><h2>Winding up the day…</h2></div>', 'over'); const go = d => { if (ticket === waiting) begin(d, want.overtime || 0); };
  const here = async () => { const L = await import('./levels.js'); go(want.daily ? L.daily(new Date(want.daily)) : L.overtime(want.overtime)); };
  try { maker ||= new Worker('maker.js', { type: 'module' }); maker.onmessage = e => go(e.data.day); maker.onerror = () => { maker = null; here(); }; maker.postMessage(want); } catch { here(); }
}
async function share() {
  const d = save.daily, text = `Half Past Here, ${today.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}\n🌅🚶${d.letter ? '💌' : '💛'}🚶🌙 ${d.tries === 1 ? 'Met first time' : `Met on try ${d.tries}`}\nhttps://davidseow.github.io/game/half-past-here/?utm_source=share`; track('share');
  try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); const b = sheet.querySelector('[data-do=share]'); if (b) b.textContent = 'Copied'; } } catch { /* they changed their mind */ }
}
sheet.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; sound.wake(); if (b.dataset.day) return begin(DAYS[+b.dataset.day], +b.dataset.day);
  ({ play: () => save.open > DAYS.length ? made({ overtime: save.over }) : begin(DAYS[save.open - 1], save.open - 1), daily: () => made({ daily: today.getTime() }), days, title, share, games: () => { track('more_games'); location.href = '../'; }, retry: () => { show(''); reset(); },
    next: () => day.id === 'overtime' ? made({ overtime: index + 1 }) : index + 1 < DAYS.length ? begin(DAYS[index + 1], index + 1) : made({ overtime: save.over }) })[b.dataset.do]?.();
});
$('walk').onclick = walk; $('back').onclick = () => { waiting++; title(); };
const muteLabel = () => { $('mute').textContent = save.mute ? '🔇' : '🔊'; sound.setMuted(save.mute); }; $('mute').onclick = () => { sound.wake(); save.mute = !save.mute; muteLabel(); keep(); }; muteLabel();

// ---- Thumbs: the left half of the screen moves the left hour, the right half the right one
const thumbs = new Map(), live = () => mode === 'scout' || mode === 'walk';
function turn(side, t) { t = clamp(t, 0, 24); const was = hours[side]; if (t === was) return; hours[side] = t; moved[side] += Math.abs(t - was); if (Math.floor(t) !== Math.floor(was)) sound.pluck(t, side); }
over.addEventListener('pointerdown', e => { sound.wake(); if (!live()) return; const side = e.clientX - app.getBoundingClientRect().left < w / 2 ? 0 : 1; thumbs.set(e.pointerId, { side, y: e.clientY }); try { over.setPointerCapture(e.pointerId); } catch { /* fine without */ } });
over.addEventListener('pointermove', e => { const p = thumbs.get(e.pointerId); if (!p || !live() || auto) return; turn(p.side, hours[p.side] + (e.clientY - p.y) / mapH * 24); p.y = e.clientY; });
for (const n of ['pointerup', 'pointercancel']) over.addEventListener(n, e => thumbs.delete(e.pointerId));
document.addEventListener('touchmove', e => e.preventDefault(), { passive: false }); document.addEventListener('gesturestart', e => e.preventDefault());
const keys = new Set(), MOVE = { w: [0, -1], s: [0, 1], arrowup: [1, -1], arrowdown: [1, 1] };
addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (MOVE[k]) { keys.add(k); e.preventDefault(); } else if (k === ' ' && !e.repeat && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); if (mode === 'lost' && sheet.innerHTML) { show(''); reset(); } else if (mode === 'scout') walk(); } });
addEventListener('keyup', e => keys.delete(e.key.toLowerCase())); addEventListener('blur', () => { keys.clear(); thumbs.clear(); });

// ---- Every frame
function tick(dt) {
  T += dt; flash = Math.max(0, flash - dt * 1.2);
  if (mode === 'title') { hours = [clamp(8 + 7 * Math.sin(T * .23), 0, 24), clamp(19 + 5 * Math.sin(T * .31 + 1), 0, 24)]; return; }
  if (live()) for (const k of keys) { const [side, d] = MOVE[k]; turn(side, hours[side] + d * dt * 11); }
  sweepInk();
  if (mode === 'walk') {
    s = Math.min(1, s + dt / WALK); if (auto) { const f = s * (auto.length - 1), i = Math.min(auto.length - 2, Math.floor(f)); hours = [0, 1].map(k => auto[i][k] + (auto[i + 1][k] - auto[i][k]) * (f - i)); }
    if (T > footfall) { footfall = T + .29; sound.step(beat % 2); } if (T > (tick.hum || 0)) { tick.hum = T + .58; beat++; sound.pluck(hours[beat % 2], beat % 2, true); }
    const at = places(s);
    at.forEach((x, i) => { const t = hourAt(x, ...hours), bad = day.hazards.find(z => safe(z, x, t) <= .5); worry[i] = bad ? worry[i] + dt : Math.max(0, worry[i] - dt * 2);
      if (!got && day.letter && Math.abs(x - day.letter.x) < .14 && Math.abs(t - day.letter.t) < 1.4) { got = true; sound.post(); sparks.push(...Array.from({ length: 9 }, () => ({ x, y: 1, vx: (Math.random() - .5) * 2, vy: 1 + Math.random() * 2, life: .8, s: .06, hue: 0 }))); }
      if (bad && worry[i] > .3 && mode === 'walk') lose(i, bad.k, t); });
    if (mode === 'walk' && s >= 1) win();
  } else if (mode === 'won') { won += dt; const m = day.id === 'day-24' ? 12 - 12 * Math.cos(won * .5) : hourAt(W / 2, ...hours), e = 1 - Math.exp(-dt * 2.2); hours = hours.map(v => v + (m - v) * e); } // at last, one hour for everybody
  else if (fate) fate.age += dt;
  for (const p of sparks) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= dt * 2.4; p.life -= dt * .7; } sparks = sparks.filter(p => p.life > 0);
}
function people() {
  const u = unit(), at = places(s), size = u * .92, walking = mode === 'walk';
  if (day.letter && !got && mode !== 'won') { const L = day.letter, near = 1 - Math.abs(hourAt(L.x, ...hours) - L.t) / 2.2; if (near > 0) letter(c, px(L.x), ground(L.x) - u * (1.45 + .06 * Math.sin(T * 3)), u * .5, near); }
  at.forEach((x, i) => {
    let y = ground(x), o = { walk: walking || mode === 'title', T, scared: worry[i] > 0 || (fate && fate.who !== i) }, X = px(x);
    if (mode === 'title') X = px(i ? 4.6 : 3.4), y = ground(4), o.walk = false;
    if (mode === 'won') { o.hug = true; X = px(x + (i ? -1 : 1) * .1 * Math.min(1, won * 3)); y -= Math.abs(Math.sin(won * 6)) * u * .22 * Math.exp(-won * 1.3); }
    if (fate?.who === i) { const a = fate.age; o.scared = true; if (fate.k === BRIDGE) { y += a * a * u * 5; o.spin = a * 3; o.alpha = clamp(1.6 - a * 2, 0, 1); } else if (fate.k === TIDE) { y += Math.min(a, .5) * u * .4 + Math.sin(T * 5) * 3; X += (i ? 1 : -1) * a * u * .8; o.spin = Math.sin(T * 4) * .4; o.alpha = clamp(1.7 - a, 0, 1); } else { X += (i ? 1 : -1) * a * u * 3.2; y -= (a * 5.5 - a * a * 4.2) * u; o.spin = (i ? 1 : -1) * a * 11; } }
    person(c, X, y, size, i, o);
  });
  for (const p of sparks) { c.globalAlpha = clamp(p.life, 0, 1); heart(c, px(p.x), sceneH - (base + p.y) * u, p.s * u, p.hue ? '#c4bcff' : '#ff8f7a'); } c.globalAlpha = 1;
}
function map() {
  c.fillStyle = '#141232'; c.fillRect(0, sceneH, w, h - sceneH); c.imageSmoothingEnabled = true; c.drawImage(chart, 0, sceneH, w, mapH);
  c.fillStyle = '#141232'; c.fillRect(0, sceneH - 1, w, 3);
  c.font = '700 11px ui-rounded, system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
  if (day.letter && !got) letter(c, px(day.letter.x), my(day.letter.t), 20 + Math.sin(T * 3), .95);
  const [ya, yb] = hours.map(my), at = places(s), rope = () => { c.beginPath(); c.moveTo(0, ya); c.lineTo(w, yb); c.stroke(); };
  c.lineCap = 'round'; c.strokeStyle = '#14123299'; c.lineWidth = 8; rope(); const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#ffd27a'); g.addColorStop(.5, '#fff'); g.addColorStop(1, '#c4bcff'); c.strokeStyle = g; c.lineWidth = 3.5; rope();
  at.forEach((x, i) => { const X = px(x), t = hourAt(x, ...hours), Y = my(t), ahead = x + (i ? -.32 : .32), warn = mode === 'walk' && day.hazards.some(z => safe(z, ahead, hourAt(ahead, ...hours)) <= .5);
    c.setLineDash([2, 5]); c.strokeStyle = '#fff7'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X, sceneH + 3); c.lineTo(X, Y); c.stroke(); c.setLineDash([]);
    if (worry[i] > 0 || warn) { c.strokeStyle = worry[i] > 0 ? '#ff4d4d' : '#ffb02e'; c.lineWidth = 3; c.beginPath(); c.arc(X, Y, 14 + Math.sin(T * 16) * 2.5, 0, 7); c.stroke(); }
    c.fillStyle = '#fff'; c.beginPath(); c.arc(X, Y, 9.5, 0, 7); c.fill(); c.fillStyle = COLOUR[i]; c.beginPath(); c.arc(X, Y, 7, 0, 7); c.fill(); });
  hours.forEach((t, i) => { const x = i ? w - 27 : 27, y = clamp(my(hourAt(x / unit(), ...hours)), sceneH + 13, sceneH + mapH - 13) - 4, held = [...thumbs.values()].some(p => p.side === i); c.fillStyle = i ? '#c4bcff' : '#ffd27a'; c.beginPath(); c.roundRect(x - 23, y - 26 + (y < sceneH + 30 ? 40 : 0), 46, 19, 9.5); c.fill(); c.fillStyle = '#231a44'; c.font = '800 12.5px ui-rounded, system-ui'; c.fillText(clock(t), x, y - 16 + (y < sceneH + 30 ? 40 : 0)); if (held) { c.fillStyle = i ? '#c4bcff55' : '#ffd27a55'; c.fillRect(i ? w - 5 : 0, sceneH, 5, mapH); } });
  for (const [d, side, dir] of [['day-1', 0, -1], ['day-2', 1, 1]]) if (day.id === d && moved[side] < 3 && mode === 'scout') { const k = (T * .7) % 1, y = my(hours[side]) + dir * (26 + k * 62), x = side ? w - 34 : 34; c.globalAlpha = Math.sin(k * 3.14); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 15, 0, 7); c.fill(); c.globalAlpha = 1; }
}
let before = 0, slow = 0, frames = 0;
function frame(now) {
  const gap = (now - before) / 1000, dt = Math.min(.05, gap); before = now; tick(dt);
  if (draw) draw(day.hazards, hours[0], hours[1], T, base, flash);
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h); if (!draw) { c.fillStyle = 'rgb(' + sky(hours[0], 2) + ')'; c.fillRect(0, 0, w, sceneH); } people(); if (mode !== 'title') map();
  if (gap < .2 && ++frames > 30) { slow = slow * .97 + gap * .03; if (slow > .026 && sharp > .45) { sharp *= .75; slow = 0; frames = 0; size(); } } // a slower phone gets a softer picture, not a slower game
  requestAnimationFrame(frame);
}
title(); requestAnimationFrame(frame);
if (test) window.hp = { begin: i => begin(DAYS[i], i), set: (a, b) => { hours = [a, b]; }, walk, auto(r = 3, l = true) { walk(); auto = solve(day, r, l); }, get state() { return { mode, s, hours, got, tries, sharp, fate, day: day.id }; }, days, title };
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
