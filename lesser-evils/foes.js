// How every foe thinks. Each brain is a generator: it yields once a step, so an attack reads top to bottom like a script.
import { FOES, ELITES, foeHp, foeDmg, TWIN_LINES } from './data.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), G = 40;

export function makeFoe(w, id, x, y, lane = 0, elite) {
  const def = FOES[id], e = ELITES[elite] || {}, k = w.level.id, plus = w.level.plus, size = e.scale || 1;
  // Bosses have their own health for their own place in the story; only a second harvest makes them tougher
  const hp = Math.round(def.hp * (def.boss ? 1 + (plus ? .9 * plus : 0) + (id === 'twin' ? .1 * (k - 1) : 0) : foeHp(k, plus)) * (e.hp || 1));
  const f = { id, def, x, y, w: def.w * size, h: def.h * size, lane, vx: 0, vy: 0, face: -1, hp, max: hp, dmg: def.dmg * foeDmg(k, plus) * (e.dmg || 1), elite, haste: e.speed || 1, spiky: e.spiky, size,
    fly: def.fly, boss: def.boss, heavy: def.heavy, home: { x, y }, stun: 0, tell: 0, flash: 0, t: 0, dt: 0, poise: 0, both: id === 'slug', num: w.nextId++, r: w.rand() };
  if (id === 'snail' || id === 'guard') f.blocks = shielded;
  if (id === 'stag') f.blocks = (w, f, o) => { if (!o.heavy && o.kind === 'poke' && Math.sign(o.from - f.x) === f.face && !(f.tired > 0)) f.soft = .5; else f.soft = 1; return false; };
  if (id === 'worm') { f.hidden = true; f.fixed = true; }
  if (id === 'puffer') f.fixed = true;
  if (id === 'dangler') { f.y = y + 5; f.home.y = y; f.fixed = true; }
  if (id === 'wasp' || id === 'moth' || id === 'mozzie' || id === 'firefly') f.y = y + 2.2;
  if (id === 'mozzie') f.onTouch = (w, f) => { w.p.sap = Math.max(0, w.p.sap - 20); f.fed = 1.6; w.emit('drain', { x: w.p.x, y: w.p.y, lane: w.p.lane }); };
  if (id === 'twin') dressTwin(w, f);
  if (id === 'slug') { f.onFell = () => {}; }
  f.onHit = f.boss ? null : (w, f) => { f.lunge = false; f.tell = 0; f.rolling = false; f.brain = null; };
  return f;
}
function shielded(w, f, o) { if (o.heavy || o.kind === 'power' || o.kind === 'stomp' || o.kind === 'zone' || o.kind === 'pal' || o.kind === 'prick' || f.open > 0 || o.from === undefined) return false; return Math.sign(o.from - f.x) === f.face; }

export function stepFoe(w, f, dt) {
  f.dt = dt * f.haste; f.t += dt; for (const k of ['flash', 'safe', 'poise', 'open', 'tired', 'fed', 'iced']) if (f[k] > 0) f[k] -= dt;
  if (f.dot) { f.dot.time -= dt; f.dot.tick += dt; if (f.dot.tick > .5) { f.dot.tick = 0; const n = Math.max(1, Math.round(f.dot.dps * .5)); if (!f.hidden && !(f.safe > 0)) { f.hp -= n; w.emit('hit', { x: f.x, y: f.y + f.h * .8, lane: f.lane, n, kind: 'dot' }); if (f.hp <= 0) { w.fell(f, {}); if (f.dead) return; } } } if (f.dot.time <= 0) f.dot = null; }
  if (f.webbed > 0) { f.webbed -= dt; f.dt *= f.boss ? .5 : 0; if (!f.boss) { f.vx = 0; if (!f.fly) { f.vy -= G * dt; w.slide(f, dt); } return; } }
  if (f.stun > 0) { f.stun -= dt; if (f.id === 'twin') f.poise = 2.4; if (f.fly && !f.boss) { f.x += f.vx * dt; f.vx *= .9; } else { f.vx *= .9; f.vy -= G * dt; w.slide(f, dt); } return; }
  f.brain ||= (BRAINS[f.id] || BRAINS.aphid)(w, f); f.brain.next();
  if (f.dead) return;
  if (f.fly) { f.x += f.vx * f.dt; f.y += f.vy * f.dt; if (f.arena) f.x = clamp(f.x, f.arena.x0 + .9, f.arena.x1 - .9); }
  else if (!f.hidden) { const vx = f.vx; if (!f.floaty) f.vy -= G * f.dt; f.wall = w.slide(f, f.dt).wall; if (f.arena) f.x = clamp(f.x, f.arena.x0 + .4 + f.w / 2, f.arena.x1 - .4 - f.w / 2); if (f.y < w.pitBottom() - 6) f.dead = true; f.wanted = vx; }
}

