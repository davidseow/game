// What the villagers say. Each climb they ask one question; you reply kindly, cheekily or bluntly. Each of them loves one way of talking and cannot stand another.
import * as H from './hero.js'; import { MERCHANTS, WAY } from './data.js';
export const STYLE = { hob: ['blunt', 'cheeky'], dolores: ['cheeky', 'kind'], bless: ['kind', 'blunt'], slick: ['cheeky', 'blunt'], pavlova: ['kind', 'cheeky'] }; // loves, hates
// Questions: [what they say, [kind, their answer], [cheeky, their answer], [blunt, their answer]]. Their face follows from whether they like the style.
const ASK = {
  hob: [
    ['I made this axe in one night. Be honest. What do you think?', ['It is lovely, Hob. Really.', 'Lovely is for curtains. But thanks.'], ['Did you use your eyes?', 'I used a hammer. I still have it.'], ['The handle is too short.', 'HA! It is! Finally, somebody who looks!']],
    ['They say you stole a scone. Did you?', ['I would rather talk about you.', 'Hm. Dodging. But politely.'], ['Define “stole”. Define “scone”.', 'Define “get out”.'], ['Yes. It had raisins. I regret it.', 'An honest thief! Sit down. You are all right.']],
    ['My nephew wants to be a poet. What do I tell him?', ['That you are proud of him.', 'Aye. Maybe. Do not tell anyone I said so.'], ['Tell him iron rhymes with lion.', 'It does not. I checked. It took all day.'], ['Tell him poets do not get paid.', 'That is what I said! Word for word!']],
    ['A customer said my swords are boring. Well?', ['They have quiet charm.', 'Quiet charm. Hm. I will think about that.'], ['They put foes to sleep. Forever.', 'Is that a joke? Blink twice if it is a joke.'], ['They are boring. They also work.', 'Boring and they WORK! I am putting that on the sign!']],
  ],
  dolores: [
    ['I have buried three husbands. Any questions?', ['I am so sorry for your loss.', 'Do not. I had just stopped feeling things.'], ['Were they dead at the time?', 'Ha! Two of them. Oh, I like you.'], ['How did they die?', 'Slowly. In armour I told them was too small.']],
    ['How do I look today?', ['Radiant, as always.', 'Flattery. My second husband flattered me. Once.'], ['Like someone who owns a shovel.', 'Two shovels, darling. One is for best.'], ['Tired.', 'I am. Everybody lies but you and the mirror.']],
    ['Somebody has been leaving flowers at my door.', ['How sweet! Who could it be?', 'Sweet is what people are just before they want something.'], ['Are they for you or for the last guest?', 'Ha! I did check for a name. Habit.'], ['Maybe they want a discount.', 'Then they will get thorns and full price.']],
    ['Do you think I hold grudges?', ['You? Never!', 'I shall remember you said that. With the date.'], ['Only the way a bank holds money.', 'With interest! Very good. Very, very good.'], ['Yes.', 'Correct. Since 1974. What did you want?']],
  ],
  bless: [
    ['You have been up that mountain again. Did you eat?', ['I saved my appetite for your soup.', 'Oh, come here! Two bowls. No, three!'], ['I ate a mushroom. It was rude to me.', 'Was it the purple one? It is always rude.'], ['That is none of your business.', 'Oh. Well. I only asked, love.']],
    ['My cat has gone missing. He is called Steve.', ['I will look for Steve on my climb.', 'You would do that? For Steve? You good soul.'], ['Has he tried being less missing?', 'He was never one for advice, bless him.'], ['Cats leave. That is what cats do.', 'Steve LEFT me? Is that what you are saying?']],
    ['Do you think people can change?', ['I think everyone deserves another go.', 'So do I, my love. Two goes, even. Not three.'], ['I change my socks. Some weeks.', 'Start there, dear. Please do start there.'], ['No.', 'That is the saddest little word I ever heard.']],
    ['I made you a scarf. It has come out a bit long.', ['I will never take it off.', 'It does trail behind you so nicely!'], ['Is it a scarf or a road?', 'It can be both, cheeky. Mind the puddles.'], ['It catches on things.', 'I was up four nights with that scarf.']],
  ],
  slick: [
    ['This ring belonged to a king. Interested?', ['What a wonderful piece of history.', 'Yes! History! That is the word I needed.'], ['Does the king know that?', 'Ha! He will when he counts his fingers.'], ['It says “Made in a hurry” inside.', 'That is… Latin. Move along.']],
    ['I am thinking of becoming honest. Thoughts?', ['I believe in you, Rick.', 'Do you? Awful. Now I feel watched.'], ['Who would you cheat to get there?', 'Myself! I have already started! You get me!'], ['You would starve.', 'Cruel. True, but there was no need to say it.']],
    ['Lend me ten gold. I am good for it.', ['If I had it, it would be yours.', 'So kind. So useless, but so kind.'], ['I was about to ask YOU for twenty.', 'A professional! Put it there. Mind the watch.'], ['No.', 'You have not even heard about the boat!']],
    ['What is your secret? You always come back alive.', ['Luck, and good friends.', 'Friends. I knew one once. Sold him.'], ['I owe the mountain money.', 'Ha! It cannot afford to let you go! Genius!'], ['I practise.', 'Practise. Ugh. I came out in a rash just then.']],
  ],
  pavlova: [
    ['My crystal ball shows a tall, dark stranger. Is it you?', ['I hope so. I would be honoured.', 'Oh! Darling! The ball is BLUSHING!'], ['Turn it round. That is a wardrobe.', 'It is NOT a wardrobe! It has… handles. Hm.'], ['That is your own reflection.', 'Then I am mysterious even to myself.']],
    ['I danced for the Duke, you know. He wept.', ['I wish I had been there.', 'You are there now, darling. Close your eyes!'], ['Were you standing on his foot?', 'The dance was CALLED “Standing on the Duke”.'], ['Why did you stop?', 'The knees, darling. The knees stopped me.']],
    ['Every day at four I ring this bell and eat a cake.', ['Then four is the best hour of the day.', 'You understand! Nobody understands!'], ['What happens if I ring it at three?', 'DO NOT. I have only the one dress.'], ['That is just a habit.', 'Everything is a habit, darling. Even you.']],
    ['Is my hair too much?', ['It is exactly enough.', 'Oh, you angel. Take a cherry. Not that one.'], ['It is at least two desserts.', 'It took NINE EGGS and you make a joke.'], ['Yes.', 'Good. Too much is where I begin.']],
  ],
};
// Things you can always ask. Each about-me line is a fair clue to how they trade.
const ME = {
  hob: [['think', 'I write it all down. You are straight with me, I am straight with you, next time round. You are crooked… well. I can be crooked too.']], dolores: [['sly', 'I am kind to everyone, darling. Until the first lie. I have never needed to hear a second.']],
  bless: [['happy', 'Everybody has a bad day, love. I let the first one go by. But twice in a row is not a bad day. That is a habit.']], slick: [['sly', 'Me? Honest as the day is long. And it gets dark so early here.']], pavlova: [['happy', 'If a thing went well, darling, I do it again. If it went badly, I do the other thing. That is my whole life story!']],
};
const GOSSIP = {
  hob: [['calm', 'At the auction I bid what a thing is worth to me. Shout all you like. It changes nothing.'], ['think', 'Slick? I have never seen him deal fairly. Not once. And I have been watching since the spring.'], ['calm', 'Bless is soft. You could trick her once and she would still feed you. I would not try it twice.']], dolores: [['angry', 'Somebody tried to frighten me off at the auction once. I paid double, out of spite. Lovely hat.'], ['sly', 'Hob is a mirror, darling. Smile at it and it smiles. Spit at it, and bring a towel.'], ['angry', 'Slick sold me a “live” goldfish. Ask me how that ended.']],
  bless: [['happy', 'I do like an auction, love. But if somebody shouts a big number I come over all funny and sit down.'], ['sad', 'Poor Dolores. One lie and she never forgets. I did hear she has a soft spot for flowers, though.'], ['think', 'Madame Pavlova does whatever worked for her last time. Like my cat with the butter.']], slick: [['sly', 'If you ever see me grinning at an auction, I am having a wonderful time. Obviously.'], ['sly', 'Auntie Bless forgives you. The first time. Do not ask how I know about the second.'], ['think', 'Hob copies you. I cheated him, he cheated me, and we have been at it for years. It is almost a friendship.']],
  pavlova: [['think', 'When the bidding leaps, darling, so does my heart. Sometimes up, sometimes out of the window.'], ['shock', 'Dolores still will not greet the postman. One wrong letter, in 1981!'], ['sly', 'Slick? Darling, a shark does not stop to think about it. It simply bites.']],
};
const ROAD = { bailiff: 'The Bailiff leaps, then lands hard. Be somewhere else when he comes down, then hit him.', mole: 'The Digger goes under. Watch the dirt move, and jump when it stops.', clock: 'The one in the Keep fires to a beat. Learn the beat and walk between the shots.', cold: 'Cold Case charges. Jump over, and hit the back end.', prosecutor: 'The Prosecutor rains fire, but there is always a gap. Find the gap first.', judge: 'The Judge does a bit of everything. Watch the gavel, not the wig.', manager: 'You beat the JUDGE! But there is a door behind the bench, and it goes up. The one in the clouds appears behind you. Listen for the pop.', godmother: 'She pulls you in with the wind. Run the other way, and keep your hat on.', tiger: 'The Paper Tiger sends papers high and low. Jump the low ones. Stand still for the high ones.', warden: 'The Warden has two heads and they argue. Hit it while they do.', bill: 'The Final Bill sends waves from both walls. Jump each one. Do not tip.', done: 'You paid the bill! There is nothing left up there but the view.' };
const S = () => H.S; export const warmth = k => S().warm?.[k] || 0, TOP = 9, nextGift = k => [3, 6, 9][S().gifts?.[k] || 0];
export const asked = k => S().chat?.[k] === S().day;
const pickBy = (L, k) => L[(S().day + k.length) % L.length];
/** Today's question, with the three replies in a fresh order. */
export function question(k) { const Q = ASK[k][(S().asks?.[k] || 0) % ASK[k].length], [love, hate] = STYLE[k]; const r = ['kind', 'cheeky', 'blunt'].map((style, i) => ({ style, say: Q[i + 1][0], back: Q[i + 1][1], like: style === love ? 1 : style === hate ? -1 : 0 })), n = (S().day * 5 + k.length) % 3; return { say: Q[0], replies: [...r.slice(n), ...r.slice(0, n)] }; }
/** Say it. Their face tells you how it went. Friends give presents at 3, 6 and 9 hearts. */
export function reply(k, r) {
  const s = S(); (s.warm ||= {})[k] = Math.max(0, Math.min(TOP, warmth(k) + r.like)); (s.chat ||= {})[k] = s.day; (s.asks ||= {})[k] = (s.asks[k] || 0) + 1; let gift = null;
  if (warmth(k) >= (nextGift(k) || 99)) { const n = (s.gifts ||= {})[k] = (s.gifts[k] || 0) + 1, M = MERCHANTS[k]; if (M.sells[0] === 'brew' || s.stash.length >= H.STASH) { s.ore += n * 12; gift = { ore: n * 12 }; } else { const it = H.makeItem(s.lv + 1, { s: M.sells[(s.day + n) % M.sells.length], r: n + 1, c: s.gear.weapon?.c }); s.stash.push(it); gift = { it }; } }
  return { mood: r.like > 0 ? 'happy' : r.like < 0 ? (k === 'bless' ? 'sad' : 'angry') : 'think', gift };
}
export const about = k => pickBy(ME[k], k), gossip = k => pickBy(GOSSIP[k], k), road = () => { const g = H.nextGoal(); return ['calm', `${WAY[g] || ''} ${ROAD[g] || ROAD.done}`.trim()]; };
/** How they look as you walk up: the last deal and your friendship both show. The shark smiles whatever happens. */
export function greeting(k) {
  const last = S().deals[k]?.at(-1), M = MERCHANTS[k], hi = M.hi[S().day % M.hi.length].replace(/[“”]/g, ''); if (k === 'slick') return ['sly', hi];
  if (k === 'dolores' && S().deals[k]?.some(d => d[0] === 'C')) return ['angry', 'You. I know exactly what you did.']; if (last === 'CF') return k === 'bless' ? ['sad', 'You had your fingers crossed last time, love. I saw.'] : ['angry', 'I counted it after you left. I always count.'];
  if (last === 'FC') return ['sly', 'Back again? No hard feelings about last time?']; if (last === 'CC') return ['think', 'Well. Here we are again, the two of us.']; return [warmth(k) >= 3 ? 'happy' : 'calm', warmth(k) >= 6 ? 'My favourite criminal! Come in, come in!' : hi];
}
export const AFTER = { // their face once both hands are on the table
  FF: { hob: ['happy', 'Fair and square. Good.'], dolores: ['happy', 'A pleasure, darling. An honest one.'], bless: ['happy', 'There! Isn’t that nicer for everybody?'], slick: ['shock', 'I was… fair? I need to sit down.'], pavlova: ['happy', 'A fair deal! I shall remember how this felt!'] },
  CF: { hob: ['angry', 'Crossed fingers? That goes in the ledger.'], dolores: ['angry', 'Oh, darling. That was the only lie you get.'], bless: ['sad', 'Oh, love. I shall pretend I did not see that.'], slick: ['shock', 'You cheated ME? I am almost proud.'], pavlova: ['shock', 'Betrayed! In my good shoes!'] },
  FC: { hob: ['sly', 'You had this coming since last time.'], dolores: ['sly', 'Did that hurt? Good. Now we are still not even.'], bless: ['think', 'Fool me twice, love. I do have bills.'], slick: ['happy', 'Lovely doing business! No refunds!'], pavlova: ['sly', 'It worked last time, darling. So, again!'] },
  CC: { hob: ['think', 'Both crooked. We deserve each other.'], dolores: ['angry', 'I expected nothing, and you delivered it.'], bless: ['sad', 'Look at the pair of us. Shameful.'], slick: ['sly', 'Ha! Two sets of crossed fingers. Respect.'], pavlova: ['think', 'We both lose? No, no. Next time I change!'] },
};

