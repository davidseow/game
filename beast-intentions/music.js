// Generated chiptune loops: one mood per area, with a quicker version for fights.
import { audio } from './sound.js';
import { rng } from './map.js';
// root note (MIDI), scale, chord roots per bar (scale steps), beats per minute
const SONGS = [
  { root: 60, scale: [0, 2, 4, 5, 7, 9, 11], bars: [0, 5, 3, 4, 0, 2, 3, 4], bpm: 104, lead: 'square' },
  { root: 57, scale: [0, 2, 3, 5, 7, 9, 10], bars: [0, 3, 0, 6, 0, 3, 5, 4], bpm: 84, lead: 'triangle' },
  { root: 55, scale: [0, 2, 3, 5, 7, 8, 11], bars: [0, 0, 5, 4, 0, 3, 5, 4], bpm: 76, lead: 'triangle' },
  { root: 62, scale: [0, 2, 4, 6, 7, 9, 11], bars: [0, 1, 0, 4, 5, 1, 3, 4], bpm: 88, lead: 'triangle' },
  { root: 52, scale: [0, 1, 4, 5, 7, 8, 10], bars: [0, 1, 0, 6, 0, 1, 3, 1], bpm: 98, lead: 'sawtooth' },
];
let on = true, cur = null, want = null, bus = null, next = 0, step = 0, notes = null;
export const setMusic = v => { on = v; if (!v) stop(); };
function stop() { if (bus) { const b = bus; bus = null; try { b.gain.setTargetAtTime(0, b.context.currentTime, .08); } catch { /* context closed */ } setTimeout(() => b.disconnect(), 600); } cur = null; }
/** A fixed melody per song: mostly chord notes on the beat, steps in between. */
function compose(s, fight, seed) {
  const r = rng(seed * 131 + 7), out = []; let p = 7;
  for (let b = 0; b < 8; b++) for (let i = 0; i < 8; i++) {
    const c = s.bars[b], beat = i % 2 === 0;
    if (r() < (beat ? .86 : fight ? .6 : .34)) { const goal = beat ? c + [0, 2, 4, 7][r() * 4 | 0] : p + (r() < .5 ? 1 : -1); p = Math.max(3, Math.min(13, Math.abs(goal - p) > 5 ? goal - 7 * Math.sign(goal - p) : goal)); out.push(p); } else out.push(null);
  }
  for (let i = 0; i < 16; i++) out[32 + i] = out[i]; // second half opens like the first, so it sticks
  return out;
}
const hz = (s, d, oct = 0) => 440 * Math.pow(2, (s.root + s.scale[((d % 7) + 7) % 7] + 12 * (Math.floor(d / 7) + oct) - 69) / 12);
function note(ac, f, t, len, type, v) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0005, t + len); o.connect(g).connect(bus); o.start(t); o.stop(t + len + .02); }
function drum(ac, t, kick) { if (kick) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(38, t + .12); g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + .14); o.connect(g).connect(bus); o.start(t); o.stop(t + .16); } else note(ac, 5200, t, .03, 'square', .012); }
/** Call every frame with the mood that should be playing: { area, fight } or null. */
export function tick(mood) {
  const ac = audio(); if (!ac || ac.state !== 'running' || !on) return;
  want = mood && mood.area + (mood.fight ? 'f' + mood.fight : '');
  if (want !== cur) { stop(); if (!want) return; cur = want; bus = ac.createGain(); bus.gain.value = .55; bus.connect(ac.destination); next = ac.currentTime + .12; step = 0; notes = compose(SONGS[mood.area], mood.fight, mood.area * 3 + (mood.fight || 0) + 1); }
  if (!cur) return;
  const s = SONGS[mood.area], len = 30 / (s.bpm * (mood.fight ? 1.42 : 1));
  if (next < ac.currentTime - .5) next = ac.currentTime + .05; // back from the background
  while (next < ac.currentTime + .18) {
    const i = step % 64, bar = i >> 3, b = i & 7, c = s.bars[bar], n = notes[i];
    if (n !== null) note(ac, hz(s, n), next, len * 1.5, s.lead, s.lead === 'triangle' ? .06 : .024);
    if (b % (mood.fight ? 2 : 4) === 0) note(ac, hz(s, c, -2), next, len * 1.8, 'triangle', .085);
    if (!mood.fight || b % 2) note(ac, hz(s, c + [0, 2, 4, 2][b >> 1], -1), next, len * .9, 'square', .011);
    if (mood.fight) drum(ac, next, b % 4 === 0); else if (b === 0) drum(ac, next, 1);
    next += len; step++;
  }
}
