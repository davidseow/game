// A soft barn band and the farmyard noises. The cow and the instruments are real recordings (see sounds/CREDITS.md); the milk is made in code.
let ctx, out, musicBus, room, noise, muted = localStorage.getItem('udder-chaos.mute') === '1', offline = false;
export const isMuted = () => muted;
export function setMuted(m) { muted = m; try { localStorage.setItem('udder-chaos.mute', m ? '1' : '0'); } catch {} if (out) out.gain.value = m ? 0 : 1; }
/** Build the desk: music and noises go through a small wooden room, then a compressor. */
export function plug(context, off = false) {
  ctx = context; offline = off; const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; const make = ctx.createGain(); make.gain.value = 1.5;
  out = ctx.createGain(); out.gain.value = muted ? 0 : 1; out.connect(comp).connect(make).connect(ctx.destination);
  const rnd = (secs, shape) => { const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * secs), ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * shape(i / d.length); return b; };
  noise = rnd(2, () => 1); const conv = ctx.createConvolver(), damp = ctx.createBiquadFilter(), wet = ctx.createGain(); conv.buffer = rnd(.7, x => (1 - x) ** 4); damp.type = 'lowpass'; damp.frequency.value = 3200; wet.gain.value = .5; room = ctx.createGain(); room.connect(damp).connect(conv).connect(wet).connect(out);
  musicBus = ctx.createGain(); musicBus.gain.value = .5; const warm = ctx.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = 3400; musicBus.connect(warm).connect(out); const send = ctx.createGain(); send.gain.value = .3; warm.connect(send).connect(room);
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
const live = () => ctx && (offline || ctx.state === 'running') && !muted, when = at => Math.max(at, ctx.currentTime);

// ---- Recordings -------------------------------------------------------------------------------------------------
const NOTES = { bassoon: ['C2', 'E2', 'Ab2', 'C3', 'E3', 'Ab3', 'C4', 'E4'], marimba: ['C4', 'E4', 'Ab4', 'C5', 'E5', 'Ab5'], guitar: ['E2', 'Ab2', 'C3', 'E3', 'Ab3', 'C4', 'E4', 'Ab4'], tuba: ['C2', 'E2', 'Ab2', 'C3'] };
const midiOf = n => ({ C: 0, E: 4, Ab: 8 })[n.slice(0, -1)] + 12 * (+n.at(-1) + 1), tapes = {};
/** Every file the game plays. sw.js keeps the same list for offline play. */
export const FILES = [...['moo1', 'moo2', 'moo3', 'groan1', 'groan2', 'bell'], ...Object.entries(NOTES).flatMap(([k, l]) => l.map(n => `${k}-${n}`))];
/** Fetched and unpacked as soon as the page opens, so they are ready for the first tap. Notes where each sound really starts, and evens out their loudness. */
export const ready = Promise.all(FILES.map(async f => { try {
  const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext, raw = await (await fetch(`sounds/${f}.mp3`)).arrayBuffer(), b = await new Promise((ok, no) => new OC(1, 1, 44100).decodeAudioData(raw, ok, no)), d = b.getChannelData(0);
  let top = 0; for (const x of d) top = Math.max(top, Math.abs(x)); let at = 0; while (at < d.length && Math.abs(d[at]) < top * .03) at++; tapes[f] = { b, from: Math.max(0, at / b.sampleRate - .004), gain: .8 / (top || 1) };
} catch {} }));
/** Play part of a recording, faded at both ends. `skip` is how far past its start to begin. */
function tape(f, at, vol, { rate = 1, dur = 9, skip = 0, dest = out, fadeIn = .004, fadeOut = .08, pan = 0 } = {}) {
  const t = tapes[f]; if (!t) return; at = Math.max(at, ctx.currentTime); const len = Math.min(dur, (t.b.duration - t.from - skip) / rate), s = ctx.createBufferSource(), g = ctx.createGain(), v = vol * t.gain; s.buffer = t.b; s.playbackRate.value = rate;
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + fadeIn); g.gain.setValueAtTime(v, at + Math.max(fadeIn, len - fadeOut)); g.gain.linearRampToValueAtTime(0, at + len); s.connect(g);
  if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p).connect(dest); } else g.connect(dest); s.start(at, t.from + skip); s.stop(at + len + .02); return g;
}
/** Play a note on an instrument, using its nearest recorded note. Slightly uneven, like a person. */
function note(kind, m, at, dur, vol, opts) { const n = NOTES[kind].reduce((a, b) => Math.abs(midiOf(b) - m) < Math.abs(midiOf(a) - m) ? b : a); return tape(`${kind}-${n}`, at + Math.random() * .012, vol * (.88 + Math.random() * .2), { rate: 2 ** ((m - midiOf(n)) / 12), dur, dest: musicBus, fadeOut: .12, ...opts }); }

