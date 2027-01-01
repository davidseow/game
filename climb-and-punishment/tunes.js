// The tunes, written by hand for four handheld-console channels. All original.
// Each step is half a beat: 1-7 is the note of the scale, ' is an octave up, , an octave down, # a semitone up, - holds the note, . is silence.
// Chords are scale steps too; "5#" is the strong fifth chord of a minor key. Every tune has two parts of eight bars, played A A B A.
export const MAJOR = [0, 2, 4, 5, 7, 9, 11], MINOR = [0, 2, 3, 5, 7, 8, 10];
export const SONGS = {
  town: { bpm: 122, root: 60, scale: MAJOR, duty: .5, ca: '1 5 6 4 1 4 5 1', cb: '4 5 3 6 4 5 1 5',
    a: "5 - 1' - 3' 2' 1' - | 7 - 5 - 7 1' 2' - | 1' - 7 6 3 5 6 - | 4 5 6 4 1' - 6 - | 5 - 1' - 3' 2' 1' 2' | 4' - 3' 2' 1' - 6 - | 7 - 2' - 5' 4' 2' 7 | 1' - - 5 1' - . .",
    b: "6 6 . 6 5 6 1' - | 7 7 . 7 6 7 2' - | 3' - 2' 7 5 - 7 - | 1' - 7 6 3 - - . | 4 6 1' 6 4' - 3' 1' | 2' - 7 5 2' - 1' 7 | 1' - 5 - 3 - 5 - | 5 6 7 1' 2' 3' 4' 2'" },
  woods: { bpm: 146, root: 62, scale: MAJOR, duty: .25, ca: '1 1 4 5 1 6 4 5', cb: '6 4 1 5 6 4 5 1',
    a: "1 . 5 5 1' - 5 3 | 1 . 5 5 1' 2' 3' - | 4' - 3' 2' 1' - 6 - | 7 - 5 7 2' - - . | 3' . 3' 3' 2' 1' 5 - | 6 . 6 6 7 1' 6 - | 4 6 1' - 7 6 4 6 | 5 - 7 - 2' - 5 -",
    b: "6 - - 7 1' - 7 6 | 4 - - 5 6 - 5 4 | 3 - 5 - 1' - 5 - | 2' - - 1' 7 - 5 - | 6 - 1' - 3' - 2' 1' | 4' - 3' - 2' 1' 6 1' | 7 - 2' - 5' 4' 3' 2' | 1' - 1' 1' 1' - . ." },
  mines: { bpm: 108, root: 64, scale: MINOR, duty: .25, ca: '1 1 6 5# 1 4 5# 1', cb: '6 7 1 1 4 1 5# 5#',
    a: "1 . 3 . 5 - 4 3 | 1 . 3 . 6 - 5 . | 6 . 1' . 6 - 5 4 | 5 - #7 - 2' - #7 5 | 1' . 7 . 5 - 3 5 | 4 - 6 - 1' - 6 4 | 5 4 3 2 #7, - 2 - | 1 - - . 1 . . .",
    b: "6 - - 5 6 - 1' - | 7 - - 6 7 - 2' - | 3' - 2' 1' 5 - 1' - | 3' 2' 1' 7 1' - - . | 4' - 3' 2' 1' - 6 - | 5 - 1' - 3' - 1' - | 2' - #7 - 5 - #7 - | 2' - 4' - 3' 2' #7 5" },
  keep: { bpm: 128, root: 62, scale: MINOR, duty: .5, ca: '1 7 6 7 1 4 5# 1', cb: '6 3 7 1 4 1 5# 5#',
    a: "1' 5 3 5 1' 5 3 5 | 7 4 2 4 7 4 2 4 | 6 3 1 3 6 3 1 3 | 7 - 1' - 2' - 7 - | 3' - 2' 1' 5 - 1' - | 4' - 3' 2' 1' - 6 - | 5 - #7 - 2' 1' #7 2' | 1' - 5 - 1 - . .",
    b: "6 - 1' - 3' - - 2' | 3' - 2' 1' 7 - 5 - | 2' - 7 - 4 - 7 2' | 1' - - 7 1' - - . | 4' - 6 - 4' 3' 2' 1' | 3' - 5 - 3' 2' 1' 7 | #7 - 2' - 5' - 4' - | 3' 2' #7 5 #7 2' 4' 2'" },
  frost: { bpm: 98, root: 64, scale: MINOR, duty: .5, ca: '1 6 3 7 1 6 4 5#', cb: '6 7 3 1 6 7 5# 1',
    a: "5 - - 3 5 - 1' - | 6 - - 5 3 - - - | 7 - - 5 7 - 2' - | 2' - - 1' 7 - - - | 3' - - 2' 1' - 5 - | 1' - 7 - 6 - 3 - | 4 - 6 - 1' - 6 - | #7 - - - 5 - . .",
    b: "3' - - - 1' - 6 - | 2' - - - 7 - 4 - | 5' - 4' - 3' - 2' - | 3' - - 1' 5 - - - | 6 - 1' - 3' - 5' - | 4' - 2' - 7 - 2' - | #7 - - 1' 2' - 5 - | 1' - - - - - . ." },
  ember: { bpm: 152, root: 64, scale: MINOR, duty: .25, ca: '1 1 6 7 1 1 6 5#', cb: '4 1 7 1 4 1 5# 5#',
    a: "1 1 1' 1 . 1 7 1' | 1 1 1' 1 3' - 2' - | 6 6 1' 6 . 6 3' 1' | 7 7 2' 7 4' - 2' - | 5' - 4' 3' 1' - 3' - | 2' - 1' 7 5 - 7 - | 1' - 6 - 3' - 1' - | #7 - 2' - 5' 4' 2' #7",
    b: "4' - . 4' 3' 4' 6' - | 5' - . 3' 1' - - - | 4' - . 4' 2' 4' 7' - | 5' - 3' - 1' - . . | 6 1' 4' 1' 6 1' 4' 1' | 5 1' 3' 1' 5 1' 3' 1' | 5 #7 2' #7 5 #7 2' 4' | 5' - - - #7 - 2' -" },
  court: { bpm: 118, root: 67, scale: MINOR, duty: .5, ca: '1 1 6 7 3 6 4 5#', cb: '6 3 4 1 6 7 5# 1',
    a: "1 - 5 - 5 4 3 4 | 5 - 1' - 5 - 3 - | 6 - 1' - 3' - 1' 6 | 7 - 2' - 4' - 2' - | 3' - 3' 2' 7 - 5 7 | 1' - 1' 7 6 - 3 - | 4 6 1' 4' 3' - 1' - | 2' - #7 - 5 - . .",
    b: "3' - - 1' 6 - 1' - | 2' - - 7 5 - 7 - | 1' - - 6 4 - 6 - | 5 - - 3 1 - 3 5 | 6 1' 3' - 3' 4' 5' - | 4' 2' 7 - 2' - 4' - | 5' - 4' 2' #7 - 2' - | 1' - 1' 1' 1' - . ." },
  boss: { bpm: 166, root: 62, scale: MINOR, duty: .25, ca: '1 1 6 7 1 1 4 5#', cb: '6 7 1 1 6 7 5# 5#',
    a: "1' . 1' 7 1' . 3' 1' | 1' . 1' 7 5 - 7 - | 6 . 6 5 6 . 1' 6 | 7 . 7 6 7 2' 4' - | 5' - 4' 3' 4' - 3' 2' | 3' - 2' 1' 5 - 1' - | 4' - 3' 2' 1' - 6 1' | #7 - 2' - 5' - . .",
    b: "3' - 1' - 6 1' 3' 6' | 4' - 2' - 7 2' 4' 7' | 5' - - 4' 3' - 1' - | 3' - - 2' 1' - 5 - | 6 - 1' - 3' - 6' - | 7 - 2' - 4' - 7' - | 5' 4' 2' 4' 2' #7 2' #7 | 5 #7 2' #7 2' 5' #7' -" },
};
/** Turn one song into bars of { m, l } notes and chords, and complain if a bar is not eight steps long. */
export function read(id) {
  const Q = SONGS[id], at = d => Q.root + Q.scale[(d - 1) % 7] + 12 * Math.floor((d - 1) / 7), chord = c => { const d = +c[0]; return [at(d), at(d + 2) + (c[1] === '#' ? 1 : 0), at(d + 4)].map(m => m % 12); };
  const part = (s, cs) => { const bars = s.split('|').map(b => b.trim().split(/\s+/)), ch = cs.split(' ').map(chord); if (bars.length !== 8 || ch.length !== 8) throw Error(id + ': not eight bars'); let held = null; return bars.map((b, n) => { if (b.length !== 8) throw Error(`${id}: bar ${n + 1} has ${b.length} steps`); const notes = []; b.forEach((x, k) => { if (x === '-') { if (held) held.l++; } else if (x === '.') held = null; else { const d = +x.match(/[1-7]/)[0]; held = notes[k] = { m: at(d) + (x[0] === '#' ? 1 : 0) + (x.endsWith("'") ? 12 : x.endsWith(',') ? -12 : 0), l: 1 }; } }); return { notes, ch: ch[n] }; }); };
  const a = part(Q.a, Q.ca), b = part(Q.b, Q.cb); return { bpm: Q.bpm, duty: Q.duty, scale: Q.scale, root: Q.root, bars: [...a, ...a, ...b, ...a] };
}