// ---------- small moves shared by many ----------
function* wait(f, t, each) { let a = 0; while (a < t) { each?.(a / t, a); yield; a += f.dt; } }
function* tell(w, f, t, each) { f.tell = 1; w.emit('tell', { x: f.x, y: f.y + f.h, lane: f.lane, boss: f.boss }); yield* wait(f, t, each); f.tell = 0; }
const gapTo = (w, f) => { const a = w.aim(f); return { dx: a.x - f.x, dy: a.y - f.y, same: a.lane === f.lane, a, d: Math.abs(a.x - f.x) }; };
const look = (w, f) => { f.face = Math.sign(w.aim(f).x - f.x) || f.face; };
/** Is there ground to walk on ahead? */
const safeAhead = (w, f, dir, step = .6) => { const y = w.floorAt(f.x + dir * (f.w / 2 + step), f.lane, f.y + .5); return y !== null && y > f.y - 1.4 && !w.spikeAt(f.x + dir * (f.w / 2 + .3), f.y, f.lane, .1); };
function stroll(w, f, speed) { if (f.wall || (f.ground && !safeAhead(w, f, f.face))) { f.face = -f.face; f.wall = 0; } f.vx = f.face * speed; }
/** Walk towards the hero without falling off anything. */
function chase(w, f, speed) { look(w, f); f.vx = f.ground && !safeAhead(w, f, f.face) ? 0 : f.face * speed; }
function* laneHop(w, f, t = .3) { if (!w.laneFree(f, 1 - f.lane) || w.floorAt(f.x, 1 - f.lane, f.y + .5) === null) return; f.vx = 0; f.turn = 1; yield* wait(f, t); f.turn = 0; f.lane = 1 - f.lane; f.hopped = f.t; w.emit('foehop', { x: f.x, y: f.y, lane: f.lane }); yield* wait(f, .18); }
const drift = (f, x, y, k = 5, max = 7) => { f.vx += (clamp((x - f.x) * k, -max, max) - f.vx) * Math.min(1, 5 * f.dt); f.vy += (clamp((y - f.y) * k, -max, max) - f.vy) * Math.min(1, 5 * f.dt); };
const strip = (w, f, x0, x1, mask, delay, o = {}) => w.zone({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), y0: (o.y ?? f.y) - .4, y1: (o.y ?? f.y) + (o.h || 1.7), mask, team: 'foe', delay, life: .16, dmg: f.dmg, src: f, kind: 'cut', ...o });

