// The rules: moving, hitting, powers. No drawing here, so sim.mjs can play it without a screen.
// view.js and sound.js listen to w.events, which is emptied every frame.
import { FOES, ELITES, POWERS, foeHp, foeDmg, xpFor } from './data.js';
import { makeFoe, stepFoe } from './foes.js';

export const STEP = 1 / 60, GRAV = 40, LANE_Z = [1.25, -1.25];
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const hits = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
export const box = e => ({ x0: e.x - e.w / 2, x1: e.x + e.w / 2, y0: e.y, y1: e.y + e.h });
export const maskOf = e => e.both ? 3 : 1 << e.lane;
const CELL = 8;

export class World {
  constructor(level, sheet, opts = {}) {
    Object.assign(this, { level, s: sheet, opts, t: 0, events: [], foes: [], shots: [], zones: [], drops: [], pals: [], freeze: 0, slow: 0, over: null, rand: opts.rand || Math.random, nextId: 1, gates: [], fight: null });
    this.found = opts.found || 0; this.gotSeeds = 0; this.stats = { downs: 0, falls: 0, hurt: 0, foes: 0, dew: 0, xp: 0, best: 0 };
    this.solids = level.solids.map(s => ({ ...s })); this.movers = level.movers.map(m => ({ ...m }));
    this.cells = new Map(); this.solids.forEach(s => this.index(s));
    this.crates = level.crates.map(c => ({ ...c, w: .95, h: .95, id: this.nextId++ }));
    this.springs = level.springs.map(s => ({ ...s })); this.flags = level.flags.map(f => ({ ...f }));
    this.dew = level.dew.map(d => ({ ...d })); this.seeds = level.seeds.map((d, i) => ({ ...d, i, old: !!(this.found & 1 << i) }));
    this.arenas = level.arenas.map(a => ({ ...a, waves: a.waves?.map(w => w.map(f => ({ ...f }))) }));
    this.shrine = level.shrine && { ...level.shrine };
    this.waiting = level.foes.map(f => ({ ...f })).sort((a, b) => a.x - b.x);
    const x = opts.x ?? 0;
    this.p = { hero: true, x, y: opts.y ?? 0, w: .66, h: .92, vx: 0, vy: 0, lane: 0, face: 1, ground: false, coyote: 0, jumpBuf: 0, hp: sheet.hp, max: sheet.hp, sap: Math.min(sheet.sapMax, sheet.sapStart), inv: 0, hop: 9, hopCd: 0, poke: 9, pokeCd: 0, combo: 0, comboT: 0, air: 0, roll: 0, stun: 0, web: 0, bubble: sheet.has.shield ? 1 : 0, bubbleT: 0, spite: 0, moulted: false, second: false, regenT: 0, dead: 0, dive: false, safe: { x, y: opts.y ?? 0, lane: 0 }, cast: 0 };
    this.spawnAt = { x, y: opts.y ?? 0 };
    this.rainT = this.rollT = 0;
    if (sheet.worn.moth) this.pal('moth', Infinity);
  }
  emit(type, data = {}) { this.events.push({ type, ...data }); }
  index(s) { for (let c = Math.floor(s.x0 / CELL); c <= Math.floor(s.x1 / CELL); c++) { if (!this.cells.has(c)) this.cells.set(c, []); this.cells.get(c).push(s); } }
  near(x0, x1) { const out = new Set(); for (let c = Math.floor(x0 / CELL); c <= Math.floor(x1 / CELL); c++) for (const s of this.cells.get(c) || []) if (s.x0 < x1 && s.x1 > x0) out.add(s); for (const g of this.gates) out.add(g); return out; }

  // ---------- moving about ----------
  /** Move a body, stopping at anything solid in its lane. Returns what it touched. */
  slide(e, dt) {
    const mask = maskOf(e), hit = { wall: 0, floor: null, roof: false };
    let nx = e.x + e.vx * dt;
    for (const s of this.near(Math.min(e.x, nx) - e.w, Math.max(e.x, nx) + e.w)) {
      if (s.one || s.gone || !(s.mask & mask) || s.y1 <= e.y + .001 || s.y0 >= e.y + e.h || (s.gate && e.gateFree)) continue;
      if (nx + e.w / 2 > s.x0 && nx - e.w / 2 < s.x1) {
        if (s.y1 - e.y <= .3 && e.vy <= 0 && e.ground) { e.y = s.y1; continue; } // a small step up
        if (e.x <= s.x0 && e.vx > 0) { nx = Math.min(nx, s.x0 - e.w / 2 - .001); hit.wall = 1; } else if (e.x >= s.x1 && e.vx < 0) { nx = Math.max(nx, s.x1 + e.w / 2 + .001); hit.wall = -1; }
      }
    }
    e.x = nx;
    let ny = e.y + e.vy * dt; const x0 = e.x - e.w / 2 + .02, x1 = e.x + e.w / 2 - .02;
    for (const s of this.near(x0, x1)) {
      if (s.gone || !(s.mask & mask)) continue;
      if (e.vy <= 0 && e.y >= s.y1 - (s.one ? .12 : .35) && ny <= s.y1) { if (!hit.floor || s.y1 > hit.floor.y1) hit.floor = s; }
      else if (!s.one && e.vy > 0 && e.y + e.h <= s.y0 + .05 && ny + e.h >= s.y0) { ny = s.y0 - e.h - .001; e.vy = 0; hit.roof = true; }
    }
    if (e.vy <= .01) for (const m of this.movers) if (m.mask & mask && x1 > m.x0 && x0 < m.x1 && e.y >= m.y1 - .2 - Math.abs(m.dy || 0) && ny <= m.y1 + .02 && (!hit.floor || m.y1 > hit.floor.y1)) hit.floor = m;
    if (hit.floor) { ny = hit.floor.y1; e.vy = 0; e.ground = true; e.on = hit.floor; } else { e.ground = false; e.on = null; }
    e.y = ny; return hit;
  }
  /** Top of the ground under a point, or null over a hole. */
  floorAt(x, lane, from = 1e9, solidOnly) { let top = null; for (const s of this.near(x - .01, x + .01)) if (!s.gate && !s.gone && s.mask & 1 << lane && s.y1 <= from + .3 && !(solidOnly && s.one) && (top === null || s.y1 > top)) top = s.y1; return top; }
  /** Is a body free to stand in the other lane? */
  laneFree(e, lane) { const b = box(e), y0 = b.y0 + .3; for (const s of this.near(b.x0, b.x1)) if (!s.one && !s.gone && !s.gate && s.mask & 1 << lane && s.y0 < b.y1 - .05 && s.y1 > y0) return false; for (const c of this.crates) if (c.lane === lane && hits({ ...b, y0 }, { x0: c.x - .47, x1: c.x + .47, y0: c.y, y1: c.y + .95 })) return false; return true; }
  spikeAt(x, y, lane, pad = 0) { return this.level.spikes.some(s => s.mask & 1 << lane && x > s.x0 - pad && x < s.x1 + pad && y > s.y - .5 && y < s.y + .42); }

