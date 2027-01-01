// The Pun Is Mightier: screens and saved progress.
import { puppet } from './puppets.js';
import { scene, crowd } from './scenes.js';
import { FOES, AREAS } from './foes.js';
import { LINES } from './lines.js';
import { PERKS, rank, owed } from './perks.js';
import { finale, ENDING } from './finale.js';
import { soundMode, nextSoundMode, music } from './sound.js';
import { HATS, wear, wonHats } from './hats.js';
import { TWISTS, day, dispute } from './daily.js';
import { track } from './analytics.js';
import { dance } from './moves.js';
import { fight, stage, say, choose, actor, derek } from './duel-view.js';

FOES.literal.ending = finale;
const app = document.getElementById('app'), KEY = 'pun-is-mightier.save', V = 2; // raise V when the ids in lines.js change: older saves then start afresh
let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; if (saved.v !== V) saved = {}; } catch { /* a broken save starts afresh */ }
const G = { met: !!saved.met, beaten: saved.beaten || [], parried: saved.parried || {}, perks: saved.perks || {}, tries: saved.tries || {}, losses: saved.losses || 0, hat: saved.hat || 'feather', hats: saved.hats || ['feather'], mic: saved.mic || 0, dailyBest: saved.dailyBest || 0, daily: saved.daily || { last: '', streak: 0, foe: '', date: '' },
  book: { jabs: new Set(saved.jabs || ['crabs', 'trousers']), backs: new Set(saved.backs || ['crabs']) } };
wear(G.hat);
function save() {
  try { localStorage.setItem(KEY, JSON.stringify({ v: V, met: G.met, beaten: G.beaten, parried: G.parried, perks: G.perks, tries: G.tries, losses: G.losses, hat: G.hat, hats: G.hats, mic: G.mic, daily: G.daily, dailyBest: G.dailyBest, jabs: [...G.book.jabs], backs: [...G.book.backs] })); } catch { /* private browsing: play on without saving */ }
}

// Lines are learned mid-duel, so save if the app is closed or switched away from.
document.addEventListener('visibilitychange', () => { if (document.hidden && G.met) save(); });

function title() {
  const faces = G.beaten.length ? G.beaten : ['obvious'];
  music('harbour');
  app.innerHTML = `<section class="stage">${scene('harbour')}
    <div class="title"><h1>The <s>Pen</s> Pun Is Mightier</h1><p>An RPG about being rude to sailors</p></div>
    ${actor('you', 'paige')}${actor('foe', faces[Math.floor(Math.random() * faces.length)])}${crowd()}</section>
    <section class="panel"><button class="main" id="go">${G.met ? 'Resume the argument' : 'Pick a quarrel'}</button><button id="games">More games</button></section>`;
  app.querySelector('#games').onclick = () => { track('more_games'); location.href = '../'; };
  app.querySelector('#go').onclick = () => G.met ? map() : opening();
}

async function opening() {
  music('harbour');
  stage('quill', 'harbour');
  for (const [who, text] of [
    ['foe', "Paige! It's a disaster. Lord Literal has banned puns."],
    ['foe', "I told him to go and jump in a lake. He did. Now he's banned lakes."],
    ['you', "Then I'll give him a piece of my mind!"],
    ['foe', "Careful. You can't spare many."],
    ['foe', "He's banned swords too, so everyone duels with insults. It's like Christmas at my sister's."],
    ['foe', "Hear an insult and you can steal it. Use it on someone with a good comeback, and you can steal that as well."],
    ['you', "So I just get insulted until I'm good at it?"],
    ['foe', "It worked for my marriage."],
  ]) await say(who, text);
  G.met = true; save(); track('intro_done'); map();
}

const TOTAL = Object.keys(LINES).length * 2;
const openAreas = () => AREAS.filter((a, i) => !i || AREAS[i - 1].foes.every(f => G.beaten.includes(f))).length;
const skills = () => AREAS.filter(a => a.skill && a.foes.every(f => G.beaten.includes(f))).map(a => a.skill);
let at = openAreas() - 1; // the area on show

