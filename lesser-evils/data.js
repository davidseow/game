// Everything you can own, learn or be hit by. No rules here, only numbers and words.

export const HEROES = {
  eve: { name: 'Eve', full: 'Eve Ill', twin: 'nev', line: 'A quick knight. Starts with a faster strike.', main: 0xd8433b, dark: 0x7c1f2c, skin: 0xffcfa6, hair: 0xe8742c, trim: 0xffd75e },
  nev: { name: 'Nev', full: 'Nev Ill', twin: 'eve', line: 'A sturdy mage. Starts with more health.', main: 0x3b63d8, dark: 0x1f2f86, skin: 0xd99a6c, hair: 0x2b2036, trim: 0x8ff0c8 },
  minion: { name: 'Kevin', full: 'Kevin the Goblin', twin: 'eve', line: '', main: 0x8a5a2f, dark: 0x50301a, skin: 0x86c04a, hair: 0x4f7a2a, trim: 0xffd75e },
};

// Every power has two readers: `you` is what you get by taking it, `twin` is what the final boss gets if you leave it.
// `beat` is the hint shown when the twin uses it.
export const POWERS = {
  roll:   { kind: 'active', icon: '🪨', name: 'Roll Call', sap: 25, you: 'Roll through foes. Nothing hurts you while rolling.', twin: 'rolls the length of a lane.', beat: 'Hop to the other lane.' },
  spit:   { kind: 'active', icon: '🔥', name: 'Great Balls', sap: 22, you: 'Throw three fireballs in a fan.', twin: 'throws fireballs down your lane.', beat: 'Strike one to send it back.' },
  pound:  { kind: 'active', icon: '💥', name: 'Ground Rules', sap: 30, you: 'Slam the ground. Waves run both ways, on both lanes.', twin: 'slams, and waves run at you on both lanes.', beat: 'Jump the wave.' },
  spore:  { kind: 'active', icon: '☠️', name: 'Pick Your Poison', sap: 25, you: 'Leave a cloud that poisons foes for a while.', twin: 'fills lanes with poison.', beat: 'Stay out of the cloud. It fades.' },
  bees:   { kind: 'active', icon: '🧚', name: 'Fairy Nuff', sap: 35, you: 'Three fairies fight for you for 10 seconds.', twin: 'sends fairies after you.', beat: 'One strike pops a fairy.' },
  thorn:  { kind: 'active', icon: '🧊', name: 'Ice to Meet You', sap: 28, you: 'A row of ice spikes bursts up in front of you.', twin: 'raises ice spikes, one after another, along a lane.', beat: 'Watch the ground, then hop.' },
  time:   { kind: 'active', icon: '⏳', name: 'Second Hand', sap: 40, you: 'Everything but you slows down for 4 seconds.', twin: 'moves twice as fast in short bursts.', beat: 'Keep away until the blur ends.' },
  web:    { kind: 'active', icon: '🕸️', name: 'Web Design', sap: 22, you: 'Throw a net that holds foes still.', twin: 'throws nets that slow you down.', beat: 'Hop as it leaves the hand.' },
  bolt:   { kind: 'active', icon: '⚡', name: 'Shock Value', sap: 35, you: 'Lightning hits the four nearest foes.', twin: 'calls lightning down where you stand.', beat: 'Keep moving when the light finds you.' },
  decoy:  { kind: 'active', icon: '🎭', name: 'Identity Theft', sap: 25, you: 'Leave a copy of you. Foes attack it, and then it goes bang.', twin: 'splits into three. Only one is real.', beat: 'Copies pop in one strike. The real one wears the crown.' },
  hook:   { kind: 'active', icon: '🪝', name: 'Off the Hook', sap: 18, you: 'A chain yanks you to a foe for a big hit.', twin: 'yanks you across the arena.', beat: 'Be on the other lane.' },
  honey:  { kind: 'active', icon: '🧪', name: 'Potion Commotion', sap: 45, you: 'Drink up: get back 35% of your health.', twin: 'stops for a potion and heals.', beat: 'Hit them while they drink. It stops the heal.' },

  wings:  { kind: 'passive', icon: '🪽', name: 'Second Wind', you: 'Jump again in mid-air.', twin: 'dives at you from the air.', beat: 'Move when the shadow stops.' },
  crust:  { kind: 'passive', icon: '❤️', name: 'Heart of Mould', you: '+40% health.', twin: 'has 25% more health.', beat: 'Just keep hitting.' },
  sucker: { kind: 'passive', icon: '🧛', name: 'Vein Pursuit', you: 'Heal 5% of the damage you deal.', twin: 'heals whenever they hurt you.', beat: 'Don’t get hit. Simple.' },
  sharp:  { kind: 'passive', icon: '🗡️', name: 'Edge Case', you: '+30% damage.', twin: 'hits 25% harder.', beat: 'More health helps.' },
  legs:   { kind: 'passive', icon: '👢', name: 'To Boot', you: 'Run 22% faster.', twin: 'runs faster and rests less.', beat: 'Hop, then hit.' },
  lucky:  { kind: 'passive', icon: '🎲', name: 'No Dice', you: '20% chance to hit for 2.5 times the damage.', twin: 'dodges one hit in six.', beat: 'Hit fast, many times.' },
  shield: { kind: 'passive', icon: '🛡️', name: 'Bubble Wrap', you: 'A bubble blocks one hit. It comes back in 10 seconds.', twin: 'has a bubble that blocks a hit.', beat: 'Pop it with a quick strike first.' },
  prick:  { kind: 'passive', icon: '🌵', name: 'Touchy Subject', you: 'Foes that hurt you take four times as much back.', twin: 'bristles now and then. Striking the spikes hurts.', beat: 'Wait while they glow red.' },
  moult:  { kind: 'passive', icon: '🪦', name: 'Grave Mistake', you: 'Once a stage, get up again with half your health.', twin: 'gets up once with a quarter health.', beat: 'Save some mana for the encore.' },
  dew:    { kind: 'passive', icon: '💰', name: 'Loot Cause', you: 'Twice as many coins from everything.', twin: 'hires two orcs to help.', beat: 'Deal with the orcs first.' },
  dash:   { kind: 'passive', icon: '💨', name: 'Haste Makes Waste', you: 'Hopping also dashes you forward, even in the air.', twin: 'hops lanes when you strike.', beat: 'Hit while they recover from a move.' },
  anger:  { kind: 'passive', icon: '😡', name: 'All the Rage', you: 'Below half health, hit 60% harder.', twin: 'gets angry below half health.', beat: 'Finish it fast.' },
};

