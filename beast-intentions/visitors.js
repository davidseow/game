// Visitors: after every few wins, someone (or something) turns up on the map near you.
import { MON, IDS } from './monsters.js';
export const EVERY = 3; // wins between visits
export const VISITORS = {
  owl: { n: 'Professor Hoot', t: 'has a question for you' },
  pedlar: { n: 'Madam Swap', t: 'is selling mystery bags' },
  shrine: { n: 'A wishing stone', t: 'hums somewhere near' },
  beetle: { n: 'A golden beetle!', t: 'Catch it before it flies off' },
};
const pick = (a, rnd) => a[rnd() * a.length | 0];
const proven = (pages, i) => MON[i].facts.filter(f => pages[i]?.facts[f[0]] === 2 && !f[2].includes(MON[i].name));
const canAsk = pages => IDS.filter(i => pages[i]).length >= 3 && IDS.some(i => proven(pages, i).length);
/** Who comes next: never the same one twice running, and the professor only when there is something to ask. */
export const nextVisitor = (pages, last, rnd = Math.random) => pick(Object.keys(VISITORS).filter(k => k !== last && (k !== 'owl' || canAsk(pages))), rnd);
/** A question from the player's own journal: one proven fact, three beasts they have met. */
export function quiz(pages, rnd = Math.random) {
  const right = pick(IDS.filter(i => proven(pages, i).length), rnd), others = IDS.filter(i => pages[i] && i !== right).sort(() => rnd() - .5).slice(0, 2);
  return { fact: pick(proven(pages, right), rnd)[2], right, choices: [right, ...others].sort(() => rnd() - .5) };
}
export const bagPrice = area => 20 + area * 20;
/** What is in the bag: [what, how many, what she says]. */
export function openBag(area, rnd = Math.random) {
  const r = rnd();
  if (r < .08) return ['edge', 1, 'A master whetstone! "Oh. That was not meant to be in there."'];
  if (r < .16) return ['mail', 1, 'Fine mail links! "You have robbed me, dear."'];
  if (r < .40) return ['gold', bagPrice(area) * 3, 'It is stuffed with gold!'];
  if (r < .72) return ['potion', 2, 'Two potions, only slightly sticky.'];
  return ['junk', 0, pick(['One left sock. It is warm.', 'A map of somewhere else.', 'A smaller bag. It is empty.', 'A very confident turnip.'], rnd)];
}
