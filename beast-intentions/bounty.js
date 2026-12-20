// Guild bounties: beat a beast you have met, under a condition that tests what you know about it.
import { MON, IDS } from './monsters.js';
const MAGIC = ['fire', 'frost', 'spark'];
// needs: beasts this rule would make unfair
export const RULES = {
  fast: { t: 'in 8 rounds or fewer', ok: r => r.turns <= 8, not: ['baron', 'dragon', 'mirror', 'hydra', 'troll', 'yeti'] },
  tough: { t: 'losing under a quarter of your health', ok: r => r.lost < r.max * .25, not: ['dragon', 'baron', 'grudge', 'wraith'] },
  steel: { t: 'without any magic', ok: r => !MAGIC.some(m => r.used[m]), not: ['troll', 'wisp', 'mudling', 'hydra', 'rime', 'dragon', 'baron'] },
  dry: { t: 'without a potion or your shield', ok: r => !r.used.potion && !r.used.guard, not: ['wraith', 'gargoyle', 'gloamwing', 'grudge', 'mimic', 'sniffles', 'twins', 'simon', 'snail', 'knight', 'dragon', 'baron', 'mirror'] },
};
/** Pick a fresh bounty from beasts the hunter has already beaten once. */
export function newBounty(pages, last, rnd = Math.random) {
  const ids = IDS.filter(i => pages[i]?.kills && !MON[i].boss && !MON[i].moon && i !== last); if (!ids.length) return null;
  const mon = ids[rnd() * ids.length | 0], rules = Object.keys(RULES).filter(k => !RULES[k].not.includes(mon)), rule = rules[rnd() * rules.length | 0];
  return { mon, rule, gold: 30 + MON[mon].area * 25 };
}
