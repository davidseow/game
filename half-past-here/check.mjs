// Proves a person can win every story day, and a sample of the made-up ones, with the letter: node check.mjs
// "pace" is how fast the thumbs must be (0: hold still, 3: the most allowed). "clumsy" is how often a late, shaky player gets there.
import { fork } from 'node:child_process'; import { cpus } from 'node:os';
import { DAYS, daily, overtime } from './levels.js'; import { solvable, solve, safe, places, hourAt, dice, WALK, HARDEST } from './core.js';
const JOBS = [...DAYS.map(d => () => d), ...Array.from({ length: 28 }, (_, i) => () => daily(new Date(2026, 11, 22 + i))), ...Array.from({ length: 20 }, (_, i) => () => overtime(i + 1))];
/** Follows the plan a quarter of a second late, with each thumb wandering by up to half an hour. Same rules as the game. */
function clumsy(d, path, seed) {
  const rnd = dice(seed), wob = [0, 1].map(() => [rnd() * 7, rnd() * 7]), worry = [0, 0], dt = 1 / 60;
  for (let t = 0; t < WALK; t += dt) {
    const f = Math.max(0, (t - .25) / WALK) * (path.length - 1), i = Math.floor(f), g = f - i, q = path[Math.min(i + 1, path.length - 1)];
    const hrs = [0, 1].map(k => Math.max(0, Math.min(24, path[i][k] + (q[k] - path[i][k]) * g + .25 * Math.sin(t * 2.1 + wob[k][0]) + .25 * Math.sin(t * 3.7 + wob[k][1]))));
    const out = places(t / WALK).some((x, k) => { const bad = d.hazards.some(h => safe(h, x, hourAt(x, ...hrs)) <= .5); worry[k] = bad ? worry[k] + dt : Math.max(0, worry[k] - dt * 2); return worry[k] > .3; });
    if (out) return false;
  }
  return true;
}
if (process.send) process.on('message', i => {
  const t = performance.now(), d = JOBS[i](), ms = Math.round(performance.now() - t); let pace = 0; while (pace <= HARDEST && !solvable(d, pace)) pace++;
  const path = pace <= HARDEST && solve(d, pace), letter = pace <= HARDEST && !!solve(d, pace, true); let wins = 0; if (path) for (let n = 0; n < 40; n++) wins += clumsy(d, path, n + 1);
  const ok = path && letter && wins >= 36; process.send({ i, ok, text: `${d.id.padEnd(9)} ${d.name.padEnd(24)} pace ${pace}  clumsy ${Math.round(wins * 2.5)}%  made in ${ms}ms ${ok ? '' : 'BROKEN'}` });
}); else {
  const out = []; let next = 0, done = 0;
  for (let n = 0; n < Math.max(1, Math.min(8, cpus().length - 2)); n++) {
    const c = fork(process.argv[1]), feed = () => next < JOBS.length ? c.send(next++) : c.kill();
    c.on('message', m => { out[m.i] = m; feed(); if (++done === JOBS.length) { console.log(out.map(o => o.text).join('\n')); const bad = out.filter(o => !o.ok).length; console.log(bad ? bad + ' BROKEN' : 'All winnable'); process.exitCode = bad ? 1 : 0; } });
    feed();
  }
}
