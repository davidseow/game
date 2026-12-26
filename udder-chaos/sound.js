// A soft barn band and the farmyard noises, all made in code. Strings, whistle and cow are modelled on how the real things make sound.
let ctx, out, musicBus, room, noise, muted = localStorage.getItem('udder-chaos.mute') === '1', offline = false; const plucks = new Map();
export const isMuted = () => muted;
export function setMuted(m) { muted = m; try { localStorage.setItem('udder-chaos.mute', m ? '1' : '0'); } catch {} if (out) out.gain.value = m ? 0 : 1; }
/** Build the desk: music and noises go through a small wooden room, then a compressor. */
export function plug(context, off = false) {
  ctx = context; offline = off; plucks.clear(); const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; const make = ctx.createGain(); make.gain.value = 1.5;
  out = ctx.createGain(); out.gain.value = muted ? 0 : 1; out.connect(comp).connect(make).connect(ctx.destination);
  const rnd = (secs, shape) => { const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * secs), ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * shape(i / d.length); return b; };
  noise = rnd(2, () => 1); const conv = ctx.createConvolver(), damp = ctx.createBiquadFilter(), wet = ctx.createGain(); conv.buffer = rnd(.7, x => (1 - x) ** 4); damp.type = 'lowpass'; damp.frequency.value = 3200; wet.gain.value = .5; room = ctx.createGain(); room.connect(damp).connect(conv).connect(wet).connect(out);
  musicBus = ctx.createGain(); musicBus.gain.value = .62; const warm = ctx.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = 5200; musicBus.connect(warm).connect(out); const send = ctx.createGain(); send.gain.value = .3; warm.connect(send).connect(room);
}
/** Must be called from a tap: phones keep sound off until then. */
export function wake() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {} // or an iPhone's silent switch mutes the whole game
    plug(new AC()); setInterval(tuneUp, 100);
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}
export const suspend = () => ctx?.suspend().catch(() => {});
const live = () => ctx && (offline || ctx.state === 'running') && !muted, hz = m => 440 * 2 ** ((m - 69) / 12), when = at => Math.max(at, ctx.currentTime);