  // ---------- one step ----------
  step(inp) {
    const dt = STEP; this.wall = (this.wall || 0) + dt;
    if (this.freeze > 0) { this.freeze -= dt; if (inp.pokeP) this.keep = 'poke'; if (inp.jumpP) this.p.jumpBuf = .12; return; }
    if (this.keep) { inp = { ...inp, pokeP: true }; this.keep = null; }
    this.t += dt; if (this.slow > 0) this.slow -= dt;
    const fdt = dt * (this.slow > 0 ? .35 : 1);
    for (const m of this.movers) { const a = Math.PI * 2 * (this.t / m.time + m.phase), x = m.cx + Math.sin(a) * m.ax, y = m.cy + Math.sin(a) * m.ay; m.dx = m.x0 === undefined ? 0 : x - m.w / 2 - m.x0; m.dy = m.y1 === undefined ? 0 : y - m.y1; m.x0 = x - m.w / 2; m.x1 = x + m.w / 2; m.y1 = y; m.y0 = y - .3; }
    for (const s of this.solids) if (s.kind === 'petal' && s.fall > 0) { s.fall += dt; if (s.fall > .55 && !s.gone) { s.gone = true; this.emit('petal', { x: (s.x0 + s.x1) / 2, y: s.y1 }); } if (s.fall > 3.2) { s.gone = false; s.fall = 0; } }
    this.hero(inp, dt);
    this.wake(); this.arena();
    for (const f of this.foes) if (!f.dead) stepFoe(this, f, fdt);
    this.weather(fdt); this.shoot(dt, fdt); this.burn(dt, fdt); this.helpers(dt); this.gather(dt);
    this.foes = this.foes.filter(f => !f.dead && (f.arena || f.x > this.p.x - 34));
  }

