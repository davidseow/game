// Screens, controls and saving. The rules are in world.js, the drawing in view.js.
import { HEROES, POWERS, COMBOS, combosOf, TREE, SNOUTS, SHELLS, RANK_COST, RANK_UP, CHARMS, SLOT_COST, AREAS, STAGES, FOES, ELITES, xpFor, TWIN_LINES } from './data.js';
import { freshSave, sheet, spent, canLearn } from './stats.js';
import { build } from './level.js';
import { World, STEP } from './world.js';
import { View } from './view.js';
import { creature } from './models.js';
import * as snd from './sound.js';
import { track } from './analytics.js';
import { pixels } from './icons.js';

const KEY = 'lesser-evils.save', $ = id => document.getElementById(id), esc = s => String(s), pick = l => l[Math.floor(Math.random() * l.length)];
const view = new View($('world'), $('over')), sheetEl = $('sheet'), test = new URLSearchParams(location.search).has('test');
let S = null, W = null, mode = 'title', tab = 'map', stageId = 0, inp = { move: 0 }, last = 0, acc = 0, run = null, tipFor = '', ghost = 1;
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s?.v === 1) S = { ...freshSave(s.hero), ...s }; } catch { /* start fresh */ }
const save = () => { if (S) try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private mode */ } };
const twinId = () => S.plus && S.ending === 'twin' ? 'minion' : HEROES[S.hero].twin, twinName = () => HEROES[twinId()].name, gear = () => ({ snout: S.snout, shell: S.shell });
const twinGear = () => ({ id: twinId(), snout: ['plain', 'needle', 'fork', 'golden'][Math.min(3, STAGES[stageId].area)], shell: 'plain' });
const toast = (text, gold) => { const d = document.createElement('div'); d.innerHTML = pixels(text); if (gold) d.className = 'gold'; $('toast').append(d); setTimeout(() => d.remove(), 2400); };
const coins = () => `<span class="coins"><span>🪙 ${Math.floor(S.dew)}</span><span>💎 ${S.seeds}</span></span>`;

// ---------- controls ----------
const keys = new Set(), KEYMAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'jump', KeyZ: 'jump', KeyK: 'jump', KeyX: 'poke', KeyJ: 'poke', ArrowUp: 'hop', ArrowDown: 'hop', KeyW: 'hop', KeyS: 'hop', KeyC: 's1', KeyL: 's1', KeyV: 's2', Semicolon: 's2' };
let padMove = 0; const held = {}, pressed = {}, press = k => { pressed[k] = true; held[k] = true; }, lift = k => { held[k] = false; };
const letGo = () => { for (const k in held) held[k] = false; for (const k in pressed) pressed[k] = false; keys.clear(); padMove = 0; stickOn(0); document.querySelectorAll('#pad .on').forEach(b => b.classList.remove('on')); };
addEventListener('keydown', e => { snd.wake(); if (e.code === 'Escape' || e.code === 'KeyP') { if (mode === 'play') pause(); else if (mode === 'pause') resume(); return; } const k = KEYMAP[e.code]; if (!k || mode !== 'play') return; e.preventDefault(); document.body.classList.add('keys'); if (e.repeat) return; keys.add(k); press(k); });
addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) { keys.delete(k); lift(k); } });
for (const [id, k] of [['bJump', 'jump'], ['bPoke', 'poke'], ['bHop', 'hop'], ['b1', 's1'], ['b2', 's2']]) {
  const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); snd.wake(); try { b.setPointerCapture(e.pointerId); } catch { /* fine */ } b.classList.add('on'); press(k); });
  for (const t of ['pointerup', 'pointercancel']) b.addEventListener(t, () => { b.classList.remove('on'); lift(k); });
}
const stick = $('stick'), arrows = stick.children; let stickId = null, mid = 0;
function stickOn(v) { arrows[0].classList.toggle('on', v < 0); arrows[1].classList.toggle('on', v > 0); }
const stickTo = e => { const dx = e.clientX - mid; if (dx > 70) mid = e.clientX - 70; if (dx < -70) mid = e.clientX + 70; padMove = Math.abs(dx) < 5 ? padMove : Math.sign(dx); stickOn(padMove); };
stick.addEventListener('pointerdown', e => { e.preventDefault(); snd.wake(); stickId = e.pointerId; try { stick.setPointerCapture(e.pointerId); } catch { /* fine */ } mid = arrows[1].getBoundingClientRect().left - 2; stickTo(e); });
stick.addEventListener('pointermove', e => { if (e.pointerId === stickId) stickTo(e); });
for (const t of ['pointerup', 'pointercancel']) stick.addEventListener(t, e => { if (e.pointerId === stickId) { stickId = null; padMove = 0; stickOn(0); } });
addEventListener('pointerdown', e => { snd.wake(); if (e.pointerType === 'touch') document.body.classList.remove('keys'); });
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('resize', () => view.resize());
document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); if (mode === 'play') pause(); } });
function read() { const k = keys.has('left') || keys.has('right') ? (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0) : padMove; const o = { move: k, jump: held.jump, poke: held.poke, jumpP: pressed.jump, pokeP: pressed.poke, hopP: pressed.hop, s1P: pressed.s1, s2P: pressed.s2 }; for (const q in pressed) pressed[q] = false; return o; }

