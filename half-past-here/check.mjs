// Proves every story day, and a sample of the made-up ones, can be won with its letter: node check.mjs
// "speed" is how fast the thumbs must move (0: hold still). Runs on several cores.
import { fork } from 'node:child_process'; import { cpus } from 'node:os';
import { DAYS, daily, overtime } from './levels.js'; import { solvable, solve } from './core.js';
const JOBS = [...DAYS.map(d => () => d), ...Array.from({ length: 28 }, (_, i) => () => daily(new Date(2026, 11, 22 + i))), ...Array.from({ length: 20 }, (_, i) => () => overtime(i + 1))];
if (process.send) process.on('message', i => {
  const t = performance.now(), d = JOBS[i](), ms = Math.round(performance.now() - t); let r = 0; while (r < 6 && !solvable(d, r)) r++;
  const ok = r <= 3 && !!solve(d, r + 1, true); process.send({ i, ok, text: `${d.id.padEnd(9)} ${d.name.padEnd(24)} speed ${r} made in ${ms}ms ${ok ? '' : 'BROKEN'}` });
}); else {
  const out = []; let next = 0, done = 0;
  for (let n = 0; n < Math.max(1, Math.min(8, cpus().length - 2)); n++) {
    const c = fork(process.argv[1]), feed = () => next < JOBS.length ? c.send(next++) : c.kill();
    c.on('message', m => { out[m.i] = m; feed(); if (++done === JOBS.length) { console.log(out.map(o => o.text).join('\n')); const bad = out.filter(o => !o.ok).length; console.log(bad ? bad + ' BROKEN' : 'All winnable'); process.exitCode = bad ? 1 : 0; } });
    feed();
  }
}
