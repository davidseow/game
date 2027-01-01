// Your save, your numbers, your gear and your purse. No drawing.
import { TIERS, RARITY, WEAPONS, SLOTS, AFFIX, UNIQUES, OUTFITS, TREES, MERCHANTS, PAY, BREWS, RELICS, FOES, LANDS, PETS, PET_AT, TWISTS, FUND, OUTLAWS, BOUNTY, ELITES, SETS, ORDER } from './data.js';
export const KEY = 'climb-and-punishment.save';
const rnd = Math.random, pick = a => a[rnd() * a.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** Curves that everything hangs on: damage a fair weapon does, health a hero has, and damage a foe does, all by level. */
export const power = l => 6 + 2.1 * l + .055 * l * l, vigour = l => 48 + 8 * l + .16 * l * l, menace = l => 1.25 * (7 + 1.75 * l + .034 * l * l) * (1 + .065 * Math.max(0, l - 2)), xpNeed = l => Math.round(16 + 12 * l ** 1.6);
export const foeHp = l => power(l) * 3.5 * (1 + .18 * Math.max(0, l - 3)), foeXp = l => 5 + 2.3 * l ** 1.2, coin = l => 2 + .9 * l + .02 * l * l;

export const fresh = () => ({
  v: 1, lv: 1, xp: 0, pts: 0, skillPts: 0, stats: { might: 0, nimble: 0, wit: 0, grit: 0, luck: 0 }, skills: {}, mastery: {},
  gold: 0, ore: 0, stash: [], sack: [], sackGold: 0, nerve: 1, gear: {}, relics: [], flasks: 3, brews: {}, grave: null,
  day: 1, camps: [], seen: [], opened: [], bosses: [], trip: { rooms: [], fires: [], kills: 0, t: 0 }, smashed: [], cuts: [], pieces: [],
  deals: {}, reads: {}, tried: {}, stock: {}, hand: {}, beasts: {}, found: [], feats: [], jobs: null, jobStreak: 0,
  n: { kills: 0, sold: 0, falls: 0, bestNerve: 1, bestHaul: 0, elites: 0, bestPlus: 0, jobs: 0, wins: 0, earned: 0, trips: 0, time: 0, splits: 0, steals: 0 }, retrial: 0, tips: {}, next: 1, at: null, hard: 'fair', born: Date.now(),
});
export let S = fresh();
export const setS = s => { S = { ...fresh(), ...s, n: { ...fresh().n, ...s.n }, stats: { ...fresh().stats, ...s.stats } }; return S; };

// --- gear ---
const tierFor = l => clamp(Math.floor((l - 1) / 6), 0, TIERS.length - 1);
export function rollRarity(luck = 0, floor = 0) {
  const w = RARITY.map((r, i) => i < floor ? 0 : r.w * (i ? (1 + luck / 100) ** (i * .75) : 1)); let k = rnd() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < w.length; i++) { k -= w[i]; if (k <= 0) return i; } return floor;
}
export function makeItem(l, o = {}) {
  // Luck leans your way: a weapon that is falling behind is likelier to drop, and about half of weapons are the type you use.
  l = Math.max(1, Math.round(l)); const mine = S.gear?.weapon, old = mine && l - mine.l >= 5 && !o.s && rnd() < .3, s = o.s || (old ? 'weapon' : pick(['weapon', 'weapon', 'weapon', 'shield', 'head', 'body', 'feet', 'ring', 'charm'])), c = s === 'weapon' ? o.c || (mine && (old || rnd() < .4) ? mine.c : pick(Object.keys(WEAPONS))) : undefined;
  const r = o.r ?? rollRarity(o.luck), it = { id: S.next++, s, l, r, p: 0, a: {} }; if (c) it.c = c;
  const names = Object.keys(AFFIX).filter(k => !AFFIX[k].w || s === 'weapon'), n = RARITY[r].n + (s === 'ring' || s === 'charm' ? 1 : 0);
  for (let i = 0; i < n; i++) { const k = names.splice(rnd() * names.length | 0, 1)[0], A = AFFIX[k]; it.a[k] = Math.max(1, Math.round(A.v * (.55 + rnd() * .45) * (.8 + r * .16) * (A.g ? 1 + l / 22 : 1))); }
  return it;
}
export function makeUnique(u, l) { const U = UNIQUES[u], it = { id: S.next++, s: U.s, l: Math.max(1, Math.round(l)), r: 4, p: 0, u, a: {} }; if (U.c) it.c = U.c; for (const k in U.a) it.a[k] = Math.round(U.a[k] * (AFFIX[k].g ? .7 + l / 40 : 1)); return it; }
/** What can still turn up: anything new first, then anything you sold or melted. */
export const owns = u => [...Object.values(S.gear), ...S.stash, ...S.sack, ...(S.grave?.items || [])].some(i => i?.u === u);
export const unfound = () => { const all = Object.keys(UNIQUES), fresh = all.filter(u => !S.found.includes(u) && u !== 'gavel' && u !== 'scone'); return fresh.length ? fresh : all.filter(u => !owns(u) && S.found.includes(u)); };
export const renewCost = it => ({ gold: Math.round(Math.max(40, (valueOf({ ...it, l: S.lv }) - valueOf(it)) * 1.1)), ore: 4 + (S.lv / 5 | 0) }), canRenew = it => it.u && S.lv >= it.l + 3;
/** Bring a one-of-a-kind thing up to your own level, keeping its plusses. */
export function renew(it) { const c = renewCost(it); if (!canRenew(it) || S.gold < c.gold || S.ore < c.ore) return false; S.gold -= c.gold; S.ore -= c.ore; const q = makeUnique(it.u, S.lv); S.next--; it.l = q.l; it.a = q.a; return true; }
export const nameOf = it => it.u ? UNIQUES[it.u].name : `${TIERS[tierFor(it.l)].name} ${(it.c ? WEAPONS[it.c] : SLOTS[it.s]).forms[Math.min(2, it.r >> 1)]}`;
export const fullName = it => nameOf(it) + (it.p ? ` +${it.p}` : ''), tierOf = it => tierFor(it.l), colourOf = it => it.u ? UNIQUES[it.u].col : TIERS[tierFor(it.l)].c;
const plus = it => 1 + it.p * .07;
export const itemPower = it => it.c ? power(it.l) * WEAPONS[it.c].m * RARITY[it.r].m * plus(it) : 0, itemDef = it => SLOTS[it.s].def ? (5 + 1.5 * it.l) * SLOTS[it.s].def * RARITY[it.r].m * plus(it) : 0;
export const valueOf = it => Math.round((6 + 3.2 * it.l + .12 * it.l * it.l) * [1, 1.9, 3.8, 8, 20][it.r] * (1 + it.p * .22));
export const affixText = it => Object.entries(it.a).map(([k, v]) => AFFIX[k].t.replace('+#', v < 0 ? v : '+' + v).replace('#', v));
/** One number for "is this better?": what the item is worth to a hero built like you. */
export function score(it) {
  if (!it) return 0; const A = it.a, lv = 10 + S.lv, st = it.c ? WEAPONS[it.c].stat : bestStat(); let m = 1;
  for (const k in A) { const v = A[k]; m += k === st ? v * .035 : k === 'grit' ? v * .03 : ({ dmg: .01, crit: .012, critd: .003, hp: .009, def: .005, haste: .01, xp: .004, gold: .003, burn: .005, chill: .006, zap: .006, art: .003, thorn: .001, run: .004 }[k] || .008) * v; }
  return Math.round((it.c ? itemPower(it) / WEAPONS[it.c].m : itemDef(it) + (SLOTS[it.s].def ? 0 : lv * .8 * (1 + it.l / 60))) * m * 10) / 10;
}
const bestStat = () => S.gear.weapon ? WEAPONS[S.gear.weapon.c].stat : 'might';
export const slotFor = it => it.s, isBetter = it => !held(S.gear[it.s], it) && (it.s === 'weapon' ? (it.c === S.gear.weapon?.c || !S.gear.weapon) && score(it) > score(S.gear.weapon) * 1.02 : score(it) > score(S.gear[it.s]) * 1.02);
export const bag = () => atHome() ? S.stash : S.sack;
let home = true; export const atHome = () => home, setHome = v => { home = v; };
export function wear(it, slot = it.s) {
  for (const b of [S.sack, S.stash]) { const i = b.indexOf(it); if (i < 0) continue; const old = S.gear[slot]; b.splice(i, 1); if (old) b.splice(i, 0, old); S.gear[slot] = it; it.seen = 1; return true; } return false;
}
export function takeOff(slot) { const it = S.gear[slot]; if (!it || slot === 'weapon' || (!home && S.sack.length >= sackSize())) return false; delete S.gear[slot]; bag().push(it); return true; }
export const swapWeapon = () => { const a = S.gear.weapon, b = S.gear.weapon2; if (!b) return false; S.gear.weapon = b; S.gear.weapon2 = a; return true; };
export const sackSize = () => 16 + 4 * sk('sack') + (has('ticket') ? 8 : 0), STASH = 240;
export const forgeCost = it => ({ gold: Math.round((full('M') ? .8 : 1) * (14 + valueOf({ ...it, p: 0, r: Math.min(2, it.r) }) * .55) * (1 + it.p * .6)), ore: 1 + it.p + (it.l / 9 | 0) });
export function forge(it) { const c = forgeCost(it); if (it.p >= 10 || S.gold < c.gold || S.ore < c.ore) return false; S.gold -= c.gold; S.ore -= c.ore; it.p++; S.n.bestPlus = Math.max(S.n.bestPlus, it.p); return true; }
export const oreFrom = it => 1 + it.r * 2 + (it.l / 8 | 0) + it.p;
export function melt(it) { const b = bag(), i = b.indexOf(it); if (i < 0 || it.lock) return 0; b.splice(i, 1); const n = oreFrom(it); S.ore += n; return n; }

