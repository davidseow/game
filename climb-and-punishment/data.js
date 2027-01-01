// Everything you can look up: gear, skills, foes, merchants, relics, lands. No rules and no drawing.
export const LANDS = {
  T: { id: 'T', name: 'Lower Expectations', lv: [1, 1], tune: 'town', note: 'The village at the bottom' },
  W: { id: 'W', name: 'The Misdemeanour Woods', lv: [1, 8], tune: 'woods', foes: ['slime', 'boar', 'eagle', 'toad'], note: 'Petty crimes, pettier wildlife' },
  M: { id: 'M', name: 'The Undermines', lv: [8, 17], tune: 'mines', foes: ['goblin', 'spider', 'roller', 'crab'], note: 'Where the dirt on everyone is kept' },
  K: { id: 'K', name: 'Overdue Keep', lv: [17, 27], tune: 'keep', foes: ['clerk', 'knight', 'ghost', 'clockbomb'], note: 'Paperwork never dies' },
  F: { id: 'F', name: 'Cold Case Ridge', lv: [27, 37], tune: 'frost', foes: ['yeti', 'wisp', 'owl', 'penguin'], note: 'Unsolved since the ice age' },
  E: { id: 'E', name: 'The Burning Question', lv: [37, 47], tune: 'ember', foes: ['imp', 'slug', 'hound', 'golem'], note: 'Under everything, and furious' },
  S: { id: 'S', name: 'The High Court', lv: [47, 55], tune: 'court', foes: ['gargoyle', 'juror', 'guard', 'axeman'], note: 'All rise' },
  C: { id: 'C', name: 'Cloud Nine to Five', lv: [55, 64], tune: 'cloud', foes: ['chair', 'stapler', 'mug', 'memo'], note: 'Heaven, but with meetings' },
  L: { id: 'L', name: 'The Lost Property', lv: [64, 73], tune: 'lost', foes: ['brolly', 'sock', 'baggage', 'glove'], note: 'Everything you ever left on a bus' },
  R: { id: 'R', name: 'The Red Tape', lv: [73, 82], tune: 'tape', foes: ['tape', 'stamp', 'form', 'worm'], note: 'A jungle of it. Fill this in first' },
  D: { id: 'D', name: 'Cell Division', lv: [82, 91], tune: 'cells', foes: ['cell', 'warder', 'ball', 'bail'], note: 'A prison that keeps splitting in two' },
  H: { id: 'H', name: 'The Last Resort', lv: [91, 99], tune: 'resort', foes: ['gull', 'deck', 'lobster', 'jelly'], note: 'The very top. Full board, no refunds' },
};
/** The bosses, in the order the mountain puts them in your way. */
export const ORDER = ['bailiff', 'mole', 'clock', 'cold', 'prosecutor', 'judge', 'manager', 'godmother', 'tiger', 'warden', 'bill'];

