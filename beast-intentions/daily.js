// The Daily Hunt: one beast a day with a twist, the same all day however often you retry. Winning on consecutive days builds a streak.
import { MON, IDS } from './monsters.js';
import { rng } from './map.js';
export const TWISTS = {
  glass: { n: 'Glass bones', t: 'You and the beast both hit twice as hard.' },
  parched: { n: 'Parched', t: 'You start with no mana. Guarding restores it.' },
  fog: { n: 'Thick fog', t: 'No hints in words. Read its pose.' },
  giant: { n: 'Giant', t: 'It has far more health, but hits a little softer.' },
  dry: { n: 'Empty flask', t: 'No potions allowed.' },
};
const pad = n => String(n).padStart(2, '0');
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dayBefore = k => { const [y, m, d] = k.split('-').map(Number); return dayKey(new Date(y, m - 1, d - 1, 12)); };
/** Today's hunt, from the areas opened so far. `open` is fixed when the day starts, so clearing a boss does not change it. */
export function dailyHunt(day, open) {
  const r = rng([...day].reduce((h, c) => Math.imul(h, 31) + c.charCodeAt(0) | 0, 7)); for (let i = 0; i < 3; i++) r();
  const ids = IDS.filter(i => MON[i].area <= open && !MON[i].boss && !MON[i].moon && i !== 'snatchkin'), ks = Object.keys(TWISTS);
  const mon = ids[r() * ids.length | 0], twist = ks[r() * ks.length | 0];
  return { mon, twist: ['twins', 'simon', 'snail'].includes(mon) && twist === 'fog' ? 'giant' : twist }; // fog hides words, and these beasts cannot be read without them
}
/** Bring the saved record up to date: a new day clears `won`, and a missed day ends the streak. */
export function dailyRecord(rec, open, day = dayKey()) {
  if (rec?.day === day) return rec;
  const kept = rec && rec.lastWin === dayBefore(day) ? rec.streak : 0;
  return { day, open, won: 0, streak: kept, best: rec?.best || 0, lastWin: rec?.lastWin || '' };
}
export const dailyGold = (open, streak) => 40 + open * 30 + Math.min(streak, 7) * 10;
