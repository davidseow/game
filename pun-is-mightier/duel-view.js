// Plays one duel on screen: puppets, speech bubbles and the lines you can choose.
import { Duel, MAX_INK } from './duel.js';
import { TRICKS } from './tricks.js';
import { LINES, FLUBS, WRONG, HECKLES, DEREK } from './lines.js';
import { puppet } from './puppets.js';
import { scene, crowd } from './scenes.js';
import { track } from './analytics.js';
import { sfx, music, mood, ending, duck } from './sound.js';
import { hit, knockout, dance, legIt, stroll } from './moves.js';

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
  const box = document.createElement('div'), who = $('.actor.' + side); box.className = 'bubble ' + side; box.textContent = text; app.append(box);
  // It goes above the heads if the whole line fits there, and otherwise below the stage, clear of the faces.
  const eyes = Math.min(...[...app.querySelectorAll('.actor .p-eyes')].map(x => x.getBoundingClientRect().top).filter(y => y > 0));
  if (box.getBoundingClientRect().bottom > eyes - 4) box.classList.add('low');
  who.classList.add('talk'); duck(true);
  let taps = 0; const tap = () => { taps++; }; app.addEventListener('pointerdown', tap);
  for (let i = 1; i <= text.length && !taps && !FAST; i++) { box.textContent = text.slice(0, i); if (i % 3 === 1 && text[i - 1] !== ' ') sfx.babble(side === 'you' ? 'paige' : speaker, text[i - 1]); await wait(24); }
  box.textContent = text; who.classList.remove('talk'); duck(false);
  const seen = taps, until = performance.now() + (FAST ? 0 : 900 + text.length * 32);
  while (performance.now() < until && taps === seen) await wait(40);
  app.removeEventListener('pointerdown', tap); box.remove();
}
/** Derek crosses the stage while everyone politely waits. */
export async function derek(text) {
  const el = document.createElement('div'); el.className = 'derek'; el.innerHTML = `<p></p>${puppet('derek')}`; el.firstChild.textContent = text; $('.stage').append(el);
  await stroll(el); el.remove();
}
/** A boss gets a proper entrance. */
async function bossCard(foe) {
  const c = document.createElement('div'); c.className = 'boss-card'; for (const [tag, text] of [['small', 'Now insulting:'], ['b', foe.name], ['span', foe.job]]) { const el = document.createElement(tag); el.textContent = text; c.append(el); }
  $('.stage').append(c); sfx.rimshot(); await wait(2100); c.remove();
}
/** Somebody in the front row has an opinion. Nobody waits for them. */
function heckle(text) {
  const h = document.createElement('div'); h.className = 'heckle'; h.textContent = text; h.style.left = `${8 + Math.random() * 34}%`; $('.stage').append(h); setTimeout(() => h.remove(), FAST ? 1 : 2300);
}
/** A stamped notice in the middle of the stage. */
export async function note(text, ms = 1300) {
  const n = document.createElement('div'); n.className = 'note'; n.textContent = text; $('.stage').append(n); await wait(ms); n.remove();
}
/** True for a moment after buttons appear, so a tap meant to hurry the talking can't pick an answer by accident. */
const settling = () => { const shown = performance.now(); return () => !FAST && performance.now() - shown < 350; };
/** Show buttons and wait for one. options: [{ text, small, value, main }]. secs: give up with undefined after this long. */
export function choose(ask, options, secs, tip) {
  return new Promise(finish => {
    let fuse; const done = x => { fuse?.stop(); finish(x); };
    const box = $('.choices'), early = settling(); box.innerHTML = ''; box.scrollTop = 0;
    if (ask) { const h = document.createElement('p'); h.className = 'ask'; h.textContent = ask; box.append(h); }
    for (const o of options) {
      const b = document.createElement('button'); b.textContent = o.text; b.className = (o.main ? 'main' : '') + (o.stay ? ' stay' : '') + (o.trick ? ' trick' : '');
      if (o.small) { const s = document.createElement('small'); s.textContent = o.small; b.append(s); }
      b.onclick = () => { if (early()) return; sfx.tick(); box.innerHTML = ''; done(o.value); }; box.append(b);
    }
    if (tip) { const t = document.createElement('p'); t.className = 'tip'; t.textContent = tip; box.querySelector('.ask').after(t); }
    if (secs) { fuse = burn(secs, () => { box.innerHTML = ''; done(undefined); }); box.prepend(fuse.el); }
  });
}
/** A burning fuse. It stops while the app is in the background, so a phone call never costs you a puzzle. */
function burn(secs, done) {
  const el = document.createElement('div'); el.className = 'fuse'; let left = secs * 1000, last = performance.now();
  const clock = setInterval(() => {
    const now = performance.now(); if (!document.hidden) left -= Math.min(now - last, 300); last = now;
    el.style.transform = `scaleX(${Math.max(0, left / secs / 1000)})`; if (left <= 0) { clearInterval(clock); done(); }
  }, 100);
  return { el, stop: () => clearInterval(clock) };
}
const SECS = 20;
/** Tap two bits of word, in order. Gives the welded word, or undefined if time runs out. */
function weld(ask, bits, secs) {
  return new Promise(finish => {
    const box = $('.choices'); box.innerHTML = '<p class="ask"></p><p class="welded" aria-live="polite">_ + _</p><div class="chips"></div>';
    box.querySelector('.ask').textContent = ask;
    const early = settling(), got = [], end = x => { fuse.stop(); box.innerHTML = ''; finish(x); }, fuse = burn(secs, () => end(undefined)); box.prepend(fuse.el);
    for (const { value } of bits) {
      const b = document.createElement('button'); b.className = 'chip'; b.textContent = value; box.querySelector('.chips').append(b);
      b.onclick = () => {
        if (early()) return;
        const i = got.indexOf(value); if (i >= 0) got.splice(i, 1); else got.push(value); // tap again to take it back
        b.classList.toggle('on', i < 0); box.querySelector('.welded').textContent = `${got[0] || '_'} + _`;
        if (got.length === 2) end(got.join(''));
      };
    }
  });
}
/** Put a wordplay puzzle to the player. True if they solve it in time. */
async function solve({ kind, item, choices }, yours, secs) {
  const t = TRICKS[kind], right = item.weld ? item.weld.join('') : item.right;
  mood({ think: true }); const pick = await (item.weld ? weld : choose)(yours ? `${t.verb} "${item.ask}"` : `"${item.ask}" ${t.foeVerb}`, choices.map(c => ({ text: c, value: c })), secs); mood({ think: false });
  track('puzzle', { kind, side: yours ? 'attack' : 'defence', result: pick === right ? 'right' : pick ? 'wrong' : 'timeout' });
  if (pick === right) { await say('you', item.say || (yours ? `${item.ask.replace('...', ',')} ${pick[0].toLowerCase()}${pick.slice(1)}` : pick)); return true; }
  await say('you', pick ? item.weld ? `A... ${pick.toLowerCase()}!` : `${pick[0].toUpperCase() + pick.slice(1).replace(/!$/, '')}!` : 'Um. Er. Hang on. Um.');
  await say('foe', pick ? 'What? No. What?' : "Take your time. I'll just stand here and win.");
  return false;
}
function hud(d) {
  mood({ roll: d.hot, danger: d.you.hp === 1, close: d.them.hp <= 2 });
  const pips = x => `<span class="pips" aria-label="${x.hp} of ${x.max} poise">${'●'.repeat(x.hp)}<i>${'●'.repeat(x.max - x.hp)}</i></span>`;
  const ink = d.skills.length ? `<span class="ink" aria-label="${d.ink} of ${MAX_INK} ink">${'◆'.repeat(d.ink)}<i>${'◆'.repeat(MAX_INK - d.ink)}</i></span>` : '';
  let h = $('.hud'); if (!h) { h = document.createElement('div'); h.className = 'hud'; $('.stage').append(h); }
  h.innerHTML = `<div>Paige ${pips(d.you)}${ink}</div><div>${d.foe.name} ${pips(d.them)}</div>`;
}

