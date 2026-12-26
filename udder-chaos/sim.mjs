// Balance check: node sim.mjs. Plays whole knockout games with imperfect thumbs. Equal players should win equally often in every corner, and better thumbs should win more.
import { CORNERS, Round, makeChart, seats, herd } from './core.js';
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
let rounds = 0, kicks = 0, ties = 0;
function game(n, spread) { // spread[p]: how far from the beat this thumb usually is, in milliseconds
  let crew = seats(n);
  for (const cow of herd(n)) {
    const r = new Round(makeChart(cow.bpm, crew), cow.fuss), acts = r.cues.filter(() => Math.random() > .02).map(c => [c.p, c.t + gauss() * spread[c.p]]).sort((a, b) => a[1] - b[1]);
    for (const [p, t] of acts) { r.tick(t); if (r.result) break; r.release(p, t); }
    r.tick(1e9); rounds++; kicks += r.result === 'kick'; const k = r.ranking(); ties += r.bowl(k.at(-1)) === r.bowl(k.at(-2)); crew = crew.filter(p => p !== k.at(-1));
  }
  if (crew.length !== 1) throw Error('no single winner'); return crew[0];
}
const wins = (n, spread, N = 1500) => { const w = [0, 0, 0, 0]; rounds = kicks = ties = 0; for (let i = 0; i < N; i++) w[game(n, spread)]++; return w.map(x => Math.round(x / N * 100) + '%').join(' ').padEnd(20) + `  cow ended it early ${Math.round(kicks / rounds * 100)}%   photo finish ${Math.round(ties / rounds * 100)}%`; };
console.log('wins by corner: ' + CORNERS.map(c => c.corner).join(', '));
for (const n of [2, 3, 4]) for (const s of [70, 110, 170]) console.log(n + ' equal players, ' + s + ' ms off  ', wins(n, [s, s, s, s]));
console.log('4 players, 70/100/130/160 ', wins(4, [70, 100, 130, 160]));
for (const n of [2, 3, 4]) for (let i = 0; i < 300; i++) { const l = [[], [], [], []]; for (const q of makeChart(120, seats(n)).cues) l[q.p].push(q.beat); if (l.some(a => a.some((b, i) => i && b - a[i - 1] < 2))) throw Error('two pulls too close'); if (seats(n).some(p => l[p].length < 10)) throw Error('too few pulls'); }