// Pairs that do something extra together.
export const COMBOS = [
  { a: 'spit', b: 'spore', icon: '🤢', name: 'Bad Seed', text: 'Your fireballs poison.' },
  { a: 'roll', b: 'prick', icon: '🎳', name: 'Conker', text: 'Rolling hits twice as hard.' },
  { a: 'pound', b: 'wings', icon: '☄️', name: 'Drop in the Ocean', text: 'Pound from the air for double damage.' },
  { a: 'bees', b: 'honey', icon: '🏡', name: 'Home Sweet Comb', text: 'Drinking also calls your fairies.' },
  { a: 'web', b: 'bolt', icon: '🔌', name: 'Live Wire', text: 'Netted foes take double from flashes.' },
  { a: 'hook', b: 'sharp', icon: '🏹', name: 'To the Point', text: 'Off the Hook costs half the mana.' },
  { a: 'time', b: 'lucky', icon: '🎰', name: 'Perfect Timing', text: 'Every hit is lucky while time is slow.' },
  { a: 'decoy', b: 'shield', icon: '🪆', name: 'Shellf Defence', text: 'Leaving a copy also restores your bubble.' },
  { a: 'thorn', b: 'sucker', icon: '🌹', name: 'Rose to the Occasion', text: 'Ice spikes heal you three times as much.' },
  { a: 'dash', b: 'legs', icon: '🌪️', name: 'Beetle Juice', text: 'Dashing through foes hurts them.' },
  { a: 'crust', b: 'anger', icon: '🌋', name: 'Crust Never Sleeps', text: 'Rage starts at 70% health.' },
  { a: 'dew', b: 'moult', icon: '🪙', name: 'Life Insurance', text: 'Getting up again is with full health.' },
];
export const combosOf = own => COMBOS.filter(c => own.includes(c.a) && own.includes(c.b));

