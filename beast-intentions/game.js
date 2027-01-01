import { G, text, textWidth, wrap, clamp, hash, px, gild } from './pixel.js';
import { ART } from './art-monsters.js';
import { HATS, hero, chibi, propCanvas, gate, iconCanvas, hitCanvas, HITS, ICONS, ground, backdrop, underwater, themeProps, themeFx } from './art-world.js';
import { MON, IDS, AREAS, TOOLS, PERKS, Battle, INSTINCT, RANKS, RANK_UP, rankOf, newPage, stats, xpFor } from './monsters.js';
import { newBounty, RULES } from './bounty.js';
import { dailyHunt, dailyRecord, dailyGold, TWISTS, dayKey } from './daily.js';
import { makeMap, flood, MW, MH, CAMP, GATE } from './map.js';
import { sfx, wake, setMuted } from './sound.js';
import { tick as music, setMusic } from './music.js';
import { track } from './analytics.js';
import { FEATS, nextFeat } from './feats.js';
import { GRADES, GRADE_COL, grade, gradeTip } from './grades.js';
import { VISITORS, EVERY, nextVisitor, quiz, bagPrice, openBag } from './visitors.js';
import { newRival } from './rival.js';
import { TRAITS, randomTrait } from './traits.js';
import { PALS, BONDS, heartsOf, treat, FORAGE, FINDS } from './pals.js';
import { CHARMS, CHARM_KILLS, earned } from './charms.js';
import { FISH, fishCanvas, fishIcon, fishSpots, cast, step as fishStep, price, wanted } from './fishing.js';
import { pack, unpack, askCode } from './backup.js';
import { MEALS, MEAL_FIGHTS, portions } from './meals.js';

const cv = document.getElementById('view'), ctx = cv.getContext('2d'), KEY = 'beast-intentions.save', T = 24, PI = Math.PI;
const C = { ink: '#140b1c', panel: '#241a34', hi: '#3c2e54', line: '#6a5688', txt: '#f4ead0', dim: '#a094b4', gold: '#ffc83c', red: '#e8485a', green: '#7ad858', blue: '#5ab0f0' };
let W = 234, H = 500, SC = 5, time = 0, last = 0;
function resize() {
  const cs = getComputedStyle(document.body), ih = innerHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom), fw = Math.min(innerWidth, ih * .64), d = devicePixelRatio || 1;
  SC = Math.max(1, Math.round(fw * d / 232)); W = Math.floor(fw * d / SC); H = Math.floor(ih * d / SC);
  if (H < 356 && SC > 1) { SC = Math.max(1, Math.floor(ih * d / 356)); W = Math.floor(fw * d / SC); H = Math.floor(ih * d / SC); }
  cv.width = W; cv.height = H; cv.style.width = W * SC / d + 'px'; cv.style.height = H * SC / d + 'px'; ctx.imageSmoothingEnabled = false; bgCache.clear();
}

// ---------- caches ----------
const bgCache = new Map(), sprites = new Map(), icons = {}, props = new Map();
for (const n in ICONS) icons[n] = iconCanvas(n);
const memo = (m, k, f) => { if (!m.has(k)) { if (m.size > 420) for (const o of [...m.keys()].slice(0, 120)) m.delete(o); m.set(k, f()); } return m.get(k); };
const B4 = [0, 1, 0, -1];
function monster(id, pose, f, st = {}, mode = '') {
  return memo(sprites, `${id}|${pose}|${f}|${mode}|${JSON.stringify(st)}`, () => {
    const small = mode[0] === 's', s = small ? .36 : 1, g = small ? new G(50, 46, s, 4, 6) : new G(144, 132, 1, 14, 20); if (mode.includes('g')) g.mod = gild;
    ART[id](g, { pose, f, b: B4[f], st }); g.finish();
    return g.canvas(mode === 'w' ? c => c ? 0xffffffff : 0 : mode === 'd' || mode === 'sd' ? c => c ? px('#0c0714') : 0 : null);
  });
}
const heroSpr = (pose, f, stone) => memo(sprites, `hero|${pose}|${f}|${stone}|${S.hat}`, () => { const g = new G(88, 78, 1, 10, 6); hero(g, { pose, f, stone, hat: S.hat }); return g.finish().canvas(); });
const chibiSpr = (d, f, flip) => memo(sprites, `chibi|${d}|${f}|${flip}|${S.hat}`, () => { const g = new G(28, 38, 1, 0, 4); chibi(g, d, f, S.hat); const c = g.finish().canvas(); if (!flip) return c; const o = document.createElement('canvas'); o.width = 28; o.height = 38; const q = o.getContext('2d'); q.translate(28, 0); q.scale(-1, 1); q.drawImage(c, 0, 0); return o; });
const prop = (n, v = 0) => memo(props, n + v, () => propCanvas(n, v));

// ---------- saved state ----------
const fresh = () => ({ lv: 1, xp: 0, hp: 71, mp: 4, gold: 20, potions: 3, up: { edge: 0, mail: 0, vial: 0 }, tools: ['blade', 'hammer', 'bow', 'fire'], area: 0, open: 0, pages: {}, chests: {}, killed: {}, bosses: {}, pos: null, tips: {}, read: {}, seen: {}, perks: [], instinct: 0, pal: null, pals: {}, bond: {}, skill: {}, muted: false, won: false, started: false });
let S = fresh();
try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && j.lv) S = { ...fresh(), ...j }; } catch { /* no save, or storage blocked */ }
setMuted(S.muted); setMusic(S.music !== false);
const save = () => { try { if (map) S.pos = [Math.round(me.x), Math.round(me.y)]; localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* storage blocked: play on */ } };
const page = id => S.pages[id] || (S.pages[id] = newPage());
const st = () => stats(S.lv, S.up);
const areaMons = (a, boss) => IDS.filter(id => MON[id].area === a && (boss || !MON[id].boss && !MON[id].moon));
const mastered = a => areaMons(a).filter(id => S.pages[id]?.done).length;
const NEED = 3;
const allMastered = () => IDS.filter(i => S.pages[i]?.done).length;
function offerPerk() {
  const left = Object.keys(PERKS).filter(k => !S.perks.includes(k)), n = S.perks.length, r = k => hash(k.charCodeAt(0) * 31 + k.length, n * 7 + k.charCodeAt(1)), three = left.sort((a, b) => r(a) - r(b)).slice(0, 3);
  sfx('learn'); ask('Choose a hunter perk', [{ t: `${(n + 1) * 5} beasts mastered! The Guild is impressed.`, col: C.green }, ...three.map(k => ({ icon: PERKS[k].icon, t: PERKS[k].t }))], three.map(k => [PERKS[k].n, () => { S.perks.push(k); track('perk', { perk: k }); save(); }, { gold: 1 }]));
}

// ---------- UI kit: widgets register hit boxes as they draw ----------
let ui = [], press = null, scene = 'title', dialog = null, map = null;
const me = { x: CAMP[0], y: CAMP[1], path: [], goal: null, dir: 'down', flip: 0, walk: 0 };
const tip = (s, x, y, w, col = C.txt, lh = 10) => { const L = wrap(s, w); L.forEach((l, i) => text(ctx, l, x, y + i * lh, col)); return L.length * lh; };
function box(x, y, w, h, fill = C.panel, line = C.line) { ctx.fillStyle = C.ink; ctx.fillRect(x, y, w, h); ctx.fillStyle = line; ctx.fillRect(x + 1, y + 1, w - 2, h - 2); ctx.fillStyle = fill; ctx.fillRect(x + 2, y + 2, w - 4, h - 4); ctx.fillStyle = C.ink; for (const [a, b] of [[x, y], [x + w - 1, y], [x, y + h - 1], [x + w - 1, y + h - 1]]) ctx.clearRect(a, b, 1, 1); }
const hot = (x, y, w, h, fn) => ui.push({ x, y, w, h, fn });
function button(x, y, w, h, label, fn, o = {}) {
  x = Math.round(x); y = Math.round(y);
  const dn = press && !o.off && press.x >= x && press.x < x + w && press.y >= y && press.y < y + h ? 1 : 0;
  box(x, y + dn, w, h, o.off ? '#1c1428' : o.gold ? '#7a4a18' : dn ? '#55427a' : C.hi, o.off ? '#3a2e4c' : o.gold ? C.gold : C.line);
  if (!o.off) { ctx.fillStyle = 'rgba(255,255,255,.13)'; ctx.fillRect(x + 2, y + 2 + dn, w - 4, 1); }
  const col = o.off ? '#6a5e7c' : o.col || C.txt;
  if (o.icon) { ctx.globalAlpha = o.off ? .35 : 1; ctx.drawImage(icons[o.icon], Math.round(o.row ? x + 4 : x + w / 2 - 12), y + dn + (o.row ? (h - 24) / 2 | 0 : 1)); ctx.globalAlpha = 1; }
  if (label) text(ctx, label, o.row ? x + 32 : x + w / 2, y + dn + (o.icon && !o.row ? h - 11 : (h - 7) / 2), col, { align: o.row ? 'l' : 'c' });
  if (fn) hot(x, y, w, h, o.off ? () => sfx('nope') : () => { sfx('tap'); fn(); });
}
function bar(x, y, w, h, f, col, back = '#3a1a2c') { ctx.fillStyle = C.ink; ctx.fillRect(x - 1, y - 1, w + 2, h + 2); ctx.fillStyle = back; ctx.fillRect(x, y, w, h); const n = Math.round(w * clamp(f, 0, 1)); ctx.fillStyle = col; ctx.fillRect(x, y, n, h); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x, y, n, 1); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x, y + h - 1, n, 1); }
const ask = (title, lines, btns = [['OK']], o = {}) => { dialog = { title, lines: [].concat(lines), btns, ...o }; };
function drawDialog() {
  const d = dialog, w = Math.min(W - 16, 220), x = (W - w) / 2 | 0, rows = d.lines.map(l => wrap(typeof l === 'string' ? l : l.t, w - 24 - (l.icon ? 28 : 0)));
  const hs = rows.map((r, i) => Math.max(r.length * 10 + 5, d.lines[i].icon ? 27 : 0)), h = 34 + hs.reduce((a, b) => a + b, 0) + d.btns.length * 28 + (d.mon ? 60 : d.pic ? 50 : 0), y = (H - h) / 2 | 0;
  ctx.fillStyle = 'rgba(12,6,20,.66)'; ctx.fillRect(0, 0, W, H); ui = []; hot(0, 0, W, H, () => {});
  box(x, y, w, h); text(ctx, d.title, W / 2, y + 10, C.gold, { align: 'c' }); let yy = y + 26;
  if (d.mon) { ctx.drawImage(monster(d.mon, 'idle', (time * 5 | 0) % 4, MON[d.mon].init || {}, 's'), W / 2 - 25, yy); yy += 56; }
  if (d.pic) { ctx.drawImage(d.pic, W / 2 - d.pic.width / 2 | 0, yy + Math.sin(time * 4) * 2 | 0); yy += 46; }
  rows.forEach((r, i) => { const l = d.lines[i]; if (l.icon) ctx.drawImage(icons[l.icon], x + 10, yy); r.forEach((s, k) => text(ctx, s, l.icon ? x + 40 : W / 2, yy + k * 10 + (l.icon && r.length === 1 ? 7 : 0), l.col || C.txt, { align: l.icon ? 'l' : 'c' })); yy += hs[i]; });
  if (d.stamp !== undefined) { // the grade thumps down onto the corner of the card
    const t = time - d.at, k = clamp(t * 4 - 1, 0, 1), z = k < 1 ? 9 - Math.round(k * 5) : 4, g = GRADES[d.stamp], sx = x + w - 20, sy = y + 18;
    if (t > .25) { if (!d.hit && k === 1) { d.hit = 1; sfx('stamp'); if (S.buzz !== false && d.stamp === 3) navigator.vibrate?.(40); } ctx.globalAlpha = .35 + .65 * k; for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2], [2, 2], [-2, 2]]) text(ctx, g, sx + a, sy - z * 3.5 + b, C.ink, { align: 'c', z, sh: null }); text(ctx, g, sx, sy - z * 3.5, GRADE_COL[d.stamp], { align: 'c', z, sh: null }); ctx.globalAlpha = 1;
      if (d.stamp === 3 && k === 1) for (let i = 0; i < 7; i++) { const a = time * 1.4 + i * .9, r = 17 + Math.sin(time * 5 + i * 2) * 4; ctx.fillStyle = i % 2 ? '#fff4b0' : C.gold; ctx.fillRect(sx + Math.cos(a) * r | 0, sy + Math.sin(a) * r | 0, 2, 2); } }
  }
  d.btns.forEach(([l, fn, o], i) => button(x + 12, yy + 2 + i * 28, w - 24, 24, l, () => { if (dialog !== d) return; dialog = null; fn && fn(); }, o));
}

// ---------- full moon ----------
// Every third rest you wake to a full moon: beasts you have mastered turn gilded, and every fight teaches more.
const moon = () => (S.rests || 0) % 3 === 2;
const MOON_XP = 1.3;
/** Darken a finished picture to moonlight. */
function moonlit(c) { const q = c.getContext('2d'); q.globalCompositeOperation = 'multiply'; q.fillStyle = '#5a68b8'; q.fillRect(0, 0, c.width, c.height); q.globalCompositeOperation = 'source-over'; return c; }
const shadeCv = document.createElement('canvas');
/** Night over the map, with stepped pools of light round you, the campfire and anything that glows. */
function drawNight(c) {
  if (shadeCv.width !== W || shadeCv.height !== H) { shadeCv.width = W; shadeCv.height = H; } const q = shadeCv.getContext('2d'); q.fillStyle = '#4652a4'; q.fillRect(0, 0, W, H);
  const glow = [[me.x, me.y, 58]]; for (const e of map.ents) if (!e.gone && (e.type === 'camp' || e.type === 'visitor' || e.gold || e.mon === 'stag')) glow.push([e.x + (e.type === 'camp' ? 1 : 0), e.y, e.type === 'camp' ? 62 : 30]);
  for (const [k, col] of [[1, '#6a72b8'], [.78, '#9a96c0'], [.55, '#e0d0c0']]) { q.fillStyle = col; for (const [x, y, r] of glow) { const R = r * k + Math.sin(time * 5 + x) * 1.2, X = Math.round(x * T + 12 - c.x), Y = Math.round(y * T + 4 - c.y); if (X < -R || X > W + R || Y < -R || Y > H + R) continue; for (let j = -R | 0; j <= R; j += 2) { const w = Math.sqrt(Math.max(0, R * R - j * j)) | 0; q.fillRect(X - w, Y + j, w * 2, 2); } } }
  ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(shadeCv, 0, 0); ctx.globalCompositeOperation = 'source-over';
}

