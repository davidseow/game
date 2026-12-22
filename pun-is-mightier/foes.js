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
};
export const AREAS = [{ id: 'harbour', name: 'Groan Harbour', foes: ['anne', 'bill', 'marina', 'obvious'] }];