// ---- Instruments ------------------------------------------------------------------------------------------------
/** A plucked gut string: a burst of noise going round a loop that softens it. Kept, so each note is worked out once. */
function string(midi, bright) {
  const key = midi + '/' + bright; if (plucks.has(key)) return plucks.get(key);
  const sr = ctx.sampleRate, n = Math.round(sr / hz(midi) - .5), len = Math.floor(sr * (midi < 55 ? 1.3 : .95)), b = ctx.createBuffer(1, len, sr), d = b.getChannelData(0), at = Math.floor(n * .22), raw = new Float32Array(n);
  let last = 0; for (let i = 0; i < n; i++) { last += (Math.random() * 2 - 1 - last) * bright; raw[i] = last; }
  for (let i = 0; i < n; i++) d[i] = raw[i] - .8 * raw[(i + n - at) % n]; // plucked a fifth of the way along, like a thumb would
  for (let i = n; i < len; i++) d[i] = .4982 * (d[i - n] + d[Math.max(0, i - n - 1)]);
  let top = 0; for (const x of d) top = Math.max(top, Math.abs(x)); for (let i = 0; i < len; i++) d[i] = d[i] / top * Math.min(1, i / 40, (len - i) / 1500);
  plucks.set(key, b); return b;
}
function play(buf, at, vol, dest = out, pan = 0) {
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf; g.gain.value = vol; s.connect(g);
  if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p).connect(dest); } else g.connect(dest); s.start(when(at));
}
const pluck = (m, at, vol, bright = .45, pan = 0) => play(string(m, bright), at + Math.random() * .008, vol * (.88 + Math.random() * .24), musicBus, pan);
function hiss(at, dur, vol, f0, f1, q = 1, dest = out, soft = .004) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); at = when(at); s.buffer = noise; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, at); f.frequency.exponentialRampToValueAtTime(f1, at + dur);
  g.gain.setValueAtTime(.0001, at); g.gain.linearRampToValueAtTime(vol, at + soft); g.gain.exponentialRampToValueAtTime(.0005, at + dur); s.connect(f).connect(g).connect(dest); s.start(at, Math.random() * 1.2, dur + .02); return g;
}
function ping(at, dur, vol, f0, f1, dest = out) { const o = ctx.createOscillator(), g = ctx.createGain(); at = when(at); o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + dur); g.gain.setValueAtTime(.0001, at); g.gain.linearRampToValueAtTime(vol, at + .003); g.gain.exponentialRampToValueAtTime(.0005, at + dur); o.connect(g).connect(dest); o.start(at); o.stop(at + dur + .02); }
const wood = (at, vol, m = 1, dest = out) => { ping(at, .07, vol, 830 * m, 800 * m, dest); ping(at, .045, vol * .5, 2090 * m, 2050 * m, dest); hiss(at, .02, vol * .5, 2600, 2000, 1, dest); };
const bell = (at, vol) => { for (const [f, d, v] of [[562, .5, 1], [845, .38, .7], [1420, .2, .35], [2310, .12, .2]]) ping(at, d, vol * v, f, f * .997); }; // the bell round her neck
/** Somebody whistling: nearly a pure tone, with breath in it and a wobble that comes in late. */
function whistle(m, at, dur, vol) {
  at = when(at); const o = ctx.createOscillator(), v = ctx.createOscillator(), vg = ctx.createGain(), g = ctx.createGain(), f = hz(m); o.frequency.setValueAtTime(f * .955, at); o.frequency.exponentialRampToValueAtTime(f, at + .05); v.frequency.value = 5.6; vg.gain.setValueAtTime(0, at); vg.gain.linearRampToValueAtTime(f * .009, at + Math.min(.3, dur)); v.connect(vg).connect(o.frequency);
  g.gain.setValueAtTime(.0001, at); g.gain.linearRampToValueAtTime(vol, at + .045); g.gain.setValueAtTime(vol, at + Math.max(.05, dur - .08)); g.gain.linearRampToValueAtTime(.0001, at + dur); o.connect(g).connect(musicBus); for (const x of [o, v]) { x.start(at); x.stop(at + dur + .02); } hiss(at, dur, vol * .22, f, f, 9, musicBus, .04);
}
const box = (m, at, dur, vol) => { ping(at, .9, vol * .9, hz(m), hz(m), musicBus); ping(at, .4, vol * .3, hz(m) * 3.01, hz(m) * 3, musicBus); }; // a music box, for the ballerina

// ---- The tune ---------------------------------------------------------------------------------------------------
const CHORDS = [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2], [0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]]; // eight bars, round and round
const TUNE = [[[0, 7, 1], [1, 4, .5], [1.5, 7, .5], [2, 12, 1.6]], [[0, 9, 1], [1, 4, .5], [1.5, 9, .5], [2, 12, 1.6]], [[0, 9, .5], [.5, 12, .5], [1, 9, .5], [1.5, 5, .5], [2, 9, 1.6]], [[0, 7, 1], [1, 11, 1], [2, 14, 1.6]],
  [[0, 7, 1], [1, 4, .5], [1.5, 7, .5], [2, 12, 1.6]], [[0, 12, 1], [1, 9, .5], [1.5, 12, .5], [2, 16, 1.6]], [[0, 14, .5], [.5, 12, .5], [1, 9, 1], [2, 5, 1], [3, 9, .8]], [[0, 7, .5], [.5, 9, .5], [1, 11, 1], [2, 14, .9], [3, 11, .8]]];