// The skill tree: three branches. `max` ranks each; a skill opens once `need` points are in its branch.
export const TREE = {
  snout: { name: 'Blade', icon: '⚔️', tint: '#ff7a5c', text: 'Hit harder', skills: {
    poke:   { name: 'Sharp Practice', max: 5, need: 0, text: '+8% strike damage' },
    quick:  { name: 'Quick Draw', max: 3, need: 0, text: '+8% strike speed' },
    finish: { name: 'Punchline', max: 2, need: 3, text: 'The third strike hits 30% harder' },
    crit:   { name: 'Weak Knees', max: 3, need: 3, text: '+6% chance of a lucky hit' },
    dive:   { name: 'Drop Out', max: 1, need: 5, text: 'Strike in the air to dive onto foes' },
    exec:   { name: 'Final Notice', max: 2, need: 7, text: '+20% damage to foes under 40% health' },
    wide:   { name: 'Both Ways', max: 1, need: 9, text: 'Your third strike hits both lanes' },
    shock:  { name: 'Aftershock', max: 1, need: 11, text: 'Your third strike sends out a wave' },
  } },
  shell: { name: 'Armour', icon: '🛡️', tint: '#5cc8ff', text: 'Last longer', skills: {
    tough:  { name: 'Hard Knocks', max: 5, need: 0, text: '+10 health' },
    armour: { name: 'Thick Skin', max: 3, need: 0, text: 'Take 6% less damage' },
    snack:  { name: 'Spare Change', max: 2, need: 3, text: 'Each coin heals 1 health' },
    pit:    { name: 'Soft Landing', max: 1, need: 3, text: 'Falling in a pit costs no health' },
    parry:  { name: 'Hop Off', max: 1, need: 5, text: 'Hop just before a hit: foes slow and you gain 25 mana' },
    second: { name: 'Hang in There', max: 1, need: 7, text: 'Once a stage, a knockout leaves you at 1 health' },
    regen:  { name: 'Bed Rest', max: 2, need: 9, text: 'Heal 1 health every 2 seconds' },
    spite:  { name: 'Comeback Kid', max: 1, need: 11, text: 'After being hit, your next strike does triple damage' },
  } },
  wing: { name: 'Magic', icon: '🔮', tint: '#b78bff', text: 'Move and cast', skills: {
    speed:  { name: 'Light Feet', max: 3, need: 0, text: '+5% running speed' },
    sap:    { name: 'Mana from Heaven', max: 3, need: 0, text: '+20% mana from hits' },
    glide:  { name: 'Cape Fear', max: 1, need: 3, text: 'Hold jump to glide' },
    power:  { name: 'Spell Check', max: 4, need: 3, text: '+12% power damage' },
    magnet: { name: 'Money Magnet', max: 1, need: 5, text: 'Coins fly to you' },
    tank:   { name: 'Deep Pockets', max: 2, need: 7, text: '+25 mana to hold, and start with it' },
    cheap:  { name: 'Mana Management', max: 2, need: 9, text: 'Powers cost 12% less' },
    third:  { name: 'Photo Finish', max: 1, need: 11, text: 'A power refunds its mana if it knocks out a foe' },
  } },
};