// ---------- map ----------
let groundCv, gateCv, gateKey, parts = [];
const solidAt = (x, y) => map.cell[y * MW + x];
const entAt = (x, y, but) => map.ents.find(e => e !== but && !e.gone && Math.round(e.x) === x && Math.round(e.y) === y);
function enterArea(a, pos) {
  S.area = a; map = makeMap(a);
  for (const e of map.ents) { if (e.type === 'chest' && S.chests[a + '.' + e.id]) e.gone = 1; if (e.type === 'mon') { e.hx = e.x; e.hy = e.y; e.tx = e.x; e.ty = e.y; e.wait = Math.random() * 3; if (S.killed[a + '.' + e.id]) e.gone = 1; e.gold = (moon() || e.id.endsWith('1')) && !!S.pages[e.mon]?.done && !MON[e.mon].chest; if (e.gold) e.trait = randomTrait(); } }
  if (moon() && !S.killed[a + '.stag']) { // the rare guest of the full moon, somewhere in the far half of the land
    const f = flood(map.cell, CAMP, (x, y) => !!entAt(x, y)).cells.filter(k => (k / MW | 0) > 6 && (k / MW | 0) < 18 && !entAt(k % MW, k / MW | 0)), k = f[hash(S.rests, a) * f.length | 0], x = k % MW, y = k / MW | 0;
    map.ents.push({ type: 'mon', mon: 'stag', id: 'stag', x, y, hx: x, hy: y, tx: x, ty: y, wait: 1, land: a, tier: { hp: HPS[a] / HPS[0], atk: ATKS[a] / ATKS[0] } });
  }
  for (const e of fishSpots(map, S.rests || 0)) if (!S.killed[a + '.' + e.id]) map.ents.push(e);
  groundCv = ground(a, MW, MH, T, (x, y) => map.path[y * MW + x] ? 1 : 0, (x, y) => map.cell[y * MW + x] === 2 ? 1 : 0);
  [me.x, me.y] = pos && !solidAt(...pos) && !entAt(...pos) ? pos : CAMP; me.path = []; me.goal = null; scene = 'map'; parts = []; if (bannerArea !== a) { bannerArea = a; banner = 2.6; } save();
}
const rest = () => { for (const k in S.killed) if (k.startsWith(S.area + '.')) delete S.killed[k]; const s = st(); S.hp = s.max; S.mp = s.mpMax; const was = moon(); S.rests = (S.rests || 0) + 1; if (moon() !== was) bannerArea = -1; enterArea(S.area); };
function walkTo(x, y) {
  x = clamp(x, 0, MW - 1); y = clamp(y, 0, MH - 1); const e = entAt(x, y), at = [Math.round(me.x), Math.round(me.y)], f = flood(map.cell, at, (a, b) => { const q = entAt(a, b); return q && q !== e; });
  let k = y * MW + x;
  if (f.prev[k] < 0) { let best = 1e9; for (const c of f.cells) { const d = Math.hypot(c % MW - x, (c / MW | 0) - y); if (d < best) { best = d; k = c; } } if (best > 2.6) return; }
  const p = []; while (f.prev[k] !== k) { p.unshift([k % MW, k / MW | 0]); k = f.prev[k]; }
  me.path = p; me.goal = e || null;
}
function touch(e) {
  me.path = []; me.goal = null; const a = S.area;
  if (e.type === 'visitor') meet(e); else if (e.type === 'fish') startFishing(e); else if (e.type === 'camp') { scene = 'camp'; sfx('heal'); } else if (e.type === 'mon') startBattle(e.mon, e); else if (e.type === 'sign') {
    const id = areaMons(a).find(i => !page(i).facts[MON[i].facts[0][0]]) || areaMons(a, 1).find(i => !page(i).facts[MON[i].facts[0][0]]);
    if (id) { page(id).facts[MON[id].facts[0][0]] = 1; sfx('clue'); ask('A hunter scratched this here', [`"${MON[id].facts[0][1]}"`, { t: `Clue added: ${MON[id].name}`, col: C.gold }], undefined, { mon: id }); save(); } else ask('A weathered sign', [a === 4 ? '"If you can read this, turn back."' : '"Nothing left to teach you. Go and fight something bigger."']);
  } else if (e.type === 'chest') {
    e.gone = 1; S.chests[a + '.' + e.id] = 1; sfx('chest'); puff(e.x, e.y, C.gold);
    if (e.id === 0) { const u = ['mail', 'edge', 'vial', 'mail', 'edge'][a]; S.up[u]++; ask('Treasure!', [{ icon: u, t: { mail: 'Mail links: +14 max health', edge: 'Whetstone: hits are stronger', vial: 'Mana vial: +1 max mana' }[u] }]); } else if (e.id === 1) { S.potions += 2; ask('Treasure!', [{ icon: 'potion', t: 'Two potions' }]); } else { const g = 25 + a * 20; S.gold += g; ask('Treasure!', [{ icon: 'coin', t: g + ' gold' }]); } save();
  } else if (e.type === 'gate') {
    const boss = areaMons(a, 1).find(i => MON[i].boss), n = mastered(a);
    if (S.bosses[a]) { if (a < 4) ask(AREAS[a + 1], [`The way on lies open. ${MON[boss].name} still lurks nearby, if you want a rematch.`], [['Travel there', () => enterArea(a + 1), { gold: 1 }], [`Fight ${MON[boss].name}`, () => startBattle(boss, e)], ['Stay here']]); else ask('The lair is quiet', ['Vyrmaxia is gone. Fight her memory?'], [['Fight again', () => startBattle(boss, e)], ['Leave']]); } else if (n < NEED) ask('The sealed gate', [`It opens only for hunters who understand. Master ${NEED} kinds of beast here: prove a monster's secret, then beat it.`, { t: `Mastered: ${n} of ${NEED}`, col: C.gold }]); else ask(MON[boss].name, [MON[boss].look, 'The gate grinds open. Ready?'], [['Enter', () => startBattle(boss, e), { gold: 1 }], ['Not yet']], { mon: boss });
  }
}
// ---------- visitors ----------
/** Put the next visitor a short walk away, once enough fights have been won. */
function callVisitor() {
  const f = flood(map.cell, [Math.round(me.x), Math.round(me.y)], (x, y) => !!entAt(x, y)), near = f.cells.filter(k => { const x = k % MW, y = k / MW | 0, d = Math.hypot(x - me.x, y - me.y); return d > 3 && d < 6 && y > 4 && !map.path[k] && Math.hypot(x - CAMP[0], y - CAMP[1]) > 2; });
  if (!near.length) return; const k = near[Math.random() * near.length | 0], kind = nextVisitor(S.pages, S.lastVisitor), x = k % MW, y = k / MW | 0;
  map.ents.push({ type: 'visitor', kind, x, y, tx: x, ty: y, left: 16 }); S.wins = 0; S.lastVisitor = kind; toast = { card: { ...VISITORS[kind], icon: kind === 'beetle' ? 'coin' : 'book' }, t: 3.4 }; sfx('visitor'); puff(x, y, '#9ae0ff', 20);
}
const bye = e => { e.gone = 1; puff(e.x, e.y, '#ffffff', 18); save(); };
function meet(e) {
  const a = S.area, s = st(), k = e.kind, leave = ['Goodbye', () => bye(e)]; track('visitor', { kind: k });
  if (k === 'beetle') { const g = 30 + a * 30; S.gold += g; sfx('chest'); puff(e.x, e.y, C.gold, 40); ask('Gotcha!', [{ icon: 'coin', t: `The beetle pays you ${g} gold to let it go.` }], [['Fly, little one', () => bye(e), { gold: 1 }]]); } else if (k === 'owl') {
    const q = quiz(S.pages), g = 25 + a * 20; sfx('clue'); ask('Professor Hoot', ['"Which beast is this about?"', { t: `"${q.fact}"`, col: C.gold }], q.choices.map(i => [MON[i].name, () => { const ok = i === q.right; if (ok) { S.gold += g; S.instinct = Math.min(INSTINCT, S.instinct + 1); } sfx(ok ? 'win' : 'lose'); ask(ok ? 'Correct!' : 'Hoo dear, no.', [ok ? { icon: 'coin', t: `+${g} gold, and one Instinct gem.` } : `It was ${MON[q.right].name}. "Read your own book, hunter!"`], [leave], { mon: q.right }); }]));
  } else if (k === 'pedlar') {
    const g = bagPrice(a); ask('Madam Swap', ['"Mystery bag, dear? No peeking, no refunds."', { t: `You have ${S.gold} gold.`, col: C.dim }], [...(S.gold >= g ? [[`Buy a bag: ${g} gold`, () => { S.gold -= g; const [what, n, say] = openBag(a); if (what === 'gold') S.gold += n; else if (what === 'potion') S.potions += n; else if (what !== 'junk') S.up[what]++; sfx(what === 'junk' ? 'nope' : 'chest'); if (what !== 'junk') puff(e.x, e.y, C.gold, 30); ask(what === 'junk' ? 'Oh.' : 'Ooh!', [{ icon: { gold: 'coin', junk: 'book' }[what] || what, t: say }, ...(what === 'gold' ? [{ t: `+${n} gold`, col: C.gold }] : [])], [leave]); }, { gold: 1 }]] : []), [S.gold >= g ? 'No thanks' : `A bag costs ${g} gold. Goodbye`, () => bye(e)]]);
  } else ask('A wishing stone', ['It is warm, and it would like something from you.'], [...(S.hp > s.max * .35 && S.instinct < INSTINCT ? [['Give health: fill Instinct', () => { S.hp -= Math.round(s.max * .3); S.instinct = INSTINCT; sfx('full'); bye(e); }, { gold: 1 }]] : []), ...(S.hp < s.max || S.mp < s.mpMax ? [['Give a memory: heal fully', () => { S.hp = s.max; S.mp = s.mpMax; S.instinct = 0; sfx('heal'); bye(e); }]] : []), ['Leave it be', () => bye(e)]]);
  save();
}
/** The beetle darts away from you, one tile at a time, until it tires of the game. */
function moveBeetle(e, dt) {
  if ((e.left -= dt) < 0) { bye(e); toast = { card: { n: 'The beetle got away', t: 'Cut it off next time', icon: 'coin' }, t: 2.6 }; return; }
  const dx = e.tx - e.x, dy = e.ty - e.y, d = Math.hypot(dx, dy), v = 4.6 * dt; if (Math.random() < .3) parts.push({ x: e.x * T + 12, y: e.y * T + 8, vx: 0, vy: -10, t: .5, col: '#fff0a0' });
  if (d > v) { e.x += dx / d * v; e.y += dy / d * v; return; } e.x = e.tx; e.y = e.ty; if (Math.hypot(e.x - me.x, e.y - me.y) > 3.2 && Math.random() > dt * 2) return;
  const o = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [e.x + a, e.y + b]).filter(([x, y]) => !solidAt(x, y) && !entAt(x, y, e) && Math.hypot(x - me.x, y - me.y) > .9).sort((p, q) => Math.hypot(q[0] - me.x, q[1] - me.y) + Math.random() - Math.hypot(p[0] - me.x, p[1] - me.y) - Math.random() * .5); if (o.length) [e.tx, e.ty] = o[0];
}
function puff(x, y, col, n = 14) { for (let i = 0; i < n; i++) parts.push({ x: x * T + 12, y: y * T + 12, vx: (Math.random() - .5) * 70, vy: -Math.random() * 70, t: .6, col }); }
const keys = {};
// ---------- fishing ----------
let F = null;
for (const k in FISH) { icons['f_' + k] = fishIcon(k); icons['s_' + k] = fishIcon(k, c => c ? px('#4a3e60') : 0); }
/** Rings on the map where a fish is rising, and now and then the fish itself. */
function drawSpot(x, y, seed) {
  for (let i = 0; i < 2; i++) { const k = (time * .55 + i * .5 + seed * .3) % 1, r = 3 + k * 9; ctx.globalAlpha = 1 - k; ctx.fillStyle = '#e8fcff'; for (let j = 0; j < 22; j++) { const a = j / 22 * PI * 2; ctx.fillRect(x + Math.cos(a) * r | 0, y + Math.sin(a) * r * .55 | 0, 2, 1); } } ctx.globalAlpha = 1;
  const t = (time + seed) % 4; if (t < .7) { ctx.fillStyle = '#1c2a48'; const u = t / .7, X = x - 7 + u * 14 | 0, Y = y - Math.sin(u * PI) * 13 | 0; ctx.fillRect(X - 3, Y - 1, 7, 4); ctx.fillRect(X + (u < .5 ? -5 : 3), Y - 2 + (u < .5 ? 2 : -1), 3, 5); ctx.fillStyle = '#c8e8f4'; ctx.fillRect(X - 2, Y, 5, 2); }
}
function startFishing(e) {
  const go = () => { F = { ...cast(S.area, moon()), ent: e, say: 'Wait for the float to go right under...', col: C.txt, fx: W * .8, rock: 0 }; scene = 'fish'; sfx('plop'); };
  track('fish_start', { area: AREAS[S.area] }); go();
  if (!S.tips.fish) { S.tips.fish = 1; ask('Gone fishing', [{ t: 'Small bobs are only nibbles. When the float goes right under, tap!' }, { t: 'Then hold to reel and let go to rest. Keep the marker in the green.', col: C.green }, { t: 'When the fish darts, let go, or the line will snap.', col: C.gold }], [['Cast off', null, { gold: 1 }]]); }
}
const SAYS = { scare: ['Too soon! You scared it off. Wait for it...', '#ff8a8a'], nibble: ['Just a nibble. Wait...', C.dim], bite: ['NOW! Tap!', C.gold], missed: ['Too slow. It ate your bait and left a note.', '#ff8a8a'], hook: ['Got one! Hold to reel it in.', C.green], dart: ['It darts! Let go!', '#ff8a8a'] };
function updateFish(dt) {
  if (dialog || !F) return; const hold = !!(press && !press.u?.fn) || !!keys[' '], ev = fishStep(F, dt, hold), a = S.area;
  F.rock = Math.max(0, F.rock - dt); if (hold && F.phase === 'reel' && (F.click = (F.click || 0) - dt) < 0) { F.click = .11; sfx('reel'); }
  if (F.phase === 'reel' && F.surge <= 0 && F.say === SAYS.dart[0]) { F.say = 'Hold to reel.'; F.col = C.txt; }
  if (!ev) return; if (SAYS[ev]) [F.say, F.col] = SAYS[ev];
  sfx({ scare: 'nope', nibble: 'step', bite: 'plop', missed: 'nope', hook: 'weak', dart: 'dodge', snap: 'ouch', gone: 'nope', caught: 'win' }[ev]); if (ev === 'bite' || ev === 'dart') F.rock = .3; if (S.buzz !== false && (ev === 'bite' || ev === 'dart')) navigator.vibrate?.(ev === 'bite' ? 40 : [20, 40, 20]);
  const back = () => { scene = 'map'; save(); }, again = ['Cast again', () => startFishing(F.ent), { gold: 1 }];
  if (ev === 'snap') ask('Snap!', ['The line breaks. Let go when the fish darts, or when the marker nears the red.'], [again, ['Leave it', back]]);
  if (ev === 'gone') ask('It slipped away', ['Keep the marker in the green band, and it will tire.'], [again, ['Leave it', back]]);
  if (ev === 'caught') {
    const d = FISH[F.id], r = (S.fish ||= {})[F.id], first = !r, best = first || F.cm > r.best, g = price(F.id, F.cm), s = st(), hp = Math.min(s.max - S.hp, Math.round(s.max * [.3, .5, 1][d.rare])); S.fish[F.id] = { n: (r?.n || 0) + 1, best: best ? F.cm : r.best }; S.killed[a + '.' + F.ent.id] = 1; F.ent.gone = 1; F.won = 1; const bonus = first ? 15 + a * 15 : 0; S.gold += bonus;
    track('fish_caught', { fish: F.id, cm: F.cm, kinds: Object.keys(S.fish).length }); save();
    ask(`${d.n}!`, [{ t: d.t, col: C.dim }, { t: `${F.cm} cm${first ? '' : best ? '. Your biggest yet!' : `. Your best is ${r.best} cm.`}` }, ...(first ? [{ icon: 'coin', t: `New in your fish log: +${bonus} gold`, col: C.green }] : [])], [...(order() === F.id ? [[`Give it to the cook: ${g * 3} gold`, () => { S.gold += g * 3; S.order = dayKey(); sfx('win'); track('fish_order', { fish: F.id }); back(); }, { gold: 1 }]] : []), [`Sell it: ${g} gold`, () => { S.gold += g; sfx('buy'); back(); }, { gold: order() !== F.id }], ...(hp > 0 ? [[`Eat it: +${hp} health`, () => { S.hp += hp; sfx('heal'); back(); }]] : []), [`Keep it to cook: ${portions(d.rare)} ${d.rare ? 'meals' : 'meal'}`, () => { const L = S.larder ||= [0, 0, 0, 0, 0]; L[a] += portions(d.rare); sfx('chest'); back(); if (!S.tips.cook) { S.tips.cook = 1; ask('In the bag', [{ icon: 'pot', t: 'Cook it at camp for a boost in your next few fights.' }]); } }]], { pic: fishCanvas(F.id) });
  }
}
/** A hard-edged line, to match the pixels. sag: how far the middle hangs. */
function pline(x0, y0, x1, y1, col, w = 1, sag = 0) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1; ctx.fillStyle = col; for (let i = 0; i <= n; i++) { const t = i / n; ctx.fillRect(x0 + (x1 - x0) * t | 0, y0 + (y1 - y0) * t + Math.sin(t * PI) * sag | 0, w, w); } }
function drawFish() {
  const a = S.area, top = H - 66, gy = Math.round(top * .5), f = (time * 5 | 0) % 4, reel = F.phase === 'reel' || F.phase === 'done'; ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(memo(bgCache, 'fb' + a + moon(), () => { const c = backdrop(a, W, gy + 8, gy + 8); return moon() ? moonlit(c) : c; }), 0, 0); ctx.drawImage(memo(bgCache, 'fw' + a + moon(), () => { const c = underwater(a, W, top - gy); return moon() ? moonlit(c) : c; }), 0, gy);
  for (let i = 0; i < 12; i++) { const x = 70 + ((hash(i, 2) * W + time * (4 + i % 3 * 3)) % (W - 70)); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(x | 0, gy + (Math.sin(time * 2 + i) > 0 ? 0 : 1), 5 + i % 4 * 3, 1); if (i < 7) { const X = 80 + hash(i, 5) * (W - 90), Y = top - ((time * (9 + i) + hash(i, 6) * 200) % (top - gy)); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(X + Math.sin(time * 2 + i) * 3 | 0, Y | 0, 1 + i % 2, 1 + i % 2); } }
  // the fish circles while it makes up its mind, then is hauled towards the bank
  const bx = reel ? W * .74 - F.got * (W * .74 - 92) + Math.sin(time * 3) * 4 + (F.surge > 0 ? 12 : 0) : W * .66, dip = F.phase === 'bite' ? 13 : F.dip > 0 ? 4 : Math.sin(time * 2.4) * 1.2, deep = reel ? 34 + Math.sin(time * (F.surge > 0 ? 22 : 4)) * 7 : F.phase === 'bite' ? 26 : 46 + Math.sin(time * 1.3) * 9;
  const want = reel ? bx + 4 : F.phase === 'bite' || F.dip > 0 ? bx + 12 : bx + 26 + Math.sin(time * .9) * 34; F.fx += (want - F.fx) * .09; const dark = !(F.phase === 'done' && F.won), img = memo(props, 'fish' + F.id + (dark ? 'd' : '') + a, () => fishCanvas(F.id, dark ? c => c ? px(['#0c1430', '#0c1430', '#5a4e86', '#0c1430', '#5a1408'][a]) : 0 : null));
  const X = F.fx - 14 | 0, Y = gy + deep - 20 | 0; ctx.globalAlpha = dark ? .72 : 1; ctx.drawImage(img, X, Y); ctx.globalAlpha = 1;
  const bend = reel ? F.ten * 13 : 0, tx = 96 + bend * .3, ty = gy - 62 + bend, hx = 46, hy = gy - 30; pline(hx, hy, tx, ty, C.ink, 4, -bend * .5); pline(hx, hy, tx, ty, '#a8703c', 2, -bend * .5);
  if (reel) pline(tx, ty, X + 33 - FISH[F.id].look[0], Y + 21, F.ten > F.hi ? '#ff6a5a' : '#f4f4ff'); else { pline(tx, ty, bx, gy - 4 + dip, '#f4f4ff', 1, 16); ctx.fillStyle = C.ink; ctx.fillRect(bx - 4 | 0, gy - 6 + dip | 0, 8, 10); ctx.fillStyle = C.red; ctx.fillRect(bx - 3 | 0, gy - 5 + dip | 0, 6, 4); ctx.fillStyle = '#f4f4ff'; ctx.fillRect(bx - 3 | 0, gy - 1 + dip | 0, 6, 4); }
  ctx.drawImage(heroSpr(F.phase === 'done' && F.won ? 'drink' : 'guard', f), -8, gy - 68);
  if (F.rock > 0 || F.phase === 'bite') for (let i = 0; i < 7; i++) { ctx.fillStyle = '#e8fcff'; ctx.fillRect((reel ? F.fx : bx) + (hash(i, 3) - .5) * 40 | 0, gy - Math.abs(Math.sin(time * 14 + i)) * 12 | 0, 2, 2); }
  if (F.phase === 'bite') text(ctx, '!', bx, gy - 52 + Math.sin(time * 20) * 2, C.gold, { align: 'c', z: 4 }); if (F.surge > 0 && F.phase === 'reel') text(ctx, 'LET GO!', W / 2 + 20, gy - 44, '#ff8a8a', { align: 'c', z: 2 });
  if (reel) { text(ctx, 'Caught', 74, 37, C.txt, { align: 'r' }); bar(80, 38, W - 92, 5, F.got, C.green); }
  box(0, top, W, 66); wrap(F.say, W - 16).slice(0, 2).forEach((l, i) => text(ctx, l, 8, top + 7 + i * 10, F.col));
  const o = order(); if (!reel && o && FISH[o].area === S.area) text(ctx, `Cook wants: ${FISH[o].n}`, 8, top + 34, C.gold);
  if (reel) { const x = 10, w = W - 20, y = top + 34, p = k => x + Math.round(w * k); ctx.fillStyle = C.ink; ctx.fillRect(x - 1, y - 1, w + 2, 14); ctx.fillStyle = '#3a3450'; ctx.fillRect(x, y, w, 12); ctx.fillStyle = '#3f8a3a'; ctx.fillRect(p(F.lo), y, p(F.hi) - p(F.lo), 12); ctx.fillStyle = '#a02c3c'; ctx.fillRect(p(F.hi + .06), y, x + w - p(F.hi + .06), 12); const m = p(Math.min(1, F.ten)); ctx.fillStyle = C.ink; ctx.fillRect(m - 3, y - 4, 7, 20); ctx.fillStyle = F.ten > F.lo && F.ten < F.hi ? '#ffffff' : C.gold; ctx.fillRect(m - 2, y - 3, 5, 18); text(ctx, 'slack', x, top + 53, C.dim); text(ctx, 'snap!', x + w, top + 53, '#ff8a8a', { align: 'r' }); } else button(W - 66, top + 34, 60, 26, 'Leave', () => { scene = 'map'; });
}
/** One land per page. Fish you have not caught are only shadows. */
function fishLog(a) {
  const ids = Object.keys(FISH).filter(i => FISH[i].area === a), n = (a + 1) % (S.open + 1);
  ask(`Fish of ${AREAS[a]}`, [...ids.map(i => { const r = S.fish?.[i]; return { icon: (r ? 'f_' : 's_') + i, t: r ? `${FISH[i].n}. Best ${r.best} cm, caught ${r.n}` : ['Common', 'Uncommon', 'Rare. Easier to find under a full moon'][FISH[i].rare], col: r ? C.txt : C.dim }; }), { t: `Kinds caught: ${Object.keys(S.fish || {}).length} of ${Object.keys(FISH).length}`, col: C.gold }, { t: 'Look for rings on the water.', col: C.dim }], [...(S.open ? [[`See ${AREAS[n]}`, () => fishLog(n)]] : []), ['Back', null, { gold: 1 }]]);
}
// Your pal walks in your footsteps. Tap it to make a fuss of it.
let trail = [], petT = 0, bubble = null, chatT = 14;
const chat = () => { const L = PALS[S.pal].says; let s; do s = L[Math.random() * L.length | 0]; while (s === bubble?.s); bubble = { s, t: 2.6 }; chatT = 25 + Math.random() * 25; };
const heart = (x, y, col) => { ctx.fillStyle = col; ctx.fillRect(x - 2, y, 2, 2); ctx.fillRect(x + 1, y, 2, 2); ctx.fillRect(x - 2, y + 1, 5, 2); ctx.fillRect(x - 1, y + 3, 3, 1); ctx.fillRect(x, y + 4, 1, 1); };
const palAt = () => S.pal && trail.length ? trail[0] : null;
function follow() { const e = trail[trail.length - 1]; if (!S.pal) return; if (!e || Math.hypot(e.x - me.x, e.y - me.y) > 3) trail = [{ x: me.x, y: me.y }]; else if (Math.hypot(e.x - me.x, e.y - me.y) > .1) { trail.push({ x: me.x, y: me.y }); if (trail.length > 9) trail.shift(); } }
/** The pal at your heels turns something up. */
function forage() {
  S.walked = -Math.random() * 25; (S.count ||= {}).finds = (S.count.finds || 0) + 1; const a = S.area, id = areaMons(a, 1).find(i => !page(i).facts[MON[i].facts[0][0]]); if (S.pal === 'gargoyle' && id) page(id).facts[MON[id].facts[0][0]] = 1;
  const [t, icon] = FINDS[S.pal](S, a, st(), S.pal === 'gargoyle' && id && MON[id].name); bubble = { s: 'Look!', t: 1.6 }; sfx('chest'); const p = palAt(); if (p) puff(p.x, p.y - .5, C.gold, 16);
  toast = { card: { n: PALS[S.pal].n + ' found something', t, icon }, t: 3.6 }; track('forage', { beast: S.pal }); save();
}
function pet() { const p = palAt(); petT = .8; sfx('purr'); chat(); for (let i = 0; i < 6; i++) parts.push({ x: p.x * T + 12 + (Math.random() - .5) * 20, y: p.y * T - 12 - Math.random() * 8, vx: (Math.random() - .5) * 30, vy: -50 - Math.random() * 40, t: .7 + Math.random() * .3, col: '#ff6a8a', heart: 1 }); }
function updateMap(dt) {
  follow(); petT = Math.max(0, petT - dt); if (bubble && (bubble.t -= dt) < 0) bubble = null; if (palAt() && !dialog && (chatT -= dt) < 0) chat();
  if (!dialog && S.perks.length < 6 && allMastered() >= (S.perks.length + 1) * 5) offerPerk();
  if (!dialog) {
    if (press && press.map && time - press.t0 > .25) { const c = cam(); walkTo(Math.floor((press.x + c.x) / T), Math.floor((press.y + c.y) / T)); }
    const kx = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0), ky = (keys.ArrowDown || keys.s ? 1 : 0) - (keys.ArrowUp || keys.w ? 1 : 0);
    if ((kx || ky) && !me.path.length) { const x = Math.round(me.x) + (kx || 0), y = Math.round(me.y) + (kx ? 0 : ky); if (entAt(x, y) || !solidAt(x, y)) me.path = [[x, y]]; face(kx, kx ? 0 : ky); }
    if (me.path.length) {
      const [x, y] = me.path[0], e = entAt(x, y);
      if (e) { face(x - me.x, y - me.y); touch(e); return; }
      const dx = x - me.x, dy = y - me.y, d = Math.hypot(dx, dy), v = 5.6 * dt; face(dx, dy); const w0 = me.walk; me.walk += dt * 9; if ((w0 / 2 | 0) !== (me.walk / 2 | 0)) sfx('step');
      if (S.pal && FINDS[S.pal] && (S.walked = (S.walked || 0) + Math.min(d, v)) > FORAGE) forage();
      if (d <= v) { me.x = x; me.y = y; me.path.shift(); if (me.goal && (me.goal.type === 'mon' || me.goal.kind === 'beetle') && !me.goal.gone) walkTo(Math.round(me.goal.x), Math.round(me.goal.y)); } else { me.x += dx / d * v; me.y += dy / d * v; }
    } else { me.walk = 0; const g = me.goal; if (g?.type === 'fish' && !g.gone && Math.hypot(g.x - me.x, g.y - me.y) < 1.6) { face(g.x - me.x, g.y - me.y); touch(g); return; } }
    if ((S.wins || 0) >= EVERY && !toast && banner <= 0 && !map.ents.some(e => e.type === 'visitor' && !e.gone)) callVisitor();
    for (const e of map.ents) if (e.kind === 'beetle' && !e.gone) { moveBeetle(e, dt); if (!e.gone && Math.hypot(e.x - me.x, e.y - me.y) < .75) { touch(e); return; } }
    for (const e of map.ents) if (e.type === 'mon' && !e.gone && !MON[e.mon].chest && e.mon !== 'yeti') {
      const dx = e.tx - e.x, dy = e.ty - e.y, d = Math.hypot(dx, dy), v = 1.3 * dt;
      if (d > v) { e.x += dx / d * v; e.y += dy / d * v; } else { e.x = e.tx; e.y = e.ty; if ((e.wait -= dt) < 0) { e.wait = .8 + Math.random() * 2.6; const [a, b] = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.random() * 4 | 0], X = e.x + a, Y = e.y + b; if (!solidAt(X, Y) && !entAt(X, Y, e) && Math.abs(X - e.hx) + Math.abs(Y - e.hy) < 4 && !(Math.round(me.x) === X && Math.round(me.y) === Y) && !map.ents.some(o => o.tx === X && o.ty === Y && !o.gone)) { e.tx = X; e.ty = Y; } } }
      if (Math.abs(e.x - me.x) + Math.abs(e.y - me.y) < .7) { touch(e); return; }
    }
  }
}
function face(dx, dy) { if (!dx && !dy) return; if (Math.abs(dx) > Math.abs(dy)) { me.dir = 'side'; me.flip = dx < 0 ? 1 : 0; } else me.dir = dy > 0 ? 'down' : 'up'; }
const cam = () => ({ x: Math.round(clamp(me.x * T + 12 - W / 2, 0, MW * T - W)), y: Math.round(clamp(me.y * T + 12 - H / 2, -24, MH * T - H + 36)) });
function drawMap() {
  const c = cam(), f = (time * 5 | 0) % 4, a = S.area, P = themeProps(a), list = [];
  ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, H); ctx.drawImage(groundCv, -c.x, -c.y);
  const x0 = Math.floor(c.x / T) - 1, x1 = x0 + Math.ceil(W / T) + 2, y0 = Math.floor(c.y / T) - 1, y1 = y0 + Math.ceil(H / T) + 3;
  for (let y = Math.max(0, y0); y <= Math.min(MH - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(MW - 1, x1); x++) if (solidAt(x, y) === 1) { const h = hash(x * 7 + a, y * 13), v = hash(x + 50, y) * 3 | 0; list.push([y * T + 20 + (hash(y, x) * 4 | 0), prop(P[h * 5 | 0], v), x * T - 8 + ((hash(x, y + 9) - .5) * 7 | 0), -49]); }
  for (const e of map.ents) if (!e.gone) {
    const X = e.x * T, Y = e.y * T + 20;
    if (e.type === 'fish') { drawSpot(e.x * T + 12 - c.x | 0, e.y * T + 13 - c.y | 0, e.x); continue; }
    if (e.type === 'gate') { const k = a + '|' + mastered(a) + '|' + !!S.bosses[a]; if (gateKey !== k) { gateKey = k; gateCv = gate(mastered(a) >= NEED || S.bosses[a], Math.min(NEED, mastered(a)), NEED); } list.push([Y, gateCv, X - 26, -68]); } else if (e.type === 'camp') { list.push([Y, prop('camp'), X - 22, -48]); list.push([Y + 2, prop('fire', f), X + 4, -50]); } else if (e.type === 'visitor') list.push([Y, prop(e.kind, f), X - 8, -50, 4]); else if (e.type === 'sign') list.push([Y, prop('sign'), X - 8, -50]); else if (e.type === 'chest') list.push([Y, monster('mimic', 'shut', f, {}, 's'), X - 13, -43]); else if (e.type === 'mon') {
      const d = MON[e.mon], s0 = d.init || {}, pose = d.chest ? 'shut' : e.mon === 'yeti' ? (time % 3 < 1.5 ? 'in' : 'out') : 'idle', done = S.pages[e.mon]?.done; ctx.fillStyle = 'rgba(16,8,24,.35)'; ctx.fillRect(Math.round(X + 1 - c.x), Math.round(Y - 2 - c.y), 24, 4);
      list.push([Y, monster(e.mon, pose, f, s0, e.gold ? 'sg' : 's'), X - 13, -43, d.chest ? 0 : done ? 2 : 1]); if (e.gold && Math.random() < .05) parts.push({ x: X + Math.random() * 24, y: Y - 6 - Math.random() * 26, vx: 0, vy: -24, t: .5, col: '#fff0a0' });
    }
  }
  const mf = me.path.length ? (me.walk | 0) % 4 : 0; list.push([me.y * T + 20, chibiSpr(me.dir, mf, me.dir === 'side' && me.flip), me.x * T - 2, -34, 3]);
  const pl = palAt(); if (pl && Math.hypot(pl.x - me.x, pl.y - me.y) > .4) list.push([pl.y * T + 19, monster(S.pal, 'idle', f, MON[S.pal].init || {}, 's'), pl.x * T - 13, -43 - (petT ? Math.abs(Math.sin(petT * 12)) * 7 : me.path.length ? Math.abs(Math.sin(time * 11)) * 3 : 0)]);
  list.sort((p, q) => p[0] - q[0]);
  for (const [y, img, x, oy, mark] of list) { if (mark === 3) { ctx.fillStyle = 'rgba(16,8,24,.4)'; ctx.fillRect(Math.round(x - c.x + 7), Math.round(y - c.y - 2), 14, 3); } ctx.drawImage(img, Math.round(x - c.x), Math.round(y + oy - c.y)); if (mark === 1) text(ctx, '?', x - c.x + 26, y + oy - c.y - 4 + Math.sin(time * 4) * 1.5, C.gold, { align: 'c' }); if (mark === 4) text(ctx, '!', x - c.x + 20, y + oy - c.y - 6 + Math.sin(time * 6) * 2, '#9ae0ff', { align: 'c', z: 2 }); if (mark === 2) { ctx.fillStyle = C.ink; ctx.fillRect(Math.round(x - c.x + 23), Math.round(y + oy - c.y), 5, 5); ctx.fillStyle = C.green; ctx.fillRect(Math.round(x - c.x + 24), Math.round(y + oy - c.y) + 1, 3, 3); } }
  if (moon()) drawNight(c);
  // the hero shows faintly through scenery
  ctx.globalAlpha = .3; ctx.drawImage(chibiSpr(me.dir, mf, me.dir === 'side' && me.flip), Math.round(me.x * T - 2 - c.x), Math.round(me.y * T - 14 - c.y)); ctx.globalAlpha = 1;
  for (let i = 0; i < 26; i++) { const sp = a === 3 ? 22 : a === 4 ? -16 : 4, X = ((hash(i, 1) * W + Math.sin(time * .7 + i) * 12 - c.x * .6) % W + W) % W, Y = ((hash(i, 2) * H + time * sp * (1 + hash(i, 3)) - c.y * .8) % H + H) % H; if (a === 3 || Math.sin(time * 2 + i * 2) > 0) { ctx.fillStyle = themeFx(a); ctx.fillRect(X | 0, Y | 0, hash(i, 4) > .7 ? 2 : 1, hash(i, 4) > .7 ? 2 : 1); } }
  for (const p of parts) { ctx.fillStyle = p.col; const x = p.x - c.x | 0, y = p.y - c.y | 0; if (p.heart) heart(x, y, p.col); else ctx.fillRect(x, y, 2, 2); }
  if (me.path.length) { const [x, y] = me.path[me.path.length - 1]; ctx.strokeStyle = C.gold; ctx.strokeRect(x * T - c.x + 4.5, y * T - c.y + 4.5, 15, 15); }
  if (bubble && pl) { const w = textWidth(bubble.s) + 9, x = clamp(pl.x * T + 12 - c.x - w / 2, 4, W - w - 4) | 0, y = pl.y * T - 36 - c.y | 0, tx = clamp(pl.x * T + 11 - c.x, x + 4, x + w - 8) | 0; box(x, y, w, 14, '#f4ead0', '#f4ead0'); ctx.fillStyle = C.ink; ctx.fillRect(tx - 1, y + 13, 5, 3); ctx.fillRect(tx, y + 16, 3, 1); ctx.fillStyle = '#f4ead0'; ctx.fillRect(tx, y + 12, 3, 3); text(ctx, bubble.s, x + 5, y + 4, '#2a1a3c', { sh: null }); }
  hot(0, 0, W, H, null);
  drawMini(); const s = st(); box(2, 2, W - 4, 30); text(ctx, 'Lv ' + S.lv, 8, 7, C.gold); bar(40, 8, 78, 5, S.hp / s.max, C.red); text(ctx, S.hp + '/' + s.max, 124, 7); bar(8, 21, 28, 3, S.xp / xpFor(S.lv), C.gold, '#3a3020'); pips(40, 18, S.mp, s.mpMax); for (let i = 0; i < INSTINCT; i++) for (let q = -3; q <= 3; q++) { const w = 3 - Math.abs(q); ctx.fillStyle = i < S.instinct ? q < 0 ? '#ffe68a' : C.gold : '#3a2e4c'; ctx.fillRect(48 + s.mpMax * 9 + i * 8 - w, 22 + q, w * 2 + 1, 1); }
  text(ctx, S.gold + ' gold', W - 8, 7, C.gold, { align: 'r' }); text(ctx, AREAS[a], W - 8, 18, S.won && S.nightmare ? C.red : C.dim, { align: 'r' });
  if (S.meal) { box(2, 33, 36, 27); ctx.drawImage(icons.pot, 3, 34); text(ctx, S.meal.n, 29, 46, C.gold); hot(2, 33, 34, 26, () => { const m = MEALS[S.meal.k]; sfx('tap'); ask(m.n, [{ icon: 'pot', t: m.t }, { t: `${S.meal.n} more ${S.meal.n === 1 ? 'fight' : 'fights'}`, col: C.gold }]); }); }
  const bw = (W - 8) / 3 | 0, by = H - 36; button(3, by, bw, 34, 'Journal', () => openJournal(), { icon: 'book' }); button(4 + bw, by, bw, 34, 'Drink x' + S.potions, () => { S.potions--; S.hp = Math.min(s.max, S.hp + Math.round(s.max * .55)); sfx('heal'); save(); }, { icon: 'potion', off: !S.potions || S.hp >= s.max });
  const n = Math.min(NEED, mastered(a)); button(5 + bw * 2, by, bw, 34, S.bosses[a] ? 'Gate open' : `Seals ${n}/${NEED}`, () => ask('Your hunt', [S.bosses[a] ? 'The gate to the north is open.' : n >= NEED ? 'The gate to the north is ready for you.' : `Master ${NEED} kinds of beast to open the north gate. To master one, prove its secret in battle and win.`, { icon: 'study', t: nextStep(), col: C.gold }, { t: S.perks.length ? 'Perks: ' + S.perks.map(k => PERKS[k].n).join(', ') : 'Every five beasts mastered earns you a perk.', col: C.green }, { t: 'Rest at camp to heal. The beasts come back too.', col: C.dim }], [['Back'], ['Weapon ranks', showRanks], ['Fish log', () => fishLog(S.area)], ['Feats', () => { scene = 'feats'; }], ['Settings', settings]]), { icon: 'seal' });
}
/** One concrete thing to try next in this land, from what the journal already knows. */
function nextStep() {
  const a = S.area, L = areaMons(a, 1).filter(i => !S.pages[i]?.done && (!MON[i].boss || mastered(a) >= NEED || S.bosses[a])), by = f => L.find(f), known = by(i => secretState(i) === 2), clue = by(i => secretState(i) === 1);
  if (known) return `You know the secret of ${MON[known].name}. Beat it to master it.`;
  if (clue) return `${MON[clue].name}: "${MON[clue].facts[0][1]}"`;
  if (by(i => !S.pages[i])) return 'There is a beast here you have not met yet.';
  if (L.length) return `Study ${MON[L[0]].name} for a clue to its secret.`;
  return a < S.open ? `You have mastered this land. Try ${AREAS[S.open]}.` : 'You have mastered this land!';
}
const showRanks = () => ask('Weapon ranks', [{ t: 'Hit weak points to make a weapon stronger.', col: C.dim }, ...S.tools.map(t => { const n = S.skill[t] || 0, r = rankOf(S.skill, t); return { icon: t, t: `${TOOLS[t].n} rank ${r}. ${RANKS[r] ? `Next: ${n}/${RANKS[r]}` : 'Fully mastered!'}`, col: RANKS[r] ? C.txt : C.gold }; })]);
/** Copy the save as a code, or load one. */
function backup() {
  ask('Your save', ['Your phone may clear a game you have not opened for a while. Keep a save code somewhere safe, such as your notes.', { t: 'It also moves your save to another phone.', col: C.dim }], [['Copy my save code', () => {
    save(); const ok = () => { track('backup', { what: 'copy' }); ask('Copied!', ['Now paste it somewhere you will find it again.'], [['Done', null, { gold: 1 }]]); }, no = () => ask('Could not copy', ['This browser did not allow it.'], [['Back', backup]]);
    if (navigator.clipboard) navigator.clipboard.writeText(pack(S)).then(ok, no); else no();
  }, { gold: 1 }], ['Load a save code', () => askCode(code => {
    const j = unpack(code); if (!j) { sfx('nope'); ask('That code does not work', ['Part of it may be missing. Copy the whole thing, from BEAST1 to the end.'], [['Back', backup]]); return; }
    ask('Load this save?', [`Level ${j.lv}. Mastered: ${Object.values(j.pages).filter(p => p?.done).length}. Gold: ${j.gold}.`, { t: `It replaces the game on this phone: level ${S.lv}, ${allMastered()} mastered.`, col: '#ff8a8a' }], [['Keep the one here', null, { gold: 1 }], ['Load it', () => { S = { ...fresh(), ...j, started: true }; setMuted(S.muted); setMusic(S.music !== false); trail = []; mini = null; toast = null; track('backup', { what: 'load' }); enterArea(S.area, S.pos); sfx('win'); }]]);
  })], ['Back', settings]]);
}
// Each switch reopens the menu, so you can see it change.
const settings = () => { const sw = (n, on, fn) => [`${n}: ${on ? 'on' : 'off'}`, () => { fn(); save(); settings(); }]; ask('Settings', [], [sw('Sound', !S.muted, () => { S.muted = !S.muted; setMuted(S.muted); }), sw('Music', S.music !== false, () => { S.music = S.music === false; setMusic(S.music); }), ...(navigator.vibrate ? [sw('Vibration', S.buzz !== false, () => { S.buzz = S.buzz === false; })] : []), sw('Fast battle text', !!S.fast, () => { S.fast = !S.fast; }), ['Back up or restore', backup], ['Done', null, { gold: 1 }]]); };
// Minimap: land you have walked near, the gate, camp and any beasts close enough to sense.
let mini = null;
function drawMini() {
  const a = S.area, z = 2, w = MW * z, h = MH * z, x0 = W - w - 5, y0 = 36, key = a + '.', seen = S.seen[key] || (S.seen[key] = '0'.repeat(MH)), mx0 = Math.round(me.x), my0 = Math.round(me.y);
  if (!mini || mini.area !== a || mini.at !== my0) { // rows are revealed as you walk north
    let s = seen; for (let y = Math.max(0, my0 - 8); y <= Math.min(MH - 1, my0 + 8); y++) if (s[y] === '0') s = s.slice(0, y) + '1' + s.slice(y + 1); S.seen[key] = s;
    const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d');
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { q.fillStyle = s[y] === '0' ? '#1a1228' : map.path[y * MW + x] ? '#c8a870' : ['#5a7a4a', '#2c3a34', '#3a7aa8', '#8a8698'][solidAt(x, y)]; q.fillRect(x * z, y * z, z, z); }
    mini = { area: a, at: my0, c };
  }
  ctx.fillStyle = C.ink; ctx.fillRect(x0 - 2, y0 - 2, w + 4, h + 4); ctx.fillStyle = C.line; ctx.fillRect(x0 - 1, y0 - 1, w + 2, h + 2); ctx.drawImage(mini.c, x0, y0);
  const dot = (x, y, col, n = 2) => { ctx.fillStyle = col; ctx.fillRect(x0 + Math.round(x * z), y0 + Math.round(y * z), n, n); };
  for (const e of map.ents) if (!e.gone) { if (e.type === 'gate') dot(e.x - .5, e.y - .5, (time * 2 | 0) % 2 || mastered(a) < NEED ? C.gold : '#ffffff', 4); else if (e.type === 'visitor') dot(e.x, e.y, (time * 3 | 0) % 2 ? '#9ae0ff' : '#ffffff', 3); else if (e.type === 'camp') dot(e.x, e.y, '#ff8a3c', 3); else if (e.type === 'fish' && Math.hypot(e.x - me.x, e.y - me.y) < 9) dot(e.x, e.y, '#d8f8ff'); else if (e.type === 'mon' && !MON[e.mon].chest && Math.hypot(e.x - me.x, e.y - me.y) < 9) dot(e.x, e.y, e.gold ? C.gold : C.red); }
  dot(me.x - .25, me.y - .25, '#ffffff', 3);
}
function pips(x, y, n, max) { for (let i = 0; i < max; i++) { ctx.fillStyle = C.ink; ctx.fillRect(x + i * 9, y, 8, 8); ctx.fillStyle = i < n ? C.blue : '#2a2444'; ctx.fillRect(x + 1 + i * 9, y + 1, 6, 6); if (i < n) { ctx.fillStyle = '#c8ecff'; ctx.fillRect(x + 2 + i * 9, y + 2, 2, 2); } } }

