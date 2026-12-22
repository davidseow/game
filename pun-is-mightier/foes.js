// Who you argue with. jabs: what they throw at you. knows: the comebacks they can answer you with (and so teach you).
export const FOES = {
  anne: { name: 'Anne Chovy', job: 'Fishwife', poise: 3, jabs: ['point', 'hook', 'crab'], knows: ['point', 'hook', 'crab', 'cream'],
    intro: "Move along, ink-stain. I'm only here for the halibut.", win: "Off you swim. You've been battered.", lose: "Out-classed! I feel such a pilchard." },
  bill: { name: 'Bill Ow', job: 'Sailor', poise: 3, jabs: ['park', 'out', 'washed'], knows: ['park', 'out', 'washed', 'point'],
    intro: "I'm all at sea, and I'm still sharper than you.", win: "Anchors away! And by anchors, I mean you.", lose: "Well, shiver me timbres. That was my best voice, too." },
  marina: { name: 'Marina Trench', job: 'Smuggler', poise: 3, jabs: ['cream', 'mirror', 'park', 'hook'], knows: ['cream', 'mirror', 'crab', 'out'],
    intro: "You never saw me. I'm deep, dark and mostly coat.", win: "You're out of your depth, darling.", lose: "I've hit rock bottom. It's rather roomy down here." },
  obvious: { name: 'Captain Obvious', job: 'Harbour master', boss: true, poise: 4, jabs: ['point', 'hook', 'park', 'crab', 'out', 'washed', 'cream', 'mirror'], knows: ['point', 'park', 'washed', 'mirror'],
    intro: "This is a harbour. You are a person. We are about to fight.", win: "You have lost. I can tell, because I have won.", lose: "I appear to have been defeated. It is wet down here. That is the sea." },
};
export const AREAS = [{ id: 'harbour', name: 'Groan Harbour', foes: ['anne', 'bill', 'marina', 'obvious'] }];