// hp, atk and xp multiply the curve for the foe's level. ai says how it moves.
export const FOES = {
  slime: { name: 'Hopping Mad', w: 14, h: 11, hp: .8, atk: .8, xp: .8, ai: 'hop' },
  boar: { name: 'The Badgerer', w: 20, h: 14, hp: 1.2, atk: 1.15, xp: 1.1, ai: 'charge', sp: 2.5 },
  eagle: { name: 'Legal Eagle', w: 16, h: 12, hp: .7, atk: .9, xp: 1, ai: 'swoop' },
  toad: { name: 'Poison Ivy', w: 15, h: 16, hp: 1, atk: .9, xp: 1, ai: 'spit', shot: 'spore' },
  goblin: { name: 'Petty Thief', w: 12, h: 16, hp: .9, atk: .7, xp: 1.3, ai: 'thief', sp: 1.5 },
  spider: { name: 'Web Designer', w: 16, h: 12, hp: .8, atk: 1, xp: 1, ai: 'drop' },
  roller: { name: 'Rolling Scone Beetle', w: 14, h: 14, hp: 1.1, atk: 1.2, xp: 1.1, ai: 'charge', sp: 3 },
  crab: { name: 'Stag Do', w: 18, h: 13, hp: 1.3, atk: 1, xp: 1.3, ai: 'walk', sp: .5, guard: 1 },
  clerk: { name: 'Pencil Pusher', w: 12, h: 20, hp: 1, atk: .95, xp: 1.1, ai: 'lob', shot: 'paper' },
  knight: { name: 'Empty Suit', w: 14, h: 21, hp: 1.6, atk: 1.25, xp: 1.5, ai: 'walk', sp: .6, guard: 1 },
  ghost: { name: 'Overdue Book', w: 14, h: 16, hp: .8, atk: 1, xp: 1.2, ai: 'ghost' },
  clockbomb: { name: 'Ink Bomb', w: 13, h: 15, hp: .9, atk: 1.7, xp: 1.2, ai: 'bomb', sp: 1.1 },
  yeti: { name: 'Billy No-Mates', w: 18, h: 18, hp: 1.5, atk: 1.2, xp: 1.3, ai: 'charge', sp: 2.6 },
  wisp: { name: 'Frosty Reception', w: 12, h: 14, hp: .8, atk: 1, xp: 1.2, ai: 'mage', shot: 'ice' },
  owl: { name: 'Night Owl', w: 15, h: 15, hp: .9, atk: 1.1, xp: 1.1, ai: 'swoop' },
  penguin: { name: 'Slippery Customer', w: 12, h: 15, hp: 1, atk: 1, xp: 1.1, ai: 'charge', sp: 3.6 },
  imp: { name: 'Burning Ambition', w: 13, h: 14, hp: .9, atk: 1, xp: 1.2, ai: 'hover', shot: 'fire' },
  slug: { name: 'Lava Slug', w: 19, h: 11, hp: 1.3, atk: 1.2, xp: 1.1, ai: 'walk', sp: .7 },
  hound: { name: 'Hot Dog', w: 20, h: 14, hp: 1.1, atk: 1.2, xp: 1.2, ai: 'pounce', sp: 1.4 },
  golem: { name: 'Pot Belly', w: 22, h: 24, hp: 2.2, atk: 1.5, xp: 1.9, ai: 'slam', sp: .5 },
  gargoyle: { name: 'Jailbird', w: 17, h: 17, hp: 1.3, atk: 1.2, xp: 1.3, ai: 'swoop' },
  juror: { name: 'Hung Juror', w: 14, h: 15, hp: 1, atk: 1, xp: 1.2, ai: 'hover', shot: 'bolt' },
  guard: { name: 'Court Guard', w: 14, h: 21, hp: 1.7, atk: 1.3, xp: 1.5, ai: 'walk', sp: .8, guard: 1 },
  axeman: { name: 'Bear Chopper', w: 16, h: 22, hp: 1.9, atk: 1.6, xp: 1.8, ai: 'slam', sp: .9 },
  chair: { name: 'Chairman of the Bored', w: 17, h: 25, hp: 1.3, atk: 1.25, xp: 1.4, ai: 'charge', sp: 3.2 }, stapler: { name: 'Staple Diet', w: 18, h: 13, hp: 1, atk: 1.1, xp: 1.2, ai: 'hop' },
  mug: { name: 'Mug Shot', w: 15, h: 17, hp: 1.1, atk: 1, xp: 1.3, ai: 'spit', shot: 'tea' }, memo: { name: 'Head in the Clouds', w: 20, h: 18, hp: 1, atk: 1, xp: 1.4, ai: 'mage', shot: 'bolt' },
  brolly: { name: 'Rain Check', w: 18, h: 19, hp: 1, atk: 1.15, xp: 1.3, ai: 'swoop' }, sock: { name: 'Odd Sock', w: 16, h: 18, hp: 1.1, atk: 1.15, xp: 1.3, ai: 'pounce', sp: 1.5 },
  baggage: { name: 'Emotional Baggage', w: 20, h: 24, hp: 2.1, atk: 1.5, xp: 1.9, ai: 'slam', sp: .6 }, glove: { name: 'Slap on the Wrist', w: 14, h: 22, hp: 1.6, atk: 1.25, xp: 1.6, ai: 'walk', sp: .9, guard: 1 },
  tape: { name: 'Sticky Situation', w: 16, h: 15, hp: 1.1, atk: 1.1, xp: 1.3, ai: 'drop' }, stamp: { name: 'Rubber Stamp', w: 18, h: 20, hp: 1.5, atk: 1.3, xp: 1.5, ai: 'hop' },
  form: { name: 'Form of Attack', w: 15, h: 19, hp: 1, atk: 1, xp: 1.3, ai: 'hover', shot: 'paper' }, worm: { name: 'The Tapeworm', w: 22, h: 12, hp: 1.2, atk: 1.2, xp: 1.3, ai: 'charge', sp: 3.4 },
  cell: { name: 'Split Personality', w: 20, h: 15, hp: 1.2, atk: 1.1, xp: 1.6, ai: 'hop', split: 'cellet' }, cellet: { name: 'Half a Mind', w: 10, h: 10, hp: .35, atk: .7, xp: .3, ai: 'hop' },
  warder: { name: 'Key Worker', w: 13, h: 23, hp: 1.3, atk: 1.1, xp: 1.4, ai: 'lob', shot: 'key' }, ball: { name: 'Ball and Chain', w: 17, h: 16, hp: 1.7, atk: 1.35, xp: 1.5, ai: 'charge', sp: 3 }, bail: { name: 'Out on Bail', w: 14, h: 19, hp: 1, atk: 1.1, xp: 1.4, ai: 'ghost' },
  gull: { name: 'Gull-ible', w: 18, h: 14, hp: 1, atk: 1.15, xp: 1.3, ai: 'swoop', sp: 1.2 }, deck: { name: 'Fold Enemy', w: 18, h: 22, hp: 1.6, atk: 1.3, xp: 1.6, ai: 'walk', sp: .8, guard: 1 },
  lobster: { name: 'Shell Company', w: 22, h: 22, hp: 2.1, atk: 1.5, xp: 2, ai: 'slam', sp: .7 }, jelly: { name: 'Stinging Rebuke', w: 18, h: 18, hp: 1.1, atk: 1.05, xp: 1.4, ai: 'hover', shot: 'bolt' },
  bailiff: { name: 'The Bailiff', w: 30, h: 36, boss: 1, lv: 8, hp: .95, atk: .8, moves: ['leap', 'charge', 'lob'], shot: 'key', relic: 'ram', say: 'You are in contempt. And in my woods.' },
  mole: { name: 'The Digger of Dirt', w: 32, h: 28, boss: 1, lv: 17, hp: .95, atk: .9, moves: ['burrow', 'rain', 'charge'], shot: 'rock', relic: 'spring', say: 'I have dug up EVERYTHING about you.' },
  clock: { name: 'The Clerk of the Clock', w: 28, h: 38, boss: 1, lv: 27, hp: 1.25, atk: 1.05, moves: ['blink', 'fan', 'rain'], shot: 'paper', relic: 'sticky', say: 'You are late. Everyone is late. Forever.' },
  cold: { name: 'Cold Case', w: 36, h: 38, boss: 1, lv: 37, hp: 1.4, atk: 1.1, moves: ['leap', 'rain', 'fan', 'charge'], shot: 'ice', relic: 'cold', say: 'This case was closed. So is the exit.' },
  prosecutor: { name: 'The Hot-Headed Prosecutor', w: 34, h: 38, boss: 1, lv: 47, hp: 1.8, atk: 1.2, moves: ['hoverfan', 'leap', 'blink', 'rain'], shot: 'fire', relic: 'appeal', say: 'I put it to you that you are ON FIRE.' },
  judge: { name: 'The Judge', w: 40, h: 46, boss: 1, lv: 55, hp: 1.7, atk: 1.25, moves: ['leap', 'fan', 'blink', 'rain', 'charge', 'summon'], shot: 'bolt', say: 'Order! I will have order. And a scone.' },
  manager: { name: 'The Line Manager', w: 28, h: 46, boss: 1, lv: 64, hp: 1.7, atk: 1.2, moves: ['blink', 'fan', 'sweep', 'summon'], minion: 'stapler', shot: 'paper', relic: 'brolly', say: 'Let us take this fight offline.' },
  godmother: { name: 'The Brolly Godmother', w: 30, h: 42, boss: 1, lv: 73, hp: 1.75, atk: 1.2, moves: ['gust', 'hoverfan', 'rain', 'leap'], shot: 'drip', relic: 'ticket', say: 'You shall go to the ball. In this weather.' },
  tiger: { name: 'The Paper Tiger', w: 42, h: 32, boss: 1, lv: 82, hp: 1.8, atk: 1.25, moves: ['charge', 'leap', 'sweep', 'lob'], shot: 'paper', relic: 'loop', say: 'Fear me. In triplicate.' },
  warden: { name: 'The Split Warden', w: 32, h: 48, boss: 1, lv: 91, hp: 1.85, atk: 1.25, moves: ['summon', 'fan', 'leap', 'sweep', 'charge'], minion: 'cellet', shot: 'key', relic: 'parole', say: 'We are in two minds about you.' },
  bill: { name: 'The Final Bill', w: 38, h: 52, boss: 1, lv: 99, hp: 2, atk: 1.25, moves: ['tide', 'hoverfan', 'rain', 'gust', 'charge', 'summon'], minion: 'gull', shot: 'penny', say: 'I have added it all up. There is a service charge.' },
};