const BRAINS = {
  *aphid(w, f) { for (;;) { yield* wait(f, 1 + f.r * 2, () => stroll(w, f, 1.5)); f.vx = 0; yield* wait(f, .5); } },
  *ant(w, f) {
    let wrong = 0;
    for (;;) {
      stroll(w, f, 2); yield; const g = gapTo(w, f);
      if (g.d < 8 && Math.abs(g.dy) < 1.6) {
        if (!g.same) { wrong += f.dt; if (wrong > 1.6) { wrong = 0; yield* laneHop(w, f, .35); } continue; }
        look(w, f); f.vx = 0; yield* tell(w, f, .5); f.lunge = true;
        yield* wait(f, .95, () => { f.vx = safeAhead(w, f, f.face, .3) ? f.face * 8.5 : 0; }); f.lunge = false; f.vx = 0; yield* wait(f, .8);
      }
    }
  },
  *hopper(w, f) {
    for (;;) {
      f.vx = 0; yield* wait(f, .7 + f.r * .5); const g = gapTo(w, f); look(w, f);
      if (g.d > 11) continue; yield* tell(w, f, .35); const a = w.aim(f); if (a.lane !== f.lane && w.laneFree(f, a.lane)) f.lane = a.lane;
      let v = clamp((a.x - f.x) / .72, -8, 8); if (w.floorAt(f.x + v * .72, f.lane, f.y + 2) === null) v = 0;
      f.vy = 14; f.ground = false; f.lunge = true; w.emit('foejump', { x: f.x, y: f.y, lane: f.lane }); yield; while (!f.ground) { f.vx = v; yield; } f.lunge = false; f.vx = 0; yield* wait(f, .5);
    }
  },
  *snail(w, f) { let turn = 0; for (;;) { const g = gapTo(w, f); if (g.d < 6 && g.same && Math.sign(g.dx) !== f.face) { f.vx = 0; turn += f.dt; if (turn > .9) { turn = 0; f.face = -f.face; } } else { turn = 0; if (g.d < 6) f.vx = safeAhead(w, f, f.face) && (f.x + f.face - f.home.x) * f.face < 2 ? f.face * 1.1 : 0; else stroll(w, f, .9); } yield; } },
  *wasp(w, f) {
    for (;;) {
      yield* wait(f, 1 + f.r, () => { const a = w.aim(f); f.face = Math.sign(a.x - f.x) || 1; const near = Math.abs(a.x - f.x) < 9; drift(f, near ? a.x - f.face * 3.4 : f.home.x + Math.sin(f.t) * 1.5, (near ? a.y : f.home.y) + 2.7 + Math.sin(f.t * 4) * .3, 3, 4.5); });
      const a = w.aim(f); if (Math.abs(a.x - f.x) > 7) continue; f.lane = a.lane; f.vx = f.vy = 0; look(w, f); yield* tell(w, f, .5, () => { f.vx = -f.face * .8; f.vy = .6; });
      const tx = a.x + f.face * .4, ty = a.y + .3, d = Math.hypot(tx - f.x, ty - f.y) || 1; f.lunge = true; yield* wait(f, Math.min(.8, d / 11 + .12), () => { f.vx = (tx - f.x) / d * 11 || f.vx; f.vy = f.y > a.y + .25 ? (ty - f.y) / d * 11 : 0; if (Math.abs(tx - f.x) < .3) f.vx = f.face * 8; }); f.lunge = false; f.vx *= .2; f.vy = 0; yield* wait(f, .7);
    }
  },
  *louse(w, f) {
    for (;;) {
      stroll(w, f, 1.4); yield; const g = gapTo(w, f); if (g.d > 8 || Math.abs(g.dy) > 1.6) continue;
      if (!g.same && f.r < .7) { yield* laneHop(w, f, .4); } look(w, f); f.vx = 0; yield* tell(w, f, .55); f.lunge = f.rolling = true; f.soft = .4; let left = 2;
      yield* wait(f, 2.1, () => { if (f.wall || !safeAhead(w, f, f.face, .3)) { f.face = -f.face; f.wall = 0; left--; } if (left > 0) f.vx = f.face * 8.2; else f.vx = 0; }); f.lunge = f.rolling = false; f.soft = 1.3; f.vx = 0; f.dizzy = true; yield* wait(f, 1.5); f.dizzy = false; f.soft = 1;
    }
  },
  *puffer(w, f) { for (;;) { yield; const g = gapTo(w, f); if (g.d > 3.6 || Math.abs(g.dy) > 2.5) continue; yield* tell(w, f, .7); w.zone({ x0: f.x - 2.2, x1: f.x + 2.2, y0: f.y - .4, y1: f.y + 2, mask: 1 << f.lane, team: 'foe', life: 2, tick: .6, dmg: f.dmg * .7, kind: 'spore', src: f }); w.emit('puff', { x: f.x, y: f.y + 1, lane: f.lane, big: true }); yield* wait(f, 3); } },
  *worm(w, f) {
    for (;;) {
      f.hidden = true; f.touch = false; yield* wait(f, .8); let time = 0;
      while (time < 3) { const g = gapTo(w, f); if (g.d < 9) { const s = Math.sign(g.dx) * Math.min(4.2, g.d * 6), nx = f.x + s * f.dt, y = w.floorAt(nx, f.lane, f.y + .6, true); if (y !== null && Math.abs(y - f.y) < .6) { f.x = nx; f.y = y; } time += f.dt; if (g.d < .5 && time > .7) break; if (!g.same && time > 1 && w.floorAt(f.x, 1 - f.lane, f.y + .5, true) !== null) f.lane = 1 - f.lane; } yield; }
      strip(w, f, f.x - .7, f.x + .7, 1 << f.lane, .6, { kind: 'worm', h: 1.8 }); f.shake = true; yield* wait(f, .6); f.shake = false; f.hidden = false; f.up = f.t; w.emit('burst', { x: f.x, y: f.y, lane: f.lane }); f.vx = 0; yield* wait(f, 1.9, () => look(w, f)); w.emit('burst', { x: f.x, y: f.y, lane: f.lane });
    }
  },
  *dangler(w, f) {
    for (;;) {
      f.vx = 0; const top = f.home.y + 5; f.vy = f.y < top ? 3 : 0; yield; const a = w.aim(f); if (Math.abs(a.x + (a.vx || 0) * .25 - f.x) > 1.3 || a.y > f.y - .5 || f.y < top - .4) continue;
      f.lane = a.lane; f.vy = 0; yield* tell(w, f, .28); f.lunge = true; while (f.y > f.home.y + .15) { f.vy = -15; yield; } f.y = f.home.y + .1; f.vy = 0; f.lunge = false; yield* wait(f, 1.5);
    }
  },
  *moth(w, f) {
    for (;;) {
      yield* wait(f, 1.5 + f.r * .6, () => { const a = w.aim(f); f.face = Math.sign(a.x - f.x) || 1; if (Math.abs(a.x - f.x) < 10) drift(f, a.x - f.face * 5, a.y + 2.6 + Math.sin(f.t * 3) * .5, 2.4, 3.6); else drift(f, f.home.x, f.home.y + 2.6, 2, 2); });
      const a = w.aim(f); if (Math.abs(a.x - f.x) > 9) continue; f.lane = a.lane; f.vx = f.vy = 0; yield* tell(w, f, .45); const T = .75; w.shot({ kind: 'flour', x: f.x, y: f.y + .2, vx: clamp((a.x - f.x) / T, -9, 9), vy: (a.y + .4 - f.y) / T + 9 * T, g: 18, mask: 1 << f.lane, team: 'foe', dmg: f.dmg, r: .32, src: f });
    }
  },
  *roach(w, f) {
    let hop = 1;
    for (;;) {
      const g = gapTo(w, f); hop -= f.dt; if (g.d > 10 || Math.abs(g.dy) > 2) { stroll(w, f, 2.4); yield; continue; }
      if (!g.same && hop <= 0) { hop = 1.3; yield* laneHop(w, f, .2); continue; }
      if (g.d > 2.2) { chase(w, f, 5); yield; continue; } if (!g.same) { f.vx = 0; yield; continue; }
      f.vx = 0; look(w, f); yield* tell(w, f, .38); f.lunge = true; yield* wait(f, .4, () => { f.vx = safeAhead(w, f, f.face, .3) ? f.face * 10 : 0; }); f.lunge = false; f.vx = 0; yield* wait(f, .8);
    }
  },
  *guard(w, f) {
    let other = 0;
    for (;;) {
      const g = gapTo(w, f); if (g.d > 9 || Math.abs(g.dy) > 2) { stroll(w, f, 1.2); yield; continue; }
      if (!g.same) { f.vx = 0; other += f.dt; if (other > .55) { other = 0; f.open = 1.9; yield* laneHop(w, f, .3); look(w, f); f.vx = 0; yield* wait(f, 1.1); } else yield; continue; }
      other = 0; if (Math.sign(g.dx) !== f.face) { f.vx = 0; yield* wait(f, .55); look(w, f); continue; }
      if (g.d > 1.9) { chase(w, f, 1.9); yield; continue; } f.vx = 0; yield* tell(w, f, .5); f.lunge = true; yield* wait(f, .28, () => { f.vx = safeAhead(w, f, f.face, .3) ? f.face * 9 : 0; }); f.lunge = false; f.vx = 0; f.open = 1.1; yield* wait(f, 1.1);
    }
  },
  *mite(w, f) {
    for (;;) {
      const g = gapTo(w, f); if (g.d > 9 || Math.abs(g.dy) > 3) { stroll(w, f, 1.6); yield; continue; } if (g.d > 1.1) { chase(w, f, 4.4 + f.r); f.touch = false; yield; if (f.ground && f.vx === 0 && g.d > 3) stroll(w, f, 2); continue; }
      f.vx = 0; f.fizz = 1; f.tell = 1; w.emit('fizz', { x: f.x, y: f.y, lane: f.lane }); const z = strip(w, f, f.x - 1.5, f.x + 1.5, 1 << f.lane, .75, { kind: 'boom' }); f.onFell = () => { z.life = 0; z.delay = 0; z.dmg = 0; }; yield* wait(f, .75); f.dead = true; w.emit('bang', { x: f.x, y: f.y, lane: f.lane, small: true });
    }
  },
  *firefly(w, f) {
    for (;;) {
      yield* wait(f, 1.7 + f.r * .7, () => { const a = w.aim(f), near = Math.abs(a.x - f.x) < 11; f.face = Math.sign(a.x - f.x) || 1; drift(f, near ? a.x - f.face * 4.2 : f.home.x, (near ? a.y : f.home.y) + 2.3 + Math.sin(f.t * 2) * .5, 2.4, 4); });
      const a = w.aim(f); if (Math.abs(a.x - f.x) > 9) continue; f.lane = a.lane; f.vx = f.vy = 0; const x = a.x + (a.vx || 0) * .3; strip(w, f, x - .9, x + .9, 1 << a.lane, .85, { kind: 'beam', y: a.y, h: 3 }); yield* tell(w, f, .9); yield* wait(f, .5);
    }
  },
  *stag(w, f) {
    let other = 0;
    for (;;) {
      const g = gapTo(w, f); if (g.d > 9 || Math.abs(g.dy) > 2.4) { stroll(w, f, 1); yield; continue; }
      if (!g.same) { f.vx = 0; other += f.dt; yield; if (other > .8) { other = 0; yield* laneHop(w, f, .45); } continue; } other = 0;
      if (g.d > 3) { chase(w, f, 2.2); yield; continue; } look(w, f); f.vx = 0; const x = f.x + f.face * .4; strip(w, f, x, x + f.face * 3.6, 1 << f.lane, .75, { kind: 'cut' }); yield* tell(w, f, .75); f.swing = f.t; w.emit('swing', { x: f.x, y: f.y, lane: f.lane }); f.tired = 1.3; yield* wait(f, 1.3);
    }
  },
  *mozzie(w, f) { for (;;) { const a = w.aim(f); f.face = Math.sign(a.x - f.x) || 1; if (f.fed > 0) drift(f, f.x - f.face * 4, a.y + 3.4, 3, 6); else if (Math.abs(a.x - f.x) < 9) { drift(f, a.x + Math.sin(f.t * 5) * .8, a.y + .5 + Math.cos(f.t * 6) * .7, 2.4, 3.7); if (Math.abs(a.x - f.x) < 3) f.lane = f.t % 2.4 < 1.7 ? a.lane : f.lane; } else drift(f, f.home.x, f.home.y + 2.2, 2, 2); yield; } },

  // ---------- bosses ----------
  *slug(w, f) {
    const A = f.arena, mid = (A.x0 + A.x1) / 2; let i = 0; yield* wait(f, 1.4);
    for (;;) {
      const mad = f.hp < f.max * .5; look(w, f);
      switch (['flop', 'spit', 'tail', 'flop', 'charge', 'spit', 'tail'][i++ % 7]) {
        case 'flop': yield* tell(w, f, .65); { const n = mad ? 2 : 1; for (let k = 0; k < n; k++) { const v = clamp((w.p.x - f.x) / .95, -11, 11); f.vy = 19; f.ground = false; f.lunge = true; w.emit('foejump', { x: f.x, y: f.y, lane: 0 }); yield; while (!f.ground) { f.vx = v; yield; } f.lunge = false; f.vx = 0; w.waves(f, 'foe', f.dmg); yield* wait(f, .5); } } break;
        case 'spit': yield* tell(w, f, .5); for (let k = 0; k < (mad ? 5 : 3); k++) { const l = k % 2 ? 1 - w.p.lane : w.p.lane, T = .85; w.shot({ kind: 'slime', x: f.x + f.face * 1.2, y: f.y + 1.4, vx: clamp((w.p.x + (k - 1) * 1.1 - f.x) / T, -13, 13), vy: 18 * T / 2 - 1, g: 18, mask: 1 << l, team: 'foe', dmg: f.dmg * .8, r: .38, src: f, burst: q => q.landed && w.zone({ x0: q.x - 1, x1: q.x + 1, y0: q.y - .3, y1: q.y + .4, mask: q.mask, team: 'foe', life: 4, tick: .2, dmg: 0, kind: 'slime' }) }); w.emit('spit', { x: f.x, y: f.y, lane: l }); yield* wait(f, .28); } break;
        case 'tail': { const l = w.p.lane; for (let k = 0; k < (mad ? 3 : 2); k++) { strip(w, f, A.x0, A.x1, 1 << (k % 2 ? 1 - l : l), .8 + k * .75, { kind: 'cut', h: 1.2 }); } yield* tell(w, f, .8); f.swing = f.t; yield* wait(f, mad ? 1.6 : .85); } break;
        case 'charge': { const dir = f.x < mid ? 1 : -1; f.face = dir; yield* tell(w, f, .8); f.lunge = true; f.wall = 0; yield* wait(f, 2.2, () => { f.vx = Math.abs(f.x - (dir > 0 ? A.x1 : A.x0)) < 2 ? 0 : dir * 9; }); f.lunge = false; f.vx = 0; w.emit('thud', { x: f.x, y: f.y, lane: 0 }); if (mad) w.spawn({ id: 'aphid', x: mid, y: A.y + 3, lane: 0 }, { arena: A, gift: .3, both: false }); f.dizzy = true; yield* wait(f, 1.6); f.dizzy = false; } break;
      }
      yield* wait(f, mad ? .8 : 1.15, () => chase(w, f, 1)); f.vx = 0;
    }
  },
  *spider(w, f) {
    const A = f.arena, top = A.y + 4.4; let i = 0; f.y = top; yield* wait(f, 1.4);
    const over = function* (t) { yield* wait(f, t, () => drift(f, clamp(w.p.x, A.x0 + 1.5, A.x1 - 1.5), top + Math.sin(f.t * 2) * .3, 3, mad() ? 7 : 5)); }, mad = () => f.hp < f.max * .5;
    for (;;) {
      switch (['drop', 'webs', 'legs', 'drop', 'babies', 'legs', 'drop', 'webs'][i++ % 8]) {
        case 'drop': for (let k = 0; k < (mad() ? 2 : 1); k++) { yield* over(k ? .8 : 1.4); f.vx = f.vy = 0; f.lane = w.p.lane; strip(w, f, f.x - 1.5, f.x + 1.5, 1 << f.lane, .55, { kind: 'drop', y: A.y, h: 1.6 }); yield* tell(w, f, .55); f.lunge = true; while (f.y > A.y + .05) { f.vy = -22; yield; } f.y = A.y; f.vy = 0; f.lunge = false; w.emit('thud', { x: f.x, y: f.y, lane: f.lane }); yield* wait(f, k || !mad() ? 2.3 : .35); } yield* wait(f, .7, () => { f.vy = 7; }); break;
        case 'webs': yield* over(.6); for (let k = 0; k < (mad() ? 4 : 3); k++) { f.vx = f.vy = 0; f.lane = w.p.lane; look(w, f); yield* tell(w, f, .4); const d = Math.hypot(w.p.x - f.x, w.p.y + .5 - f.y) || 1; w.shot({ kind: 'web', x: f.x, y: f.y, vx: (w.p.x - f.x) / d * 11, vy: (w.p.y + .5 - f.y) / d * 11, mask: 1 << f.lane, team: 'foe', dmg: f.dmg * .7, r: .42, src: f }); w.emit('spit', { x: f.x, y: f.y, lane: f.lane }); yield* wait(f, .3); } break;
        case 'legs': { f.vx = 0; const l = w.p.lane, n = mad() ? 8 : 6, right = w.p.x < (A.x0 + A.x1) / 2, step = (A.x1 - A.x0) / n; yield* tell(w, f, .4); for (let k = 0; k < n; k++) { const x = right ? A.x0 + k * step : A.x1 - (k + 1) * step; strip(w, f, x, x + step, 1 << (k % 2 ? 1 - l : l), .75 + k * .2, { kind: 'leg', y: A.y }); } yield* wait(f, 1.2 + n * .2, () => drift(f, (A.x0 + A.x1) / 2, top - 1.4, 3, 5)); } break;
        case 'babies': f.vx = f.vy = 0; yield* tell(w, f, .5); for (let k = 0; k < (mad() ? 3 : 2); k++) w.spawn({ id: 'mite', x: f.x + (k - 1) * 1.5, y: A.y + 3, lane: k % 2 }, { arena: A, gift: .3 }); yield* wait(f, .5); break;
      }
    }
  },
  *mantis(w, f) {
    const A = f.arena; let i = 0; yield* wait(f, 1.3); const mad = () => f.hp < f.max * .5;
    for (;;) {
      look(w, f);
      switch (['lane', 'dash', 'weave', 'blade', 'lane', 'leap', 'weave'][i++ % 7]) {
        case 'lane': for (let k = 0; k < (mad() ? 3 : 2); k++) { const l = w.p.lane; if (f.lane !== l) { f.lane = l; w.emit('foehop', { x: f.x, y: f.y, lane: l }); } look(w, f); f.vx = 0; strip(w, f, f.x, f.face > 0 ? A.x1 : A.x0, 1 << l, mad() ? .55 : .68); yield* tell(w, f, mad() ? .55 : .68); f.swing = f.t; w.emit('swing', { x: f.x, y: f.y, lane: l }); yield* wait(f, .35); } break;
        case 'dash': { f.lane = w.p.lane; look(w, f); yield* tell(w, f, .5); f.lunge = true; const to = f.face > 0 ? A.x1 - 1.5 : A.x0 + 1.5; yield* wait(f, 1.1, () => { f.vx = Math.abs(to - f.x) < .5 ? 0 : f.face * 17; }); f.lunge = false; f.vx = 0; } break;
        case 'weave': { const l = w.p.lane, n = mad() ? 6 : 4, gap = mad() ? .48 : .6; f.vx = 0; for (let k = 0; k < n; k++) strip(w, f, A.x0, A.x1, 1 << (k % 2 ? 1 - l : l), .85 + k * gap, { h: 2.6 }); yield* tell(w, f, .85); yield* wait(f, n * gap, () => { f.swing = f.t; }); } break;
        case 'blade': yield* tell(w, f, .5); for (const l of mad() ? [0, 1] : [w.p.lane]) { w.shot({ kind: 'blade', x: f.x + f.face, y: A.y + .6, vx: f.face * 13, home: 14, mask: 1 << l, team: 'foe', dmg: f.dmg, r: .5, life: 2.4, src: f, pierce: true, spin: 18, ghost: true }); w.emit('swing', { x: f.x, y: f.y, lane: l }); if (mad()) yield* wait(f, .7); } yield* wait(f, 1.3); break;
        case 'leap': yield* tell(w, f, .5); { const v = clamp((w.p.x - f.x) / .85, -14, 14); f.vy = 18; f.ground = false; f.lunge = true; f.lane = w.p.lane; yield; while (!f.ground) { f.vx = v; yield; } f.lunge = false; f.vx = 0; w.waves(f, 'foe', f.dmg * .9); } break;
      }
      f.vx = 0; f.dizzy = true; yield* wait(f, mad() ? 1.5 : 1.9); f.dizzy = false; yield* wait(f, .4, () => chase(w, f, 4)); f.vx = 0;
    }
  },
  *twin(w, f) {
    const A = f.arena, P = f.powers, has = k => P.includes(k), quick = () => (f.rush > 0 ? 2 : 1); let last = [], enc = 0;
    if (f.fake) { for (;;) { look(w, f); f.vx = 0; yield* wait(f, .5 + f.r, () => { f.vx = f.face * 2.5; }); f.vx = 0; f.lane = w.p.lane; yield* tell(w, f, .5); f.lunge = true; yield* wait(f, .35, () => { f.vx = f.face * 9; }); f.lunge = false; f.vx = 0; yield* wait(f, .9); } }
    yield* wait(f, 1.1); if (has('dew')) for (const s of [-1, 1]) w.spawn({ id: 'ant', x: clamp(f.x + s * 2, A.x0 + 1, A.x1 - 1), y: A.y + 2, lane: s > 0 ? 1 : 0 }, { arena: A, gift: .4 });
    const toLane = l => { if (f.lane !== l) { f.lane = l; w.emit('foehop', { x: f.x, y: f.y, lane: l }); } };
    const MOVES = {
      *combo() { yield* wait(f, 1.1, () => { if (Math.abs(w.p.x - f.x) > 1.5) chase(w, f, f.speed * quick()); else f.vx = 0; }); f.vx = 0; toLane(w.p.lane); look(w, f); yield* tell(w, f, .42 / quick()); for (let k = 0; k < 3; k++) { f.poking = f.t; f.swingN = k; strip(w, f, f.x, f.x + f.face * 2, 1 << f.lane, .02, { life: .1, kind: 'jab', dmg: f.dmg * (k === 2 ? 1.1 : .75) }); f.vx = f.face * 3; yield* wait(f, .26); } f.vx = 0; },
      *leap() { yield* tell(w, f, .4); const v = clamp((w.p.x - f.x) / .75, -12, 12); toLane(w.p.lane); f.vy = 15.5; f.ground = false; f.lunge = true; yield; while (!f.ground) { f.vx = v; yield; } f.lunge = false; f.vx = 0; strip(w, f, f.x - 1.5, f.x + 1.5, 1 << f.lane, .01, { kind: 'thud', h: 1 }); w.emit('thud', { x: f.x, y: f.y, lane: f.lane }); },
      *roll() { toLane(w.p.lane); look(w, f); f.vx = 0; const dir = f.face; strip(w, f, f.x, dir > 0 ? A.x1 : A.x0, 1 << f.lane, .6, { kind: 'warn', dmg: 0 }); yield* tell(w, f, .6); f.lunge = f.rolling = true; f.soft = .4; const n = f.mad() ? 2 : 1; for (let k = 0; k < n; k++) { const d = k ? -dir : dir; f.face = d; yield* wait(f, 1.4, () => { f.vx = Math.abs(f.x - (d > 0 ? A.x1 : A.x0)) < 1.2 ? 0 : d * 13; }); if (k < n - 1) toLane(w.p.lane); } f.lunge = f.rolling = false; f.soft = 1; f.vx = 0; },
      *spit() { for (let k = 0; k < (f.mad() ? 5 : 3); k++) { toLane(w.p.lane); look(w, f); f.vx = 0; yield* tell(w, f, k ? .22 : .45); w.shot({ kind: 'seed', x: f.x + f.face * .6, y: f.y + .55, vx: f.face * 10, mask: 1 << f.lane, team: 'foe', dmg: f.dmg * .8, r: .26, src: f }); w.emit('spit', { x: f.x, y: f.y, lane: f.lane }); } },
      *pound() { yield* tell(w, f, .5); for (let k = 0; k < (f.mad() ? 2 : 1); k++) { f.vy = 17; f.ground = false; f.vx = 0; yield; while (!f.ground) { if (f.vy < 0) f.vy -= 1; yield; } w.waves(f, 'foe', f.dmg); yield* wait(f, .35); } },
      *spore() { for (let k = 0; k < (f.mad() ? 3 : 2); k++) { yield* tell(w, f, .4); const x = k ? w.p.x + (w.rand() - .5) * 5 : w.p.x; w.zone({ x0: x - 1.9, x1: x + 1.9, y0: A.y - .3, y1: A.y + 2, mask: 1 << (k % 2 ? 1 - w.p.lane : w.p.lane), team: 'foe', delay: .7, life: 4, tick: .6, dmg: f.dmg * .5, kind: 'spore', src: f }); } },
      *bees() { yield* tell(w, f, .5); for (let k = 0; k < 2 + f.mad(); k++) w.spawn({ id: 'wasp', x: f.x + k - 1, y: A.y, lane: k % 2 }, { arena: A, hp: 1, max: 1, gift: .1, w: .55, h: .5, bee: true, dmg: f.dmg * .6 }); yield* wait(f, .4); },
      *thorn() { const l = w.p.lane, dir = Math.sign(w.p.x - f.x) || 1; look(w, f); f.vx = 0; yield* tell(w, f, .4); const go = (l, d) => { for (let k = 0; k < 14; k++) { const x = f.x + dir * (1.2 + k * 1.2); if (x > A.x0 && x < A.x1) strip(w, f, x - .6, x + .6, 1 << l, .45 + d + k * .07, { kind: 'thorn', life: .4 }); } }; go(l, 0); if (f.mad()) go(1 - l, .75); yield* wait(f, f.mad() ? 1.8 : 1.1); },
      *time() { yield* tell(w, f, .5); f.rush = 3; w.emit('rush', { x: f.x, y: f.y, lane: f.lane }); yield* MOVES.combo(); yield* wait(f, .3); yield* MOVES.combo(); f.rush = 0; },
      *web() { for (let k = 0; k < 2; k++) { toLane(w.p.lane); look(w, f); f.vx = 0; yield* tell(w, f, .42); w.shot({ kind: 'web', x: f.x + f.face * .6, y: f.y + .55, vx: f.face * 9.5, mask: 1 << f.lane, team: 'foe', dmg: f.dmg * .5, r: .45, src: f }); w.emit('spit', { x: f.x, y: f.y, lane: f.lane }); yield* wait(f, .15); } yield* MOVES.combo(); },
      *bolt() { for (let k = 0; k < (f.mad() ? 5 : 3); k++) { f.vx = 0; f.casting = 1; strip(w, f, w.p.x - 1, w.p.x + 1, 1 << w.p.lane, .75, { kind: 'beam', y: A.y, h: 4 }); yield* tell(w, f, .4); } f.casting = 0; yield* wait(f, .5); },
      *decoy() { f.vx = 0; yield* tell(w, f, .4); w.emit('puff', { x: f.x, y: f.y, lane: f.lane, big: true }); const xs = [A.x0 + 2.5, (A.x0 + A.x1) / 2, A.x1 - 2.5].sort(() => w.rand() - .5); f.x = xs[0]; for (const x of xs.slice(1)) w.spawn({ id: 'twin', x, y: A.y, lane: w.rand() < .5 ? 0 : 1 }, { arena: A, fake: true, hp: 1, max: 1, dmg: f.dmg * .6, boss: false, onHit: null }); yield* wait(f, .5); },
      *hook() { const l = w.p.lane; toLane(l); look(w, f); f.vx = 0; strip(w, f, f.x, f.x + f.face * 11, 1 << l, .6, { kind: 'warn', dmg: 0 }); yield* tell(w, f, .6); w.emit('hook', { x: f.x, y: f.y, tx: f.x + f.face * 11, ty: f.y + .5, lane: l, foe: true }); const p = w.p; if (p.lane === l && Math.sign(p.x - f.x) === f.face && Math.abs(p.x - f.x) < 11 && p.y < f.y + 1.3 && p.inv <= 0) { if (w.hurt(f.dmg * .7, f)) { p.vx = 0; p.x = f.x + f.face * 1.4; p.stun = .3; p.inv = .35; yield* wait(f, .25); yield* MOVES.combo(); } } else yield* wait(f, .5); },
      *honey() { f.vx = 0; const hp = f.hp; f.eating = 1; f.tell = 1; w.emit('eat', { x: f.x, y: f.y, lane: f.lane }); let ok = true; yield* wait(f, 1.7, () => { if (f.hp < hp - f.max * .02) ok = false; }); f.eating = f.tell = 0; if (ok) { f.hp = Math.min(f.max, f.hp + f.max * .12); w.emit('foeheal', { x: f.x, y: f.y, lane: f.lane }); } f.fedUp = (f.fedUp || 0) + 1; },
      *wings() { yield* tell(w, f, .35); f.floaty = true; f.vy = 9; yield* wait(f, .45); f.vy = 0; yield* wait(f, 1, () => { f.vx = clamp((w.p.x - f.x) * 6, -8, 8); f.lane = w.p.lane; }); f.vx = 0; strip(w, f, f.x - 1.2, f.x + 1.2, 1 << f.lane, .42, { kind: 'drop', y: A.y }); yield* wait(f, .42); f.floaty = false; f.vy = -24; f.lunge = true; yield; while (!f.ground) yield; f.lunge = false; w.emit('thud', { x: f.x, y: f.y, lane: f.lane }); },
    };
    for (;;) {
      if (f.mad() && !f.said) { f.said = true; if (!f.duel) { w.emit('say', { text: TWIN_LINES.half, f }); f.vx = 0; f.safe = 1; yield* wait(f, 1); } }
      const own = ['combo', 'leap', ...P.filter(k => MOVES[k] && (k !== 'honey' || (f.hp < f.max * .6 && (f.fedUp || 0) < 3)))], pool = own.filter(k => !last.includes(k)), pick = (pool.length ? pool : own)[Math.floor(w.rand() * (pool.length || own.length))];
      last = [pick, ...last].slice(0, Math.min(3, own.length - 1)); f.move = pick; if (P.includes(pick)) w.emit('twinpower', { id: pick, f }); look(w, f); yield* MOVES[pick]();
      if (f.mad() && !f.duel && enc++ % 2 === 0) { yield* wait(f, .25); const next = own.filter(k => k !== pick && k !== 'honey'); const n = next[Math.floor(w.rand() * next.length)]; f.move = n; if (P.includes(n)) w.emit('twinpower', { id: n, f }); look(w, f); yield* MOVES[n](); }
      f.vx = 0; f.move = ''; f.dizzy = true; yield* wait(f, (f.mad() ? 1.05 : 1.35) * (has('legs') ? .8 : 1)); f.dizzy = false;
      if (has('prick') && w.rand() < .4) { f.bristle = true; w.emit('bristle', { x: f.x, y: f.y, lane: f.lane }); yield* wait(f, 1.3, () => chase(w, f, 3)); f.bristle = false; }
      yield* wait(f, .35 + w.rand() * .4, () => { const far = Math.abs(w.p.x - f.x); chase(w, f, far > 4 ? f.speed : -2); }); f.vx = 0;
    }
  },
};

