// Meals: keep a fish instead of selling it, then cook it at camp. Each land's catch makes its own dish, and one meal lasts a few fights.
export const MEAL_FIGHTS = 3;
/** One dish per land, in order. start(p) changes the hunter before a fight, ready(b) the fight itself, won(S, stats) the save after a win. */
export const MEALS = [
  { n: 'Meadow Fry', t: 'Start with one more Instinct gem.', start(p) { p.instinct = Math.min(3, (p.instinct || 0) + 1); } },
  { n: 'Bog Chowder', t: 'Heal a fifth of your health after a win.', won(S, s) { S.hp = Math.min(s.max, S.hp + Math.round(s.max * .2)); } },
  { n: 'Grave Broth', t: 'The first hit on you hurts 70% less.', ready(b) { b.p.shell = 1; } },
  { n: 'Snow Sushi', t: 'Start every fight with full mana.', start(p) { p.mp = p.mpMax; } },
  { n: 'Lava Curry', t: 'You hit 20% harder.', start(p) { p.pow *= 1.2; } },
];
/** Rarer fish feed you for longer. */
export const portions = rare => rare + 1;