// ---------- playing ----------
function start(id) {
  stageId = id; const lv = build(id, S.plus); run = { xp0: S.xp, lv0: S.level, dew0: S.dew, seeds: 0 };
  W = new World(lv, sheet(S), { twin: S.twin, crowned: S.plus && S.ending === 'crown', found: S.got[id] || 0, onXp: gain, onDew: n => { S.dew += n; }, onSeed: d => { if (!d.old) { S.got[id] = (S.got[id] || 0) | 1 << d.i; S.seeds++; run.seeds++; save(); } } });
  view.load(W, gear(), twinGear()); mode = 'play'; acc = 0; letGo(); tipFor = ''; $('tip').textContent = ''; $('hud').hidden = $('pad').hidden = false; $('hud').className = S.hero; $('boss').hidden = true; sheetEl.hidden = true; skillButtons(); snd.music(lv.area.id); snd.hush(false); if (id || S.plus) toast(lv.stage.name); track('stage_start', { stage: id + 1, level: S.level, plus: S.plus });
}
function gain(xp) {
  S.xp += xp; let up = false; while (S.xp >= xpFor(S.level)) { S.xp -= xpFor(S.level); S.level++; S.points++; up = true; }
  if (up) { W.refresh(sheet(S)); W.p.hp = Math.min(W.p.max, W.p.hp + W.p.max * .3); toast(`Level ${S.level}! +1 skill point`, true); snd.sfx('level'); save(); }
}
function skillButtons() { for (const [i, id] of ['b1', 'b2'].entries()) { const b = $(id), k = S.load[i]; b.innerHTML = k ? `${pixels(POWERS[k].icon)}<small>${Math.round(POWERS[k].sap * W.s.sapCost * (k === 'hook' && W.s.combos['To the Point'] ? .5 : 1))}</small>` : ''; b.setAttribute('aria-label', k ? POWERS[k].name : 'Empty power slot'); } }
function onEvent(e) {
  view.on(e); snd.sfx(e.type, e);
  switch (e.type) {
    case 'shrine': shrine(); break;
    case 'gates': snd.music(W.level.area.id, e.boss ? 2 : 1); break;
    case 'boss': { const n = e.id === 'twin' ? (e.duel ? twinName() : `${twinName()}, the Greater ${twinId() === 'minion' ? 'Goblin' : 'Evil'}`) : FOES[e.id].name; run.boss = e.f; $('boss').hidden = false; $('bossName').textContent = n; $('bossPowers').innerHTML = e.id === 'twin' ? pixels(S.twin.map(k => POWERS[k].icon).join('')) : ''; ghost = 1; S.seen[e.id] ??= 0;
      if (e.id === 'twin') { const lines = e.duel ? TWIN_LINES.duel[W.level.stage.area] : TWIN_LINES.final; lines.forEach((t, i) => setTimeout(() => { if (W && run?.boss === e.f && !e.f.dead) view.say(t, e.f, 3); }, i * 3000)); } break; }
    case 'fell': if (!FOES[e.id]) break; S.seen[e.id] = (S.seen[e.id] || 0) + 1; S.tally.foes++; if (S.seen[e.id] === 1 && !e.boss) toast(`Journal: ${FOES[e.id].name}`); break;
    case 'won': snd.music(W.level.area.id); $('boss').hidden = true; run.boss = null; if (e.boss) { toast(e.duel ? `${twinName()} runs off!` : 'Boss beaten!', true); if (e.duel) { S.points++; toast('+1 skill point', true); } track('boss_won', { stage: stageId + 1, downs: W.stats.downs }); if (e.boss === 'twin' && !e.duel) setTimeout(ending, 1900); } save(); break;
    case 'down': S.tally.downs++; track('down', { stage: stageId + 1, at: Math.round(W.p.x / W.level.length * 100), boss: W.fight?.boss || '' }); break;
    case 'fall': S.tally.falls++; break;
    case 'rise': $('boss').hidden = true; run.boss = null; snd.music(W.level.area.id); { const a = W.arenas.find(a => a.boss && a.tries); if (a?.tries > 1 && a.tries < 7) toast('Next try: the boss is a little weaker'); } break;
    case 'flag': save(); if (S.plus && S.ending === 'twin') { view.twinGear.id = HEROES[S.hero].twin; view.twinPasses('Catch!'); view.twinGear.id = twinId(); W.drops.push({ x: W.p.x, y: W.p.y + 4, vx: 0, vy: 0, lane: W.p.lane, kind: 'berry', life: 14 }); } break;
    case 'exit': if (!(W.level.stage.kind === 'boss' && W.level.stage.area === 3)) setTimeout(results, 500); break;
  }
}
const TIPS = () => { const k = document.body.classList.contains('keys') || !matchMedia('(pointer: coarse)').matches, t = (a, b) => k ? a : b; return { start: t('Run with <b>← →</b>', 'Run with <b>◀ ▶</b>'), meadow: t('<b>X</b> strikes. Three in a row hits harder', '<b>Strike</b> three times in a row to hit harder. Or land on their heads'), gap: t('<b>Space</b> jumps. Hold it to jump higher', '<b>Jump</b> over the gap. Hold it to jump higher'), weave: t('<b>↑</b> hops to the other lane', '<b>Hop</b> to the other lane'), pantry: 'Smash crates for coins', highroad: 'The far lane climbs. <b>Hop</b> across to take the high road', ambush: 'Hopping also <b>dodges</b>. Hop when you see <b>!</b>' }; };
function tips() {
  if (stageId || S.plus) return; const p = W.p, at = p.x < 6 ? 'start' : W.level.log.find(q => p.x >= q.x0 - 2 && p.x < q.x1)?.k || ''; if (at === tipFor) return; tipFor = at; const T = TIPS(); $('tip').innerHTML = S.tips[at] && at !== 'start' ? '' : T[at] || ''; if (T[at]) { S.tips[at] = 1; const mine = at; setTimeout(() => { if (tipFor === mine) $('tip').innerHTML = ''; }, 7000); }
}
let shown = {}; const set = (k, v, f) => { if (shown[k] !== v) { shown[k] = v; f(v); } };
function hud() {
  const p = W.p, s = W.s, bar = (id, v) => set(id, v.toFixed(3), x => { $(id).style.transform = `scaleX(${x})`; });
  bar('hpFill', Math.max(0, p.hp / p.max)); bar('hpGhost', Math.max(0, p.hp / p.max)); bar('sapFill', p.sap / s.sapMax); bar('xpFill', S.xp / xpFor(S.level)); bar('trackFill', Math.min(1, Math.max(0, p.x / W.level.exit.x)));
  set('hpText', `${Math.ceil(p.hp)}`, v => { $('hpText').textContent = v; }); set('lv', S.level, v => { $('lv').textContent = v; }); set('dew', Math.floor(S.dew), v => { $('dew').innerHTML = pixels('🪙 ' + v); });
  const got = W.level.seeds.map((_, i) => (S.got[stageId] || 0) & 1 << i ? '💎' : '·').join(''); set('seeds', got, v => { $('seeds').innerHTML = pixels(v); });
  if (run?.boss) { bar('bossFill', Math.max(0, run.boss.hp / run.boss.max)); bar('bossGhost', Math.max(0, run.boss.hp / run.boss.max)); }
  ['b1', 'b2'].forEach((id, i) => { const k = S.load[i]; if (k) set(id, p.sap < POWERS[k].sap * s.sapCost * (k === 'hook' && s.combos['To the Point'] ? .5 : 1), v => $(id).classList.toggle('poor', v)); });
}
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1000 || 0); last = now;
  if (mode === 'play' && W) { acc += dt; let n = 0; while (acc >= STEP && n++ < 5 && mode === 'play') { acc -= STEP; W.step(read()); S.tally.time += STEP; const ev = W.events; W.events = []; for (const e of ev) onEvent(e); } if (n >= 5) acc = 0; tips(); hud(); }
  if (mode === 'title') titleShot(dt); else view.frame(dt, mode !== 'play');
}