// --- you ---
export const sk = k => S.skills[k] || 0, treePts = t => Object.keys(TREES[t].skills).reduce((a, k) => a + sk(k), 0);
export const treeOf = k => Object.keys(TREES).find(t => TREES[t].skills[k]), rowNeed = (t, k) => (Object.keys(TREES[t].skills).indexOf(k) >> 1) * 4;
export const canLearn = k => { const t = treeOf(k); return S.skillPts > 0 && sk(k) < TREES[t].skills[k].max && treePts(t) >= rowNeed(t, k); };
export const learn = k => { if (!canLearn(k)) return false; S.skills[k] = sk(k) + 1; S.skillPts--; return true; };
export const respecCost = () => 25 * S.lv;
export function respec() { const c = respecCost(); if (S.gold < c) return false; S.gold -= c; for (const k in S.stats) { S.pts += S.stats[k]; S.stats[k] = 0; } for (const k in S.skills) S.skillPts += S.skills[k]; S.skills = {}; return true; }
export const masteryNeed = l => Math.round(12 * l ** 1.6), masteryOf = c => S.mastery[c] || { l: 1, x: 0 };
export function practise(c) { const m = S.mastery[c] = masteryOf(c); if (m.l >= 20) return 0; if (++m.x >= masteryNeed(m.l)) { m.x = 0; m.l++; return m.l; } return 0; }
/** Outfits you have on in full, and how far along any other is. */
export const wearing = u => Object.values(S.gear).some(i => i?.u === u), outfitOn = o => o.of.every(wearing), outfits = () => Object.values(OUTFITS).filter(outfitOn), outfitsOf = u => Object.values(OUTFITS).filter(o => o.of.includes(u));
const held = (it, k) => it?.u && score(k) < score(it) * 1.35 && outfitsOf(it.u).some(outfitOn); // never talk you out of a full outfit for a small gain
export function sum() {
  const a = {}; for (const k in AFFIX) a[k] = 0; let def = 0; for (const s in S.gear) { const it = S.gear[s]; if (!it || s === 'weapon2') continue; for (const k in it.a) a[k] += it.a[k]; def += itemDef(it); }
  for (const o of outfits()) for (const k in o.a) a[k] += o.a[k];
  const st = {}; for (const k in S.stats) st[k] = S.stats[k] + a[k]; if (S.brews.luck) st.luck += 15; const W = S.gear.weapon, w = W ? WEAPONS[W.c] : WEAPONS.sword, mas = masteryOf(W?.c || 'sword').l, pre = S.retrial * .05;
  const hp = Math.round(vigour(S.lv) * (1 + st.grit * .03 + a.hp / 100 + sk('thick') * .06 + pre) * (S.hard === 'gentle' ? 1.5 : 1) * (twist() === 'glass' ? .67 : 1) * (built('garden') ? 1.08 : 1) * (full('F') ? 1.1 : 1));
  const dmg = (W ? itemPower(W) : 4) * (1 + st[w.stat] * .04) * (1 + (a.dmg + sk('fist') * 5 + (mas - 1) * 2) / 100 + pre + (S.brews.might ? .15 : 0)) * (twist() === 'glass' ? 2 : 1) * (full('E') ? 1.1 : 1);
  return { a, st, w, W, hp, dmg, mas, def: def * (1 + a.def / 100 + st.grit * .01), crit: .04 + (w.crit || 0) + a.crit / 100 + st.nimble * .003 + sk('crit') * .02 + (mas >= 10 ? .05 : 0), critd: 1.7 + a.critd / 100,
    rate: w.rate / (1 + a.haste / 100 + sk('hands') * .04), run: 1 + a.run / 100 + sk('legs') * .03, art: (1 + a.art / 100 + st.wit * .02 + sk('artful') * .08) * (mas >= 5 ? 1.15 : 1),
    gold: (twist() === 'money' ? 1 : 0) + (built('statue') ? .12 : 0) + (full('H') ? .15 : 0) + 1 + (S.pet === 'hog' ? petV() / 100 : 0) + a.gold / 100 + st.luck * .015 + sk('pockets') * .08, find: st.luck * 2 + sk('eye') * 8 + (full('L') ? 25 : 0), xp: 1 + (built('lamps') ? .06 : 0) + (full('K') ? .1 : 0) + a.xp / 100 + sk('study') * .05 + pre, flasks: twist() === 'dry' ? 0 : 3 + built('well') + full('W') + sk('flask') + (S.brews.flask || 0), brew: .4 + sk('brew') * .06, spirit: 100 };
}
/** Defence counts for less the stronger the foe is. */
export const soften = (dmg, def, lv) => Math.max(1, dmg * (1 - def / (def + 30 + 7.5 * lv)) * (1 - sk('shrug') * .04) * (S.brews.hide ? .85 : 1) * (S.hard === 'gentle' ? .6 : 1));
export function gainXp(n) { S.xp = (S.xp || 0) + Math.round(n || 0); let up = 0; while (S.lv < 99 && S.xp >= xpNeed(S.lv)) { S.xp -= xpNeed(S.lv); S.lv++; S.pts += 3; S.skillPts++; up++; } return up; }