// ---------- camp ----------
function drawCamp() {
  const a = S.area, gy = Math.round(H * .34), s = st(); ctx.drawImage(memo(bgCache, 'camp' + a + moon(), () => { const c = backdrop(a, W, H * .42 | 0, gy); return moon() ? moonlit(c) : c; }), 0, 0); ctx.fillStyle = C.ink; ctx.fillRect(0, H * .42 | 0, W, H);
  const f = (time * 6 | 0) % 4; ctx.drawImage(prop('camp'), 0, 0, 40, 56, W * .58 | 0, gy - 92, 80, 112); ctx.drawImage(prop('fire', f), W * .42 | 0, gy - 34); ctx.drawImage(heroSpr('idle', f), W * .06 | 0, gy - 54);
  const y0 = (H * .42 | 0) + 2, rh = clamp((H - y0 - 82) / 5 - 1 | 0, 24, 27); // rows shrink so everything fits on short phones
  box(2, y0, W - 4, H - y0 - 2); text(ctx, 'Camp', 10, y0 + 8, C.gold); text(ctx, `${S.gold} gold`, W - 10, y0 + 8, C.gold, { align: 'r' });
  const cost = { potion: 12 + a * 6, edge: 45 + S.up.edge * 45, mail: 40 + S.up.mail * 40, vial: 60 + S.up.vial * 60 };
  const rows = [['fire', 'Rest: heal up, beasts return', 0, () => { rest(); sfx('heal'); }], ['potion', `Potion (have ${S.potions})`, cost.potion, () => S.potions++], ['edge', 'Whetstone: hit harder', cost.edge, () => S.up.edge++], ['mail', 'Mail: +14 health', cost.mail, () => { S.up.mail++; S.hp += 14; }], ['vial', 'Vial: +1 mana', cost.vial, () => { S.up.vial++; S.mp++; }]];
  rows.forEach(([ic, l, g, fn], i) => { button(8, y0 + 20 + i * (rh + 1), W - 16, rh, l, () => { if (g > S.gold) return; if (g) { S.gold -= g; sfx('buy'); track('buy', { item: ic }); } fn(); save(); }, { icon: ic, row: 1, off: g > S.gold }); if (g) text(ctx, g, W - 14, y0 + 30 + i * (rh + 1), g > S.gold ? '#6a5e7c' : C.gold, { align: 'r' }); });
  if (!S.bounty) S.bounty = newBounty(S.pages);
  const bn = S.bounty, by = y0 + 22 + 5 * (rh + 1) + 27;
  // Guild jobs share one row: [full label, short label, action, greyed out, highlighted]
  const jobs = [];
  jobs.push(['', 'Pals', () => { scene = 'pals'; }, false, Object.keys(PALS).some(i => S.pages[i]?.done && !S.pals[i] && S.gold >= treat(MON[i].area))]);
  jobs.push(['', 'Charms', () => { scene = 'charms'; }]);
  jobs.push(['', 'Cook', cook, false, !S.meal && (S.larder || []).some(n => n > 0)]);

  jobs.push([bn ? `Bounty: ${MON[bn.mon].name}, ${bn.gold} gold` : 'Bounties: beat a beast first', 'Bounty', () => ask('Guild bounty', [{ t: `Beat ${MON[bn.mon].name} ${RULES[bn.rule].t}.` }, { icon: 'coin', t: `${bn.gold} gold and bonus XP` }, { t: `Found in ${AREAS[MON[bn.mon].area]}. Claimed so far: ${S.bounties || 0}`, col: C.dim }], [['I will do it', null, { gold: 1 }], ['Offer me another', () => { S.bounty = newBounty(S.pages, bn.mon) || bn; save(); }]], { mon: bn.mon }), !bn]);

  const dr = S.daily = dailyRecord(S.daily, S.open); jobs.push(['', 'Daily', dailyIntro, !allKills(), !dr.won && allKills()]);

  const jw = (W - 16 - (jobs.length - 1) * 3) / jobs.length; jobs.forEach(([long, short, fn, off, gold], i) => button(8 + i * (jw + 3), by, jw | 0, 24, jobs.length > 1 ? short : long, fn, { off, gold }));
  const y = y0 + 22 + 5 * (rh + 1), w = (W - 24) / 3 | 0; button(12 + w, y, w, 24, 'Hats', hats); button(8, y, w, 24, 'Travel', () => ask('Travel', ['Where to?'], [...AREAS.slice(0, S.open + 1).map((n, i) => [n + (i === a ? ' (here)' : ''), () => enterArea(i)]), ['The Guild Arena' + (S.arenaBest ? `  (best ${S.arenaBest})` : ''), arenaIntro, { gold: 1 }], ...(rushBosses().length > 1 ? [['Boss Rush' + (S.rush ? `  (best ${S.rush.rounds} rounds)` : ''), rushIntro, { gold: 1 }]] : []), ...(S.won ? [['Nightmare: ' + (S.nightmare ? 'on' : 'off'), nightmareIntro]] : []), ['Cancel']]), { off: !S.open }); button(16 + w * 2, y, w, 24, 'Hunt!', () => { scene = 'map'; save(); }, { gold: 1 });
}