/** Hidden treasure: five pieces a land, one in each secret. A full set does something for good that no shop sells. */
export const SETS = {
  W: { name: 'The Missing Picnic', does: 'One more flask on every climb', of: ['A gingham blanket', 'Half a pork pie', 'A wasp in a jar', 'The good scissors', 'Somebody’s thermos'] },
  M: { name: 'Miner Offences', does: 'The forge charges you 20% less', of: ['A canary’s tiny helmet', 'A lamp that hums', 'Fool’s gold', 'Wise man’s gold', 'A pickaxe for earwax'] },
  K: { name: 'The Overdue Library', does: '+10% XP', of: ['How to Be on Time, Volume 2', 'The Joy of Stapling', 'A map of this map', 'Knitting for Knights', 'The Great Escape (abridged)'] },
  F: { name: 'Cold Comforts', does: '+10% health', of: ['One mitten', 'A snow globe of itself', 'Soup, frozen, 1974', 'A penguin’s passport', 'The other mitten'] },
  E: { name: 'Hot Property', does: '+10% damage', of: ['A burnt love letter', 'A fire extinguisher, empty', 'A marshmallow on a stick', 'Sun cream, factor 9000', 'The Devil’s bus pass'] },
  C: { name: 'The Office Party', does: 'Spirit refills 20% faster', of: ['A stapler set in jelly', 'Kevin’s mug', 'The last biscuit', 'A birthday card nobody signed', 'The karaoke microphone'] },
  L: { name: 'The Laundry Basket', does: '25% rarer finds', of: ['A sock, left', 'Another sock, also left', 'A sock with a hole', 'A hole with a sock', 'A glove that thinks it is a sock'] },
  R: { name: 'The Stamp Collection', does: 'Shops pay you 10% more', of: ['APPROVED', 'DENIED', 'PENDING', 'APPROVED, but sideways', 'A potato'] },
  D: { name: 'The Escape Kit', does: 'Keep a quarter of your sack when you fall', of: ['A spoon', 'A smaller spoon', 'A cake with a file in it', 'A file with a cake in it', 'A poster. Hole not included'] },
  H: { name: 'Wish You Were Here', does: '+15% gold', of: ['A postcard to yourself', 'A stick of rock', 'Sand, from everywhere', 'A shell that reads the news', 'The scone recipe'] },
  S: { name: 'The Silver Service', does: 'Every climb starts with a quarter more nerve', of: ['The Judge’s teacup', 'A sugar lump, in evidence', 'A butter knife, blunt', 'A doily under oath', 'The missing jam'] },
};
/** How to get to each boss, for the map and for the people in the village. */
export const WAY = {
  bailiff: 'Right from the village, as far as the woods go.', mole: 'Go to the far left of the woods, down the ladder, then smash the cracked wall.', clock: 'Up from the village: jump twice to the ledge above the noticeboard.',
  cold: 'From the left side of Overdue Keep, jump up between two bare walls.', prosecutor: 'Down the long ladder in the middle of the Undermines.', judge: 'Through the big doors at the top of Cold Case Ridge.',
  manager: 'There is a door behind the Judge’s bench. It goes up.', godmother: 'Through the door behind the Line Manager.', tiger: 'Through the gate behind the Brolly Godmother.', warden: 'Past the Paper Tiger, and up.', bill: 'Past the Split Warden, up to the very top.',
};
export const RELICS = {
  ram: { name: 'The Battering Ram', does: 'Dash. Smashes cracked walls, and nothing can hurt you mid-dash.', how: 'Tap Dash', now: 'Try it on the cracked wall in the Undermines.' },
  spring: { name: 'Spring Heels', does: 'Jump again in mid-air.', how: 'Tap Jump twice', now: 'Try it in the village: the ledge above the noticeboard leads up to Overdue Keep.' },
  sticky: { name: 'Sticky Fingers', does: 'Cling to walls and jump off them. Exactly what the police said you had.', how: 'Push into a wall, then Jump', now: 'Try it at the top of Overdue Keep: two bare walls lead up to Cold Case Ridge.' },
  cold: { name: 'Cold Feet', does: 'Walk on lava as if it were a pavement.', how: 'Just keep walking', now: 'Try it under the Undermines, on the lava lakes of The Burning Question.' },
  appeal: { name: 'Letter of Appeal', does: 'Opens the doors of the High Court.', how: 'Walk up to them', now: 'They are at the top of Cold Case Ridge.' },
  brolly: { name: 'The Golden Parachute', does: 'Float down gently. Only management ever gets one.', how: 'After your last jump, keep holding Jump', now: 'The door behind the Manager’s desk leads to The Lost Property.' },
  ticket: { name: 'Left Luggage Ticket', does: 'Your sack holds 8 more things.', how: 'It just works', now: 'The gate behind her leads into The Red Tape.' },
  loop: { name: 'The Loophole', does: 'Jump a third time in mid-air. Nobody has ever closed it.', how: 'Tap Jump three times', now: 'The way behind the Tiger leads up to Cell Division.' },
  parole: { name: 'Good Behaviour', does: 'If you fall, you keep half your sack.', how: 'It just works', now: 'You can smell the sea. The Last Resort is next door.' },
};