// ---------- the title ----------
let pair = null;
function title() {
  mode = 'title'; $('hud').hidden = $('pad').hidden = true; snd.music('garden'); stageId = 0; const w = new World(build(0), sheet(freshSave('eve')), {}); W = w; view.load(w, { snout: 'plain', shell: 'plain' }, { id: 'nev', snout: 'plain', shell: 'plain' });
  pair = ['eve', 'nev'].map((id, i) => { const g = creature(id, { snout: 'plain' }); g.position.set(3 + (i ? .85 : -.85), 0, .6); g.scale.setScalar(1.25); view.scene.add(g); return g; }); view.hero.visible = false; view.pin.visible = false; view.bubble.visible = false;
  show('title', `<h1><i>The Lesser of</i>Two <span class="a">Ev</span><span class="b">ils</span></h1><div class="foot">${S ? `<p>${HEROES[S.hero].name}, level ${S.level}. ${S.open > 11 ? 'The throne is yours.' : 'Next: ' + STAGES[Math.min(11, S.open)].name}</p><div class="row"><button class="btn ${S.hero === 'nev' ? 'blue' : ''}" data-go="map">Carry on</button></div><div class="row"><button class="link" data-go="wipe">Start again as someone else</button><button class="link" data-go="sound">${snd.soundName()}</button><button class="link" data-go="games">More games</button></div>`
    : `<p>Pick a twin. Whoever you leave behind is the last boss.</p><div class="pick">${['eve', 'nev'].map(id => `<button data-pick="${id}"><b>${HEROES[id].name}</b><span>${HEROES[id].line}</span></button>`).join('')}</div><div class="row"><button class="link" data-go="games">More games</button></div>`}</div>`);
}
function titleShot(dt) { const t = view.time += dt, tall = view.tall, c = view.cam; pair?.forEach((g, i) => { view.pose(g, { vx: 0, vy: 0, ground: true, poke: (t * .5 + i * .5) % 1 < .12 ? (t * .5 + i * .5) % 1 * 2 : 9, combo: 0 }, dt, t); g.rotation.y = i ? Math.PI + .5 : -.5; g.position.x = 3 + (i ? 1 : -1) * 1.15; }); c.position.set(3 + Math.sin(t * .25) * .7, tall ? 2.2 : 1.9, tall ? 10 : 7.6); c.lookAt(3, tall ? .9 : 1.05, 0); view.sky.position.copy(c.position); view.sun.position.set(-3, 14, 11); view.sun.target.position.set(3, 0, 0); view.drawThings(dt, t); view.drawParts(dt); view.r.render(view.scene, c); view.c2.clearRect(0, 0, 9999, 9999); }