const soundLabel = () => ({ everything: 'Sound: on', 'no music': 'No music', off: 'Silent' })[soundMode()];
function map() {
  music(AREAS[at].id);
  const area = AREAS[at], crew = area.foes.filter(f => !FOES[f].boss), ready = crew.every(f => G.beaten.includes(f));
  const total = TOTAL, known = G.book.jabs.size + G.book.backs.size;
  app.innerHTML = `<header class="top"><div class="nav"><button id="prev" aria-label="Previous area"${at ? '' : ' disabled'}>‹</button><h2>${area.name}</h2><button id="next" aria-label="Next area"${at < openAreas() - 1 ? '' : ' disabled'}>›</button></div><p><b>${rank(G.beaten.length)}.</b> You know ${known} of ${total} lines. Who's asking for it?</p></header><div class="foes"></div><footer class="foot"><button id="quips">Quips</button><button id="hats">Hats</button><button id="mute">${soundLabel()}</button></footer>`;
  app.querySelector('#quips').onclick = quips; app.querySelector('#hats').onclick = hats;
  app.querySelector('#mute').onclick = ev => { track('sound', { mode: nextSoundMode() }); ev.target.textContent = soundLabel(); };
  app.querySelector('#prev').onclick = () => { at--; map(); }; app.querySelector('#next').onclick = () => { at++; map(); };
  for (const id of area.foes) {
    const f = FOES[id], locked = f.boss && !ready, b = document.createElement('button');
    const lessons = new Set(f.knows.filter(k => !G.book.backs.has(k))).size + (f.boss ? 0 : f.jabs.filter(k => !G.book.jabs.has(k)).length);
    b.className = 'card' + (locked ? ' locked' : '') + (f.boss ? ' boss' : ''); b.disabled = locked;
    b.innerHTML = `<span class="face">${puppet(id)}</span><span><b>${f.name}</b>${locked ? 'Beat the other three first' : f.job}<br><em>${G.beaten.includes(id) ? 'Beaten. ' : ''}${locked || !lessons ? '' : `Can teach you ${lessons} line${lessons > 1 ? 's' : ''}`}</em></span>`;
    b.onclick = () => duel(id); app.querySelector('.foes').append(b);
  }
  if (openAreas() > 1) {
    const b = document.createElement('button'), t = today(), done = G.daily.last === day(), run = [day(), day(-1)].includes(G.daily.last) ? G.daily.streak : 0; b.className = 'mic'; b.disabled = done;
    b.innerHTML = `<b>Daily Dispute</b><br>${done ? 'Settled for today. Come back tomorrow.' : `${FOES[t.foe].name}: ${TWISTS[t.twist].name}. ${TWISTS[t.twist].text}`}${run ? `<br>Streak: ${run} day${run > 1 ? 's' : ''}` : ''}`; b.onclick = daily; app.querySelector('.foes').append(b);
  }
  if (openAreas() > 2) {
    const b = document.createElement('button'); b.className = 'mic'; b.innerHTML = `<b>Open Mic Night</b><br>Everyone you've beaten, one after another. ${G.mic ? `Best: ${G.mic}` : 'How long can you last?'}`; b.onclick = openMic; app.querySelector('.foes').append(b);
  }
}

/** Send a burn to a friend, with a link to the game. Falls back to copying it. */
async function share(id, button) {
  const text = `"${LINES[id].jab}"\n"${LINES[id].back}"\n\nfrom The Pun Is Mightier`, url = location.origin + location.pathname + '?utm_source=share';
  try {
    if (navigator.share) { await navigator.share({ text, url }); button.textContent = 'Shared!'; }
    else { await navigator.clipboard.writeText(`${text}\n${url}`); button.textContent = 'Copied!'; }
    track('share', { line: id });
  } catch (e) { if (e.name !== 'AbortError') button.textContent = "Couldn't share it"; } // AbortError: they changed their mind
}
/** Every line you have heard. A missing half says who to go and argue with. */
function quips() {
  track('quips_open');
  const { jabs, backs } = G.book, ids = Object.keys(LINES), known = ids.filter(id => jabs.has(id) || backs.has(id));
  const reachable = AREAS.slice(0, openAreas()).flatMap(a => a.foes);
  app.innerHTML = `<header class="top"><h2>Quip book</h2><p>${known.filter(id => jabs.has(id) && backs.has(id)).length} of ${ids.length} complete. Bosses twist the insult, but the comeback still fits.</p></header><div class="foes"></div><footer class="foot"><button class="main">Shut the book</button></footer>`;
  for (const id of known) {
    const div = document.createElement('div'), a = document.createElement('p'), b = document.createElement('p'); div.className = 'quip';
    const teacher = reachable.find(f => FOES[f].knows.includes(id)), talker = reachable.find(f => !FOES[f].boss && FOES[f].jabs.includes(id));
    a.textContent = jabs.has(id) ? `"${LINES[id].jab}"` : `Not heard yet.${talker ? ` Let ${FOES[talker].name} talk.` : ''}`; if (!jabs.has(id)) a.className = 'gone';
    b.textContent = backs.has(id) ? `"${LINES[id].back}"` : `No comeback yet.${teacher ? ` Say it to ${FOES[teacher].name} and listen.` : ''}`; b.className = backs.has(id) ? 'back' : 'gone';
    div.append(a, b); app.querySelector('.foes').append(div);
    if (jabs.has(id) && backs.has(id)) { const s = document.createElement('button'); s.className = 'share'; s.textContent = 'Share this burn'; s.onclick = () => share(id, s); div.append(s); }
  }
  app.querySelector('.foot button').onclick = map;
}