// --- gear ---
export const TIERS = [
  { name: 'Driftwood', c: '#a9713f' }, { name: 'Bone', c: '#d8cba0' }, { name: 'Copper', c: '#d2743c' }, { name: 'Iron', c: '#8f9bab' }, { name: 'Steel', c: '#b9d0e6' },
  { name: 'Jade', c: '#3fbf7a' }, { name: 'Silver', c: '#e4ecff' }, { name: 'Obsidian', c: '#6a4fa8' }, { name: 'Dragon', c: '#e0442e' }, { name: 'Starmetal', c: '#58d4f0' },
  { name: 'Cumulus', c: '#dfe8ff' }, { name: 'Brollium', c: '#ff7ab8' }, { name: 'Redtape', c: '#ff4a50' }, { name: 'Jailbar', c: '#7f92aa' }, { name: 'Sunburnt', c: '#ffa03a' }, { name: 'Scone-grade', c: '#f4d08a' }, { name: 'Alibium', c: '#b0ff8a' },
];
export const RARITY = [
  { name: 'Plain', c: '#d9d2c5', m: 1, n: 0, w: 100 }, { name: 'Decent', c: '#6fdc6a', m: 1.1, n: 1, w: 42 }, { name: 'Fine', c: '#5aa9ff', m: 1.22, n: 2, w: 15 },
  { name: 'Superb', c: '#c77bff', m: 1.38, n: 3, w: 4.5 }, { name: 'Legendary', c: '#ffb52e', m: 1.58, n: 3, w: 1 },
];
// rate = frames per swing, reach in pixels, stat = what makes it stronger
export const WEAPONS = {
  sword: { name: 'Sword', forms: ['Shortsword', 'Sword', 'Broadsword'], m: 1, rate: 20, reach: 24, kb: 2, stat: 'might', art: 'Whirl', say: 'A good all-rounder', does: 'Spin and hit everything around you' },
  axe: { name: 'Axe', forms: ['Hatchet', 'Axe', 'Great Axe'], m: 1.65, rate: 32, reach: 23, kb: 3.6, stat: 'might', art: 'Earthsplit', say: 'Slow, and it hurts', does: 'Slam the ground and send out shockwaves' },
  spear: { name: 'Spear', forms: ['Pike', 'Spear', 'Halberd'], m: 1.3, rate: 23, reach: 38, kb: 2.2, stat: 'might', art: 'Skewer', say: 'Keeps trouble at arm’s length', does: 'Lunge a long way through everything' },
  dagger: { name: 'Dagger', forms: ['Shiv', 'Dagger', 'Stiletto'], m: .62, rate: 12, reach: 17, kb: .9, stat: 'nimble', crit: .12, art: 'Flurry', say: 'Fast, close and often critical', does: 'Six stabs in a blink' },
  bow: { name: 'Bow', forms: ['Short Bow', 'Bow', 'Longbow'], m: 1.35, rate: 25, reach: 0, kb: 1, stat: 'nimble', shot: 'arrow', art: 'Volley', say: 'Hits from far away', does: 'Loose a fan of five arrows' },
  staff: { name: 'Staff', forms: ['Wand', 'Staff', 'Sceptre'], m: 1.25, rate: 29, reach: 0, kb: 1.4, stat: 'wit', shot: 'orb', art: 'Nova', say: 'Slow orbs that pass through foes', does: 'Orbs burst out in every direction' },
};
export const SLOTS = {
  weapon: { name: 'Weapon' }, weapon2: { name: 'Spare weapon' }, shield: { name: 'Shield', forms: ['Buckler', 'Shield', 'Bulwark'], def: .8 }, head: { name: 'Hat', forms: ['Cap', 'Helm', 'Great Helm'], def: .7 },
  body: { name: 'Armour', forms: ['Jerkin', 'Mail', 'Plate'], def: 1.3 }, feet: { name: 'Boots', forms: ['Sandals', 'Boots', 'Greaves'], def: .5 }, ring: { name: 'Ring', forms: ['Band', 'Ring', 'Signet'] }, charm: { name: 'Charm', forms: ['Trinket', 'Charm', 'Idol'] },
};
// v = size at full strength; flat ones grow with item level
export const AFFIX = {
  might: { t: '+# Might', v: 3, g: 1 }, nimble: { t: '+# Nimble', v: 3, g: 1 }, wit: { t: '+# Wit', v: 3, g: 1 }, grit: { t: '+# Grit', v: 3, g: 1 }, luck: { t: '+# Luck', v: 3, g: 1 },
  dmg: { t: '+#% damage', v: 12 }, crit: { t: '+#% critical chance', v: 7 }, critd: { t: '+#% critical damage', v: 28 }, hp: { t: '+#% health', v: 12 }, def: { t: '+#% defence', v: 14 },
  leech: { t: 'Heals # when you beat a foe', v: 4, g: 1 }, gold: { t: '+#% gold', v: 20 }, xp: { t: '+#% XP', v: 10 }, haste: { t: '+#% swing speed', v: 9 }, run: { t: '+#% running speed', v: 7 },
  burn: { t: '#% chance to burn', v: 20, w: 1 }, chill: { t: '#% chance to freeze', v: 9, w: 1 }, zap: { t: '#% chance of lightning', v: 16, w: 1 }, thorn: { t: 'Hurts attackers for #%', v: 45 }, art: { t: '+#% weapon art damage', v: 22 },
};
// One of each. They drop from bosses, sealed chests and the bravest climbs.
export const UNIQUES = {
  pen: { s: 'weapon', c: 'dagger', name: 'The Pen', say: 'Mightier. It has been checked.', a: { might: 5, critd: 60, haste: 12 }, col: '#4b7bff' },
  grind: { s: 'weapon', c: 'axe', name: 'Axe to Grind', say: 'It remembers everyone.', a: { dmg: 24, grit: 4, leech: 5 }, col: '#ff6a4a' },
  influence: { s: 'weapon', c: 'spear', name: 'Spear of Influence', say: 'Reaches places you never went to school.', a: { might: 5, luck: 5, art: 40 }, col: '#ffcf3a' },
  meeting: { s: 'weapon', c: 'staff', name: 'Staff Meeting', say: 'Could have been an email.', a: { wit: 7, zap: 30, haste: -5 }, col: '#8de35c' },
  selecta: { s: 'weapon', c: 'bow', name: 'Bow Selector', say: 'Rewinds after every hit.', a: { nimble: 6, zap: 20, haste: 14 }, col: '#ff5fc0' },
  freezer: { s: 'weapon', c: 'sword', name: 'Excalibrrr', say: 'Pulled from a stone-cold stone.', a: { chill: 20, might: 5, crit: 8 }, col: '#7fe6ff' },
  gavel: { s: 'weapon', c: 'axe', name: 'The Gavel', say: 'The last word, in hammer form.', a: { dmg: 35, art: 45, zap: 25, might: 6 }, col: '#ffe38a' },
  letter: { s: 'weapon', c: 'dagger', name: 'Letter Opener', say: 'Opens other things too.', a: { nimble: 5, crit: 15, leech: 3 }, col: '#f2f2ff' },
  torch: { s: 'weapon', c: 'staff', name: 'The Old Flame', say: 'You two have history.', a: { burn: 55, wit: 6 }, col: '#ff8a2a' },
  baguette: { s: 'weapon', c: 'sword', name: 'Stale Baguette', say: 'Breadly serious.', a: { hp: 22, leech: 7, might: 4 }, col: '#e0a04a' },
  objection: { s: 'shield', name: 'Objection!', say: 'Sustained.', a: { thorn: 120, def: 20, grit: 5 }, col: '#ff5a5a' },
  lid: { s: 'shield', name: 'Saucepan Lid', say: 'Keeps a lid on things.', a: { hp: 20, burn: 12, def: 12 }, col: '#c9d6e2' },
  wig: { s: 'head', name: 'The Big Wig', say: 'Powdered. Powerful.', a: { wit: 7, xp: 15, art: 20 }, col: '#f3ead6' },
  thinking: { s: 'head', name: 'Thinking Cap', say: 'Runs on two batteries.', a: { xp: 30, wit: 4 }, col: '#ffd94a' },
  crown: { s: 'head', name: 'Crown Prosecution', say: 'It rests its case on your head.', a: { luck: 8, gold: 35, hp: 12 }, col: '#ffc42e' },
  lawsuit: { s: 'body', name: 'The Lawsuit', say: 'Tailored. Expensive. Ongoing.', a: { gold: 45, def: 15, luck: 5 }, col: '#4a5a8f' },
  hoodie: { s: 'body', name: 'Alibi Hoodie', say: 'You were never here.', a: { run: 10, nimble: 6, crit: 8 }, col: '#7a5ad0' },
  chain: { s: 'body', name: 'Chain Mail', say: 'Forward it to ten friends or else.', a: { zap: 14, def: 24, grit: 5 }, col: '#9fc0c8' },
  sole: { s: 'feet', name: 'Sole Survivors', say: 'The other pair did not make it.', a: { hp: 18, run: 9, grit: 4 }, col: '#c96a3a' },
  slippers: { s: 'feet', name: 'Fugitive Slippers', say: 'For the comfortable getaway.', a: { run: 16, nimble: 5 }, col: '#ff8fb0' },
  ring: { s: 'ring', name: 'Ring of Truth', say: 'You can hear it from here.', a: { crit: 12, critd: 40, wit: 4 }, col: '#ffe86a' },
  doughnut: { s: 'ring', name: 'Doughnut', say: 'Technically jewellery.', a: { hp: 20, leech: 6 }, col: '#ff9ac8' },
  foot: { s: 'charm', name: 'Rabbit’s Other Foot', say: 'Now it is even.', a: { luck: 12, gold: 20 }, col: '#e8d8c0' },
  remark: { s: 'weapon', c: 'spear', name: 'Pointed Remark', say: 'With respect.', a: { might: 6, crit: 12, art: 25 }, col: '#ff7ab8' },
  policy: { s: 'shield', name: 'Umbrella Policy', say: 'Covers everything except rain.', a: { def: 26, hp: 16, luck: 5 }, col: '#8a4ab8' },
  sunhat: { s: 'head', name: 'Sun Hat of Denial', say: 'What court case?', a: { hp: 20, gold: 22, grit: 5 }, col: '#ffe6a0' },
  flops: { s: 'feet', name: 'Flip-Flops of Justice', say: 'On the one foot. On the other foot.', a: { run: 12, luck: 7, crit: 6 }, col: '#3ac8b8' },
  month: { s: 'charm', name: 'Employee of the Month', say: 'It was a short month.', a: { xp: 22, haste: 10, wit: 5 }, col: '#ffcc44' },
  scone: { s: 'charm', name: 'Exhibit A', say: 'The scone. THE scone.', a: { dmg: 18, hp: 18, xp: 18, gold: 18, luck: 6 }, col: '#f0c070' },
};

