// The last duel's last act. Lord Literal takes everything literally, so figures of speech are the only thing that hurts him.
// Wrong choices are safe: he just takes them literally, which is worse.
import { say, choose, note, wait } from './duel-view.js';
import { literal, dance } from './moves.js';
import { mood } from './sound.js';
const ROUNDS = [
  { says: "You have run out of insults. Your words cannot hurt me. They have no arms.", right: 'Oh, put a sock in it!', act: 'sock', after: "Mmf. Mmmf mmf MMMF.",
    wrong: { 'Shut your mouth!': "It IS shut. In between the words.", "You're an idiot!": "I have a certificate that says otherwise. It is laminated." } },
  { says: "I have removed the sock. It was Tuesday's. I am now 'annoyed'.", right: 'Go on, hit the roof!', act: 'roof', after: "Ow. The roof hit back.",
    wrong: { 'Are you cross?': "No. I am more of a rectangle.", 'Calm down!': "I am on the ground floor. This is as down as it goes." } },
  { says: "This changes nothing. I still have a perfectly sound mind.", right: "You've lost your marbles!", act: 'marbles', after: "My marbles! I had them in a BAG! They were in ORDER!",
    wrong: { "You're bonkers!": "I am Lord Literal. Mr Bonkers lives next door.", "You're being silly!": "I am being Lord Literal. Silly is on Thursdays." } },
  { says: "Enough. This is my castle, and I shall never leave it. I am standing in it.", right: 'Oh, take a hike!', act: 'hike', after: "A hike? ...I DO own boots. Goodbye.",
    wrong: { 'Go away!': "I have looked for 'Away' on the map. It is not there.", 'Get out of here!': "Out of 'here'? Wherever I go, I am always here." } },
];
export async function finale() {
  await note("He won't fall for an ordinary insult. Use your Literal Licence!", 2600);
  let loose = 0;
  for (const r of ROUNDS) {
    await say('foe', r.says); const tried = new Set();
    for (;;) {
      const lines = [r.right, ...Object.keys(r.wrong)].filter(x => !tried.has(x)).sort(() => Math.random() - .5);
      const pick = await choose('Say something he will take literally:', lines.map(x => ({ text: x, value: x })));
      await say('you', pick); if (pick === r.right) break;
      tried.add(pick); await say('foe', r.wrong[pick]);
    }
    mood({ loose: ++loose }); // his band starts to swing, against his will
    if (r.act === 'hike') { await say('foe', r.after); await literal(r.act); } else { await literal(r.act); await say('foe', r.after); }
  }
  dance('you'); await wait(1600);
}
export const ENDING = [
  ['foe', "Paige! You did it! Lord Literal is halfway up a mountain. He's sending postcards. They all say 'Postcard'."],
  ['you', "So puns are legal again?"],
  ['foe', "All of them. Even the bad ones."],
  ['you', "ESPECIALLY the bad ones."],
  ['foe', "The whole kingdom's been groaning since breakfast. What will you do now?"],
  ['you', "I thought I'd write it all down in a book. They say it's a real Paige Turner."],
  ['foe', "...I'm going to go and find that lake."],
];