async function duel(id) {
  const foe = FOES[id], parried = new Set(G.parried[id]), before = G.book.jabs.size + G.book.backs.size, first = !G.beaten.includes(id);
  G.tries[id] = (G.tries[id] || 0) + 1; const began = performance.now();
  track('duel_start', { foe: id, area: AREAS[at].id, attempt: G.tries[id], rematch: first ? 'no' : 'yes' });
  const { result } = await fight(id, foe, AREAS[at].id, G.book, parried, G.perks, skills(), G.beaten.length === 0), won = result === 'won';
  if (won && first) G.beaten.push(id);
  G.parried[id] = [...parried]; if (result === 'lost') G.losses++; save();
  track('duel_end', { foe: id, area: AREAS[at].id, attempt: G.tries[id], result, secs: Math.round((performance.now() - began) / 1000), learned: G.book.jabs.size + G.book.backs.size - before });
  if (result === 'ran') return map();

  if (won && foe.boss && first) track(id === 'literal' ? 'game_done' : 'area_done', { area: AREAS[at].id, lines: G.book.jabs.size + G.book.backs.size, duels: Object.values(G.tries).reduce((a, b) => a + b, 0) });
  if (won && foe.boss && first && AREAS[at].talk) { stage(id, AREAS[at].id); for (const [who, text] of AREAS[at].talk) await say(who, text); }
  if (won && id === 'literal') { stage('quill', 'harbour'); music('harbour'); for (const [who, text] of ENDING) await say(who, text); await derek('FOUND IT!'); await newHats(); return theEnd(); }
  const got = G.book.jabs.size + G.book.backs.size - before, learned = got ? `You learned ${got} new line${got > 1 ? 's' : ''}.` : '';
  const go = await choose(won ? `${foe.name} is lost for words! ${learned}` : `You've been out-witted. ${learned || 'Listen for the comeback that fits.'}`,
    [...(won ? [] : [{ text: 'Go again', value: 'again', main: true }]), { text: won && foe.boss && first && AREAS[at + 1] ? `On to ${AREAS[at + 1].name}` : `Back to ${AREAS[at].name}`, value: 'back', main: won }]);
  await newHats();
  while (owed(G.beaten.length, G.perks) > 0) await rankUp();
  if (won && foe.boss && first && AREAS[at + 1]) at++;
  go === 'again' ? duel(id) : map();
}

function theEnd() {
  music('harbour');
  const n = G.book.jabs.size + G.book.backs.size;
  app.innerHTML = `<section class="stage">${scene('harbour')}<div class="title"><h1>The End</h1><p>of Lord Literal. He's hiking. You finished as <b>${rank(G.beaten.length)}</b>, with ${n} rude lines to your name.</p></div>${actor('you', 'paige')}${actor('foe', 'anne')}${crowd()}</section>
    <section class="panel"><button class="main" id="go">Go and annoy everyone again</button></section>`;
  app.querySelector('#go').onclick = map; dance('you'); dance('foe');
}

/** Hand over any hat just earned. */
async function newHats() {
  for (const k of wonHats(G, TOTAL).filter(k => !G.hats.includes(k))) {
    G.hats.push(k); save();
    if (await choose(`New hat: ${HATS[k].name}!`, [{ text: 'Put it on', value: true, main: true }, { text: 'Not with these shoes', value: false }])) { G.hat = k; wear(k); save(); track('hat', { hat: k }); }
  }
}
function hats() {
  app.innerHTML = `<header class="top"><h2>Hats</h2><p>You own ${G.hats.length} of ${Object.keys(HATS).length}. Only one head, though.</p></header><div class="foes"></div><footer class="foot"><button class="main">Back to the arguing</button></footer>`;
  for (const [k, h] of Object.entries(HATS)) {
    const has = G.hats.includes(k), b = document.createElement('button'); wear(k); b.className = 'card hat' + (has ? '' : ' locked'); b.disabled = !has;
    b.innerHTML = `<span class="face">${puppet('paige')}</span><span><b>${has ? h.name : '???'}</b>${h.how}<br><em>${G.hat === k ? 'Wearing it' : ''}</em></span>`;
    b.onclick = () => { G.hat = k; save(); track('hat', { hat: k }); hats(); }; app.querySelector('.foes').append(b);
  }
  wear(G.hat); app.querySelector('.foot button').onclick = map;
}