const SHOWN = 4; // insults on the first page: enough to choose from without scrolling
/** Your turn: a trick, an insult, null to let them talk, or 'run'. */
async function pickAttack(d, book, parried, tip) {
  const left = d.shuffle(d.jabsLeft()), worth = j => parried.has(j) ? 2 : book.backs.has(j) ? 1 : 0; // ones that might teach you something go first
  left.sort((a, b) => worth(a) - worth(b));
  const jab = j => ({ value: j, text: LINES[j].jab, small: parried.has(j) ? `${d.foe.name} knows the answer to this` : book.backs.has(j) ? '' : "You don't know the answer to this yet" });
  const tricks = d.tricks().map(k => ({ value: { trick: k }, text: TRICKS[k].name, small: `Uses ${d.cost} ink. Double damage if you get it right`, trick: true }));
  const talk = { value: null, text: 'Let them talk', stay: true, small: 'They attack first. Costs you nothing' }, first = left.filter(j => !parried.has(j)).slice(0, SHOWN);
  const pick = await choose('Your turn. Say something hurtful:', [...tricks, ...first.map(jab), { value: 'more', text: 'Something else...', small: first.length < left.length ? 'More insults, or run away' : 'Or run away' }, talk], 0, tip);
  if (pick !== 'more') return pick;
  return choose('Dig deep:', [...left.filter(j => !first.includes(j)).map(jab), { value: 'run', text: 'Leg it!', small: 'Leave the duel. You keep every line you learned' }, talk]);
}