/** One-of-a-kind things that belong together. Wear them all for the bonus. Weapons count in your spare hand too. */
export const OUTFITS = {
  court: { name: 'The Defence Rests', of: ['objection', 'wig', 'lawsuit'], a: { def: 40, hp: 25, thorn: 80 } },
  getaway: { name: 'A Clean Getaway', of: ['hoodie', 'slippers', 'foot'], a: { run: 12, gold: 40, crit: 10 } },
  english: { name: 'The Full English', of: ['baguette', 'lid', 'doughnut'], a: { hp: 35, leech: 12 } },
  spark: { name: 'Bright Spark', of: ['meeting', 'thinking', 'chain'], a: { zap: 40, wit: 8, art: 20 } },
  poison: { name: 'Poison Pen Pals', of: ['pen', 'letter'], a: { critd: 60, haste: 10 } },
  grudge: { name: 'Walking Grudge', of: ['grind', 'sole'], a: { dmg: 18, grit: 6 } },
  boss: { name: 'The Ringleader', of: ['influence', 'crown', 'ring'], a: { luck: 12, gold: 40, art: 30 } },
  frost: { name: 'Hot and Cold', of: ['freezer', 'torch'], a: { burn: 20, chill: 12, dmg: 10 } },
  leave: { name: 'On Annual Leave', of: ['sunhat', 'flops', 'policy'], a: { hp: 25, gold: 40, run: 8 } },
  record: { name: 'Broken Record', of: ['selecta', 'scone'], a: { haste: 16, zap: 15 } },
  shut: { name: 'Open and Shut Case', of: ['gavel', 'scone'], a: { dmg: 22, art: 35 } },
};
export const STATS = {
  might: { name: 'Might', does: '+4% damage with swords, axes and spears' }, nimble: { name: 'Nimble', does: '+4% damage with daggers and bows, +0.3% critical' },
  wit: { name: 'Wit', does: '+4% damage with staffs, +2% weapon art damage' }, grit: { name: 'Grit', does: '+3% health, +1% defence' }, luck: { name: 'Luck', does: '+1.5% gold and +2% rarer finds' },
};
// Four trees. max = ranks; each row needs 4 more points in the same tree than the row above.
export const TREES = {
  bruiser: { name: 'Bruiser', c: '#ff6a4a', skills: {
    fist: { name: 'Heavy Hand', does: '+5% damage a rank', max: 5 }, thick: { name: 'Thick Skin', does: '+6% health a rank', max: 5 },
    follow: { name: 'Follow Through', does: 'Third hit in a row does +15% a rank', max: 4 }, shrug: { name: 'Shrug It Off', does: '-4% damage taken a rank', max: 4 },
    rage: { name: 'Short Fuse', does: '+10% damage a rank below a third of your health', max: 4 }, quake: { name: 'Hard Landing', does: 'Landing from a height hurts foes nearby, 40% of a hit a rank', max: 3 },
    drain: { name: 'Finders Healers', does: 'Beating a foe heals 1% a rank', max: 4 }, last: { name: 'Out on Appeal', does: 'Once a climb, survive a killing blow', max: 1 } } },
  rogue: { name: 'Crook', c: '#ffc42e', skills: {
    pockets: { name: 'Deep Pockets', does: '+8% gold a rank', max: 5 }, eye: { name: 'Eye for a Bargain', does: '+8% rarer finds a rank', max: 5 },
    crit: { name: 'Cheap Shot', does: '+2% critical chance a rank', max: 5 }, back: { name: 'Backstabber', does: '+12% damage from behind a rank', max: 4 },
    sack: { name: 'Bigger Sack', does: '+4 sack spaces a rank', max: 4 }, nerve: { name: 'Nerves of Steel', does: 'Nerve grows 10% faster a rank', max: 4 },
    bail: { name: 'Bail Money', does: 'Keep 10% of your sack a rank when you fall', max: 4 }, silver: { name: 'Silver Tongue', does: 'All prices 3% better a rank', max: 4 } } },
  scholar: { name: 'Scholar', c: '#5aa9ff', skills: {
    study: { name: 'Quick Study', does: '+5% XP a rank', max: 5 }, focus: { name: 'Focus', does: 'Spirit refills 10% faster a rank', max: 5 },
    artful: { name: 'Artful', does: '+8% weapon art damage a rank', max: 5 }, elem: { name: 'Element of Surprise', does: 'Burn, freeze and lightning +3% likely a rank', max: 4 },
    brew: { name: 'Strong Brew', does: 'Flasks heal 6% more a rank', max: 4 }, know: { name: 'Know Your Enemy', does: '+5% damage a rank to foes you have beaten 10 times', max: 4 },
    flask: { name: 'Extra Flask', does: '+1 flask a rank', max: 3 }, echo: { name: 'Echo', does: '12% a rank that a weapon art is free', max: 3 } } },
  climber: { name: 'Climber', c: '#6fdc6a', skills: {
    legs: { name: 'Strong Legs', does: '+3% running speed a rank', max: 4 }, hands: { name: 'Quick Hands', does: '+4% swing speed a rank', max: 5 },
    rope: { name: 'Rope Trick', does: 'Climb ladders 20% faster a rank', max: 3 }, dash: { name: 'Quick Getaway', does: 'Dash is ready 12% sooner a rank', max: 4 },
    stomp: { name: 'Stomp', does: 'Land on foes to hurt them, 50% of a hit a rank', max: 3 }, air: { name: 'Air of Menace', does: '+7% damage in mid-air a rank', max: 4 },
    steady: { name: 'Steady', does: 'Safe for a little longer after a hit, +12% a rank', max: 3 }, second: { name: 'Second Wind', does: 'Each new room heals 1% a rank', max: 4 } } },
};

