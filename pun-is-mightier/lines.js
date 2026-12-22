// The jokes. Each comeback answers two lines: the everyday jab you can learn, and the one a boss springs on you.
// House style: short, rude, daft, and the punchline goes last.
export const LINES = {
  crabs:    { jab: "I'll have you know I'm quite a catch!", boss: "I am very hard to get rid of!", back: "So are crabs." },
  trousers: { jab: "I'll have your guts for garters!", boss: "I am going to kick you. With my leg!", back: "With those legs? Stick to trousers." },
  bottom:   { jab: "I've scraped nicer things than you off my bottom!", boss: "I have just sat on a lobster!", back: "That's the most action your bottom's had in years." },
  poop:     { jab: "I've left my mark on this poop deck!", boss: "This brown bit here is the poop deck!", back: "Next time, use a toilet." },
  wind:     { jab: "Smell that? There's a storm coming!", boss: "There is a strong wind behind me!", back: "That's not the weather. That's your lunch." },
  sea:      { jab: "I've spent thirty years at sea!", boss: "That is the sea. I am often at sea!", back: "At C? Your teacher told me it was a D." },
  two:      { jab: "I've got two words for you, and the second one's 'off'!", boss: "Boat. Water!", back: "Careful. That's half your vocabulary." },
  escape:   { jab: "My face launched a thousand ships!", boss: "When I took my boots off, everyone ran outside!", back: "They were escaping." },
  // Cutlery Row
  toilet:   { jab: "You'll never forget my cooking!", boss: "Thou shalt never forget this night!", back: "Neither will my toilet." },
  burnt:    { jab: "I'm the hottest chef in town!", boss: "There is fire in these very fingers!", back: "That explains the burnt sausages." },
  crumbs:   { jab: "My family are the upper crust round here!", boss: "My army stands ten thousand strong, and well paid!", back: "A load of old crumbs, held together with dough." },
  onion:    { jab: "I make grown men weep!", boss: "I have many hidden layers!", back: "So does an onion, and it smells better." },
  crack:    { jab: "Feast your eyes on my buns!", boss: "Behold the ancient hall of my ancestors!", back: "Big, old, and there's a crack down the middle." },
  // Mount Rhymemore
  mother:   { jab: "I've got my mother's singing voice!", boss: "I drank the blood of an opera singer!", back: "Give it back. She sounds awful without it." },
  village:  { jab: "My songs always move people!", boss: "My very shadow makes the peasants run!", back: "Yes. As far as the next village, I heard." },
  soap:     { jab: "I sing in the bath every night!", boss: "I sleep in a box of old dirt every night!", back: "Have you tried it with soap?" },
  armpits:  { jab: "My fans faint when I take off my shirt!", boss: "My victims swoon when I lift my cape!", back: "That'll be the armpits." },
  organ:    { jab: "Everybody's talking about my enormous organ!", boss: "I keep a gigantic organ in my crypt!", back: "And nobody wants to hear you play with it." },
  // Portmanteau Junction
  bags:     { jab: "I'll send you packing!", boss: "ALL luggage must go in the proper compartment!", back: "I'll use the bags under your eyes." },
  puff:     { jab: "I'm the fastest thing on this platform!", boss: "I think I can! I think I can!", back: "You're out of breath just saying it." },
  delayed:  { jab: "My big moment is coming!", boss: "VICTORY is now approaching platform two!", back: "Let me guess. It's delayed." },
  smelt:    { jab: "People leave the carriage when I sit down!", boss: "I let off steam at EVERY station!", back: "I know. We all smelt it." },
  gap:      { jab: "Mind who you're talking to!", boss: "MIND THE GAP!", back: "Which one? The one between your ears?" },
  // Castle Literal
  lips:     { jab: "I can read you like a book!", boss: "I read the entire rule book aloud every night!", back: "Do your lips get tired?" },
  smell:    { jab: "Nobody gets past ME!", boss: "This corridor is two metres wide, and I am standing in it!", back: "It's mostly the smell they can't get past." },
  guts:     { jab: "You haven't got the guts!", boss: "I contain seven metres of intestines!", back: "You've got enough for both of us." },
};
/** What you can say when you have nothing. None of these ever works, but the foe always has a reaction. */
export const LAME = [
  ["Your mum's a harbour.", "...She IS very welcoming."], ["I need a wee.", "There's a whole sea there. Off you pop."],
  ["I once ate a candle.", "And you're still not very bright."], ["Can I ask a friend?", "Have you got one?"],
  ["Moo.", "...Bless you."], ["You've got lovely eyes.", "Oh! That's so kind. Now I feel awful about this."],
  ["No, YOU'RE a pen.", "You're HOLDING the pen."], ["Do you smell toast?", "That's you, thinking."],
  ["My tummy hurts.", "That's the guilt."], ["Your hat's on fire.", "It is NOT. ...Is it?"], ["I'm telling Miss.", "Miss is on MY side."], ["Knock knock.", "No. Absolutely not."],
  ["I've forgotten my line.", "It's 'Ow'. Say 'Ow'."], ["You look like a... a... chair.", "Thank you. I've been working out."], ["Is it lunchtime?", "It's bedtime, for you."], ["What's the Wi-Fi here?", "The what? The WHY-fye?"],
  ["I've got a big brother.", "I know. We go bowling."], ["Pull my finger.", "I fell for that at my own wedding."], ["This is my first day.", "It shows. It's also your last."], ["Parp.", "...Was that a word, or an event?"],
  ["I know you are, but what am I?", "Losing."], ["Look! A distraction!", "Where? ...Oh, very good. No."],
].map(([text, react]) => ({ text, react }));
/** What a foe says when you use a real comeback on the wrong insult. */
export const WRONG = ["That's a good line. Shame about the question.", "Was that meant for somebody else?", "You just read that off your hand.", "I don't think you were listening. Were you listening?", "Wrong pocket, love. Try the other joke.", "I'll wait while you read the instructions.", "That would have been brilliant. Yesterday. To someone else.", "Swing, and a miss. And a small trip."];
/** What a foe says when your jab has no answer. */
export const FLUBS = ["I'm not crying. I'm leaking.", "I had a comeback. I think I've sat on it.", "Right, I'm telling my mum. And she BITES.", "Ow. Right in the feelings.", "You can't say that! There are gulls present!", "I'll think of something in the bath tonight, and you'll be SORRY.", "That's not even... who TOLD you that?", "My therapist is going to need a bigger notepad.", "I'd be furious if I weren't so impressed.", "Hey! That was private!", "Do you kiss your quill with that mouth?"];
/** Shouted from the front row. good: when Paige lands one. bad: when she doesn't. */
export const HECKLES = {
  good: ["OOOOH!", "That'll sting in the morning!", "Put THAT on a mug!", "I came for the opera, but this is better!", "Somebody fetch some cream for that burn!", "BRAVO! Also, UGH!", "My nan told that one!", "I just spat out my pie!", "Write that down, Derek!", "Terrible! MORE!"],
  bad: ["Get off!", "I want my turnip back!", "My DOG'S funnier!", "Boo! Do the one about the crabs!", "I've had funnier rashes!", "Is it the interval yet?", "Derek, get your coat!", "Has she started yet?", "I paid a whole goat for this!"],
};
/** Derek is not part of the show. */
export const DEREK = ["Is this the toilet?", "'Scuse me. Pardon. 'Scuse me.", "Don't mind me. Dropped a turnip.", "Is it finished? Oh. Oh, no, carry on.", "Margaret? MARGARET? Not Margaret.", "They said the toilet was through here.", "Ooh, it's bigger from this side.", "Has anybody seen a small, angry goat?", "I'm with the band. What band? Exactly.", "It wasn't the toilet. Don't go in there."];