// --- bank or climb ---
export const MAXNERVE = 5;
export const addNerve = n => { if (twist() === 'steel') n *= 2; S.nerve = Math.min(MAXNERVE, Math.round((S.nerve + n * (1 + sk('nerve') * .1)) * 100) / 100); };
export const sackWorth = () => Math.round(S.sackGold * S.nerve);
/** Insurance: half your gold home now, without your nerve. Once a climb, so it is a real decision. */
export const canPigeon = () => !S.daily && !S.trip.pigeon && S.sackGold >= 20;
export function pigeon() { if (!canPigeon()) return 0; const g = S.sackGold >> 1; S.sackGold -= g; S.gold += g; S.n.earned += g; S.trip.pigeon = 1; return g; }
export function bankSack() {
  const worth = sackWorth(), out = { gold: worth, raw: S.sackGold, items: S.sack.length, nerve: S.nerve, list: [...S.sack] }; S.gold += worth; S.n.earned += worth; S.n.bestHaul = Math.max(S.n.bestHaul, worth); if (worth > 0) S.n.bestNerve = Math.max(S.n.bestNerve, S.nerve);
  while (S.stash.length + S.sack.length > STASH && S.sack.length) S.gold += valueOf(S.sack.pop()) >> 1; S.stash.push(...S.sack); S.sack = []; S.sackGold = 0; endTrip(); S.n.trips++; return out;
}
export const built = k => !!S.fund?.includes(k);
export function build(k) { if (built(k) || S.gold < FUND[k].cost) return false; S.gold -= FUND[k].cost; (S.fund ||= []).push(k); return true; }
/** How many pieces of a land's hidden treasure you have, and whether that is all of them. */
export const piecesOf = L => S.pieces.filter(p => p[0] === L).length, full = L => piecesOf(L) === 5;
function endTrip() { S.nerve = 1 + (built('bell') ? .15 : 0) + (full('S') ? .25 : 0); S.trip = { rooms: [], fires: [], kills: 0, t: 0 }; S.brews = {}; S.day++; S.hand = {}; S.stock = {}; S.flasks = sum().flasks; home = true; }
/** You fell. Some is kept, the rest waits where you dropped it, until you fall again. */
export function fall(x, y, room) {
  const keep = Math.min(.9, sk('bail') * .1 + (S.brews.bond ? .5 : 0) + (S.lv < 4 ? .5 : 0) + (has('parole') ? .5 : 0) + (full('D') ? .25 : 0)), gold = Math.round(S.sackGold * keep), n = Math.round(S.sack.length * keep);
  const sorted = [...S.sack].sort((a, b) => valueOf(b) - valueOf(a)), kept = sorted.slice(0, n), lost = sorted.slice(n), out = { kept: gold, lostGold: S.sackGold - gold, keptItems: n, lostItems: lost.length, nerve: S.nerve, hadGrave: !!S.grave };
  S.grave = out.lostGold || lost.length ? { x, y, room, gold: out.lostGold, items: lost } : null; S.gold += gold; S.stash.push(...kept); S.sack = []; S.sackGold = 0; S.n.falls++; endTrip(); return out;
}