/** Your twin brings along every power you turned down. */
function dressTwin(w, f) {
  const P = f.powers = w.opts.twin || [], has = k => P.includes(k); f.mad = () => f.hp < f.max * .5; f.speed = 5 * (has('legs') ? 1.3 : 1);
  if (has('crust')) f.hp = f.max = Math.round(f.max * 1.25); if (has('sharp')) f.dmg *= 1.25; if (w.opts.crowned) f.hp = f.max = Math.round(f.max * 1.25);
  const base = f.dmg; f.guard = has('shield') ? 1 : 0;
  Object.defineProperty(f, 'dmg', { get: () => (f.flat ?? base) * (has('anger') && f.mad() ? 1.3 : 1), set: v => { f.flat = v; }, configurable: true });
  f.blocks = (w, f, o) => {
    if (f.fake) return false;
    if (f.bristle && (o.kind === 'poke' || o.kind === 'stomp')) { w.hurt(f.dmg * .6, f); return true; }
    if (f.guard) { f.guard = 0; f.guardAt = f.t + 9; w.emit('bubblepop', { x: f.x, y: f.y, lane: f.lane }); return true; } if (has('shield') && f.t > (f.guardAt || 0)) f.guard = 1;
    if (has('lucky') && w.rand() < 1 / 6) { w.emit('dodge', { x: f.x, y: f.y + 1, lane: f.lane }); return true; }
    if (has('dash') && o.kind === 'poke' && !f.dizzy && !f.lunge && !(f.hopT > f.t)) { f.hopT = f.t + 1.6; f.lane = 1 - f.lane; w.emit('foehop', { x: f.x, y: f.y, lane: f.lane }); return true; }
    return false;
  };
  if (has('sucker')) f.drink = (w, f, n) => { f.hp = Math.min(f.max, f.hp + n * 2); w.emit('foeheal', { x: f.x, y: f.y, lane: f.lane }); };
  if (has('moult')) f.encore = (w, f) => { if (f.moulted || f.fake || f.duel) return false; f.moulted = true; f.hp = f.max * .25; f.safe = 1.4; f.brain = null; f.lunge = f.rolling = f.floaty = false; f.soft = 1; w.emit('moult', { x: f.x, y: f.y, lane: f.lane, foe: true }); return true; };
}
