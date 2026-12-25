// Everything you can own, learn or be hit by. No rules here, only numbers and words.

export const HEROES = {
  eve: { name: 'Eve', full: 'Eve L. Weevil', twin: 'nev', line: 'Quick and careful. Starts with a faster poke.', shell: 0xd8433b, belly: 0xffc9a3, accent: 0xffd75e, they: 'Eve' },
  nev: { name: 'Neville', full: 'N. E. Ville Weevil', twin: 'eve', line: 'Sturdy and loud. Starts with a thicker shell.', shell: 0x3b6fd8, belly: 0xbfe3ff, accent: 0x8ff0c8, they: 'Neville' },
  aphid: { name: 'Arthur', full: 'Arthur the Aphid', twin: 'eve', line: '', shell: 0x9bd64a, belly: 0xe9ffc0, accent: 0xffd75e, they: 'Arthur' },
};

// Every power has two readers: `you` is what you get by taking it, `twin` is what the final boss gets if you leave it.
// `beat` is the hint shown when the twin uses it.
export const POWERS = {
  roll:   { kind: 'active', icon: '🪨', name: 'Rolling Stone', sap: 25, you: 'Curl up and roll through foes. Nothing hurts you while rolling.', twin: 'rolls the length of a lane.', beat: 'Hop to the other lane.' },
  spit:   { kind: 'active', icon: '🌱', name: 'Spit Take', sap: 22, you: 'Spit three seeds in a fan.', twin: 'spits seeds down your lane.', beat: 'Poke a seed to send it back.' },
  pound:  { kind: 'active', icon: '💥', name: 'Pound of Flea', sap: 30, you: 'Slam the ground. Waves run both ways, on both lanes.', twin: 'slams, and waves run at you on both lanes.', beat: 'Jump the wave.' },
  spore:  { kind: 'active', icon: '🍄', name: 'Spore Loser', sap: 25, you: 'Leave a cloud that poisons foes for a while.', twin: 'fills lanes with poison.', beat: 'Stay out of the cloud. It fades.' },
  bees:   { kind: 'active', icon: '🐝', name: 'Plan Bee', sap: 35, you: 'Three bees fight for you for 10 seconds.', twin: 'sends bees after you.', beat: 'One poke pops a bee.' },
  thorn:  { kind: 'active', icon: '🌵', name: 'Thorny Issue', sap: 28, you: 'A row of thorns bursts up in front of you.', twin: 'raises thorns, one after another, along a lane.', beat: 'Watch the ground, then hop.' },
  time:   { kind: 'active', icon: '⏳', name: 'Time Flies', sap: 40, you: 'Everything but you slows down for 4 seconds.', twin: 'moves twice as fast in short bursts.', beat: 'Keep away until the blur ends.' },
  web:    { kind: 'active', icon: '🕸️', name: 'Web Browser', sap: 22, you: 'Throw a web that holds foes still.', twin: 'throws webs that slow you down.', beat: 'Hop as it leaves the snout.' },
  bolt:   { kind: 'active', icon: '⚡', name: 'Bright Idea', sap: 35, you: 'A firefly flash hits the four nearest foes.', twin: 'calls flashes down where you stand.', beat: 'Keep moving when the light finds you.' },
  decoy:  { kind: 'active', icon: '🎭', name: 'Shell Company', sap: 25, you: 'Leave a fake shell. Foes attack it, and then it goes bang.', twin: 'splits into three. Only one is real.', beat: 'Fakes pop in one poke. The real one casts a crown of light.' },
  hook:   { kind: 'active', icon: '🪝', name: 'Nosy Parker', sap: 18, you: 'Your snout shoots out and yanks you to a foe with a big hit.', twin: 'yanks you across the arena.', beat: 'Be on the other lane.' },
  honey:  { kind: 'active', icon: '🍯', name: 'Honey, I’m Home', sap: 45, you: 'Eat honey: get back 35% of your health.', twin: 'stops for honey and heals.', beat: 'Hit them while they eat. It stops the heal.' },

  wings:  { kind: 'passive', icon: '🪽', name: 'Second Wind', you: 'Jump again in mid-air.', twin: 'dives at you from the air.', beat: 'Move when the shadow stops.' },
  crust:  { kind: 'passive', icon: '🥧', name: 'Upper Crust', you: '+40% health.', twin: 'has 25% more health.', beat: 'Just keep poking.' },
  sucker: { kind: 'passive', icon: '🩸', name: 'Sap Sucker', you: 'Heal 5% of the damage you deal.', twin: 'heals whenever they hurt you.', beat: 'Don’t get hit. Simple.' },
  sharp:  { kind: 'passive', icon: '🗡️', name: 'Sharp Tongue', you: '+30% damage.', twin: 'hits 25% harder.', beat: 'More health helps.' },
  legs:   { kind: 'passive', icon: '👟', name: 'Six-Legged Race', you: 'Run 22% faster.', twin: 'runs faster and rests less.', beat: 'Hop, then hit.' },
  lucky:  { kind: 'passive', icon: '🐞', name: 'Lady Luck', you: '20% chance to hit for 2.5 times the damage.', twin: 'dodges one hit in six.', beat: 'Hit fast, many times.' },
  shield: { kind: 'passive', icon: '🛡️', name: 'Shield Bug', you: 'A bubble blocks one hit. It comes back in 10 seconds.', twin: 'has a bubble that blocks a hit.', beat: 'Pop it with a quick poke first.' },
  prick:  { kind: 'passive', icon: '🦔', name: 'Touchy Subject', you: 'Foes that hurt you take four times as much back.', twin: 'bristles now and then. Poking the spikes hurts.', beat: 'Wait while they glow red.' },
  moult:  { kind: 'passive', icon: '🥚', name: 'Moult of the Story', you: 'Once a stage, get up again with half your health.', twin: 'gets up once with a quarter health.', beat: 'Save some sap for the encore.' },
  dew:    { kind: 'passive', icon: '💧', name: 'Dew Diligence', you: 'Twice as much dew from everything.', twin: 'hires two ants to help.', beat: 'Deal with the ants first.' },
  dash:   { kind: 'passive', icon: '💨', name: 'Flit Happens', you: 'Hopping also dashes you forward, even in the air.', twin: 'hops lanes when you poke.', beat: 'Hit while they recover from a move.' },
  anger:  { kind: 'passive', icon: '😡', name: 'Ant-ger Issues', you: 'Below half health, hit 60% harder.', twin: 'gets angry below half health.', beat: 'Finish it fast.' },
};