// ---------- the choice ----------
function shrine() {
  if (S.shrines[stageId] || test && false) { toast('The shrine heals you'); return; } mode = 'shrine'; letGo(); $('toast').innerHTML = ''; snd.hush(true);
  const kind = W.level.stage.n === 1 ? 'active' : 'passive', left = Object.keys(POWERS).filter(k => POWERS[k].kind === kind && !S.powers.includes(k) && !S.twin.includes(k)); if (left.length < 2) { mode = 'play'; return; }
  S.offer = S.offer?.stage === stageId ? S.offer : { stage: stageId, two: [left.splice(Math.floor(Math.random() * left.length), 1)[0], pick(left)] }; save(); let sel = -1; const two = S.offer.two, T = twinId(), name = twinName();
  const draw = () => show('choose', `<h2>Take one. ${name} gets the other.</h2><div class="cards">${two.map((k, i) => { const P = POWERS[k], c = combosOf([...S.powers, k]).find(c => c.a === k || c.b === k); return `<button class="power ${sel === i ? 'on' : sel >= 0 ? 'off' : ''}" data-sel="${i}"><em>${P.icon}</em><h3>${P.name}</h3><p>${P.you}${P.sap ? ` <small>${P.sap} mana</small>` : ''}</p>${c ? `<kbd>${c.icon} ${c.name}: ${c.text}</kbd>` : ''}<div class="t ${T}">If you leave it, ${name} ${P.twin} <b>${P.beat}</b></div></button>`; }).join('')}</div><button class="btn" data-ok ${sel < 0 ? 'disabled' : ''}>${sel < 0 ? 'Pick the one you want' : `Take ${POWERS[two[sel]].name}`}</button>`, choose);
  const choose = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.sel) { sel = +b.dataset.sel; snd.sfx('tap'); draw(); return; } if (b.dataset.ok === undefined || sel < 0) return; const a = two[sel], z = two[1 - sel]; S.powers.push(a); S.twin.push(z); S.shrines[stageId] = 1; S.offer = null; if (POWERS[a].kind === 'active' && S.load.length < 2) S.load.push(a); W.refresh(sheet(S)); W.p.inv = 1; skillButtons(); save(); track('choice', { took: a, left: z, stage: stageId + 1 }); snd.sfx('pick'); sheetEl.hidden = true; mode = 'play'; snd.hush(false); view.twinPasses(pick(TWIN_LINES.shrine)); const c = combosOf(S.powers).find(c => c.a === a || c.b === a); toast(`${POWERS[a].icon} ${POWERS[a].name}`, true); if (c) toast(`${c.icon} Pair: ${c.name}`); }; draw();
}

