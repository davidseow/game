// Plays every stage without a screen. `node sim.mjs` runs a whole harvest with a so-so player; `node sim.mjs 40` runs 40.
// It proves each stage can be finished, and shows where a run gets too hard or too easy.
import { build } from './level.js';
import { World, STEP } from './world.js';
import { sheet, freshSave, canLearn } from './stats.js';
import { POWERS, TREE, STAGES, SNOUTS, SHELLS, CHARMS, RANK_COST, SLOT_COST, xpFor } from './data.js';

export function bot(w, m) {
  // m: { skill 0..1: how often it reads an attack in time }
  const p = w.p, inp = { move: 1, jump: false, poke: false }, f = w.foes.filter(f => !f.hidden && Math.abs(f.x - p.x) < 7 && Math.abs(f.y - p.y) < 3.4).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
  m.jump = Math.max(0, (m.jump || 0) - STEP); m.hopCd = Math.max(0, (m.hopCd || 0) - STEP); m.react = (m.react || 0) - STEP;
  const hop = () => { if (m.hopCd <= 0) { inp.hopP = true; m.hopCd = .34; } }, jump = t => { if (p.ground || (w.s.has.wings && !p.air && p.vy < 0)) { inp.jumpP = true; m.jump = t; } };
  const top = (x, l) => w.floorAt(x, l, p.y + 1.2), L = p.lane;
  if (f && (w.fight || Math.abs(f.x - p.x) < 5)) {
    const d = f.x - p.x, r = f.y > p.y + 1.3 ? .6 : w.s.reach * .85 + f.w / 2; inp.move = Math.abs(d) > r ? Math.sign(d) : 0; if (!inp.move && Math.sign(d) !== p.face) inp.move = Math.sign(d) * .5;
    if (!w.fight && !p.ground) inp.move = m.dir || 1;
    if (Math.abs(d) < r + .3 && f.y < p.y + 1.5) { inp.poke = true; if (f.lane !== L && !f.both && !w.s.snout.both) hop(); } if (f.y > p.y + 1.3 && Math.abs(d) < 1.5) { jump(.25); inp.poke = true; }
    if ((f.id === 'snail' || f.id === 'guard') && !w.s.snout.heavy && Math.abs(d) < 2 && !(f.open > 0) && Math.sign(-d) === f.face) { if (w.t % 2 < 1) jump(.3); inp.move = Math.sign(d); if (f.id === 'guard' && w.t % 3 < .1) hop(); }
    if (f.bristle) { inp.poke = false; inp.move = -Math.sign(d); }
    if (p.sap > 45 && Math.abs(d) < 5) { if (w.t % 2 < .02) inp.s1P = true; else if (w.t % 2 > 1 && w.t % 2 < 1.02) inp.s2P = true; }
  }
  // Read what is coming, some of the time
  if (m.react <= 0) { m.react = .12;
    const near = w.zones.find(z => z.team === 'foe' && z.dmg && z.mask & 1 << L && p.x > z.x0 - .5 && p.x < z.x1 + .5 && (z.delay > 0 ? z.delay < .3 : z.tick)), wave = w.shots.find(q => q.team === 'foe' && q.wave && q.mask & 1 << L && Math.sign(p.x - q.x) === Math.sign(q.vx) && Math.abs(q.x - p.x) < 2.4), shot = w.shots.find(q => q.team === 'foe' && !q.wave && q.mask & 1 << L && Math.hypot(q.x - p.x, q.y - p.y) < 3), lunge = w.foes.find(f => (f.lunge || f.tell) && !f.both && f.lane === L && Math.abs(f.x - p.x) < 3.2 && f.lunge), big = w.foes.find(f => f.both && f.lunge && Math.abs(f.x - p.x) < 3.4);
    if ((near || wave || shot || lunge || big) && w.rand() < m.skill) { if (wave && wave.mask === 3 || big) jump(.3); else if (near && near.mask === 3) inp.move = -1; else { hop(); m.stay = .3; } } }
  // Getting along the stage
  if (!w.fight || !f) {
    if (w.fight) { inp.move = Math.sign((w.fight.x0 + w.fight.x1) / 2 - p.x) * .6; } else {
      const dir = 1, a = p.x + dir * (.5 + Math.abs(p.vx) * .06), here = top(a, L), other = top(a, 1 - L), hole = here === null || here < p.y - 3.4, spike = w.spikeAt(p.x + 1, p.y, L, .2) || w.spikeAt(p.x + .4, p.y, L, .2);
      const wall = [...w.near(p.x + .3, p.x + 1.1)].some(s => !s.one && s.mask & 1 << L && s.x0 > p.x && s.y1 > p.y + .35 && s.y0 < p.y + .9), crate = w.crates.some(c => c.lane === L && c.x > p.x && c.x - p.x < 1.4 && Math.abs(c.y - p.y) < 1); if (crate) inp.poke = true;
      const mv = w.movers.find(q => q.x1 > p.x - 1 && q.x0 < p.x + 6 && q.cx + q.w > p.x), farSpike = w.spikeAt(p.x + 1, p.y, 1 - L, .2);
      if (p.ground) {
        if (p.on?.ax !== undefined) { // riding
          const nx = top(p.on.x1 + 1.5, L) ?? top(p.on.x1 + 1.5, 1 - L); const lip = w.solids.find(s => s.x0 > p.x && s.x0 < p.x + 6 && s.kind !== 'gate' && !s.one); inp.move = Math.sign((p.on.x1 - .4) - p.x) * (Math.abs(p.on.x1 - .4 - p.x) > .15 ? 1 : 0);
          if (p.on.ax && lip && lip.x0 - p.on.x1 < 1.6 || p.on.ay && lip && lip.y1 - p.y < 1.6) { inp.move = 1; jump(.4); } }
        else if (mv && mv.ax && hole && other === null) { if (mv.x0 - p.x < 1.8) { jump(.35); } else inp.move = 0; }
        else if (mv && mv.ay && wall && mv.x1 > p.x - .5) { inp.move = 0; if (mv.y1 < p.y + 1.7) { inp.move = Math.sign(mv.cx - p.x); jump(.35); } }
        else if (hole && other !== null && other >= p.y - .5 && !farSpike && w.laneFree(p, 1 - L)) hop();
        else if (spike && !farSpike && w.laneFree(p, 1 - L) && other !== null) hop();
        else if (wall && w.laneFree({ ...p, x: p.x + 1.2 }, 1 - L) && w.laneFree(p, 1 - L)) hop();
        else if (hole || spike) jump(.42); else if (wall) { const sp = w.springs.find(s => Math.abs(s.x - p.x) < 5); if (sp && !(p.vy > 0)) { m.back = sp; } else jump(.42); }
        if (mv && mv.ay && !p.on?.ay && Math.abs(mv.cx - p.x) < 2.2 && mv.x0 > p.x - 2 && mv.y1 < p.y + 1.7 && mv.y1 > p.y + .3) { inp.move = Math.sign(mv.cx - p.x); jump(.35); }
      }
      if (!p.ground && !m.back && p.vy < 6) { // steer the landing, as a thumb does
        const T = (p.vy + Math.sqrt(Math.max(0, p.vy * p.vy + 2 * 42 * 1))) / 42, land = p.x + p.vx * T, ok = x => { const y = top(x, L); return y !== null && y > p.y - 3.4 && !w.spikeAt(x, y, L, .2); };
        if (!ok(land)) { if (ok(p.x)) inp.move = 0; else if (ok(land - 1)) inp.move = 0; else if (!ok(land + 1) && ok(p.x - .8)) inp.move = -1; } }
      if (m.back) { inp.move = Math.sign(m.back.x - p.x); m.backT = (m.backT || 0) + STEP; if (p.vy > 14 || m.backT > 3) { m.back = null; m.backT = 0; } inp.jumpP = false; }
      const sp = !p.ground && p.vy < 0 && w.springs.find(s => Math.abs(s.x - p.x) < 1.6 && s.y < p.y); if (sp && top(sp.x, L) !== null && top(p.x + 2.2, L) === null) inp.move = clampSign(sp.x - p.x);
    }
  }
  // Stuck for a while: try something else, as a person would
  if (Math.abs(p.x - (m.lastX ?? -99)) > 1.2) { m.lastX = p.x; m.stuck = 0; } else m.stuck = (m.stuck || 0) + STEP;
  if (m.stuck > 3 && !w.fight) { if (w.rand() < .06) hop(); if (w.rand() < .1) jump(.4); if (m.stuck % 4 > 3) inp.move = -1; }
  inp.jump = m.jump > 0; m.dir = inp.move; return inp;
}
const clampSign = v => Math.abs(v) < .15 ? 0 : Math.sign(v);

