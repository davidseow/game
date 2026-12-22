// The live band, made with Web Audio as it plays: upright bass, piano, accordion, plucked strings, brushed drums and claps.
// Each instrument is worked out once as a short recording (every third semitone), then played back at the right pitch.
// Every area has its own tune and its own arrangement. Time is counted in ticks, three to a beat, so 2 + 1 is a swung pair.
// Tunes are note/ticks, one string a bar; r is a rest. Chords are split evenly across their bar.
const hz = midi => 440 * 2 ** ((midi - 69) / 12);
const NAMES = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const tones = c => { const r = NAMES[c.match(/^[A-G]#?/)[0]], m = c.includes('m') ? 3 : 4; return [r, r + m, r + 7, ...(c.includes('7') ? [r + 10] : [])].map(x => x % 12); };
/** The nearest note of the chord at or above a pitch. */
const above = (pitch, pc) => pitch + ((pc - pitch) % 12 + 12) % 12;

/** A chord note at least a third below the tune, for a harmony. */
const below = (midi, chord) => Math.max(...chord.map(c => above(midi - 14, c)));

const HOOK = [
  'D4/2 G4/1 B4/2 G4/1 D5/3 B4/3', 'C5/2 B4/1 C5/2 E5/1 D5/3 r/3', 'D4/2 G4/1 B4/2 G4/1 D5/3 B4/3', 'A4/2 B4/1 C5/2 B4/1 A4/3 r/3',
  'D4/2 G4/1 B4/2 G4/1 D5/3 B4/3', 'C5/2 B4/1 C5/2 E5/1 G5/3 E5/3', 'D5/2 B4/1 G4/2 B4/1 A4/2 F#4/1 A4/3', 'G4/3 B4/2 A4/1 G4/3 r/3'];
const MELODY = [...HOOK,
  'B4/3 E5/6 F#5/2 E5/1', 'D#5/3 F#5/6 r/3', 'E5/3 G5/3 D5/3 B4/3', 'C#5/2 D5/1 C#5/2 A4/1 D5/3 r/3',
  ...HOOK.slice(0, 6), 'D5/2 B4/1 G4/2 B4/1 D5/2 F#5/1 A5/3', 'G5/3 D5/2 E5/1 G5/3 r/3'];

const SNEAK = [
  'A4/2 C5/1 E5/2 D#5/1 E5/3 r/3', 'r/3 E5/2 D#5/1 E5/3 C5/3', 'B4/2 D5/1 F5/2 E5/1 D5/3 r/3', 'r/3 D5/2 C5/1 B4/3 G#4/3',
  'A4/2 C5/1 E5/2 D#5/1 E5/3 r/3', 'r/3 A5/2 G5/1 E5/3 C5/3', 'D5/2 F5/1 E5/2 D5/1 C5/2 B4/1 G#4/3'];
const SIGH = ['A4/3 F5/6', 'E5/3 D5/6', 'A4/3 G5/6', 'F5/3 E5/6', 'A#4/3 A5/6', 'G5/2 F5/1 E5/3 D5/3'];
const ENGINE = [
  'E5/2 E5/1 E5/2 D5/1 C5/2 D5/1 E5/3', 'G5/3 E5/6 r/3', 'A5/2 A5/1 A5/2 G5/1 F5/2 G5/1 A5/3', 'G5/3 E5/6 r/3',
  'E5/2 E5/1 E5/2 D5/1 C5/2 D5/1 E5/3', 'G5/3 E5/3 C#5/6', 'D5/2 E5/1 F#5/2 D5/1 B4/2 D5/1 F5/3', 'E5/3 C5/6 r/3'];
const POMP = ['C5/5 D5/1 D#5/3 C5/3', 'B4/5 C5/1 D5/3 G4/3'];

// Boss tunes. Captain Obvious gets a scale, obviously; Ladle Macbeth stirs; Count Rhymula has found the organ;
// Loco Motive will not stop; and Lord Literal plays every note exactly on the beat, because that is where notes go.
const SCALE = ['G4/3 A4/3 B4/3 C5/3', 'D5/3 D5/3 D5/6', 'E5/3 D5/3 C5/3 B4/3', 'A4/3 A4/3 D4/6'];
const STIR = ['E5/2 F#5/1 G5/2 F#5/1 E5/3 B4/3', 'E5/2 F#5/1 G5/2 F#5/1 E5/3 r/3', 'C5/2 D5/1 E5/2 D5/1 C5/3 A4/3', 'B4/2 C5/1 D#5/2 C5/1 B4/3 r/3', 'F#5/2 G5/1 A5/2 F#5/1 D#5/3 F#5/3', 'E5/3 B4/3 E5/3 r/3'];
const CRYPT = ['D5/1 C#5/1 D5/1 A4/3 F4/3 D4/3', 'E4/1 D4/1 E4/1 G4/3 C#5/3 E5/3', 'F5/1 E5/1 F5/1 D5/3 A4/3 F4/3', 'E5/3 C#5/3 A4/6', 'A#4/1 A4/1 A#4/1 D5/3 G5/3 A#5/3', 'A5/3 G5/3 E5/3 C#5/3'];
const PISTON = ['A4/1 A4/1 A4/1 A4/3 C5/3 A4/3', 'A4/1 A4/1 A4/1 A4/3 D5/3 C5/3', 'A4/1 A4/1 A4/1 A4/3 E5/3 D5/3', 'C5/3 B4/3 G#4/3 E4/3'];
const PLOD = ['C5/3 C5/3 C5/3 C5/3', 'G#5/3 G#5/3 G5/3 G5/3'];

// Each band() is called once a tick. k: tick in the bar. fifth: the bass's second note. note: the tune, if one starts here.
const TUNES = {
  // A swung shanty. The hook, a minor middle, then the hook with everyone in
  harbour: { bpm: 118, bar: 12, tune: MELODY, chords: 'G G|C G|G Em|Am D7|G G|C A7|G D7|G G|Em Em|B7 B7|C G|A7 D7|G G|C G|G Em|Am D7|G G|C A7|G D7|G G', band({ i, k, bar, chord, after, fifth, note, play }) {
    const middle = bar >= 8 && bar < 12, big = bar >= 12, stop = bar === 11 && k >= 6;
    // Bass: the root, then the fifth, and a step up into the next bar
    if (k === 0 || k === 6) play('bass', above(38, k ? fifth : chord[0]), 4.5, .62, 0, .05);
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
      if (bar >= 8) play('reed', below(midi, chord), held, .1, -.4, .3); // a harmony below
    }
    if (big && bar % 2 && k >= 6 && k !== 8 && bar < 19) play('pluck', above(67, chord[[0, 1, 0, 2, 1, 0][k - 6]]), 2, .15, .5, .3); // a twiddle in the gaps
  } },
  // Sneaky, quick and minor, led by the strings, over a tiptoeing bass
  kitchen: { bpm: 138, bar: 12, tune: [...SNEAK, 'A4/3 E4/2 G#4/1 A4/3 r/3',
    'G4/2 C5/1 E5/3 r/3 E5/3', 'D5/2 E5/1 D5/3 B4/6', 'A4/2 C5/1 E5/3 r/3 E5/3', 'D5/2 E5/1 D5/3 G#4/6', 'A4/2 C5/1 F5/3 r/3 F5/3', 'E5/2 F5/1 E5/3 C5/6', 'D#5/2 C5/1 B4/2 A4/1 F#4/3 A4/3', 'G#4/3 B4/3 E5/3 r/3',
    ...SNEAK, 'A4/3 E5/3 A5/3 r/3'], chords: 'Am|Am|E7|E7|Am|Am C|Dm E7|Am|C|G7|Am|E7|F|C|B7|E7|Am|Am|E7|E7|Am|Am C|Dm E7|Am', band({ i, k, bar, chord, after, fifth, note, play }) {
    const middle = bar >= 8 && bar < 16, big = bar >= 16, stop = bar === 15 && k >= 6;
    if (k % 3 === 0 && !stop) play('bass', above(38, k === 9 ? after[0] : k === 6 ? fifth : k ? chord[1] : chord[0]) - (k === 9 ? 1 : 0), 2, .5, 0, .05); // a walking bass
    if ((k === 5 || k === 9) && !stop && !middle) for (const c of chord.slice(0, 3)) play('piano', above(55, c), 1, .13, -.35);
    if (middle && (k === 3 || k === 9) && !stop) for (const c of chord.slice(0, 3)) play('reed', above(57, c), 1, .07, -.35, .25);
    if (k === 0 || (big && k === 6)) play('kick', 0, 3, .36, 0, .04);
    if ((k === 3 || k === 9) && !stop) play('brush', 0, 3, .2, .12, .2);
    if ([0, 3, 5, 6, 9, 11].includes(k) && !stop) play('ride', (i * 7 % 4) * 3, 4, k % 3 ? .06 : .1, -.35, .12);
    if ((stop && k >= 9 && k !== 10) || (big && bar % 2 === 0 && k === 9)) play('clap', 0, 3, .3, .2, .35);
    if (note) {
      play('pluck', note.midi, note.len + 1, .48, .15, .2); play('pluck', note.midi - 12, note.len, .16, -.2, .2);
      if (middle) play('piano', note.midi, note.len + 1, .24, -.1, .2);
      if (big) { play('reed', note.midi, note.len * .7, .13, .3, .3); play('reed', below(note.midi, chord), note.len * .7, .08, -.4, .3); }
    }
  } },
  // A waltz that takes itself far too seriously, led by the accordion. Each sigh leaps higher than the last
  mountain: { bpm: 108, bar: 9, tune: [...SIGH, 'C#5/3 E5/3 A4/3', 'D5/6 r/3',
    'C5/6 D5/3', 'C5/3 A#4/3 G4/3', 'A4/6 C5/3', 'D5/3 F#5/6', 'G5/6 F5/3', 'F5/3 E5/3 D5/3', 'G#4/3 B4/3 D5/3', 'C#5/6 r/3',
    ...SIGH, 'C#5/3 E5/3 G5/3', 'D5/6 r/3'], chords: 'Dm|Dm|A7|A7|Gm|Gm|A7|Dm|F|C7|F|D7|Gm|Dm|E7|A7|Dm|Dm|A7|A7|Gm|Gm|A7|Dm', band({ i, k, bar, chord, note, play }) {
    const middle = bar >= 8 && bar < 16, big = bar >= 16, stop = bar === 15 && k;
    if (!k) { play('bass', above(38, chord[bar % 2 ? 2 : 0]), 7, .62, 0, .08); play('kick', 0, 3, .34, 0, .1); }
    if ((k === 3 || k === 6) && !stop) { for (const c of chord.slice(0, 3)) play('piano', above(55, c), 2, .13, -.3, .25); play('brush', 0, 3, .11, .15, .25); }
    if ((!k || (k === 6 && big)) && !stop) play('ride', (i * 7 % 4) * 3, 7, k ? .06 : .1, -.35, .2);
    if (big || middle) { const up = [0, 1, 2, 0, 1, 2, 1, 2, 0][k]; if (!stop) play('pluck', above(k < 3 ? 55 : k === 8 || (k > 2 && k < 6) ? 64 : 60, chord[up]), 3, big ? .17 : .13, .45, .3); } // rippling strings
    if (note) {
      play('reed', note.midi, note.len * .95, middle ? .15 : .3, .1, .4);
      if (middle || big) play('piano', note.midi, note.len + 2, middle ? .38 : .3, -.1, .3);
      if (big) play('piano', note.midi - 12, note.len + 2, .2, -.2, .3);
      if (bar % 8 > 3 || big) play('reed', below(note.midi, chord), note.len * .95, .13, -.4, .4);
    }
  } },
  // A runaway train: brushes chug on every swung quaver, and the accordion blows the whistle before the tune comes round
  station: { bpm: 168, bar: 12, tune: [...ENGINE,
    'A4/3 C5/3 F5/6', 'F5/2 E5/1 D5/2 C5/1 A4/6', 'G4/3 C5/3 E5/6', 'E5/2 D5/1 C5/2 A4/1 G4/6', 'F#4/3 A4/3 C5/3 D5/3', 'F#5/3 D5/6 r/3', 'G5/2 G5/1 G5/2 F5/1 D5/2 B4/1 G4/3', 'A4/3 B4/3 D5/3 r/3',
    ...ENGINE, 'r/12', 'r/12', 'r/12', 'r/12'], chords: 'C|C|F|C|C|A7|D7 G7|C|F|F|C|C|D7|D7|G7|G7|C|C|F|C|C|A7|D7 G7|C|C|C|G7|G7', band({ i, k, bar, chord, fifth, note, play }) {
    const middle = bar >= 8 && bar < 16, big = bar >= 16 && bar < 24, whistle = bar >= 24;
    if (k === 0 || k === 6) { play('bass', above(38, k ? fifth : chord[0]), 4, .6, 0, .05); play('kick', 0, 3, .4, 0, .04); }
    if (k % 3 !== 1) play('brush', 0, 1.5, k % 6 === 3 ? .24 : k % 3 ? .07 : .11, .12, .15);
    if (k % 6 === 3) for (const c of chord.slice(0, 3)) play('pluck', above(55, c), 1.4, .18, .45);
    if (k % 6 === 5 && !middle) play('pluck', above(62, chord[k > 6 ? 2 : 1]), 1, .14, .45);
    if (!k && bar % 4 === 0) play('ride', (i * 7 % 4) * 3, 9, .2, -.35, .25);
    if ((big && k % 6 === 3) || (whistle && bar === 27 && k >= 6 && k % 3 === 0)) play('clap', 0, 3, .26, -.2, .35);
    if (whistle && bar % 2 === 0 && (k === 0 || k === 3)) for (const c of chord) play('reed', above(71, c), k ? 8 : 1.5, .1, .3, .6);
    if (note) {
      play('piano', note.midi, note.len + 1, middle ? .24 : .44, -.12, .2);
      if (!middle) play('pluck', note.midi, note.len + 1, .16, .3);
      if (middle || big) { play('reed', note.midi, note.len * .85, middle ? .25 : .16, .15, .3); play('reed', below(note.midi, chord), note.len * .85, .1, -.4, .3); }
    }
  } },
  // A pompous, creeping march: heavy low piano, claps for boots, and a tiptoe in the middle when nobody important is looking
  castle: { bpm: 96, bar: 12, tune: [...POMP, 'C5/2 D5/1 D#5/2 F5/1 G5/3 D#5/3', 'G#5/3 F#5/3 G5/3 r/3', ...POMP, 'F5/2 D#5/1 D5/2 C5/1 G#4/3 F5/3', 'D#5/2 D5/1 B4/3 C5/3 r/3',
    'C5/1 r/2 D#5/1 r/2 G#5/1 r/2 D#5/1 r/2', 'A#4/1 r/2 D#5/1 r/2 G5/6', 'F#5/1 r/2 D5/1 r/2 C5/1 r/2 A4/1 r/2', 'B4/3 D5/3 G5/3 r/3',
    ...POMP, 'C5/2 D5/1 D#5/2 F5/1 G5/3 C6/3', 'B5/3 D5/2 B4/1 C5/3 r/3'], chords: 'Cm|G7|Cm|G# G7|Cm|G7|Fm|G7 Cm|G#|D#|D7|G7|Cm|G7|Cm G#|G7 Cm', band({ i, k, bar, chord, fifth, note, play }) {
    const tiptoe = bar >= 8 && bar < 12, big = bar >= 12;
    if (tiptoe) {
      if (k % 3 === 0) play('pluck', above(50, k % 6 ? chord[2] : chord[0]), 1, .5, -.2, .3);
      if (k % 6 === 3) play('ride', (i * 7 % 4) * 3, 3, .06, -.35, .2);
      if (note) { play('pluck', note.midi, note.len, .7, .2, .35); play('piano', note.midi + (note.midi < 72 ? 12 : 0), note.len, .34, -.2, .35); }
      if (bar === 11 && k === 9) play('clap', 0, 3, .3, .2, .4);
      return;
    }
    if (k === 0 || k === 6) { const low = k ? fifth : chord[0]; play('bass', above(38, low), 4, .6, 0, .08); play('piano', above(48, low), 3, .34, -.2, .25); play('kick', 0, 3, .46, 0, .12); }
    if (k === 3 || k === 9) { for (const c of chord.slice(0, 3)) play('piano', above(55, c), 1.5, .13, -.3, .25); play('clap', 0, 3, big ? .26 : .17, .25, .4); play('brush', 0, 3, .2, .1, .3); }
    if (k === 11 || (big && k === 5)) play('brush', 0, 1, .12, .1, .3);
    if (!k && bar % 4 === 0) play('ride', (i * 7 % 4) * 3, 9, .22, -.35, .3);
    if (note) {
      play('reed', note.midi, note.len * .8, .25, .12, .35); play('piano', note.midi - 12, note.len + 1, .28, -.12, .25);
      if (big || bar >= 4) play('reed', below(note.midi, chord), note.len * .8, .12, -.4, .35);
      if (big) play('piano', note.midi, note.len + 1, .26, .1, .25);
    }
  } },
};
/** The boss line-up: stamping drums, a bass that never rests, and the whole band on the tune. stiff: no swing at all, unless he has been loosened up. */
const brawl = stiff => ({ i, k, bar, chord, fifth, note, play }) => {
  const middle = bar >= 8 && bar < 12, stop = bar === 11 && k >= 9, swung = k % 3, square = stiff && !mood.loose;
  if (swung && square) return;
  if (!swung && !stop) play('bass', above(38, k === 6 ? fifth : k === 9 ? chord[2] : chord[0]), 2.4, .6, 0, .05);
  if (k === 0 || k === 6 || (k === 5 && !middle)) play('kick', 0, 3, k === 5 ? .3 : .5, 0, .08);
  if (k === 3 || k === 9) { play('brush', 0, 3, .3, .12, .25); play('clap', 0, 3, .22, -.2, .35); }
  if (!stop && (square ? !swung : [0, 3, 5, 6, 9, 11].includes(k))) play('ride', (i * 7 % 4) * 3, 5, swung ? .07 : .12, -.35, .12);
  if (!k && bar % 4 === 0) play('ride', 0, 12, .26, .35, .35);
  if ((square ? k === 3 || k === 9 : k === 5 || k === 11) && !stop) for (const c of chord.slice(0, 3)) { play('piano', above(52, c), 1.5, .16, -.35, .2); play('pluck', above(62, c), 1.5, .12, .45); }
  if (!k) play('reed', above(55, chord[0]), 11, .1, -.45, .35); // a growl underneath
  if (note) {
    play('reed', note.midi, note.len * .85, .22, .15, .3); play('reed', below(note.midi, chord), note.len * .85, .11, -.35, .3);
    play('piano', note.midi, note.len + 1, middle ? .2 : .36, -.1, .2); play('piano', note.midi - 12, note.len + 1, .24, -.15, .2);
  }
};
const boss = (bpm, tune, chords, square) => ({ bpm, bar: 12, tune, chords, band: brawl(square) });
Object.assign(TUNES, {
  obvious: boss(148, [...SCALE, SCALE[0], 'D5/3 E5/3 F#5/3 G5/3', 'F#5/3 D5/3 E5/3 F#5/3', 'G5/3 G5/3 G5/3 r/3', 'E5/6 B4/6', 'C5/6 G4/6', 'A4/3 B4/3 C5/3 A4/3', 'D5/3 D5/3 D5/3 r/3', ...SCALE.slice(0, 2), 'C6/3 B5/3 A5/3 F#5/3', 'G5/3 D5/3 G5/3 r/3'],
    'G|G|C G|D7|G|G D7|D7|G|Em|C|Am|D7|G|G|Am D7|G'),
  ladle: boss(152, [...STIR.slice(0, 4), STIR[0], 'G5/2 A5/1 B5/2 A5/1 G5/3 E5/3', ...STIR.slice(4), 'G5/6 D5/6', 'F#5/6 D5/6', 'E5/3 F#5/3 G5/3 A5/3', 'B5/3 A5/3 F#5/3 D#5/3', STIR[0], ...STIR.slice(2, 3), ...STIR.slice(4)],
    'Em|Em|Am|B7|Em|Em|B7|Em|G|D7|C|B7|Em|Am|B7|Em'),
  rhymula: boss(140, [...CRYPT.slice(0, 4), CRYPT[0], ...CRYPT.slice(4), 'D5/3 A4/3 D5/3 r/3', 'A#4/3 D5/3 F5/6', 'A4/3 C5/3 F5/6', 'G4/3 A#4/3 D5/6', 'C#5/3 E5/3 A5/3 r/3', CRYPT[0], ...CRYPT.slice(4), 'D5/3 A5/3 D5/3 r/3'],
    'Dm|A7|Dm|A7|Dm|Gm|A7|Dm|A#|F|Gm|A7|Dm|Gm|A7|Dm'),
  loco: boss(176, [...PISTON, ...PISTON.slice(0, 2), 'F5/3 E5/3 D5/3 B4/3', 'A4/3 E5/3 A4/3 r/3', 'F5/6 A5/6', 'G5/6 E5/6', 'F5/6 D5/6', 'E5/3 G#5/3 B5/3 r/3', PISTON[0], PISTON[2], 'F5/3 E5/3 D5/3 G#5/3', 'A5/3 E5/3 A5/3 r/3'],
    'Am|Am|Am|E7|Am|Am|Dm E7|Am|F|C|Dm|E7|Am|Am|Dm E7|Am'),
  literal: boss(132, [PLOD[0], 'D#5/3 D#5/3 D5/3 D5/3', 'C5/3 C5/3 B4/3 B4/3', 'C5/3 G4/3 G4/3 r/3', 'G5/3 G5/3 G5/3 G5/3', PLOD[1], 'F5/3 D#5/3 D5/3 B4/3', 'C5/3 C5/3 C5/3 r/3', 'D#5/6 G5/6', 'F5/6 A#4/6', 'G#4/3 C5/3 D#5/3 G#5/3', 'G5/3 F5/3 D5/3 B4/3', ...PLOD, 'C6/3 G5/3 D#5/3 D5/3', 'C5/3 C5/3 C5/3 r/3'],
    'Cm|Cm G7|Cm G7|Cm|Cm|G# Cm|Fm G7|Cm|D#|A#|G#|G7|Cm|G# Cm|Cm G7|Cm', true),
});
for (const t of Object.values(TUNES)) {
  t.chords = t.chords.split('|').map(b => b.split(' ').map(tones));
  t.score = t.tune.flatMap(bar => bar.split(' ').flatMap(n => { const [name, len] = n.split('/'), m = name.match(/^(.+)(\d)$/); return [m ? { midi: NAMES[m[1]] + 12 * (+m[2] + 1), len: +len } : null, ...Array(len - 1).fill(null)]; }));
}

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
const RATE = 44100, takes = {}, todo = []; // the recordings, and what is still to be recorded
for (const [name, m] of Object.entries(MAKE)) for (let n = m.lo || 0; n <= (m.hi || 0) + 1; n += 3) todo.push([name, n]);
/** Record a few instruments each time it is called, so the game never stalls. True once they are all done. Needs no sound permission, so it can start before the first tap. */
export function rehearse() {
  for (const end = performance.now() + 12; todo.length && performance.now() < end;) {
    const [name, n] = todo.shift(), m = MAKE[name], b = new AudioBuffer({ length: Math.floor(m.secs * RATE), sampleRate: RATE }), d = b.getChannelData(0); m.make(d, RATE, hz(n));
    let top = 0; for (const x of d) top = Math.max(top, Math.abs(x)); const fade = Math.floor(RATE * .02);
    for (let i = 0; i < d.length; i++) d[i] *= Math.min(1, (d.length - i) / fade) / top; // same peak for all, and no click at the end
    (takes[name] ||= []).push([n, b]);
  }
  return !todo.length;
}
let kit;
/** Set up the room and the mixing desk. Gives them once everyone is ready. */
export function tuneUp(ctx, out) {
  if (kit?.ctx !== ctx) {
    const mix = ctx.createDynamicsCompressor(), room = ctx.createConvolver(), send = ctx.createGain(), level = ctx.createGain(), sr = ctx.sampleRate, ir = ctx.createBuffer(2, Math.floor(sr * 1.1), sr);
    for (const side of [0, 1]) puff(ir.getChannelData(side), sr, 250, 4200, 1, .13, .012 + side * .004);
    mix.threshold.value = -14; mix.ratio.value = 3; mix.attack.value = .008; mix.release.value = .18;
    room.buffer = ir; level.gain.value = .7; send.connect(room).connect(mix).connect(level).connect(out);
    kit = { ctx, mix, send };
  }
  return rehearse() ? kit : null;
}
/** Play one note. len: seconds held. pan: -1 left to 1 right. wet: how much room. */
function hit(ctx, name, midi, t, len, vol, pan, wet) {
  const [base, buf] = takes[name].reduce((a, b) => Math.abs(b[0] - midi) < Math.abs(a[0] - midi) ? b : a), s = ctx.createBufferSource(), v = ctx.createGain(), p = ctx.createStereoPanner(), w = ctx.createGain(), reed = name === 'reed';
  t = Math.max(ctx.currentTime, t + Math.random() * .008); vol *= .9 + Math.random() * .2; len = Math.max(.04, len); // nobody live is perfectly on time
  s.buffer = buf; s.playbackRate.value = 2 ** ((midi - base) / 12); p.pan.value = pan; w.gain.value = wet;
  v.gain.setValueAtTime(reed ? 0 : vol, t); if (reed) v.gain.linearRampToValueAtTime(vol, t + .035);
  v.gain.setValueAtTime(vol, t + len); v.gain.linearRampToValueAtTime(0, t + len + .07);
  s.connect(v).connect(p); p.connect(kit.mix); p.connect(w).connect(kit.send); s.start(t); s.stop(t + len + .08);
}
let mood = {};
/** How the duel is going. roll: the next good line does double damage. danger: one poise left. close: the foe is nearly beaten. think: a puzzle's fuse is burning. loose: how many figures of speech have got to Lord Literal. */
export const setMood = m => { mood = m; };
/** What the band adds for the mood, on top of any tune. */
function react({ i, k, chord, play }) {
  if (mood.think) { if (k % 3 === 0) play('pluck', above(k % 6 ? 69 : 74, chord[0]), 1, .4, k % 6 ? .4 : -.4, .3); return; } // tick, tock
  if (mood.danger && (k % 6 === 0 || k % 6 === 2)) play('kick', 0, 3, k % 6 ? .4 : .6, 0, .1); // a heartbeat
  if (mood.roll) { if (k && k % 3 === 0) play('clap', 0, 3, .24, .3, .35); play('pluck', above(72, chord[i % 3]), 1.5, .16, .5, .3); }
}
/** Schedule one tick of a tune for the whole band. Kept apart from the clock so a test can render it. */
export function step(ctx, out, tune, i, t) {
  const tick = 60 / tune.bpm / 3 / (mood.close ? 1.07 : 1) / (1 + (mood.loose || 0) * .04); if (!tuneUp(ctx, out)) return tick;
  const at = i % tune.score.length, bar = Math.floor(at / tune.bar), k = at % tune.bar, here = tune.chords[bar], chord = here[Math.floor(k * here.length / tune.bar)], after = tune.chords[(bar + 1) % tune.chords.length][0];
  const now = { i, k, bar, chord, after, note: tune.score[at], fifth: here.length < 2 || here[0] + '' === here[1] + '' ? chord[2] : chord[0],
    play: (name, midi, ticks, vol, pan = 0, wet = .15) => hit(ctx, name, midi, t, ticks * tick, vol * (mood.danger && name !== 'kick' && name !== 'bass' ? .7 : 1), pan, wet) };
  // Every second time round: a warm held note under each chord, and a brush roll into each new section
  if (Math.floor(i / tune.score.length) % 2 && !mood.think) {
    const span = tune.bar / here.length; if (k % span === 0) now.play('reed', above(59, chord[1]), span * .95, .08, -.5, .4);
    if (bar % 8 === 7 && k >= tune.bar - 3) now.play('brush', 0, 1, .1 + (k - tune.bar + 3) * .06, .3, .25);
  }
  tune.band(mood.think ? { ...now, play: (name, ...rest) => { if (name === 'bass' || name === 'ride') now.play(name, ...rest); } } : now); react(now);
  return tick;
}
let clock, soon, playing, i = 0, next = 0, quiet = 0;
/** Play an area's tune, or stop with no id. ready: gives { ctx, out } once sound is unlocked. */
export function play(id, ready) {
  if (id === playing) return false; clearInterval(clock); clearTimeout(soon); playing = id; if (!id) return;
  i = next = 0;
  const tick = () => {
    const a = ready(); if (!a || document.hidden) { next = 0; return; }
    if (!tuneUp(a.ctx, a.out)) { clearTimeout(soon); soon = setTimeout(tick, 16); return; } // still building the instruments
    if (a.ctx.currentTime < quiet) return;
    if (next < a.ctx.currentTime) next = a.ctx.currentTime + .05;
    while (next < a.ctx.currentTime + .35) next += step(a.ctx, a.out, TUNES[id], i++, next);
  };
  clock = setInterval(tick, 100); return true;
}
/** A win: ta-ta-ta TAAA, in the key of whatever is playing. at: seconds from now. */
export function fanfare(ctx, at) {
  if (!kit || kit.ctx !== ctx || todo.length || !TUNES[playing]) return;
  const key = TUNES[playing].chords[0][0][0], five = [7, 11, 14].map(x => (key + x) % 12), home = [0, 4, 7].map(x => (key + x) % 12);
  for (const [when, chord, len] of [[0, five, .1], [.15, five, .1], [.3, five, .1], [.52, home, 1.3]]) {
    const go = (name, midi, vol, pan) => hit(ctx, name, midi, ctx.currentTime + at + when, len, vol, pan, .35), long = len > 1;
    go('bass', above(38, chord[0]), .6, 0); go('kick', 0, .5, 0); go('clap', 0, .25, .2); if (long) go('ride', 0, .3, -.3);
    for (const c of chord) { go('piano', above(60, c), .24, -.2); go('reed', above(67, c), .16, .25); go('pluck', above(72, c), .2, .4); }
  }
}
/** A new line learned: a quick run up on piano and strings. False if the band isn't there to play it. */
export function chime(ctx) {
  if (!kit || kit.ctx !== ctx || todo.length) return false;
  const key = TUNES[playing] ? TUNES[playing].chords[0][0][0] : 0;
  [0, 4, 7, 12].forEach((x, n) => { for (const [name, vol] of [['piano', .5], ['pluck', .4]]) hit(ctx, name, above(67, key) + x, ctx.currentTime + n * .075, n < 3 ? .15 : .7, vol, n * .15 - .2, .4); });
  return true;
}
/** Stop for some seconds, then take the tune from the top. */
export function hush(ctx, secs) { quiet = Math.max(quiet, ctx.currentTime + secs); i = next = 0; }
export { TUNES };