// Pairs that do something extra together.
export const COMBOS = [
  { a: 'spit', b: 'spore', icon: '🤢', name: 'Bad Seed', text: 'Your seeds poison.' },
  { a: 'roll', b: 'prick', icon: '🌰', name: 'Conker', text: 'Rolling hits twice as hard.' },
  { a: 'pound', b: 'wings', icon: '☄️', name: 'Drop in the Ocean', text: 'Pound from the air for double damage.' },
  { a: 'bees', b: 'honey', icon: '🏡', name: 'Home Sweet Comb', text: 'Honey also calls your bees.' },
  { a: 'web', b: 'bolt', icon: '🔌', name: 'Live Wire', text: 'Webbed foes take double from flashes.' },
  { a: 'hook', b: 'sharp', icon: '🏹', name: 'To the Point', text: 'Nosy Parker costs half the sap.' },
  { a: 'time', b: 'lucky', icon: '🎰', name: 'Perfect Timing', text: 'Every hit is lucky while time is slow.' },
  { a: 'decoy', b: 'shield', icon: '🪆', name: 'Shellf Defence', text: 'Leaving a decoy also restores your bubble.' },
  { a: 'thorn', b: 'sucker', icon: '🌹', name: 'Rose to the Occasion', text: 'Thorns heal you three times as much.' },
  { a: 'dash', b: 'legs', icon: '🌪️', name: 'Beetle Juice', text: 'Dashing through foes hurts them.' },
  { a: 'crust', b: 'anger', icon: '🌋', name: 'Crust Never Sleeps', text: 'Anger starts at 70% health.' },
  { a: 'dew', b: 'moult', icon: '🪙', name: 'Life Insurance', text: 'Getting up again is with full health.' },
];
export const combosOf = own => COMBOS.filter(c => own.includes(c.a) && own.includes(c.b));

