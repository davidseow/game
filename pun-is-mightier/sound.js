// Every sound is made here with Web Audio: no files to download. Nothing plays until the first tap, as phones insist.
import { play, hush, fanfare, chime, rehearse, setMood, cymbal } from './music.js';
const FAST = new URLSearchParams(location.search).has('fast'), KEY = 'pun-is-mightier.sound';
let ctx, out, band, mode = 0; // 0: everything, 1: no music, 2: silence
try { mode = +localStorage.getItem(KEY) || 0; } catch { /* no storage: sound on */ }
addEventListener('pointerdown', () => {
  if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ctx = new AC(); out = ctx.createGain(); out.connect(ctx.destination); band = ctx.createGain(); band.connect(out); levels(); }
  if (ctx.state !== 'running') ctx.resume();
}, true);
const levels = () => { if (out) { out.gain.value = mode === 2 ? 0 : .5; band.gain.value = mode ? 0 : .3; } };
if (!mode && !FAST) { const warm = () => { if (!rehearse()) setTimeout(warm, 40); }; setTimeout(warm, 500); } // while the title screen is up
/** Dip the band while somebody talks, so the jokes come first. It creeps back slowly, so it doesn't bob up between lines. */
export const duck = on => { if (band && !mode) band.gain.setTargetAtTime(on ? .17 : .3, ctx.currentTime, on ? .06 : .5); };
export const soundMode = () => ['everything', 'no music', 'off'][mode];
export function nextSoundMode() { mode = (mode + 1) % 3; levels(); try { localStorage.setItem(KEY, mode); } catch { /* fine */ } return soundMode(); }
const ready = () => ctx && !mode && !FAST && ctx.state === 'running' ? { ctx, out: band } : null;
/** Play an area's or a boss's tune. pause: seconds of silence first; at least a breath, so two tunes never overlap. */
export const music = (id, pause) => { const changed = play(id, ready); if (ctx && (pause || changed)) hush(ctx, pause || .45); };
let feel = {};
/** Tell the band how the duel is going (see setMood in music.js). With nothing, back to normal. */
export const mood = m => { feel = m ? { ...feel, ...m } : {}; setMood(feel); };
/** The duel is over: a fanfare after the rimshot, or silence for the trombone. */
export const ending = won => { mood(); if (!ready()) return; hush(ctx, won ? 3.6 : 3); if (won) fanfare(ctx, .75); };

/** One note that can slide from f to g. at: seconds from now. */
function tone(f, g, len, { type = 'triangle', vol = .25, at = 0 } = {}) {
  if (!ctx || mode === 2 || FAST) return;
  const t = ctx.currentTime + at, o = ctx.createOscillator(), v = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, g), t + len);
  v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(vol, t + .012); v.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(v).connect(out); o.start(t); o.stop(t + len + .03);
}
let crash;
/** The cymbal at the end of a rimshot. */
function tss(at) {
  if (!ctx || mode === 2 || FAST) return;
  if (!crash) { crash = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 1.6), ctx.sampleRate); cymbal(crash.getChannelData(0), ctx.sampleRate, .2); }
  const t = ctx.currentTime + at, s = ctx.createBufferSource(), v = ctx.createGain(); s.buffer = crash; v.gain.setValueAtTime(.3, t); v.gain.setValueAtTime(.3, t + 1.2); v.gain.linearRampToValueAtTime(0, t + 1.6); s.connect(v).connect(out); s.start(t);
}
/** A muted trombone: the tone opens and closes like a hand over the bell. wobble: a sorry-for-itself vibrato. */
function brass(f, g, len, at, wobble) {
  if (!ctx || mode === 2 || FAST) return;
  const t = ctx.currentTime + at, v = ctx.createGain(), bell = ctx.createBiquadFilter(); bell.type = 'lowpass'; bell.Q.value = 3;
  bell.frequency.setValueAtTime(350, t); bell.frequency.linearRampToValueAtTime(1500, t + len * .35); bell.frequency.linearRampToValueAtTime(420, t + len);
  v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.13, t + .04); v.gain.setValueAtTime(.13, t + len * .7); v.gain.linearRampToValueAtTime(0, t + len); bell.connect(v).connect(out);
  const shake = ctx.createOscillator(), depth = ctx.createGain(); shake.frequency.value = 5.5; depth.gain.setValueAtTime(0, t); if (wobble) depth.gain.linearRampToValueAtTime(45, t + len * .6); shake.connect(depth); shake.start(t); shake.stop(t + len);
  for (const cents of [-5, 5]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.detune.value = cents; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(g, t + (wobble ? len : .08)); depth.connect(o.detune); o.connect(bell); o.start(t); o.stop(t + len); }
}
let hiss;
function noise(len, { freq = 1500, vol = .25, at = 0, q = 1, type = 'bandpass' } = {}) {
  if (!ctx || mode === 2 || FAST) return;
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
  rimshot() { tone(170, 90, .12, { vol: .5 }); tone(130, 70, .14, { at: .15, vol: .5 }); tss(.34); },
  trombone() { [233, 220, 208].forEach((f, i) => brass(f * .97, f, .3, i * .34)); brass(196, 165, 1.3, 1.02, true); },
  learn() { if (ready() && chime(ctx)) return; [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .14, { at: i * .07, vol: .16 })); },
  crowd() { for (let i = 0; i < 6; i++) tone(150 + i * 24, 105 + i * 13, .7, { type: 'sawtooth', at: i * .025, vol: .028 }); },
  fall() { tone(1250, 210, .85, { vol: .15 }); },
  tick() { tone(700, 600, .03, { vol: .08 }); },
};
