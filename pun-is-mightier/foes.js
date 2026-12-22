// Who you argue with. jabs: what they throw at you. knows: the comebacks they can answer you with (and so teach you).
export const FOES = {
  anne: { name: 'Anne Chovy', job: 'Fishwife. The fish is called Keith', poise: 3, jabs: ['crabs', 'bottom', 'trousers'], knows: ['crabs', 'bottom', 'trousers', 'two'],
    intro: "This is Keith. He's a haddock, and he already hates you.", win: "Keith's been out of water for a week, and he's STILL fresher than you.", lose: "Keith, say something! Keith? ...Oh my cod, he's laughing." },
  bill: { name: "Bill O'Wing", job: 'Sailor, part-time bird table', poise: 3, jabs: ['poop', 'wind', 'sea'], knows: ['poop', 'wind', 'sea', 'crabs'],
    intro: "There's a gull living on my head. She pays rent. Mostly in poo.", win: "Even the gull feels sorry for you, and she's just done one on your hat.", lose: "Oh dear. I suddenly feel very... deflated." },
  marina: { name: 'Marina Trench', job: 'Definitely not a smuggler', poise: 3, jabs: ['two', 'escape', 'poop', 'bottom'], knows: ['two', 'escape', 'trousers', 'wind'],
    intro: "I'm not smuggling anything. This is just how my coat wriggles.", win: "The octopus gives you eight thumbs down.", lose: "Everybody back in the coat! Dive! DIVE!" },
  obvious: { name: 'Captain Obvious', job: 'The captain, obviously', boss: true, poise: 4, jabs: ['crabs', 'bottom', 'poop', 'trousers', 'wind', 'sea', 'two', 'escape'], knows: ['crabs', 'poop', 'sea', 'escape'],
    intro: "This is my hat. This is my sign. That is my bottom. Let us fight.", win: "You are lying down. That is what losing looks like.", lose: "Something is falling. It is my hat. It is falling on m-" },
  al: { name: 'Al Dente', job: 'Pasta gangster. Firm, but fair', poise: 5, jabs: ['crumbs', 'onion', 'escape'], knows: ['crumbs', 'onion', 'crabs', 'bottom', 'escape'], tricks: ['spoon'],
    intro: "Nice kneecaps. Be a shame if somebody grated parmesan on them.", win: "You've been drained. Now sleep with the anchovies.", lose: "I've gone all... floppy. This never happens to me." },
  barbie: { name: 'Barbie Queue', job: 'Always at the front of the line', poise: 5, jabs: ['burnt', 'crack', 'wind'], knows: ['burnt', 'crack', 'poop', 'wind', 'trousers'], tricks: ['spoon'],
    intro: "Welcome to the grill. Mind my hair. It's lit.", win: "Well done? No, love. You're raw.", lose: "Is something burning? It smells like me. It IS me!" },
  sue: { name: 'Sue Flay', job: 'Pastry chef, under pressure', poise: 6, jabs: ['toilet', 'onion', 'burnt'], knows: ['toilet', 'crumbs', 'crack', 'sea', 'two'], tricks: ['spoon'],
    intro: "Nobody slam a door. I rose at five, and I can fall at any moment.", win: "Light, airy, and absolutely ruthless.", lose: "Who shut that door? WHO SHUT THAT DOOR?" },
  ladle: { name: 'Ladle Macbeth', job: 'Queen of the dinner ladies', boss: true, poise: 9, jabs: ['toilet', 'burnt', 'crumbs', 'onion', 'crack', 'crabs', 'wind'], knows: ['toilet', 'burnt', 'crumbs', 'crack', 'sea', 'escape'], tricks: ['spoon'],
    intro: "Double, double, toil and trouble! That is the bill. Service is not included.", win: "Out, out, brief customer!", lose: "Is this a ladle I see before me? No. It is the soup. I am in the soup." },
};
// Beat the boss and you win a skill (see tricks.js) and the road to the next area. talk: the prize-giving.
export const AREAS = [
  { id: 'harbour', name: 'Groan Harbour', foes: ['anne', 'bill', 'marina', 'obvious'], skill: 'spoon', talk: [
    ['foe', "You win my greatest treasure. It is a spoon."], ['you', "What does it do?"], ['foe', "Soup."],
    ['foe', "Also spoonerisms. You swap the starts of two words, and people get upset. It uses ink. Cutlery Row is that way. I would point, but I am holding a sign."]] },
  { id: 'kitchen', name: 'Cutlery Row', foes: ['al', 'barbie', 'sue', 'ladle'] },
];
