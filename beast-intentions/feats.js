// Feats: goals that pay gold once. Each says how far along the save is, so old saves get credit for what they have already done.
import { IDS, MON } from './monsters.js';
import { FISH } from './fishing.js';
const done = (S, f = () => true) => IDS.filter(i => S.pages[i]?.done && f(i)).length;
const fullLands = S => [0, 1, 2, 3, 4].filter(a => IDS.every(i => MON[i].area !== a || MON[i].moon || S.pages[i]?.done)).length;
export const FEATS = {
  first: { n: 'First Page', t: 'Master a beast', gold: 20, goal: 1, at: S => done(S) },
  ten: { n: 'Field Guide', t: 'Master 10 beasts', gold: 100, goal: 10, at: S => done(S) },
  all: { n: 'The Whole Book', t: 'Master every beast', gold: 1000, goal: IDS.length, at: S => done(S) },
  land: { n: 'Local Expert', t: 'Master every beast in one land', gold: 120, goal: 1, at: fullLands },
  clean: { n: 'Untouchable', t: 'Win without losing any health', gold: 60, goal: 1, at: S => S.count?.clean || 0 },
  quick: { n: 'Textbook', t: 'Win 10 fights in 4 rounds or fewer', gold: 80, goal: 10, at: S => S.count?.quick || 0 },
  grade: { n: 'Straight S', t: 'Earn an S on 12 beasts', gold: 200, goal: 12, at: S => IDS.filter(i => S.pages[i]?.best === 3).length },
  gilded: { n: 'Gold Rush', t: 'Beat 5 gilded beasts', gold: 100, goal: 5, at: S => S.count?.gilded || 0 },
  bounty: { n: 'On the Payroll', t: 'Claim 5 bounties', gold: 100, goal: 5, at: S => S.bounties || 0 },
  arena: { n: 'Crowd Pleaser', t: 'Win 8 in a row in the Arena', gold: 150, goal: 8, at: S => S.arenaBest || 0 },
  daily: { n: 'Creature of Habit', t: 'A 3-day Daily Hunt streak', gold: 120, goal: 3, at: S => S.daily?.best || 0 },
  fish: { n: 'Gone Fishing', t: 'Catch 5 kinds of fish', gold: 80, goal: 5, at: S => Object.keys(S.fish || {}).length },
  fishes: { n: 'Scales of Justice', t: 'Catch every kind of fish', gold: 500, goal: Object.keys(FISH).length, at: S => Object.keys(S.fish || {}).length },
  chef: { n: 'Camp Chef', t: 'Cook 5 meals', gold: 80, goal: 5, at: S => S.count?.meals || 0 },
  hats: { n: 'Hat Trick', t: 'Buy every hat in the shop', gold: 100, goal: 4, at: S => Object.keys(S.hats || {}).length },
  finds: { n: 'Good Company', t: 'Your pals find 10 things', gold: 80, goal: 10, at: S => S.count?.finds || 0 },
  rush: { n: 'Back to Back', t: 'Beat all 5 bosses in a Boss Rush', gold: 400, goal: 1, at: S => S.rush?.n === 5 ? 1 : 0 },
  dragon: { n: 'Last of Her Kind', t: 'Beat Vyrmaxia', gold: 300, goal: 1, at: S => S.bosses[4] ? 1 : 0 },
  dark: { n: 'No Greater Hunter', t: 'Beat all 5 bosses on Nightmare', gold: 800, goal: 5, at: S => Object.keys(S.darkBosses || {}).length },
};
/** The next feat earned but not yet paid, or undefined. */
export const nextFeat = S => Object.keys(FEATS).find(k => !S.feats?.[k] && FEATS[k].at(S) >= FEATS[k].goal);