// ---------- after a stage ----------
function results() {
  mode = 'results'; letGo(); $('hud').hidden = $('pad').hidden = true; const st = W.level.stage, all = W.level.seeds.length, got = W.level.seeds.filter((_, i) => (S.got[stageId] || 0) & 1 << i).length, stars = 1 + (W.stats.downs === 0) + (got === all), old = S.best[stageId] || { stars: 0, t: 1e9 };
  S.best[stageId] = { stars: Math.max(old.stars, stars), t: Math.min(old.t, W.t) }; const fresh = S.open === stageId; if (fresh) S.open++; save(); track('stage_done', { stage: stageId + 1, seconds: Math.round(W.t), downs: W.stats.downs, level: S.level, stars });
  const time = `${Math.floor(W.t / 60)}:${String(Math.floor(W.t % 60)).padStart(2, '0')}`;
  show('over', `<div class="card"><h2>${st.name}: done</h2><div class="stars3">${[0, 1, 2].map(i => i < stars ? '⭐' : '<s>⭐</s>').join('')}</div><small>${stars === 3 ? 'Perfect.' : W.stats.downs ? 'A star for no knockouts, and one for every gem.' : 'One more star for finding every gem.'}</small><div class="stat"><span>Time</span><b>${time}</b><span>Knockouts</span><b>${W.stats.downs}</b><span>Gems</span><b>${got} of ${all}</b><span>Coins</span><b>+${Math.floor(S.dew - run.dew0)}</b><span>Level</span><b>${run.lv0 === S.level ? S.level : `${run.lv0} → ${S.level}`}</b></div><div class="row">${S.points ? `<button class="btn plain" data-go="skills">Spend ${S.points} skill point${S.points > 1 ? 's' : ''}</button>` : `<button class="btn plain" data-go="map">Map</button>`}${stageId < 11 ? '<button class="btn" data-go="next">Next stage</button>' : ''}</div></div>`);
}
function ending() {
  mode = 'ending'; letGo(); $('toast').innerHTML = ''; $('hud').hidden = $('pad').hidden = true; S.best[11] = { stars: 1 + (W.stats.downs === 0) + (((S.got[11] || 0) & 1) || !W.level.seeds.length ? 1 : 0), t: W.t }; S.open = 12; save(); const n = twinName(); track('harvest_won', { plus: S.plus, level: S.level, minutes: Math.round(S.tally.time / 60) });
  show('choose', `<h2>“${TWIN_LINES.lose}”</h2><p>${n} is on the floor. The crown is rolling away. You can only reach one of them.</p><div class="cards"><button class="power" data-end="crown"><em>👑</em><h3>Grab the crown</h3><p>You are the Greater Evil now. Next reign you hit 30% harder.</p><div class="t ${twinId()}">${n} wants it back, and will be 25% tougher.</div></button><button class="power" data-end="twin"><em>❤️</em><h3>Grab ${n}</h3><p>Next reign your twin throws you an apple at every flag.</p><div class="t minion">Someone very small picks up the crown…</div></button></div>`);
  sheetEl.onclick = e => { const b = e.target.closest('[data-end]'); if (!b) return; S.ending = b.dataset.end; track('ending', { which: S.ending }); snd.sfx('pick'); save(); const T = S.tally; show('over', `<div class="card"><h2>${S.ending === 'crown' ? 'Heavy is the head' : 'The lesser of two evils'}</h2><p>${S.ending === 'crown' ? `The crown fits. It’s quiet on the throne. ${n} waves from the moat, holding a hammer.` : `You share the throne: half each, and nobody counts. Down in the glade, Kevin the Goblin tries on a hat.`}</p><div class="stat"><span>Time</span><b>${Math.floor(T.time / 60)} min</b><span>Foes beaten</span><b>${T.foes}</b><span>Knockouts</span><b>${T.downs}</b><span>Level</span><b>${S.level}</b></div><button class="btn" data-go="harvest">Start reign ${S.plus + 2}</button><small>Keep your levels, skills, gear and charms. The powers go back in the pot, and everything is tougher.</small><button class="link" data-go="map">Stay and explore</button></div>`); };
}
function harvest() { S.plus++; S.powers = []; S.twin = []; S.load = []; S.shrines = {}; S.offer = null; S.got = {}; S.best = {}; S.open = 0; save(); tab = 'map'; book(); toast(`Reign ${S.plus + 1}`, true); }

// ---------- pause ----------
function pause() { if (mode !== 'play') return; mode = 'pause'; letGo(); snd.hush(true); save(); show('over', `<div class="card"><h2>${W.level.stage.name}</h2><div class="row"><button class="btn" data-go="resume">Carry on</button></div><div class="row"><button class="btn plain" data-go="again">Restart stage</button><button class="btn plain" data-go="map">Leave</button></div>${S.load.length ? `<small>${S.load.map(k => `${POWERS[k].icon} ${POWERS[k].name}: ${POWERS[k].you}`).join('<br>')}</small>` : ''}<small>Leaving keeps your coins, gems and levels.</small><button class="link" data-go="sound">${snd.soundName()}</button></div>`); }
function resume() { sheetEl.hidden = true; mode = 'play'; last = performance.now(); letGo(); snd.hush(false); }

