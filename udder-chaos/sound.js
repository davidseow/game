// A little barn band and the farmyard noises, all made in code: plucked strings are modelled, not beeped.
let ctx, out, noise, muted = localStorage.getItem('udder-chaos.mute') === '1'; const plucks = new Map();
export const isMuted = () => muted;
export function setMuted(m) { muted = m; try { localStorage.setItem('udder-chaos.mute', m ? '1' : '0'); } catch {} if (out) out.gain.value = m ? 0 : .8; }
/** Must be called from a tap: phones keep sound off until then. */
export function wake() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC(); const comp = ctx.createDynamicsCompressor(); out = ctx.createGain(); out.gain.value = muted ? 0 : .8; out.connect(comp).connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}
export const suspend = () => ctx?.suspend().catch(() => {});
const live = () => ctx && ctx.state === 'running' && !muted;
/** A plucked string (Karplus-Strong), kept so each note is only worked out once. */
function string(midi, bright) {
  const key = midi + '/' + bright; if (plucks.has(key)) return plucks.get(key);
  const sr = ctx.sampleRate, f = 440 * 2 ** ((midi - 69) / 12), n = Math.round(sr / f - .5), len = Math.floor(sr * (midi < 50 ? 1 : .7)), b = ctx.createBuffer(1, len, sr), d = b.getChannelData(0);
  let last = 0; for (let i = 0; i < n; i++) { const x = Math.random() * 2 - 1; last += (x - last) * bright; d[i] = last; }
  for (let i = n; i < len; i++) d[i] = .4975 * (d[i - n] + d[Math.max(0, i - n - 1)]);
  for (let i = 0; i < 400; i++) d[len - 1 - i] *= i / 400;
  plucks.set(key, b); return b;
}
function play(buf, at, vol, { rate = 1, pan = 0, dest = out } = {}) {
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g);
  if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p).connect(dest); } else g.connect(dest);
  s.start(Math.max(at, ctx.currentTime)); return s;
}
function hiss(at, dur, vol, f0, f1, q = 1, type = 'bandpass') {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); at = Math.max(at, ctx.currentTime);
  s.buffer = noise; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, at); f.frequency.exponentialRampToValueAtTime(f1, at + dur);
  g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.001, at + dur); s.connect(f).connect(g).connect(out); s.start(at, Math.random() * .4, dur + .02);
}
function tone(at, dur, vol, f0, f1, type = 'sine') {
  const o = ctx.createOscillator(), g = ctx.createGain(); at = Math.max(at, ctx.currentTime); o.type = type; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + dur);
  g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.001, at + dur); o.connect(g).connect(out); o.start(at); o.stop(at + dur + .02);
}
const MAJOR = [[0, 4, 7], [5, 9, 12], [0, 4, 7], [7, 11, 14]], MINOR = [[0, 3, 7], [5, 8, 12], [0, 3, 7], [7, 11, 14]];
const BAND = { daisy: { key: 55, ch: MAJOR }, mooriel: { key: 57, ch: MAJOR }, dracula: { key: 52, ch: MINOR }, cowsmonaut: { key: 53, ch: MAJOR, space: true }, mootallica: { key: 52, ch: MINOR, loud: true } };
let fuzz;
function amp() { // a small overdriven amplifier for the loud cow
  if (fuzz) return fuzz; const sh = ctx.createWaveShaper(), lp = ctx.createBiquadFilter(), g = ctx.createGain(), c = new Float32Array(1024);
  for (let i = 0; i < 1024; i++) c[i] = Math.tanh((i / 512 - 1) * 14); sh.curve = c; lp.type = 'lowpass'; lp.frequency.value = 2600; g.gain.value = .16; sh.connect(lp).connect(g).connect(out); return fuzz = sh;
}
/** The band plays one beat. `inMs` is how far away it is, `beatMs` how long it lasts. */
export function beat(cow, n, inMs, beatMs, cues) {
  if (!live()) return;
  const b = BAND[cow.id], lag = ctx.outputLatency || 0, at = ctx.currentTime + Math.max(0, inMs / 1000 - Math.min(lag, .15)), bt = beatMs / 1000, x = n % 4;
  tone(at, .05, cues.length ? .3 : .12, 820, 780, 'square'); tone(at, .07, cues.length ? .22 : .08, 555, 540, 'square'); // cowbell: louder when somebody lets go
  if (n < 4) return;
  const bar = Math.floor(n / 4), ch = b.ch[bar % 4], roll = [0, 2, 1, 2];
  if (b.loud) { if (x !== 3) for (const i of [ch[0] - 12, ch[0] - 5]) play(string(b.key + i, .9), at, .5, { dest: amp() }); tone(at, .16, .8, 130, 45); if (x % 2) hiss(at, .16, .5, 1800, 900, .6); hiss(at + bt / 2, .05, .16, 8000, 7000, 1); return; }
  if (x % 2 === 0) play(string(b.key - 24 + ch[x ? 2 : 0] % 12 + 12, .25), at, 1.1); else for (const i of ch) play(string(b.key + 12 + i, .8), at, .2, { pan: -.3 });
  for (let i = 0; i < 2; i++) play(string(b.key + 12 + ch[roll[(x * 2 + i + bar) % 4]], .95), at + i * bt / 2, .34, { pan: .3 });
  hiss(at, .05, .1, 5200, 4200, 1.5); hiss(at + bt * .56, .04, .07, 6500, 5200, 1.5); // washboard
  if (b.space && x === 0) tone(at, bt * 3.4, .09, 440 * 2 ** ((b.key + 24 + ch[bar % 3] - 69) / 12), 440 * 2 ** ((b.key + 24 + ch[(bar + 1) % 3] - 69) / 12));
}
export const sfx = {
  squirt(p) { if (!live()) return; const t = ctx.currentTime, r = [1, 1.15, 1.3, .88][p]; hiss(t, .17, .55, 1400 * r, 4200 * r, 2.5); tone(t, .11, .16, 260 * r, 620 * r); hiss(t + .13, .12, .25, 900, 400, 1); },
  grab(p) { if (live()) tone(ctx.currentTime, .09, .12, 210 + p * 25, 150 + p * 20); },
  boing() { if (live()) tone(ctx.currentTime, .2, .14, 130, 330, 'triangle'); },
  together() { if (!live()) return; const t = ctx.currentTime; [79, 83, 86, 91].forEach((m, i) => play(string(m, .9), t + i * .05, .5)); },
  moo(cross = 0) { // two buzzing reeds through a throat that opens and shuts
    if (!live()) return; const t = ctx.currentTime, d = cross > 2 ? .75 : 1, f0 = 118 + cross * 22, o = ctx.createOscillator(), o2 = ctx.createOscillator(), a = ctx.createBiquadFilter(), b = ctx.createBiquadFilter(), g = ctx.createGain();
    for (const q of [o, o2]) { q.type = 'sawtooth'; q.frequency.setValueAtTime(f0 * .85, t); q.frequency.linearRampToValueAtTime(f0 * 1.25, t + d * .35); q.frequency.linearRampToValueAtTime(f0 * .8, t + d); q.connect(a); } o2.detune.value = 14;
    a.type = 'lowpass'; a.Q.value = 5; a.frequency.setValueAtTime(260, t); a.frequency.linearRampToValueAtTime(760, t + d * .4); a.frequency.linearRampToValueAtTime(320, t + d); b.type = 'peaking'; b.frequency.value = 900; b.gain.value = 7;
    g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(.34, t + .12); g.gain.setValueAtTime(.34, t + d * .7); g.gain.linearRampToValueAtTime(.001, t + d); a.connect(b).connect(g).connect(out); o.start(t); o2.start(t); o.stop(t + d); o2.stop(t + d);
  },
  kick() { if (!live()) return; const t = ctx.currentTime; tone(t, .4, 1, 150, 38); hiss(t, .5, .8, 900, 200, .5); [0, .11, .2, .27, .32].forEach((d, i) => tone(t + .12 + d, .25, .25 - i * .04, 1250 - i * 40, 1180, 'triangle')); hiss(t + .15, 1, .5, 2500, 500, .6); },
  swish() { if (live()) hiss(ctx.currentTime, .4, .4, 500, 2400, 1.2); },
  tick(hi) { if (live()) tone(ctx.currentTime, .12, .3, hi ? 1180 : 780, hi ? 1160 : 770, 'triangle'); },
  drum() { if (live()) for (let i = 0; i < 26; i++) hiss(ctx.currentTime + i * .055, .06, .1 + i * .012, 1500, 700, .7); },
  shutter() { if (!live()) return; const t = ctx.currentTime; hiss(t, .04, .6, 3000, 2000); hiss(t + .09, .05, .5, 2200, 1500); },
  win() { if (!live()) return; const t = ctx.currentTime; [67, 71, 74, 79, 83, 86].forEach((m, i) => play(string(m, .9), t + i * .09, .6)); },
  lose() { if (!live()) return; const t = ctx.currentTime; [62, 61, 60, 59].forEach((m, i) => play(string(m - 12, .4), t + i * .24, 1)); },
};
