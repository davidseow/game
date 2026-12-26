// Balance check: node sim.mjs. Plays many rounds with imperfect thumbs. Honest tables should mostly win; a traitor should usually spoil it.
import { COWS, Round, SHARE, makeChart, score, titles } from './core.js';
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
function play({ bpm, fuss }, spread, slip, traitor) { // slip: how often a traitor lets go late on purpose
  const ch = makeChart(bpm), r = new Round(ch, fuss, traitor < 0 ? SHARE.herd : SHARE.mood), acts = [];
  for (const c of ch.cues) { if (Math.random() < .02) continue; acts.push([c.p, c.t + gauss() * spread + (c.p === traitor && Math.random() < slip ? 260 : 0)]); }
  for (const [p, t] of acts.sort((a, b) => a[1] - b[1])) { r.tick(t); if (r.result) break; r.release(p, t); }
  r.tick(1e9); titles(r.stats, traitor); return r;
}
console.log('% of rounds won         perfect   good players   clumsy   hopeless | traitor 30%  50%  70%   (table of good players)');
for (const c of COWS) {
  const w = (...a) => { let n = 0; for (let i = 0; i < 600; i++) n += play(c, ...a).result === 'full'; return String(Math.round(n / 6)).padStart(4); };
  console.log(c.name.padEnd(20), w(30, 0, -1), '      ', w(90, 0, -1), '       ', w(125, 0, -1), '    ', w(260, 0, -1), '    |     ', w(90, .3, 0), w(90, .5, 0), w(90, .7, 0));
}
for (const c of COWS) for (let i = 0; i < 200; i++) { const l = [[], [], [], []]; for (const q of makeChart(c.bpm).cues) l[q.p].push(q.beat); if (l.some(a => a.some((b, i) => i && b - a[i - 1] < 2))) throw Error('two pulls too close'); }
console.assert(score({ won: false, traitor: 2, accused: 1 }).join() === '0,0,3,0' && score({ won: true, traitor: 2, accused: 2 }).join() === '2,2,0,2' && score({ won: true, traitor: -1, accused: -1 }).join() === '2,2,2,2', 'scores');
