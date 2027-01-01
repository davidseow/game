// The live game: you, foes, shots, loot and danger, one sixtieth of a second at a time. No drawing: it reports what happened through emit().
import { World, SEEDS, RW, RH, BOSSES } from './world.js';
import { T, CRACK, SEAL, FALSE, LADDER, LAVA, ROCK, body, step, slide, touching, hitWall, solid, HH } from './move.js';
import { FOES, LANDS, ELITES, BOUNTY, RELICS, UNIQUES, WEAPONS } from './data.js';
import * as H from './hero.js';
const rnd = Math.random, pick = a => a[rnd() * a.length | 0], between = (a, b) => a + rnd() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const SHOTS = { spore: { g: .06, r: 5 }, paper: { g: .09, r: 5 }, ice: { g: 0, r: 5 }, fire: { g: 0, r: 5 }, bolt: { g: 0, r: 5 }, key: { g: .12, r: 7 }, rock: { g: .14, r: 7 }, tea: { g: .08, r: 5 }, drip: { g: 0, r: 5 }, penny: { g: 0, r: 6 } };

/** A boss you have lost to is tired: you hit it 6% harder for each loss, up to 48%. */
export const tired = k => 1 + Math.min(8, H.S.lost?.[k] || 0) * .06;
// How long foes show a yellow ! before they strike. People need about a quarter of a second just to see it, so bots cannot judge this.
const WARN = 1.45;
// Reopened bosses have less health than the first time, so a rematch is a fair fight and not a wall. Checked with bots at levels 15 to 60.
const EASE = { clock: .75, cold: .65, prosecutor: .5, judge: .55, manager: .5, godmother: .5, tiger: .5, warden: .5, bill: .45 };
/** The last quarter of a second of a warning, when the ! turns red. Hit now and it counts for more, but the blow is still coming. */
export const late = f => (f.mode === 'wind' || f.mode?.startsWith?.('w_')) && f.mt <= 16;
export class Play {
  constructor(emit) { this.emit = emit; this.t = 0; this.rebuild(); }
  get S() { return H.S; }
  rebuild() {
    const S = H.S; this.W = new World(SEEDS[(S.seed ?? S.retrial) % SEEDS.length], { plain: !!S.daily }); this.foes = []; this.shots = []; this.loot = []; this.things = []; this.hurt = 0; this.stop = 0; this.awake = new Set(); this.boss = null; this.sum = H.sum(); this.hp = this.sum.hp; this.spirit = 50; this.combo = 0; this.comboT = 0; this.swing = null; this.st = {}; this.queue = []; this.saved = false;
    this.W.onSmash = list => { S.cuts.push(...list); this.emit('smash', { list }); }; this.W.onCrumble = (x, y) => this.emit('crumble', { x, y });
    for (const k of S.smashed) this.W.set(k % 200, k / 200 | 0, 0); for (const [x, y] of S.cuts) this.W.set(x, y, 0); // smashed: saves from before the secrets kept walls as one number, on a map 200 tiles wide
    this.things = this.W.spots.filter(s => s.k !== 'foe').map((s, i) => ({ id: s.k + i, ...s })); this.place('4,6');
  }
  /** Stand next to a campfire, or in the village. */
  place(room) { const f = this.things.find(t => t.k === 'fire' && t.room === room) || this.things.find(t => t.k === 'fire' && t.room === '4,6'), dx = room === '4,6' ? -40 : 0; this.h = body(f.x + dx, f.y); this.h.on = true; this.room = null; this.foes = []; this.shots = []; this.loot = []; this.awake.clear(); this.boss = null; this.refresh(); this.hp = this.sum.hp; this.spirit = Math.max(50, this.spirit); this.saved = false; this.swing = null; H.setHome(this.W.rooms[f.room].land === 'T'); this.hurt = H.atHome() ? 0 : 60; this.enter(); }
  refresh() { const was = this.sum?.hp; this.sum = H.sum(); if (was && this.sum.hp !== was) this.hp = Math.min(this.sum.hp, Math.max(1, Math.round(this.hp * this.sum.hp / was))); this.moves = { run: this.sum.run, climb: 1 + H.sk('rope') * .2, ram: H.has('ram'), spring: H.has('spring'), loop: H.has('loop'), glide: H.has('brolly'), sticky: H.has('sticky'), cold: H.has('cold'), dashCd: 52 * (1 - H.sk('dash') * .12) }; }
  get land() { return LANDS[this.room?.land || 'T']; }
  /** Called on walking into a room: wake its foes, count it, raise nerve. */
  enter() {
    const R = this.W.roomAt(this.h.x, this.h.y - 4); if (!R || R === this.room) return; const S = H.S, old = this.room; this.room = R; const town = R.land === 'T';
    if (town) this.things = this.things.filter(t => t.k !== 'con'); if (town && !H.atHome()) { H.setHome(true); this.emit('home'); } else if (!town && H.atHome()) { H.setHome(false); this.emit('leave'); this.foes = []; this.awake.clear(); }
    if (!S.seen.includes(R.id)) { S.seen.push(R.id); if (!town) { this.xp(4 + H.foeXp(R.lv) * .8); this.emit('newroom', { R }); } }
    if (!town && !S.trip.rooms.includes(R.id)) { S.trip.rooms.push(R.id); H.addNerve(.05); if (H.sk('second')) this.heal(this.sum.hp * .01 * H.sk('second'), true); this.did('rooms', S.trip.rooms.length, true); this.convict(R); }
    if (!old || old.land !== R.land) this.emit('land', { land: R.land }); this.emit('room', { R });
    for (const k of [R.id, `${R.x - 1},${R.y}`, `${R.x + 1},${R.y}`, `${R.x},${R.y - 1}`, `${R.x},${R.y + 1}`]) this.wake(k);
    this.foes = this.foes.filter(f => Math.abs(f.x / T / RW - R.x - .5) < 2.2 && Math.abs(f.y / T / RH - R.y - .5) < 2.2 || (this.awake.delete(f.key), false));
  }
  wake(id) { const R = this.W.rooms[id]; if (!R || R.land === 'T') return; for (const s of this.W.spots) if (s.k === 'foe' && s.room === id) { const key = id + ':' + (s.n ?? 'b'); if (this.awake.has(key)) continue; if (s.boss && H.beaten(s.foe)) continue; this.awake.add(key); this.spawn(s.foe, s.x, s.y, R, key, s.boss && H.S.again?.k === s.foe ? { lv: H.S.again.lv, again: 1, more: EASE[s.foe] || 1 } : {}); }
    const b = H.S.bounty; if (b?.room === id && !this.awake.has('wanted')) { const s = this.W.spots.find(s => s.k === 'foe' && s.room === id && !s.boss); if (s) { this.awake.add('wanted'); this.spawn(b.kind, s.x, s.y - 2, R, 'wanted', { plain: 1, el: b.el, lv: b.lv, more: BOUNTY[b.t].hp, title: b.name, wanted: b.t }); } } }
  spawn(kind, x, y, R, key = '', o = {}) {
    const F = FOES[kind], up = H.S.retrial || o.again ? 0 : 'CLRDH'.indexOf(R.land) + 1, lv = o.lv || H.foeLevel(F.lv || Math.max(1, R.lv + (rnd() < .3 ? 1 : 0))), brave = 1 + (H.S.nerve - 1) * .12, el = !F.boss && !o.plain && lv > 2 && rnd() < (H.twist() === 'wanted' ? .5 : up ? .11 : .045) + (H.S.nerve - 1) * .03 ? pick(Object.keys(ELITES)) : o.el || null;
    const hp = H.foeHp(lv) * F.hp * (F.boss ? 17 : 1) * (el ? 2.2 : 1) * (el === 'tough' ? 1.6 : 1) * (o.more || 1) * (up ? F.boss ? 1.08 + up * .04 : 1.3 + up * .08 : 1); const f = { ...body(x, y), kind, F, lv, w: F.w, hgt: F.h, hp, max: hp, atk: (H.twist() === 'money' ? 1.17 : .88) * H.menace(lv) * Math.min(1, .5 + lv * .07) * F.atk * brave * (F.boss ? 1.45 : 1) * (up ? F.boss ? 1.03 + up * .03 : 1.3 + up * .06 : 1) * // the lands above the Judge hit harder and last longer, more so as you climb
       (o.again && EASE[kind] ? .72 : 1) * (el === 'angry' ? 1.5 : 1), el, key, room: R.id, x0: x, y0: y, t: rnd() * 100 | 0, mode: '', mt: 0, sp: (F.sp || 1) * (el === 'swift' ? 1.5 : 1), face: x > this.h.x ? -1 : 1, flash: 0, burn: 0, chill: 0, hue: 0, hw: F.w / 2 - 1, ...o };
    if (F.ai === 'drop') { f.hang = true; } this.foes.push(f); return f;
  }
  // --- the frame ---
  tick(i) {
    if (this.stop > 0) { this.stop--; if (i.jump) this.keep = 1; return; } if (this.keep) { i = { ...i, jump: true }; this.keep = 0; }
    this.t++; const h = this.h, S = H.S; if (!S.n) return; S.n.time += 1 / 60; if (this.hurt) this.hurt--; if (this.comboT && !--this.comboT) this.combo = 0; this.W.tickCrumbs();
    this.spirit = Math.min(100, this.spirit + .045 * (1 + H.sk('focus') * .1) * (H.full('C') ? 1.2 : 1)); if (this.flaskCd) this.flaskCd--;
    const slow = this.swing && h.on && this.sum.w.reach ? .45 : 1, ix = this.daze ? 0 : i.x * slow; if (this.daze) this.daze--;
    const ev = this.swing?.lunge ? this.lunge() : step(h, { ...i, x: ix }, this.W, this.moves); for (const e of ev) this.emit('move', { e });
    if (S.pet) this.petTick(h, S);
    if (this.boss && !this.boss.gone) this.shut();
    if (ev.includes('land') && h.drop_ > 4.5 && H.sk('quake')) { this.emit('quake', { x: h.x, y: h.y }); this.blast(h.x, h.y, 46, H.sk('quake') * .4); }
    if (this.swing && i.x && !this.swing.turned && this.swing.t < 4) { h.face = Math.sign(i.x); this.swing.turned = 1; }
    const sealX = h.x + (i.x || h.face) * 12; if (H.has('appeal') && this.W.at(Math.floor(sealX / T), Math.floor((h.y - 6) / T)) === SEAL) { this.W.smash(Math.floor(sealX / T), Math.floor((h.y - 6) / T)); this.emit('unseal'); } else if (i.x && this.W.at(Math.floor(sealX / T), Math.floor((h.y - 6) / T)) === SEAL) this.emit('sealed');
    if (i.x && !H.has('ram') && this.W.at(Math.floor(sealX / T), Math.floor((h.y - 6) / T)) === CRACK) this.emit('cracked');
    const bad = touching(h, this.W, this.moves); if (bad && !this.hurt && !h.dash) { this.damage(this.sum.hp * (bad === 'lava' ? .22 : .13), h.x, bad); h.vy = bad === 'lava' ? -6.6 : -4.6; h.climb = false; h.on = false; h.air = this.moves.spring ? 1 : 0; }
    this.lean(h, i); this.enter(); if (this.dead) return; this.fight(i); for (const f of this.foes) this.think(f); this.foes = this.foes.filter(f => !f.gone); this.shoot(); this.gather(); this.near(); this.bossroom();
  }
  /** A false wall gives way when you lean on it, stand on it, bump your head on it or hit it. */
  lean(h, i) {
    const W = this.W; if (!W.secrets.length) return; const at = (x, y) => { const a = Math.floor(x / T), b = Math.floor(y / T); return W.at(a, b) === FALSE && [a, b]; }, side = i.x && (at(h.x + i.x * 8, h.y - 4) || at(h.x + i.x * 8, h.y - 17)), q = side || h.on && at(h.x, h.y + 3) || h.vy <= 0 && at(h.x, h.y - HH - 4);
    this.push = q ? (this.push || 0) + 1 : 0; if (q && this.push > 7) this.reveal(q);
    for (const p of this.things) if (p.k === 'piece' && !H.S.pieces.includes(p.id) && Math.abs(p.x - h.x) < 13 && Math.abs(p.y - h.y) < 22 && W.at(Math.floor(p.x / T), Math.floor((p.y - 2) / T)) !== FALSE) this.find(p);
    if (H.S.pet === 'dog' && this.t % 150 === 0) { const s = W.secrets.find(s => W.at(...s.cells[0]) === FALSE && Math.hypot(s.cells[0][0] * T - h.x, s.cells[0][1] * T - h.y) < 90); if (s) this.emit('sniff', { x: s.cells[0][0] * T + 8, y: s.cells[0][1] * T }); }
  }
  reveal([x, y]) { const s = this.W.secrets.find(s => s.cells.some(c => c[0] === x && c[1] === y)); this.push = 0; this.W.smash(x, y); if (s) this.emit('reveal', { s, x: x * T + 8, y: y * T + 8 }); }
  /** One piece of hidden treasure, with gold and XP. The fifth finishes the set. */
  find(p) { const S = H.S, L = p.id[0], lv = H.foeLevel(this.W.rooms[p.room].lv); S.pieces.push(p.id); const count = H.piecesOf(L), full = count === 5; this.refresh(); if (full && L === 'W') S.flasks++; H.addNerve(.1); this.coins(p.x, p.y - 8, H.coin(lv) * (full ? 60 : 12), full ? 14 : 7); S.ore += full ? 10 : 2; this.emit('secret', { land: L, n: +p.id[1], count, full, x: p.x, y: p.y }); this.xp(H.foeXp(lv) * (full ? 12 : 4)); }
  lunge() { const h = this.h; h.vx = h.face * 6; h.vy = 0; slide(h, this.W, 5, HH, { cold: this.moves.cold }); h.on = false; h.fell = h.y; return []; }
  // --- hitting things ---
  fight(i) {
    const h = this.h, s = this.sum, w = s.w;
    if (i.hit) this.want = 9; else if (this.want) this.want--;
    if (i.art) this.art(); if (i.flask) this.drink(); if (i.swap && !this.swing && H.swapWeapon()) { this.refresh(); this.emit('swap'); }
    if (this.want && !this.swing && !h.dash && !this.daze) { this.want = 0; const third = this.combo === 2, rate = s.rate * (third ? 1.25 : 1); if (h.climb && w.reach) { h.climb = false; h.lock = 14; } this.swing = { t: 0, n: Math.max(6, Math.round(rate)), hit: new Set(), third, k: this.combo }; this.combo = (this.combo + 1) % 3; this.comboT = this.swing.n + 24; this.emit('swing', { c: s.W?.c || 'sword', third }); if (w.reach && h.on) h.vx += h.face * .9; }
    const a = this.swing; if (!a) return; a.t++; const q = a.t / a.n;
    if (w.reach && !a.fx && q > .18 && q < .62) this.strike(h.x + h.face * (w.reach / 2 + 2), h.y - 11, w.reach / 2 + 7, a.third ? 19 : 15, a.third ? 1.25 + H.sk('follow') * .15 : 1, a);
    if (!w.reach && !a.fired && q > .35) { a.fired = 1; this.loose(h.face, 0, a.third ? 1.25 + H.sk('follow') * .15 : 1); }
    if (a.fx) a.fx(a); if (a.t >= a.n) this.swing = null;
  }
  loose(dx, dy, m, o = {}) { const h = this.h, orb = this.sum.w.shot === 'orb', sp = orb ? 2.9 : 5.6, d = Math.hypot(dx, dy) || 1; this.shots.push({ mine: 1, k: this.sum.w.shot || 'orb', x: h.x + h.face * 8, y: h.y - 12, vx: dx / d * sp, vy: dy / d * sp, r: orb ? 8 : 5, life: orb ? 66 : 50, m, hit: new Set(), pierce: orb ? 3 : 0, ...o }); }
  strike(x, y, rx, ry, m, a) {
    for (const f of this.foes) if (!a.hit.has(f) && !f.under && Math.abs(f.x - x) < rx + f.hw && Math.abs(f.y - f.hgt / 2 - y) < ry + f.hgt / 2) { a.hit.add(f); this.hitFoe(f, m, this.h.x, a.art); }
    for (const a of [-1, 0, 1]) for (const b of [-6, 6]) { const c = Math.floor((x + a * rx * .8) / T), d = Math.floor((y + b) / T); if (this.W.at(c, d) === FALSE) this.reveal([c, d]); }
    for (const t of this.things) if (t.k === 'pot' && !t.gone && Math.abs(t.x - x) < rx + 7 && Math.abs(t.y - 7 - y) < ry + 8) this.smashPot(t);
    for (const s of this.shots) if (!s.mine && s.k !== 'wave' && Math.abs(s.x - x) < rx + 3 && Math.abs(s.y - y) < ry + 3) { s.life = 0; this.emit('parry', s); this.spirit = Math.min(100, this.spirit + 5); }
  }
  blast(x, y, r, m, art) { const a = { hit: new Set(), art }; this.strike(x, y - 8, r, r * .8, m, a); return a.hit.size; }
  smashPot(t) { t.gone = this.t; this.emit('pot', t); const lv = this.W.rooms[t.room].lv; this.coins(t.x, t.y - 8, H.coin(lv) * between(.5, 1.3), 2); if (rnd() < .2) this.loot.push({ k: 'heart', x: t.x, y: t.y - 8, vx: 0, vy: -2, t: 0 }); }
  hitFoe(f, m, fromX, art = false, el = true) {
    const s = this.sum, h = this.h; let d = s.dmg * m * between(.9, 1.1), crit = rnd() < s.crit; if (art) d *= s.art; if (crit) d *= s.critd; const behind = Math.sign(f.x - h.x) === f.face;
    if (behind) d *= 1 + H.sk('back') * .12; if (!h.on && !h.climb) d *= 1 + H.sk('air') * .07; if (this.hp < s.hp / 3) d *= 1 + H.sk('rage') * .1; if ((H.S.beasts[f.kind] || 0) >= 10) d *= 1 + H.sk('know') * .05;
    const guarded = f.F.guard && !behind && !art && !f.chill && f.mode !== 'open' && s.W?.c !== 'axe' && fromX !== null; if (guarded) d *= .3; d *= 1 + (f.soft || 0); if (f.F.boss) d *= tired(f.kind);
    const objects = fromX !== null && !guarded && late(f) && !f.said && Math.abs(f.x - h.x) < 46 + f.hw; if (objects) { f.said = 1; d *= H.twist() === 'sharp' ? 3 : f.F.boss ? 1.5 : 1.8; H.S.n.objections = (H.S.n.objections || 0) + 1; H.addNerve(.03); this.spirit = Math.min(100, this.spirit + 10); }
    d = Math.max(1, Math.round(d)); f.hp -= d; f.flash = 7; f.hang = false; const kb = (s.w.kb || 1) * (f.F.boss ? .12 : f.F.ai === 'slam' ? .4 : 1) * (guarded ? .5 : 1); if (fromX !== null) { f.vx = (Math.sign(f.x - fromX) || 1) * kb; if (!f.F.boss && f.on) f.vy = -1.4; if (!f.F.boss && !f.poise) { f.stun = 9; f.poise = 34; } }
    if (!art) this.spirit = Math.min(100, this.spirit + 6); if (objects) this.emit('objection', { f }); this.emit('hit', { f, d, crit: crit || objects, guarded }); if (fromX !== null) this.stop = Math.max(this.stop, crit || objects ? 6 : art ? 2 : 3);
    if (f.el === 'thorny' && el && !art && !this.hurt && s.w.reach) this.damage(f.atk * .25, f.x, 'thorns');
    if (el) { const e = H.sk('elem') * 3, A = s.a; if (A.burn && rnd() * 100 < A.burn + e) f.burn = 180; if (A.chill && rnd() * 100 < A.chill + e) f.chill = f.F.boss ? 40 : 110; if (A.zap && rnd() * 100 < A.zap + e) { const near = this.foes.filter(o => o !== f && !o.under && Math.hypot(o.x - f.x, o.y - f.y) < 90).slice(0, 3); this.emit('zap', { f, near }); for (const o of near) this.hitFoe(o, .5, null, false, false); } }
    if (f.hp <= 0 && !f.gone) this.beat(f);
  }
  beat(f) {
    f.gone = 1; const S = H.S, F = f.F; S.n.kills++; S.trip.kills++; S.beasts[f.kind] = (S.beasts[f.kind] || 0) + 1; { const l = H.petXp(f.el ? 3 : 1); if (l) { this.refresh(); this.emit('petup', { l }); } } if (F.split) for (const d of [-1, 1]) { const m = this.spawn(F.split, f.x + d * 7, f.y - 2, this.W.rooms[f.room], '', { minion: 1, plain: 1, lv: f.lv }); m.vx = d * 1.8; m.vy = -3.4; m.on = false; m.stun = 14; } if (f.minion) { this.emit('beat', { f }); return; } H.addNerve(f.el ? .08 : .012); if (f.el) { S.n.elites++; this.did('elite'); } this.did('kills');
    const A = this.sum.a; if (A.leech) this.heal(A.leech, true); if (H.sk('drain')) this.heal(this.sum.hp * .01 * H.sk('drain'), true);
    const up = H.practise(this.sum.W?.c || 'sword'); if (up) { this.refresh(); this.emit('mastery', { c: this.sum.W?.c || 'sword', l: up }); }
    this.emit('beat', { f }); this.xp(H.foeXp(f.lv) * (F.xp || 1) * (F.boss ? 14 : f.el ? 3 : 1)); this.coins(f.x, f.y - 8, H.coin(f.lv) * (F.boss ? 24 * (f.pay || 1) : f.el === 'rich' ? 9 : f.el ? 3 : 1) + (f.stolen || 0), F.boss ? 14 : f.el ? 6 : 3);
    if (f.title) { const B = BOUNTY[f.wanted]; const w = S.posters?.list.find(p => p.name === f.title); if (w) w.done = 1; S.bounty = null; S.n.bounties = (S.n.bounties || 0) + 1; H.addNerve(.15); this.coins(f.x, f.y - 10, H.coin(f.lv) * B.pay, 10); this.drop(f.x, f.y - 14, f.wanted === 2 && rnd() < .4 ? this.special(f.lv) : H.makeItem(f.lv + 1, { r: B.r })); this.emit('bounty', { f, pet: H.petDue() ? H.newPet() : null }); this.refresh(); }
    const luck = this.sum.find + (S.nerve - 1) * 45; if (F.boss) this.won(f); else if (rnd() < (f.el ? 1 : .12 + (S.nerve - 1) * .02)) { const r = H.rollRarity(luck + (f.el ? 120 : 0)); this.drop(f.x, f.y - 10, r === 4 ? this.special(f.lv) : H.makeItem(f.lv + between(-1, 1.5), { r })); } if (rnd() < (H.twist() === 'dry' ? .45 : .07)) this.loot.push({ k: 'heart', x: f.x, y: f.y - 8, vx: 0, vy: -2.4, t: 0 }); if (rnd() < .1 + (f.el ? .5 : 0)) this.loot.push({ k: 'ore', x: f.x, y: f.y - 8, vx: between(-1, 1), vy: -2.6, t: 0 });
  }
  special(lv) { const left = H.unfound(); return left.length && rnd() < .75 ? H.makeUnique(pick(left), lv) : H.makeItem(lv + 1, { r: 4 }); }
  won(f) {
    const S = H.S, k = f.kind; if (f.again) { S.again = null; S.againDay = S.day; (S.reopened ||= {})[k] = (S.reopened[k] || 0) + 1; S.n.rematches = (S.n.rematches || 0) + 1; } else S.bosses.push(k); this.boss = null; this.shots = this.shots.filter(s => s.mine); H.addNerve(.4); this.foes = this.foes.filter(o => !o.minion); const left = H.unfound();
    this.drop(f.x - 12, f.y - 16, f.again ? this.special(f.lv) : k === 'judge' ? H.makeUnique(S.found.includes('gavel') ? 'scone' : 'gavel', f.lv) : left.length ? H.makeUnique(pick(left), f.lv) : H.makeItem(f.lv + 2, { r: 4 })); this.drop(f.x + 12, f.y - 16, H.makeItem(f.lv + 1, { r: 3 })); for (let i = 0; i < 5; i++) this.loot.push({ k: 'ore', x: f.x, y: f.y - 20, vx: between(-2, 2), vy: -3, t: 0 });
    if (k === 'judge' && !f.again) { S.n.wins++; } if (k === 'bill' && !f.again) S.n.finals = (S.n.finals || 0) + 1; const r = f.F.relic; if (r && !S.relics.includes(r)) { S.relics.push(r); this.refresh(); } this.hp = this.sum.hp; this.emit('bossdown', { k, relic: r, again: f.again });
  }
  // --- getting hit ---
  /** Your companion walks in your footsteps, so it can go anywhere you can. */
  petTick(h, S) {
    const q = this.trail ||= [], end = q.at(-1); if (!end || Math.hypot(h.x - end.x, h.y - end.y) > 80) q.length = 0; if (!end || Math.hypot(h.x - end.x, h.y - end.y) > 1) q.push({ x: h.x, y: h.y, f: h.face }); if (q.length > 17) q.shift(); this.petCd = Math.max(0, (this.petCd || 0) - 1); if (this.petGo && --this.petGo.t <= 0) this.petGo = null;
    if (this.petCd || this.dead) return; if (S.pet === 'cat') { const f = this.foes.filter(f => !f.under && !f.gone && !f.hang && Math.hypot(f.x - h.x, f.y - h.y) < 76).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0]; if (f) { this.petCd = 180; this.petGo = { x: f.x, y: f.y - f.hgt / 2, t: 16, n: 16 }; this.emit('pet', { k: 'cat' }); this.hitFoe(f, H.petV() / 100, null, false, false); } }
    else if (S.pet === 'bee' && this.hp < this.sum.hp / 2 && !H.atHome()) { this.petCd = 240; this.heal(this.sum.hp * H.petV() / 100, true); this.emit('pet', { k: 'bee' }); }
  }
  damage(raw, fromX, why, lv = null) {
    if (this.dead || this.hurt) return; if (H.S.pet === 'duck' && lv !== null && !this.petCd) { this.petCd = H.petV() * 60; this.hurt = 60; this.petGo = { x: this.h.x + (Math.sign(fromX - this.h.x) || 1) * 12, y: this.h.y - 8, t: 20, n: 20 }; this.emit('pet', { k: 'duck' }); return; } const h = this.h, s = this.sum; let d = lv === null ? raw : H.soften(raw * between(.9, 1.1), s.def, lv); if (lv !== null && H.S.gear.shield && rnd() < .12) { d *= .35; this.emit('block'); }
    d = Math.max(1, Math.round(d)); this.hp -= d; this.hurt = Math.round(74 * (1 + H.sk('steady') * .12)); this.why = why; if (lv !== null || why === 'thorns') { h.vx = (Math.sign(h.x - fromX) || 1) * 2.3; h.vy = -2.4; h.climb = false; h.lock = 10; this.daze = 9; } this.combo = 0; this.emit('ouch', { d, why, big: d > s.hp * .25 });
    if (this.hp <= 0) { if (H.sk('last') && !this.saved) { this.saved = true; this.hp = Math.round(s.hp * .35); this.hurt = 120; this.emit('saved'); return; } this.hp = 0; this.dead = true; if (this.boss) { const q = H.S.lost ||= {}; q[this.boss.kind] = (q[this.boss.kind] || 0) + 1; } this.emit('dead', { why, room: this.room, land: this.room.land }); }
  }
  /** After a fall: the sack drops where you stood, and you wake up in the village. */
  revive() { const h = this.h, out = H.fall(h.x, h.y - 2, this.room.id); this.dead = false; this.place('4,6'); return out; }
  heal(n, quiet) { const was = this.hp; this.hp = Math.min(this.sum.hp, this.hp + n); if (!quiet && this.hp > was) this.emit('heal', { n: Math.round(this.hp - was) }); }
  drink() { const S = H.S; if (S.flasks <= 0 || this.hp >= this.sum.hp || this.flaskCd) { this.emit('noflask'); return; } S.flasks--; this.flaskCd = 30; this.heal(this.sum.hp * this.sum.brew); }
  xp(n) { const up = H.gainXp(n * this.sum.xp); if (up) { this.refresh(); this.hp = this.sum.hp; H.S.flasks = Math.max(H.S.flasks, Math.min(this.sum.flasks, H.S.flasks + 1)); this.emit('level', { lv: H.S.lv, up }); } }
  did(k, n = 1, set = false) { const out = H.work(k, n, set); for (const j of out) this.emit('job', { j, prize: out.prize }); }
  // --- weapon arts: one a weapon, paid for with spirit ---
  art() {
    const h = this.h, c = this.sum.W?.c || 'sword', cost = 35; if (this.swing?.art || this.daze) return; if (this.spirit < cost) { this.emit('nospirit'); return; } if (rnd() >= H.sk('echo') * .12) this.spirit -= cost; if (h.climb) { h.climb = false; h.lock = 14; } this.did('art');
    const a = this.swing = { t: 0, n: 26, hit: new Set(), art: c, third: 1 }; this.hurt = Math.max(this.hurt, 14); this.emit('art', { c });
    if (c === 'sword') a.fx = () => { if (a.t % 9 === 1) a.hit.clear(); this.strike(h.x, h.y - 10, 40, 28, .95, a); h.vy = Math.min(h.vy, .6); };
    if (c === 'axe') { a.n = 32; a.fx = () => { if (a.t === 12) { this.blast(h.x + h.face * 14, h.y, 40, 2, 1); for (const d of [-1, 1]) this.shots.push({ mine: 1, k: 'quake', x: h.x + d * 14, y: h.y - 4, vx: d * 3.4, vy: 0, r: 9, life: 38, m: 1.2, hit: new Set(), pierce: 9, art: 1 }); this.emit('quake', { x: h.x + h.face * 14, y: h.y }); } }; }
    if (c === 'spear') { a.n = 20; a.lunge = 1; this.hurt = Math.max(this.hurt, 26); a.fx = () => { this.strike(h.x + h.face * 20, h.y - 10, 30, 14, 2.2, a); if (a.t > 14) a.lunge = 0; }; }
    if (c === 'dagger') { a.n = 27; a.fx = () => { if (a.t % 4 === 1) a.hit.clear(); this.strike(h.x + h.face * 14, h.y - 10, 20, 15, .75, a); h.vx = h.face * 1.2; }; }
    if (c === 'bow') { a.n = 18; a.fx = () => { if (a.t === 6) for (let k = -2; k <= 2; k++) this.loose(h.face, k * .16, 1.05, { art: 1, pierce: 1 }); }; }
    if (c === 'staff') { a.n = 24; a.fx = () => { if (a.t === 8) for (let k = 0; k < 10; k++) this.loose(Math.cos(k * .628), Math.sin(k * .628), 1.1, { art: 1, x: h.x, life: 44 }); }; }
  }
  // --- shots ---
  fire(f, k, dx, dy, sp = 2, m = .85) { const d = Math.hypot(dx, dy) || 1, K = SHOTS[k]; this.shots.push({ k, x: f.x, y: f.y - f.hgt * .6, vx: dx / d * sp, vy: dy / d * sp, g: K.g, r: K.r, life: 200, atk: f.atk * m, lv: f.lv, by: f.F.name }); }
  shoot() {
    const h = this.h; for (const s of this.shots) {
      s.life--; s.vy += s.g || 0; s.x += s.vx; s.y += s.vy; s.a = (s.a || 0) + .2;
      if (s.k === 'quake' || s.k === 'wave') { if (!solid(this.W.at(Math.floor(s.x / T), Math.floor((s.y + 8) / T))) || hitWall(this.W, s.x, s.y, 2, 6)) s.life = 0; } else if (!s.ghost && solid(this.W.at(Math.floor(s.x / T), Math.floor(s.y / T)))) { if (s.mine && this.W.at(Math.floor(s.x / T), Math.floor(s.y / T)) === FALSE) this.reveal([Math.floor(s.x / T), Math.floor(s.y / T)]); s.life = 0; this.emit('puff', s); }
      if (s.life <= 0) continue;
      if (s.mine) { for (const f of this.foes) if (!s.hit.has(f) && !f.under && Math.abs(f.x - s.x) < f.hw + s.r && Math.abs(f.y - f.hgt / 2 - s.y) < f.hgt / 2 + s.r) { s.hit.add(f); this.hitFoe(f, s.m, s.x - s.vx * 4, s.art); if (!s.pierce--) { s.life = 0; break; } } for (const t of this.things) if (t.k === 'pot' && !t.gone && Math.abs(t.x - s.x) < 9 && Math.abs(t.y - 7 - s.y) < 11) this.smashPot(t); }
      else if (!h.dash && Math.abs(h.x - s.x) < 5 + s.r * .6 && Math.abs(h.y - 10 - s.y) < 10 + s.r * .6) { if (!this.hurt) { this.damage(s.atk, s.x - s.vx * 3, s.by, s.lv); if (s.k !== 'wave') s.life = 0; } }
    } this.shots = this.shots.filter(s => s.life > 0);
  }
  // --- loot ---
  coins(x, y, total, n) { total = Math.max(1, Math.round(total * this.sum.gold)); n = Math.min(n, total); for (let i = 0; i < n; i++) this.loot.push({ k: 'coin', v: Math.floor(total / n) + (i < total % n ? 1 : 0), x, y, vx: between(-1.6, 1.6), vy: between(-3.6, -1.8), t: 0 }); }
  drop(x, y, it) { this.loot.push({ k: 'item', it, x, y, vx: between(-.8, .8), vy: -3.2, t: 0 }); this.emit('drop', { it }); }
  gather() {
    const h = this.h, S = H.S; for (const l of this.loot) {
      l.t++; const d = Math.hypot(h.x - l.x, h.y - 10 - l.y); if (l.k !== 'grave') { if (l.t > 22 && d < (l.k === 'item' ? 26 : 44) * (S.pet === 'dog' ? 1 + H.petV() / 100 : 1) && !(l.k === 'item' && S.sack.length >= H.sackSize())) { l.x += (h.x - l.x) / d * 3.6; l.y += (h.y - 10 - l.y) / d * 3.6; } else { l.vy = Math.min(5, l.vy + .22); const r = slide(l, this.W, 3, 6, {}); if (r.floor >= 0) { l.vx *= .7; } } }
      if (l.t > 14 && d < 13) this.take(l); if (this.W.at(Math.floor(l.x / T), Math.floor(l.y / T)) === LAVA) l.vy = -3.5;
    } this.loot = this.loot.filter(l => !l.got && (l.t < 3600 || l.k === 'item')); const g = S.grave; if (g && this.room && Math.hypot(h.x - g.x, h.y - g.y) < 20) { const size = H.sackSize(), room = g.items.splice(0, Math.max(0, size - S.sack.length)); S.sackGold += g.gold; S.sack.push(...room); S.grave = null; this.emit('grave', { gold: g.gold, n: room.length }); }
  }
  take(l) {
    const S = H.S; if (l.k === 'coin') { l.got = 1; if (H.atHome()) S.gold += l.v; else S.sackGold += l.v; this.emit('coin', l); } else if (l.k === 'heart') { l.got = 1; this.heal(this.sum.hp * .14); this.emit('heart'); } else if (l.k === 'ore') { l.got = 1; S.ore++; this.emit('ore', l); }
    else if (S.sack.length < H.sackSize() || H.atHome()) { l.got = 1; if (l.it.u && !S.found.includes(l.it.u)) S.found.push(l.it.u); const it = l.it, auto = it.s !== 'weapon' && !S.gear[it.s] || it.s === 'weapon' && (!S.gear.weapon || (!S.gear.weapon2 && it.c !== S.gear.weapon.c)); H.bag().push(it); if (auto) { H.wear(it, it.s === 'weapon' && S.gear.weapon ? 'weapon2' : it.s); this.refresh(); } this.emit('item', { it, auto, better: !auto && H.isBetter(it) }); } else if (!l.full) { l.full = 1; this.emit('full'); }
  }
  /** What is close enough to use. */
  near() {
    const h = this.h; let best = null, bd = 24; for (const t of this.things) { if (t.room !== this.room.id || ['pot', 'piece', 'sign'].includes(t.k)) continue; const d = Math.abs(t.x - h.x) + Math.abs(t.y - h.y) * .8; if (t.k === 'coins') { if (d < 20 && !t.gone) { t.gone = 1; const lv = this.room.lv; if (!H.S.trip.fires.includes('c' + t.id)) { H.S.trip.fires.push('c' + t.id); this.coins(t.x, t.y - 6, H.coin(lv) * 1.6, 5); } } continue; } if (t.k === 'chest' && H.S.opened.includes(this.chestId(t))) continue; if (d < bd) { bd = d; best = t; } } this.by = best;
  }
  chestId(t) { return t.room + '/' + t.id; }
  openChest(t) { const S = H.S, id = this.chestId(t); if (S.opened.includes(id)) return; S.opened.push(id); const lv = H.foeLevel(this.room.lv), luck = this.sum.find + (S.nerve - 1) * 45; this.coins(t.x, t.y - 10, H.coin(lv) * (t.rare ? 9 : 4), t.rare ? 9 : 5); this.drop(t.x, t.y - 12, t.rare ? (rnd() < .45 ? this.special(lv + 1) : H.makeItem(lv + 2, { r: Math.max(2, H.rollRarity(luck, 2)) })) : H.makeItem(lv + 1, { r: H.rollRarity(luck + 40, 1) })); this.emit('chest', { t }); }
  isOpen(t) { return H.S.opened.includes(this.chestId(t)); }
  /** Now and then another convict waits by a chest. At least one in seven new rooms, never two in a row. */
  convict(R) {
    const S = H.S, T_ = S.trip, n = T_.rooms.length, since = n - (T_.met || 0); if (R.boss || R.kind || since < 3 || (since < 7 && rnd() > .22)) return; const x = this.W.clear(R), y = R.y * RH + 9;
    for (let d = -1; d < 2; d++) if (this.W.at(x + d, y) !== 0 || this.W.at(x + d, y - 1) !== 0 || this.W.at(x + d, y + 1) !== ROCK) return; if (this.things.some(t => t.room === R.id && Math.abs(t.x - x * T - 8) < 26)) return;
    T_.met = n; this.things = this.things.filter(t => t.k !== 'con'); this.things.push({ k: 'con', who: ['robin', 'justin', 'faye'][rnd() * 3 | 0], x: x * T + 8, y: (y + 1) * T, room: R.id, id: 'con' + n });
  }
  /** Split or steal. Both split: half each, and a little nerve. One steals: they take it all. Both steal: it breaks. */
  splitOrSteal(t, you) {
    const r = H.splitOrSteal(t.plan, you), lv = H.foeLevel(this.room.lv), pot = H.coin(lv) * 12; if (r === 'PP') { this.coins(t.x, t.y - 10, pot / 2, 6); H.addNerve(.1); } if (r === 'SP') { this.coins(t.x, t.y - 10, pot, 9); this.drop(t.x, t.y - 12, H.makeItem(lv + 1, { r: H.rollRarity(60, 1) })); }
    this.things = this.things.filter(o => o !== t); this.by = null; return r;
  }
  /** Rest at a fire: foes come back, flasks refill. Once a fire each climb it also raises nerve. */
  rest(t) { const S = H.S, first = !S.trip.fires.includes(t.room); if (first) { S.trip.fires.push(t.room); H.addNerve(.25); } this.hp = this.sum.hp; S.flasks = this.sum.flasks; this.foes = []; this.awake.clear(); const R = this.room; this.room = null; this.enter(); this.emit('rest', { first, R }); return first; }
  /** How you plead sets how hard the boss hits and what it drops. */
  plead(f, p) { f.atk0 ||= f.atk; f.atk = f.atk0 * p.atk; f.pay = p.gold; }
  /** The doors stay shut during a boss fight, so a hard knock can never throw you out and give the boss its health back. */
  shut() {
    const h = this.h, R = this.room, a = R.x * RW * T + 20, b = (R.x + 1) * RW * T - 20, top = R.y * RH * T + HH + 2; if (h.x < a || h.x > b) { h.x = clamp(h.x, a, b); h.vx = 0; } if (h.y < top) { h.y = top; h.vy = Math.max(0, h.vy); }
  }
  bossroom() {
    const R = this.room; if (this.boss && (this.boss.gone || R.id !== this.boss.room)) { if (!this.boss.gone) { this.boss.hp = this.boss.max; this.boss.up = 0; this.boss.mode = ''; this.boss.x = this.boss.x0; this.boss.y = this.boss.y0; this.boss.under = 0; this.foes = this.foes.filter(f => !f.minion); this.shots = []; } this.boss = null; this.emit('bossgone'); }
    if (!this.boss && R.boss && !H.beaten(R.boss)) { const f = this.foes.find(f => f.kind === R.boss), x = this.h.x / T - R.x * RW; if (f && x > 1.5 && x < RW - 1.5) { this.boss = f; f.up = 1; f.mode = 'roar'; f.mt = 90; this.emit('boss', { f }); } }
  }
  // --- how foes think ---
  think(f) {
    const h = this.h, F = f.F, W = this.W; f.t++; f.mt--; if (f.flash) f.flash--; if (f.poise) f.poise--; const dx = h.x - f.x, dy = h.y - f.y, far = Math.hypot(dx, dy); if (far > 420) return;
    if (f.burn) { f.burn--; if (f.burn % 30 === 0) { const d = Math.max(1, Math.round(this.sum.dmg * .16)); f.hp -= d; this.emit('hit', { f, d, soft: 1 }); if (f.hp <= 0 && !f.gone) { this.beat(f); return; } } }
    if (f.chill) { f.chill--; if (!F.boss) { f.vx = 0; if (!this.fly(F)) this.fallBy(f); return; } } const see = far < 130 && Math.abs(dy) < 70;
    if (f.stun) { f.stun--; f.vx *= .86; if (this.fly(F)) slide(f, W, f.hw, f.hgt, {}); else this.fallBy(f); this.touch(f); return; }
    if (F.boss) { if (this.boss === f) this.bossMind(f, dx, dy); this.touch(f); return; } const say = (m, n) => { f.said = 0; f.mode = m; f.mt = /^wind|^w_/.test(m) ? Math.round(n * WARN) : n; };
    switch (F.ai) {
      case 'hop': if (f.on) { f.vx = 0; if (f.mt <= 0) { f.face = see ? Math.sign(dx) || 1 : rnd() < .5 ? 1 : -1; if (!this.edge(f, 24)) { f.vx = f.face * 1.25 * f.sp; f.vy = see ? -4.1 : -3; f.on = false; } f.mt = see ? 34 : 70; } } this.fallBy(f); break;
      case 'walk': this.patrol(f, f.sp * (see ? 1.25 : 1), see && Math.abs(dy) < 24 ? dx : 0); if (F.guard && see && Math.abs(dx) < 30 && f.mt < -50) { say('wind', 20); } if (f.mode === 'wind' && f.mt <= 0) { say('open', 34); f.vx = f.face * 3.2; } if (f.mode === 'open' && f.mt <= 0) say('', 0); break;
      case 'charge': if (!f.mode) { this.patrol(f, .55); if (far < 120 && Math.abs(dy) < 20 && f.mt < -40) { f.face = Math.sign(dx) || 1; say('wind', 26); } } else if (f.mode === 'wind') { f.vx = 0; this.fallBy(f); if (f.mt <= 0) say('go', 54); } else if (f.mode === 'go') { f.vx = f.face * f.sp; const r = this.fallBy(f); if (r.x || this.edge(f, 6) || f.mt <= 0) { if (r.x) { this.emit('thud', f); say('open', 46); } else say('open', 20); } } else { f.vx *= .8; this.fallBy(f); if (f.mt <= 0) say('', 0); } break;
      case 'pounce': if (f.on) { this.patrol(f, f.sp * (see ? 1 : .5), see ? dx : 0); if (see && Math.abs(dx) < 84 && f.mt < -30) { say('wind', 15); } if (f.mode === 'wind') { f.vx = 0; if (f.mt <= 0) { f.vx = Math.sign(dx) * 3.1; f.vy = -4.2; f.on = false; say('', 0); } } } else this.fallBy(f); break;
      case 'swoop': if (f.mode !== 'dive' && f.mode !== 'rise') { f.x += Math.sin(f.t / 50) * .6; f.y = f.y0 + Math.sin(f.t / 22) * 4; f.face = Math.sign(dx) || 1; if (far < 120 && dy > -10 && f.mt < -50) { say('dive', 46); f.vx = clamp(dx / 30, -2.8, 2.8) * f.sp; f.vy = clamp(dy / 26, .6, 3.2); } } else if (f.mode === 'dive') { const r = slide(f, W, f.hw, f.hgt, { drop: 1 }); if (r.floor >= 0 || r.x || f.mt <= 0) say('rise', 90); } else { f.vx *= .96; f.vy = clamp((f.y0 - f.y) * .05, -1.8, 1.8); slide(f, W, f.hw, f.hgt, { drop: 1 }); if (Math.abs(f.y0 - f.y) < 5 || f.mt <= 0) { f.y0 = f.y; say('', 0); } } break;
      case 'spit': case 'lob': f.face = Math.sign(dx) || 1; f.vx = 0; this.fallBy(f); if (see && f.mt < -75) say('wind', 24); if (f.mode === 'wind' && f.mt <= 0) { say('', 0); const d = Math.abs(dx); this.fire(f, F.shot, Math.sign(dx) * (.5 + d / 65), -2.6 + dy / 60, Math.hypot(.5 + d / 65, 2.6)); if (f.lv > 20) this.fire(f, F.shot, Math.sign(dx) * (.3 + d / 95), -3.1, Math.hypot(.3 + d / 95, 3.1)); this.emit('spit', f); } break;
      case 'hover': f.face = Math.sign(dx) || 1; if (see) { f.vx = clamp((h.x - f.face * 62 - f.x) * .02, -1.1, 1.1); f.vy = clamp((h.y - 42 - f.y) * .025, -.9, .9) + Math.sin(f.t / 14) * .35; } else { f.vx *= .9; f.vy = Math.sin(f.t / 20) * .3; } slide(f, W, f.hw, f.hgt, { drop: 1 }); if (see && f.mt < -80) say('wind', 24); if (f.mode === 'wind' && f.mt <= 0) { say('', 0); this.fire(f, F.shot, dx, dy - 10 + f.hgt * .6, 2.1); this.emit('spit', f); } break;
      case 'ghost': if (far < 150) { f.face = Math.sign(dx) || 1; f.fade = h.face === -Math.sign(dx) && Math.abs(dy) < 40 && far > 26 ? Math.min(1, (f.fade || 0) + .05) : Math.max(0, (f.fade || 0) - .04); const sp = f.fade > .5 ? .25 : .95; f.x += dx / far * sp * f.sp; f.y += (dy + 4) / far * sp; } else f.y += Math.sin(f.t / 24) * .2; break;
      case 'bomb': if (!f.mode) { this.patrol(f, f.sp * (see ? 1.3 : .5), see ? dx : 0); if (far < 30) say('wind', 42); } else { f.vx = 0; this.fallBy(f); if (f.mt <= 0) { this.emit('boom', f); if (far < 46) this.damage(f.atk, f.x, F.name, f.lv); f.hp = 0; for (const o of this.foes) if (o !== f && Math.hypot(o.x - f.x, o.y - f.y) < 46) this.hitFoe(o, 1.5, f.x, false, false); this.beat(f); return; } } break;
      case 'mage': f.face = Math.sign(dx) || 1; f.y = f.y0 + Math.sin(f.t / 20) * 3; if (see && f.mt < -70) say('wind', 26); if (f.mode === 'wind' && f.mt <= 0) { for (const a of [-.25, 0, .25]) { const g = Math.atan2(dy - 8, dx) + a; this.fire(f, F.shot, Math.cos(g), Math.sin(g), 1.9); } say('away', 40); this.emit('spit', f); } if (f.mode === 'away' && f.mt <= 0) { say('', 0); for (let k = 0; k < 8; k++) { const nx = f.x0 + between(-70, 70); if (!hitWall(W, nx, f.y0 + 4, f.hw + 2, f.hgt + 4) && Math.abs(nx - h.x) > 30) { this.emit('blink', f); f.x = nx; break; } } } break;
      case 'drop': if (f.hang) { if (Math.abs(dx) < 26 && dy > 0 && dy < 170) { f.hang = false; f.vy = 1; say('', 20); this.emit('spit', f); } } else { if (f.on) this.patrol(f, .95 * f.sp, see ? dx : 0); else this.fallBy(f); if (see && f.on && f.mt < -70) { f.vy = -4.6; f.vx = Math.sign(dx) * 1.6; f.on = false; f.mt = 0; } } break;
      case 'thief': if (f.stolen) { f.face = -Math.sign(dx) || 1; f.vx = f.face * 1.55 * f.sp; const r = this.fallBy(f); if ((r.x || this.edge(f, 8)) && f.on) { f.vy = -5; f.on = false; } if (!see && f.mt < -200) { f.gone = 1; this.emit('gotaway', f); } } else this.patrol(f, f.sp * (see ? 1 : .5), see ? dx : 0); break;
      case 'slam': if (!f.mode) { this.patrol(f, f.sp, see ? dx : 0); if (see && Math.abs(dx) < 54 && Math.abs(dy) < 30 && f.mt < -40) say('wind', 34); } else if (f.mode === 'wind') { f.vx = 0; this.fallBy(f); if (f.mt <= 0) { say('open', 40); this.emit('quake', { x: f.x + f.face * 14, y: f.y, foe: 1 }); if (Math.abs(dx - f.face * 14) < 34 && Math.abs(dy) < 26) this.damage(f.atk * 1.1, f.x, F.name, f.lv); this.wave(f, f.face); } } else { this.fallBy(f); if (f.mt <= 0) say('', 0); } break;
    } this.touch(f);
  }
  fly(F) { return ['swoop', 'hover', 'ghost', 'mage'].includes(F.ai); }
  wave(f, d, m = .9) { this.shots.push({ k: 'wave', x: f.x + d * 14, y: f.y - 4, vx: d * 2.5, vy: 0, r: 8, life: 60, atk: f.atk * m, lv: f.lv, by: f.F.name }); }
  fallBy(f) { f.vy = Math.min(6, f.vy + .28); const r = slide(f, this.W, f.hw, f.hgt, {}); f.on = r.floor >= 0; if (this.W.at(Math.floor(f.x / T), Math.floor((f.y - 2) / T)) === LAVA) f.vy = -4; return r; }
  edge(f, d) { const x = f.x + f.face * (f.hw + d), y = f.y + 6, a = this.W.at(Math.floor(x / T), Math.floor(y / T)); return f.on && !(solid(a) || a === 2 || a === LADDER || a === 9); }
  patrol(f, sp, chase = 0) { if (chase && Math.abs(chase) > 8 && f.mode !== 'wind' && f.mode !== 'open') f.face = Math.sign(chase); if (f.mode === 'wind') f.vx = 0; else if (f.mode === 'open') f.vx *= .9; else f.vx = f.face * sp; if (this.edge(f, 2)) { if (chase) f.vx = 0; else { f.face *= -1; f.vx = f.face * sp; } } const r = this.fallBy(f); if (r.x && !chase && !f.mode) f.face = -r.x; if (r.x && chase && f.on && rnd() < .05) { f.vy = -4.6; } }
  touch(f) {
    const h = this.h; if (f.hang || f.under || this.dead || (f.fade || 0) > .6 || f.chill) return; if (Math.abs(h.x - f.x) < f.hw + 4 && h.y > f.y - f.hgt + 2 && h.y - HH + 3 < f.y) {
      if (H.sk('stomp') && h.vy > 1 && h.y < f.y - f.hgt * .5 && !h.dash) { h.vy = -5; h.air = this.moves.spring ? 1 : 0; this.hitFoe(f, .5 * H.sk('stomp'), null); this.emit('stomp'); return; }
      if (this.hurt || h.dash) return; if (f.F.ai === 'thief' && !f.stolen) { const g = Math.round(H.S.sackGold * .15); f.stolen = Math.max(1, g); H.S.sackGold -= g; f.mt = 0; this.hurt = 40; this.emit('stolen', { g }); return; }
      const th = this.sum.a.thorn; this.damage(f.atk, f.x, f.F.name, f.lv); if (th) this.hitFoe(f, th / 100, null, false, false);
    }
  }
  bossMind(f, dx, dy) {
    const F = f.F, h = this.h, R = this.W.rooms[f.room], left = R.x * RW * T + 30, right = left + RW * T - 60, mad = f.hp < f.max * .45; if (mad && !f.mad) { f.mad = 1; this.emit('mad', { f }); } const say = (m, n) => { f.said = 0; f.mode = m; f.mt = Math.round(n * (m.startsWith('w_') ? 1.35 * (mad ? .85 : 1) : mad ? .78 : 1)); }; f.soft = f.mode === 'rest' ? .25 : 0; let fall = true;
    const aim = n => { for (let k = 0; k < n; k++) { const g = Math.atan2(h.y - 10 - f.y + f.hgt * .6, h.x - f.x) + (k - (n - 1) / 2) * .3; this.fire(f, F.shot, Math.cos(g), Math.sin(g) - (SHOTS[F.shot].g ? .5 : 0), 2.3 + (SHOTS[F.shot].g ? 1 : 0), .75); this.shots.at(-1).ghost = 1; } this.emit('spit', f); };
    switch (f.mode) {
      case 'roar': f.vx = 0; f.face = Math.sign(dx) || 1; if (f.mt <= 0) say('rest', 20); break;
      case 'rest': f.vx *= .8; if (f.mt <= 0) { let m; do m = pick(F.moves); while (m === f.last && F.moves.length > 1); f.last = m; f.face = Math.sign(dx) || 1; f.n = 0; say('w_' + m, m === 'charge' ? 40 : 32); this.emit('tell', { f, m }); } break;
      case 'w_leap': if (f.mt <= 0) { f.vy = -7.2; f.vx = clamp(dx / 44, -3.4, 3.4); f.on = false; say('leap', 200); } break;
      case 'leap': if (f.on && f.mt < 195) { this.emit('quake', { x: f.x, y: f.y, foe: 1 }); this.wave(f, 1); this.wave(f, -1); f.vx = 0; if (mad && f.n++ < 1) say('w_leap', 14); else say('rest', 62); } break;
      case 'w_charge': f.vx = -f.face * .3; if (f.mt <= 0) say('charge', 90); break;
      case 'charge': f.vx = f.face * (mad ? 4 : 3.3); if (f.x < left + 8 && f.face < 0 || f.x > right - 8 && f.face > 0 || f.mt <= 0) { this.emit('quake', { x: f.x, y: f.y, foe: 1 }); f.vx = -f.face * 1.5; if (mad && f.n++ < 1) { f.face *= -1; say('w_charge', 22); } else say('rest', 84); } break;
      case 'w_lob': if (f.mt <= 0) { aim(mad ? 4 : 2); if (f.n++ < 2) say('w_lob', 24); else say('rest', 60); } break;
      case 'w_fan': if (f.mt <= 0) { aim(mad ? 7 : 5); if (f.n++ < (mad ? 2 : 1)) say('w_fan', 34); else say('rest', 62); } break;
      case 'w_rain': if (f.mt <= 0) { const gap = between(left, right); for (let x = left - 14; x < right + 20; x += 24) if (Math.abs(x - gap) > 30) this.shots.push({ k: F.shot, x, y: R.y * RH * T + 18, vx: 0, vy: between(.1, .9), g: .035, r: 5, life: 170, atk: f.atk * .8, lv: f.lv, by: F.name, ghost: 0 }); if (mad && f.n++ < 1) say('w_rain', 66); else say('rest', 78); this.emit('spit', f); } break;
      case 'w_burrow': if (f.mt <= 0) { f.under = 1; say('burrow', 90); this.emit('dig', f); } break;
      case 'burrow': f.vx = 0; if (f.mt > 24) f.x += clamp(dx * .07, -3, 3); f.x = clamp(f.x, left, right); if (f.mt % 6 === 0) this.emit('dust', f); if (f.mt <= 0) { f.under = 0; f.vy = -6; f.on = false; say('leap', 200); this.emit('dig', f); } break;
      case 'w_blink': if (f.mt <= 0) { this.emit('blink', f); f.x = clamp(h.x + (h.x > (left + right) / 2 ? -1 : 1) * 70, left, right); f.face = Math.sign(h.x - f.x) || 1; this.emit('blink', f); say('slash', 20); } break;
      case 'slash': if (f.mt <= 0) { aim(3); say('rest', 50); } break;
      case 'w_hoverfan': fall = false; f.vy = clamp((R.y * RH * T + 92 - f.y) * .06, -2, 2); f.y += f.vy; f.x += clamp(dx * .012, -1, 1); if (f.mt <= 0) { aim(mad ? 5 : 3); if (f.n++ < 3) say('w_hoverfan', 32); else { f.vy = 0; say('drop', 60); } } break;
      case 'drop': if (f.on) { this.emit('quake', { x: f.x, y: f.y, foe: 1 }); this.wave(f, 1); this.wave(f, -1); say('rest', 80); } break;
      case 'w_summon': if (f.mt <= 0) { if (this.foes.length < 4) for (const d of [-60, 60]) { const m = this.spawn(F.minion || 'juror', clamp(f.x + d, left, right), f.y - 50, R, '', { minion: 1, plain: 1 }); m.hp *= .5; m.max *= .5; this.emit('blink', m); } say('rest', 60); } break;
      case 'w_sweep': if (f.mt <= 0) { const y = (R.y * RH + 10) * T - (f.n & 1 ? 40 : 9); for (const d of [-1, 1]) this.shots.push({ k: F.shot, x: f.x + d * 16, y, vx: d * 2.5, vy: 0, g: 0, r: 5, life: 150, atk: f.atk * .75, lv: f.lv, by: F.name, ghost: 1 }); this.emit('spit', f); if (f.n++ < (mad ? 4 : 3)) say('w_sweep', 30); else say('rest', 70); } break;
      case 'w_gust': if (f.mt <= 0) say('gust', 130); break;
      case 'gust': f.vx = 0; f.face = Math.sign(dx) || 1; if (!h.dash) h.vx -= Math.sign(dx) * .2; if (f.mt % 5 === 0) this.emit('gust', { f }); if (f.mt > 20 && f.mt % 34 === 0) aim(mad ? 3 : 1); if (f.mt <= 0) say('rest', 80); break;
      case 'w_tide': if (f.mt <= 0) { const d = f.n & 1 ? -1 : 1; this.shots.push({ k: 'wave', x: d > 0 ? left - 8 : right + 8, y: (R.y * RH + 10) * T - 4, vx: d * 2.3, vy: 0, r: 8, life: 130, atk: f.atk * .85, lv: f.lv, by: F.name }); this.emit('quake', { x: d > 0 ? left : right, y: (R.y * RH + 10) * T, foe: 1 }); if (f.n++ < (mad ? 5 : 3)) say('w_tide', 34); else say('rest', 76); } break;
    } if (fall) { const was = f.x; this.fallBy(f); if (f.x < left || f.x > right) f.x = clamp(was, left, right); }
  }
}
void ROCK; void RELICS; void UNIQUES; void WEAPONS; void BOSSES;