// --- merchants. nature = the strategy each one plays, every time, for the whole game ---
export const NATURES = {
  copy: { name: 'Mirror', does: 'Does today whatever you did last time' }, grudge: { name: 'Elephant', does: 'Kind until you cheat once, then never again' },
  saint: { name: 'Saint', does: 'Forgives one trick. Two in a row is different' }, shark: { name: 'Shark', does: 'Cheats every single time' },
  gambler: { name: 'Creature of Habit', does: 'Repeats what worked, changes what did not' },
};
export const MERCHANTS = {
  hob: { name: 'Hob Nail', job: 'Weapons', sells: ['weapon'], nature: 'copy', hi: ['“What you give is what you get.”', '“I keep a tidy ledger.”'], c: '#ff8a4a' },
  dolores: { name: 'Dolores Claymore', job: 'Armour', sells: ['body', 'head', 'feet', 'shield'], nature: 'grudge', hi: ['“I have an excellent memory.”', '“My last husband lied once.”'], c: '#c77bff' },
  bless: { name: 'Auntie Bless', job: 'Flasks and food', sells: ['brew'], nature: 'saint', hi: ['“Oh, you look thin, love.”', '“Everybody slips up now and then.”'], c: '#6fdc6a' },
  slick: { name: 'Slick Rick Shaw', job: 'Odds and ends', sells: ['ring', 'charm', 'weapon'], nature: 'shark', hi: ['“Trust me. Everyone does, once.”', '“Would this face lie?”'], c: '#ffc42e' },
  pavlova: { name: 'Madame Pavlova', job: 'Rings and charms', sells: ['ring', 'charm'], nature: 'gambler', hi: ['“If it worked, darling, do it again.”', '“I hear a bell. I raise my prices.”'], c: '#ff7fb5' },
};
// Your share of a fair price when selling. First letter is you, second is them: F = fair, C = cheat. Cheating a fair trader pays most, mutual cheating hurts both.
export const PAY = { FF: 1, CF: 1.35, FC: .55, CC: .75 };

