// A harp strung across the day: each end of the rope plucks its own ear as it passes an hour, and hums along while they walk.
let ac, out, wet, muted = false;
const SCALE = [0, 2, 4, 7, 9]; // no two of these clash, so any cut of the day sounds fine
const note = t => { const i = Math.round((24 - t) / 24 * 14); return 174.6 * 2 ** ((SCALE[i % 5] + 12 * Math.floor(i / 5)) / 12); };
export function wake() {
  if (ac) { if (ac.state !== 'running') ac.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = new AC(); out = ac.createGain(); out.gain.value = muted ? 0 : .8; const squash = ac.createDynamicsCompressor(); out.connect(squash).connect(ac.destination);
  wet = ac.createConvolver(); const n = ac.sampleRate * 2.4, b = ac.createBuffer(2, n, ac.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; } wet.buffer = b; const g = ac.createGain(); g.gain.value = .35; wet.connect(g).connect(out);
}
export function setMuted(m) { muted = m; if (out) out.gain.setTargetAtTime(m ? 0 : .8, ac.currentTime, .03); }
function string(f, pan, vol, when = 0, len = 1.6) {
  if (!ac || ac.state !== 'running') return; const t = ac.currentTime + when, g = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(f * 7, t); lp.frequency.exponentialRampToValueAtTime(f * 1.4, t + len * .5);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0004, t + len);
  for (const [type, m, v] of [['triangle', 1, 1], ['sine', 2.003, .35], ['sine', .5, .3]]) { const o = ac.createOscillator(), og = ac.createGain(); o.type = type; o.frequency.value = f * m; og.gain.value = v; o.connect(og).connect(lp); o.start(t); o.stop(t + len); }
  let end = g; lp.connect(g); if (ac.createStereoPanner) { end = ac.createStereoPanner(); end.pan.value = pan; g.connect(end); } end.connect(out); end.connect(wet);
}
export const pluck = (t, side, soft) => string(note(t), side ? .65 : -.65, soft ? .07 : .15);
function hiss(f, len, vol, to) { if (!ac || ac.state !== 'running') return; const t = ac.currentTime, n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; n.buffer = b; const bp = ac.createBiquadFilter(), g = ac.createGain(); bp.type = 'bandpass'; bp.Q.value = .8; bp.frequency.setValueAtTime(f, t); bp.frequency.exponentialRampToValueAtTime(to || f, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); n.connect(bp).connect(g); g.connect(out); g.connect(wet); n.start(); }
export const step = side => hiss(side ? 620 : 780, .05, .06);
export const fall = () => { hiss(900, .7, .22, 120); [330, 277, 233, 165].forEach((f, i) => string(f, 0, .17, i * .13, .9)); };
export const post = () => [698, 880, 1047].forEach((f, i) => string(f, 0, .13, i * .07, 1));
export const meet = () => [174.6, 261.6, 349.2, 440, 523.3, 698.5, 880, 1046.5].forEach((f, i) => string(f, (i % 2 ? .4 : -.4), .16, i * .09, 2.6));