// Snouts are weapons (the name is from an earlier theme). rate: strikes a second. reach: in body lengths.
export const SNOUTS = {
  plain:   { icon: '🗡️', name: 'Short Sword', cost: 0, dmg: 10, rate: 3.0, reach: 1.45, text: 'It’s sensitive about the name.' },
  needle:  { icon: '🤺', name: 'Rapier Than Most', cost: 120, dmg: 7, rate: 4.6, reach: 1.6, crit: .1, text: 'Very quick, and 10% luckier.' },
  hammer:  { icon: '🔨', name: 'Hammer Time', cost: 220, dmg: 21, rate: 1.75, reach: 1.45, heavy: true, text: 'Slow and huge. Breaks shields and knocks foes back.' },
  fork:    { icon: '🔱', name: 'Moot Point', cost: 320, dmg: 10, rate: 2.7, reach: 1.7, both: true, text: 'A trident. Hits both lanes at once.' },
  trumpet: { icon: '🪄', name: 'Wand Direction', cost: 420, dmg: 9, rate: 2.6, reach: 1.2, shot: true, text: 'Each strike also fires a spark that flies ahead.' },
  screw:   { icon: '🔮', name: 'Staff Meeting', cost: 560, dmg: 11, rate: 3.0, reach: 1.6, sap: 1.8, text: 'Draws 80% more mana with each hit.' },
  golden:  { icon: '👑', name: 'Gold Standard', cost: 900, dmg: 14, rate: 3.0, reach: 1.7, greed: true, text: 'Strong, and every hit shakes loose a coin.' },
};
export const SHELLS = {
  plain:  { icon: '👕', name: 'Hand-Me-Downs', cost: 0, text: 'Your twin wore them first.' },
  acorn:  { icon: '🪖', name: 'Heavy Metal', cost: 150, armour: .18, text: 'A steel helm. Take 18% less damage.' },
  leaf:   { icon: '🧣', name: 'Cape of Good Hope', cost: 180, speed: .1, jump: .06, text: 'Run 10% faster and jump higher.' },
  bottle: { icon: '🎒', name: 'Mana Bag', cost: 260, tank: 30, sapTime: 2.5, text: '+30 mana to hold, and it slowly refills.' },
  dung:   { icon: '🤑', name: 'Tax Haven', cost: 340, dew: .6, text: '60% more coins. Ask no questions.' },
  thorn:  { icon: '🥾', name: 'Spike Heels', cost: 420, armour: .08, stomp: 2.5, text: 'Stomps hit 2.5 times as hard. Take 8% less damage.' },
  royal:  { icon: '💜', name: 'Royal Pain', cost: 800, armour: .1, hp: 40, speed: .05, text: '+40 health, tougher and a little faster.' },
};
export const RANK_COST = [90, 160, 260, 400]; // ranks 2 to 5, for snouts and shells
export const RANK_UP = { snout: .16, shell: 8 }; // damage per rank, health per rank

// Charms go in slots. You start with two slots; golden seeds buy more.
export const CHARMS = {
  clover: { icon: '🍀', name: 'Five-Leaf Clover', cost: 1, text: '+8% chance of a lucky hit' },
  pip:    { icon: '🍎', name: 'Red Apple', cost: 1, text: '+20 health' },
  bell:   { icon: '🔔', name: 'Bell Weather', cost: 1, text: 'Start every stage with full mana' },
  snail:  { icon: '💌', name: 'Chain Mail', cost: 2, text: 'A letter from Mum heals you fully at each flag' },
  spring: { icon: '🌀', name: 'Spring Loaded', cost: 2, text: 'Stomps bounce higher and do double damage' },
  moth:   { icon: '🧚', name: 'Fairy Godbrother', cost: 2, text: 'A fairy fights beside you. He means well' },
  match:  { icon: '🔥', name: 'Match Head', cost: 2, text: 'Your third strike sets foes on fire' },
  scale:  { icon: '⚖️', name: 'Balance of Power', cost: 3, text: '+25% damage, but take 15% more' },
  mirror: { icon: '🪞', name: 'Pocket Mirror', cost: 3, text: 'Shots you strike back do triple damage' },
  frost:  { icon: '❄️', name: 'Cold Snap', cost: 3, text: 'Lucky hits freeze foes for a moment' },
  book:   { icon: '📖', name: 'Bookworm', cost: 3, text: '+30% experience' },
  photo:  { icon: '🖼️', name: 'Family Photo', cost: 3, text: '+20% damage to your twin. Bring tissues' },
};
export const SLOT_COST = [3, 5]; // seeds for the third and fourth slot

