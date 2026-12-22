// Every sound is made here with Web Audio: no files to download. Nothing plays until the first tap, as phones insist.
const FAST = new URLSearchParams(location.search).has('fast'), KEY = 'pun-is-mightier.mute';
let ctx, out, muted = false; try { muted = localStorage.getItem(KEY) === '1'; } catch { /* no storage: sound on */ }
addEventListener('pointerdown', () => {
  if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ctx = new AC(); out = ctx.createGain(); out.gain.value = muted ? 0 : .5; out.connect(ctx.destination); }
  if (ctx.state !== 'running') ctx.resume();
}, true);
export const isMuted = () => muted;
export function setMuted(on) { muted = on; if (out) out.gain.value = on ? 0 : .5; try { localStorage.setItem(KEY, on ? '1' : '0'); } catch { /* fine */ } }

/** One note that can slide from f to g. at: seconds from now. */
function tone(f, g, len, { type = 'triangle', vol = .25, at = 0 } = {}) {
  if (!ctx || muted || FAST) return;
  const t = ctx.currentTime + at, o = ctx.createOscillator(), v = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, g), t + len);
  v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(vol, t + .012); v.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(v).connect(out); o.start(t); o.stop(t + len + .03);
}
let hiss;
function noise(len, { freq = 1500, vol = .25, at = 0, q = 1, type = 'bandpass' } = {}) {
  if (!ctx || muted || FAST) return;
  if (!hiss) { hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = ctx.currentTime + at, s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), v = ctx.createGain(); s.buffer = hiss; s.loop = true; b.type = type; b.frequency.value = freq; b.Q.value = q;
  v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(b).connect(v).connect(out); s.start(t); s.stop(t + len);
}
// How deep each voice is, in hertz. Anyone not listed gets a middling mumble.
const VOICES = { paige: 330, quill: 170, anne: 300, bill: 120, marina: 210, obvious: 140, al: 150, barbie: 290, sue: 420, ladle: 230, barry: 100, viola: 350, otto: 260, rhymula: 160, miss: 440, justin: 190, carrie: 250, loco: 85, noah: 130, render: 240, climax: 390, literal: 110 };
export const sfx = {
  babble(who, letter) { const f = (VOICES[who] || 220) * (1 + (letter.charCodeAt(0) % 9 - 4) * .045); tone(f, f * .9, .055, { type: ['otto', 'loco', 'literal'].includes(who) ? 'square' : 'triangle', vol: .1 }); },
  whoosh() { noise(.35, { freq: 700, vol: .16 }); },
  splat() { noise(.16, { freq: 420, vol: .5, q: .7 }); tone(190, 50, .16, { vol: .35 }); },
  bonk() { tone(520, 170, .13, { type: 'square', vol: .13 }); tone(1300, 900, .09, { vol: .12 }); },
  parp() { tone(120, 62, .5, { type: 'sawtooth', vol: .22 }); tone(131, 58, .5, { type: 'square', vol: .1 }); },
  boing() { for (let i = 0; i < 5; i++) tone(160 + i * 50, 420 - i * 30, .1, { at: i * .08, vol: .2 }); },
  rimshot() { tone(170, 90, .12, { vol: .5 }); tone(130, 70, .14, { at: .15, vol: .5 }); noise(.6, { freq: 7000, vol: .22, at: .34, type: 'highpass' }); },
  trombone() { [233, 220, 208].forEach((f, i) => tone(f, f, .28, { type: 'sawtooth', at: i * .32, vol: .13 })); tone(196, 165, .95, { type: 'sawtooth', at: .96, vol: .14 }); },
  learn() { [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .14, { at: i * .07, vol: .16 })); },
  crowd() { for (let i = 0; i < 6; i++) tone(150 + i * 24, 105 + i * 13, .7, { type: 'sawtooth', at: i * .025, vol: .028 }); },
  fall() { tone(1250, 210, .85, { vol: .15 }); },
  tick() { tone(700, 600, .03, { vol: .08 }); },
};