/** Today's order from the camp cook, unless it has been filled. */
const order = () => { const day = dayKey(), id = wanted(day, S.open); return S.order === day ? null : id; };
/** Every wild fight uses up some of the meal, even one you run from. */
function digest() { if (S.meal && --S.meal.n <= 0) { toast = { card: { n: 'Hungry again', t: `${MEALS[S.meal.k].n} has worn off`, icon: 'pot' }, t: 2.6 }; S.meal = null; } }
/** One meal at a time, made from fish you kept. */
function cook() {
  const L = S.larder || [0, 0, 0, 0, 0], have = MEALS.map((m, i) => i).filter(i => L[i] > 0), on = S.meal && MEALS[S.meal.k];
  const o = order();
  ask('The cooking pot', [...(o ? [{ icon: (S.fish?.[o] ? 'f_' : 's_') + o, t: `The cook wants a ${FISH[o].n} today, from ${AREAS[FISH[o].area]}. Triple price!`, col: C.gold }] : []), ...have.map(i => ({ icon: 'f_' + Object.keys(FISH).find(k => FISH[k].area === i && FISH[k].rare === 1), t: `${MEALS[i].n}: ${MEALS[i].t}` })), on ? { t: `You are full of ${on.n}: ${S.meal.n} more ${S.meal.n === 1 ? 'fight' : 'fights'}. A new meal replaces it.`, col: C.green } : { t: have.length ? `A meal lasts ${MEAL_FIGHTS} fights, won or lost.` : 'Nothing to cook. Catch a fish and keep it: look for rings on the water.', col: C.dim }],
    [...have.map(i => [`Cook ${MEALS[i].n} (${L[i]} left)`, () => { L[i]--; S.meal = { k: i, n: MEAL_FIGHTS }; (S.count ||= {}).meals = (S.count.meals || 0) + 1; sfx('heal'); track('meal', { dish: MEALS[i].n }); save(); }, { gold: 1 }]), ['Back']]);
}

/** Buy a hat once, wear it whenever. Every hat shows in fights and on the map. */
function hats() {
  const own = S.hats ||= {}, rows = Object.entries(HATS).map(([k, h]) => { const got = own[k] || (h.need && h.need(S)), on = S.hat === k; return [on ? `${h.n}: wearing` : got ? `Wear the ${h.n.toLowerCase()}` : h.need ? `${h.n}: ${h.why}` : `${h.n}: ${h.gold} gold`, () => { if (!got) { if (S.gold < h.gold) return; S.gold -= h.gold; own[k] = 1; sfx('buy'); track('hat', { hat: k }); } else sfx('tap'); S.hat = on ? null : k; save(); hats(); }, { gold: on, off: !got && (h.need || S.gold < h.gold) }]; });
  ask('Hats', [{ t: `You have ${S.gold} gold. Tap a hat you own to put it on or take it off.`, col: C.dim }], [...rows, ['Done', null, { gold: 1 }]]);
}

// ---------- feats ----------
let toast = null;
function checkFeats() { const k = nextFeat(S); if (!k) return; (S.feats ||= {})[k] = 1; S.gold += FEATS[k].gold; toast = { k, t: 3.4 }; sfx('learn'); track('feat', { feat: k }); save(); }
/** A card that slides in over the map or camp and leaves on its own. */
function drawToast(dt) {
  if (dialog || (scene !== 'map' && scene !== 'camp')) return; if (!toast) { if (S.started && banner <= 0) checkFeats(); return; }
  const f = toast.card || FEATS[toast.k], k = clamp(Math.min(3.4 - toast.t, toast.t) * 5, 0, 1), w = Math.min(W - 4, Math.max(170, textWidth(f.t) + 44, textWidth((toast.card ? '' : 'Feat: ') + f.n) + 44 + (f.gold ? textWidth(`+${f.gold}`) + 8 : 0))), x = (W - w) / 2 | 0, y = Math.round(36 - (1 - k) * 80); toast.t -= dt;
  box(x, y, w, 34, '#4a3418', C.gold); ctx.drawImage(icons[f.icon || 'seal'], x + 5, y + 5); text(ctx, (toast.card ? '' : 'Feat: ') + f.n, x + 34, y + 7, C.gold); text(ctx, `${f.t}`, x + 34, y + 19, C.txt); if (f.gold) text(ctx, `+${f.gold}`, x + w - 7, y + 7, C.gold, { align: 'r' });
  if (toast.t <= 0) toast = null;
}
let featPage = 0;
function drawFeats() {
  ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, H); const all = Object.keys(FEATS), pages = Math.ceil(all.length / Math.floor((H - 54) / 28)), per = Math.ceil(all.length / pages), pg = featPage % pages, ks = all.slice(pg * per, (pg + 1) * per), rh = Math.min(34, (H - 54) / per | 0);
  text(ctx, 'Feats', 8, 8, C.gold); text(ctx, `${all.filter(k => S.feats?.[k]).length}/${all.length} done`, W - 8, 8, C.dim, { align: 'r' });
  ks.forEach((k, i) => {
    const f = FEATS[k], y = 21 + i * rh, got = S.feats?.[k], n = Math.min(f.at(S), f.goal); box(2, y, W - 4, rh - 1, got ? '#2c3a2c' : C.panel, got ? '#6a9a4a' : C.line);
    text(ctx, f.n, 8, y + (rh >= 28 ? 5 : 4), got ? C.green : C.txt); text(ctx, got ? 'Done' : `${f.gold} gold`, W - 8, y + (rh >= 28 ? 5 : 4), got ? C.green : C.gold, { align: 'r' });
    text(ctx, f.t, 8, y + rh - 12, C.dim); if (!got && f.goal > 1) text(ctx, `${n}/${f.goal}`, W - 8, y + rh - 12, C.txt, { align: 'r' });
  });
  const bw = pages > 1 ? (W - 12) / 2 | 0 : W - 8; if (pages > 1) button(8 + bw, H - 28, bw, 25, `More (${pg + 1}/${pages})`, () => { featPage = pg + 1; }); button(4, H - 28, bw, 25, 'Back', () => { scene = 'map'; featPage = 0; }, { gold: 1 });
}