// ---- Made in code -----------------------------------------------------------------------------------------------
function hiss(at, dur, vol, f0, f1, q = 1, dest = out, soft = .004) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); at = when(at); s.buffer = noise; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, at); f.frequency.exponentialRampToValueAtTime(f1, at + dur);
  g.gain.setValueAtTime(.0001, at); g.gain.linearRampToValueAtTime(vol, at + soft); g.gain.exponentialRampToValueAtTime(.0005, at + dur); s.connect(f).connect(g).connect(dest); s.start(at, Math.random() * 1.2, dur + .02); return g;
}
function ping(at, dur, vol, f0, f1, dest = out) { const o = ctx.createOscillator(), g = ctx.createGain(); at = when(at); o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + dur); g.gain.setValueAtTime(.0001, at); g.gain.linearRampToValueAtTime(vol, at + .003); g.gain.exponentialRampToValueAtTime(.0005, at + dur); o.connect(g).connect(dest); o.start(at); o.stop(at + dur + .02); }

// ---- The tune: a sleepy bassoon waddles about, a marimba giggles at it ---------------------------------------------
const CHORDS = [[0, 4, 7], [-3, 0, 4], [2, 5, 9], [-5, -1, 2], [0, 4, 7], [-7, -3, 0], [-5, -1, 2], [0, 4, 7]]; // eight bars, round and round
const TUNE = [[[0, 7, 1.5], [1.5, 9, .5], [2, 7, 1], [3, 4, .8]], [[0, 0, .35], [1, 0, .35], [2, 4, 1.8]], [[0, 5, 1.5], [1.5, 7, .5], [2, 5, 1], [3, 2, .8]], [[0, -1, .35], [1, -1, .35], [2, 2, 1.8]],
  [[0, 7, 1.5], [1.5, 9, .5], [2, 12, 1.8]], [[0, 9, 1], [1, 12, .5], [1.5, 9, .5], [2, 5, 1.8]], [[0, 7, .35], [1, 5, .35], [2, 4, .35], [3, 2, .35]], [[0, 0, 1.3], [2, -5, .3], [3, 0, .5]]];
