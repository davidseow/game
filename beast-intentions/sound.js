// Small chip-style sound effects, made on the fly.
let ac = null, muted = false;
export const audio = () => ac;
export const setMuted = m => { muted = m; };
export function wake() { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (C) ac = new C(); } if (ac && ac.state === 'suspended') ac.resume(); }
function tone(f0, f1, dur, type = 'square', vol = .06, at = 0) {
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
}
function hiss(dur, freq, vol = .12, at = 0) {
  const t = ac.currentTime + at, n = Math.ceil(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol;
  s.connect(f).connect(g).connect(ac.destination); s.start(t);
}
const tune = (ns, d, type, v) => ns.forEach((n, i) => n && tone(n, n, d * 1.5, type, v, i * d));
const FX = {
  tap: () => tone(520, 640, .05, 'square', .03), step: () => hiss(.04, 500, .04),
  blade: () => { hiss(.14, 3200, .16); tone(900, 300, .1, 'sawtooth', .03); }, hammer: () => { hiss(.18, 300, .4); tone(150, 45, .2, 'square', .1); },
  bow: () => { tone(700, 180, .1, 'triangle', .1); hiss(.12, 2400, .08); }, fire: () => { hiss(.45, 700, .3); tone(200, 90, .35, 'sawtooth', .04); },
  frost: () => tune([1400, 1800, 1200, 2100], .05, 'triangle', .06), spark: () => { for (let i = 0; i < 5; i++) tone(1800 - i * 200, 200, .05, 'sawtooth', .05, i * .04); },
  weak: () => { tone(300, 900, .18, 'square', .07); hiss(.2, 1200, .2); }, hit: () => { hiss(.1, 800, .2); tone(220, 90, .1, 'square', .05); }, nope: () => tone(180, 130, .12, 'square', .04),
  ouch: () => { tone(320, 80, .22, 'sawtooth', .08); hiss(.12, 400, .25); }, block: () => { tone(800, 500, .08, 'square', .06); hiss(.06, 2800, .12); }, dodge: () => hiss(.2, 1500, .12),
  hiss: () => { hiss(.7, 900, .22); tone(260, 40, .7, 'triangle', .07); },
  heal: () => tune([523, 659, 784], .07, 'triangle', .08), learn: () => tune([784, 988, 1319, 1568], .07, 'square', .045), clue: () => tune([660, 880], .09, 'triangle', .07),
  heart: () => { tone(70, 45, .12, 'sine', .22); tone(62, 40, .14, 'sine', .16, .18); },
  final: () => { tone(90, 30, .6, 'sine', .3); hiss(.35, 500, .4); tone(1200, 200, .4, 'triangle', .05); },
  visitor: () => tune([1047, 1319, 1175, 1568], .08, 'triangle', .06),
  stamp: () => { hiss(.12, 260, .5); tone(130, 50, .16, 'square', .1); },
  plop: () => { tone(520, 140, .12, 'sine', .14); hiss(.1, 1100, .1); }, reel: () => tone(900, 700, .03, 'square', .025),
  purr: () => { for (let i = 0; i < 4; i++) tone(95, 80, .07, 'triangle', .14, i * .09); tune([784, 1047], .08, 'triangle', .05); },
  read: () => tune([880, 1175], .05, 'triangle', .07), full: () => tune([659, 880, 1175, 1760], .06, 'square', .05), instinct: () => { tone(200, 1400, .45, 'sawtooth', .05); hiss(.5, 1800, .12); },
  roar: () => { tone(110, 38, 1, 'sawtooth', .1); tone(83, 30, 1.1, 'square', .05); hiss(.9, 260, .4); },
  win: () => tune([523, 659, 784, 1047, 784, 1047], .1, 'square', .05), lose: () => tune([392, 349, 311, 196], .2, 'triangle', .09), start: () => tune([220, 220, 330, 440], .07, 'sawtooth', .05), chest: () => tune([440, 554, 659, 880], .08, 'triangle', .08), buy: () => tune([988, 1319], .07, 'square', .05),
};
export function sfx(n) { if (!muted && ac && FX[n]) FX[n](); }