// ---------- pals ----------
function drawPals() {
  ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, H); const ids = Object.keys(PALS), rh = Math.min(52, (H - 62) / ids.length | 0), f = (time * 5 | 0) % 4;
  text(ctx, 'Pals', 8, 7, C.gold); text(ctx, `${S.gold} gold`, W - 8, 7, C.gold, { align: 'r' }); text(ctx, 'Call your pal when Instinct is full.', 8, 19, C.dim);
  ids.forEach((id, i) => {
    const y = 32 + i * rh, d = MON[id], got = S.pals[id], on = S.pal === id, done = S.pages[id]?.done, c = PALS[id], cost = treat(d.area); box(2, y, W - 4, rh - 2, on ? '#4a3418' : C.panel, on ? C.gold : got ? '#6a9a4a' : C.line);
    ctx.save(); ctx.beginPath(); ctx.rect(4, y + 2, 50, rh - 6); ctx.clip(); ctx.drawImage(monster(id, 'idle', f, d.init || {}, S.pages[id] ? 's' : 'sd'), 4, y + rh - 50 - (on ? Math.abs(Math.sin(time * 5)) * 3 | 0 : 0)); ctx.restore();
    text(ctx, got ? c.n : S.pages[id] ? d.name : '? ? ?', 58, y + 6, on ? C.gold : got || done ? C.txt : C.dim); text(ctx, on ? 'with you' : got ? 'at camp' : done ? `${cost} gold` : '', W - 8, y + 6, on || (done && !got && S.gold >= cost) ? C.gold : C.dim, { align: 'r' });
    if (got) for (let h = 0; h < BONDS.length; h++) heart(60 + textWidth(c.n) + 8 + h * 8, y + 7, h < heartsOf(S.bond[id]) ? '#ff6a8a' : '#4a3e60');
    const L = wrap(done ? (got ? `${c.t} ${c.walk}` : c.t) : S.pages[id] ? 'Master it, and it may follow you.' : `Lives in ${AREAS[d.area]}`, W - 66); L.slice(0, rh > 42 ? 2 : 1).forEach((l, n) => text(ctx, l, 58, y + 18 + n * 10, got ? C.green : done ? C.txt : '#7a6e90'));
    if (got) hot(2, y, W - 4, rh - 2, () => { sfx('learn'); takePal(on ? null : id); }); else if (done) hot(2, y, W - 4, rh - 2, () => { if (S.gold < cost) { sfx('nope'); return; } sfx('tap'); ask(`Befriend ${d.name}?`, [`It wants ${cost} gold of snacks. You will call it ${c.n}.`, { t: c.t, col: C.green }, { t: `On walks: ${c.walk.toLowerCase()}`, col: C.gold }], [['Open the snacks', () => { S.gold -= cost; S.pals[id] = 1; sfx('win'); track('pal', { beast: id }); takePal(id); }, { gold: 1 }], ['Not yet']], { mon: id }); });
  });
  button(4, H - 28, W - 8, 25, 'Back to camp', () => { scene = 'camp'; }, { gold: 1 });
}
const takePal = id => { S.pal = id; trail = []; save(); };

// ---------- charms ----------
function drawCharms() {
  ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, H); const ids = Object.keys(CHARMS), rh = Math.min(52, (H - 62) / ids.length | 0), f = (time * 5 | 0) % 4;
  text(ctx, 'Charms', 8, 7, C.gold); text(ctx, 'Wear one at a time', W - 8, 7, C.dim, { align: 'r' });
  text(ctx, `Master a beast and beat it ${CHARM_KILLS} times.`, 8, 19, C.dim);
  ids.forEach((id, i) => {
    const y = 32 + i * rh, got = earned(S.pages, id), on = S.charm === id, p = S.pages[id], c = CHARMS[id]; box(2, y, W - 4, rh - 2, on ? '#4a3418' : C.panel, on ? C.gold : got ? '#6a9a4a' : C.line);
    ctx.save(); ctx.beginPath(); ctx.rect(4, y + 2, 50, rh - 6); ctx.clip(); ctx.drawImage(monster(id, MON[id].chest ? 'open' : id === 'yeti' ? 'out' : 'idle', f, MON[id].init || {}, p ? 's' : 'sd'), 4, y + rh - 50); ctx.restore();
    text(ctx, got ? c.n : p ? MON[id].name : '? ? ?', 58, y + 6, on ? C.gold : got ? C.txt : C.dim); if (on) text(ctx, 'worn', W - 8, y + 6, C.gold, { align: 'r' });
    text(ctx, got ? c.t : !p ? `Lives in ${AREAS[MON[id].area]}` : `Beaten ${Math.min(p.kills, CHARM_KILLS)}/${CHARM_KILLS}${p.done ? '' : ', not yet mastered'}`, 58, y + 18, got ? C.green : '#7a6e90');
    if (got) hot(2, y, W - 4, rh - 2, () => { sfx('learn'); S.charm = on ? null : id; if (!on) track('charm_worn', { beast: id }); save(); });
  });
  button(4, H - 28, W - 8, 25, 'Back to camp', () => { scene = 'camp'; }, { gold: 1 });
}

// ---------- journal ----------
let J = null;
function openJournal(id, inBattle) { J = { tab: id ? MON[id].area : S.area, id: id || null, sub: 0, back: scene === 'journal' ? J.back : scene, lock: inBattle }; scene = 'journal'; }
const secretState = id => S.pages[id]?.facts[MON[id].facts[0][0]] || 0;
function drawJournal() {
  ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, H); const f = (time * 5 | 0) % 4;
  if (!J.id) {
    const all = IDS.filter(i => S.pages[i]?.done).length; text(ctx, 'Beast Journal', 8, 8, C.gold); text(ctx, `${all}/${IDS.length} mastered`, W - 8, 8, C.dim, { align: 'r' });
    const tw = (W - 4) / 5 | 0; AREAS.forEach((n, i) => button(2 + i * tw, 20, tw, 20, ['Meadow', 'Fen', 'Crypt', 'Peaks', 'Deep'][i], () => { J.tab = i; }, { gold: J.tab === i, off: i > S.open }));
    const L = areaMons(J.tab, 1), rh = Math.min(66, (H - 44 - 30) / L.length | 0);
    L.forEach((id, i) => {
      const y = 44 + i * rh, p = S.pages[id], seen = !!p; box(2, y, W - 4, rh - 2, p?.done ? '#2c3a2c' : C.panel, p?.done ? '#6a9a4a' : C.line); ctx.save(); ctx.beginPath(); ctx.rect(4, y + 2, 54, rh - 6); ctx.clip(); ctx.drawImage(monster(id, MON[id].chest ? 'open' : id === 'yeti' ? 'out' : 'idle', f, MON[id].init || {}, seen ? 's' : 'sd'), 6, y + rh - 50); ctx.restore();
      text(ctx, seen ? MON[id].name : '? ? ?', 64, y + 7, seen ? C.txt : C.dim); if (MON[id].moon) text(ctx, 'FULL MOON', W - (p?.best >= 0 ? 28 : 10), y + 7, '#9ab8ff', { align: 'r' }); if (MON[id].boss) text(ctx, 'BOSS', W - (p?.best >= 0 ? 28 : 10), y + 7, C.red, { align: 'r' }); if (p?.best >= 0) text(ctx, GRADES[p.best], W - 10, y + 7, GRADE_COL[p.best], { align: 'r', z: 2 });
      if (seen) { const n = MON[id].facts.filter(q => p.facts[q[0]] === 2).length; text(ctx, `Beaten ${p.kills}`, W - 10, y + rh - 14, C.dim, { align: 'r' }); for (let k = 0; k < 3; k++) { ctx.fillStyle = k < n ? C.green : '#140b1c'; ctx.fillRect(64 + k * 11, y + rh - 14, 8, 7); } if (rh > 46) text(ctx, p.done ? 'Mastered' : secretState(id) === 2 ? 'Secret proven. Now win!' : secretState(id) === 1 ? 'You have a clue' : 'Secret unknown', 64, y + 20, p.done ? C.green : C.gold); hot(2, y, W - 4, rh - 2, () => { sfx('tap'); J.id = id; J.sub = 0; }); }
    });
    button(4, H - 28, W - 8, 25, 'Close', () => { scene = J.back; }, { gold: 1 }); return;
  }
  const id = J.id, d = MON[id], p = page(id), poses = J.sub ? Object.entries(d.moves).filter(([k]) => p.tells[k]).map(([k, m]) => m.pose || k) : [], pose = poses.length ? poses[(time / 1.2 | 0) % poses.length] : d.chest ? 'open' : id === 'yeti' ? 'out' : 'idle';
  ctx.drawImage(memo(bgCache, 'j' + d.area, () => backdrop(d.area, W, 128, 116)), 0, 0); ctx.drawImage(monster(id, pose, f, { ...(d.init || {}), ...(pose === 'swat' || pose === 'smash' ? { rage: 1 } : {}) }), (W - 144) / 2 | 0, -6);
  text(ctx, d.name, 6, 6, C.gold); if (p.done) text(ctx, 'MASTERED', W - 6, 6, C.green, { align: 'r' });
  let y = 132; y += tip(d.look, 8, y, W - 16, C.dim) + 4; const hw = (W - 12) / 2 | 0; button(4, y, hw, 20, 'What I know', () => { J.sub = 0; }, { gold: !J.sub }); button(8 + hw, y, hw, 20, 'Its moves', () => { J.sub = 1; }, { gold: J.sub }); y += 25;
  if (!J.sub) {
    d.facts.forEach(([k, clue, fact], i) => { const q = p.facts[k] || 0, L = wrap(q === 2 ? fact : q === 1 ? `Clue: "${clue}"` : i ? 'Not yet known.' : 'Its secret is not yet known.', W - 30); ctx.fillStyle = q === 2 ? C.green : q ? C.gold : '#4a3e60'; ctx.fillRect(8, y + 1, 5, 5); L.forEach((l, n) => text(ctx, l, 18, y + n * 10, q === 2 ? C.txt : q ? C.gold : '#7a6e90')); y += L.length * 10 + 4; });
    y += 2; text(ctx, 'Best result with each attack', 8, y, C.dim); y += 12; const w = (W - 8) / 6 | 0;
    Object.keys(TOOLS).forEach((t, i) => { const r = p.tools[t], x = 4 + i * w, [l, c] = r === undefined ? ['?', C.dim] : r < 0 ? ['Heals', C.red] : r === 0 ? ['None', C.red] : r === 1 ? ['Weak', C.dim] : r === 2 ? ['OK', C.txt] : ['Great', C.green]; box(x, y, w - 1, 38, '#1c1428', '#4a3e60'); ctx.drawImage(icons[t], x + (w - 25) / 2 | 0, y + 1); text(ctx, l, x + w / 2, y + 27, c, { align: 'c' }); });
  } else for (const [k, m] of Object.entries(d.moves)) { const q = p.tells[k], a = wrap(q ? m.tell : 'A move you have not read yet.', W - 24); a.forEach((l, n) => text(ctx, l, 12, y + n * 10, q ? C.txt : '#7a6e90')); y += a.length * 10; if (q) { const b = wrap(m.means, W - 24); b.forEach((l, n) => text(ctx, l, 12, y + n * 10, C.gold)); y += b.length * 10; } y += 5; }
  if (!J.lock) button(W / 2 + 2, H - 28, W / 2 - 6, 25, 'Share', () => shareBeast(id), { icon: null });
  button(4, H - 28, J.lock ? W - 8 : W / 2 - 6, 25, J.lock ? 'Back to the fight' : 'Back', () => { if (J.lock) scene = J.back; else J.id = null; }, { gold: 1 });
}

/** A picture of one journal page, three times life size, for the share sheet. Its secret stays secret. */
function beastCard(id) {
  const d = MON[id], p = page(id), w = 200, h = 250, c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); q.imageSmoothingEnabled = false;
  q.fillStyle = C.ink; q.fillRect(0, 0, w, h); q.drawImage(backdrop(d.area, w, 150, 136), 0, 0); q.drawImage(monster(id, d.chest ? 'open' : id === 'yeti' ? 'out' : 'idle', 0, d.init || {}), (w - 144) / 2 | 0, 8);
  q.fillStyle = 'rgba(20,11,28,.8)'; q.fillRect(0, 0, w, 18); text(q, d.name, 6, 6, C.gold); text(q, AREAS[d.area], w - 6, 6, C.dim, { align: 'r' });
  let y = 156; for (const l of wrap(d.look, w - 16)) { text(q, l, w / 2, y, C.txt, { align: 'c' }); y += 10; } y += 6;
  const n = d.facts.filter(f => p.facts[f[0]] === 2).length; text(q, p.done ? 'MASTERED' : n ? `${n} of 3 facts proven` : 'Still a mystery', w / 2, y, p.done ? C.green : C.gold, { align: 'c' }); y += 12;
  text(q, `Beaten ${p.kills} ${p.kills === 1 ? 'time' : 'times'}`, w / 2, y, C.dim, { align: 'c' }); if (p.best >= 0) { text(q, 'Best grade', w / 2 - 6, y + 14, C.dim, { align: 'r' }); text(q, GRADES[p.best], w / 2 + 2, y + 10, GRADE_COL[p.best], { z: 2 }); }
  q.fillStyle = C.line; q.fillRect(0, h - 20, w, 1); text(q, 'Beast Intentions: know your monster', w / 2, h - 13, C.gold, { align: 'c' });
  const big = document.createElement('canvas'); big.width = w * 3; big.height = h * 3; const g = big.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, w * 3, h * 3); return big;
}
function shareBeast(id) {
  track('share', { kind: 'beast', beast: id }); const url = location.origin + location.pathname + '?utm_source=share', name = MON[id].name;
  beastCard(id).toBlob(async blob => {
    const file = new File([blob], `${id}.png`, { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], text: `${name}, from my Beast Intentions journal. ${url}` }); } catch { /* closed the share sheet */ } return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }, 'image/png');
}

