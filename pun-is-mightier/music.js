// One looping tune per area, made with Web Audio as it plays. Groan Harbour has the live band (lower half of this file);
// the other areas still have the old plinky one: tuba, piano and a bare lead. For those, notes are semitones above the tune's root; '.' is a rest, one character a half-beat, a to z for 0 to 25.
const TUNES = {
  harbour:  { bpm: 118, live: true },
  kitchen:  { minor: true, bpm: 126, root: 45, bass: [0, 7, 5, 7, 0, 7, 7, 2], lead: 'mm.mp.t.rr.rp...mm.mp.t.wtrpm...' },
  mountain: { minor: true, bpm: 92, root: 45, bass: [0, 3, 7, 3, 8, 5, 7, 7], lead: 'm..pt..pu..tp...o..ru..rt...m...' },
  station:  { bpm: 144, root: 43, bass: [0, 0, 7, 7, 5, 5, 7, 7], lead: 'mqtqmqtqrtvtrtvtmqtqyvtqttvtm...' },
  castle:   { minor: true, bpm: 84, root: 41, bass: [0, 7, 0, 7, 0, 7, 1, 7], lead: 'm.m.m.m.p.p.p.p.n.n.n.n.m...t...' },
};
const hz = midi => 440 * 2 ** ((midi - 69) / 12);
/** Schedule one half-beat of a tune. Kept apart from the clock so a test can render it. */
export function step(ctx, out, tune, i, t) {
  if (tune.live) return liveStep(ctx, out, tune, i, t);
  const beat = 60 / tune.bpm / 2, note = (f, len, type, vol) => {
    const o = ctx.createOscillator(), v = ctx.createGain(); o.type = type; o.frequency.value = f;
    v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(vol, t + .015); v.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(v).connect(out); o.start(t); o.stop(t + len + .02);
  };
  const root = tune.bass[Math.floor(i / 2) % tune.bass.length], c = tune.lead[i % tune.lead.length];
  if (i % 2 === 0) note(hz(tune.root - 12 + root), beat * 1.5, 'triangle', .5); // oom
  else for (const x of [12, tune.minor ? 15 : 16, 19]) note(hz(tune.root + x), beat * .5, 'triangle', .07); // pah
  if (c !== '.') note(hz(tune.root + 12 + c.charCodeAt(0) - 97), beat * 1.3, 'square', .06);
  return beat;
}
let clock, soon, playing;
/** Play an area's tune, or stop with no id. ready: gives { ctx, out } once sound is unlocked. */
export function play(id, ready) {
  if (id === playing) return; clearInterval(clock); clearTimeout(soon); playing = id; if (!id) return;
  let i = 0, next = 0;
  const tick = () => {
    const a = ready(); if (!a || document.hidden) { next = 0; return; }
    if (TUNES[id].live && !tuneUp(a.ctx, a.out)) { clearTimeout(soon); soon = setTimeout(tick, 16); return; } // still building the instruments
    if (next < a.ctx.currentTime) next = a.ctx.currentTime + .05;
    while (next < a.ctx.currentTime + .35) next += step(a.ctx, a.out, TUNES[id], i++, next);
  };
  clock = setInterval(tick, 100);
}
export { TUNES };

// ---- The live band: upright bass, piano, accordion, plucked strings, brushed drums and claps ----
// Each instrument is worked out once as a short recording (every third semitone), then played back at the right pitch.
// Time is counted in ticks, three to a beat and twelve to a bar, so 2 + 1 is a swung pair. Tunes are note/ticks; r is a rest.
const HOOK = [
  'D4/2 G4/1 B4/2 G4/1 D5/3 B4/3', 'C5/2 B4/1 C5/2 E5/1 D5/3 r/3', 'D4/2 G4/1 B4/2 G4/1 D5/3 B4/3', 'A4/2 B4/1 C5/2 B4/1 A4/3 r/3',
  'D4/2 G4/1 B4/2 G4/1 D5/3 B4/3', 'C5/2 B4/1 C5/2 E5/1 G5/3 E5/3', 'D5/2 B4/1 G4/2 B4/1 A4/2 F#4/1 A4/3', 'G4/3 B4/2 A4/1 G4/3 r/3'];