// --- other convicts, met on the mountain by a chest neither of you can open alone ---
export const CONS = { robin: { name: 'Robin Banks' }, justin: { name: 'Justin Case' }, faye: { name: 'Faye Kname' } };
const MEET = {
  robin: ['Two locks, two thieves. We open it together. Then we see who is quicker.', 'I did four banks and a bakery. What are you in for?'], justin: ['I brought a helmet. For the chest. And for afterwards, in case you hit me.', 'I asked about you. People talk, up here.'], faye: ['Hello. I am a completely different person from last time.', 'Do not look at the moustache. The moustache is real.'],
};
const VOW = { robin: 'Split it, course I will. On my mother’s life. She is in here too.', justin: 'I will split. Probably. I wrote it down. Is that a crossed finger?', faye: 'I would never steal from you. My name is on it. Well, a name is.' };
const END = {
  PP: { robin: ['shock', 'You… split it? Nobody ever splits it. I feel strange.'], justin: ['happy', 'We both did it! I can take the helmet off! I will not, though.'], faye: ['happy', 'Half each. I shall tell people about you. Several of me will.'] }, SP: { robin: ['angry', 'I was being NICE! That was my one nice thing this year!'], justin: ['sad', 'I knew it. I knew it. Why did I not listen to the helmet?'], faye: ['shock', 'You robbed me! And I was wearing my good moustache!'] },
  PS: { robin: ['happy', 'Ha! All mine! Nothing personal. Well. A bit personal.'], justin: ['sly', 'Sorry. Better safe than sorry. So, sorry.'], faye: ['sly', 'If anyone asks, it was somebody else. It usually is.'] }, SS: { robin: ['sly', 'Both grabbed it. Both broke it. Beautiful work, colleague.'], justin: ['think', 'I assumed the worst, and the worst was both of us.'], faye: ['think', 'Well. Now it is a box of bits. We could each have half the bits.'] },
};
/** Their face gives them away three times in four. A thief looks sly; an honest one looks calm. */
export const tell = plan => (Math.random() < .75) === (plan === 'S') ? 'sly' : 'calm';
export const meetLine = (k, n) => MEET[k][n % 2], vow = k => VOW[k], ending = (r, k) => END[r][k];