// ---------- battle ----------
let B = null, V = null;
// Arena: one random beast after another, no camp between them. Win and stake the pot again, or walk away with it.
let arena = null;
const HPS = [60, 92, 128, 168, 215], ATKS = [9, 12.5, 15.5, 18, 21]; // typical beast per area, to bring old ones up to strength
const arenaIntro = () => ask('The Guild Arena', ['Beasts from every land you have opened, one after another. Every fifth is a boss.', 'Each win grows the pot. Leave whenever you like, but if you fall, the pot is gone.', { t: `Best run: ${S.arenaBest || 0}`, col: C.gold }], [['Enter', () => { const s = st(); S.hp = s.max; S.mp = s.mpMax; arena = { n: 0, pot: 0, last: null }; arenaNext(); }, { gold: 1 }], ['Not today']]);
function arenaNext() {
  const boss = arena.n % 5 === 4, pool = IDS.filter(i => MON[i].area <= S.open && !MON[i].moon && !!MON[i].boss === boss && i !== arena.last && i !== 'snatchkin' && (!boss || S.bosses[MON[i].area])), id = pool[Math.random() * pool.length | 0], a = MON[id].area, grow = .8 + arena.n * .06;
  arena.last = id; startBattle(id, { type: 'arena', tier: { hp: HPS[S.open] / HPS[a] * grow, atk: ATKS[S.open] / ATKS[a] * grow } });
}
const arenaLeave = () => { track('arena_end', { wins: arena.n, gold: arena.pot }); S.gold += arena.pot; arena = null; const s = st(); S.hp = s.max; S.mp = s.mpMax; scene = 'camp'; save(); };
function arenaEnd(id) {
  V.result = 1; if (arena.rush) { rushEnd(id); return; }
  if (B.over === 'won') {
    arena.n++; const add = (7 + S.open * 5) * arena.n * (MON[id].boss ? 2 : 1), s = st(), best = arena.n > (S.arenaBest || 0); arena.pot += add; if (best) S.arenaBest = arena.n; S.hp = Math.min(s.max, S.hp + Math.round(s.max * .3)); S.mp = Math.min(s.mpMax, S.mp + 2); sfx('win');
    ask(`Arena: ${arena.n} won`, [{ icon: 'coin', t: `Pot: ${arena.pot} gold (+${add})` }, { icon: 'potion', t: 'You catch your breath: some health and mana back.' }, best ? { t: 'Your best run yet!', col: C.green } : { t: `Best run: ${S.arenaBest}`, col: C.dim }], [['Next beast' + (arena.n % 5 === 4 ? ': a boss!' : ''), arenaNext, { gold: 1 }], [`Leave with ${arena.pot} gold`, arenaLeave]]);
  } else { const n = arena.n; arena.pot = 0; sfx('lose'); ask('The crowd goes quiet', [`You won ${n} ${n === 1 ? 'fight' : 'fights'} before you fell. The pot is gone.`, { t: `Best run: ${S.arenaBest || 0}`, col: C.gold }], [['Back to camp', arenaLeave, { gold: 1 }]]); }
  save();
}
// Boss Rush: every boss you have beaten, one after another, with a borrowed perk between them. Scored by rounds taken.
const RUSH = { hp: .8, atk: .9, heal: .45 };
const rushBosses = () => IDS.filter(i => MON[i].boss && S.bosses[MON[i].area]);
const rushIntro = () => { const n = rushBosses().length, r = S.rush?.n === n ? S.rush.rounds : 0; ask('Boss Rush', [`All ${n} bosses you have beaten, back to back. You catch your breath between them, and borrow a perk each time.`, { icon: 'coin', t: `${rushGold(n)} gold for beating them all. Losing costs nothing.` }, { t: r ? `Your best: ${r} rounds` : 'Beat them all in as few rounds as you can.', col: C.gold }], [['Begin', () => { const s = st(); arena = { n: 0, pot: 0, rounds: 0, boons: [], rush: rushBosses(), kit: { hp: S.hp, mp: S.mp, potions: S.potions, gold: S.gold, instinct: S.instinct } }; S.hp = s.max; S.mp = s.mpMax; S.potions = 2; S.instinct = 0; track('rush_start', { bosses: n }); rushNext(); }, { gold: 1 }], ['Not today']]); };
const rushGold = n => n * (30 + S.open * 20);
function rushNext() { const id = arena.rush[arena.n], a = MON[id].area; startBattle(id, { type: 'arena', tier: { hp: HPS[S.open] / HPS[a] * RUSH.hp, atk: ATKS[S.open] / ATKS[a] * RUSH.atk } }); Object.assign(S, arena.kit); save(); }
/** Your own health, potions and gold come back when it is over. */
function rushOver() { Object.assign(S, arena.kit); arena = null; scene = 'camp'; save(); }
function rushEnd(id) {
  const n = arena.rush.length, left = { hp: S.hp, mp: S.mp, potions: S.potions, instinct: S.instinct }; Object.assign(S, arena.kit); arena.rounds += B.turns;
  if (B.over !== 'won') { sfx('lose'); track('rush_end', { wins: arena.n, bosses: n }); ask('The rush is over', [`${MON[id].name} stopped you after ${arena.n} of ${n}.`, { t: 'You lose nothing but your breath.', col: C.dim }], [['Start again', () => { rushOver(); rushIntro(); }, { gold: 1 }], ['Back to camp', rushOver]]); save(); return; }
  arena.n++; sfx('win');
  if (arena.n === n) {
    const best = S.rush?.n !== n || arena.rounds < S.rush.rounds, g = rushGold(n); arena.kit.gold += g; if (best) S.rush = { n, rounds: arena.rounds }; track('rush_end', { wins: n, bosses: n, rounds: arena.rounds });
    ask('Every boss beaten!', [{ icon: 'seal', t: `${n} bosses in ${arena.rounds} rounds`, col: C.gold }, { icon: 'coin', t: `+${g} gold` }, best ? { t: 'Your best rush yet!', col: C.green } : { t: `Best: ${S.rush.rounds} rounds`, col: C.dim }], [['Back to camp', rushOver, { gold: 1 }]]); save(); return;
  }
  const s = st(), mine = [...S.perks, ...arena.boons], pick = Object.keys(PERKS).filter(k => !mine.includes(k)).sort(() => Math.random() - .5).slice(0, 3), next = arena.rush[arena.n];
  const on = k => () => { if (k) arena.boons.push(k); Object.assign(S, left, { hp: Math.min(s.max, left.hp + Math.round(s.max * RUSH.heal)), mp: s.mpMax }); rushNext(); };
  ask(`${arena.n} of ${n} beaten`, [{ t: `Next: ${MON[next].name}. Borrow a perk for the rest of the rush.`, col: C.gold }, ...pick.map(k => ({ icon: PERKS[k].icon, t: PERKS[k].t }))], pick.length ? pick.map(k => [PERKS[k].n, on(k), { gold: 1 }]) : [['Next boss', on(), { gold: 1 }]]); save();
}
// Daily Hunt: free to try and free to lose. You fight at full strength and get your own health, mana and potions back after.
const allKills = () => Object.values(S.pages).reduce((n, p) => n + p.kills, 0);
let dailyKit = null;
function dailyIntro() {
  const d = S.daily, { mon, twist } = dailyHunt(d.day, d.open), T = TWISTS[twist], known = S.pages[mon];
  ask('Daily Hunt', [{ t: `${known ? MON[mon].name : 'A beast you have never met'}, from ${AREAS[MON[mon].area]}` }, { t: `${T.n}: ${T.t}`, col: C.gold }, d.won ? { t: 'Done for today! A new hunt comes at midnight.', col: C.green } : { icon: 'coin', t: `${dailyGold(d.open, d.streak + 1)} gold. Losing costs nothing.` }, { t: `Streak: ${d.streak} ${d.streak === 1 ? 'day' : 'days'}. Best: ${d.best}`, col: C.dim }], [[d.won ? 'Fight it again for fun' : 'Hunt', dailyStart, { gold: !d.won }], ['Not now']], { mon });
}
function dailyStart() {
  const d = S.daily, { mon, twist } = dailyHunt(d.day, d.open), a = MON[mon].area, s = st(), big = twist === 'giant' ? 1.7 : 1, glass = twist === 'glass' ? 2 : 1;
  dailyKit = { instinct: S.instinct, hp: S.hp, mp: S.mp, potions: S.potions, gold: S.gold }; Object.assign(S, { instinct: 0, hp: s.max, mp: twist === 'parched' ? 0 : s.mpMax, potions: twist === 'dry' ? 0 : 2 });
  startBattle(mon, { type: 'daily', twist, tier: { hp: HPS[d.open] / HPS[a] * big, atk: ATKS[d.open] / ATKS[a] * glass * (big > 1 ? .85 : 1) } });
  B.p.pow *= glass; V.msg = `${TWISTS[twist].n}! ${TWISTS[twist].t}`; V.col = C.gold; Object.assign(S, dailyKit); save();
}
const dailyLeave = () => { scene = 'camp'; save(); };
/** Brag about today's hunt through the phone's share sheet, or copy it where there is none. */
function shareDaily(gr) {
  const d = S.daily, { twist } = dailyHunt(d.day, d.open), flames = '\u{1F525}'.repeat(Math.min(d.streak, 7)), msg = `Beast Intentions, Daily Hunt ${d.day}\n${MON[B.id].name} (${TWISTS[twist].n})\nGrade ${GRADES[gr]} in ${B.turns} ${B.turns === 1 ? 'round' : 'rounds'} ${flames}`, url = location.origin + location.pathname + '?utm_source=share';
  track('share', { kind: 'daily', grade: GRADES[gr] }); const done = t => ask(t, ['Your hunt is on the clipboard.'], [['Back to camp', dailyLeave, { gold: 1 }]]);
  if (navigator.share) { navigator.share({ text: msg, url }).catch(() => { /* closed the share sheet */ }); dailyLeave(); } else if (navigator.clipboard) navigator.clipboard.writeText(msg + '\n' + url).then(() => done('Copied!'), dailyLeave); else dailyLeave();
}
function dailyEnd() {
  Object.assign(S, dailyKit); V.result = 1; const d = S.daily;
  if (B.over === 'won') {
    sfx('win'); const lines = [];
    if (!d.won) { d.won = 1; d.streak++; d.lastWin = d.day; d.best = Math.max(d.best, d.streak); const g = dailyGold(d.open, d.streak); S.gold += g; lines.push({ icon: 'coin', t: `+${g} gold` }, { t: `Streak: ${d.streak} ${d.streak === 1 ? 'day' : 'days'}`, col: C.green }, { t: 'Come back tomorrow for a new beast.', col: C.dim }); track('daily_won', { beast: B.id, twist: V.ent.twist, streak: d.streak }); } else lines.push('Still got it.');
    const gr = grade({ lost: B.lost, max: B.p.max, turns: B.turns }); ask('Daily Hunt won!', lines, [['Back to camp', dailyLeave, { gold: 1 }], ['Share this hunt', () => shareDaily(gr)]], { stamp: gr, at: time });
  } else { sfx('lose'); ask('Beaten, this time', ['No harm done. The beast will wait until midnight.'], [['Try again', () => { track('retry', { beast: B.id, level: S.lv }); dailyStart(); }, { gold: 1 }], ['Back to camp', dailyLeave]]); }
  save();
}
// Nightmare: unlocked by the ending. Beasts everywhere are brought up past Ember Deep strength, and pay to match.
const nightmare = ent => S.won && S.nightmare && (ent.type === 'mon' || ent.type === 'gate');
const nightmareIntro = () => ask('Nightmare', ['Every beast in every land is now tougher than the Ember Deep.', { icon: 'coin', t: 'Gold and XP to match, wherever you hunt.' }, { t: `Bosses beaten on Nightmare: ${Object.keys(S.darkBosses || {}).length} of 5`, col: C.gold }], [[S.nightmare ? 'Turn it off' : 'Turn it on', () => { S.nightmare = !S.nightmare; track('nightmare', { on: S.nightmare ? 'yes' : 'no' }); save(); }, { gold: 1 }], ['Back']]);
function startBattle(id, ent) {
  const s = st(), p = { ...s, hp: S.hp, mp: S.mp, potions: S.potions, gold: S.gold, instinct: S.instinct, pal: S.pal, hearts: heartsOf(S.bond[S.pal]), skill: S.skill, tools: S.tools, perks: [...S.perks, ...(arena?.boons || []), ...(S.charm ? ['c_' + S.charm] : [])] }, first = !S.pages[id], gold = ent.gold, meal = S.meal && (ent.type === 'mon' || ent.type === 'gate') ? MEALS[S.meal.k] : null; meal?.start?.(p); B = new Battle(p, id, page(id), Math.random, ent.tier || (nightmare(ent) ? { hp: HPS[4] / HPS[MON[id].area] * (ent.gold ? 1.8 : 1.3), atk: ATKS[4] / ATKS[MON[id].area] * (ent.gold ? 1.4 : 1.2), trait: ent.trait } : ent.gold ? { hp: 1.5, atk: 1.3, trait: ent.trait } : undefined));
  V = { ent, hp: B.m.hp, php: p.hp, mp: p.mp, ins: p.instinct, pose: B.pose, st: JSON.parse(JSON.stringify(B.m.st)), q: [], cur: null, t: 0, msg: '', col: C.txt, ready: true, hero: 'idle', heroT: 0, shake: 0, flash: 0, hflash: 0, lunge: 0, knock: 0, nums: [], sparks: [], shot: null, intro: 1, result: null };
  meal?.ready?.(B);
  if (MON[id].boss) { V.card = 2.2; V.shake = .5; sfx('roar'); }
  scene = 'battle'; sfx('start'); track('fight_start', { beast: id, first_meeting: first ? 'yes' : 'no', level: S.lv }); save();
  if (!S.tips.fight) { S.tips.fight = 1; ask('How to hunt', [{ icon: 'study', t: 'Every beast shows what it will do next. Read its pose and the text.' }, { icon: 'guard', t: 'Guard against quick moves. It also restores mana.' }, { icon: 'dodge', t: 'Dodge slow, heavy moves, then strike back.' }, { icon: 'seal', t: 'Each beast has a secret weakness. Experiment, or Study it for clues.' }], [['Got it']]); } else if (gold) { const R = TRAITS[ent.trait]; V.msg = `A gilded beast, worth triple gold!${R ? ` ${R.n}: ${R.t}` : ''}`; V.col = C.gold; } else if (first) { V.msg = MON[id].look; V.col = C.dim; }
  if (isRival()) { V.msg = `${rivalName(id)} again! ${S.rival.gold} gold for your revenge.`; V.col = C.red; }
  if (S.bounty?.mon === id && !V.msg && ent.type !== 'arena' && ent.type !== 'daily') { V.msg = `Bounty: win ${RULES[S.bounty.rule].t}.`; V.col = C.gold; }
}
const isRival = () => S.rival?.id === B.id && ['mon', 'gate'].includes(V.ent.type);
const rivalName = id => `${MON[id].name} ${S.rival.title}`;
// One event per finished fight: which beast, how it went, and whether its secret was known.
const trackFight = result => track('fight_end', { beast: B.id, result, kind: ['arena', 'daily'].includes(V.ent.type) ? V.ent.type : V.ent.gold ? 'gilded' : B.def.boss ? 'boss' : 'wild', rounds: B.turns, hp_left: Math.round(100 * B.p.hp / B.p.max), secret: page(B.id).facts[B.def.facts[0][0]] === 2 ? 'proven' : 'unknown', level: S.lv });
const COLS = { instinct: '#ffd85a', blade: '#e8f4ff', hammer: '#e0c090', bow: '#f0e0b0', fire: '#ff8a2c', frost: '#9ae0ff', spark: '#fff06a', poison: '#a8e04a' };
const mx = () => W - 150 + 66, gyOf = () => Math.round((H - 122) * .84);
const num = (x, y, s, col, z = 2) => V.nums.push({ x, y, s: String(s), col, t: 0, z });
const burst = (x, y, col, n) => { for (let i = 0; i < n; i++) { const a = Math.random() * PI * 2, v = 20 + Math.random() * 90; V.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, t: .3 + Math.random() * .5, col: Math.random() < .25 ? '#ffffff' : col, s: 1 + (Math.random() * 2.4 | 0) }); } };
function snap(s) { Object.assign(V, { hp: s.hp, php: s.php, mp: s.mp, ins: s.ins, pose: s.pose, st: s.st }); }
// Text you have read before flashes by; new text stays up long enough to read.
const read = s => { const k = s.replace(/\d+/g, '#'); if (S.read[k]) return S.fast ? .3 : .5; S.read[k] = 1; return (.75 + s.length * .021) * (S.fast ? .55 : 1); };
/** Start one battle event; returns how long to show it. */
function begin(ev) {
  const X = mx(), gy = gyOf();
  const say = (s, col = C.txt) => { V.msg = s; V.col = col; };
  switch (ev.e) {
    case 'act': { const a = ev.a; V.hero = { blade: 'slash', hammer: 'smash', bow: 'bow', fire: 'cast', frost: 'cast', spark: 'cast', instinct: 'slash', potion: 'drink' }[a] || a; V.heroT = 9; sfx(a === 'dodge' ? 'dodge' : a === 'guard' ? 'block' : a === 'instinct' ? 'instinct' : TOOLS[a] ? a : ''); if (a === 'instinct') { V.flare = .5; if (S.pal) { V.hero = 'study'; V.pal = .6; } } if (a === 'bow' || TOOLS[a]?.mp) V.shot = { t: 0, k: a }; say(TOOLS[a] ? '' : { guard: 'You raise your shield.', dodge: 'You get ready to roll.', study: 'You watch closely and take notes.', potion: 'You gulp down a potion.', instinct: S.pal ? `"${PALS[S.pal].n}, now!"` : 'Everything slows down...' }[a]); return a === 'instinct' ? .6 : TOOLS[a] ? .28 : .35; }
    case 'mhit': { snap(ev.s); const last = ev.s.hp <= 0 && ev.n > 0; if (last) { V.stop = .14; V.slow = S.fast ? 0 : .45; V.zoom = 1; sfx('final'); burst(X, gy - 60, C.gold, 30); } else if (ev.cls === 3) { V.stop = .07; V.zoom = .4; } V.shot = null; if (HITS[ev.t] && ev.cls > 0) V.fx = { t: 0, k: ev.t, z: ev.cls === 3 ? 1.5 : ev.cls === 2 ? 1 : .6 }; V.flash = ev.cls > 1 ? .16 : .06; V.knock = ev.cls; const y = gy - 60; if (ev.cls === 0) { num(X, y - 10, 'No effect', C.dim, 1); sfx('nope'); } else { num(X, y - 16, ev.n, ev.cls === 3 ? C.gold : ev.cls === 1 ? C.dim : '#ffffff', ev.cls === 3 ? 3 : 2); if (ev.cls === 3) { num(X, y - 34, ev.t === 'instinct' ? S.pal ? PALS[S.pal].n + '!' : 'INSTINCT!' : 'WEAK POINT!', C.gold, 1); V.shake = .35; sfx('weak'); } else sfx(ev.cls === 1 ? 'nope' : 'hit'); if (ev.cls === 1) num(X, y - 28, 'Resisted', C.dim, 1); } burst(X, y, COLS[ev.t] || '#fff', [3, 7, 16, 40][ev.cls]); if (ev.text) { say(ev.text, ev.cls === 3 ? C.gold : C.txt); return read(ev.text); } say(ev.cls === 3 ? 'A crushing blow!' : ev.cls === 1 ? 'It barely notices.' : 'A solid hit.'); return .6; }
    case 'swing': V.shot = null; return .1;
    case 'phit': snap(ev.s); V.heroT = 0; V.hero = B.act_ === 'stone' ? 'idle' : ev.s.php <= 0 ? 'down' : 'hurt'; V.heroT = ev.s.php <= 0 ? 99 : .4; V.hflash = .15; V.shake = ev.n > B.p.max * .2 ? .4 : .18; num(44, gy - 50, ev.n, ev.t === 'poison' ? C.green : C.red); burst(44, gy - 24, ev.t === 'poison' ? C.green : C.red, 12); sfx('ouch'); if (ev.t === 'poison') { say('Poison burns in your veins.', C.green); } if (S.buzz !== false) navigator.vibrate?.(ev.n > B.p.max * .2 ? 60 : 25); return .55;
    case 'pheal': snap(ev.s); num(44, gy - 50, '+' + ev.n, C.green); burst(44, gy - 30, C.green, 16); sfx('heal'); return .6;
    case 'mheal': snap(ev.s); num(X, gy - 76, '+' + ev.n, C.green); burst(X, gy - 50, C.green, 18); sfx('heal'); if (ev.text) { say(ev.text, C.green); return read(ev.text); } return .6;
    case 'lunge': V.lunge = .34; return .2;
    case 'block': sfx('block'); burst(66, gy - 30, '#fff0b0', 10); num(52, gy - 58, 'Blocked', C.blue, 1); return .15;
    case 'miss': sfx('dodge'); num(52, gy - 58, 'Dodged!', C.blue, 1); return .35;
    case 'say': snap(ev.s); say(ev.text); if (ev.text.startsWith('You meet its eyes')) V.stoned = 1; return read(ev.text);
    case 'read': snap(ev.s); V.pip = .5; sfx(ev.n >= INSTINCT ? 'full' : 'read'); return .05;
    case 'clue': sfx('clue'); say(`Clue: "${ev.text}"`, C.gold); return read(ev.text) + .8;
    case 'learn': sfx('learn'); V.learn = ev.text; say('Journal: ' + ev.text, C.green); return read(ev.text) + .8;
    case 'ready': snap(ev.s); V.stoned = 0; V.hero = 'idle'; V.heroT = 0; return .02;
    case 'over': snap(ev.s); if (ev.how === 'won') { V.die = DIE; V.calm = B.calm; if (B.calm) { V.die = DIE * 2; sfx('heal'); say(MON[B.id].bye || `${MON[B.id].name} feels better, and trots off home.`, C.green); return V.die + .05; } sfx('hiss'); say(`${MON[B.id].name} is beaten!`, C.gold); return DIE + .05; } return .02;
    default: snap(ev.s); return .02;
  }
}
const DIE = .9;
function updateBattle(dt) {
  if (!V || dialog) return;
  if (V.stop > 0) { V.stop -= dt; return; } // the world holds its breath on a big hit
  V.zoom = Math.max(0, (V.zoom || 0) - dt * 1.6); if (V.slow > 0) { V.slow -= dt; dt *= .3; }
  V.t -= dt; for (const k of ['shake', 'flash', 'hflash', 'lunge', 'flare', 'pip', 'pal']) V[k] = Math.max(0, (V[k] || 0) - dt); if (V.heroT > 0 && V.heroT < 9) { V.heroT -= dt; if (V.heroT <= 0) V.hero = 'idle'; }
  if (V.shot) V.shot.t += dt;
  if (V.fx && (V.fx.t += dt) > .34) V.fx = null;
  if (V.die) { V.die = Math.max(.001, V.die - dt); if (Math.random() < .8) V.sparks.push({ x: mx() + (Math.random() - .5) * 90, y: gyOf() - Math.random() * 100, vx: (Math.random() - .5) * 20, vy: -70, t: .6, col: themeFx(MON[B.id].area), s: 2 }); }
  V.intro = Math.max(0, V.intro - dt * 1.8); if (V.card) V.card = Math.max(0, V.card - dt * (V.ready ? 1 : 6));
  if (V.ready && V.php < B.p.max * .25 && (V.beat = (V.beat ?? 0) - dt) <= 0) { V.beat = 1.05; sfx('heart'); }
  for (const n of V.nums) n.t += dt; V.nums = V.nums.filter(n => n.t < 1.1);
  for (const s of V.sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 220 * dt; s.t -= dt; } V.sparks = V.sparks.filter(s => s.t > 0);
  if (!V.ready && !V.result && V.t <= 0) { const ev = V.q.shift(); if (ev) V.t = begin(ev); else if (B.over) endBattle(); else { V.ready = true; V.msg = ''; if (V.hero !== 'down') V.hero = 'idle'; if (B.can('instinct') && !S.tips.instinct) { S.tips.instinct = 1; ask('Instinct is full!', [{ icon: 'study', t: 'Every beast you read right fills a gold gem: a blocked jab, a dodged slam, a weak point.' }, { icon: 'blade', t: 'With three gems you can strike through any hide and stop the beast in its tracks.' }, { t: 'Gems carry over between fights, but a solid hit knocks one loose.', col: C.dim }], [['Let me at it', null, { gold: 1 }]]); } } }
}
function doAct(a) { if (!V.ready || !B.can(a)) { sfx('nope'); return; } V.ready = false; V.t = 0; V.msg = ''; V.q = B.act(a).slice(); }
function takeBack() { const p = B.p; Object.assign(S, { hp: p.hp, mp: p.mp, potions: p.potions, gold: p.gold, instinct: p.instinct }); }
function endBattle() {
  if (B.over === 'won') { const n = S.count ||= {}, add = k => { n[k] = (n[k] || 0) + 1; }; if (!B.lost) add('clean'); if (B.turns <= 4) add('quick'); if (V.ent.gold) add('gilded'); }
  for (const t in B.weak) { // practice makes a weapon better, whoever the fight was against
    const was = rankOf(S.skill, t); S.skill[t] = (S.skill[t] || 0) + B.weak[t]; const r = rankOf(S.skill, t);
    if (r > was) { toast = { card: { n: `${TOOLS[t].n} rank ${r}!`, t: `It now hits ${Math.round(r * RANK_UP * 100)}% harder`, icon: t }, t: 3.4 }; track('weapon_rank', { tool: t, rank: r }); }
  }
  takeBack(); trackFight(B.over); const id = B.id, d = MON[id], a = V.ent.land ?? d.area, lines = [];
  if (V.ent.type === 'arena') { arenaEnd(id); return; }
  if (V.ent.type === 'daily') { dailyEnd(); return; }
  if (S.meal && B.over === 'won') MEALS[S.meal.k].won?.(S, st()); digest();
  if (B.over === 'won') {
    if (V.ent.type === 'mon') { S.killed[a + '.' + V.ent.id] = 1; V.ent.gone = 1; } S.wins = (S.wins || 0) + 1;
    if (S.pal) { const n = S.bond[S.pal] = (S.bond[S.pal] || 0) + 1; if (BONDS.includes(n)) { const h = heartsOf(n); lines.push({ icon: 'seal', t: `${PALS[S.pal].n} trusts you more. ${h} ${h === 1 ? 'heart' : 'hearts'}: hits harder!`, col: '#ff8aa0' }); track('bond', { beast: S.pal, hearts: h }); } }
    const pg = page(id), firstM = pg.done && !pg.paid, dark = nightmare(V.ent), pay = dark ? 4 : a, base = Math.round(11 * Math.pow([1, 3.4, 6, 8.6, 11.4][pay], 1.35)), over = Math.max(0, S.lv - (dark ? 99 : [3, 6, 8, 11, 14][a])), xp = Math.round(base * Math.pow(.45, over) * (d.boss ? 3 : 1) * (firstM ? 1.8 : 1) * (V.ent.gold ? 2 : 1) * (dark ? 1.3 : 1) * (moon() ? MOON_XP : 1)), gold = Math.round((dark ? 1.5 : 1) * (V.ent.gold ? 3 : 1) * (9 + pay * 7) * (d.rich || 1) * (d.boss ? S.bosses[a] ? 2 : 5 : 1) * (S.charm === 'mimic' ? 1.5 : 1)); if (firstM) pg.paid = 1; // past an area's level, its beasts teach less, so later areas keep their bite
    S.xp += xp; S.gold += gold; S.mp = Math.min(st().mpMax, S.mp + 2); lines.unshift({ icon: 'coin', t: `+${gold} gold   +${xp} XP` }); if (over > 1 && !firstM && a < S.open) lines.push({ icon: 'study', t: 'These beasts have little left to teach you. Try a new land.', col: C.dim });
    const run = { lost: B.lost, max: B.p.max, turns: B.turns, boss: d.boss }, gr = grade(run), best = gr > (pg.best ?? -1), sPay = gr === 3 && !pg.sPaid ? 25 + a * 20 : 0; if (best) pg.best = gr; if (sPay) { pg.sPaid = 1; S.gold += sPay; track('grade_s', { beast: id }); }
    if (isRival()) { S.gold += S.rival.gold; lines.push({ icon: 'blade', t: `Revenge on ${rivalName(id)}! +${S.rival.gold} gold`, col: '#ff8a8a' }); track('revenge', { beast: id, losses: S.rival.n }); S.rival = null; }
    if (sPay) lines.push({ icon: 'coin', t: `First S on this beast: +${sPay} gold!`, col: C.gold }); else if (gr < 3 && pg.best < 3 && pg.done) lines.push({ t: gradeTip(run), col: C.dim });
    if (firstM) track('mastered', { beast: id, total: allMastered() });
    if (firstM) lines.push({ icon: 'seal', t: `${d.name} mastered! Bonus XP.`, col: C.green }); else if (!pg.done) lines.push({ icon: 'study', t: 'You won, but its secret is still unproven. Check your journal.', col: C.gold });
    if (CHARMS[id] && earned(S.pages, id) && !S.charmSeen?.[id]) { (S.charmSeen ||= {})[id] = 1; lines.push({ icon: 'seal', t: `Charm earned: ${CHARMS[id].n}. Wear it from camp.`, col: C.green }); track('charm_earned', { beast: id }); }
    if (PALS[id] && pg.done && !S.pals[id] && !S.palSeen?.[id]) { (S.palSeen ||= {})[id] = 1; lines.push({ icon: 'book', t: `${d.name} seems to like you. Befriend it under Pals at camp.`, col: C.green }); }
    const bn = S.bounty; if (bn && bn.mon === id && RULES[bn.rule].ok({ turns: B.turns, lost: B.lost, max: B.p.max, used: B.used })) { S.gold += bn.gold; S.xp += xp; S.bounties = (S.bounties || 0) + 1; track('bounty', { beast: id, rule: bn.rule }); S.bounty = newBounty(S.pages, id); lines.push({ icon: 'book', t: `Bounty claimed! +${bn.gold} gold`, col: C.gold }); } else if (bn && bn.mon === id) lines.push({ icon: 'book', t: `No bounty: beat it ${RULES[bn.rule].t}.`, col: C.dim });
    while (S.xp >= xpFor(S.lv)) { S.xp -= xpFor(S.lv); S.lv++; track('level_up', { level: S.lv }); const s = st(); S.hp = s.max; S.mp = s.mpMax; lines.push({ icon: 'edge', t: `Level ${S.lv}! Stronger, and fully healed.`, col: C.gold }); }
    if (d.boss && !S.bosses[a]) { S.bosses[a] = 1; track('area_cleared', { area: AREAS[a], level: S.lv }); S.open = Math.max(S.open, Math.min(4, a + 1)); if (a === 0) { S.tools.push('frost'); lines.push({ icon: 'frost', t: 'You learn FROST magic!', col: C.blue }); } if (a === 1) { S.tools.push('spark'); lines.push({ icon: 'spark', t: 'You learn SPARK magic!', col: C.gold }); } if (a === 2) { S.up.vial++; S.mp++; lines.push({ icon: 'vial', t: 'Blood-red vial: +1 max mana', col: C.blue }); } if (a === 3) { S.up.edge++; lines.push({ icon: 'edge', t: 'Mirror steel: you hit harder', col: C.txt }); } if (a < 4) lines.push({ icon: 'book', t: `The way to ${AREAS[a + 1]} is open.` }); }
    if (!V.calm) V.hp = 0; sfx('win'); const end = id === 'dragon';
    if (d.boss && nightmare(V.ent) && !S.darkBosses?.[id]) { (S.darkBosses ||= {})[id] = 1; const n = Object.keys(S.darkBosses).length; lines.push({ icon: 'seal', t: n === 5 ? 'All five bosses beaten on Nightmare! There is no greater hunter.' : `Nightmare bosses beaten: ${n} of 5`, col: C.red }); track('nightmare_boss', { beast: id, total: n }); }
    V.result = 1; ask(V.ent.type === 'gate' ? `${d.name} falls!` : V.calm ? d.moon ? 'You are worthy' : 'A friend made!' : 'Victory!', lines, [['Continue', () => { if (end && !S.won) { S.won = true; scene = 'ending'; track('ending', { level: S.lv, total: allMastered() }); } else scene = 'map'; save(); }, { gold: 1 }], ['Read its page', () => { scene = 'map'; save(); openJournal(id); }]], { stamp: gr, at: time });
  } else if (B.over === 'lost') {
    const g = Math.round(S.gold * .25), s = st(); S.gold -= g; S.hp = s.max; S.mp = s.mpMax; sfx('lose'); V.result = 1; const go = () => { me.x = CAMP[0]; me.y = CAMP[1]; me.path = []; scene = 'map'; save(); };
    // Losing always teaches something: the next clue you have not seen.
    const pg = page(id), hint = d.facts.find(q => !pg.facts[q[0]]); if (hint) pg.facts[hint[0]] = 1;
    S.rival = newRival(S.rival, id, a); ask('You were beaten', [`You wake up at camp, ${g} gold lighter.`, { icon: 'blade', t: `They call it ${rivalName(id)} now. Beat it for ${S.rival.gold} gold.`, col: '#ff8a8a' }, hint ? { icon: 'study', t: `Nursing your bruises, you wonder: "${hint[1]}"`, col: C.gold } : { t: 'But you keep everything you learned.', col: C.green }], [['Try again', () => { go(); track('retry', { beast: id, level: S.lv }); startBattle(id, V.ent); }, { gold: 1 }], ['Back to camp', go], ['Read its page', () => { go(); openJournal(id); }]]);
  } else { V.result = 1; if (B.over === 'fled') { if (V.ent.type === 'mon') { S.killed[a + '.' + V.ent.id] = 1; V.ent.gone = 1; } ask('It got away', ['Along with whatever it took. Next time, do not let it run.'], [['Continue', () => { scene = 'map'; save(); }]]); } }
  save();
}
function stunText() { const p = B.pose; return B.m.st.pile ? 'A heap of bones. The eyes still glow.' : { frozen: 'It is frozen in place.', stone: 'It is a statue, for now.', bow: 'He is still bowing. Strike now!', kneel: 'It kneels, head bowed. Strike now!', salute: 'He holds his salute, waiting.', muddle: 'Its eyes are crossed. Strike now!', sulk: 'He has to stand still. Those are the rules!', brawl: 'The heads are punching each other. Join in!', tumble: 'She is stuck upside down. Strike now!', belly: 'It lies belly up, legs waving.', tongue: 'Its tongue hangs out, undefended.', solid: 'It is solid! Strike!', flat: 'It is a helpless puddle.', live: 'It is flesh and blood. Strike!' }[p] || 'It is stunned. Strike now!'; }
function drawBattle() {
  const a = V.ent.land ?? MON[B.id].area, sh = H - 122, gy = gyOf(), f = (time * 5 | 0) % 4, d = MON[B.id], p = B.p;
  const jx = V.shake ? (Math.random() - .5) * V.shake * 16 | 0 : 0, jy = V.shake ? (Math.random() - .5) * V.shake * 12 | 0 : 0;
  ctx.save(); ctx.translate(jx, jy); if (V.zoom > 0) { const z = 1 + .2 * V.zoom * V.zoom, zx = mx(), zy = gy - 50; ctx.translate(zx, zy); ctx.scale(z, z); ctx.translate(-zx, -zy); } ctx.drawImage(V.ent.type === 'mon' && moon() ? memo(bgCache, 'bn' + a, () => moonlit(backdrop(a, W, sh, gy))) : memo(bgCache, 'b' + a, () => backdrop(a, W, sh, gy)), 0, 0);
  for (let i = 0; i < 14; i++) { const X = ((hash(i, 1) * W + Math.sin(time + i) * 14) % W + W) % W, Y = ((hash(i, 2) * sh + time * (a === 3 ? 26 : a === 4 ? -20 : 5)) % sh + sh) % sh; ctx.fillStyle = themeFx(a); if (a === 3 || Math.sin(time * 2 + i * 2) > .1) ctx.fillRect(X | 0, Y | 0, 1 + (i % 4 === 0), 1 + (i % 4 === 0)); }
  const slide = V.intro * V.intro * 120, lg = V.lunge ? Math.sin(V.lunge / .34 * PI) * 34 : 0, kn = V.flash && V.knock > 1 ? 6 : 0, x = W - 150 + slide - lg + kn, shade = (cx, w) => { ctx.fillStyle = 'rgba(14,6,22,.42)'; ctx.fillRect(cx - w / 2 | 0, gy - 2, w, 5); ctx.fillRect(cx - w / 2 + 6 | 0, gy - 4, w - 12, 9); };
  if (!V.die || V.die > DIE / 2) shade(x + 78, 100);
  if (!(V.result && B.over === 'won')) { const img = monster(B.id, V.pose, f, V.st, (V.flash > .02 && (V.flash * 30 | 0) % 2) || V.die > DIE - .12 && !V.calm ? 'w' : V.ent.gold ? 'g' : '');
    if (V.calm) ctx.drawImage(img, Math.round(x + (1 - Math.min(1, V.die / DIE)) * 170), gy - 122 - Math.abs(Math.sin(V.die * 14)) * 4); else if (V.die) { // crumble away from the top, row by row
      const k = 1 - V.die / DIE; for (let r = 0; r < 132; r += 2) { const q = clamp(k * 2.1 - r / 132 + (hash(r, 5) - .5) * .25, 0, 1); if (q < 1) { ctx.globalAlpha = 1 - q; ctx.drawImage(img, 0, r, 144, 2, Math.round(x + (hash(r, 9) - .5) * q * 46), gy - 122 + r - q * 12 | 0, 144, 2); } } ctx.globalAlpha = 1;
    } else ctx.drawImage(img, Math.round(x), gy - 124 + 2); }
  const hx = -slide + (V.hero === 'slash' || V.hero === 'smash' ? 40 : V.hero === 'dodge' ? -4 : V.hero === 'hurt' ? -5 : 0), hy = gy + 16; ctx.fillStyle = 'rgba(14,6,22,.42)'; ctx.fillRect(hx + 18 | 0, hy - 3, 42, 5);
  if (S.pal) { // your pal stands by, hops when you win, and leaps at the beast when called
    const k = V.pal ? Math.sin((1 - V.pal / .6) * PI) : 0, won = V.result && B.over === 'won', px0 = hx * (k ? 0 : 1) + 44 - slide + k * (W - 170), py0 = hy + 6 - 43 - k * 46 - (won ? Math.abs(Math.sin(time * 9)) * 8 : 0);
    ctx.fillStyle = 'rgba(14,6,22,.42)'; ctx.fillRect(px0 + 12 | 0, hy + 3, 26, 4); ctx.save(); ctx.translate(Math.round(px0) + 50, Math.round(py0)); ctx.scale(-1, 1); ctx.drawImage(monster(S.pal, 'idle', f, MON[S.pal].init || {}, 's'), 0, 0); ctx.restore();
  }
  if (!(V.hflash && (V.hflash * 30 | 0) % 2)) ctx.drawImage(heroSpr(V.hero, f, V.stoned), Math.round(hx), hy - 74);
  if (V.shot) { const t = Math.min(1, V.shot.t / .26), k = V.shot.k, X = 66 + (mx() - 66) * t, Y = hy - 46 + (gy - 60 - hy + 46) * t - Math.sin(t * PI) * 10; if (k === 'bow') { ctx.fillStyle = '#f0e0b0'; ctx.fillRect(X - 14 | 0, Y | 0, 14, 2); ctx.fillStyle = '#c8d8e8'; ctx.fillRect(X | 0, Y - 1 | 0, 4, 4); } else if (k === 'spark') { let yy = Y; for (let i = 0; i < X - 66; i += 4) { const n = hy - 46 + (gy - 60 - hy + 46) * (i / (mx() - 66)) + (Math.random() - .5) * 14; ctx.fillStyle = i & 4 ? '#ffffff' : '#fff06a'; ctx.fillRect(66 + i, Math.min(yy, n) | 0, 3, Math.abs(yy - n) + 2 | 0); yy = n; } } else ctx.drawImage(icons[k], X - 12 | 0, Y - 12 | 0); if (Math.random() < .7) V.sparks.push({ x: X, y: Y, vx: -20, vy: -10, t: .3, col: COLS[k], s: 2 }); }
  if (V.fx) { const z = Math.round(80 * V.fx.z); ctx.drawImage(memo(props, 'hit' + V.fx.k + (V.fx.t / .085 | 0), () => hitCanvas(V.fx.k, Math.min(3, V.fx.t / .085 | 0))), Math.round(mx() - z / 2), Math.round(gy - 58 - z / 2), z, z); }
  for (const s of V.sparks) { ctx.fillStyle = s.col; ctx.fillRect(s.x | 0, s.y | 0, s.s, s.s); }
  // low health: the edges of the screen pulse red
  if (V.php > 0 && V.php < p.max * .25 && !V.result) { const k = .5 + .5 * Math.sin(time * 6); ctx.fillStyle = '#e02840'; for (let i = 0; i < 4; i++) { ctx.globalAlpha = (.12 + .3 * k) * (1 - i / 4); const q = i * 3; ctx.fillRect(q, q, W - q * 2, 3); ctx.fillRect(q, sh - q - 3, W - q * 2, 3); ctx.fillRect(q, q + 3, 3, sh - q * 2 - 6); ctx.fillRect(W - q - 3, q + 3, 3, sh - q * 2 - 6); } ctx.globalAlpha = 1; }
  V.nums.forEach((n, i) => text(ctx, n.s, clamp(n.x, 30, W - 34), n.y - Math.min(n.t * 60, 22) , n.col, { align: 'c', z: n.z + (n.t < .07 && n.z > 1 ? 1 : 0) }));
  ctx.restore();
  if (V.flare) { const k = V.flare / .5; ctx.globalAlpha = k * .55; ctx.fillStyle = '#1a0a28'; ctx.fillRect(0, 0, W, sh); ctx.globalAlpha = k; ctx.fillStyle = C.gold; for (let i = 0; i < 22; i++) { const y = hash(i, 7) * sh | 0, l = 30 + hash(i, 8) * 70; ctx.fillRect(((hash(i, 9) * W + (1 - k) * 420) % (W + 100)) - 100 | 0, y, l, 1 + i % 2); } ctx.globalAlpha = 1; }
  // boss entrance: a name card sweeps across the middle
  if (V.card > 0) { const t = 2.2 - V.card, k = clamp(Math.min(t * 4, V.card * 4), 0, 1), y = sh * .3 | 0, hh = Math.round(23 * k), dx = (1 - clamp(t * 3, 0, 1)) * W; ctx.fillStyle = 'rgba(20,6,16,.86)'; ctx.fillRect(0, y - hh, W, hh * 2); ctx.fillStyle = C.red; ctx.fillRect(0, y - hh, W, 2); ctx.fillRect(0, y + hh - 2, W, 2); if (k > .9) { text(ctx, d.name, W / 2 + dx, y - 14, C.gold, { align: 'c', z: textWidth(d.name, 2) < W - 8 ? 2 : 1 }); text(ctx, `Ruler of ${AREAS[a]}`, W / 2 - dx, y + 8, C.txt, { align: 'c' }); } }
  // monster plate
  box(2, 2, W - 60, 24); text(ctx, isRival() && textWidth(rivalName(B.id)) < W - 76 ? rivalName(B.id) : (V.ent.gold ? 'Gilded ' : '') + d.name, 8, 6, isRival() ? '#ff8a8a' : V.ent.gold ? C.gold : C.txt); bar(8, 17, W - 74, 4, V.hp / B.m.max, V.hp / B.m.max < .3 ? C.red : C.green, '#2a1a2c'); if (page(B.id).done && !V.ent.gold && !isRival()) text(ctx, 'mastered', W - 66, 6, C.green, { align: 'r' });
  if (TRAITS[V.ent.trait]) { const R = TRAITS[V.ent.trait], w = textWidth(R.n) + 10; box(2, 27, w, 13, C.panel, R.col); text(ctx, R.n, 7, 30, R.col); hot(2, 27, w + 10, 18, () => { if (V.ready) { V.msg = `${R.n}: ${R.t}`; V.col = R.col; } }); }
  button(W - 56, 2, 26, 26, '', () => { if (V.ready) openJournal(B.id, 1); }, { icon: 'book' }); button(W - 29, 2, 27, 26, 'Run', () => { if (!V.ready) return; if (V.ent.type === 'arena') { ask('No running here', ['The arena gates are shut until the fight is over.']); return; } if (V.ent.type === 'daily') { ask('Leave the hunt?', ['You can try again any time today.'], [['Leave', () => { trackFight('ran'); Object.assign(S, dailyKit); dailyLeave(); }], ['Stay and fight']]); return; } ask('Run away?', ['It will get one free hit in.'], [['Run', flee], ['Stay and fight']]); }, {});
  // message panel
  const py = sh, mv = d.moves[B.m.move], known = page(B.id).tells[B.m.move]; let say = [];
  if (V.ready && !V.msg) { const s = B.m.stun > 0 || B.m.st.pile ? [stunText(), '', 1] : V.ent.twist === 'fog' ? ['Something moves in the fog...', 'Read its pose.', 0] : [mv.tell, known ? mv.means : Object.values(S.pages).reduce((n, p) => n + p.kills, 0) < 3 ? 'Not sure? Study it.' : 'What will it do?', known]; say = [...wrap(s[0], W - 16).map(l => [l]), ...wrap(s[1], W - 16).map(l => [l, s[2] ? C.gold : '#7a6e90'])]; } else if (V.msg) say = wrap(V.msg, W - 16).map(l => [l, V.col]);
  const top = py - Math.max(0, say.length - 3) * 10; box(0, top, W, H - top); hot(0, 0, W, py + 46, () => { if (!V.ready) V.t = Math.min(V.t, .02); }); // grows upward for long hints
  say.forEach((l, i) => text(ctx, l[0], 8, top + 6 + i * 10, l[1]));
  if (V.ready && V.msg) hot(0, 0, W, py + 46, () => { V.msg = ''; });
  drawInstinct(top);
  const by = py + 38; text(ctx, 'HP', 8, by - 1, C.red); bar(22, by, 64, 5, V.php / p.max, V.php / p.max < .3 ? '#ff3040' : C.red); text(ctx, `${V.php}/${p.max}`, 91, by - 1); pips(W - 6 - p.mpMax * 9, by - 1, V.mp, p.mpMax); if (p.poison && V.ready) text(ctx, 'poison', W - 10 - p.mpMax * 9, by - 1, C.green, { align: 'r' });
  const cols = ['blade', 'hammer', 'bow', 'fire', 'frost', 'spark', 'guard', 'dodge', 'study', 'potion'], bw = (W - 4) / 5 | 0;
  cols.forEach((k, i) => { const own = !TOOLS[k] || p.tools.includes(k), off = !V.ready || !B.can(k), X = 2 + (i % 5) * bw, Y = py + 50 + (i / 5 | 0) * 35; button(X, Y, bw, 35, !own ? '? ? ?' : p.locks[k] && V.ready ? 'stuck' : k === 'potion' ? 'Drink ' + p.potions : TOOLS[k] ? TOOLS[k].n : k[0].toUpperCase() + k.slice(1), () => doAct(k), { icon: own ? k : 'lock', off }); if (TOOLS[k]?.mp && own) { ctx.fillStyle = C.blue; ctx.fillRect(X + bw - 8, Y + 4, 4, 4); } if (own && TOOLS[k]) for (let n = rankOf(S.skill, k); n > 0; n--) { ctx.fillStyle = C.ink; ctx.fillRect(X + bw - 8, Y + 5 + n * 5, 4, 4); ctx.fillStyle = C.gold; ctx.fillRect(X + bw - 7, Y + 6 + n * 5, 2, 2); }
    // what your journal says about this attack: up = has hit a weak point, down = only weak hits so far, cross = nothing or heals
    const r = own && TOOLS[k] ? page(B.id).tools[k] : undefined; if (r !== undefined && r !== 2) { const art = r === 3 ? ['..#..', '.###.', '##.##', '#...#', '.....'] : r === 1 ? ['.....', '#...#', '##.##', '.###.', '..#..'] : ['#...#', '.#.#.', '..#..', '.#.#.', '#...#']; ctx.globalAlpha = off ? .45 : 1; ctx.fillStyle = C.ink; ctx.fillRect(X + 3, Y + 3, 7, 7); ctx.fillStyle = r === 3 ? C.green : r === 1 ? C.dim : C.red; art.forEach((l, j) => [...l].forEach((c, n) => c === '#' && ctx.fillRect(X + 4 + n, Y + 4 + j, 1, 1))); ctx.globalAlpha = 1; } });
}
/** Three gems above the panel. When all are lit they become the button that spends them. */
function drawInstinct(top) {
  if (V.ready && B.can('instinct')) { const k = .5 + .5 * Math.sin(time * 7); button(4, top - 27, 92, 25, S.pal ? `Call ${PALS[S.pal].n}!` : 'INSTINCT!', () => doAct('instinct'), { gold: 1, col: k > .4 ? '#fff4b0' : C.gold }); if (Math.random() < .25) V.sparks.push({ x: 6 + Math.random() * 88, y: top - 24, vx: 0, vy: -50, t: .5, col: C.gold, s: 1 }); return; }
  for (let i = 0; i < INSTINCT; i++) { const on = i < V.ins, z = on && i === V.ins - 1 && V.pip > 0 ? 2 : 0, x = 10 + i * 12, y = top - 9; for (const [r, col] of [[5 + z, C.ink], [4 + z, on ? C.gold : '#3a2e4c'], [1, on ? '#fff4b0' : '#3a2e4c']]) { ctx.fillStyle = col; for (let q = -r; q <= r; q++) { const w = r - Math.abs(q); ctx.fillRect(x - w, y + q, w * 2 + 1, 1); } } }
}
function flee() {
  const mv = B.def.moves[B.m.move]; if (B.m.stun <= 0 && mv.k !== 'none' && !B.def.boss) B.p.hp = Math.max(1, B.p.hp - Math.round(B.m.atk)); takeBack(); digest(); trackFight('ran');
  const e = V.ent; scene = 'map'; sfx('dodge'); if (e.type === 'mon') { // step away so the fight does not restart at once
    const f = flood(map.cell, [Math.round(me.x), Math.round(me.y)], (x, y) => !!entAt(x, y)); const c = f.cells.find(k => Math.abs(k % MW - e.x) + Math.abs((k / MW | 0) - e.y) > 2.5); if (c !== undefined) { me.x = c % MW; me.y = c / MW | 0; } e.wait = 4; e.tx = Math.round(e.x); e.ty = Math.round(e.y); } me.path = []; save();
}