// --- merchants ---
/** What a merchant will do today, given every past deal. Each past deal is two letters: you, then them. */
export function strategy(nature, past) {
  const last = past.at(-1); if (nature === 'shark') return 'C'; if (!last) return 'F';
  if (nature === 'copy') return last[0]; if (nature === 'grudge') return past.some(d => d[0] === 'C') ? 'C' : 'F';
  if (nature === 'saint') return last[0] === 'C' && past.at(-2)?.[0] === 'C' ? 'C' : 'F';
  return last[0] === 'F' ? last[1] : last[1] === 'F' ? 'C' : 'F'; // habit: happy if you were fair, so repeat; unhappy if you cheated, so change
}
const pastOf = m => S.deals[m] || (S.deals[m] = []);
export function shake(m, you) { const M = MERCHANTS[m], them = strategy(M.nature, pastOf(m)), d = you + them; pastOf(m).push(d); if (pastOf(m).length > 60) pastOf(m).shift(); S.hand[m] = d; return d; }
/** Dolores forgives a public apology. It costs more each time. */
export const sorryCost = m => 60 * S.lv * (1 + (S.tried['sorry' + m] || 0)); export function sayLovelySorry(m) { const c = sorryCost(m); if (S.gold < c) return false; S.gold -= c; S.tried['sorry' + m] = (S.tried['sorry' + m] || 0) + 1; S.deals[m] = []; return true; }
const haggle = m => (S.reads[m] ? .1 : 0) + sk('silver') * .03;
export const sellPrice = (it, m) => Math.max(1, Math.round(valueOf(it) * PAY[S.hand[m] || 'FF'] * (1 + haggle(m)) * (m === 'slick' ? 1.25 : 1) * (built('bunting') ? 1.08 : 1) * (full('R') ? 1.1 : 1)));
export const buyPrice = (base, m) => Math.max(1, Math.round(base * ({ FF: 1, CF: .74, FC: 1.45, CC: 1.25 }[S.hand[m] || 'FF']) * (1 - haggle(m))));
/** Guess a merchant's nature. Right: better prices for good. Wrong: wait three days. */
export function readThem(m, nature) { if (S.reads[m] || (S.tried[m] || 0) > S.day) return null; if (MERCHANTS[m].nature === nature) { S.reads[m] = nature; return true; } S.tried[m] = S.day + 3; return false; }
export const trust = m => pastOf(m).filter(d => d === 'FF').length;
export function stockOf(m) {
  if (S.stock[m]) return S.stock[m]; const M = MERCHANTS[m], out = []; if (M.sells[0] === 'brew') return S.stock[m] = [];
  const t = Math.min(12, trust(m)), deep = Math.max(S.lv, ...Object.values(S.gear).filter(Boolean).map(i => i.l)); for (let i = 0; i < 5 + (t > 3) + (t > 8); i++) out.push(makeItem(Math.max(1, deep * .6 + S.lv * .4 + rnd() * 4 - 2), { s: pick(M.sells), c: i === 0 ? S.gear.weapon?.c : undefined, r: rollRarity(t * 7 + sum().find * .4, i === 0 && t >= 3 ? 2 : i < 2 ? 1 : 0) })); return S.stock[m] = out;
}
export const askPrice = (it, m) => buyPrice(valueOf(it) * 3.2, m);
export function buy(it, m) { const c = askPrice(it, m), L = stockOf(m), i = L.indexOf(it); if (i < 0 || S.gold < c || S.stash.length >= STASH) return false; S.gold -= c; L.splice(i, 1); S.stash.push(it); return true; }
export function sell(it, m) { const i = S.stash.indexOf(it); if (i < 0 || it.lock) return 0; const c = sellPrice(it, m); S.stash.splice(i, 1); S.gold += c; S.n.sold++; S.n.earned += c; return c; }
export const brewPrice = k => buyPrice(BREWS[k].cost * (1 + S.lv * .22) * (k === 'flask' ? 1 + (S.brews.flask || 0) : 1), 'bless');
export function brew(k) { const c = brewPrice(k); if (S.gold < c || (k === 'flask' ? (S.brews.flask || 0) >= 3 : S.brews[k])) return false; S.gold -= c; S.brews[k] = (S.brews[k] || 0) + 1; S.flasks = sum().flasks; return true; }