// The skill tree: three branches. `max` ranks each; a skill opens once `need` points are in its branch.
export const TREE = {
  snout: { name: 'Snout', icon: '👃', tint: '#ff7a5c', text: 'Hit harder', skills: {
    poke:   { name: 'Sharper Snout', max: 5, need: 0, text: '+8% poke damage' },
    quick:  { name: 'Quick on the Jaw', max: 3, need: 0, text: '+8% poke speed' },
    finish: { name: 'Punchline', max: 2, need: 3, text: 'The third poke hits 30% harder' },
    crit:   { name: 'Weak Knees', max: 3, need: 3, text: '+6% chance of a lucky hit' },
    dive:   { name: 'Nosedive', max: 1, need: 5, text: 'Poke in the air to dive onto foes' },
    exec:   { name: 'Pest Control', max: 2, need: 7, text: '+20% damage to foes under 40% health' },
    wide:   { name: 'Both Ways', max: 1, need: 9, text: 'Your third poke hits both lanes' },
    shock:  { name: 'Aftershock', max: 1, need: 11, text: 'Your third poke sends out a wave' },
  } },
  shell: { name: 'Shell', icon: '🐚', tint: '#5cc8ff', text: 'Last longer', skills: {
    tough:  { name: 'Hard Shell', max: 5, need: 0, text: '+10 health' },
    armour: { name: 'Thick Skin', max: 3, need: 0, text: 'Take 6% less damage' },
    snack:  { name: 'Dew Drop In', max: 2, need: 3, text: 'Each dewdrop heals 1 health' },
    pit:    { name: 'Soft Landing', max: 1, need: 3, text: 'Falling in a pit costs no health' },
    parry:  { name: 'Hop Off', max: 1, need: 5, text: 'Hop just before a hit: foes slow and you gain 25 sap' },
    second: { name: 'Hang in There', max: 1, need: 7, text: 'Once a stage, a knockout leaves you at 1 health' },
    regen:  { name: 'Photosynthesis', max: 2, need: 9, text: 'Heal 1 health every 2 seconds' },
    spite:  { name: 'Comeback Shell', max: 1, need: 11, text: 'After being hit, your next poke does triple damage' },
  } },
  wing: { name: 'Wing', icon: '🪽', tint: '#b78bff', text: 'Move and cast', skills: {
    speed:  { name: 'Light Feet', max: 3, need: 0, text: '+5% running speed' },
    sap:    { name: 'Sap Happy', max: 3, need: 0, text: '+20% sap from hits' },
    glide:  { name: 'Leaf It Be', max: 1, need: 3, text: 'Hold jump to glide' },
    power:  { name: 'Power Plant', max: 4, need: 3, text: '+12% power damage' },
    magnet: { name: 'Dew Magnet', max: 1, need: 5, text: 'Dew flies to you' },
    tank:   { name: 'Deep Roots', max: 2, need: 7, text: '+25 sap to hold, and start with it' },
    cheap:  { name: 'Sap Saver', max: 2, need: 9, text: 'Powers cost 12% less' },
    third:  { name: 'Photo Finish', max: 1, need: 11, text: 'A power refunds its sap if it knocks out a foe' },
  } },
};

// Snouts are weapons. rate: pokes a second. reach: in body lengths.
export const SNOUTS = {
  plain:   { icon: '🥕', name: 'Plain Nose', cost: 0, dmg: 10, rate: 3.0, reach: 1.45, text: 'It’s your nose. It does the job.' },
  needle:  { icon: '🪡', name: 'Pine Needle', cost: 120, dmg: 7, rate: 4.6, reach: 1.6, crit: .1, text: 'Very quick, and 10% luckier.' },
  hammer:  { icon: '🔨', name: 'Hammerhead', cost: 220, dmg: 21, rate: 1.75, reach: 1.45, heavy: true, text: 'Slow and huge. Breaks shields and knocks foes back.' },
  fork:    { icon: '🍴', name: 'Pastry Fork', cost: 320, dmg: 10, rate: 2.7, reach: 1.7, both: true, text: 'Hits both lanes at once.' },
  trumpet: { icon: '🎺', name: 'Blow Your Own', cost: 420, dmg: 9, rate: 2.6, reach: 1.2, shot: true, text: 'Each poke also toots a note that flies ahead.' },
  screw:   { icon: '🍾', name: 'Corkscrew', cost: 560, dmg: 11, rate: 3.0, reach: 1.6, sap: 1.8, text: 'Twists out 80% more sap with each hit.' },
  golden:  { icon: '👑', name: 'Nose of Gold', cost: 900, dmg: 14, rate: 3.0, reach: 1.7, greed: true, text: 'Strong, and every hit shakes loose some dew.' },
};
export const SHELLS = {
  plain:  { icon: '🐚', name: 'Birthday Shell', cost: 0, text: 'The one you were born in.' },
  acorn:  { icon: '🌰', name: 'Acorn Cap', cost: 150, armour: .18, text: 'Take 18% less damage.' },
  leaf:   { icon: '🍃', name: 'Turned Leaf', cost: 180, speed: .1, jump: .06, text: 'Run 10% faster and jump higher.' },
  bottle: { icon: '🧴', name: 'Sap Bottle', cost: 260, tank: 30, sapTime: 2.5, text: '+30 sap to hold, and it slowly refills.' },
  dung:   { icon: '💩', name: 'Load of Dung', cost: 340, dew: .6, text: '60% more dew. Nobody asks why.' },
  thorn:  { icon: '🦔', name: 'Teasel Coat', cost: 420, armour: .08, stomp: 2.5, text: 'Stomps hit 2.5 times as hard. Take 8% less damage.' },
  royal:  { icon: '💜', name: 'Royal Jelly', cost: 800, armour: .1, hp: 40, speed: .05, text: '+40 health, tougher and a little faster.' },
};
export const RANK_COST = [90, 160, 260, 400]; // ranks 2 to 5, for snouts and shells
export const RANK_UP = { snout: .16, shell: 8 }; // damage per rank, health per rank

