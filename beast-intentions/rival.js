// Rivals: the last wild beast to beat you gets a smug title and a price on its head. Win the rematch to collect.
const TITLES = ['the Smug', 'the Unbeaten', 'the Gloating', 'Who Remembers', 'the Terrible', 'the Very Pleased'];
/** The record after losing to `id`: a repeat offender keeps its title and its price climbs. */
export const newRival = (old, id, area, rnd = Math.random) => {
  const n = old?.id === id ? old.n + 1 : 1;
  return { id, n, title: n > 1 ? old.title : TITLES[rnd() * TITLES.length | 0], gold: (20 + area * 25) * Math.min(n, 4) };
};
