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
  barry: { name: 'Barry Tone', job: 'Late, great opera singer. Mostly late', poise: 7, jabs: ['mother', 'soap', 'sea'], knows: ['mother', 'soap', 'onion', 'escape', 'crabs', 'wind'], tricks: ['spoon', 'rhyme'],
    intro: "BOO! ...That's not me being scary. That's what they shouted when I sang.", win: "I've died on this stage before. Tonight, it's YOUR turn.", lose: "I can feel a high note coming. Everybody get DOWN!" },
  viola: { name: 'Viola Lent', job: 'Plays the violin like it owes her money', poise: 7, jabs: ['village', 'armpits', 'onion'], knows: ['village', 'armpits', 'burnt', 'trousers', 'poop', 'crumbs'], tricks: ['rhyme'],
    intro: "I'm highly strung, and so is this. Want to hear 'Flight of the Bumblebee'? With a REAL one?", win: "And that's what we call fiddling the result.", lose: "My G string! It's SNAPPED!" },
  otto: { name: 'Otto Tune', job: 'Boy band. All five of them', poise: 8, jabs: ['organ', 'armpits', 'mother'], knows: ['organ', 'village', 'soap', 'two', 'toilet', 'crack'], tricks: ['rhyme'],
    intro: "Baby, baby, oh baby. Baby. ERROR. BABY NOT FOUND.", win: "You just got dropped. Like a beat. Beep.", lose: "My fans will catch me! They always catch me! Won't you? ...Girls?" },
  rhymula: { name: 'Count Rhymula', job: 'Vampire poet. Sucks at both', boss: true, poise: 12, jabs: ['mother', 'village', 'soap', 'armpits', 'organ', 'toilet', 'onion'], knows: ['mother', 'soap', 'organ', 'crack', 'burnt', 'trousers', 'bottom'], tricks: ['rhyme', 'spoon'],
    intro: "I am the Count, I rule the dark! I also count. One bat! Two bat! ...Bark?", win: "Your neck looks nice, your blood is rich! Now lie down in that handy ditch!", lose: "Is that the sun? Oh dear. Oh bat. I really should have brought a h-" },
  miss: { name: 'Miss Connection', job: 'Late for this fight', poise: 8, jabs: ['delayed', 'puff', 'village'], knows: ['delayed', 'puff', 'mother', 'toilet', 'sea', 'burnt', 'crabs'], tricks: ['weld', 'rhyme'],
    intro: "Can't stop! Well, I can. I have. Eleven minutes ago, that's the PROBLEM.", win: "I've WON! I've never been on time for that before!", lose: "Is that my train? That's my train! THAT'S MY TRAIN!" },
  justin: { name: 'Justin Case', job: 'Packed for every occasion', poise: 9, jabs: ['bags', 'gap', 'trousers'], knows: ['bags', 'gap', 'trousers', 'soap', 'crumbs', 'escape', 'organ'], tricks: ['weld', 'spoon'],
    intro: "I've got a spare hat, a spare sock and a spare badger. Just in case.", win: "I packed a victory speech. It's under the badger.", lose: "I packed for everything but THIS! Close the lid! CLOSE THE LID!" },
  carrie: { name: 'Carrie Onn', job: 'Two bags maximum. Technically', poise: 9, jabs: ['smelt', 'bags', 'armpits'], knows: ['smelt', 'armpits', 'crack', 'poop', 'two', 'onion', 'village'], tricks: ['weld'],
    intro: "Ooh, matron! It'll fit in the overhead, love. Just give it a good SHOVE.", win: "You've got a lot of emotional baggage, dear. That'll be forty quid.", lose: "Nobody sneeze. Nobody even... ah... aah..." },
  loco: { name: 'Loco Motive', job: 'A train, and a reason', boss: true, poise: 14, jabs: ['bags', 'puff', 'delayed', 'smelt', 'gap', 'organ', 'village'], knows: ['bags', 'delayed', 'gap', 'soap', 'crumbs', 'sea', 'crabs', 'crack'], tricks: ['weld', 'rhyme', 'spoon'],
    intro: "WOO WOO! Why am I like this? Nobody asked! That's my MOTIVE!", win: "You've reached your final destination. Please take all your belongings, and your teeth.", lose: "I've lost my train of thought! I've got TOO MUCH STEAM! I'm going to BL-" },
};
// Beat the boss and you win a skill (see tricks.js) and the road to the next area. talk: the prize-giving.
export const AREAS = [
  { id: 'harbour', name: 'Groan Harbour', foes: ['anne', 'bill', 'marina', 'obvious'], skill: 'spoon', talk: [
    ['foe', "You win my greatest treasure. It is a spoon."], ['you', "What does it do?"], ['foe', "Soup."],
    ['foe', "Also spoonerisms. You swap the starts of two words, and people get upset. It uses ink. Cutlery Row is that way. I would point, but I am holding a sign."]] },
  { id: 'kitchen', name: 'Cutlery Row', foes: ['al', 'barbie', 'sue', 'ladle'], skill: 'rhyme', talk: [
    ['foe', "Glub. You have bested me. Take my rhyming dictionary. It is only slightly soup."], ['you', "What rhymes with 'soup'?"], ['foe', "Poop."], ['you', "I'll take it."],
    ['foe', "Then climb Mount Rhymemore, and finish their verses before they finish YOU!"]] },
  { id: 'mountain', name: 'Mount Rhymemore', foes: ['barry', 'viola', 'otto', 'rhymula'], skill: 'weld', talk: [
    ['foe', "You win! I'm beat! My rhymes are done! Now shut the blinds, I hate the sun!"], ['you', "You're still doing it."], ['foe', "I can't switch off! It's quite a curse! My wife has left! She's living... with a dentist."],
    ['foe', "Take this suitcase. It's a portmanteau: it holds two words squashed into one. The train to Lord Literal goes from the Junction."]] },
  { id: 'station', name: 'Portmanteau Junction', foes: ['miss', 'justin', 'carrie', 'loco'] },
];
