// Plays one duel on screen: puppets, speech bubbles and the lines you can choose.
import { Duel, TRICK_COST, MAX_INK } from './duel.js';
import { TRICKS } from './tricks.js';
import { LINES, FLUBS, WRONG } from './lines.js';
import { puppet } from './puppets.js';
import { scene, crowd } from './scenes.js';
import { sfx } from './sound.js';
import { hit, knockout, dance } from './moves.js';

const FAST = new URLSearchParams(location.search).has('fast'); // for testing: no waiting
const app = document.getElementById('app');
export const wait = ms => new Promise(done => setTimeout(done, FAST ? 1 : ms));

export const actor = (side, id) => `<div class="actor ${side} idle"><div class="flip"><div class="act">${puppet(id)}</div></div></div>`;
let speaker; // who is on the foe's side, for their voice
export function stage(foe, area) {
  speaker = foe; app.innerHTML = `<section class="stage">${scene(area)}${actor('you', 'paige')}${actor('foe', foe)}${crowd()}</section><section class="choices"></section>`;
}
const $ = q => app.querySelector(q);

/** Speak a line. A tap finishes the typing, and a second tap moves on. */
export async function say(side, text) {
  const box = document.createElement('div'), who = $('.actor.' + side); box.className = 'bubble ' + side + (text.length > 70 ? ' low' : ''); // long lines go below the stage, clear of the faces
  app.append(box); who.classList.add('talk');
  let taps = 0; const tap = () => { taps++; }; app.addEventListener('pointerdown', tap);
  for (let i = 1; i <= text.length && !taps && !FAST; i++) { box.textContent = text.slice(0, i); if (i % 3 === 1 && text[i - 1] !== ' ') sfx.babble(side === 'you' ? 'paige' : speaker, text[i - 1]); await wait(24); }
  box.textContent = text; who.classList.remove('talk');
  const seen = taps, until = performance.now() + (FAST ? 0 : 900 + text.length * 32);
  while (performance.now() < until && taps === seen) await wait(40);
  app.removeEventListener('pointerdown', tap); box.remove();
}
/** A stamped notice in the middle of the stage. */
export async function note(text, ms = 1300) {
  const n = document.createElement('div'); n.className = 'note'; n.textContent = text; $('.stage').append(n); await wait(ms); n.remove();
}
/** Show buttons and wait for one. options: [{ text, small, value, main }]. secs: give up with undefined after this long. */
export function choose(ask, options, secs) {
  return new Promise(finish => {
    let clock; const done = x => { clearTimeout(clock); finish(x); };
    const box = $('.choices'); box.innerHTML = ''; box.scrollTop = 0;
    if (ask) { const h = document.createElement('p'); h.className = 'ask'; h.textContent = ask; box.append(h); }
    for (const o of options) {
      const b = document.createElement('button'); b.textContent = o.text; b.className = (o.main ? 'main' : '') + (o.stay ? ' stay' : '') + (o.trick ? ' trick' : '');
      if (o.small) { const s = document.createElement('small'); s.textContent = o.small; b.append(s); }
      b.onclick = () => { sfx.tick(); box.innerHTML = ''; done(o.value); }; box.append(b);
    }
    if (secs) { box.prepend(fuse(secs)); clock = setTimeout(() => { box.innerHTML = ''; done(undefined); }, secs * 1000); }
  });
}
const fuse = secs => { const f = document.createElement('div'); f.className = 'fuse'; f.style.animationDuration = secs + 's'; return f; };
const SECS = 20;
/** Tap two bits of word, in order. Gives the welded word, or undefined if time runs out. */
function weld(ask, bits, secs) {
  return new Promise(finish => {
    const box = $('.choices'); box.innerHTML = '<p class="ask"></p><p class="welded" aria-live="polite">_ + _</p><div class="chips"></div>'; box.prepend(fuse(secs));
    box.querySelector('.ask').textContent = ask;
    const got = [], end = x => { clearTimeout(clock); box.innerHTML = ''; finish(x); }, clock = setTimeout(() => end(undefined), secs * 1000);
    for (const { value } of bits) {
      const b = document.createElement('button'); b.className = 'chip'; b.textContent = value; box.querySelector('.chips').append(b);
      b.onclick = () => {
        const i = got.indexOf(value); if (i >= 0) got.splice(i, 1); else got.push(value); // tap again to take it back
        b.classList.toggle('on', i < 0); box.querySelector('.welded').textContent = `${got[0] || '_'} + _`;
        if (got.length === 2) end(got.join(''));
      };
    }
  });
}
/** Put a wordplay puzzle to the player. True if they solve it in time. */
async function solve({ kind, item, choices }, yours) {
  const t = TRICKS[kind], right = item.weld ? item.weld.join('') : item.right;
  const pick = await (item.weld ? weld : choose)(yours ? `${t.verb} "${item.ask}"` : `"${item.ask}" ${t.foeVerb}`, choices.map(c => ({ text: c, value: c })), SECS);
  if (pick === right) { await say('you', item.say || (yours ? `${item.ask.replace('...', ',')} ${pick[0].toLowerCase()}${pick.slice(1)}` : pick)); return true; }
  await say('you', pick ? item.weld ? `A... ${pick.toLowerCase()}!` : `${pick[0].toUpperCase() + pick.slice(1).replace(/!$/, '')}!` : 'Um. Er. Hang on. Um.');
  await say('foe', pick ? 'What? No. What?' : "Take your time. I'll just stand here and win.");
  return false;
}
function hud(d) {
  const pips = x => `<span class="pips" aria-label="${x.hp} of ${x.max} poise">${'●'.repeat(x.hp)}<i>${'●'.repeat(x.max - x.hp)}</i></span>`;
  const ink = d.skills.length ? `<span class="ink" aria-label="${d.ink} of ${MAX_INK} ink">${'◆'.repeat(d.ink)}<i>${'◆'.repeat(MAX_INK - d.ink)}</i></span>` : '';
  let h = $('.hud'); if (!h) { h = document.createElement('div'); h.className = 'hud'; $('.stage').append(h); }
  h.innerHTML = `<div>Paige ${pips(d.you)}${ink}</div><div>${d.foe.name} ${pips(d.them)}</div>`;
}