// ---------- the book: map, skills, gear, charms, twins, journal ----------
const TABS = { map: ['🗺️', 'Map'], skills: ['🔮', 'Skills'], gear: ['⚔️', 'Gear'], charms: ['🍀', 'Charms'], twins: ['⚖️', 'Powers'], journal: ['📖', 'Journal'] };
const BG = ['#5fae3c', '#7a4a96', '#e0913a', '#3b3f8f'];
const affordable = () => ({ skills: S.points && Object.keys(TREE).some(b => Object.keys(TREE[b].skills).some(k => canLearn(S, b, k))) ? S.points : 0, charms: Object.keys(CHARMS).some(c => !S.charms.includes(c) && S.seeds >= CHARMS[c].cost) ? '!' : 0, gear: [[S.snouts, SNOUTS], [S.shells, SHELLS]].some(([own, all]) => Object.keys(all).some(k => !own[k] && S.dew >= all[k].cost)) ? '!' : 0 });
const PAGES = {
  map: () => AREAS.map((a, i) => { const open = S.open >= i * 3; return `<section class="area" style="background:${BG[i]};${open ? '' : 'opacity:.55'}"><h3>${a.name}</h3><div class="stages">${STAGES.filter(s => s.area === i).map(s => { const b = S.best[s.id], ok = test || S.open >= s.id, seeds = S.got[s.id] || 0; return `<button class="stage ${S.open === s.id ? 'next' : ''}" data-stage="${s.id}" ${ok ? '' : 'disabled'}><b>${s.name}</b><i>${s.kind === 'boss' ? '💀' : s.kind === 'duel' ? '⚔️' : ''}${b ? '' : ok && s.kind === 'run' ? '🚩' : ''}</i><i class="stars">${b ? [0, 1, 2].map(k => k < b.stars ? '⭐' : '<s>⭐</s>').join('') : ok ? '' : '🔒'}</i></button>`; }).join('')}</div></section>`; }).join('') + (S.open > 11 ? `<div class="row"><button class="btn" data-go="${S.ending ? 'harvest' : 'finale'}">${S.ending ? `Start reign ${S.plus + 2}` : 'See the ending'}</button></div>` : '') + `<div class="row"><button class="link" data-go="title">Title</button><button class="link" data-go="sound">${snd.soundName()}</button></div>`,
  skills: () => `<div class="head"><h2>${S.points} point${S.points === 1 ? '' : 's'} to spend</h2><button class="btn plain" data-go="respec">Take them all back</button></div><div class="tree">${Object.entries(TREE).map(([b, d]) => `<section class="branch" style="--c:${d.tint}"><h3>${d.icon} ${d.name}: ${d.text.toLowerCase()} (${spent(S, b)})</h3>${Object.entries(d.skills).map(([k, q]) => { const n = S.tree[k] || 0, shut = spent(S, b) < q.need, can = canLearn(S, b, k); return `<button class="skill ${n >= q.max ? 'full' : shut ? 'shut' : can ? 'can' : ''}" data-learn="${b}.${k}"><b>${q.name}</b><span>${q.text}</span><u>${shut ? `opens at ${q.need} points` : '●'.repeat(n) + '○'.repeat(q.max - n)}</u></button>`; }).join('')}</section>`).join('')}</div>`,
  gear: () => [['Weapons', 'snout', SNOUTS, S.snouts, S.snout], ['Armour', 'shell', SHELLS, S.shells, S.shell]].map(([name, kind, all, own, on]) => `<h2>${name}</h2><div class="grid">${Object.entries(all).map(([k, d]) => { const r = own[k] || 0, up = RANK_COST[r - 1]; return `<div class="item ${on === k ? 'worn' : ''}"><em>${d.icon}</em><div><b>${d.name}${r > 1 ? ` +${r - 1}` : ''}</b><p>${d.text}${kind === 'snout' ? ` <small>${Math.round(d.dmg * (1 + (Math.max(1, r) - 1) * RANK_UP.snout))} damage, ${d.rate} a second</small>` : r > 1 ? ` <small>+${(r - 1) * RANK_UP.shell} health</small>` : ''}</p></div><div class="acts">${!r ? `<button class="btn" data-buy="${kind}.${k}" ${S.dew < d.cost ? 'disabled' : ''}>🪙 ${d.cost}</button>` : `${on === k ? '' : `<button class="btn blue" data-wear="${kind}.${k}">Wear</button>`}${up ? `<button class="btn plain" data-rank="${kind}.${k}" ${S.dew < up ? 'disabled' : ''}>Improve 🪙 ${up}</button>` : ''}`}</div></div>`; }).join('')}</div>`).join(''),
  charms: () => `<div class="head"><h2>${S.worn.length} of ${S.slots} slots used</h2>${S.slots < 4 ? `<button class="btn plain" data-go="slot" ${S.seeds < SLOT_COST[S.slots - 2] ? 'disabled' : ''}>Add a slot 💎 ${SLOT_COST[S.slots - 2]}</button>` : ''}</div><p>Gems are hidden in every stage. They buy charms.</p><div class="grid">${Object.entries(CHARMS).map(([k, d]) => { const own = S.charms.includes(k), on = S.worn.includes(k); return `<div class="item ${on ? 'worn' : ''}"><em>${d.icon}</em><div><b>${d.name}</b><p>${d.text}</p></div><div class="acts">${own ? `<button class="btn ${on ? 'plain' : 'blue'}" data-charm="${k}" ${!on && S.worn.length >= S.slots ? 'disabled' : ''}>${on ? 'Take off' : 'Wear'}</button>` : `<button class="btn" data-seed="${k}" ${S.seeds < d.cost ? 'disabled' : ''}>💎 ${d.cost}</button>`}</div></div>`; }).join('')}</div>`,
  twins: () => `<h2>Who got what</h2><p>${S.powers.length ? `Tap two of your button powers to use them. A swap hands one back to ${twinName()} and takes theirs, for 💎 2.` : 'Shrines offer two powers. You take one, and your twin keeps the other for the final fight.'}</p>${S.powers.length ? `<div class="split"><div class="side ${S.hero}"><h3>${HEROES[S.hero].name}</h3>${S.powers.map(k => { const P = POWERS[k], act = P.kind === 'active'; return `<${act ? `button data-load="${k}"` : 'div'} class="${S.load.includes(k) ? 'on' : ''}"><b>${P.icon} ${P.name}${S.load.includes(k) ? ' (in use)' : ''}</b>${P.you}</${act ? 'button' : 'div'}>`; }).join('')}</div><div class="side ${twinId()}"><h3>${twinName()}</h3>${S.twin.map((k, i) => `<div><b>${POWERS[k].icon} ${POWERS[k].name}</b>${twinName()} ${POWERS[k].twin}</div>`).join('')}</div></div><div class="grid">${S.powers.map((k, i) => `<div class="item"><em>${POWERS[k].icon}</em><div><b>⇄ ${POWERS[S.twin[i]].icon} ${POWERS[S.twin[i]].name}</b><p>${POWERS[S.twin[i]].you}</p></div><div class="acts"><button class="btn plain" data-swap="${i}" ${S.seeds < 2 ? 'disabled' : ''}>Swap 💎 2</button></div></div>`).join('')}</div>` : ''}<h2>Pairs</h2><p>Some powers do more together.</p><div class="grid">${COMBOS.map(c => { const have = [c.a, c.b].filter(k => S.powers.includes(k)).length; return `<div class="item ${have === 2 ? 'worn' : have ? '' : 'shut'}"><em>${c.icon}</em><div><b>${c.name}</b><p>${POWERS[c.a].name} + ${POWERS[c.b].name}: ${c.text}</p></div><b>${have}/2</b></div>`; }).join('')}</div>`,
  journal: () => { const all = Object.keys(FOES), n = all.filter(k => S.seen[k]).length, T = S.tally; return `<h2>Foes met: ${n} of ${all.length}</h2><div class="grid">${all.map(k => S.seen[k] !== undefined ? `<div class="item"><em>${FOES[k].boss ? '💀' : '👹'}</em><div><b>${k === 'twin' ? twinName() : FOES[k].name}</b><p>${FOES[k].note}</p></div><b>×${S.seen[k]}</b></div>` : `<div class="item shut"><em>❔</em><div><b>Not met yet</b></div></div>`).join('')}</div><div class="stat"><span>Time played</span><b>${Math.floor(T.time / 60)} min</b><span>Foes beaten</span><b>${T.foes}</b><span>Knockouts</span><b>${T.downs}</b><span>Pits found the hard way</span><b>${T.falls}</b></div>`; },
};
function book(top = true) {
  mode = 'book'; $('hud').hidden = $('pad').hidden = true; const at = sheetEl.scrollTop, D = affordable();
  show('book', `<div class="head"><b>${HEROES[S.hero].name}, level ${S.level}${S.plus ? `, reign ${S.plus + 1}` : ''}</b>${coins()}</div>${PAGES[tab]()}<nav class="tabs">${Object.entries(TABS).map(([k, [i, n]]) => `<button data-tab="${k}" class="${tab === k ? 'on' : ''} ${D[k] ? 'dot' : ''}" data-n="${D[k] || ''}"><em>${i}</em>${n}</button>`).join('')}</nav>`);
  sheetEl.scrollTop = top ? 0 : at;
}
function show(cls, html, onclick = click) { if (cls !== 'choose') $('toast').innerHTML = ''; sheetEl.className = cls; sheetEl.innerHTML = pixels(html); sheetEl.hidden = false; sheetEl.onclick = onclick; }
function click(e) {
  const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset; snd.sfx('tap'); const two = v => v.split('.'), again = () => { save(); book(false); };
  if (d.pick) { S = freshSave(d.pick); save(); track('new_game', { hero: d.pick }); pair = null; start(0); return; }
  if (d.tab) { tab = d.tab; book(); return; } if (d.stage) { pair = null; start(+d.stage); return; }
  if (d.learn) { const [br, k] = two(d.learn); if (canLearn(S, br, k)) { S.tree[k] = (S.tree[k] || 0) + 1; S.points--; snd.sfx('buy'); again(); } return; }
  if (d.buy) { const [kind, k] = two(d.buy), def = (kind === 'snout' ? SNOUTS : SHELLS)[k]; if (S.dew >= def.cost) { S.dew -= def.cost; S[kind + 's'][k] = 1; S[kind] = k; snd.sfx('buy'); track('buy', { item: kind + '_' + k }); again(); } return; }
  if (d.wear) { const [kind, k] = two(d.wear); S[kind] = k; again(); return; }
  if (d.rank) { const [kind, k] = two(d.rank), own = S[kind + 's'], c = RANK_COST[own[k] - 1]; if (S.dew >= c) { S.dew -= c; own[k]++; snd.sfx('buy'); again(); } return; }
  if (d.seed) { const c = CHARMS[d.seed].cost; if (S.seeds >= c) { S.seeds -= c; S.charms.push(d.seed); if (S.worn.length < S.slots) S.worn.push(d.seed); snd.sfx('buy'); track('buy', { item: 'charm_' + d.seed }); again(); } return; }
  if (d.charm) { S.worn = S.worn.includes(d.charm) ? S.worn.filter(k => k !== d.charm) : [...S.worn, d.charm].slice(0, S.slots); again(); return; }
  if (d.load) { S.load = S.load.includes(d.load) ? S.load.filter(k => k !== d.load) : [...S.load.slice(-1), d.load]; again(); return; }
  if (d.swap) { const i = +d.swap, a = S.powers[i], z = S.twin[i]; if (S.seeds >= 2) { S.seeds -= 2; S.powers[i] = z; S.twin[i] = a; S.load = S.load.map(k => k === a ? z : k).filter(k => POWERS[k].kind === 'active'); snd.sfx('pick'); track('swap', { took: z, left: a }); again(); } return; }
  switch (d.go) {
    case 'games': track('more_games'); location.href = '../'; return;
    case 'map': W && (W.over ||= 'left'); tab = 'map'; pair = null; snd.hush(false); snd.music(AREAS[Math.min(3, Math.floor(S.open / 3))].id); book(); break; case 'skills': tab = 'skills'; book(); break;
    case 'next': start(stageId + 1); break; case 'again': start(stageId); break; case 'resume': resume(); break; case 'title': title(); break; case 'harvest': harvest(); break; case 'finale': start(11); break;
    case 'sound': b.textContent = snd.nextSound(); break; case 'respec': S.points += Object.values(S.tree).reduce((a, n) => a + n, 0); S.tree = {}; again(); break;
    case 'slot': { const c = SLOT_COST[S.slots - 2]; if (S.seeds >= c) { S.seeds -= c; S.slots++; again(); } break; }
    case 'wipe': show('over', `<div class="card"><h2>Start again?</h2><p>This deletes ${HEROES[S.hero].name}’s levels, gear and gems.</p><div class="row"><button class="btn plain" data-go="title">Keep them</button><button class="btn" data-go="wiped">Delete and restart</button></div></div>`); break;
    case 'wiped': S = null; try { localStorage.removeItem(KEY); } catch { /* fine */ } title(); break;
  }
}
$('pause').addEventListener('click', pause);
title(); requestAnimationFrame(frame); document.fonts?.load('16px Pixel').catch(() => {});
if ('serviceWorker' in navigator && location.hostname !== 'localhost') navigator.serviceWorker.register('sw.js').catch(() => {});
if (test) window.lw = { get W() { return W; }, get S() { return S; }, set S(s) { S = s; save(); }, start, book, view, freshSave, sheet, get mode() { return mode; }, tab: t => { tab = t; book(); }, results, ending, bot: async (skill = .7) => { const { bot } = await import('./sim.mjs'); const m = { skill }; const old = W.step.bind(W); W.step = () => old(bot(W, m)); } };
