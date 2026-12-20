// Pals: mastered beasts you can befriend at camp. One walks with you, and answers when you call it with a full Instinct.
// go(b) runs inside Battle.act (see instinct() in monsters.js), so it must not touch the DOM.
export const PALS = {
  gloop: { n: 'Pudding', t: 'Holds a beast for 2 turns.', go(b) { b.strike(1, 'Pudding hugs it. Pudding will not let go.'); b.expose(1.4, 2); } },
  burrow: { n: 'Digby', t: 'One huge hit from below.', go(b) { b.strike(3, 'Digby bursts up right underneath it!'); b.cancel(0); } },
  mudling: { n: 'Puddle', t: 'Heals you, stops the beast.', go(b) { b.strike(1, 'Puddle flops on it, then on you. Lovely.'); b.mend(.35); b.cancel(1); } },
  crab: { n: 'Pebble', t: 'Next 3 hits hurt 70% less.', go(b) { b.strike(1.3, 'Pebble shoves it back and stands guard.'); b.p.shell = 3; b.cancel(0); } },
  gargoyle: { n: 'Gary', t: 'Stuns. Your hits do double.', go(b) { b.strike(.8, 'Gary stares. It stiffens all over.'); b.expose(2, 2); } },
  snatchkin: { n: 'Fingers', t: 'A hit, and some gold.', go(b) { const g = 12 + b.def.area * 8; b.strike(1.6, `Fingers is in and out with ${g} gold!`); b.p.gold += g; b.cancel(1); } },
  volt: { n: 'Sparky', t: 'A jolt, and full mana.', go(b) { b.strike(1.6, 'Sparky zaps it, then zaps you. Mana full!'); b.p.mp = b.p.mpMax; b.cancel(1); } },
  grudge: { n: 'Mildred', t: 'Hits back for all your pain.', go(b) { b.strike(Math.max(1.6, b.lost * 1.3 / b.p.pow), 'Mildred remembers every single hit.'); b.cancel(1); } },
};
/** What a beast wants before it will follow you. */
export const treat = area => 50 + area * 60;
