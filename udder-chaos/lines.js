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
  dark: ['Lights out!', 'Mood lighting, darling.', 'Oh là là. Who’s that?'],
  last: ['This is the last straw.', 'Two farmers. One big cheese.', 'It’s butter or worse now.'],
  heckle: ['Boo! Moo! Boo!', 'I was robbed!', 'My nan milks faster!', 'Moo-ve over!', 'Ref!'],
};
/** Said about whoever is kicked out. */
export const OUT = ['is put out to pasture.', 'has been moo-ved on.', 'is past their sell-by date.', 'got the boot. Technically, the hoof.', 'is no longer in the herd.', 'has turned sour.'];
export const WIN = ['Outstanding in their field.', 'The crème de la crème.', 'Legen-dairy.', 'Simply un-brie-lievable.'];
/** Titles for the photo, best first. */
export const PLACES = ['The Big Cheese', 'Second Grater', 'Curd Be Better', 'Out to Pasture'];
export const CAPTIONS = ['Herd Mentality', 'Moo-tual Friends', 'The Dairy Airs', 'Legends of the Pull', 'Past-Your-Eyes Milk Co.', 'In It For the Moo-ney', 'Best Friends For Heifer'];
/** The cow's reviews at the end, by the kind of farmer (see `verdict` in core.js). At least four each, so four of a kind never share a joke. */
export const REVIEWS = {
  star: { stars: 5, lines: ['Warm hands. Call me.', 'I saw stars. Here are five.', 'I’ve told my mother about you.', 'Finally, a professional.'] },
  smooth: { stars: 4, lines: ['Lovely. Lost a star for the breathing.', 'Good hands. Shame about the face.', 'I’d let you do it again. Tuesday?', 'Very nice. I almost put my phone down.'] },
  clumsy: { stars: 3, lines: ['Like a handshake with a wet fish.', 'Some of it even went in the bowl.', 'I’ve had better from a gate.', 'Tried hard. Very trying.'] },
  masher: { stars: 2, lines: ['Like being milked by a woodpecker.', 'It’s an udder, not a lift button.', 'I am now a milkshake.', 'Is there a fire? Why the rush?'] },
  early: { stars: 2, lines: ['Finished before I’d started. Typical.', 'Always early. Never invited.', 'Buy a girl dinner first.', 'Couldn’t wait. Didn’t wait.'] },
  late: { stars: 1, lines: ['Arrived after the milk did.', 'I’ve turned to cheese waiting.', 'Slower than my last divorce.', 'Still waiting. Send a search party.'] },
  lazy: { stars: 1, lines: ['First day? Or lunch break?', 'I’ve met livelier scarecrows.', 'Pulled once in a blue moo-n.', 'I nodded off. So did you.'] },
  tickle: { stars: 2, lines: ['A tickle. Fetch me a real farmer.', 'Were you ringing for the butler?', 'It’s a teat, not a hot stove.', 'So gentle I thought it was a fly.'] },
  absent: { stars: 1, lines: ['Didn’t touch me. Rude.', 'We never met. One star.', 'I got dressed up for this.', 'Left me on read. And on hay.'] },
};