// ---------- title and ending ----------
function bigText(s, y, z, col) { text(ctx, s, W / 2, y, '#5a1428', { align: 'c', z, sh: null }); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 2], [1, 2], [-1, 2]]) text(ctx, s, W / 2 + a, y + b, C.ink, { align: 'c', z, sh: null }); text(ctx, s, W / 2, y + 1, '#a8501c', { align: 'c', z, sh: null }); text(ctx, s, W / 2, y, col, { align: 'c', z, sh: null }); }
function drawTitle() {
  const gy = Math.round(H * .66), f = (time * 4 | 0) % 4; ctx.drawImage(memo(bgCache, 'title', () => backdrop(4, W, H, gy)), 0, 0);
  ctx.drawImage(monster('dragon', time % 7 > 5 ? 'breathR' : 'idle', f), W - 150, gy - 122); ctx.drawImage(heroSpr('idle', f), 2, gy - 56);
  for (let i = 0; i < 20; i++) { ctx.fillStyle = '#ff9a3c'; ctx.fillRect((hash(i, 1) * W + Math.sin(time + i) * 10) | 0, ((hash(i, 2) * H - time * 18) % H + H) % H | 0, 1 + i % 2, 1 + i % 2); }
  bigText('BEAST', H * .08 | 0, 5, '#ffd85a'); bigText('INTENTIONS', (H * .08 | 0) + 44, 3, '#ffb03c'); text(ctx, 'Know your monster. Then hit it.', W / 2, (H * .08 | 0) + 74, C.txt, { align: 'c' });
  const y = H - 96; button(24, y + 60, W - 48, 22, 'More games', () => { track('more_games'); location.href = '../'; }); if (S.started) { button(24, y, W - 48, 28, 'Continue   Lv ' + S.lv, () => { track('continue', { level: S.lv, area: AREAS[S.area], total: allMastered() }); enterArea(S.area, S.pos); }, { gold: 1 }); button(24, y + 32, W - 48, 24, 'New game', () => ask('Start again?', ['This wipes your journal and all progress.'], [['Keep my save', null, { gold: 1 }], ['Wipe and start again', newGame]])); } else button(24, y + 22, W - 48, 32, 'Begin the hunt', newGame, { gold: 1 });
}
function newGame() { const { muted, music, buzz, fast } = S; S = { ...fresh(), muted, music, buzz, fast }; S.started = true; track('new_game'); map = null; enterArea(0); ask('The Guild needs a new book', ['The old beast journal burned, along with its author.', 'Walk up to monsters, learn how each one works, and write it all down.', { t: 'Tap the ground to walk. Tap a beast to fight it.', col: C.gold }], [['Off I go', null, { gold: 1 }]]); }
function drawEnding() {
  const gy = Math.round(H * .6), f = (time * 4 | 0) % 4, n = IDS.filter(i => S.pages[i]?.done).length; ctx.drawImage(memo(bgCache, 'end', () => backdrop(0, W, H, gy)), 0, 0); ctx.drawImage(heroSpr('study', f), W / 2 - 40 | 0, gy - 50);
  bigText('THE END', H * .08 | 0, 4, '#ffd85a'); let y = (H * .08 | 0) + 44; for (const s of ['The last dragon is down, and the Guild has its book back.', 'Nightmare mode is now open: look under Travel at camp.', n === IDS.length ? 'Every page is complete. No hunter has ever managed that.' : `${n} of ${IDS.length} beasts mastered. The blank pages are waiting.`]) y += wrap(s, W - 30).reduce((h, l, i) => { text(ctx, l, W / 2, y + i * 11, C.txt, { align: 'c' }); return h + 11; }, 6);
  button(24, H - 44, W - 48, 30, 'Keep hunting', () => { scene = 'map'; }, { gold: 1 });
}