/** Today's dispute. The opponent is saved, so beating someone new can't swap it halfway through the day. */
function today() {
  const t = dispute(G.beaten.filter(f => !FOES[f].boss)); if (G.daily.date !== day()) { G.daily.date = day(); G.daily.foe = t.foe; save(); }
  return { foe: G.daily.foe, twist: t.twist };
}
async function daily() {
  const t = today(), w = TWISTS[t.twist], area = AREAS.find(a => a.foes.includes(t.foe)).id, date = day(); music(area); track('daily_start', { foe: t.foe, twist: t.twist });
  const { result } = await fight(t.foe, { ...FOES[t.foe], ...w.foe }, area, G.book, new Set(G.parried[t.foe]), G.perks, skills(), false, { title: `Daily Dispute: ${w.name}!`, hp: w.hp, ink: w.ink, secs: w.secs });
  if (result === 'won') { G.daily.streak = G.daily.last === day(-1) ? G.daily.streak + 1 : 1; G.daily.last = date; G.dailyBest = Math.max(G.dailyBest, G.daily.streak); }
  save(); track('daily_end', { foe: t.foe, twist: t.twist, result, streak: G.daily.streak }); if (result === 'ran') return map();
  const go = await choose(result === 'won' ? `Dispute settled! That's ${G.daily.streak} day${G.daily.streak > 1 ? 's' : ''} in a row.` : 'You lost the argument. It happens. To you.', [...(result === 'won' ? [] : [{ text: 'And ANOTHER thing...', value: true, main: true }]), { text: `Back to ${AREAS[at].name}`, value: false, main: result === 'won' }]);
  if (go) return daily(); await newHats(); map();
}

/** Endless: beaten opponents in a random order, with your poise carried from one to the next. */
async function openMic() {
  const pool = G.beaten.filter(f => !FOES[f].boss), most = 3 + (G.perks.skin || 0); let hp = most, round = 0, last;
  track('mic_start', { pool: pool.length });
  for (;;) {
    round++; const id = pool.filter(f => f !== last)[Math.floor(Math.random() * (pool.length - 1))]; last = id;
    const area = AREAS.find(a => a.foes.includes(id)).id, foe = { ...FOES[id], poise: Math.min(9, 3 + Math.floor(round / 2)) };
    music(area); const out = await fight(id, foe, area, G.book, new Set(G.parried[id]), G.perks, skills(), false, { hp, title: `Round ${round}: ${foe.name}!` }); save();
    if (out.result !== 'won') { round--; break; }
    hp = Math.min(most, out.hp + 1); if (round > G.mic) { G.mic = round; save(); }
    if (!await choose(`${round} down! You catch your breath: ${hp} of ${most} poise.`, [{ text: "Who's next?", value: true, main: true }, { text: 'Quit while you are ahead', value: false }])) break;
  }
  track('mic_end', { rounds: round, best: G.mic });
  await choose(`${round} opponent${round === 1 ? '' : 's'} silenced. Best ever: ${G.mic}.${round && round === G.mic ? ' The crowd has nearly finished its turnips!' : ''}`, [{ text: 'Take a bow', value: 1, main: true }]);
  await newHats(); map();
}

async function rankUp() {
  const open = Object.keys(PERKS).filter(k => (G.perks[k] || 0) < PERKS[k].max).sort((a, b) => (b === 'skin') - (a === 'skin') || Math.random() - .5).slice(0, 3); // extra poise is always on offer, so bad luck can't sink you
  const pick = await choose(`New rank: ${rank(G.beaten.length)}! Pick a talent:`, open.map(k => ({ value: k, text: PERKS[k].name + (G.perks[k] ? ` ${G.perks[k] + 1}` : ''), small: PERKS[k].text })));
  G.perks[pick] = (G.perks[pick] || 0) + 1; save(); track('perk', { perk: pick, rank: Math.floor(G.beaten.length / 2) });
}
title();
if ('serviceWorker' in navigator && location.hostname !== '127.0.0.1') navigator.serviceWorker.register('sw.js').catch(() => { /* no offline copy, but the game still plays */ });