// --- how do you plead? Each boss asks before the fight, and your answer changes it. ---
export const PLEAS = { guilty: { atk: .85, gold: .5 }, not: { atk: 1, gold: 1 }, rude: { atk: 1.2, gold: 2 } };
// What they say; your rude reply; then how they take guilty, not guilty and rude.
export const TRIAL = {
  bailiff: ['sly', 'You are in contempt. And in my woods. How do you plead?', 'Who is a good boy, then?', ['happy', 'Guilty! Good. I will only bite you a little.'], ['think', 'They all say that. Then they all run. I like the running.'], ['angry', 'I am NOT a… I am. But that is BESIDE THE POINT.']],
  mole: ['sly', 'I have dug up EVERYTHING about you. How do you plead?', 'You have something on your face. It is dirt. All of it.', ['happy', 'A clean breast! Rare, down here. I shall dig you a shallow one.'], ['think', 'Not guilty? Then why did I find crumbs at nine metres?'], ['angry', 'This is PROFESSIONAL dirt! It has DEPTH!']],
  clock: ['think', 'You are late. Everyone is late. Forever. How do you plead?', 'Your moustache says twenty past eight.', ['happy', 'Punctual with the truth, at least. I shall be brief.'], ['angry', 'Denied. Also, overdue. I shall fine you by the second.'], ['shock', 'It is a quarter to FOUR! How DARE you! Oh no. Is it?']],
  cold: ['calm', 'This case was closed. So is the exit. How do you plead?', 'You have been sitting on this case. I can see the dent.', ['sad', 'Guilty. After forty thousand years, somebody finally said it.'], ['think', 'Not guilty. Hm. I never forget. I wish I could.'], ['angry', 'It is WOOL. It is ALL WOOL.']],
  prosecutor: ['angry', 'I put it to you that you are ON FIRE. How do you plead?', 'Speak for yourself, matchstick.', ['sly', 'A confession! Then I need only toast you lightly.'], ['angry', 'LIES! My head is a burning bush of EVIDENCE!'], ['shock', 'MATCHST… I am a CANDLE of JUSTICE!']],
  judge: ['think', 'So. One scone, with raisins. Mine. How do you plead?', 'It was dry, your honour.', ['sad', 'Guilty. You could have just asked. I would have said no.'], ['angry', 'You have CRUMBS on your SCARF. They have been there for SIX LANDS.'], ['shock', 'DRY? I baked that scone MYSELF! Order! ORDER!']],
  manager: ['happy', 'So glad we could find a slot for this. How do you plead?', 'Could this fight have been an email?', ['happy', 'I love the ownership! I shall reflect that in your bruises.'], ['think', 'Noted. Let us circle back to that, at speed.'], ['shock', 'An EMAIL? I have a SLIDE DECK! I have TWO!']],
  godmother: ['happy', 'You shall go to the ball, dear! But first: how do you plead?', 'Your wand is an umbrella.', ['sad', 'Oh, you poor damp thing. I shall only rain on you a little.'], ['think', 'Not guilty? Then whose sock is this? It fits you perfectly.'], ['angry', 'It is a WAND that is ALSO an umbrella! It is called VERSATILITY!']],
  tiger: ['angry', 'Fear me. In triplicate. Sign here, here and here. How do you plead?', 'I could fold you into a hat.', ['happy', 'A clean form! No crossings out! I may not even bite.'], ['think', 'Not guilty. That is the blue form. This is the pink form. Roar.'], ['shock', 'A HAT? I am a SWAN at the very LEAST!']],
  warden: ['calm', 'We are in two minds about you. How do you plead?', 'Which one of you is the spare?', ['happy', 'Guilty, he says! See? I TOLD you. Pay up.'], ['angry', 'Innocent? Half of us believes you. This is the other half.'], ['shock', 'The SPARE? He is the… no, YOU are the… we will settle this LATER.']],
  bill: ['sly', 'Welcome to the very top. I have added it all up. How do you plead?', 'I only had the scone.', ['happy', 'How refreshing! Service is, of course, not included.'], ['think', 'Sixty-six days, eleven lands, one scone. It all goes on the bill.'], ['angry', 'The SCONE is TWELVE THOUSAND GOLD! It has a VIEW!']],
};
