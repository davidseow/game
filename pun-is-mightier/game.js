// The Pun Is Mightier: screens and saved progress.
import { puppet } from './puppets.js';
import { scene, crowd } from './scenes.js';
import { FOES, AREAS } from './foes.js';
import { LINES } from './lines.js';
import { fight, stage, say, choose } from './duel-view.js';

const app = document.getElementById('app'), KEY = 'pun-is-mightier.save';
let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* a broken save starts afresh */ }
const G = { met: !!saved.met, beaten: saved.beaten || [], parried: saved.parried || {},
  book: { jabs: new Set(saved.jabs || ['point', 'crab']), backs: new Set(saved.backs || ['point']) } };
function save() {
  try { localStorage.setItem(KEY, JSON.stringify({ met: G.met, beaten: G.beaten, parried: G.parried, jabs: [...G.book.jabs], backs: [...G.book.backs] })); } catch { /* private browsing: play on without saving */ }
}

function title() {
  app.innerHTML = `<section class="stage">${scene('harbour')}
    <div class="title"><h1>The <s>Pen</s> Pun Is Mightier</h1><p>A duelling game for people who think they're funny</p></div>
    <div class="actor you idle"><div class="flip"><div class="act">${puppet('paige')}</div></div></div>
    <div class="actor foe idle"><div class="flip"><div class="act">${puppet('obvious')}</div></div></div>${crowd()}</section>
    <section class="panel"><button class="main" id="go">${G.met ? 'Resume the argument' : 'Pick a quarrel'}</button></section>`;
  app.querySelector('#go').onclick = () => G.met ? harbour() : opening();
}

async function opening() {
  stage('quill', 'harbour');
  for (const [who, text] of [
    ['foe', "Paige Turner! Thank goodness. Lord Literal has banned all wordplay. I asked him to lend me a hand, and he posted me a glove."],
    ['you', "Then I'll fight him, Master Quillbert. With my sword!"],
    ['foe', "He's banned swords too. Somebody told him to 'look sharp' and he had to lie down."],
    ['foe', "So we duel with insults now. You already know one good comeback. Pinch the rest from people who are ruder than you."],
    ['foe', "Hear a jab and it's yours. Use it on someone who knows the answer, and you'll learn the answer too."],
    ['you', "So the plan is to be insulted until I improve?"],
    ['foe', "That's what we call an education."],
  ]) await say(who, text);
  G.met = true; save(); harbour();
}

function harbour() {
  const area = AREAS[0], crew = area.foes.filter(f => !FOES[f].boss), ready = crew.every(f => G.beaten.includes(f));
  const total = Object.keys(LINES).length * 2, known = G.book.jabs.size + G.book.backs.size;
  app.innerHTML = `<header class="top"><h2>${area.name}</h2><p>You know ${known} of ${total} lines. Who's asking for it?</p></header><div class="foes"></div>`;
  for (const id of area.foes) {
    const f = FOES[id], locked = f.boss && !ready, b = document.createElement('button');
    const lessons = new Set(f.knows.filter(k => !G.book.backs.has(k))).size + (f.boss ? 0 : f.jabs.filter(k => !G.book.jabs.has(k)).length);
    b.className = 'card' + (locked ? ' locked' : '') + (f.boss ? ' boss' : ''); b.disabled = locked;
    b.innerHTML = `<span class="face">${puppet(id)}</span><span><b>${f.name}</b>${locked ? 'Beat the other three first' : f.job}<br><em>${G.beaten.includes(id) ? 'Beaten. ' : ''}${locked || !lessons ? '' : `Can teach you ${lessons} line${lessons > 1 ? 's' : ''}`}</em></span>`;
    b.onclick = () => duel(id); app.querySelector('.foes').append(b);
  }
}

async function duel(id) {
  const foe = FOES[id], parried = new Set(G.parried[id]), before = G.book.jabs.size + G.book.backs.size, first = !G.beaten.includes(id);
  const won = await fight(id, foe, 'harbour', G.book, parried);
  if (won && first) G.beaten.push(id);
  G.parried[id] = [...parried]; save();
  if (won && foe.boss && first) {
    stage(id, 'harbour');
    await say('foe', "You have earned my greatest treasure. It is a spoon.");
    await say('you', "What does it do?");
    await say('foe', "It is for spoonerisms. Cutlery Row is that way. I would point, but I am holding a sign.");
  }
  const got = G.book.jabs.size + G.book.backs.size - before, learned = got ? `You learned ${got} new line${got > 1 ? 's' : ''}.` : '';
  const go = await choose(won ? `${foe.name} is lost for words! ${learned}` : `You've been out-witted. ${learned || 'Listen for the comeback that fits.'}`,
    [...(won ? [] : [{ text: 'Go again', value: 'again', main: true }]), { text: 'Back to the harbour', value: 'back', main: won }]);
  go === 'again' ? duel(id) : harbour();
}
title();