export const AREAS = [
  { id: 'garden', name: 'Evergreen Glade', boss: 'slug', bossName: 'King Slime', foes: ['aphid', 'ant', 'hopper', 'snail', 'wasp'],
    sky: [0x8fd3ff, 0xfff1c9], fog: 0xcfeccb, sun: 0xfff0c8, grass: 0x63b83f, soil: 0x8a5a35, deco: 'garden' },
  { id: 'cellar', name: 'The Grim Cave', boss: 'spider', bossName: 'Webster', foes: ['louse', 'puffer', 'worm', 'dangler', 'ant', 'snail'],
    sky: [0x2b1d4f, 0x7a4a86], fog: 0x5a3a72, sun: 0xd9b0ff, grass: 0x4f9c86, soil: 0x4a3148, deco: 'cellar' },
  { id: 'pantry', name: 'Castle Upon Tine', boss: 'mantis', bossName: 'Sir Loin', foes: ['moth', 'roach', 'guard', 'mite', 'hopper', 'puffer'],
    sky: [0xffb765, 0xffedc2], fog: 0xf6d6a0, sun: 0xffe2a8, grass: 0xf3e3c0, soil: 0xb67a45, deco: 'pantry' },
  { id: 'night', name: 'Coronation Night', boss: 'twin', bossName: 'Your Twin', foes: ['firefly', 'stag', 'mozzie', 'guard', 'roach', 'wasp', 'worm'],
    sky: [0x0e1440, 0x4a3f8a], fog: 0x2c2f6b, sun: 0xa9c0ff, grass: 0x3f7f6a, soil: 0x3a3050, deco: 'night' },
];
export const STAGES = AREAS.flatMap((a, i) => [
  { area: i, n: 1, kind: 'run' }, { area: i, n: 2, kind: 'duel' }, { area: i, n: 3, kind: 'boss' },
].map(s => ({ ...s, id: i * 3 + s.n - 1, name: [
  ['Once Upon a Climb', 'Beat Around the Bush', 'Slime and Punishment'],
  ['Cave In', 'Between a Rock', 'The Dark Web'],
  ['Moat Point', 'Knight Shift', 'Joust Deserts'],
  ['Dead of Night', 'Heir Raising', 'The Greater Evil'],
][i][s.n - 1] })));
// The last area has no duel before the end: the twin is waiting on the throne.
STAGES[10].kind = 'run';

