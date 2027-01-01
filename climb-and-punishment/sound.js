// A small band made with Web Audio: plucked strings, marimba, upright bass, shaker and hand drums. Soft on purpose: no beeps. Every string is worked out once, then replayed.
let ac, out, band, wet, mode = 0, tune = null, next = 0, i = 0, timer, fight = 0; const KEY = 'climb-and-punishment.sound', bufs = {};
try { mode = +localStorage.getItem(KEY) || 0; } catch { /* fine */ }
const hz = m => 440 * 2 ** ((m - 69) / 12), N = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const chordOf = c => { const r = N[c.match(/^[A-G]#?/)[0]], m = c.endsWith('m') ? 3 : 4; return [r, r + m, r + 7].map(x => x % 12); }, above = (p, pc) => p + ((pc - p) % 12 + 12) % 12;
// Each land has its own key, pace and rhythm. The melody is grown from a short phrase that repeats, answers itself and comes home, so it is the same every time.
const MAJOR = [0, 2, 4, 5, 7, 9, 11], MINOR = [0, 2, 3, 5, 7, 8, 10], LANDS = {
  town: { bpm: 104, chords: 'C Am F G C Em F G F G Em Am F G C C', seed: 4, lo: 67, scale: MAJOR, key: 0, beat: [[2, 1, 1, 2, 2], [3, 1, 4], [2, 2, 2, 2], [4, 4]] },
  woods: { bpm: 126, chords: 'D G D A Bm G A A G D G A Bm G A D', seed: 19, lo: 69, scale: MAJOR, key: 2, beat: [[1, 1, 2, 1, 1, 2], [2, 2, 1, 1, 2], [3, 1, 2, 2], [4, 2, 2]] },
  mines: { bpm: 100, chords: 'Am F Dm E Am G F E Dm Am F E Am F E Am', seed: 8, lo: 64, scale: MINOR, key: 9, beat: [[3, 1, 2, 2], [2, 1, 1, 4], [3, 3, 2], [6, 2]] },
  keep: { bpm: 116, chords: 'Dm Gm C F A# Gm A A Dm A# Gm A Dm Gm A Dm', seed: 31, lo: 67, scale: MINOR, key: 2, beat: [[2, 2, 1, 1, 2], [1, 1, 1, 1, 2, 2], [2, 2, 4], [3, 1, 4]] },
  frost: { bpm: 92, chords: 'Em C G D Em C Am B C D G Em Am B Em Em', seed: 12, lo: 71, scale: MINOR, key: 4, beat: [[4, 2, 2], [3, 1, 4], [2, 2, 4], [6, 2]] },
  ember: { bpm: 138, chords: 'Em F Em D Em F G F Am G F Em F D Em Em', seed: 23, lo: 64, scale: MINOR, key: 4, beat: [[1, 1, 2, 1, 1, 2], [2, 1, 1, 2, 2], [1, 1, 1, 1, 4], [3, 3, 2]] },
  court: { bpm: 112, chords: 'Gm D# A# F Gm Cm D D D# F A# Gm Cm D Gm Gm', seed: 40, lo: 67, scale: MINOR, key: 7, beat: [[3, 1, 2, 2], [2, 2, 2, 2], [3, 1, 3, 1], [4, 4]] },
};
const TUNES = {}; for (const id in LANDS) {
  const L = LANDS[id], T = TUNES[id] = { bpm: L.bpm, ch: L.chords.split(' ').map(chordOf), notes: {} }; let r = L.seed * 9973; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, inKey = m => L.scale.includes(((m - L.key) % 12 + 12) % 12), step = (m, d) => { do m += d; while (!inKey(m)); return m; }, near = (m, ch) => { for (let q = 0; q < 7; q++) for (const s of [q, -q]) if (ch.includes(((m + s) % 12 + 12) % 12)) return m + s; return m; };
  const shape = [0, 1, 2, 3].map(() => Array.from({ length: 6 }, () => rnd() < .5 ? 1 : rnd() < .5 ? -1 : 2)); let m = L.lo + 5;
  for (let bar = 0; bar < 16; bar++) { const p = bar % 4, lift = bar >= 8 && bar < 12 ? 4 : 0, beat = L.beat[bar === 15 ? 3 : p]; let k = 0; m = near(p ? m : L.lo + 5 + lift, T.ch[bar]); beat.forEach((l, q) => { if (q && (k === 4 || q === beat.length - 1)) m = near(m, T.ch[bar]); if (!(q === 1 && p === 3 && rnd() < .4)) T.notes[bar * 8 + k] = { m, l }; k += l; const d = shape[p][q]; for (let j = 0; j < Math.abs(d); j++) m = step(m, (m > L.lo + 15 ? -1 : m < L.lo - 2 ? 1 : Math.sign(d))); }); }
}

export function wake() {
  if (ac) { if (ac.state !== 'running') ac.resume(); return; } const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = new AC(); out = ac.createGain(); const sq = ac.createDynamicsCompressor(); out.connect(sq).connect(ac.destination); band = ac.createGain(); band.connect(out);
  wet = ac.createConvolver(); const n = ac.sampleRate * 1.1 | 0, b = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let k = 0; k < n; k++) d[k] = (Math.random() * 2 - 1) * (1 - k / n) ** 3.5; } wet.buffer = b; const g = ac.createGain(); g.gain.value = .22; wet.connect(g).connect(band); levels(); timer = setInterval(tick, 50);
}
const levels = () => { if (!ac) return; out.gain.value = mode === 2 ? 0 : .85; band.gain.value = mode ? 0 : .42; };
export const soundName = () => ['Sound: everything', 'Sound: no music', 'Sound: off'][mode];
export function nextSound() { mode = (mode + 1) % 3; levels(); try { localStorage.setItem(KEY, mode); } catch { /* fine */ } return soundName(); }
export function music(id, hot = 0) { fight = hot; if (id !== tune) { tune = id; i = 0; if (ac) next = ac.currentTime + .25; } }
export const hush = on => { if (ac && !mode) band.gain.setTargetAtTime(on ? .16 : .42, ac.currentTime, .15); };

/** A plucked string (Karplus-Strong), or a struck wooden bar. */
function voice(kind, m) {
  const base = Math.round(m / 3) * 3, key = kind + base; if (!bufs[key]) {
    const sr = ac.sampleRate, f = hz(base), len = kind === 'bass' ? 1.5 : kind === 'bar' ? .9 : 1.1, n = sr * len | 0, b = ac.createBuffer(1, n, sr), d = b.getChannelData(0);
    if (kind === 'bar') for (let k = 0; k < n; k++) { const t = k / sr; d[k] = Math.sin(6.2832 * f * t) * Math.exp(-t * 5.5) * .8 + Math.sin(6.2832 * f * 3.93 * t) * Math.exp(-t * 20) * .28 + Math.sin(6.2832 * f * 9.2 * t) * Math.exp(-t * 60) * .12; }
    else { const p = Math.round(sr / f), soft = kind === 'bass' ? .5 : .75, r = new Float32Array(p); let y = 0; for (let k = 0; k < p; k++) { y += ((Math.random() * 2 - 1) - y) * (kind === 'bass' ? .25 : soft); r[k] = y; } let j = 0; for (let k = 0; k < n; k++) { const q = (j + 1) % p; d[k] = r[j]; r[j] = (r[j] + r[q]) * .5 * (kind === 'bass' ? .9985 : .996); j = q; } let mx = 0; for (const v of d) mx = Math.max(mx, Math.abs(v)); for (let k = 0; k < n; k++) d[k] *= .8 / mx * Math.min(1, (n - k) / 2000); }
    bufs[key] = b;
  } return [bufs[key], 2 ** ((m - base) / 12)];
}
function play(kind, m, t, vol, pan = 0) { const [b, r] = voice(kind, m), s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = r; g.gain.value = vol; let e = g; s.connect(g); if (ac.createStereoPanner) { e = ac.createStereoPanner(); e.pan.value = pan; g.connect(e); } e.connect(band); e.connect(wet); s.start(t); }
function drum(kind, t, vol) { const key = 'd' + kind; if (!bufs[key]) { const sr = ac.sampleRate, n = sr * (kind === 'shake' ? .07 : .3) | 0, b = ac.createBuffer(1, n, sr), d = b.getChannelData(0); let l = 0; for (let k = 0; k < n; k++) { const q = k / sr, w = Math.random() * 2 - 1; if (kind === 'shake') { d[k] = (w - l) * .6 * Math.sin(Math.PI * k / n) ** 2; l = w; } else if (kind === 'low') d[k] = Math.sin(6.2832 * (62 * q + 5 * (1 - Math.exp(-q * 34)))) * Math.exp(-q * 14); else d[k] = (Math.sin(6.2832 * (210 * q + 2 * (1 - Math.exp(-q * 60)))) * .7 + w * .3 * Math.exp(-q * 50)) * Math.exp(-q * 22); } bufs[key] = b; } const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = bufs[key]; s.playbackRate.value = .96 + Math.random() * .08; g.gain.value = vol; s.connect(g).connect(band); if (kind !== 'low') g.connect(wet); s.start(t); }
function tick() {
  if (!ac || ac.state !== 'running' || !tune || mode) return; const T = TUNES[tune], e = 30 / T.bpm / (fight ? 1.14 : 1); if (next < ac.currentTime - .3) next = ac.currentTime + .06;
  while (next < ac.currentTime + .16) {
    const k = i % 8, bar = (i >> 3) % 16, verse = (i >> 7) % 3, ch = T.ch[bar], t = next + (k % 2 ? e * .16 : 0) + Math.random() * .006, n = T.notes[bar * 8 + k], up = T.ch[(bar + 1) % 16];
    if (k === 0 || k === 4) play('bass', above(34, ch[k ? 2 : 0]), t, .75); if (k === 7 && bar % 2) play('bass', above(34, up[0]) - 1, t, .45); if (fight && (k === 2 || k === 6)) play('bass', above(46, ch[0]), t, .4);
    if (k % 2 || (fight && k === 4)) ch.forEach((c, q) => play('uke', above(57, c), t + q * .011, .15 + (k === 3 ? .06 : 0), -.35)); if (k === 2 || k === 6) ch.forEach((c, q) => play('uke', above(60, c), t + q * .008, .2, -.35));
    if (n) { play('bar', n.m, t, .4, .25); if (verse) play('uke', n.m, t, .22, .1); if (verse === 2 || fight > 1) play('bar', above(n.m - 9, ch[(bar + k) % 3]), t, .16, -.2); }
    else if (verse === 1 && k % 2 === 0 && bar > 7) play('bar', above(72, ch[(k / 2) % 3]), t, .1, .4);
    drum('shake', t, k % 2 ? .14 : .24); if (k === 0 || (k === 5 && bar % 2) || (fight && k === 4)) drum('low', t, .75); if (k === 2 || k === 6) drum('tap', t, .26); if (bar === 15 && k > 3 || (fight > 1 && k === 7)) drum('tap', t, .34);
    i++; next += e;
  }
}
const ready = () => ac && ac.state === 'running' && mode < 2;
function tone(type, f0, f1, len, vol, when = 0) { if (!ready()) return; const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0006, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .02); }
let noiseB; function noise(f0, f1, len, vol, q = 1, when = 0) { if (!ready()) return; if (!noiseB) { noiseB = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseB.getChannelData(0); for (let k = 0; k < d.length; k++) d[k] = Math.random() * 2 - 1; } const t = ac.currentTime + when, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseB; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0006, t + len); s.connect(b).connect(g).connect(out); s.start(t, Math.random() * .5, len + .02); }
function wood(m, vol = .3, when = 0) { if (!ready()) return; const [b, r] = voice('bar', m), s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = r; g.gain.value = vol; s.connect(g).connect(out); s.start(ac.currentTime + when); }
let coinUp = 0, coinAt = 0; const run = (ms, v, gap) => ms.forEach((m, k) => wood(m, v, k * gap));
const SFX = {
  jump: () => tone('sine', 280, 560, .12, .1), double: () => { noise(900, 2000, .12, .12); tone('sine', 420, 800, .12, .09); }, walljump: () => { noise(500, 1200, .08, .14); tone('sine', 330, 640, .11, .1); }, land: () => noise(380, 140, .07, .12), rung: () => wood(57, .07), dash: () => noise(700, 3200, .18, .22), spring: () => tone('sine', 180, 900, .26, .2), smash: () => { noise(1100, 200, .3, .5, .7); tone('sine', 120, 40, .3, .4); },
  sword: () => noise(1500, 3600, .1, .12, 1.4), axe: () => noise(600, 1700, .18, .2), spear: () => noise(1900, 3200, .11, .12, 1.6), dagger: () => noise(2600, 4600, .06, .09, 1.6), bow: () => { tone('triangle', 420, 170, .1, .13); noise(2400, 900, .07, .08); }, staff: () => { tone('sine', 380, 760, .2, .1); wood(81, .1); }, art: () => { tone('triangle', 240, 960, .24, .12); noise(600, 3400, .26, .18); run([69, 76, 81], .16, .04); },
  hit: e => { noise(e.crit ? 1500 : 1000, 170, e.crit ? .14 : .08, e.crit ? .44 : .28, .8); tone('triangle', e.crit ? 210 : 290, 80, .1, .2); if (e.crit) run([84, 91], .2, .05); }, objection: () => { wood(64, .5); noise(500, 160, .09, .3); tone('triangle', 392, 130, .16, .16); }, guard: () => { wood(93, .25); noise(3200, 2200, .06, .12); }, beat: () => { noise(600, 110, .2, .3); run([72, 79], .14, .06); }, ouch: () => { tone('sine', 240, 90, .2, .3); noise(460, 170, .14, .28); }, block: () => { wood(88, .3); wood(95, .2, .04); }, parry: () => run([79, 86, 91], .2, .05), zap: () => noise(5200, 600, .2, .24, .5), boom: () => { tone('sine', 130, 32, .4, .5); noise(900, 90, .4, .5, .6); }, quake: () => { tone('sine', 110, 36, .32, .5); noise(280, 70, .28, .4); }, spit: () => tone('sine', 560, 220, .11, .1), thud: () => { tone('sine', 120, 50, .16, .3); }, blink: () => tone('sine', 900, 300, .16, .1), tell: () => wood(58, .3), roar: () => { noise(150, 70, .8, .6, .6); tone('sine', 90, 50, .8, .4); }, pot: () => { noise(2600, 900, .12, .24); wood(74, .12); }, crumble: () => noise(500, 200, .2, .14),
  coin: () => { const t = performance.now(); coinUp = t - coinAt < 450 ? Math.min(11, coinUp + 1) : 0; coinAt = t; wood([76, 79, 81, 84, 86, 88, 91, 93, 96, 98, 100, 103][coinUp], .12); }, ore: () => run([90, 95], .16, .05), heart: () => run([67, 72, 76], .18, .05), heal: () => run([67, 71, 74, 79], .2, .06), item: e => run([[64, 71], [67, 74, 79], [69, 76, 81], [69, 74, 78, 81, 86], [60, 64, 67, 72, 76, 79, 84, 88]][e.r || 0], .26, .07), chest: () => { noise(240, 480, .2, .2); run([62, 66, 69, 74, 78], .24, .07); },
  level: () => run([72, 76, 79, 84, 88, 91], .32, .07), mastery: () => run([74, 81, 86], .28, .08), room: () => run([79, 83], .08, .08), fire: () => { noise(300, 900, .4, .2); run([60, 67, 72, 76], .2, .1); }, bank: () => run([60, 64, 67, 72, 76, 79, 84, 88, 91, 96], .3, .06), fall: () => run([67, 63, 60, 55, 48], .32, .15), win: () => run([60, 64, 67, 72, 67, 72, 76, 79, 84, 79, 84, 88, 91], .34, .11), stolen: () => run([76, 72, 69], .24, .07), nope: () => wood(48, .24), tap: () => wood(79, .1), coinout: () => run([91, 84, 88], .2, .05), deal: () => run([72, 76, 79], .24, .08), cheated: () => run([70, 64, 58], .28, .1), forge: () => { wood(96, .34); noise(3000, 1800, .1, .2); wood(91, .2, .12); }, job: () => run([72, 79, 76, 84], .28, .09), wear: () => { noise(700, 1500, .09, .16); wood(69, .16); }, skill: () => run([76, 83, 88], .24, .06),
};
export const sfx = (name, e = {}) => { if (ready()) SFX[name]?.(e); };