export function gain(s, xp) { s.xp += xp; while (s.xp >= xpFor(s.level)) { s.xp -= xpFor(s.level); s.level++; s.points++; } }
export function choose(s, stage, rand) { const kind = stage.n === 1 ? 'active' : 'passive', left = Object.keys(POWERS).filter(k => POWERS[k].kind === kind && !s.powers.includes(k) && !s.twin.includes(k)), a = left.splice(Math.floor(rand() * left.length), 1)[0], b = left.splice(Math.floor(rand() * left.length), 1)[0]; return [a, b]; }
function shop(s) {
  for (let go = true; go;) { go = false; const opts = Object.keys(TREE).flatMap(b => Object.keys(TREE[b].skills).filter(k => canLearn(s, b, k)).map(k => k)); if (opts.length) { const k = opts[Math.floor(Math.random() * opts.length)]; s.tree[k] = (s.tree[k] || 0) + 1; s.points--; go = true; } }
  const r = s.snouts[s.snout], q = s.shells[s.shell]; if (r < 5 && s.dew >= RANK_COST[r - 1]) { s.dew -= RANK_COST[r - 1]; s.snouts[s.snout]++; } if (q < 5 && s.dew >= RANK_COST[q - 1]) { s.dew -= RANK_COST[q - 1]; s.shells[s.shell]++; }
  for (const c of Object.keys(CHARMS)) if (!s.charms.includes(c) && s.seeds >= CHARMS[c].cost && s.worn.length < s.slots) { s.seeds -= CHARMS[c].cost; s.charms.push(c); s.worn.push(c); }
}
export function playStage(s, id, m, limit = 600) {
  const lv = build(id, s.plus); let w; w = new World(lv, sheet(s), { twin: s.twin, onXp: xp => { gain(s, xp); }, onDew: n => { s.dew += n; }, onSeed: () => { s.seeds++; } });
  let fight = 0, bossHurt = 0, hp0 = 0; const deaths = [], falls = [], log = {}; let max = -99, maxT = 0;
  while (!w.over && w.t < limit) {
    hp0 = w.stats.hurt; w.step(bot(w, m)); if (w.fight?.boss) { fight += STEP; bossHurt += w.stats.hurt - hp0; } if (w.p.x > max + .5) { max = w.p.x; maxT = w.t; }
    for (const e of w.events) { log[e.type] = (log[e.type] || 0) + 1; if (e.type === 'down') deaths.push(+w.p.x.toFixed(0)); if (e.type === 'fall') falls.push(+w.p.x.toFixed(0)); if (e.type === 'shrine' && !s.shrines[id]) { s.shrines[id] = 1; const [a, b] = choose(s, lv.stage, Math.random); s.powers.push(a); s.twin.push(b); if (POWERS[a].kind === 'active' && s.load.length < 2) s.load.push(a); w.refresh(sheet(s)); } }
    w.events.length = 0; if (deaths.length > 25) break;
  }
  const boss = w.arenas.find(a => a.boss); return { fight, bossHurt, ok: w.over === 'won', t: w.t, deaths, falls, max, len: lv.length, log, w, stuck: w.t - maxT };
}
if (globalThis.process?.argv[1]?.endsWith('sim.mjs')) {
  const runs = +(process.argv[2] || 1), skill = +(process.argv[3] || .6), tot = STAGES.map(() => ({ ok: 0, t: 0, d: 0, f: 0, lvl: 0, hurt: 0, fight: 0, bh: 0 }));
  for (let r = 0; r < runs; r++) { const s = freshSave(r % 2 ? 'eve' : 'nev'), m = { skill }; for (const st of STAGES) { const o = playStage(s, st.id, { ...m }), a = tot[st.id]; if (runs === 1) console.log(st.name.padEnd(24), o.ok ? 'done ' : 'STUCK', `${o.t.toFixed(0)}s`, `downs ${o.deaths.length} [${o.deaths.slice(0, 6)}]`, `falls ${o.falls.length} [${o.falls.slice(0, 8)}]`, `lvl ${s.level} dew ${s.dew | 0} seeds ${s.seeds}`, o.ok ? '' : `at ${o.max.toFixed(0)}/${o.len.toFixed(0)}`); a.ok += o.ok; a.t += o.t; a.d += o.deaths.length; a.f += o.falls.length; a.lvl += s.level; a.hurt += o.w.stats.hurt; a.fight += o.fight; a.bh += o.bossHurt; shop(s); } }
  if (runs > 1) tot.forEach((a, i) => console.log(STAGES[i].name.padEnd(24), `done ${a.ok}/${runs}`, `${(a.t / runs).toFixed(0)}s`, `downs ${(a.d / runs).toFixed(1)}`, `falls ${(a.f / runs).toFixed(1)}`, `lvl ${(a.lvl / runs).toFixed(1)}`, `hurt ${(a.hurt / runs).toFixed(0)}`, a.fight ? `boss ${(a.fight / runs).toFixed(0)}s, hurt ${(a.bh / runs).toFixed(0)}` : ''));
}
