// A small silly band: tuba, plinky piano, and a woodblock. One looping tune per area, made with Web Audio as it plays.
// Notes are semitones above the tune's root; '.' is a rest, one character a half-beat, a to z for 0 to 25.
const TUNES = {
  harbour:  { bpm: 116, root: 48, bass: [0, 7, 0, 7, 5, 12, 7, 2], lead: 'm.oqt.q.m.oqo...r.tvy.v.t.vtq...' },
  kitchen:  { minor: true, bpm: 126, root: 45, bass: [0, 7, 5, 7, 0, 7, 7, 2], lead: 'mm.mp.t.rr.rp...mm.mp.t.wtrpm...' },
  mountain: { minor: true, bpm: 92, root: 45, bass: [0, 3, 7, 3, 8, 5, 7, 7], lead: 'm..pt..pu..tp...o..ru..rt...m...' },
  station:  { bpm: 144, root: 43, bass: [0, 0, 7, 7, 5, 5, 7, 7], lead: 'mqtqmqtqrtvtrtvtmqtqyvtqttvtm...' },
  castle:   { minor: true, bpm: 84, root: 41, bass: [0, 7, 0, 7, 0, 7, 1, 7], lead: 'm.m.m.m.p.p.p.p.n.n.n.n.m...t...' },
};
const hz = midi => 440 * 2 ** ((midi - 69) / 12);
/** Schedule one half-beat of a tune. Kept apart from the clock so a test can render it. */
export function step(ctx, out, tune, i, t) {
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
let clock, playing;
/** Play an area's tune, or stop with no id. ready: gives { ctx, out } once sound is unlocked. */
export function play(id, ready) {
  if (id === playing) return; clearInterval(clock); playing = id; if (!id) return;
  let i = 0, next = 0;
  clock = setInterval(() => {
    const a = ready(); if (!a || document.hidden) { next = 0; return; }
    if (next < a.ctx.currentTime) next = a.ctx.currentTime + .05;
    while (next < a.ctx.currentTime + .35) next += step(a.ctx, a.out, TUNES[id], i++, next);
  }, 100);
}
export { TUNES };