const MELODY = [...HOOK,
  'B4/3 E5/6 F#5/2 E5/1', 'D#5/3 F#5/6 r/3', 'E5/3 G5/3 D5/3 B4/3', 'C#5/2 D5/1 C#5/2 A4/1 D5/3 r/3',
  ...HOOK.slice(0, 6), 'D5/2 B4/1 G4/2 B4/1 D5/2 F#5/1 A5/3', 'G5/3 D5/2 E5/1 G5/3 r/3'];
const CHORDS = 'G G|C G|G Em|Am D7|G G|C A7|G D7|G G|Em Em|B7 B7|C G|A7 D7|G G|C G|G Em|Am D7|G G|C A7|G D7|G G'.split('|').map(b => b.split(' '));
const NAMES = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const tones = c => { const r = NAMES[c.match(/^[A-G]#?/)[0]], m = c.includes('m') ? 3 : 4; return [r, r + m, r + 7, ...(c.includes('7') ? [r + 10] : [])].map(x => x % 12); };
const SCORE = MELODY.flatMap(bar => bar.split(' ').flatMap(n => { const [name, len] = n.split('/'), m = name.match(/^(.+)(\d)$/); return [m ? { midi: NAMES[m[1]] + 12 * (+m[2] + 1), len: +len } : null, ...Array(len - 1).fill(null)]; }));
/** The nearest note of the chord at or above a pitch. */
const above = (pitch, pc) => pitch + ((pc - pitch) % 12 + 12) % 12;

/** Add one fading partial to a recording. half: seconds for it to halve. */
function ring(d, sr, f, amp, half) {
  if (f > sr * .4) return;
  const w = 2 * Math.PI * f / sr, r = .5 ** (1 / (half * sr)), a = 2 * r * Math.cos(w), b = r * r; let y1 = 0, y2 = -amp * Math.sin(w) / r;
  for (let i = 0; i < d.length; i++) { d[i] += y1; const y = a * y1 - b * y2; y2 = y1; y1 = y; }
}
/** Add a burst of noise that keeps only what lies between two pitches. */
function puff(d, sr, lo, hi, amp, half, at = 0) {
  const a = 1 - Math.exp(-2 * Math.PI * hi / sr), b = 1 - Math.exp(-2 * Math.PI * lo / sr), k = .5 ** (1 / (half * sr)); let x = 0, y = 0, e = amp;
  for (let i = Math.floor(at * sr); i < d.length; i++) { x += a * (Math.random() * 2 - 1 - x); y += b * (x - y); d[i] += (x - y) * e; e *= k; }
}
/** Record a cymbal: many clashing metal tones that die away at different speeds, under a wash of clean high hiss. half: seconds to halve. */
export function cymbal(d, sr, half) {
  const wash = new Float32Array(d.length), a = Math.exp(-2 * Math.PI * 5000 / sr);
  for (let i = 0; i < d.length; i++) wash[i] = (Math.random() * 2 - 1) * Math.min(1, i / (sr * .003)) * (.6 * .5 ** (i / (half * .35 * sr)) + .4 * .5 ** (i / (half * sr)));
  for (let pass = 0; pass < 3; pass++) for (let i = 0, x = 0, y = 0; i < d.length; i++) { const n = wash[i]; y = a * (y + n - x); x = n; wash[i] = y; } // three passes, so no low fuzz is left
  for (let i = 0; i < d.length; i++) d[i] += wash[i] * 2;
  for (let k = 0; k < 32; k++) { const f = 2600 * 2 ** ((k + Math.random()) / 32 * 2.6); ring(d, sr, f, .05 * (.4 + Math.random()), half * (.7 + Math.random()) * (5000 / f) ** .5); }
}
const MAKE = {
  bass: { secs: 1.1, lo: 36, hi: 51, make(d, sr, f) { [1, .75, .5, .28, .16, .09, .05].forEach((a, k) => ring(d, sr, f * (k + 1), a, .3 / (1 + k * .55))); puff(d, sr, 200, 1400, .5, .008); } },
  piano: { secs: 1.8, lo: 48, hi: 84, make(d, sr, f) {
    for (let k = 1; k <= 14; k++) { const a = Math.abs(Math.sin(k * Math.PI / 7.5)) / k ** 1.25 + .004, g = f * k * Math.sqrt(1 + .0004 * k * k), h = .5 * (262 / f) ** .5 / (1 + k * .22);
      ring(d, sr, g * .9995, a * .7, h * .45); ring(d, sr, g * 1.0006, a * .45, h * 1.5); }
    puff(d, sr, 300, 2500, .35, .009); } },
  reed: { secs: 2, lo: 55, hi: 84, make(d, sr, f) { // two reeds, very slightly out with each other
    for (const cents of [-6, 7]) for (let k = 1; k <= 16; k++) { const g = f * 2 ** (cents / 1200) * k; ring(d, sr, g, (k % 2 ? 1 : .55) / k ** .9 / (1 + (g / 2600) ** 2), 60); }
    puff(d, sr, 1500, 5000, .04, 60); } },
  pluck: { secs: 1.2, lo: 50, hi: 80, make(d, sr, f) { // a burst of noise going round a loop as long as the string
    const p = sr / f - .5, n = Math.floor(p), frac = p - n, line = new Float32Array(n + 1); let lp = 0, j = 0, last = 0;
    for (let i = 0; i <= n; i++) line[i] = lp += .45 * (Math.random() * 2 - 1 - lp);
    const mean = line.reduce((a, b) => a + b) / (n + 1); for (let i = 0; i <= n; i++) line[i] -= mean;
    for (let i = 0; i < d.length; i++) { const x = line[j], y = line[(j + 1) % (n + 1)], v = y + (x - y) * frac; d[i] = v; line[j] = (v + last) * .4975; last = v; j = (j + 1) % (n + 1); } } },
  kick: { secs: .3, make(d, sr) { ring(d, sr, 62, 1, .05); ring(d, sr, 118, .5, .025); puff(d, sr, 300, 2500, .3, .006); } },
  brush: { secs: .3, make(d, sr) { ring(d, sr, 190, .25, .03); puff(d, sr, 900, 7500, .8, .045); } },
  ride: { secs: .9, hi: 8, make(d, sr) { cymbal(d, sr, .09); } }, // four takes, numbered 0, 3, 6 and 9, so no two hits in a row sound the same
  clap: { secs: .3, make(d, sr) { for (const at of [0, .011, .021]) puff(d, sr, 800, 2600, .7, .004, at); puff(d, sr, 800, 2600, .9, .035, .03); } },
};
let kit;
/** Build a little of the band each time it is called, so the game never stalls. Gives the kit once everyone is ready. */
export function tuneUp(ctx, out) {
  if (kit?.ctx !== ctx) {
    const mix = ctx.createDynamicsCompressor(), room = ctx.createConvolver(), send = ctx.createGain(), level = ctx.createGain(), sr = ctx.sampleRate, ir = ctx.createBuffer(2, Math.floor(sr * 1.1), sr);
    for (const side of [0, 1]) puff(ir.getChannelData(side), sr, 250, 4200, 1, .13, .012 + side * .004);
    mix.threshold.value = -14; mix.ratio.value = 3; mix.attack.value = .008; mix.release.value = .18;
    room.buffer = ir; level.gain.value = .7; send.connect(room).connect(mix).connect(level).connect(out);
    kit = { ctx, mix, send, bufs: {}, todo: [] };
    for (const [name, m] of Object.entries(MAKE)) for (let n = m.lo || 0; n <= (m.hi || 0) + 1; n += 3) kit.todo.push([name, n]);
  }
  for (const end = performance.now() + 12; kit.todo.length && performance.now() < end;) {
    const [name, n] = kit.todo.shift(), m = MAKE[name], sr = ctx.sampleRate, b = ctx.createBuffer(1, Math.floor(m.secs * sr), sr), d = b.getChannelData(0); m.make(d, sr, hz(n));
    let top = 0; for (const x of d) top = Math.max(top, Math.abs(x)); const fade = Math.floor(sr * .02);
    for (let i = 0; i < d.length; i++) d[i] *= Math.min(1, (d.length - i) / fade) / top; // same peak for all, and no click at the end
    (kit.bufs[name] ||= []).push([n, b]);
  }
  return kit.todo.length ? null : kit;
}
/** Play one note. len: seconds held. pan: -1 left to 1 right. wet: how much room. */
function hit(ctx, name, midi, t, len, vol, pan, wet) {
  const [base, buf] = kit.bufs[name].reduce((a, b) => Math.abs(b[0] - midi) < Math.abs(a[0] - midi) ? b : a), s = ctx.createBufferSource(), v = ctx.createGain(), p = ctx.createStereoPanner(), w = ctx.createGain(), reed = name === 'reed';
  t = Math.max(ctx.currentTime, t + Math.random() * .008); vol *= .9 + Math.random() * .2; len = Math.max(.04, len); // nobody live is perfectly on time
  s.buffer = buf; s.playbackRate.value = 2 ** ((midi - base) / 12); p.pan.value = pan; w.gain.value = wet;
  v.gain.setValueAtTime(reed ? 0 : vol, t); if (reed) v.gain.linearRampToValueAtTime(vol, t + .035);
  v.gain.setValueAtTime(vol, t + len); v.gain.linearRampToValueAtTime(0, t + len + .07);
  s.connect(v).connect(p); p.connect(kit.mix); p.connect(w).connect(kit.send); s.start(t); s.stop(t + len + .08);
}
/** Schedule one tick for the whole band. */
function liveStep(ctx, out, tune, i, t) {
  const tick = 60 / tune.bpm / 3; if (!tuneUp(ctx, out)) return tick;
  const at = i % SCORE.length, bar = Math.floor(at / 12), k = at % 12, half = k < 6 ? 0 : 1, chord = tones(CHORDS[bar][half]), after = tones(CHORDS[(bar + 1) % CHORDS.length][0]);
  const middle = bar >= 8 && bar < 12, big = bar >= 12, stop = bar === 11 && k >= 6, note = SCORE[at];
  const play = (name, midi, ticks, vol, pan = 0, wet = .15) => hit(ctx, name, midi, t, ticks * tick, vol, pan, wet);
  // Bass: the root, then the fifth, and a step up into the next bar
  if (k === 0 || k === 6) play('bass', above(38, half && CHORDS[bar][0] === CHORDS[bar][1] ? chord[2] : chord[0]), 4.5, .62, 0, .05);
  if (k === 11 && !stop && bar % 2) play('bass', above(38, after[0]) - 1, 1, .4, 0, .05);
  // Strings chop the off-beats, with a lighter skip after; the piano holds chords in the middle
  if ((k === 3 || k === 9) && !stop) for (const c of chord.slice(0, 3)) play('pluck', above(55, c), 1.6, .17, .45);
  if ((k === 5 || k === 11) && !stop && !middle) play('pluck', above(62, chord[k === 5 ? 1 : 2]), 1, .13, .45);
  if (middle && k % 6 === 0) for (const c of chord) play('piano', above(52, c), stop ? 2 : 5.5, .13, -.25, .2);
  // Drums: soft kick, brushes on two and four, a swung ride cymbal: ting, ting-a-ting
  if (k === 0 || k === 6) play('kick', 0, 3, .42, 0, .04);
  if ((k === 3 || k === 9) && !stop) play('brush', 0, 3, .22, .12, .2);
  if ([0, 3, 5, 6, 9, 11].includes(k) && !stop) play('ride', (i * 7 % 4) * 3, 5, k % 3 ? .07 : k % 6 ? .13 : .1, -.35, .12);
  // Claps answer the hook, then join in on two and four when it comes back
  if ((bar % 4 === 3 && bar !== 15 && (k === 9 || k === 11)) || (big && bar < 19 && k % 6 === 3)) { play('clap', 0, 3, .26, -.2, .35); play('clap', 0, 3, .2, .3, .35); }
  // Whoever has the tune
  if (note) {
    const { midi, len } = note, held = len * .88;
    if (!middle) play('piano', midi, len + 1, .42, -.12, .2);
    if (!middle && !big) play('pluck', midi, len + 1, .15, .3);
    if (bar >= 4) play('reed', midi, held, middle ? .27 : big ? .17 : .12, .15, .3);
    if (bar >= 8) play('reed', Math.max(...chord.map(c => above(midi - 14, c))), held, .1, -.4, .3); // a harmony below
  }
  if (big && bar % 2 && k >= 6 && k !== 8 && bar < 19) play('pluck', above(67, chord[[0, 1, 0, 2, 1, 0][k - 6]]), 2, .15, .5, .3); // a twiddle in the gaps
  return tick;
}