const BAND = { daisy: { key: 60 }, mooriel: { key: 58, swing: .08 }, rouge: { key: 55, swing: .14 }, ballerina: { key: 62, dainty: true }, disco: { key: 57, bounce: true } };
/** One beat of music, starting at `at` and lasting `bt` seconds. */
function tuneBeat(id, n, at, bt, vol = 1) {
  const b = BAND[id], x = n % 4, bar = Math.floor(n / 4) % 8, ch = CHORDS[bar], off = bt * (.5 + (b.swing ?? 0)), turn = Math.floor(n / 32) % 2;
  if (x % 2 === 0) note('tuba', b.key - 24 + (ch[x ? 2 : 0] + 12) % 12, at, bt * .8, .34 * vol);
  note('guitar', b.key - (x ? 0 : 12) + ch[[0, 1, 2, 1][x]], at, bt * 1.8, .4 * vol, { pan: -.25 }); if (x !== 3 || b.bounce) note('guitar', b.key + ch[[2, 2, 1, 0][x]], at + off, bt * 1.4, .24 * vol, { pan: -.25 });
  if (bar % 2 && x === 3) [0, 1, 2].forEach(i => note('marimba', b.key + 12 + ch[i], at + i * bt * .22, 1, .2 * vol, { pan: .3 })); // the giggle
  if (b.bounce && x % 2) hiss(at, .09, .06 * vol, 1500, 1000, .8, musicBus, .012);
  for (const [q, m, len] of TUNE[bar]) if (Math.floor(q) === x) { const t = at + (q % 1 ? off : 0); turn || b.dainty ? note('marimba', b.key + 12 + m, t, 1.6, .3 * vol, { pan: .2 }) : note('bassoon', b.key - 12 + m, t, len * bt, .42 * vol, { fadeIn: .025 }); }
}
let playing = false, nextAt = 0, menuBeat = 0;
/** Between rounds the band strolls along by itself. */
function tuneUp() { if (!live() || playing) { nextAt = 0; return; } if (nextAt < ctx.currentTime) nextAt = ctx.currentTime + .15; while (nextAt < ctx.currentTime + .35) { tuneBeat('daisy', menuBeat++, nextAt, .7, .9); nextAt += .7; } }
/** While a round is on, beat() leads the band instead. */
export function inRound(on) { playing = on; }
/** One beat of a round. `inMs` is how far away it is, `beatMs` how long it lasts. */
export function beat(cow, n, inMs, beatMs, cues) {
  if (!live()) return; const at = ctx.currentTime + Math.max(0, inMs / 1000 - Math.min(ctx.outputLatency || 0, .15));
  if (n < 4) note('marimba', n === 3 ? 79 : 72, at, .8, .7); else if (cues.length) note('marimba', BAND[cow.id].key + 24 + CHORDS[Math.floor((n - 4) / 4) % 8][0], at, .5, .22); if (n >= 4) tuneBeat(cow.id, n - 4, at, beatMs / 1000);
}
export const sfx = {
  /** Milk hitting the bowl: it rings higher as the bowl fills. */
  squirt(p, fill = 0) { if (!live()) return; const t = ctx.currentTime, r = [1, 1.12, 1.25, .9][p]; const g = hiss(t, .2, 1, 1100 * r, 2900 * r, 1.6, out, .02); g.connect(room); hiss(t + .04, .22, .3, 5200, 3000, 1, out, .03); for (let i = 0; i < 5; i++) ping(t + .16 + i * .028 + Math.random() * .015, .06, .2, (420 + fill * 520) * (1 + Math.random() * .5), (700 + fill * 900) * (1 + Math.random() * .4)); },
  grab() { if (live()) hiss(ctx.currentTime, .09, .16, 500, 900, 3, out, .03); },
  creak() { if (live()) hiss(ctx.currentTime, .16, .12, 700, 1500, 8, out, .05); },
  boing() { if (live()) { hiss(ctx.currentTime, .1, .2, 900, 350, 4); ping(ctx.currentTime, .16, .16, 170, 300); } },
  together() { if (!live()) return; const t = ctx.currentTime; tape('bell', t, .35, { dur: .5, fadeOut: .3, dest: room }); tape('bell', t, .25, { dur: .5, fadeOut: .3 }); [72, 76, 79, 84].forEach((m, i) => note('marimba', m, t + i * .07, 1, .5)); },
  /** A real cow. kind: 0 friendly, 1 surprised, 2 straining, 3 furious. `voice` makes each cow a little higher or lower. */
  moo(kind = 0, voice = 1) {
    if (!live()) return; const t = ctx.currentTime + .01, r = voice * (.97 + Math.random() * .06), any = l => l[Math.floor(Math.random() * l.length)];
    const [f, vol, o] = kind === 1 ? ['moo1', .5, { rate: r * 1.28, skip: .35, dur: .62, fadeIn: .05, fadeOut: .2 }] : kind === 2 ? [any(['groan1', 'groan2']), .62, { rate: r, fadeIn: .03 }] : kind === 3 ? ['moo2', .62, { rate: r * .9, dur: 1.8, fadeIn: .02 }] : [any(['moo1', 'moo2', 'moo3']), .5, { rate: r, dur: 1.9, fadeIn: .03, fadeOut: .2 }];
    const g = tape(f, t, vol, o); if (g) { const send = ctx.createGain(); send.gain.value = .35; g.connect(send).connect(room); }
  },
  kick() { if (!live()) return; const t = ctx.currentTime; ping(t, .3, 1, 170, 48); hiss(t, .14, .8, 700, 250, .7); [0, .1, .18, .24, .29].forEach((d, i) => { for (const [f, v] of [[1130, .2], [1760, .12], [2480, .06]]) ping(t + .12 + d, .22, v * (1 - i * .16), f * (1 - i * .02), f * (.99 - i * .02)); }); const g = hiss(t + .1, .9, .4, 2200, 500, .7, out, .05); g.connect(room); },
  /** She backs up like a lorry, on a bassoon. */
  reverse() { if (live()) for (let i = 0; i < 3; i++) note('bassoon', 60, ctx.currentTime + i * .45, .24, .6, { dest: out, fadeIn: .02 }); },
  /** She sits: a thump, a squelch, and a small toot she will not discuss. */
  squish() { if (!live()) return; const t = ctx.currentTime; ping(t, .35, 1, 120, 40); hiss(t, .3, .7, 900, 220, 1.2, out, .02).connect(room); hiss(t + .18, .3, .35, 400, 1300, 3, out, .08); note('bassoon', 38, t + .75, .34, .6, { dest: out, fadeIn: .02 }); note('bassoon', 41, t + 1.12, .14, .45, { dest: out, fadeIn: .02 }); },
  /** Bored noises: a nail file, a snore and a bubble going pop. */
  rasp() { if (live()) hiss(ctx.currentTime, .17, .16, 1500, 2600, 2, out, .05); },
  snore() { if (!live()) return; const t = ctx.currentTime; tape('groan1', t, .32, { rate: .55, dur: 1, fadeIn: .25, fadeOut: .3 }); hiss(t + 1, .55, .1, 1500, 600, 2, out, .15); },
  pop() { if (live()) { ping(ctx.currentTime, .08, .5, 380, 950); hiss(ctx.currentTime, .05, .2, 1800, 900); } },
  swish() { if (live()) hiss(ctx.currentTime, .45, .3, 500, 1900, 1.4, out, .15); },
  tick(hi) { if (live()) note('marimba', hi ? 76 : 69, ctx.currentTime, .6, .6, { dest: out }); },
  drum() { if (live()) for (let i = 0; i < 24; i++) hiss(ctx.currentTime + i * .06 + Math.random() * .008, .07, .08 + i * .011, 420, 260, .8); },
  shutter() { if (!live()) return; const t = ctx.currentTime; hiss(t, .04, .6, 3000, 2000); hiss(t + .09, .05, .5, 2200, 1500); },
  win() { if (!live()) return; const t = ctx.currentTime; [60, 64, 67, 72, 76, 79].forEach((m, i) => { note('guitar', m, t + i * .09, 1.4, .28, { dest: out }); note('marimba', m + 12, t + i * .09, 1.2, .2, { dest: out }); }); note('bassoon', 48, t + .6, .9, .32, { dest: out }); },
};