const BAND = { daisy: { key: 60, lead: whistle }, mooriel: { key: 62, lead: whistle, swing: .1 }, rouge: { key: 57, lead: whistle, swing: .15 }, ballerina: { key: 65, lead: box }, disco: { key: 60, lead: whistle, drum: true } };
/** One beat of music, starting at `at` and lasting `bt` seconds. */
function tuneBeat(id, n, at, bt, vol = 1) {
  const b = BAND[id], x = n % 4, bar = Math.floor(n / 4) % 8, ch = CHORDS[bar], off = bt * (.5 + (b.swing ?? 0));
  if (x % 2 === 0) { pluck(b.key - 12 + ch[x ? 2 : 0], at, .55 * vol, .3); hiss(at, .05, .05 * vol, 300, 200, 1, musicBus); } // bass, kept high enough for a phone to play
  else for (const [i, k] of ch.entries()) pluck(b.key + 12 + k, at + i * .012, .2 * vol, .5, -.3); // strummed ukulele
  pluck(b.key + 12 + ch[(n + bar) % 3], at + off, .17 * vol, .55, .3); hiss(at, .05, .03 * vol, 5200, 4300, 1.2, musicBus, .015); hiss(at + off, .07, .05 * vol, 6000, 4600, 1.2, musicBus, .02); // a shaker full of rice
  if (b.drum) { ping(at, .16, .4 * vol, 135, 55, musicBus); if (x % 2) hiss(at, .13, .16 * vol, 1500, 1100, .8, musicBus); }
  if (Math.floor(n / 32) % 2 === 0 || b.drum) for (const [q, m, len] of TUNE[bar]) if (Math.floor(q) === x) b.lead(b.key + 12 + m, at + (q % 1 ? off : 0), len * bt * .92, .13 * vol); // the tune rests every other time round
}
let playing = false, nextAt = 0, menuBeat = 0;
/** Between rounds the band strolls along by itself. */
function tuneUp() { if (!live() || playing) { nextAt = 0; return; } if (nextAt < ctx.currentTime) nextAt = ctx.currentTime + .15; while (nextAt < ctx.currentTime + .35) { tuneBeat('daisy', menuBeat++, nextAt, .62, .8); nextAt += .62; } }
/** While a round is on, beat() leads the band instead. */
export function inRound(on) { playing = on; }
/** One beat of a round. `inMs` is how far away it is, `beatMs` how long it lasts. */
export function beat(cow, n, inMs, beatMs, cues) {
  if (!live()) return; const at = ctx.currentTime + Math.max(0, inMs / 1000 - Math.min(ctx.outputLatency || 0, .15));
  if (cues.length || n < 4) wood(at, n < 4 ? .3 : .16, n === 3 ? 1.33 : 1); if (n >= 4) tuneBeat(cow.id, n - 4, at, beatMs / 1000);
}
export const sfx = {
  /** Milk hitting the bowl: it rings higher as the bowl fills. */
  squirt(p, fill = 0) { if (!live()) return; const t = ctx.currentTime, r = [1, 1.12, 1.25, .9][p]; const g = hiss(t, .2, .5, 1100 * r, 2900 * r, 1.6, out, .02); g.connect(room); hiss(t + .04, .22, .16, 5200, 3000, 1, out, .03); for (let i = 0; i < 5; i++) ping(t + .16 + i * .028 + Math.random() * .015, .06, .11, (420 + fill * 520) * (1 + Math.random() * .5), (700 + fill * 900) * (1 + Math.random() * .4)); },
  grab() { if (live()) hiss(ctx.currentTime, .09, .16, 500, 900, 3, out, .03); },
  creak() { if (live()) hiss(ctx.currentTime, .16, .12, 700, 1500, 8, out, .05); },
  boing() { if (live()) { hiss(ctx.currentTime, .1, .2, 900, 350, 4); ping(ctx.currentTime, .16, .16, 170, 300); } },
  together() { if (!live()) return; const t = ctx.currentTime; bell(t, .16); [72, 76, 79, 84].forEach((m, i) => play(string(m, .6), t + i * .06, .4)); },
  /** A moo: her voice buzzes, and her mouth opens from "mm" to "oo" and closes again. kind: 0 friendly, 1 surprised, 2 straining, 3 furious. */
  moo(kind = 0) {
    if (!live()) return; const t = ctx.currentTime + .01, [dur, f0, peak, open, vol] = [[1.25, 165, 1.32, 1, 1], [.42, 230, 1.5, 1.35, .95], [.75, 185, 1.18, .85, .9], [1.1, 205, 1.42, 1.6, 1.15]][kind], tilt = 1 + (Math.random() - .5) * .14, f = f0 * tilt, g = ctx.createGain(), mix = ctx.createGain(), wob = ctx.createOscillator(), wg = ctx.createGain();
    wob.frequency.value = kind === 2 ? 17 : 6.5; wg.gain.value = f * (kind === 2 ? .035 : .014); wob.connect(wg); wob.start(t); wob.stop(t + dur);
    for (const [det, v] of [[0, .5], [9, .35], [-1200, .22]]) { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = 'sawtooth'; o.detune.value = det; o.frequency.setValueAtTime(f * .86, t); o.frequency.linearRampToValueAtTime(f * peak, t + dur * .38); o.frequency.linearRampToValueAtTime(f * peak * .95, t + dur * .6); o.frequency.exponentialRampToValueAtTime(f * .72, t + dur); wg.connect(o.frequency); og.gain.value = v; o.connect(og).connect(mix); o.start(t); o.stop(t + dur); }
    const br = ctx.createBufferSource(), bg = ctx.createGain(); br.buffer = noise; bg.gain.value = kind === 3 ? .3 : .13; br.connect(bg).connect(mix); br.start(t, Math.random(), dur); // breath
    for (const [a, b, q, v] of [[260, 480 * open, 5, 1.6], [620, 980 * open, 7, 1.25], [2100, 2500, 6, .28]]) { const bp = ctx.createBiquadFilter(), bv = ctx.createGain(); bp.type = 'bandpass'; bp.Q.value = q; bp.frequency.setValueAtTime(a, t); bp.frequency.linearRampToValueAtTime(b, t + dur * .4); bp.frequency.linearRampToValueAtTime(a * 1.05, t + dur); bv.gain.value = v; mix.connect(bp).connect(bv).connect(g); }
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.13, dur * .2)); g.gain.setValueAtTime(vol, t + dur * .68); g.gain.linearRampToValueAtTime(.0001, t + dur); g.connect(out); g.connect(room);
  },
  kick() { if (!live()) return; const t = ctx.currentTime; ping(t, .3, 1, 170, 48); hiss(t, .14, .8, 700, 250, .7); [0, .1, .18, .24, .29].forEach((d, i) => { for (const [f, v] of [[1130, .2], [1760, .12], [2480, .06]]) ping(t + .12 + d, .22, v * (1 - i * .16), f * (1 - i * .02), f * (.99 - i * .02)); }); const g = hiss(t + .1, .9, .4, 2200, 500, .7, out, .05); g.connect(room); },
  swish() { if (live()) hiss(ctx.currentTime, .45, .3, 500, 1900, 1.4, out, .15); },
  tick(hi) { if (live()) wood(ctx.currentTime, .3, hi ? 1.33 : 1); },
  drum() { if (live()) for (let i = 0; i < 24; i++) hiss(ctx.currentTime + i * .06 + Math.random() * .008, .07, .08 + i * .011, 420, 260, .8); },
  shutter() { if (!live()) return; const t = ctx.currentTime; hiss(t, .04, .6, 3000, 2000); hiss(t + .09, .05, .5, 2200, 1500); },
  win() { if (!live()) return; const t = ctx.currentTime; bell(t, .2); [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => play(string(m, .6), t + i * .075, .5)); },
};
