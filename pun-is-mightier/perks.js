// What you can pick each time you go up a rank: one perk for every two new opponents beaten.
export const PERKS = {
  skin: { name: 'Thick Skin', max: 3, text: "One more poise. You've been called worse by your own family." },
  low: { name: 'Low Blow', max: 1, text: 'Your first hit in every duel does one extra damage. Aim for the trousers.' },
  brolly: { name: 'Bumbrella', max: 1, text: 'The first hit you take in every duel bounces off. Hold it behind you.' },
  silver: { name: 'Silver Tongue', max: 1, text: "You're on a roll after two good lines, not three. Tastes of spoons." },
  bladder: { name: 'Full Bladder', max: 1, text: 'Start every duel with three ink instead of one. Go before you leave the house.' },
  nib: { name: 'Sharp Nib', max: 1, text: 'Special wordplay costs two ink, not three. Do not put in pocket.' },
  slow: { name: 'Slow Clap', max: 1, text: 'Ten more seconds on every wordplay puzzle. Clap. ... Clap.' },
  last: { name: 'The Last Word', max: 1, text: 'Once a duel, when you should be beaten, you mutter something and stay up.' },
};
const RANKS = ['Not Funny', 'Mildly Amusing', 'Smart Alec', 'Cheeky Beggar', 'Certified Nuisance', 'Class Clown', 'Public Menace', 'Banned From Weddings', 'Weapon of Mass Distraction', 'Dangerously Hilarious', 'Pun-Stoppable'];
export const rank = wins => RANKS[Math.min(RANKS.length - 1, Math.floor(wins / 2))];
/** Perk points not yet spent. */
export const owed = (wins, perks) => Math.min(Math.floor(wins / 2), Object.values(PERKS).reduce((n, p) => n + p.max, 0)) - Object.values(perks).reduce((a, b) => a + b, 0);
