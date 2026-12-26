// Balance check: node sim.mjs. Plays whole knockout games with imperfect thumbs. Equal players should win equally often in every corner,
// a player who follows the rings should beat one who just yanks, and nobody should ever need more than 20 pulls.
import { CORNERS, Round, makeChart, seats, herd, FILL } from './core.js';
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
const YANK = 760; // milliseconds between pulls for someone going as fast as the stretchy teat allows
let times = [], most = 0;
/** kind: a number is how far from the ring this thumb usually lands (ms); 'yank' ignores the rings. */
function pullsOf(kind, p, cues, end) {
  if (kind === 'yank') { const l = []; for (let t = 2600 + Math.random() * 300; t < end; t += YANK + gauss() * 60) l.push([p, t]); return l; }
  return cues.filter(c => c.p === p && Math.random() > .04).map(c => [p, c.t + gauss() * kind]);
}
function game(n, kinds) {
  let crew = seats(n);
  for (const cow of herd(n)) {
    const ch = makeChart(cow.bpm, crew), r = new Round(ch); let last = 0;
    for (const [p, t] of crew.flatMap(p => pullsOf(kinds[p], p, ch.cues, ch.end)).sort((a, b) => a[1] - b[1])) { r.tick(t); r.release(p, t); last = t; if (r.result) break; }
    r.tick(1e9); if (r.result !== 'full') throw Error('nobody filled a bowl'); times.push((last - ch.cues[0].t) / 1000); most = Math.max(most, ...crew.map(p => r.stats[p].pulls)); crew = crew.filter(p => p !== r.ranking().at(-1));
  }
  if (crew.length !== 1) throw Error('no single winner'); return crew[0];
}
const wins = (n, kinds, N = 1200) => { const w = [0, 0, 0, 0]; times = []; for (let i = 0; i < N; i++) w[game(n, kinds)]++; times.sort((a, b) => a - b); return w.map(x => Math.round(x / N * 100) + '%').join(' ').padEnd(18) + `  round lasts ${times[times.length >> 1].toFixed(0)}s (${times[Math.floor(times.length * .05)].toFixed(0)} to ${times[Math.floor(times.length * .95)].toFixed(0)})`; };
console.log('wins by corner: ' + CORNERS.map(c => c.corner).join(', '));
for (const n of [2, 3, 4]) for (const s of [70, 130, 220]) console.log(`${n} equal players, ${s} ms off`.padEnd(32), wins(n, [s, s, s, s]));
console.log('70/100/130/160 ms off'.padEnd(32), wins(4, [70, 100, 130, 160])); console.log('good, clumsy, yank, yank'.padEnd(32), wins(4, [90, 150, 'yank', 'yank']));
console.log('most pulls anyone needed:', most, ' every bowl full within', Math.ceil(1 / FILL.any)); if (most > 20) throw Error('too many pulls');