// Charms go in slots. You start with two slots; golden seeds buy more.
export const CHARMS = {
  clover: { icon: '🍀', name: 'Five-Leaf Clover', cost: 1, text: '+8% chance of a lucky hit' },
  pip:    { icon: '🍎', name: 'Apple Pip', cost: 1, text: '+20 health' },
  bell:   { icon: '🔔', name: 'Bluebell', cost: 1, text: 'Start every stage with full sap' },
  snail:  { icon: '🐌', name: 'Snail Mail', cost: 2, text: 'A letter from Mum heals you fully at each flag' },
  spring: { icon: '🌀', name: 'Spring Onion', cost: 2, text: 'Stomps bounce higher and do double damage' },
  moth:   { icon: '🦋', name: 'Moth Eaten', cost: 2, text: 'A moth fights beside you. It means well' },
  match:  { icon: '🔥', name: 'Match Head', cost: 2, text: 'Your third poke sets foes on fire' },
  scale:  { icon: '⚖️', name: 'Balance of Flour', cost: 3, text: '+25% damage, but take 15% more' },
  mirror: { icon: '🪞', name: 'Pocket Mirror', cost: 3, text: 'Shots you poke back do triple damage' },
  frost:  { icon: '❄️', name: 'Cold Snap', cost: 3, text: 'Lucky hits freeze foes for a moment' },
  book:   { icon: '📖', name: 'Bookworm', cost: 3, text: '+30% experience' },
  photo:  { icon: '🖼️', name: 'Family Photo', cost: 3, text: '+20% damage to your twin. Bring tissues' },
};
export const SLOT_COST = [3, 5]; // seeds for the third and fourth slot

export const AREAS = [
  { id: 'garden', name: 'The Kitchen Garden', boss: 'slug', bossName: 'The Sluggernaut', foes: ['aphid', 'ant', 'hopper', 'snail', 'wasp'],
    sky: [0x8fd3ff, 0xfff1c9], fog: 0xcfeccb, sun: 0xfff0c8, grass: 0x63b83f, soil: 0x8a5a35, deco: 'garden' },
  { id: 'cellar', name: 'The Compost Cellar', boss: 'spider', bossName: 'Webster', foes: ['louse', 'puffer', 'worm', 'dangler', 'ant', 'snail'],
    sky: [0x2b1d4f, 0x7a4a86], fog: 0x5a3a72, sun: 0xd9b0ff, grass: 0x4f9c86, soil: 0x4a3148, deco: 'cellar' },
  { id: 'pantry', name: 'The Forbidden Pantry', boss: 'mantis', bossName: 'Pray Mantis', foes: ['moth', 'roach', 'guard', 'mite', 'hopper', 'puffer'],
    sky: [0xffb765, 0xffedc2], fog: 0xf6d6a0, sun: 0xffe2a8, grass: 0xf3e3c0, soil: 0xb67a45, deco: 'pantry' },
  { id: 'night', name: 'Harvest Night', boss: 'twin', bossName: 'Your Twin', foes: ['firefly', 'stag', 'mozzie', 'guard', 'roach', 'wasp', 'worm'],
    sky: [0x0e1440, 0x4a3f8a], fog: 0x2c2f6b, sun: 0xa9c0ff, grass: 0x3f7f6a, soil: 0x3a3050, deco: 'night' },
];
export const STAGES = AREAS.flatMap((a, i) => [
  { area: i, n: 1, kind: 'run' }, { area: i, n: 2, kind: 'duel' }, { area: i, n: 3, kind: 'boss' },
].map(s => ({ ...s, id: i * 3 + s.n - 1, name: [
  ['Lettuce Begin', 'Beet Around the Bush', 'Slug It Out'],
  ['Rot and Ready', 'Mulch Ado', 'The Dark Web'],
  ['Flour Power', 'Jar Wars', 'Let Us Prey'],
  ['Moonlight Snack', 'Squash the Competition', 'The Greater Weevil'],
][i][s.n - 1] })));
// The last area has no duel before the end: the twin is waiting on the throne.
STAGES[10].kind = 'run';