/** Fight to the end. parried: jabs this foe has answered before. Returns true if you win. */
export async function fight(id, foe, area, book, parried, perks, skills) {
  const d = new Duel(foe, book, { perks, skills }); stage(id, area); hud(d);
  await say('foe', foe.intro);
  const land = async (side, roll, line) => { if (roll) await note("You're on a roll! Double damage"); hud(d); await hit(side, roll, line); };
  const ouch = r => r.blocked ? (sfx.boing(), note('Boing! It bounced off your bumbrella')) : land('you', false, r.line);
  while (!d.over) {
    if (d.turn === 'you') {
      const jabs = d.jabsLeft().sort((a, b) => parried.has(a) - parried.has(b));
      const pick = await choose('Your turn. Say something hurtful:', [...d.tricks().map(k => ({ value: { trick: k }, text: TRICKS[k].name, small: `Uses ${TRICK_COST} ink. Double damage if you get it right`, trick: true })), ...jabs.map(j => ({ value: j, text: LINES[j].jab,
        small: parried.has(j) ? `${foe.name} knows the answer to this` : book.backs.has(j) ? '' : "You don't know the answer to this yet" })), { value: null, text: 'Let them talk', stay: true, small: 'They attack first. Costs you nothing' }]);
      if (!pick) { d.pass(); continue; }
      if (pick.trick) {
        const q = d.trick(pick.trick); hud(d); const r = d.trickDone(await solve(q, true), true);
        if (r.hit) await land('foe', r.roll, pick.trick); else await ouch(r); continue;
      }
      await say('you', LINES[pick].jab);
      const r = d.jab(pick);
      if (r.hit) { await say('foe', d.pick(FLUBS)); await land('foe', r.roll); }
      else { parried.add(pick); await say('foe', LINES[pick].back); if (r.learned) { sfx.learn(); await note("Ooh, that's good. You write it down. New comeback!", 1900); } else await ouch({ ...r, line: pick }); }
    } else {
      const a = d.attack();
      if (a.item) { await say('foe', a.item.ask); const r = d.trickDone(await solve(a)); if (r.hit) await land('foe', r.roll, a.kind); else await ouch(r); continue; }
      await say('foe', a.text); if (a.isNew) { sfx.learn(); await note('New jab learned!'); }
      const pick = await choose(a.text, a.replies.map((x, i) => ({ value: i, text: x.text })));
      await say('you', a.replies[pick].text);
      const r = d.reply(a.replies[pick].id); if (!r.hit) await say('foe', a.replies[pick].react || d.pick(WRONG)); if (r.hit) await land('foe', r.roll, a.id); else await ouch(r);
    }
  }
  const won = d.over === 'you';
  // Losers get their last words in before they fall apart.
  if (won && foe.ending) await foe.ending();
  else if (won) { await say('foe', foe.lose); sfx.rimshot(); dance('you'); await knockout('foe', id); }
  else { sfx.trombone(); await knockout('you', 'paige'); dance('foe'); await say('foe', foe.win); }
  return won;
}