  hero(inp, dt) {
    const p = this.p, s = this.s, tr = s.tree;
    if (p.dead > 0) { p.dead -= dt; if (p.dead <= 0) this.rise(); return; }
    for (const k of ['inv', 'hopCd', 'pokeCd', 'comboT', 'stun', 'web', 'jumpBuf', 'coyote', 'cast']) if (p[k] > 0) p[k] -= dt;
    p.hop += dt; p.poke += dt;
    if (s.has.shield && !p.bubble) { p.bubbleT -= dt; if (p.bubbleT <= 0) { p.bubble = 1; this.emit('bubble', { x: p.x, y: p.y, lane: p.lane }); } }
    if (s.sapTime) p.sap = Math.min(s.sapMax, p.sap + s.sapTime * dt);
    if (tr.regen && (p.regenT += dt * tr.regen) > 2) { p.regenT = 0; p.hp = Math.min(p.max, p.hp + 1); }
    // Running
    const drag = p.web > 0 ? .45 : 1, want = p.stun > 0 ? 0 : clamp(inp.move || 0, -1, 1) * s.speed * drag;
    if (p.roll > 0) { p.roll -= dt; p.vx = p.face * 12.5; this.brush('roll', 1.5 * (s.has.prick && s.combos.Conker ? 2 : 1), .3); }
    else if (p.dashT > 0) { p.dashT -= dt; p.vx = p.face * 15; if (s.combos['Beetle Juice']) this.brush('dash', .8, .3); }
    else if (p.hookT > 0) { p.hookT -= dt; }
    else if (p.stun <= 0) { const a = p.ground ? 70 : 46; p.vx += clamp(want - p.vx, -a * dt, a * dt); }
    if (want && p.stun <= 0 && p.roll <= 0 && (p.poke > .16 || !p.ground)) p.face = Math.sign(want);
    if (p.on && p.on.dx !== undefined) p.x += p.on.dx;
    // Jumping: forgiving at the edge of a ledge, and just before landing
    if (inp.jumpP) p.jumpBuf = .13;
    if (p.ground) { p.coyote = .11; p.air = 0; p.dive = false; }
    if (p.jumpBuf > 0 && p.stun <= 0) {
      if (p.coyote > 0) { p.vy = s.jump * (p.web > 0 ? .8 : 1); p.jumpBuf = p.coyote = 0; p.ground = false; p.cut = true; p.jumps = (p.jumps || 0) + 1; this.emit('jump', { x: p.x, y: p.y, lane: p.lane }); }
      else if (s.has.wings && !p.air) { p.air = 1; p.vy = s.jump * .92; p.jumpBuf = 0; p.cut = true; p.dive = false; this.emit('flap', { x: p.x, y: p.y, lane: p.lane }); }
    }
    if (p.cut && !inp.jump && p.vy > 5) { p.vy = 5; p.cut = false; }
    p.vy -= GRAV * (p.vy < 0 ? 1.12 : 1) * dt; if (p.dashT > 0 && !p.ground) p.vy = Math.max(p.vy, 0);
    const glide = tr.glide && inp.jump && p.vy < -2.6 && !p.dive; if (glide) p.vy = -2.6; p.gliding = !!glide;
    p.vy = Math.max(p.vy, p.dive ? -26 : -20);
    // Hopping lanes: also the dodge
    if (inp.hopP && p.hopCd <= 0 && p.stun <= 0) this.hop();
    // Poking
    if ((inp.pokeP || inp.poke) && p.pokeCd <= 0 && p.stun <= 0 && p.roll <= 0) this.poke(inp.pokeP);
    if (inp.s1P) this.power(0); if (inp.s2P) this.power(1);
    const wasAir = !p.ground, fall = p.vy, hit = this.slide(p, dt);
    for (const c of this.crates) if (c.lane === p.lane && Math.abs(c.x - p.x) < .8 && p.y < c.y + .94 && p.y + p.h > c.y) { if (fall <= 0 && p.y > c.y + .5) { p.y = c.y + .95; p.vy = 0; p.ground = true; } else p.x = c.x + Math.sign(p.x - c.x || -1) * .81; if (p.roll > 0 || p.dashT > 0) this.smash(c); }
    if (hit.wall && p.roll > 0) p.roll = 0;
    if (wasAir && p.ground) { this.emit('land', { x: p.x, y: p.y, lane: p.lane, hard: fall < -14 }); if (p.dive) { p.dive = false; this.zone({ x0: p.x - 1.4, x1: p.x + 1.4, y0: p.y, y1: p.y + 1.2, mask: 1 << p.lane, team: 'hero', delay: 0, life: .1, dmg: s.dmg * 1.6, kind: 'thud' }); this.emit('thud', { x: p.x, y: p.y, lane: p.lane }); } if (p.slam) { this.waves(p, 'hero', s.power * (p.slam > 1 ? 3.4 : 1.7)); p.slam = 0; } }
    if (hit.floor?.kind === 'petal' && !hit.floor.fall) { hit.floor.fall = .01; this.emit('creak', { x: p.x, y: p.y }); }
    if (p.ground && hit.floor && hit.floor.kind === 'ground' && p.x - .7 > hit.floor.x0 && p.x + .7 < hit.floor.x1 && !this.spikeAt(p.x, p.y, p.lane, .8)) p.safe = { x: p.x, y: p.y, lane: p.lane };
    for (const q of this.springs) if (q.mask & 1 << p.lane && Math.abs(q.x - p.x) < .85 && p.vy <= 0 && p.y >= q.y - .1 && p.y < q.y + .55) { p.vy = q.power; p.ground = false; p.cut = false; p.air = 0; p.dive = false; q.squash = 1; this.emit('spring', { x: q.x, y: q.y, lane: p.lane }); }
    for (const q of this.springs) q.squash = Math.max(0, q.squash - dt * 3);
    if (p.vy <= 0 && this.spikeAt(p.x, p.y, p.lane, .1) && p.inv <= 0 && p.roll <= 0) { if (this.hurt(12 * foeDmg(this.level.id, this.level.plus), { x: p.x - p.face }, { pierce: true })) p.vy = 11; }
    if (p.y < this.pitBottom()) this.pit();
    this.stomp(fall);
  }
  pitBottom() { return Math.min(this.p.safe.y, 0) - 7; }
  hop() {
    const p = this.p, to = 1 - p.lane; p.hopCd = .3;
    if (!this.laneFree(p, to)) { this.emit('bump', { x: p.x, y: p.y, lane: p.lane }); return; }
    // Hopping away from something that was about to land
    if (this.s.tree.parry && this.danger(p.lane)) { this.slow = Math.max(this.slow, 1.4); p.sap = Math.min(this.s.sapMax, p.sap + 25); this.emit('parry', { x: p.x, y: p.y, lane: to }); }
    p.lane = to; p.hop = 0; p.inv = Math.max(p.inv, .24); if (this.s.has.dash) { p.dashT = .16; p.inv = Math.max(p.inv, .3); }
    this.stats.hops = (this.stats.hops || 0) + 1; this.emit('hop', { x: p.x, y: p.y, lane: to });
  }
  danger(lane) { const p = this.p; return this.zones.some(z => z.team === 'foe' && z.mask & 1 << lane && z.delay > 0 && z.delay < .35 && p.x > z.x0 - .4 && p.x < z.x1 + .4) || this.shots.some(q => q.team === 'foe' && q.mask & 1 << lane && Math.abs(q.x - p.x) < 2.6 && Math.sign(q.vx) === Math.sign(p.x - q.x)) || this.foes.some(f => f.lunge && maskOf(f) & 1 << lane && Math.abs(f.x - p.x) < 2.8); }

