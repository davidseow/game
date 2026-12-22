// Balance check: how many tries does each foe take a new player? Run: node sim.mjs
import { Duel } from './duel.js';
import { FOES, AREAS } from './foes.js';
import { LINES } from './lines.js';
import { PERKS } from './perks.js';
const RUNS = 3000;
for (const [name, slip] of [['careful (slips 5%)', .05], ['sloppy (slips 25%)', .25], ['guesser (picks at random)', 1]]) {
  const tries = {}, most = {}; let dead = 0;
  for (let i = 0; i < RUNS; i++) {
    const book = { jabs: new Set(['crabs', 'trousers']), backs: new Set(['crabs']) };
    const perks = {}, skills = []; let wins = 0;
    for (const area of AREAS) { const order = area.foes.filter(f => !FOES[f].boss).sort(() => Math.random() - .5); // the three can be fought in any order
      for (const id of [...order, ...area.foes.filter(f => FOES[f].boss)]) {
      let n = 0, won = false; const parried = new Set();
      while (!won && n < 40) {
        n++; const d = new Duel(FOES[id], book, { perks, skills });
        while (!d.over) {
          if (d.turn === 'you') {
            if (d.tricks().length) { d.trick(d.pick(d.skills)); d.trickDone(Math.random() > (slip < 1 ? slip * 1.5 : .67), true); continue; }
            const j = d.jabsLeft().filter(x => !parried.has(x)), pick = slip < 1 ? j.find(x => !book.backs.has(x)) || d.pick(j) : d.pick(d.jabsLeft());
            if (!pick) d.pass(); else if (!d.jab(pick).hit) parried.add(pick);
          }
          else { const a = d.attack(); if (a.item) { d.trickDone(Math.random() > (slip < 1 ? slip * 1.5 : .67)); continue; } const right = a.replies.find(r => r.id === a.id); d.reply((right && Math.random() > slip ? right : d.pick(a.replies)).id); }
        }
        won = d.over === 'you';
      }
      if (!won) dead++;
      if (++wins % 2 === 0) { const open = Object.keys(PERKS).filter(k => (perks[k] || 0) < PERKS[k].max); const offer = open.sort((a, b) => (b === 'skin') - (a === 'skin') || Math.random() - .5).slice(0, 3), k = offer[Math.floor(Math.random() * offer.length)]; if (k) perks[k] = (perks[k] || 0) + 1; }
      tries[id] = (tries[id] || 0) + n; most[id] = Math.max(most[id] || 0, n);
    } if (area.skill) skills.push(area.skill); }
  }
  console.log(name, Object.entries(tries).map(([k, v]) => `${k} ${(v / RUNS).toFixed(1)} (max ${most[k]})`).join(', '), dead ? `gave up ${dead}` : '');
}
for (const id in LINES) if (!Object.values(FOES).some(f => f.knows.includes(id) && !f.boss)) console.log('nobody teaches', id);
