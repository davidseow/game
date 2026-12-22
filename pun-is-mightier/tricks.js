// The special wordplay you win from bosses. Each kind is a little puzzle that works both ways:
// def: a foe uses it on you, and solving it is your comeback. atk: you spend ink to use it on them.
// ask: the puzzle. right / wrong: the choices. say: what Paige says when she gets it.
export const TRICKS = {
  spoon: {
    name: 'Spoonerism', verb: 'Swap the starts of the words:', foeVerb: "What did they MEAN to say?",
    atk: [
      { ask: 'a well-oiled bicycle', right: 'a well-boiled icicle', wrong: ['a boiled, wet cyclist', 'an oily, wet Michael'], say: "You've got all the charm of a well-boiled icicle!" },
      { ask: 'keen as mustard', right: 'mean as custard', wrong: ['green as a bus yard', 'keen as a mouse turd'], say: "Ooh, scary. You're about as mean as custard!" },
      { ask: 'a bad salad', right: 'a sad ballad', wrong: ['a sad bandage', 'a salad, but bad'], say: "I've seen your face. It's a sad ballad!" },
      { ask: 'a pack of lies', right: 'a lack of pies', wrong: ['a pie of lacks', 'a pack of flies'], say: "I know what's wrong with you. It's a lack of pies!" },
      { ask: 'fighting a liar', right: 'lighting a fire', wrong: ['biting a tyre', 'fighting a lawyer'], say: "I'm not fighting a liar. I'm lighting a fire! Mind your trousers!" },
      { ask: 'a smart fella', right: 'a fart smella', wrong: ['a smelly fart', 'a small fart, Stella'], say: "They told me you were a smart fella. I must have misheard!" },
    ],
    def: [
      { ask: "I'll deal you a blushing crow!", right: 'a crushing blow', wrong: ['a brushing cow', 'a rushing bow'], say: "A crushing blow? No wonder the crow's blushing. It's seen you in the bath!" },
      { ask: 'Behold my belly jeans!', right: 'jelly beans', wrong: ['smelly beans', 'jolly genes'], say: "Jelly beans? Put the belly jeans away. There are children present!" },
      { ask: "I'm off for a nasty tap!", right: 'a tasty nap', wrong: ['a nasty tan', 'a pasty tan'], say: "A tasty nap? Good. You look like you've been awake since birth!" },
      { ask: "I'll break your bunny phone!", right: 'funny bone', wrong: ['phoney bun', 'bony fun'], say: "My funny bone? Yours went missing years ago!" },
      { ask: 'You stink! Go and shake a tower!', right: 'take a shower', wrong: ['shake a flower', 'bake a trowel'], say: "Take a shower? After you. I'll fetch the hose!" },
      { ask: 'Taste my chilled grease!', right: 'grilled cheese', wrong: ['greased child', 'chilled geese'], say: "Grilled cheese? I thought that was your feet!" },
    ],
  },
};
