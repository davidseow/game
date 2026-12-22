// Plays one duel on screen: puppets, speech bubbles and the lines you can choose.
import { Duel } from './duel.js';
import { LINES, FLUBS, WRONG } from './lines.js';
import { puppet } from './puppets.js';
import { scene, crowd } from './scenes.js';
import { hit, knockout, dance } from './moves.js';

const FAST = new URLSearchParams(location.search).has('fast'); // for testing: no waiting
const app = document.getElementById('app');
export const wait = ms => new Promise(done => setTimeout(done, FAST ? 1 : ms));

export function stage(foe, area) {
  const actor = (side, id) => `<div class="actor ${side} idle"><div class="flip"><div class="act">${puppet(id)}</div></div></div>`;
  app.innerHTML = `<section class="stage">${scene(area)}${actor('you', 'paige')}${actor('foe', foe)}${crowd()}</section><section class="choices"></section>`;
}
const $ = q => app.querySelector(q);

/** Speak a line. A tap finishes the typing, and a second tap moves on. */
export async function say(side, text) {
  const box = document.createElement('div'), who = $('.actor.' + side); box.className = 'bubble ' + side + (text.length > 70 ? ' low' : ''); // long lines go below the stage, clear of the faces
  app.append(box); who.classList.add('talk');
  let taps = 0; const tap = () => { taps++; }; app.addEventListener('pointerdown', tap);
  for (let i = 1; i <= text.length && !taps && !FAST; i++) { box.textContent = text.slice(0, i); await wait(24); }
  box.textContent = text; who.classList.remove('talk');
  const seen = taps, until = performance.now() + (FAST ? 0 : 900 + text.length * 32);
  while (performance.now() < until && taps === seen) await wait(40);
  app.removeEventListener('pointerdown', tap); box.remove();
}
/** A stamped notice in the middle of the stage. */
export async function note(text, ms = 1300) {
  const n = document.createElement('div'); n.className = 'note'; n.textContent = text; $('.stage').append(n); await wait(ms); n.remove();
}
/** Show buttons and wait for one. options: [{ text, small, value, main }] */
export function choose(ask, options) {
  return new Promise(done => {
    const box = $('.choices'); box.innerHTML = ''; box.scrollTop = 0;
    if (ask) { const h = document.createElement('p'); h.className = 'ask'; h.textContent = ask; box.append(h); }
    for (const o of options) {
      const b = document.createElement('button'); b.textContent = o.text; b.className = (o.main ? 'main' : '') + (o.stay ? ' stay' : '');
      if (o.small) { const s = document.createElement('small'); s.textContent = o.small; b.append(s); }
      b.onclick = () => { box.innerHTML = ''; done(o.value); }; box.append(b);
    }
  });
}
function hud(d) {
  const pips = x => `<span class="pips" aria-label="${x.hp} of ${x.max} poise">${'●'.repeat(x.hp)}<i>${'●'.repeat(x.max - x.hp)}</i></span>`;
  let h = $('.hud'); if (!h) { h = document.createElement('div'); h.className = 'hud'; $('.stage').append(h); }
  h.innerHTML = `<div>Paige ${pips(d.you)}</div><div>${d.foe.name} ${pips(d.them)}</div>`;
}

/** Fight to the end. parried: jabs this foe has answered before. Returns true if you win. */
export async function fight(id, foe, area, book, parried, perks) {
  const d = new Duel(foe, book, { perks }); stage(id, area); hud(d);
  await say('foe', foe.intro);
  const land = async (side, roll, line) => { if (roll) await note("You're on a roll! Double damage"); hud(d); await hit(side, roll, line); };
  const ouch = r => r.blocked ? note('Boing! It bounced off your bumbrella') : land('you', false, r.line);
  while (!d.over) {
    if (d.turn === 'you') {
      const jabs = d.jabsLeft().sort((a, b) => parried.has(a) - parried.has(b));
      const pick = await choose('Your turn. Say something hurtful:', [...jabs.map(j => ({ value: j, text: LINES[j].jab,
        small: parried.has(j) ? `${foe.name} knows the answer to this` : book.backs.has(j) ? '' : "You don't know the answer to this yet" })), { value: null, text: 'Let them talk', stay: true, small: 'They attack first. Costs you nothing' }]);
      if (!pick) { d.pass(); continue; }
      await say('you', LINES[pick].jab);
      const r = d.jab(pick);
      if (r.hit) { await say('foe', d.pick(FLUBS)); await land('foe', r.roll); }
      else { parried.add(pick); await say('foe', LINES[pick].back); if (r.learned) await note("Ooh, that's good. You write it down. New comeback!", 1900); else await ouch({ ...r, line: pick }); }
    } else {
      const a = d.attack(); await say('foe', a.text); if (a.isNew) await note('New jab learned!');
      const pick = await choose(a.text, a.replies.map((x, i) => ({ value: i, text: x.text })));
      await say('you', a.replies[pick].text);
      const r = d.reply(a.replies[pick].id); if (!r.hit) await say('foe', a.replies[pick].react || d.pick(WRONG)); if (r.hit) await land('foe', r.roll, a.id); else await ouch(r);
    }
  }
  const won = d.over === 'you';
  // Losers get their last words in before they fall apart.
  if (won) { await say('foe', foe.lose); dance('you'); await knockout('foe', id); }
  else { await knockout('you', 'paige'); dance('foe'); await say('foe', foe.win); }
  return won;
}