export const FOES = {
  aphid:   { name: 'Goblin Up', hp: 16, dmg: 8, xp: 5, dew: 2, w: .8, h: .7, note: 'A goblin. Walks about. Hopes for the best.' },
  ant:     { name: 'Orc Ward', hp: 26, dmg: 11, xp: 8, dew: 3, w: .95, h: .7, note: 'Lowers its head, then charges down one lane. Hop.' },
  hopper:  { name: 'Slime Time', hp: 24, dmg: 11, xp: 9, dew: 3, w: .9, h: .8, note: 'Leaps at where you are. Be somewhere else.' },
  snail:   { name: 'Shell Shocked', hp: 34, dmg: 10, xp: 11, dew: 5, w: 1.1, h: 1, note: 'Shell in front. Hit it from behind, stomp it, or use something heavy.' },
  wasp:    { name: 'Bat Attitude', hp: 18, dmg: 12, xp: 10, dew: 4, w: .8, h: .7, fly: true, note: 'Hovers, wobbles, then dives.' },
  louse:   { name: 'Rock and Roll', hp: 34, dmg: 13, xp: 12, dew: 4, w: .9, h: .8, note: 'Rolls until it hits a wall, then sits there dizzy.' },
  puffer:  { name: 'Fungus Amongus', hp: 28, dmg: 10, xp: 10, dew: 4, w: .9, h: 1.1, note: 'Does not move. Puffs poison when you come close.' },
  worm:    { name: 'Dead Reckoning', hp: 32, dmg: 14, xp: 12, dew: 4, w: .8, h: 1.4, note: 'A skeleton. Follows you underground. Move when the soil shakes.' },
  dangler: { name: 'Hanging Judge', hp: 22, dmg: 13, xp: 11, dew: 4, w: .9, h: .8, fly: true, note: 'Drops on a thread as you pass under.' },
  moth:    { name: 'Which Witch', hp: 30, dmg: 11, xp: 13, dew: 5, w: 1, h: .8, fly: true, note: 'Lobs potions. Strike them back.' },
  roach:   { name: 'Hungry Like', hp: 30, dmg: 13, xp: 13, dew: 5, w: 1, h: .6, note: 'A wolf. Fast, and hops lanes after you.' },
  guard:   { name: 'Good Knight', hp: 46, dmg: 14, xp: 16, dew: 6, w: .95, h: 1.1, note: 'Its shield covers one lane. Hop beside it and it drops its guard.' },
  mite:    { name: 'Short Fuse', hp: 12, dmg: 18, xp: 8, dew: 3, w: .6, h: .55, note: 'Runs at you, fizzes, and goes off.' },
  firefly: { name: 'Eye Contact', hp: 34, dmg: 14, xp: 15, dew: 6, w: .8, h: .8, fly: true, note: 'Marks a spot with light, then burns it.' },
  stag:    { name: 'Mino Problem', hp: 80, dmg: 18, xp: 28, dew: 12, w: 1.5, h: 1.2, heavy: true, note: 'A minotaur. Big, armoured and unhurried. Its swing covers one lane.' },
  mozzie:  { name: 'Boo Who', hp: 20, dmg: 10, xp: 12, dew: 5, w: .7, h: .7, fly: true, note: 'A ghost. Drinks your mana.' },
  slug:    { name: 'King Slime', hp: 760, dmg: 15, xp: 90, dew: 60, w: 2.6, h: 1.9, boss: true, heavy: true, note: 'Flops, spits and never hurries.' },
  spider:  { name: 'Webster', hp: 1250, dmg: 17, xp: 150, dew: 90, w: 2.0, h: 1.5, boss: true, heavy: true, fly: true, note: 'Has a word for everything, mostly “ow”.' },
  mantis:  { name: 'Sir Loin', hp: 2000, dmg: 19, xp: 220, dew: 130, w: 1.3, h: 2.3, boss: true, heavy: true, note: 'Cuts one whole lane at a time.' },
  twin:    { name: 'Your Twin', hp: 1900, dmg: 17, xp: 300, dew: 200, w: .75, h: .95, boss: true, note: 'Has everything you turned down.' },
};
// Rare versions of ordinary foes: worth much more.
export const ELITES = {
  big:   { name: 'Big', hp: 2.2, dmg: 1.2, scale: 1.45, tint: 0xffa64d },
  swift: { name: 'Swift', hp: 1.4, dmg: 1, speed: 1.5, scale: 1.05, tint: 0x6fe0ff },
  spiky: { name: 'Prickly', hp: 1.5, dmg: 1.3, spiky: true, scale: 1.15, tint: 0xff5c8a },
};

export const xpFor = level => Math.round(34 + 22 * level + 3.2 * level * level);
export const foeHp = (stage, plus = 0) => (1 + .17 * stage) * (1 + .9 * plus);
export const foeDmg = (stage, plus = 0) => (1 + .085 * stage) * (1 + .4 * plus);

export const TWIN_LINES = {
  shrine: ['Ooh, is that one going spare?', 'You’re leaving that? Mine!', 'I’ll have what they’re not having.', 'Finders, keepers.', 'That was the one I wanted anyway.', 'You always did have bad taste.'],
  duel: [['Mum said to share. So share this!', 'Fine! Best of… several.'], ['Look what I can do now. You could’ve had this!', 'I wasn’t even trying. Much.'], ['Nearly at the throne. Keep up, runt!', 'See you at the coronation. Bring a cushion.']],
  final: ['Every time you chose, I got the other half.', 'So meet everything you didn’t want.'],
  half: 'Right. BOTH sleeves up!',
  lose: 'All right, all right. You’re the lesser evil. That’s the good one.',
};