// ---------- screen changes ----------
let shown = null, fade = 0, banner = 0, bannerArea = -1; const snapCv = document.createElement('canvas');
/** Old screen breaks up into blocks to reveal the new one. Fights sweep in from the middle. */
function drawFade(dt) {
  const key = scene + (scene === 'map' ? S.area : '') + (scene === 'battle' ? B.id : '');
  if (key !== shown) { if (shown && snapCv.width === W) fade = 1; shown = key; }
  if (fade > 0) { const z = 18, k = 1 - fade; for (let y = 0; y < H; y += z) for (let x = 0; x < W; x += z) { const d = scene === 'battle' ? Math.hypot(x - W / 2, y - H / 2) / Math.hypot(W / 2, H / 2) : y / H, s = clamp((d * .6 + hash(x, y) * .25 + .25 - k * 1.15) * 5, 0, 1) * z; if (s > 1) { const o = (z - s) / 2; ctx.drawImage(snapCv, x + o, y + o, s, s, x + o, y + o, s, s); } } fade = Math.max(0, fade - dt * 2.6); }
  else { if (snapCv.width !== W || snapCv.height !== H) { snapCv.width = W; snapCv.height = H; } snapCv.getContext('2d').drawImage(cv, 0, 0); }
}
function drawBanner(dt) {
  if (banner <= 0 || scene !== 'map' || dialog) return; banner -= dt; const a = clamp(Math.min(2.6 - banner, banner) * 3, 0, 1), y = H * .2 | 0, n = areaMons(S.area).length;
  ctx.globalAlpha = a; ctx.fillStyle = 'rgba(16,8,26,.78)'; ctx.fillRect(0, y, W, 40); ctx.fillStyle = C.gold; ctx.fillRect(0, y, W, 1); ctx.fillRect(0, y + 39, W, 1); text(ctx, AREAS[S.area], W / 2, y + 7, C.gold, { align: 'c', z: 2 }); text(ctx, moon() ? 'Full moon! Gold beasts, and something rare.' : `${mastered(S.area)} of ${n} beasts mastered`, W / 2, y + 27, moon() ? '#b8c8ff' : C.txt, { align: 'c' }); ctx.globalAlpha = 1;
}

// ---------- loop and input ----------
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; time += dt;
  for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt; p.t -= dt; } parts = parts.filter(p => p.t > 0);
  music(document.hidden ? null : V && !V.result && (scene === 'battle' || J?.lock && scene === 'journal') ? { area: MON[B.id].area, fight: MON[B.id].boss ? 2 : 1 } : { area: scene === 'title' ? 4 : scene === 'ending' ? 0 : S.area, fight: 0 });
  if (scene === 'map') updateMap(dt); if (scene === 'battle') updateBattle(dt); if (scene === 'fish') updateFish(dt);
  ui = []; ({ title: drawTitle, map: drawMap, camp: drawCamp, charms: drawCharms, pals: drawPals, feats: drawFeats, journal: drawJournal, battle: drawBattle, fish: drawFish, ending: drawEnding })[scene](); drawBanner(dt); drawToast(dt); drawFade(dt); if (dialog) drawDialog();
  requestAnimationFrame(frame);
}
const at = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
const hit = p => { for (let i = ui.length - 1; i >= 0; i--) { const u = ui[i]; if (p.x >= u.x && p.x < u.x + u.w && p.y >= u.y && p.y < u.y + u.h) return u; } };
cv.addEventListener('pointerdown', e => { wake(); cv.setPointerCapture?.(e.pointerId); const p = at(e), u = hit(p); press = { ...p, u, t0: time, map: scene === 'map' && !dialog && u && !u.fn }; if (press.map) { const c = cam(), q = palAt(); if (q && Math.abs((p.x + c.x) / T - q.x - .5) < .6 && Math.abs((p.y + c.y) / T - q.y) < .9 && Math.hypot(q.x - me.x, q.y - me.y) > .4) { press.map = false; pet(); return; } sfx('tap'); walkTo(Math.floor((p.x + c.x) / T), Math.floor((p.y + c.y) / T)); } });
cv.addEventListener('pointermove', e => { if (press) Object.assign(press, at(e)); });
cv.addEventListener('pointerup', e => { if (!press) return; const p = at(e), a = press.u, u = hit(p); press = null; if (u && u.fn && a && a.x === u.x && a.y === u.y) u.fn(); });
cv.addEventListener('pointercancel', () => { press = null; });
addEventListener('keydown', e => {
  wake(); keys[e.key] = 1; if (e.repeat) return;
  if (dialog) { if (e.key === 'Enter' || e.key === ' ') { const b = dialog.btns[0]; if (dialog.title.startsWith('Choose')) return; dialog = null; b[1] && b[1](); e.preventDefault(); } return; }
  if (scene === 'battle') { const i = '1234567890'.indexOf(e.key); if (i >= 0) doAct(['blade', 'hammer', 'bow', 'fire', 'frost', 'spark', 'guard', 'dodge', 'study', 'potion'][i]); if (e.key === 'i') doAct('instinct'); if (e.key === ' ' || e.key === 'Enter') V.t = 0; } else if (e.key === 'j' && scene === 'map') openJournal(); else if (e.key === 'Escape' && ['journal', 'camp', 'charms', 'pals', 'feats'].includes(scene)) scene = scene === 'camp' || scene === 'feats' ? 'map' : scene === 'charms' || scene === 'pals' ? 'camp' : J.back;
});
addEventListener('keyup', e => { keys[e.key] = 0; });
addEventListener('blur', () => { for (const k in keys) keys[k] = 0; press = null; });
addEventListener('resize', resize);
document.addEventListener('visibilitychange', () => { if (document.hidden) music(null); if (document.hidden && scene === 'map') save(); });
resize(); requestAnimationFrame(frame);
// Only used by tests on localhost.
if (location.hostname === 'localhost') window.__bi = { get S() { return S; }, set S(v) { S = v; }, get B() { return B; }, get V() { return V; }, get map() { return map; }, get ui() { return ui; }, me, startBattle, enterArea, openJournal, doAct, walkTo, scene: v => { if (v) scene = v; return scene; }, close: () => { dialog = null; }, get dialog() { return dialog; } };
navigator.serviceWorker?.register('sw.js').catch(() => { /* no offline play here */ });
