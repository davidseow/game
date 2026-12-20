// Pals: mastered beasts you can befriend at camp. One walks with you, and answers when you call it with a full Instinct.
// go(b) runs inside Battle.act (see instinct() in monsters.js), so it must not touch the DOM.
export const PALS = {
  gloop: { n: 'Pudding', says: ['Blorp.', 'I ate a flower. Sorry.', 'You are warm.', 'Was that a snail?'], walk: 'Finds potions.', t: 'Holds a beast for 2 turns.', go(b) { b.strike(1, 'Pudding hugs it. Pudding will not let go.'); b.expose(1.4, 2); } },
  burrow: { n: 'Digby', says: ['Good soil here.', 'I smell worms!', 'The sun is too loud.', 'Want a hole? I can do holes.'], walk: 'Digs up gold.', t: 'One huge hit from below.', go(b) { b.strike(3, 'Digby bursts up right underneath it!'); b.cancel(0); } },
  copycat: { n: 'Ditto', says: ['Ditto.', 'I did that first.', 'Nice hat. I have one now.', 'You walk. I walk. See?'], walk: 'Finds potions.', t: 'A hit, and one gem back.', go(b) { b.strike(1.4, 'Ditto copies your best swing, only better.'); b.p.instinct = 1; b.cancel(1); } },
  mudling: { n: 'Puddle', says: ['Squelch.', 'You look too clean.', 'Rain soon. Lovely.', 'I was a puddle once.'], walk: 'Mud baths heal you.', t: 'Heals you, stops the beast.', go(b) { b.strike(1, 'Puddle flops on it, then on you. Lovely.'); b.mend(.35); b.cancel(1); } },
  crab: { n: 'Pebble', says: ['Stay behind me.', 'Click. Click.', 'I could live in that tent.', 'Nice rock. Single?'], walk: 'Finds Instinct gems.', t: 'Next 3 hits hurt 70% less.', go(b) { b.strike(1.3, 'Pebble shoves it back and stands guard.'); b.p.shell = 3; b.cancel(0); } },
  gargoyle: { n: 'Gary', says: ['I blinked. Did you see?', 'Pigeons. I hate pigeons.', 'Do not stare. I do that.', 'My knees are gravel.'], walk: 'Overhears clues.', t: 'Stuns. Your hits do double.', go(b) { b.strike(.8, 'Gary stares. It stiffens all over.'); b.expose(2, 2); } },
  snatchkin: { n: 'Fingers', says: ['That was in my pocket already.', 'Is that chest locked?', 'I counted your gold. Nice.', 'Finders, keepers.'], walk: 'Finds lots of gold.', t: 'A hit, and some gold.', go(b) { const g = 12 + b.def.area * 8; b.strike(1.6, `Fingers is in and out with ${g} gold!`); b.p.gold += g; b.cancel(1); } },
  volt: { n: 'Sparky', says: ['Bzzt!', 'Touch my shell. Go on.', 'I feel a storm. It is me.', 'Your hair looks great.'], walk: 'Refills your mana.', t: 'A jolt, and full mana.', go(b) { b.strike(1.6, 'Sparky zaps it, then zaps you. Mana full!'); b.p.mp = b.p.mpMax; b.cancel(1); } },
  grudge: { n: 'Mildred', says: ['I remember that tree.', 'He looked at you funny.', 'I am fine. FINE.', 'I keep a list. You are not on it.'], walk: 'Catches fish.', t: 'Hits back for all your pain.', go(b) { b.strike(Math.max(1.6, b.lost * 1.3 / b.p.pow), 'Mildred remembers every single hit.'); b.cancel(1); } },
};
/** Out walking, a pal finds things. find(S, area, stats) changes the save and returns [what it says, icon]. */
export const FORAGE = 55; // tiles walked between finds, roughly
export const FINDS = {
  gloop: S => { S.potions++; return ['A potion. Still warm.', 'potion']; },
  burrow: (S, a) => { const g = 10 + a * 12; S.gold += g; return [`${g} gold, dug up!`, 'coin']; },
  mudling: (S, a, s) => { S.hp = Math.min(s.max, S.hp + Math.round(s.max * .3)); return ['A mud bath: +30% health', 'potion']; },
  crab: S => { S.instinct = Math.min(3, (S.instinct || 0) + 1); return ['A lucky stone: +1 gem', 'seal']; },
  gargoyle: (S, a, s, clue) => clue ? [`A clue about ${clue}`, 'study'] : ['Just a pigeon. Sorry.', 'study'],
  snatchkin: (S, a) => { const g = 18 + a * 16; S.gold += g; return [`${g} gold. Do not ask.`, 'coin']; },
  volt: (S, a, s) => { S.mp = s.mpMax; return ['A jolt: mana full!', 'vial']; },
  grudge: (S, a) => { (S.larder ||= [0, 0, 0, 0, 0])[a]++; return ['A fish for your pot.', 'pot']; },
  copycat: S => { S.potions++; return ['A potion, like Pudding.', 'potion']; },
};
/** What a beast wants before it will follow you. */
export const treat = area => 50 + area * 60;
/** Wins together grow the bond. Each heart makes the pal hit harder. */
export const BONDS = [4, 12, 30], BOND_UP = .15;
export const heartsOf = n => BONDS.filter(b => (n || 0) >= b).length;
