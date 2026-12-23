// The 24 days of the story, and how the daily and overtime days are made.
import { BAKED } from './days.js'; import { makeDay, BRIDGE, BEAR, GHOST, STORM, TIDE, GEYSER } from './core.js';
const FIRST = [
  { a: 15, b: 15, tip: 'Dawn needs a bridge, and it is only up in the morning. <b>Slide your left thumb up</b> until it appears, then press Walk.', hazards: [{ k: BRIDGE, x: 2.1, w: .6, c: 9, h: 3 }], letter: { x: 2.1, t: 9 } },
  { a: 12, b: 12, tip: 'The right side is Dusk’s, with an hour of its own. Bears sleep at night. <b>Slide your right thumb down.</b>', hazards: [{ k: BEAR, x: 5.9, w: .5, c: 23, h: 3.5 }], letter: { x: 5.2, t: 21 } },
  { a: 13, b: 13, tip: 'Now both. Morning for Dawn and night for Dusk, <b>at the same time</b>. The rope is where you cut the day.', hazards: [{ k: BRIDGE, x: 2, w: .55, c: 8, h: 3.4 }, { k: BEAR, x: 6, w: .5, c: 21, h: 4.5 }], letter: { x: 3, t: 11 } },
  { a: 6, b: 20, tip: 'The nearer they get, the more they have to share an hour. <b>You can move the rope while they walk.</b>', hazards: [{ k: BRIDGE, x: 1.7, w: .5, c: 5, h: 2.4 }, { k: GHOST, x: 4, w: .5, c: 14, h: 2.6 }], letter: { x: 6, t: 18 } },
  { a: 12, b: 12, tip: 'A storm crosses the valley all day, so on the map it is a <b>slanted stripe</b>. Cut around it.', hazards: [{ k: STORM, x: 4, w: .9, v: .42 }], letter: { x: 2.4, t: 17 } },
];
const NAMES = ['Dawn Breaks', 'Bear With Me', 'Two-Timing', 'Meet Me Halfway', 'Mind the Weather', 'Grave Concerns', 'A Bridge Too Early', 'Tide and Seek', 'Boo O’Clock', 'Second Hand Bridge', 'Thunder the Weather', 'Let Off Steam', 'High Tea, Low Tide', 'Any Port in a Storm', 'The Daily Grrrind', 'Spring Forward', 'Reign of Showers', 'Bridge Over Bridge', 'Full of Hot Water', 'Wet, Wetter, Bear', 'Rush Hour', 'Under the Whether', 'The Eleventh Hour', 'Half Past Here'];
const TIPS = { 5: 'The map stays dark until the rope has swept over it. <b>Have a good look round before you walk.</b>', 7: 'Tides go out <b>twice a day</b>, so there are two chances to cross.', 11: 'Geysers rest <b>four times a day</b>, but never for long.', 14: 'Stuck? Lay the rope where <b>both</b> beads miss the dark, then plan the next move.' };
export const DAYS = [...FIRST, ...BAKED].map((d, i) => ({ a: 12, b: 12, tip: TIPS[i], ...d, name: NAMES[i], id: 'day-' + (i + 1) }));
const ALL = [BRIDGE, BEAR, TIDE, GHOST, GEYSER, STORM];
/** The same day for everyone, all day. */
export function daily(date) {
  const n = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5), weekday = date.getDay();
  return { ...makeDay(n * 31, { count: weekday % 6 ? 4 : 5, kinds: ALL, pace: weekday % 6 ? 1 : 2 }), a: 12, b: 12, id: 'daily', name: date.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }) };
}
/** After the story: new days for ever. */
export const overtime = n => ({ ...makeDay(90000 + n * 53, { count: 4 + n % 2, kinds: ALL, pace: n % 3 ? 2 : 1 }), a: 12, b: 12, id: 'overtime', name: 'Overtime ' + n });
