// Everything the cow says, and the names farmers can pick.
export const NAMES = ['Sir Loin', 'Patty Melt', 'Moo-dini', 'Skim Reaper', 'Butter Cup', 'Moo-chacho', 'Dairy Godmother', 'T. Bone', 'Curd Nerd', 'Holy Cow', 'Moo-na Lisa', 'Chuck Roast', 'Cud-dles', 'Whey Jay', 'Steer Crazy', 'Al Dairy', 'Cow-ard', 'Milk Dud', 'Brisket Jones', 'Heifer Clue', 'Moo Lagoon', 'Lacto Fierce', 'Bull Boy', 'Cream Puff', 'Angus Beef', 'Cattle Lina', 'Ghee Whiz', 'Udder Fool'];
export const LINES = {
  lobby: ['Warm your hands first.', 'I charge by the thumb.', 'Get a grip. A gentle one.', 'I’ve herd all about you lot.'],
  good: ['Ooh. You’ve done this before.', 'Now that’s dairy good.', 'You’re really milking it.', 'Smooth. Like butter.', 'I’m udderly impressed.', 'I’m on a roll. A cheese roll.'],
  all: ['MOO-NISON!', 'What a herd!', 'Perfect har-moo-ny!', 'Tit for tat!'],
  slip: ['Somebody has cold hands.', 'Who’s the butter fingers?', 'That’s not a doorbell.', 'Ow. Who was that?', 'Somebody owes me dinner.', 'Are you even looking?'],
  cross: ['I’ve had better from a machine.', 'I’m not in the moo-d for this.', 'You’re skating on thin milk.', 'My hoof is getting itchy.', 'I’ve got a boot with your name on.'],
  fury: ['LAST WARNING. HOOF INCOMING.', 'I WILL KICK THE BUCKET.', 'HAVE A COW? I AM THE COW.'],
  swish: ['Oops. Tail.', 'Fly. Don’t mind me.', 'Swish you were here.'],
  last: ['This is the last straw.', 'Two farmers. One big cheese.', 'It’s butter or worse now.'],
  heckle: ['Boo! Moo! Boo!', 'I was robbed!', 'My nan milks faster!', 'Moo-ve over!', 'Ref!'],
};
/** Said when nobody at the bottom got any milk, so she picks one by luck. */
export const BLIND = ['Dead heat at 0%! Eeny, meeny, miney, MOO…', 'Dead heat at 0%! I’ll shut my eyes and kick.', 'Dead heat at 0%! You’re all useless. Lucky dip!'];
/** Said about whoever is kicked out. */
export const OUT = ['is put out to pasture.', 'has been moo-ved on.', 'is past their sell-by date.', 'got the boot. Technically, the hoof.', 'is no longer in the herd.', 'has turned sour.'];
export const WIN = ['Outstanding in their field.', 'The crème de la crème.', 'Legen-dairy.', 'Simply un-brie-lievable.'];
/** Titles for the photo, best first. */
export const PLACES = ['The Big Cheese', 'Second Grater', 'Curd Be Better', 'Out to Pasture'];
export const CAPTIONS = ['Herd Mentality', 'Moo-tual Friends', 'The Dairy Airs', 'Legends of the Pull', 'Past-Your-Eyes Milk Co.', 'In It For the Moo-ney', 'Best Friends For Heifer'];
/** The cow's reviews at the end, by the kind of farmer (see `verdict` in core.js). At least four each, so four of a kind never share a joke. {pulls}, {miss} and {short} become that farmer's own numbers. */
export const REVIEWS = {
  star: { stars: 5, lines: ['Warm hands. Call me.', 'I felt that in all four stomachs.', 'I’ll leave the gate open tonight.', 'My husband’s a bull. He could learn.'] },
  smooth: { stars: 4, lines: ['Lovely. Lost a star for the breathing.', 'Good hands. Shame about the face.', 'I almost put my phone down.', 'Three stomachs out of four agree.'] },
  clumsy: { stars: 3, lines: ['Like a handshake with a wet fish.', 'I’ve had better from a gate.', 'Learnt this from a video, did you?', 'My vet does this with more romance.'] },
  masher: { stars: 2, lines: ['Like being milked by a woodpecker.', '{pulls} pulls. I am now a milkshake.', '{pulls} pulls. I’ve called the police.', 'It’s an udder, not a lift button.'] },
  early: { stars: 2, lines: ['Finished first. Not a compliment.', 'Buy a girl dinner first.', 'Over already? Typical.', 'I blinked and missed it. Lucky me.'] },
  late: { stars: 1, lines: ['I’ve turned to cheese waiting.', 'Slower than my last divorce.', 'My calf grew up and left home.', 'Arrived after the milk did.'] },
  lazy: { stars: 1, lines: ['Rings missed: {miss}. Shame felt: none.', 'I nodded off. You started it.', 'I’ve met livelier scarecrows.', 'Paid by the hour, are we?'] },
  tickle: { stars: 2, lines: ['Tugs: {short}. Milk: just a rumour.', 'Were you ringing for the butler?', 'A fly landed on me. Or was that you?', 'It’s a teat, not a hot stove.'] },
  absent: { stars: 1, lines: ['I shaved my legs for this.', 'Didn’t touch me. Rude.', 'We never met. One star.', 'Left me on read. And on hay.'] },
};