// --- community service: three jobs a day, the same for everyone that day ---
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const JOBS = [
  { k: 'kills', t: n => `Beat ${n} foes`, n: () => 25 }, { k: 'rooms', t: n => `Look round ${n} rooms in one climb`, n: () => 10 }, { k: 'bank', t: n => `Bring home ${n} gold in one climb`, n: () => Math.round(coin(S.lv) * 32 / 10) * 10 },
  { k: 'nerve', t: n => `Come home at x${n} nerve or more`, n: () => 1.8 }, { k: 'sell', t: n => `Sell ${n} things`, n: () => 6 }, { k: 'elite', t: n => `Beat ${n} named foes`, n: () => 2 }, { k: 'art', t: n => `Use ${n} weapon arts`, n: () => 12 }, { k: 'deal', t: n => `Shake hands with ${n} merchants`, n: () => 3 },
];
export function jobs() {
  const d = today(); if (S.jobs?.d === d) return S.jobs; let h = 7; for (const c of d) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; const left = JOBS.map((_, i) => i), list = [];
  for (let i = 0; i < 3; i++) { h = Math.imul(h ^ h >>> 13, 1274126177); const j = left.splice((h >>> 0) % left.length, 1)[0]; list.push({ j, k: JOBS[j].k, n: JOBS[j].n(), at: 0, done: 0 }); }
  const y = new Date(); y.setDate(y.getDate() - 1); if (S.jobs && S.jobs.d !== today(y)) S.jobStreak = Math.max(0, S.jobStreak - 1); return S.jobs = { d, list, paid: 0 };
}
export const jobText = j => JOBS[j.j].t(j.n);
/** set: the job wants a best-in-one-go number, not a running total. */
export function work(k, n = 1, set = false) { const out = []; for (const j of jobs().list) if (j.k === k && !j.done) { j.at = set ? Math.max(j.at, n) : j.at + n; if (j.at >= j.n) { j.at = j.n; j.done = 1; out.push(j); S.n.jobs++; S.gold += jobPay(); S.ore += 2; if (S.jobs.list.every(x => x.done)) { S.jobStreak++; const it = makeItem(S.lv + 1, { r: Math.min(4, 2 + (S.jobStreak >= 7)) }); S.stash.push(it); out.prize = it; } } } return out; }
export const jobPay = () => Math.round(coin(S.lv) * 14);
export const featNow = f => ({ lv: S.lv, read: Object.keys(S.reads).length, rooms: S.seen.length, uniques: S.found.length, outfits: outfits().length, fund: S.fund?.length || 0, pieces: S.pieces.length, sets: Object.keys(SETS).filter(full).length }[f.of] ?? S.n[f.of] ?? 0);
export const has = r => S.relics.includes(r), nextGoal = () => ORDER.find(b => !S.bosses.includes(b)) || 'done';
/** One day in five it rains. Same day, same weather. */
export const raining = () => (Math.imul(S.day + 3, 2654435761) >>> 0) % 5 === 0;
export const twistOf = no => TWISTS[new Date(no * 864e5).getUTCDay()], twist = () => S.daily && twistOf(S.daily.no).k;
// --- companions ---
export const petNeed = l => 12 + l * 9, petOf = (k = S.pet) => S.pets?.[k], petV = (k = S.pet, l = petOf(k)?.l || 1) => Math.round(PETS[k].v[0] + (PETS[k].v[1] - PETS[k].v[0]) * (l - 1) / 9), petText = k => PETS[k].does.replace('#', petV(k));
export function newPet() { const left = Object.keys(PETS).filter(k => !S.pets?.[k]); if (!left.length) return null; const k = pick(left); (S.pets ||= {})[k] = { l: 1, x: 0 }; S.pet = k; return k; }
export const petDue = () => PET_AT.includes(S.n.bounties) && Object.keys(S.pets || {}).length < PET_AT.indexOf(S.n.bounties) + 1;
export function petXp(n = 1) { const q = S.pet && petOf(); if (!q || q.l >= 10) return 0; q.x += n; if (q.x < petNeed(q.l)) return 0; q.x = 0; return ++q.l; }
// --- reopened cases: a beaten boss comes back at your level, a little tougher each time. One a climb. ---
export const beaten = k => S.bosses.includes(k) && S.again?.k !== k, rematchLv = k => Math.max(foeLevel(FOES[k].lv), S.lv + 1) + Math.min(5, S.reopened?.[k] || 0), canReopen = () => !S.again && S.againDay !== S.day;
export function reopen(k) { if (!S.bosses.includes(k) || S.againDay === S.day) return; S.again = { k, lv: rematchLv(k) }; if (S.lost) delete S.lost[k]; }
// --- wanted posters: three outlaws a day, hiding in rooms you already know. Chase one at a time. ---
export function posters({ rooms, spots }) {
  if (S.posters?.day === S.day) return S.posters.list; const known = S.seen.map(id => rooms[id]).filter(R => R && !R.boss && R.land !== 'T' && spots.some(s => s.k === 'foe' && s.room === R.id && !s.boss) && foeLevel(R.lv) <= S.lv + 3); let list = [];
  if (known.length > 2) { known.sort((a, b) => a.lv - b.lv); const top = known.slice(-Math.max(5, known.length >> 1)), names = [...OUTLAWS], used = []; list = BOUNTY.map((B, i) => { const R = top.splice(Math.min(top.length - 1, (i / 3 + rnd() / 3) * top.length | 0), 1)[0], kinds = LANDS[R.land].foes.filter(k => !['drop', 'ghost', 'bomb'].includes(FOES[k].ai)); const kind = pick(kinds.filter(k => !used.includes(k)).concat(used.length > 1 ? kinds : [])) || kinds[0]; used.push(kind); return { t: i, room: R.id, land: R.land, kind, el: pick(Object.keys(ELITES).filter(e => e !== 'tough')), name: names.splice(rnd() * names.length | 0, 1)[0], lv: Math.max(S.lv - 3, Math.min(S.lv, foeLevel(R.lv))) + B.up }; }); }
  S.posters = { day: S.day, list }; return list;
}
// --- Today's Climb: the same hero, kit, mountain and starting fire for everybody, one go a day. Nothing here may use rnd(). ---
const DAILY = ['7,6', '8,5', '1,7', '5,8', '8,8', '4,5', '1,4', '8,4'];
export const dayNo = (d = new Date()) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
export function dailyHero(no, lvOf) {
  const s = fresh(), q = (k, n) => ((Math.imul(no + k * 977, 2654435761) >>> 0) / 4294967296 * n) | 0, c = Object.keys(WEAPONS)[q(1, 6)], room = DAILY[q(2, DAILY.length)], seed = q(3, 10), lv = Math.max(4, lvOf(room, seed) + 1), main = WEAPONS[c].stat; Object.assign(s, { seed, lv, relics: ['ram', 'spring'], camps: ['4,6'], jobs: { d: today(), list: [] }, skillPts: 0, tips: { move: 1, jump: 1, nerve: 1, level: 1 } });
  s.stats[main] += lv * 2; s.stats.grit += lv; for (const k of ['weapon', 'shield', 'head', 'body', 'feet']) { s.gear[k] = { id: s.next++, s: k, l: lv, r: 1, p: 1, a: {} }; if (k === 'weapon') s.gear[k].c = c; } s.daily = { no, room, left: 4 * 60 * 60 }; if (twistOf(no).k === 'furry') { s.pet = Object.keys(PETS)[q(4, 5)]; s.pets = { [s.pet]: { l: 7, x: 0 } }; } if (twistOf(no).k === 'dry') s.flasks = 0; return s;
}
/** Write today's score into your own save. A fall scores nothing, but turning up keeps the run of days going. */
export function dailyDone(s, no, gold, nerve) { const d = s.days ||= { no: 0, run: 0, best: 0, n: 0 }; d.run = d.no === no - 1 ? d.run + 1 : 1; Object.assign(d, { no, gold, nerve, record: gold > d.best, best: Math.max(d.best, gold), n: d.n + 1, log: [...(d.log || []), { no, gold }].slice(-7) }); const ore = (gold ? 10 : 3) + Math.min(7, d.run); s.ore += ore; return { ...d, ore }; }
// --- other convicts: split or steal. P is split, S is steal, yours first. ---
/** How far convicts trust you, from 0 to 1: your last eight choices, and the benefit of the doubt to begin with. */
export const honour = () => { const r = S.rep || []; return (r.filter(c => c === 'P').length + 1) / (r.length + 1); };
/** What they mean to do, settled before you say a word. Robin is greedy, Justin goes by your record alone, Faye is in between. */
export const planOf = who => rnd() < ({ robin: .1 + .6 * honour(), justin: .9 * honour(), faye: .25 + .6 * honour() })[who] ? 'P' : 'S';
export function splitOrSteal(plan, you) { (S.rep ||= []).push(you); if (S.rep.length > 8) S.rep.shift(); const r = you + plan; if (r === 'PP') S.n.splits = (S.n.splits || 0) + 1; if (r === 'SP') S.n.steals = (S.n.steals || 0) + 1; return r; }
/** Start again on a fresh, harder mountain with everything you own. */
export function retrial() { S.retrial++; S.floor = Math.max(0, S.lv - 8); Object.assign(S, { bosses: [], lost: {}, relics: [], camps: ['4,6'], seen: [], opened: [], smashed: [], cuts: [], grave: null, bounty: null, posters: null, again: null, lot: null, at: null, sack: [], sackGold: 0 }); endTrip(); }
/** A retrial starts near your own level, or 50 levels up, and never runs far past level 99, where you stop. */
export const foeLevel = l => S.retrial ? Math.round(Math.min(Math.max(l + S.retrial * 50, (S.floor || 0) + l * .12), 96 + l * .1 + S.retrial * 4)) : l;
void RELICS; void FOES;