export const BREWS = {
  flask: { name: 'Flask refill', does: 'One more flask for the next climb', cost: 12 }, luck: { name: 'Four-Leaf Cordial', does: '+15 Luck until you come home', cost: 40 }, might: { name: 'Fighting Talk Tea', does: '+15% damage until you come home', cost: 40 },
  hide: { name: 'Thick Gravy', does: '-15% damage taken until you come home', cost: 40 }, bond: { name: 'Bail Bond', does: 'If you fall, keep half your sack', cost: 60 },
};
export const ELITES = { swift: { name: 'Hasty', c: '#7fe6ff' }, tough: { name: 'Stubborn', c: '#9fe06a' }, angry: { name: 'Furious', c: '#ff6a4a' }, rich: { name: 'Wealthy', c: '#ffc42e' }, thorny: { name: 'Prickly', c: '#c77bff' } };
// The village fund: big things to spend gold on. Each one appears in the village for good.
export const FUND = {
  lamps: { name: 'Street lamps', does: '+6% XP', cost: 800 }, well: { name: 'A wishing well', does: 'One more flask on every climb', cost: 2500 }, bunting: { name: 'Bunting', does: 'Shops pay you 8% more', cost: 8000 },
  garden: { name: 'A flower garden', does: '+8% health', cost: 20000 }, bell: { name: 'A bell tower', does: 'Every climb starts at x1.15 nerve', cost: 60000 }, statue: { name: 'A statue of you', does: '+12% gold. The nose is not quite right', cost: 200000 },
};
// Today's Climb has one twist for each day of the week, Sunday first, so people can learn the week and have a favourite.
export const TWISTS = [
  { k: 'sharp', name: 'Sharp-Tongue Sunday', does: 'Objections do triple damage' }, { k: 'money', name: 'Money Monday', does: 'Double gold, but foes hit a third harder' },
  { k: 'glass', name: 'Two-for Tuesday', does: 'You deal double damage and have two thirds of your health' }, { k: 'wanted', name: 'Wanted Wednesday', does: 'Named foes everywhere, with better loot' },
  { k: 'dry', name: 'Thirsty Thursday', does: 'No flasks, but foes often drop hearts' }, { k: 'furry', name: 'Furry Friday', does: 'A level 7 companion comes with you' },
  { k: 'steel', name: 'Steely Saturday', does: 'Your nerve grows twice as fast' },
];
// Companions. One walks with you at a time; v is the strength of its trick at level 1 and level 10.
export const PETS = {
  cat: { name: 'Purr-jury', say: 'Was never there. Would do it again.', does: 'Pounces on a nearby foe every 3 seconds for #% of your damage', v: [40, 110] },
  dog: { name: 'Paw Enforcement', say: 'A good boy. In fact, the best on the force.', does: 'Fetches loot from #% further away', v: [60, 240] },
  duck: { name: 'Witness Pro-duck-tion', say: 'Not its real name. Not a real duck, officially.', does: 'Takes a hit for you, once every # seconds', v: [40, 18] },
  hog: { name: 'Hedge Fund', say: 'Past performance is no guide to future prickles.', does: 'Finds you #% more gold', v: [10, 35] },
  bee: { name: 'Plea Bee', say: 'Honey, I am out on bail.', does: 'Heals #% every 4 seconds while you are under half health', v: [2, 5] },
};
export const PET_AT = [1, 3, 6, 10, 15]; // outlaws caught when a new one joins you
// Outlaws on the village posters. None of them is anybody real.
export const OUTLAWS = ['Jay Walker', 'Lou Pole', 'Miss Demeanour', 'Rob Berry', 'Al Ibi', 'Sue Yoo', 'Grand Theft Otto', 'Barb Dwyer', 'Phil T. Lucre', 'Laurence Disorder', 'Perry Jury', 'Art Heist', 'Hugh Dunnit', 'Connie Artist', 'Bill Dodger', 'Stan Dover', 'Nick Nack', 'Polly Graph', 'Mo Tive', 'Crystal Meddler', 'Robyn Graves', 'Emma Bezzle', 'Paul Tree Crime', 'Ann Archy'];
export const BOUNTY = [{ name: 'Easy', up: 0, hp: 1, r: 2, pay: 7 }, { name: 'Fair', up: 2, hp: 1.25, r: 3, pay: 14 }, { name: 'Bold', up: 4, hp: 1.5, r: 3, pay: 28 }];
export const FEATS = {
  wanted: { name: 'Bounty Hunter', does: 'Bring down 10 outlaws from the posters', need: 10, of: 'bounties' },
  honour: { name: 'Honour Among Thieves', does: 'Split a chest fairly with 5 convicts', need: 5, of: 'splits' }, rat: { name: 'No Honour At All', does: 'Steal a chest from 5 trusting convicts', need: 5, of: 'steals' },
  first: { name: 'First Offence', does: 'Beat a foe', need: 1, of: 'kills' }, k100: { name: 'Serial Offender', does: 'Beat 100 foes', need: 100, of: 'kills' }, k1000: { name: 'Menace to Society', does: 'Beat 1,000 foes', need: 1000, of: 'kills' },
  again: { name: 'Double Jeopardy', does: 'Beat 3 reopened bosses', need: 3, of: 'rematches' },
  fund: { name: 'Pillar of the Community', does: 'Build everything in the village fund', need: 6, of: 'fund' },
  lots: { name: 'Going, Going, Gone', does: 'Win 5 auctions', need: 5, of: 'lots' },
  objects: { name: 'Sustained', does: 'Hit 25 foes as their ! turns red', need: 25, of: 'objections' },
  nerve2: { name: 'Bold as Brass', does: 'Bring a sack home at x2 nerve', need: 2, of: 'bestNerve' }, nerve4: { name: 'Nerves of Steel Wool', does: 'Bring a sack home at x4 nerve', need: 4, of: 'bestNerve' },
  haul1: { name: 'Nice Little Earner', does: 'Bank 1,000 gold in one trip', need: 1000, of: 'bestHaul' }, haul2: { name: 'Daylight Robbery', does: 'Bank 25,000 gold in one trip', need: 25000, of: 'bestHaul' },
  sold: { name: 'Fence', does: 'Sell 100 things', need: 100, of: 'sold' }, read: { name: 'Judge of Character', does: 'Work out all five merchants', need: 5, of: 'read' },
  nose: { name: 'Nosy', does: 'Find 5 hidden treasures', need: 5, of: 'pieces' }, setone: { name: 'The Full Set', does: 'Finish one set of hidden treasure', need: 1, of: 'sets' }, setall: { name: 'Nothing Left to Hide', does: 'Finish every set of hidden treasure', need: Object.keys(SETS).length, of: 'sets' },
  rooms: { name: 'Know the Area', does: 'See 60 rooms', need: 60, of: 'rooms' }, fits: { name: 'Dressed for the Occasion', does: 'Wear a full outfit', need: 1, of: 'outfits' }, uniq: { name: 'Collector', does: 'Find 12 one-of-a-kind items', need: 12, of: 'uniques' }, elite: { name: 'Repeat Offenders', does: 'Beat 50 named foes', need: 50, of: 'elites' },
  forge: { name: 'Plus One', does: 'Forge something to +10', need: 10, of: 'bestPlus' }, lv50: { name: 'Half-Century', does: 'Reach level 50', need: 50, of: 'lv' }, days: { name: 'Community Spirit', does: 'Finish 30 community service jobs', need: 30, of: 'jobs' }, free: { name: 'Case Dismissed', does: 'Beat the Judge', need: 1, of: 'wins' }, top: { name: 'Paid in Full', does: 'Beat The Final Bill, at the very top', need: 1, of: 'finals' }, rooms2: { name: 'Estate Agent', does: 'See 150 rooms', need: 150, of: 'rooms' },
};