/** Fight to the end. parried: jabs this foe has answered before. special: { title, hp, ink, secs } for a duel with its own rules. Returns { result: 'won', 'lost' or 'ran', hp }. */
export async function fight(id, foe, area, book, parried, perks, skills, tips, special) {
  const d = new Duel(foe, book, { perks, skills }), secs = (special?.secs || SECS) + (perks.slow ? 10 : 0); if (special?.hp) d.you.hp = Math.min(d.you.max, special.hp); if (special?.ink) d.ink = special.ink;
  stage(id, area); hud(d); if (foe.boss) music(id, 2); // quiet for the entrance, then their own tune
  if (special) await note(special.title, 1900); else { if (foe.boss) await bossCard(foe); await say('foe', foe.intro); }
  const land = async (side, roll, line) => { if (Math.random() < .45) heckle(d.pick(HECKLES[side === 'foe' ? 'good' : 'bad'])); if (roll) await note("You're on a roll! Double damage"); hud(d); await hit(side, roll, line); if (d.muttered) { d.muttered = false; await say('you', '...and ANOTHER thing.'); await note('The Last Word! You refuse to lie down'); } };
  // A comeback has landed: sometimes they have something to say about it.
  const sulk = async () => { if (!d.over && Math.random() < .4) await say('foe', d.pick(foe.ow)); };
  const ouch = r => r.blocked ? (sfx.boing(), note('Boing! It bounced off your bumbrella')) : land('you', false, r.line);
  const tip = { you: 'Tip: throw an insult you have no answer to. If they do, their comeback is yours to keep.', foe: 'Tip: find the comeback that fits. Nothing fits? Say something daft. You will learn soon enough.' };
  const once = side => { const t = tips && tip[side]; delete tip[side]; return t; };
  let visit = !tips && !special && Math.random() < .4 ? 2 + Math.floor(Math.random() * 3) : 0; // which exchange Derek walks in on, if any
  while (!d.over) {
    if (visit && !--visit) await derek(d.pick(DEREK));
    if (d.turn === 'you') {
      const pick = await pickAttack(d, book, parried, once('you'));
      if (pick === 'run') { await say('you', 'Look! A distraction!'); mood(); await legIt(); await say('foe', 'Where? ...Every single time.'); music(area); return { result: 'ran', hp: d.you.hp }; }
      if (!pick) { d.pass(); continue; }
      if (pick.trick) {
        const q = d.trick(pick.trick); hud(d); const r = d.trickDone(await solve(q, true, secs), true);
        if (r.hit) await land('foe', r.roll, pick.trick); else await ouch(r); continue;
      }
      await say('you', LINES[pick].jab);
      const r = d.jab(pick);
      if (r.hit) { await say('foe', d.pick([...FLUBS, ...foe.ow, ...foe.ow])); await land('foe', r.roll); }
      else { parried.add(pick); await say('foe', LINES[pick].back); if (r.learned) { sfx.learn(); await note("Ooh, that's good. You write it down. New comeback!", 1900); } else await ouch({ ...r, line: pick }); }
    } else {
      const a = d.attack();
      if (a.item) { await say('foe', a.item.ask); const r = d.trickDone(await solve(a, false, secs)); if (r.hit) { await land('foe', r.roll, a.kind); await sulk(); } else await ouch(r); continue; }
      await say('foe', a.text); if (a.isNew) { sfx.learn(); await note('New jab learned!'); }
      const pick = await choose(a.text, a.replies.map((x, i) => ({ value: i, text: x.text })), 0, once('foe'));
      await say('you', a.replies[pick].text);
      const r = d.reply(a.replies[pick].id); track('reply', { line: a.id, result: r.hit ? 'right' : book.backs.has(a.id) ? 'wrong' : 'not_learned' }); if (!r.hit) await say('foe', a.replies[pick].react || d.pick(WRONG)); if (r.hit) { await land('foe', r.roll, a.id); await sulk(); } else await ouch(r);
    }
  }
  const won = d.over === 'you'; mood();
  // Losers get their last words in before they fall apart.
  if (won && foe.ending) { await foe.ending(); ending(true); }
  else if (won) { await say('foe', foe.lose); sfx.rimshot(); ending(true); dance('you'); await knockout('foe', id); }
  else { ending(false); sfx.trombone(); await knockout('you', 'paige'); dance('foe'); await say('foe', foe.win); }
  music(area); return { result: won ? 'won' : 'lost', hp: d.you.hp };
}