  // ---------- hitting ----------
  poke(fresh) {
    const p = this.p, s = this.s, sn = s.snout;
    if (!p.ground && s.tree.dive && fresh && !p.dive && p.vy < 6 && (this.floorAt(p.x, p.lane, p.y) ?? -99) < p.y - 1.3) { p.dive = true; p.vy = -22; p.pokeCd = .3; this.emit('dive', { x: p.x, y: p.y, lane: p.lane }); return; }
    p.combo = p.comboT > 0 ? (p.combo + 1) % 3 : 0; p.pokeCd = 1 / s.rate; p.comboT = p.pokeCd + .35; p.poke = 0; this.stats.pokes = (this.stats.pokes || 0) + 1;
    const last = p.combo === 2; if (last) p.pokeCd *= 1.25;
    let dmg = s.dmg * (last ? 1.6 * (1 + .3 * (s.tree.finish || 0)) : 1); if (p.spite) { dmg *= 3; p.spite = 0; }
    if (p.ground && p.roll <= 0) p.vx += p.face * 2.2;
    const reach = s.reach * (last ? 1.2 : 1), b = { x0: p.face > 0 ? p.x - .3 : p.x - reach, x1: p.face > 0 ? p.x + reach : p.x + .3, y0: p.y - .35, y1: p.y + 1.5 };
    const mask = sn.both || (last && s.tree.wide) ? 3 : 1 << p.lane; let n = 0;
    this.emit('poke', { x: p.x, y: p.y, lane: p.lane, face: p.face, combo: p.combo, both: mask === 3 });
    for (const f of this.foes) if (!f.dead && !f.hidden && maskOf(f) & mask && hits(b, box(f)) && this.strike(f, dmg, { kind: 'poke', from: p.x, lane: p.lane, heavy: sn.heavy, last, push: last ? 7 : 3 })) n++;
    for (const c of [...this.crates]) if (mask & 1 << c.lane && hits(b, box(c))) this.smash(c);
    for (const q of this.shots) if (q.team === 'foe' && !q.wave && q.mask & mask && hits({ ...b, x0: b.x0 - .3, x1: b.x1 + .3 }, { x0: q.x - q.r, x1: q.x + q.r, y0: q.y - q.r, y1: q.y + q.r })) { q.team = 'hero'; q.vx = p.face * Math.max(11, Math.abs(q.vx) * 1.5); q.vy = q.g ? 3 : 0; q.dmg = s.dmg * 2.2 * (s.worn.mirror ? 3 : 1); q.life = 2; q.back = true; n++; this.emit('reflect', { x: q.x, y: q.y, lane: p.lane }); }
    if (sn.shot) this.shot({ kind: 'note', x: p.x + p.face * .8, y: p.y + .55, vx: p.face * 13, mask: 1 << p.lane, team: 'hero', dmg: dmg * .6, life: .75, r: .3 });
    if (last && s.tree.shock) this.shot({ kind: 'wave', wave: true, x: p.x + p.face, y: p.y, vx: p.face * 11, mask: 1 << p.lane, team: 'hero', dmg: s.dmg * .9, life: .7, r: .45 });
    if (n) this.freeze = Math.max(this.freeze, last ? .07 : .035);
  }
  /** Hit a foe. Returns false if it was blocked or missed. */
  strike(f, dmg, o = {}) {
    if (f.dead || f.hidden || f.safe > 0) return false;
    const p = this.p, s = this.s, at = { x: f.x, y: f.y + f.h * .7, lane: f.lane };
    if (f.blocks?.(this, f, o)) { this.emit('block', at); if (o.kind === 'poke') { p.vx = -p.face * 5; } return false; }
    let mult = 1, luck = this.rand() < s.crit || (s.combos['Perfect Timing'] && this.slow > 0);
    if (luck) mult *= 2.5; if (f.hp < f.max * .4) mult *= 1 + .2 * (s.tree.exec || 0);
    if (s.has.anger && p.hp < p.max * (s.combos['Crust Never Sleeps'] ? .7 : .5)) mult *= 1.6;
    if (f.id === 'twin' && s.worn.photo) mult *= 1.2; if (f.soft) mult *= f.soft;
    const n = Math.max(1, Math.round(dmg * mult)); f.hp -= n; f.flash = .12; f.hitT = 0; f.woke = true;
    if (!f.heavy && !f.boss || (f.id === 'twin' && o.last && f.poise <= 0)) { f.stun = Math.max(f.stun || 0, o.last ? .32 : .2); if (o.from !== undefined && !f.fixed) f.vx = Math.sign(f.x - o.from || 1) * (o.push || 2); f.onHit?.(this, f); }
    if (o.kind === 'poke') p.sap = Math.min(s.sapMax, p.sap + s.sapHit);
    if (s.has.sucker) p.hp = Math.min(p.max, p.hp + n * .05 * (o.thorn && s.combos['Rose to the Occasion'] ? 3 : 1));
    if (s.snout.greed && o.kind === 'poke') this.spill(f.x, f.y + f.h, 1, f.lane);
    if (luck && s.worn.frost && !f.boss) f.stun = 1.2, f.iced = 1.2;
    if (o.last && o.kind === 'poke' && s.worn.match) this.poison(f, s.dmg * .35, 3, 'fire');
    this.emit('hit', { ...at, n, luck, last: o.last, kind: o.kind, boss: f.boss });
    if (f.hp <= 0) this.fell(f, o); return true;
  }
  poison(f, dps, time, kind = 'spore') { f.dot = { dps, time, kind, tick: 0 }; }
  fell(f, o) {
    if (f.encore?.(this, f)) return;
    f.dead = true; if (f.fake) { this.emit('pop', { x: f.x, y: f.y, lane: f.lane }); return; }
    const d = f.def, k = f.elite ? 2.5 : 1, xp = Math.round(d.xp * k * (1 + .13 * this.level.id) * (1 + .8 * this.level.plus) * this.s.xp * (f.gift ?? 1));
    this.stats.foes++; this.stats.xp += xp; this.emit('fell', { x: f.x, y: f.y, lane: f.lane, id: f.id, boss: f.boss, xp, elite: f.elite, w: f.w, h: f.h });
    this.spill(f.x, f.y + f.h * .5, Math.round(d.dew * k * (f.gift ?? 1)), f.lane); this.opts.onXp?.(xp, f);
    if (o.kind === 'power' && this.s.tree.third && o.cost) { this.p.sap = Math.min(this.s.sapMax, this.p.sap + o.cost); o.cost = 0; }
    f.onFell?.(this, f);
  }
  spill(x, y, n, lane) { const big = n > 24 ? 5 : 1; for (let i = 0; i < n; i += big) this.drops.push({ x, y, vx: (this.rand() - .5) * 7, vy: 5 + this.rand() * 6, lane, n: Math.min(big, n - i), life: 14 }); }
  smash(c) { const i = this.crates.indexOf(c); if (i < 0) return; this.crates.splice(i, 1); this.emit('smash', { x: c.x, y: c.y, lane: c.lane }); this.spill(c.x, c.y + .5, 3 + Math.floor(this.rand() * 4), c.lane); if (this.rand() < .3) this.drops.push({ x: c.x, y: c.y + .5, vx: 0, vy: 7, lane: c.lane, kind: 'berry', life: 14 }); }
  brush(tag, k, gap) { const p = this.p, b = { x0: p.x - .6, x1: p.x + .6, y0: p.y - .1, y1: p.y + 1.2 }; for (const f of this.foes) if (!f.dead && !f.hidden && maskOf(f) & 1 << p.lane && hits(b, box(f)) && !((f.brushed || 0) > this.t)) { f.brushed = this.t + gap; this.strike(f, this.s.power * k, { kind: 'power', from: p.x - p.face, lane: p.lane, push: 6, heavy: true }); } }
  stomp(fall) {
    const p = this.p; if (p.dead > 0) return; const pb = box(p);
    for (const f of this.foes) {
      if (f.dead || f.hidden || f.touch === false || f.stun > 0 && !f.boss || !(maskOf(f) & 1 << p.lane) || !hits(pb, box(f))) continue;
      if (fall < -1 && p.y > f.y + f.h * .45 && !f.spiky && !f.bristle) { p.vy = this.s.worn.spring ? 17 : 12.5; p.air = 0; p.cut = false; p.ground = false; const dive = p.dive; p.dive = false; p.inv = Math.max(p.inv, .12); this.strike(f, this.s.dmg * (dive ? 2.4 : 1) * this.s.stomp, { kind: 'stomp', heavy: true, last: true }); this.emit('stomp', { x: f.x, y: f.y + f.h, lane: f.lane }); return; }
      if (p.inv <= 0 && p.roll <= 0 && !(p.dashT > 0)) { this.hurt(f.dmg * (f.lunge ? 1 : .7), f); f.onTouch?.(this, f); }
    }
  }
  hurt(n, from, o = {}) {
    const p = this.p, s = this.s; if (p.inv > 0 || p.dead > 0 || p.roll > 0 || this.over) return false;
    if (p.bubble && !o.pierce) { p.bubble = 0; p.bubbleT = 10; p.inv = .7; this.emit('blocked', { x: p.x, y: p.y, lane: p.lane }); return true; }
    n = Math.max(1, Math.round(n * (1 - s.armour) * s.extra)); p.hp -= n; p.inv = o.tick ? .35 : .95; this.stats.hurt += n;
    if (!o.tick) { p.stun = .2; p.vx = Math.sign(p.x - (from?.x ?? p.x - p.face) || 1) * 7; p.vy = Math.max(p.vy, 5); p.hookT = 0; if (s.tree.spite) p.spite = 1; this.freeze = .06; }
    this.emit('hurt', { x: p.x, y: p.y, lane: p.lane, n, tick: o.tick });
    if (from?.def && from.hp > 0) { from.drink?.(this, from, n); if (s.has.prick) this.strike(from, n * 4, { kind: 'prick' }); }
    if (p.hp <= 0) {
      if (s.tree.second && !p.second) { p.second = true; p.hp = 1; p.inv = 1.6; this.emit('second', { x: p.x, y: p.y, lane: p.lane }); }
      else if (s.has.moult && !p.moulted) { p.moulted = true; p.hp = p.max * (s.combos['Life Insurance'] ? 1 : .5); p.inv = 2; this.emit('moult', { x: p.x, y: p.y, lane: p.lane }); }
      else this.down();
    }
    return true;
  }
  down() { const p = this.p; p.hp = 0; p.dead = 1.5; p.vx = p.vy = 0; p.roll = 0; this.stats.downs++; this.emit('down', { x: p.x, y: p.y, lane: p.lane }); }
  pit() { const p = this.p; this.stats.falls++; this.emit('fall', { x: p.x, y: p.y }); if (!this.s.tree.pit) p.hp -= Math.round(p.max * .12); if (p.hp <= 0) { this.down(); return; } Object.assign(p, { x: p.safe.x, y: p.safe.y + .1, lane: p.safe.lane, vx: 0, vy: 0, inv: 1.2, dive: false, slam: 0, roll: 0, dashT: 0, hookT: 0 }); this.emit('back', { x: p.x, y: p.y, lane: p.lane }); }
  /** Back at the last flag. Any fight there starts again. */
  rise() {
    const p = this.p; Object.assign(p, { hp: p.max, x: this.spawnAt.x, y: this.spawnAt.y, lane: 0, vx: 0, vy: 0, inv: 1.5, sap: Math.max(p.sap, 50), bubble: this.s.has.shield ? 1 : 0, web: 0, stun: 0, hookT: 0, dashT: 0, dive: false, slam: 0 }); p.safe = { x: p.x, y: p.y, lane: 0 };
    this.shots = []; this.zones = []; this.slow = 0;
    if (this.fight) { const a = this.fight; this.fight = null; a.on = false; a.wave = 0; a.left = null; this.gates = []; this.foes = this.foes.filter(f => !f.arena); this.pals = this.pals.filter(q => q.life === Infinity); a.tries = (a.tries || 0) + 1; }
    this.emit('rise', { x: p.x, y: p.y, lane: 0 });
  }