export const FOES = {
  aphid:   { name: 'Aphid', hp: 16, dmg: 8, xp: 5, dew: 2, w: .8, h: .7, note: 'Walks about. Hopes for the best.' },
  ant:     { name: 'Ant Agonist', hp: 26, dmg: 11, xp: 8, dew: 3, w: .95, h: .7, note: 'Lowers its head, then charges down one lane. Hop.' },
  hopper:  { name: 'Grass Hopper', hp: 24, dmg: 11, xp: 9, dew: 3, w: .9, h: .8, note: 'Leaps at where you are. Be somewhere else.' },
  snail:   { name: 'Snail Tale', hp: 34, dmg: 10, xp: 11, dew: 5, w: 1.1, h: 1, note: 'Shell in front. Poke it from behind, stomp it, or use something heavy.' },
  wasp:    { name: 'Wasp’s the Matter', hp: 18, dmg: 12, xp: 10, dew: 4, w: .8, h: .7, fly: true, note: 'Hovers, wobbles, then dives.' },
  louse:   { name: 'Rolly Poly', hp: 34, dmg: 13, xp: 12, dew: 4, w: .9, h: .8, note: 'Rolls until it hits a wall, then lies there dizzy.' },
  puffer:  { name: 'Puff Pastry', hp: 28, dmg: 10, xp: 10, dew: 4, w: .9, h: 1.1, note: 'Does not move. Puffs poison when you come close.' },
  worm:    { name: 'Worm Welcome', hp: 32, dmg: 14, xp: 12, dew: 4, w: .8, h: 1.4, note: 'Follows you underground. Move when the soil shakes.' },
  dangler: { name: 'Hanging Judge', hp: 22, dmg: 13, xp: 11, dew: 4, w: .9, h: .8, fly: true, note: 'Drops on a thread as you pass under.' },
  moth:    { name: 'Behemoth', hp: 30, dmg: 11, xp: 13, dew: 5, w: 1, h: .8, fly: true, note: 'Lobs flour bombs. Poke them back.' },
  roach:   { name: 'Encroach', hp: 30, dmg: 13, xp: 13, dew: 5, w: 1, h: .6, note: 'Fast, and hops lanes after you.' },
  guard:   { name: 'Body Guard', hp: 46, dmg: 14, xp: 16, dew: 6, w: .95, h: 1.1, note: 'Its shield covers one lane. Hop beside it and it drops its guard.' },
  mite:    { name: 'Dyna Mite', hp: 12, dmg: 18, xp: 8, dew: 3, w: .6, h: .55, note: 'Runs at you, fizzes, and goes off.' },
  firefly: { name: 'Fire Fly', hp: 34, dmg: 14, xp: 15, dew: 6, w: .8, h: .8, fly: true, note: 'Marks a spot with light, then burns it.' },
  stag:    { name: 'Stag Do', hp: 80, dmg: 18, xp: 28, dew: 12, w: 1.5, h: 1.2, heavy: true, note: 'Big, armoured and unhurried. Its toss covers one lane.' },
  mozzie:  { name: 'Itchy Feet', hp: 20, dmg: 10, xp: 12, dew: 5, w: .7, h: .7, fly: true, note: 'Drinks your sap.' },
  slug:    { name: 'The Sluggernaut', hp: 760, dmg: 15, xp: 90, dew: 60, w: 2.6, h: 1.9, boss: true, heavy: true, note: 'Flops, spits and never hurries.' },
  spider:  { name: 'Webster', hp: 1250, dmg: 17, xp: 150, dew: 90, w: 2.0, h: 1.5, boss: true, heavy: true, fly: true, note: 'Has a word for everything, mostly “ow”.' },
  mantis:  { name: 'Pray Mantis', hp: 2000, dmg: 19, xp: 220, dew: 130, w: 1.3, h: 2.3, boss: true, heavy: true, note: 'Cuts one whole lane at a time.' },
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
  shrine: ['Ooh, is that one going spare?', 'You’re leaving that? Mine!', 'I’ll have what they’re not having.', 'Finders, weevils.', 'That was the one I wanted anyway.', 'You always did have bad taste.'],
  duel: [['Mum said to share. So share this!', 'Fine! Best of… several.'], ['Look what I can do now. You could’ve had this!', 'I wasn’t even trying. Much.'], ['Nearly at the throne. Keep up, runt!', 'See you at harvest. Bring a cushion.']],
  final: ['Every time you chose, I got the other half.', 'So this is only fair: meet everything you didn’t want.'],
  half: 'Right. BOTH sleeves up!',
  lose: 'All right, all right. You’re the lesser weevil. That’s the good one.',
};