  // ---------- powers ----------
  power(slot) {
    const p = this.p, id = this.s.load[slot]; if (!id || p.dead > 0 || p.stun > 0 || p.cast > 0) return;
    const cost = Math.round(POWERS[id].sap * this.s.sapCost * (id === 'hook' && this.s.combos['To the Point'] ? .5 : 1));
    if (p.sap < cost) { this.emit('nosap', {}); return; }
    if (this.cast(id, cost) === false) return;
    p.sap -= cost; p.cast = .3; this.stats.casts = (this.stats.casts || 0) + 1; this.emit('cast', { id, x: p.x, y: p.y, lane: p.lane, face: p.face });
  }
  cast(id, cost) {
    const p = this.p, s = this.s, d = s.power, L = 1 << p.lane, o = { cost };
    switch (id) {
      case 'roll': p.roll = .62; p.inv = Math.max(p.inv, .65); break;
      case 'spit': for (const vy of [-.8, 1.6, 4]) this.shot({ kind: 'seed', x: p.x + p.face * .6, y: p.y + .6, vx: p.face * 14, vy, g: 5, mask: L, team: 'hero', dmg: d * 1.25, life: 1.1, r: .24, venom: s.combos['Bad Seed'], o }); break;
      case 'pound': if (p.ground) { this.waves(p, 'hero', d * 1.7, o); } else { p.vy = -24; p.dive = true; p.slam = s.combos['Drop in the Ocean'] ? 2 : 1; } break;
      case 'spore': this.zone({ x0: p.x - 2.4, x1: p.x + 2.4, y0: p.y - .5, y1: p.y + 2.4, mask: 3, team: 'hero', delay: 0, life: 4.5, tick: .5, dmg: d * .42, kind: 'spore', o }); break;
      case 'bees': for (let i = 0; i < 3; i++) this.pal('bee', 10); break;
      case 'thorn': for (let i = 0; i < 6; i++) this.zone({ x0: p.x + p.face * (1.2 + i * 1.05) - .55, x1: p.x + p.face * (1.2 + i * 1.05) + .55, y: 0, y0: p.y - .3, y1: p.y + 1.7, mask: L, team: 'hero', delay: i * .05, life: .5, dmg: d * 2.1, kind: 'thorn', key: 'th' + this.t, o: { ...o, thorn: true } }); break;
      case 'time': this.slow = 4; break;
      case 'web': this.shot({ kind: 'web', x: p.x + p.face * .7, y: p.y + .6, vx: p.face * 12, mask: 3, team: 'hero', dmg: d * .6, life: 1, r: .7, pierce: true, o }); break;
      case 'bolt': { const near = this.foes.filter(f => !f.dead && !f.hidden && Math.abs(f.x - p.x) < 9 && Math.abs(f.y - p.y) < 7).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x)).slice(0, 4); if (!near.length) return false; for (const f of near) { this.emit('bolt', { x: f.x, y: f.y, lane: f.lane }); this.strike(f, d * 2.3 * (near.length === 1 ? 1.35 : 1) * (s.combos['Live Wire'] && f.webbed > 0 ? 2 : 1), { kind: 'power', heavy: true, ...o }); } break; }
      case 'decoy': this.pal('decoy', 5); if (s.combos['Shellf Defence']) p.bubble = 1; p.inv = Math.max(p.inv, .3); break;
      case 'hook': { const f = this.foes.filter(f => !f.dead && !f.hidden && Math.abs(f.x - p.x) < 9 && Math.abs(f.y + f.h / 2 - p.y - .5) < 4.5).sort((a, b) => (Math.sign(a.x - p.x) !== p.face) - (Math.sign(b.x - p.x) !== p.face) || Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0]; if (!f) return false; p.face = Math.sign(f.x - p.x) || p.face; if (!f.both && this.laneFree(p, f.lane)) p.lane = f.lane; p.hop = 0; p.inv = Math.max(p.inv, .5); this.emit('hook', { x: p.x, y: p.y, tx: f.x, ty: f.y + f.h / 2, lane: p.lane }); const T = .16; p.vx = (f.x - p.face * (f.w / 2 + .5) - p.x) / T; p.vy = clamp((f.y + .2 - p.y) / T, -20, 20); p.hookT = T; this.strike(f, d * 2.6, { kind: 'power', heavy: true, from: p.x, push: 2, last: true, ...o }); break; }
      case 'honey': if (p.hp >= p.max) return false; p.hp = Math.min(p.max, p.hp + p.max * .35); if (s.combos['Home Sweet Comb']) for (let i = 0; i < 3; i++) this.pal('bee', 10); this.emit('heal', { x: p.x, y: p.y, lane: p.lane, n: Math.round(p.max * .35) }); break;
    }
  }
  /** Ground waves both ways, on both lanes. */
  waves(e, team, dmg, o) { for (const f of [-1, 1]) this.shot({ kind: 'wave', wave: true, x: e.x + f * .7, y: e.y, vx: f * (team === 'hero' ? 11 : 8), mask: 3, team, dmg, life: team === 'hero' ? .75 : 2.2, r: .5, pierce: true, o }); this.emit('slam', { x: e.x, y: e.y, lane: e.lane, team }); }
  shot(q) { q = { vy: 0, g: 0, life: 3, r: .3, id: this.nextId++, hitSet: new Set(), ...q }; this.shots.push(q); return q; }
  zone(z) { z = { delay: 0, life: .2, id: this.nextId++, hitSet: new Set(), next: 0, ...z }; z.lead = z.delay; this.zones.push(z); return z; }
  pal(kind, life) { const p = this.p; if (kind === 'decoy') this.pals = this.pals.filter(q => q.kind !== 'decoy'); this.pals.push({ kind, x: p.x + (this.rand() - .5) * (kind === 'decoy' ? 0 : 2), y: p.y + (kind === 'decoy' ? 0 : 1.4), lane: p.lane, vx: 0, vy: 0, life, t: this.rand() * 6, cd: .4, id: this.nextId++, hp: 40, w: .7, h: .9, face: p.face }); }
  /** What foes go for: you, or your decoy if there is one. */
  aim(f) { const d = this.pals.find(q => q.kind === 'decoy'); return d && !f.boss ? d : this.p; }

  shoot(dt, fdt) {
    const p = this.p;
    for (const q of this.shots) {
      const t = q.team === 'foe' ? fdt : dt; q.life -= t; q.vy -= q.g * t; q.x += q.vx * t; q.y += q.vy * t;
      if (q.spin) q.a = (q.a || 0) + q.spin * t; if (q.home) { q.vx += Math.sign(p.x - q.x) * q.home * t; }
      if (q.wave) { const l = q.mask & 1 ? 0 : 1, a = this.floorAt(q.x, l, q.y + .5), b = q.mask === 3 ? this.floorAt(q.x, 1, q.y + .5) : a, top = Math.max(a ?? -99, b ?? -99); if (top < q.y - 1.2) q.life = 0; else q.y = top; }
      else { const l = q.mask & 1 ? 0 : 1, fl = this.floorAt(q.x, l, q.y + .4); if (fl !== null && q.y - q.r * .5 < fl && !q.ghost && q.vy <= 0) { q.y = fl; q.landed = true; q.life = 0; } }
      for (const s of this.near(q.x, q.x + .01)) if (!s.one && s.mask & q.mask && q.y > s.y0 && q.y < s.y1 - .15 && !q.ghost) q.life = 0;
      const b = { x0: q.x - q.r, x1: q.x + q.r, y0: q.y - (q.wave ? 0 : q.r), y1: q.y + (q.wave ? .75 : q.r) };
      if (q.team === 'foe') {
        const d = this.pals.find(a => a.kind === 'decoy' && 1 << a.lane & q.mask && hits(b, box(a))); if (d) { d.hp -= 20; q.life = 0; }
        if (q.mask & 1 << p.lane && hits(b, box(p)) && p.inv <= 0 && !q.hitSet.has(p)) { q.hitSet.add(p); if (this.hurt(q.dmg, q.src || q)) { if (q.kind === 'web') { p.web = 2.2; this.emit('webbed', { x: p.x, y: p.y, lane: p.lane }); } if (!q.pierce) q.life = 0; } }
      } else {
        for (const f of this.foes) if (!f.dead && !f.hidden && maskOf(f) & q.mask && !q.hitSet.has(f) && hits(b, box(f))) { q.hitSet.add(f); const ok = this.strike(f, q.dmg, { kind: q.back ? 'back' : q.o ? 'power' : 'shot', from: q.x - Math.sign(q.vx), lane: f.lane, last: q.wave, heavy: q.wave || q.back, cost: q.o?.cost }); if (q.o) q.o.cost &&= q.o.cost; if (ok && q.kind === 'web') { f.webbed = f.boss ? 1 : 3; } if (ok && q.venom) this.poison(f, q.dmg * .4, 3); if (!q.pierce) { q.life = 0; break; } }
        for (const c of [...this.crates]) if (1 << c.lane & q.mask && hits(b, box(c))) this.smash(c);
      }
      if (q.life <= 0) { this.emit('splat', { x: q.x, y: q.y, kind: q.kind, lane: q.mask & 1 ? 0 : 1 }); if (q.burst) q.burst(q); }
    }
    this.shots = this.shots.filter(q => q.life > 0);
  }
  burn(dt, fdt) {
    const p = this.p;
    for (const z of this.zones) {
      const t = z.team === 'foe' ? fdt : dt;
      if (z.delay > 0) { z.delay -= t; if (z.follow && z.delay > .35) { z.x0 += p.x - (z.x0 + z.x1) / 2; z.x1 = z.x0 + z.follow; } if (z.delay <= 0) this.emit('zone', { kind: z.kind, x: (z.x0 + z.x1) / 2, y: z.y0, lane: z.mask === 2 ? 1 : 0, w: z.x1 - z.x0, team: z.team }); continue; }
      z.life -= t; z.next -= t; const go = !z.tick || z.next <= 0; if (!go) continue; if (z.tick) { z.next = z.tick; z.hitSet.clear(); }
      if (z.team === 'foe') { if (z.mask & 1 << p.lane && hits(z, box(p)) && !z.hitSet.has(p) && z.dmg) { if (this.hurt(z.dmg, z.src || { x: (z.x0 + z.x1) / 2 }, { tick: !!z.tick })) z.hitSet.add(p); } for (const d of this.pals) if (d.kind === 'decoy' && z.mask & 1 << d.lane && hits(z, box(d)) && !z.hitSet.has(d)) { z.hitSet.add(d); d.hp -= 20; } if (z.kind === 'slime' && z.mask & 1 << p.lane && hits(z, box(p))) p.web = Math.max(p.web, .2); }
      else for (const f of this.foes) if (!f.dead && !f.hidden && z.mask & maskOf(f) && !z.hitSet.has(f) && !(z.key && f.lastKey === z.key) && hits(z, box(f))) { z.hitSet.add(f); if (z.key) f.lastKey = z.key; this.strike(f, z.dmg, { kind: z.o ? 'power' : 'zone', last: !z.tick, heavy: true, cost: z.o?.cost, thorn: z.o?.thorn }); }
    }
    this.zones = this.zones.filter(z => z.life > 0);
  }
  helpers(dt) {
    for (const q of this.pals) {
      q.life -= dt; q.t += dt; q.cd -= dt;
      if (q.kind === 'decoy') { q.vy -= GRAV * dt; this.slide(q, dt); if (q.hp <= 0 || q.life <= 0) { q.life = 0; this.zone({ x0: q.x - 2, x1: q.x + 2, y0: q.y - .5, y1: q.y + 2, mask: 3, team: 'hero', life: .1, dmg: this.s.power * 2.6, kind: 'bang', o: {} }); this.emit('bang', { x: q.x, y: q.y, lane: q.lane }); } continue; }
      let best = null, bd = 8; for (const f of this.foes) if (!f.dead && !f.hidden) { const d = Math.hypot(f.x - q.x, f.y - q.y); if (d < bd) { bd = d; best = f; } }
      const home = this.p, tx = best ? best.x + Math.sin(q.t * 7) * .5 : home.x - home.face * 1 + Math.sin(q.t * 2 + q.id) * .7, ty = best ? best.y + best.h * .6 : home.y + 1.7 + Math.sin(q.t * 3 + q.id) * .3;
      q.vx += clamp((tx - q.x) * 26 - q.vx * 6, -90, 90) * dt; q.vy += clamp((ty - q.y) * 26 - q.vy * 6, -90, 90) * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.lane = best ? best.lane : home.lane; q.face = Math.sign(q.vx) || 1;
      if (best && bd < .5 + best.w / 2 + .4 && q.cd <= 0) { q.cd = q.kind === 'moth' ? 1.1 : .75; this.strike(best, this.s.power * (q.kind === 'moth' ? .45 : .5), { kind: 'pal', lane: best.lane }); }
    }
    this.pals = this.pals.filter(q => q.life > 0);
  }

  // ---------- the world around you ----------
  weather(dt) {
    const p = this.p, k = foeDmg(this.level.id, this.level.plus);
    for (const r of this.level.rains) { if (Math.abs(r.x - p.x) > 16) continue; const at = (this.t + r.phase) % r.every; if ((r.was ?? at) > at) this.zone({ x0: r.x - .75, x1: r.x + .75, y0: r.y, y1: r.y + 2, mask: 1 << r.lane, team: 'foe', delay: .85, life: .15, dmg: 11 * k, kind: 'rain' }); r.was = at; }
    for (const r of this.level.rollers) { if (r.x - p.x > 24 || p.x > r.x + 2) continue; const at = this.t % r.every; if ((r.was ?? at) > at) { r.n = (r.n || 0) + 1; this.shot({ kind: 'berry', wave: true, x: r.x, y: r.y, vx: -6.2, mask: 1 << r.n % 2, team: 'foe', dmg: 12 * k, life: 2.7, r: .55, pierce: true }); } r.was = at; }
  }
  spawn(d, extra = {}) { const f = makeFoe(this, d.id, d.x, d.y, d.lane, d.elite); Object.assign(f, extra); this.foes.push(f); return f; }
  wake() { while (this.waiting.length && this.waiting[0].x < this.p.x + 17) this.spawn(this.waiting.shift()); }
  arena() {
    const p = this.p;
    if (!this.fight) {
      for (const a of this.arenas) if (!a.done && p.x > a.x0 + 1.6 && p.x < a.x1 - 1 && p.y > a.y - .5 && p.dead <= 0) {
        this.fight = a; a.on = true; a.wave = 0; a.wait = a.boss ? 1.6 : .5;
        this.gates = [a.x0, a.x1].map(x => ({ x0: x - .4, x1: x + .4, y0: a.y - 1, y1: a.y + 14, mask: 3, kind: 'gate', gate: true })); this.emit('gates', { x: a.x0, x1: a.x1, y: a.y, boss: a.boss });
        if (a.boss) { const f = this.spawn({ id: a.boss, x: a.x1 - 4, y: a.y, lane: 0 }, { arena: a, duel: a.duel, safe: 1.4 }); if (a.duel) { f.hp = f.max = Math.round(f.max * .3); f.gift = .4; } if (a.tries > 1) { f.hp = f.max = Math.round(f.max * Math.max(.6, 1 - .08 * (a.tries - 1))); } a.f = f; this.emit('boss', { id: a.boss, duel: a.duel, f }); }
        return;
      }
      return;
    }
    const a = this.fight; if (a.wait > 0) { a.wait -= STEP; return; }
    if (a.boss) { if (a.f.dead) this.win(a); return; }
    if (this.foes.some(f => f.arena === a)) return;
    if (a.wave >= a.waves.length) return this.win(a);
    const list = a.waves[a.wave++]; list.forEach((w, i) => { const x = clamp(p.x + (i % 2 ? -1 : 1) * (4 + i), a.x0 + 1.5, a.x1 - 1.5); const f = this.spawn({ ...w, x, y: a.y }, { arena: a, stun: .5, woke: true }); this.emit('puff', { x: f.x, y: f.y, lane: f.lane }); });
    this.emit('wave', { n: a.wave, of: a.waves.length });
  }
  win(a) {
    a.done = true; a.on = false; this.fight = null; this.gates = []; this.shots = this.shots.filter(q => q.team === 'hero'); this.zones = this.zones.filter(q => q.team === 'hero'); this.foes.forEach(f => { if (f.arena === a && !f.dead) { f.dead = true; this.emit('pop', { x: f.x, y: f.y, lane: f.lane }); } });
    this.p.hp = Math.min(this.p.max, this.p.hp + this.p.max * .25); this.spawnAt = { x: a.x1 + 1.5, y: a.y };
    if (a.prize) { this.spill((a.x0 + a.x1) / 2, a.y + 3, 14 + this.level.id * 2, 0); this.drops.push({ x: this.p.x, y: a.y + 3, vx: 0, vy: 5, lane: this.p.lane, kind: 'berry', life: 20 }); }
    this.emit('won', { boss: a.boss, duel: a.duel });
  }
  gather(dt) {
    const p = this.p, s = this.s, pull = s.tree.magnet ? 4.6 : 1.5; if (p.dead > 0) return;
    const take = (n, x, y, lane) => { const v = n * s.dew; this.stats.dew += v; if (s.tree.snack) p.hp = Math.min(p.max, p.hp + s.tree.snack * n); this.emit('dew', { x, y, lane, n: v }); this.opts.onDew?.(v); };
    // Dew lying about counts in either lane once you are close; loose dew flies to you
    this.dew = this.dew.filter(d => { if (Math.abs(d.x - p.x) > 5) return true; const r = Math.hypot(d.x - p.x, d.y - p.y - .45), same = d.lane === p.lane || s.tree.magnet; if (same && r < pull) { d.x += (p.x - d.x) * 12 * dt; d.y += (p.y + .45 - d.y) * 12 * dt; } if (same && r < .75) { take(1, d.x, d.y, d.lane); return false; } return true; });
    this.drops = this.drops.filter(d => { d.life -= dt; d.age = (d.age || 0) + dt; const r = Math.hypot(d.x - p.x, d.y - p.y - .4); if (d.age > .45 && r < 5) { d.vx = (p.x - d.x) * 9; d.vy = (p.y + .4 - d.y) * 9; d.lane = p.lane; } else d.vy -= 26 * dt; d.x += d.vx * dt; d.y += d.vy * dt; const fl = this.floorAt(d.x, d.lane, d.y + .5); if (fl !== null && d.y < fl + .15) { d.y = fl + .15; d.vy = Math.abs(d.vy) * .4; d.vx *= .8; } if (d.age > .3 && r < .8) { if (d.kind === 'berry') { const n = Math.round(p.max * .2); p.hp = Math.min(p.max, p.hp + n); this.emit('heal', { x: p.x, y: p.y, lane: p.lane, n }); } else take(d.n, d.x, d.y, d.lane); return false; } return d.life > 0; });
    this.seeds = this.seeds.filter(d => { if (Math.hypot(d.x - p.x, d.y - p.y - .5) > .95 || d.lane !== p.lane) return true; if (!d.old) this.gotSeeds |= 1 << d.i; this.emit('seed', { x: d.x, y: d.y, lane: d.lane, old: d.old }); this.opts.onSeed?.(d); return false; });
    for (const f of this.flags) if (!f.up && Math.abs(f.x - p.x) < 1.2 && p.y > f.y - 1) { f.up = true; this.spawnAt = { x: f.x, y: f.y }; p.hp = Math.min(p.max, p.hp + p.max * (s.worn.snail ? 1 : .35)); this.emit('flag', { x: f.x, y: f.y }); }
    if (this.shrine && !this.shrine.used && Math.abs(this.shrine.x - p.x) < 1.1 && p.ground) { this.shrine.used = true; this.spawnAt = { x: this.shrine.x, y: this.shrine.y }; p.hp = p.max; p.sap = s.sapMax; this.emit('shrine', { x: this.shrine.x, y: this.shrine.y }); }
    if (!this.over && Math.abs(this.level.exit.x - p.x) < 1 && !this.fight) { this.over = 'won'; this.emit('exit', {}); }
  }
  /** Swap in new numbers after a power or a level is gained mid-stage. */
  refresh(sheet) { const p = this.p, add = sheet.hp - p.max; this.s = sheet; p.max = sheet.hp; p.hp = Math.min(p.max, p.hp + Math.max(0, add)); if (sheet.has.shield && !p.bubble && p.bubbleT <= 0) p.bubble = 1; }
}
export { hits, foeHp, foeDmg, FOES, ELITES, xpFor };
