// Monster behaviour. No DOM here, so battles can be simulated in node.
// moves: k = quick (guard it) | heavy (dodge it) | cast (guard or dodge halves it) | none | own (custom `run`)
//        tell = what you can see before it happens; means = what the journal says once you have learned it
// facts: [key, clue from Study, proven fact]. The first is the monster's secret: prove it to master the monster.
import { PALS, BOND_UP } from './pals.js';
export const AREAS = ['Mossmeadow', 'Sunken Fen', 'Ashen Crypt', 'Frostfang Peaks', 'Ember Deep'];
export const TOOLS = {
  blade: { n: 'Blade', base: 1, melee: 1, phys: 1 },
  hammer: { n: 'Hammer', base: 1.1, melee: 1, phys: 1 },
  bow: { n: 'Bow', base: .9, phys: 1 },
  fire: { n: 'Fire', base: 1.1, mp: 1 },
  frost: { n: 'Frost', base: 1.1, mp: 1 },
  spark: { n: 'Spark', base: 1.1, mp: 1 },
};
/** Hunter perks: one choice for every five beasts mastered. */
export const PERKS = {
  scholar: { n: 'Field Scholar', icon: 'study', t: 'You take half damage while studying.' },
  feet: { n: 'Light Feet', icon: 'dodge', t: 'Dodging halves damage from quick moves too.' },
  wind: { n: 'Second Wind', icon: 'seal', t: 'Once a fight, survive a killing blow.' },
  first: { n: 'First Strike', icon: 'blade', t: 'Your first hit in a fight does +50%.' },
  spikes: { n: 'Spiked Shield', icon: 'guard', t: 'Blocking a quick move hurts the attacker.' },
  tap: { n: 'Mana Tap', icon: 'vial', t: 'Hitting a weak point restores 1 mana.' },
  cruel: { n: 'Opportunist', icon: 'hammer', t: 'Stunned beasts take 25% more damage.' },
  brew: { n: 'Strong Brew', icon: 'potion', t: 'Potions in a fight heal half as much again.' },
};
/** Instinct: each beast you read right fills it by one, a clean hit drains one. Full, it buys one big move. */
export const INSTINCT = 3;
/** Weapon ranks: weak points hit with a weapon or spell make it stronger for good. */
export const RANKS = [10, 35, 90], RANK_UP = .08;
export const rankOf = (skill, t) => RANKS.filter(n => (skill?.[t] || 0) >= n).length;
const quiet = b => b.act_ === 'guard' || b.act_ === 'study';

export const MON = {
  // ---------- Mossmeadow ----------
  gloop: {
    name: 'Gloop', area: 0, hp: 60, atk: 8.5, res: { blade: .3, hammer: 2, bow: .6, fire: 1.1 },
    look: 'A jelly that ate a garden and is eyeing up the gardener.',
    moves: {
      quiver: { k: 'quick', d: 1, tell: 'It quivers, ready to slap. Looks quick.', means: 'Fast slap. Guard.' },
      tall: { k: 'heavy', d: 2, tell: 'It slowly stretches up tall. Looks heavy.', means: 'Body slam. Dodge!' },
      idle: { k: 'none', tell: 'It wobbles and digests something.', means: 'Harmless.' },
    },
    facts: [
      ['squash', 'No bones, no skin. What would flatten it?', 'Hammers squash it for double damage.'],
      ['split', 'Every nick heals over in an instant.', 'Blades split it. Each blob makes it hit harder.'],
      ['splat', 'When it stands tall, it can only fall one way.', 'Dodge the tall slam and it splats flat, wide open.'],
    ],
    dmg: b => 1 + .3 * (b.m.st.blobs || 0),
    hit(b, c) {
      const s = b.m.st;
      if (c.t === 'blade') { if ((s.blobs || 0) < 2) { s.blobs = (s.blobs || 0) + 1; c.msg = 'The cut heals, and a new blob joins the fight. Uh-oh.'; } else c.msg = 'The cut seals itself shut.'; b.learn('split'); }
      if (c.t === 'hammer') { if (s.blobs) { s.blobs--; c.msg = 'SPLAT! A blob is squashed too.'; } else c.msg = 'SPLAT! Goo everywhere.'; b.learn('squash'); }
    },
    dodged(b) { b.expose(2.4, 1, 'It slams down and splats flat!', 'flat'); b.learn('splat'); },
  },
  bristleback: {
    name: 'Bristleback', area: 0, hp: 78, atk: 10, res: { blade: .5, hammer: .5, bow: .55, fire: .65 },
    look: 'Half boar, half pincushion, all bad mood.',
    moves: {
      snort: { k: 'quick', d: 1.1, tell: 'It snorts and paws the dirt.', means: 'Tusk jab. Guard.' },
      ball: { k: 'heavy', d: 2.1, tell: 'It curls into a ball of quills.', means: 'Rolling charge. Dodge, and never punch it.' },
      idle: { k: 'none', tell: 'It snuffles about for acorns.', means: 'Harmless.' },
    },
    facts: [
      ['belly', 'Quills on top. What is underneath?', 'Dodge the roll: it crashes and shows its soft belly.'],
      ['quills', 'Those quills point outwards for a reason.', 'Melee on a curled Bristleback hurts you instead.'],
      ['curl', 'Curled up, nothing much gets through.', 'While curled, it shrugs off every weapon.'],
    ],
    hit(b, c) {
      if (b.m.move !== 'ball') return;
      c.mult = .2; b.learn('curl');
      if (c.melee) { c.msg = 'Your swing meets a wall of quills. Ouch!'; b.hurt(b.m.atk * .7); b.learn('quills'); } else c.msg = 'It glances off the quills.';
    },
    dodged(b, mv) { if (mv === 'ball') { b.expose(3, 2, 'It rolls past, hits a tree and lands belly up!', 'belly'); b.learn('belly'); } },
  },
  sporeling: {
    name: 'Sporeling', area: 0, hp: 68, atk: 8.5, res: { blade: .6, hammer: .6, bow: .75, fire: .9 },
    look: 'Smiles at everyone. Has never once been a fun guy.',
    moves: {
      butt: { k: 'quick', d: 1, tell: 'It lowers its cap at you.', means: 'Headbutt. Guard.' },
      swell: { k: 'own', tell: 'Its cap swells and glows with spores.', means: 'Poison cloud. Pop it from range!' },
      idle: { k: 'none', tell: 'It hums a damp little tune.', means: 'Harmless.' },
    },
    facts: [
      ['pop', 'A swollen cap is like a balloon.', 'Bow or fire at the swollen cap bursts it, for huge damage.'],
      ['puff', 'Touch it and it puffs.', 'Melee hits shake loose poison spores.'],
      ['cloud', 'You cannot block or sidestep air.', 'The spore cloud ignores guard and dodge.'],
    ],
    hit(b, c) {
      if (b.m.move === 'swell' && !c.melee) { c.mult = 2.8; c.msg = 'POP! The swollen cap bursts!'; b.cancel(1); b.learn('pop'); return; }
      if (c.melee) { b.poison(2); c.msg = 'Spores puff into your face.'; b.learn('puff'); }
    },
    run(b) { b.say('A choking cloud rolls over you!'); b.hurt(b.m.atk * 1.5); b.poison(3); b.learn('cloud'); },
  },
  gloamwing: {
    name: 'Gloamwing', area: 0, hp: 55, atk: 10, res: { bow: .5, fire: .6, frost: .7, spark: 1 },
    look: 'Blind as a bat. Is a bat. Very sensitive about it.',
    moves: {
      dive: { k: 'quick', d: 1.1, tell: 'It folds its wings to dive.', means: 'Dive bite. Guard.' },
      listen: { k: 'own', tell: 'It shuts its eyes. Its ears swivel.', means: 'Hunting by sound. Guard or Study: keep still!' },
      idle: { k: 'none', tell: 'It flaps in lazy circles.', means: 'Harmless.' },
    },
    facts: [
      ['quiet', 'It closes its eyes. So how does it find you?', 'Stay silent while it listens and it hits a wall.'],
      ['high', 'It hovers just out of reach.', 'In the air, blade and hammer always miss.'],
      ['noise', 'Every swing makes a sound.', 'Any noise while it listens brings a savage bite.'],
    ],
    hit(b, c) { if (c.melee) { c.mult = 0; c.msg = 'It flits up over your swing.'; b.learn('high'); } },
    run(b) {
      if (quiet(b)) { b.expose(2.6, 2, 'Silence... THUD. It flies into a wall!'); b.learn('quiet'); } else { b.say('It heard that! Fangs out of nowhere!'); b.hurt(b.m.atk * 2); b.learn('noise'); }
    },
  },
  burrow: {
    name: 'Burrowmaw', area: 0, hp: 74, atk: 10, res: { blade: .45, hammer: .5, bow: .45, fire: .6 },
    look: 'Digs through hillsides, gardens and, lately, hunters.',
    moves: {
      swipe: { k: 'quick', d: 1.1, tell: 'It draws back a paw full of claws.', means: 'Claw swipe. Guard.' },
      dig: { k: 'heavy', d: 2, tell: 'It dives underground. The soil trembles.', means: 'Erupts beneath you. Dodge, or thump the ground!' },
      idle: { k: 'none', tell: 'Its nose wriggles in every direction.', means: 'Harmless.' },
    },
    facts: [
      ['thump', 'It feels everything through the ground.', 'Hammer the ground while it tunnels: it pops out, stunned.'],
      ['dirt', 'Where did it go?', 'Underground, blades, arrows and magic only hit soil.'],
      ['lamp', 'That lamp on its head is for you, not for it.', 'Fire dazzles it above ground, and it loses its turn.'],
    ],
    hit(b, c) {
      const s = b.m.st;
      if (b.m.move === 'dig') { if (c.t === 'hammer') { c.mult = 2.2; c.msg = 'THUMP! It shoots out of the ground!'; b.expose(2.2, 2); b.learn('thump'); } else { c.mult = 0; c.msg = 'You attack a patch of soil.'; b.learn('dirt'); } } else if (c.t === 'fire' && !s.lamp) { s.lamp = 4; c.msg = 'It covers its eyes and stumbles!'; b.cancel(0); b.learn('lamp'); }
    },
    end(b) { if (b.m.st.lamp) b.m.st.lamp--; },
  },
  copycat: {
    name: 'Copycat', area: 0, hp: 72, atk: 9.5, res: { blade: .55, hammer: .5, bow: .55, fire: .7 }, opener: 'claw',
    look: 'She has been watching hunters. She has notes.',
    moves: {
      claw: { k: 'quick', d: 1, tell: 'Her claws slide out, one by one.', means: 'Scratch. Guard.' },
      pounce: { k: 'heavy', d: 1.9, tell: 'She crouches low and wiggles her bottom.', means: 'Pounce. Dodge!' },
      lid: { k: 'none', tell: 'She lifts a pan lid, just like your shield.', means: 'Copying your guard. Hits barely land.' },
      roll: { k: 'own', tell: 'She tucks her head in, just like you did.', means: 'Copying your roll. She cannot do it!' },
      stare: { k: 'none', tell: 'She sits and studies you right back.', means: 'Copying your study. Hit her freely.' },
    },
    facts: [
      ['trip', 'She copies whatever you just did. What can a cat not copy?', 'Dodge, and she tries to roll too. She lands on her head, dazed.'],
      ['lid', 'That pan lid looks familiar.', 'Guard, and she guards next: your hits bounce off the lid.'],
      ['stare', 'She would love to write a book of her own.', 'Study her, and she spends her next turn studying you.'],
    ],
    hit(b, c) { if (b.m.move === 'lid') { c.mult = .15; c.msg = 'CLONK! Right on the pan lid.'; b.learn('lid'); } },
    run(b) { b.expose(2.6, 1, 'She rolls, squeaks, and stops upside down.', 'tumble'); b.learn('trip'); },
    end(b) { if (b.m.move === 'stare') b.learn('stare'); },
    // Copies follow only her own attacks, so nobody can trade guards with her for ever.
    next(b, r) { const copy = ['claw', 'pounce'].includes(b.m.move) && { guard: 'lid', dodge: 'roll', study: 'stare' }[b.act_]; return copy || (r < .5 ? 'claw' : 'pounce'); },
  },
  stag: {
    name: 'Moonhart', moon: 1, area: 0, hp: 105, atk: 10, rich: 4, res: { blade: .3, hammer: .3, bow: .3, fire: .3, frost: .3, spark: .3 }, opener: 'idle',
    look: 'Comes with the full moon. It is hunting for a worthy hunter.', bye: 'Moonhart bows to you, and melts into the moonlight.',
    moves: {
      jab: { k: 'quick', d: 1, tell: 'It lowers its antlers at you.', means: 'Antler jab. Guard.' },
      leap: { k: 'heavy', d: 2, tell: 'It rears up, hooves in the air.', means: 'Flying leap. Dodge!' },
      stars: { k: 'own', tell: 'It looks up. The stars begin to fall.', means: 'Starfall. Stand still, Study, and make a wish!' },
      idle: { k: 'none', tell: 'It watches you closely, breathing silver.', means: 'Harmless. It is judging you.' },
    },
    facts: [
      ['trust', 'It is not your weapon that is being tested.', 'Spend a full Instinct on it, and it kneels to you.'],
      ['wish', 'What do you do when you see a falling star?', 'Study the falling stars: your wish fills two Instinct gems.'],
      ['light', 'It is made mostly of moonbeams.', 'Ordinary attacks barely scratch it.'],
    ],
    pose: b => b.calm ? 'kneel' : 0,
    hit(b, c) { c.msg = 'Your attack slides through the moonlight.'; b.learn('light'); },
    sensed(b) { b.expose(2.2, 3, 'It saw you trust yourself. It kneels.', 'kneel'); b.learn('trust'); },
    run(b) {
      if (b.act_ === 'study') { b.say('You make a wish. A star lands softly in your hands.'); b.read(); b.read(); b.learn('wish'); return; }
      b.say('Stars rain down all around you!'); b.hurt(b.m.atk * 1.5 * (b.act_ === 'guard' ? .5 : b.act_ === 'dodge' ? .7 : 1));
    },
    zero(b) { b.calm = 1; return false; },
  },
  troll: {
    name: 'Mother Grumble', boss: 1, area: 0, hp: 150, atk: 11, res: { blade: .65, hammer: .65, bow: .6, fire: 1.2 },
    look: 'Troll matriarch. Her wounds close faster than her mouth.',
    moves: {
      back: { k: 'quick', d: 1, tell: 'She drops her club low.', means: 'Backhand swipe. Guard.' },
      club: { k: 'heavy', d: 2.1, tell: 'She heaves the club overhead.', means: 'Crushing blow. Dodge!' },
      eat: { k: 'own', tell: 'She pulls a haunch of meat from her belt.', means: 'Snack heals her. Knock it away: hammer or bow.' },
      idle: { k: 'none', tell: 'She scratches and grumbles.', means: 'Harmless.' },
    },
    facts: [
      ['burn', 'Her wounds knit shut. Burns never do.', 'Fire stops her healing for three turns.'],
      ['regen', 'Look closely: yesterday\'s cuts are gone.', 'She heals every turn unless she is burnt.'],
      ['snack', 'She guards her lunch better than herself.', 'Hammer or bow knocks the snack away and hurts her.'],
    ],
    hit(b, c) {
      const s = b.m.st;
      if (c.t === 'fire') { s.burn = 4; c.mult = 1.5; c.msg = 'Her wounds sizzle. They stop closing!'; b.learn('burn'); }
      if (b.m.move === 'eat' && (c.t === 'hammer' || c.t === 'bow')) { c.mult = 2.4; c.msg = 'You knock lunch out of her hand!'; b.cancel(0); b.learn('snack'); }
    },
    run(b) { b.say('She wolfs it down and her wounds close.'); b.heal(.2); },
    end(b) { const s = b.m.st; if (s.burn) s.burn--; else if (b.m.hp < b.m.max) { b.heal(.06, 'Her flesh knits back together.'); b.learn('regen'); } },
  },

  // ---------- Sunken Fen ----------
  toad: {
    name: 'Bog Gulper', area: 1, hp: 123, atk: 12, res: { blade: .5, hammer: .2, bow: .55, fire: .4, frost: .6, spark: .7 },
    look: 'Mostly mouth. The rest is gas.',
    moves: {
      tongue: { k: 'quick', d: 1.1, tell: 'Its tongue flicks out, tasting the air.', means: 'Tongue lash. Guard.' },
      gape: { k: 'heavy', d: 2.3, tell: 'Its mouth gapes wide and sucks in air.', means: 'Swallow. Dodge, or light the gas with fire!' },
      idle: { k: 'none', tell: 'It burps. The bubble is green.', means: 'Harmless. Rude.' },
    },
    facts: [
      ['gas', 'It burps green. Marsh gas burns, you know.', 'Fire into its open mouth ignites the gas inside.'],
      ['bounce', 'Its belly jiggles like a drum.', 'Hammers just bounce off its rubbery hide.'],
      ['wet', 'It is dripping wet, on the outside.', 'Fire fizzles on its wet skin.'],
    ],
    hit(b, c) {
      if (c.t === 'fire') { if (b.m.move === 'gape') { c.mult = 4; c.msg = 'KABOOM! The gas in its belly goes up!'; b.cancel(1); b.learn('gas'); } else { c.msg = 'Pssht. The flame fizzles on wet skin.'; b.learn('wet'); } }
      if (c.t === 'hammer') { c.msg = 'Boing! The hammer bounces off.'; b.learn('bounce'); }
    },
  },
  wisp: {
    name: 'Willow Wisp', area: 1, hp: 84, atk: 12, res: { frost: 2.4, spark: .8 },
    look: 'A friendly light that leads travellers home. Not their home.',
    moves: {
      bright: { k: 'own', tell: 'It flares blindingly bright.', means: 'Searing flash. Guard blocks all of it.' },
      dim: { k: 'own', tell: 'It dims and drifts close to you.', means: 'Steals mana. Dodge!' },
      idle: { k: 'none', tell: 'It bobs along, smiling.', means: 'Harmless.' },
    },
    facts: [
      ['snuff', 'It is only a flame. How do you put out a flame?', 'Frost snuffs it out for massive damage.'],
      ['through', 'There is nothing solid there to hit.', 'Weapons pass straight through it.'],
      ['feed', 'It leans towards your torch, hungry.', 'Fire feeds it: it heals and grows.'],
    ],
    dmg: b => 1 + .2 * (b.m.st.fed || 0),
    hit(b, c) {
      if (c.phys) { c.mult = 0; c.msg = 'It passes right through the flame.'; b.learn('through'); }
      if (c.t === 'fire') { c.heal = .2; b.m.st.fed = Math.min(2, (b.m.st.fed || 0) + 1); c.msg = 'It drinks the fire and grows!'; b.learn('feed'); }
      if (c.t === 'frost') { c.msg = 'Hsssss! The flame gutters and shrinks.'; b.m.st.fed = 0; b.learn('snuff'); }
    },
    run(b, mv) {
      if (mv === 'bright') { if (b.act_ === 'guard') b.say('You hide behind your shield. The flash does nothing.'); else { b.say('A searing flash!'); b.hurt(b.m.atk * 1.4 * this.dmg(b)); } } else if (b.act_ === 'dodge') b.say('It drifts through the spot where you were.');
      else { b.say('Cold fingers of light pull at your magic.'); b.hurt(b.m.atk * .4); b.p.mp = Math.max(0, b.p.mp - 1); }
    },
  },
  crab: {
    name: 'Boulderback', area: 1, hp: 89, atk: 12, res: {}, init: { plates: 3 },
    look: 'A hermit crab that moved into a hill.',
    moves: {
      snip: { k: 'quick', d: 1, tell: 'One claw goes click, click, click.', means: 'Quick snip. Guard.' },
      raise: { k: 'heavy', d: 2, tell: 'It lifts its great claw to the sky.', means: 'Claw slam. Dodge!' },
      idle: { k: 'none', tell: 'It settles down, pretending to be a rock.', means: 'Harmless.' },
    },
    facts: [
      ['shock', 'Stone heated then cooled too fast...', 'Fire, then frost: the whole shell shatters at once.'],
      ['shell', 'Is there a soft crab under all that?', 'Until the shell breaks, almost nothing gets in.'],
      ['crack', 'Each heavy knock leaves a crack.', 'Three hammer blows break the shell.'],
    ],
    hit(b, c) {
      const s = b.m.st;
      if (!s.plates) { c.mult = 1.9; return; }
      c.mult = .12;
      if (c.t === 'hammer') { s.plates--; c.mult = .5; c.msg = s.plates ? 'CRACK! A fissure runs through the shell.' : 'CRUNCH! The shell falls apart!'; b.learn('crack'); } else if (c.t === 'fire') { s.hot = 3; c.msg = 'The rock shell glows red hot.'; } else if (c.t === 'frost' && s.hot) { s.plates = 0; s.hot = 0; c.mult = 2; c.msg = 'CRACK-BOOM! The hot shell shatters!'; b.cancel(1); b.learn('shock'); } else { c.msg = 'Clang. Solid rock.'; b.learn('shell'); }
    },
    end(b) { if (b.m.st.hot) b.m.st.hot--; },
  },
  mudling: {
    name: 'Mudling', area: 1, hp: 95, atk: 12, res: { blade: .4, hammer: .4, bow: .3, fire: .3, frost: .5, spark: .5 },
    look: 'The bog got up one morning and never sat back down.',
    moves: {
      fist: { k: 'heavy', d: 1.9, tell: 'It scoops up a huge dripping fist.', means: 'Mud hammer. Dodge!' },
      slap: { k: 'quick', d: 1, pose: 'idle', tell: 'Its arm sloshes back.', means: 'Wet slap. Guard.' },
      ooze: { k: 'own', tell: 'It sinks, drawing up mud from below.', means: 'Heals itself. Freeze it!' },
    },
    facts: [
      ['shatter', 'Frozen mud is as brittle as glass.', 'Freeze it, then hammer it: it shatters.'],
      ['soak', 'Your hits sink in and vanish.', 'Wet mud soaks up nearly every blow.'],
      ['freeze', 'It is mostly water.', 'Frost freezes it solid for two turns.'],
    ],
    hit(b, c) { if (c.t === 'frost') { c.msg = 'It freezes solid mid-squelch!'; b.expose(1, 2, null, 'frozen'); b.learn('freeze'); } else { c.msg = c.t === 'fire' ? 'The mud bakes, cracks, and oozes back.' : 'Shlup. The mud soaks it up.'; b.learn('soak'); } },
    stunHit(b, c) { if (c.t === 'hammer') { c.mult = 4.2; c.msg = 'SMASH! Frozen mud flies everywhere!'; b.wake(); b.learn('shatter'); } else if (c.t === 'fire') { c.mult = .3; c.msg = 'Oops. You thawed it out.'; b.wake(); } else { c.mult = .9; c.msg = 'You chip at the ice.'; } },
    run(b) { b.say('It slurps up fresh mud.'); b.heal(.15); },
  },
  siren: {
    name: 'Croonella', area: 1, hp: 92, atk: 11, res: { blade: .55, hammer: .6, bow: .55, fire: .6, frost: .5, spark: .8 },
    look: 'Voice of an angel. Teeth of something else.',
    moves: {
      slap: { k: 'quick', d: 1, tell: 'Her tail twitches. Her claws flex.', means: 'Claw slap. Guard.' },
      wave: { k: 'heavy', d: 1.9, tell: 'She slowly draws up a wall of water.', means: 'Crashing wave. Dodge!' },
      song: { k: 'own', tell: 'She shuts her eyes and starts to sing...', means: 'Lullaby. Drown it out: hammer or spark!' },
    },
    facts: [
      ['loud', 'Such a delicate tune. It needs total silence.', 'A hammer clang or a spark thunderclap shatters her song.'],
      ['sleep', 'Your eyelids are getting heavy.', 'Hear the whole song and you nod off while she feeds.'],
      ['soft', 'She does not seem to notice quiet things.', 'Blades, arrows, fire and frost are too quiet to stop the song.'],
    ],
    hit(b, c) {
      if (b.m.move !== 'song') return;
      if (c.t === 'hammer' || c.t === 'spark') { c.mult = 2.6; c.msg = c.t === 'hammer' ? 'CLANNNG! Her high note cracks!' : 'KRAKA-BOOM! Nobody can sing over that!'; b.cancel(1); b.learn('loud'); } else { c.msg = 'She sings on, undisturbed.'; b.learn('soft'); }
    },
    run(b) { b.say('Your eyes close... She leans in and bites.'); b.hurt(b.m.atk * .8); b.heal(.08, 'She licks her lips.'); b.p.stone = 1; b.sleep = 1; b.learn('sleep'); },
  },
  plume: {
    name: 'Lord Plume', area: 1, hp: 92, atk: 10.5, res: { blade: .55, hammer: .5, bow: .5, fire: .75, frost: .55, spark: .6 }, opener: 'peck',
    look: 'Has a hundred eyes and wants yours on him too.',
    moves: {
      peck: { k: 'quick', d: 1.1, tell: 'His neck draws back like a spring.', means: 'Peck. Guard.' },
      leap: { k: 'heavy', d: 2, tell: 'He flutters up, spurs first.', means: 'Flying kick. Dodge!' },
      display: { k: 'own', tell: 'He fans out his tail and shuts his eyes. Ahem.', means: 'He wants an audience. Study him!' },
    },
    facts: [
      ['admire', 'All that effort, and nobody is looking.', 'Study him while he shows off: he takes a long, deep bow.'],
      ['rude', 'He cannot bear to be interrupted.', 'Attack during the show and he is furious: he hits harder.'],
      ['singe', 'Such long, dry feathers.', 'Fire singes his tail, and he spends a turn fussing over it.'],
    ],
    dmg: b => b.m.st.cross ? 1.3 : 1,
    hit(b, c) {
      const s = b.m.st;
      if (b.m.move === 'display') { c.mult = .3; s.cross = 4; c.msg = 'You hit him mid-pose. He is OUTRAGED.'; b.learn('rude'); } else if (c.t === 'fire' && !s.singe) { s.singe = 5; c.msg = 'Not the feathers! He beats out the flames.'; b.cancel(0); b.learn('singe'); }
    },
    run(b) {
      if (b.act_ === 'study') { b.m.st.cross = 0; b.expose(2.8, 2, 'You gasp in wonder. He bows, very low.', 'bow'); b.learn('admire'); return; }
      if (b.act_ === 'guard') b.say('You peek over your shield. A hundred eyes glare back.'); else b.say('You were not even watching! The tail flashes.');
      b.hurt(b.m.atk * 1.2 * (b.act_ === 'guard' ? .5 : 1)); if (b.p.mp > 0 && b.act_ !== 'guard') b.p.mp--;
    },
    end(b) { const s = b.m.st; if (s.cross) s.cross--; if (s.singe) s.singe--; },
  },
  snail: {
    name: 'Dawdle', area: 1, hp: 104, atk: 12.5, res: { blade: .55, hammer: .3, bow: .5, fire: .6, frost: .55, spark: .6 }, init: { due: null, right: 0 }, opener: 'spit',
    look: 'A snail the size of a cart. It is in no hurry.',
    // Everything it does lands a turn late: what you see now is what hits you next time.
    moves: {
      spit: { k: 'own', tell: 'Its eyestalks narrow. It puckers up, very slowly.', means: 'Winding up a spit.' },
      rear: { k: 'own', tell: 'It begins, very slowly, to rear up.', means: 'Winding up a crushing flop.' },
      ponder: { k: 'own', tell: 'It gazes at a cloud.', means: 'Thinking about nothing.' },
    },
    facts: [
      ['late', 'It always seems to be a step behind.', 'Every move lands one turn after you see it coming.'],
      ['muddle', 'It has a lot on its mind already.', 'Read two late moves in a row and it loses its place.'],
      ['shell', 'That shell has seen off a lot of hammers.', 'Hammers just ring off the shell.'],
    ],
    hit(b, c) { if (c.t === 'hammer') { c.msg = 'BONGGG. The shell barely notices.'; b.learn('shell'); } },
    run(b, id) {
      const s = b.m.st, due = s.due, a = b.act_; s.due = id;
      if (!due || due === 'ponder') { b.say(due ? 'It finishes thinking about the cloud.' : 'It is still getting going.'); return; }
      const right = due === 'spit' ? a === 'guard' : a === 'dodge';
      if (right) {
        b.push(due === 'spit' ? 'block' : 'miss'); if (due === 'spit') b.hurt(b.m.atk * .12); b.read(); b.learn('late');
        if (++s.right >= 2) { s.right = 0; s.due = null; b.expose(2.5, 1, 'It forgets what it was doing. Its eyes cross.', 'muddle'); b.learn('muddle'); } else b.say(due === 'spit' ? 'The spit you saw last turn splats on your shield.' : 'The flop you saw coming lands, late, where you were.');
        return;
      }
      s.right = 0; b.say(due === 'spit' ? 'Splat! The spit from last turn finally arrives.' : 'The flop from last turn lands on you. Slowly. Heavily.');
      b.hurt(b.m.atk * (due === 'spit' ? 1 : 1.9) * (a === 'guard' && due === 'rear' ? .75 : 1));
    },
    next: (b, r) => { const k = ['spit', 'rear', 'ponder'].filter(k => k !== 'ponder' || b.m.move !== 'ponder'); return k[r * k.length | 0]; },
  },
  hydra: {
    name: 'Mirehydra', boss: 1, area: 1, hp: 209, atk: 12, res: { hammer: .35, bow: .35, fire: .4, frost: .4, spark: .6 }, init: { heads: 3 },
    look: 'Arguing with it is pointless: it outvotes you.',
    moves: {
      lunge: { k: 'quick', d: .8, tell: 'The lowest head slides forward.', means: 'Biting lunge. Guard.' },
      rear: { k: 'heavy', d: 1.4, tell: 'Every head rears back at once.', means: 'All heads strike. Dodge!' },
      idle: { k: 'none', tell: 'The heads bicker with each other.', means: 'Harmless.' },
    },
    facts: [
      ['sear', 'New heads bud from the wet stump. Seal it!', 'Blade cuts a head, then fire at once sears the stump.'],
      ['two', 'Count the heads after each cut.', 'Cut a head and leave it: two grow back.'],
      ['cut', 'Those necks look thin.', 'Only a blade can take off a head.'],
    ],
    dmg: b => .55 + .17 * b.m.st.heads,
    hit(b, c) {
      const s = b.m.st;
      if (c.t === 'blade') { if (s.stump) { c.mult = .3; c.msg = 'Budding heads get in the way.'; } else { s.heads--; s.stump = 2; c.mult = 1.1; c.msg = 'SHNK! A head drops. The stump is bubbling!'; b.learn('cut'); } } else if (c.t === 'fire' && s.stump) { s.stump = 0; c.mult = 2.2; c.msg = s.heads ? 'Sizzle! The stump is sealed for good.' : 'The last stump is sealed!'; b.learn('sear'); if (!s.heads) c.kill = 1; }
    },
    end(b) { const s = b.m.st; if (s.stump && !--s.stump) { s.heads = Math.min(5, s.heads + 2); b.say('Two new heads burst from the stump!'); b.learn('two'); } },
  },

  // ---------- Ashen Crypt ----------
  bones: {
    name: 'Rattlebones', area: 2, hp: 124, atk: 14.5, res: { blade: .55, hammer: 1.2, bow: .1, fire: .6, frost: .5, spark: .7 },
    look: 'Dead for centuries and still clocking in.',
    moves: {
      slash: { k: 'quick', d: 1.1, tell: 'It levels its sword at you.', means: 'Fast thrust. Guard.' },
      over: { k: 'heavy', d: 2, tell: 'It raises its sword high overhead.', means: 'Cleave. Dodge!' },
      idle: { k: 'none', tell: 'It rattles. It may be laughing.', means: 'Harmless.' },
    },
    facts: [
      ['crush', 'A pile of bones is just a puzzle. Lose a piece.', 'Hammer or fire on the pile finishes it for good.'],
      ['rise', 'Its eyes still glow in the heap.', 'It falls apart, then rebuilds itself two turns later.'],
      ['ribs', 'You can see daylight through it.', 'Arrows fly straight between its ribs.'],
    ],
    pose: b => b.m.st.pile ? 'pile' : 0,
    hit(b, c) {
      const s = b.m.st;
      if (s.pile) { if (c.t === 'hammer' || c.t === 'fire') { c.kill = 1; c.msg = c.t === 'fire' ? 'The bones burn to ash!' : 'You grind the pile to dust!'; b.learn('crush'); } else { c.mult = 0; c.msg = 'Bones scatter, then roll back together.'; } return; }
      if (c.t === 'bow') { c.msg = 'The arrow sails between its ribs.'; b.learn('ribs'); }
    },
    zero(b) { const s = b.m.st; if (s.pile) return false; s.pile = 2; b.m.hp = 1; b.say('It clatters into a heap... but the eyes still glow.'); return true; },
    idleIf: b => b.m.st.pile > 0,
    end(b) { const s = b.m.st; if (s.pile) { if (s.pile-- === 1) { s.pile = 0; b.m.hp = Math.round(b.m.max * .45); b.say('Click, clack! The bones snap back together!'); b.learn('rise'); } } },
  },
  mimic: {
    name: 'Mimic', area: 2, hp: 158, atk: 18, res: {}, chest: 1, opener: 'idle',
    look: 'Free treasure! Terms and conditions have teeth.',
    moves: {
      idle: { k: 'none', pose: 'shut', tell: 'It sits very still. Just a chest. Honest.', means: 'Shut tight. Wait.' },
      open: { k: 'heavy', d: 2.1, tell: 'The lid creaks open, full of teeth.', means: 'Huge bite. Dodge, or hit the open mouth.' },
      lure: { k: 'own', tell: 'It dangles a gold coin on its tongue.', means: 'A trap. Do not attack: wait it out.' },
    },
    facts: [
      ['patience', 'It wants you to lunge. What if you do not?', 'Ignore the coin and its tongue is left hanging out.'],
      ['bait', 'Nobody gives away coins.', 'Attack the dangling coin and it bites your arm.'],
      ['throat', 'Oak and iron outside. Inside, soft.', 'Hit it while the lid is open. Magic works best.'],
    ],
    hit(b, c) {
      if (b.m.move === 'open') { c.mult = c.phys ? 1.2 : 2.4; c.msg = 'Right down the throat!'; b.learn('throat'); } else { c.mult = .1; c.msg = 'Thunk. Solid oak and iron.'; }
    },
    run(b) { if (b.attacked) { b.say('SNAP! It was bait!'); b.hurt(b.m.atk * 2); b.learn('bait'); } else { b.expose(2.9, 2, 'Puzzled, it leans out... tongue and all.', 'tongue'); b.learn('patience'); } },
  },
  wraith: {
    name: 'Pale Wraith', area: 2, hp: 114, atk: 14.5, res: { fire: .5, frost: .4, spark: .6 },
    look: 'Died of embarrassment. Would rather not discuss it.',
    moves: {
      strike: { k: 'quick', d: 1.2, tell: 'It raises one bony hand.', means: 'Solid slash. Guard to catch it!' },
      reach: { k: 'heavy', d: 1.6, tell: 'Both arms reach out, glowing violet.', means: 'Life drain. Dodge!' },
      idle: { k: 'none', tell: 'It drifts and sighs.', means: 'Harmless.' },
    },
    facts: [
      ['solid', 'To hurt you, it has to be able to touch you.', 'Guard its slash: your shield catches it while solid.'],
      ['ghost', 'Your breath passes straight through it.', 'Weapons cannot touch it while it drifts.'],
      ['drain', 'It looks healthier after it touches you.', 'Its violet grasp heals it. Dodge that one.'],
    ],
    hit(b, c) { if (c.phys) { c.mult = 0; c.msg = 'Your weapon passes through cold air.'; b.learn('ghost'); } else c.msg = 'The spell ripples through it.'; },
    guarded(b, mv) { if (mv === 'strike') { b.expose(2.7, 2, 'Its hand clangs on your shield. It is solid!', 'solid'); b.learn('solid'); } },
    landed(b, mv) { if (mv === 'reach') { b.heal(.15, 'It drinks in your warmth.'); b.learn('drain'); } },
  },
  mummy: {
    name: 'Wrapmaster', area: 2, hp: 179, atk: 17, res: { blade: .45, hammer: .45, bow: .4, fire: 1.3, frost: .35, spark: .5 },
    look: 'Two thousand years old and still does its own gift wrapping.',
    moves: {
      swipe: { k: 'quick', d: 1, tell: 'It draws one hand back.', means: 'Claw swipe. Guard.' },
      grab: { k: 'heavy', d: 2, tell: 'Both arms stretch out for a hug.', means: 'Crushing hug. Dodge!' },
      idle: { k: 'none', tell: 'It shuffles and moans.', means: 'Harmless.' },
    },
    facts: [
      ['burn', 'Dry linen, soaked in old oil...', 'Fire sets it ablaze: it burns and takes far more damage.'],
      ['wrap', 'Its bandages reach for anything that touches them.', 'Melee weapons get wrapped up and stuck.'],
      ['blaze', 'A burning mummy has nothing to lose.', 'While ablaze, its own attacks hit harder too.'],
    ],
    dmg: b => b.m.st.burn ? 1.3 : 1,
    hit(b, c) {
      const s = b.m.st;
      if (c.t === 'fire') { s.burn = 4; b.p.locks = {}; c.msg = 'WHOOMPH! Up go the bandages!'; b.learn('burn'); return; }
      if (s.burn) { c.mult *= 2; return; }
      if (c.melee) { b.p.locks[c.t] = 4; c.msg = `Bandages snatch your ${c.t}!`; b.learn('wrap'); }
    },
    landed(b) { if (b.m.st.burn) b.learn('blaze'); },
    end(b) { const s = b.m.st; if (s.burn) { s.burn--; b.sear(.05, 'It burns.'); } },
  },
  gargoyle: {
    name: 'Stonewatcher', area: 2, hp: 120, atk: 14, res: {}, opener: 'stone',
    look: 'Only a statue. It was facing the other way a moment ago.',
    moves: {
      stone: { k: 'own', tell: 'It is a statue. Was it always this close?', means: 'Stone while you watch. Hide behind your shield!' },
    },
    facts: [
      ['blink', 'It never moves while you are looking. So do not look.', 'Guard hides your eyes: it comes alive, pounces, and is flesh.'],
      ['stare', 'Keep your eyes on it.', 'Attack or Study and you are watching it: it stays stone.'],
      ['creep', 'Is it closer than before?', 'Each time you watch, it creeps closer. The third time, it grabs you.'],
    ],
    hit(b, c) { c.mult = c.t === 'hammer' ? .15 : .08; c.msg = 'Tink. Solid stone.'; b.learn('stare'); },
    run(b) {
      const s = b.m.st, a = b.act_;
      if (a === 'guard') { b.say('You look away... and it leaps!'); b.hurt(b.m.atk * .3); s.near = 0; b.expose(2.7, 2, 'It hits your shield, warm and very much alive!', 'live'); b.learn('blink'); return; }
      if (a === 'dodge') { b.say('You roll, and lose sight of it for a moment!'); b.hurt(b.m.atk * 1.2); return; }
      s.near = (s.near || 0) + 1;
      if (s.near > 2) { s.near = 0; b.say('You blink. Cold hands close round your neck!'); b.hurt(b.m.atk * 2.2); b.learn('creep'); } else b.say(s.near > 1 ? 'It is right in front of you now.' : 'It has not moved. It is nearer, though.');
    },
    next: () => 'stone',
  },
  twins: {
    name: 'Fib and Nib', area: 2, hp: 168, atk: 17.5, res: { blade: .4, hammer: .35, bow: .4, fire: .45, frost: .4, spark: .45 }, init: { right: 0 }, opener: 'jabN',
    look: 'Two heads, one club, and no agreement.',
    // Both heads call out the next blow and one of them lies. Only the liar's red ears give it away, so pose, not text, tells you which.
    moves: {
      jabN: { k: 'quick', d: 1.1, pose: 'nib', tell: 'Left: "Quick poke!" Right: "Big smash!"', means: 'One is lying. Whose ears are red?' },
      jabF: { k: 'quick', d: 1.1, pose: 'fib', tell: 'Left: "Big smash!" Right: "Quick poke!"', means: 'One is lying. Whose ears are red?' },
      slamN: { k: 'heavy', d: 1.9, pose: 'nib', tell: 'Left: "Big smash!" Right: "Quick poke!"', means: 'One is lying. Whose ears are red?' },
      slamF: { k: 'heavy', d: 1.9, pose: 'fib', tell: 'Left: "Quick poke!" Right: "Big smash!"', means: 'One is lying. Whose ears are red?' },
    },
    facts: [
      ['argue', 'When a plan goes wrong, each blames the other.', 'Stop two blows running and the heads fight each other instead.'],
      ['ears', 'Do not listen to them. Look at them.', 'The liar has red ears. Trust the other head: poke, guard. Smash, dodge.'],
      ['bonk', 'Two big heads, very close together.', 'A hammer knocks the heads together, and they forget their turn.'],
    ],
    hit(b, c) { const s = b.m.st; if (c.t === 'hammer' && !s.sore) { s.sore = 5; c.mult = 1; c.msg = 'BONK! The heads crack together.'; b.cancel(0); b.learn('bonk'); } },
    foiled(b) {
      const s = b.m.st; b.learn('ears');
      if (++s.right < 2) { b.say('"You TOLD him!" The heads glare at each other.'); return; }
      s.right = 0; b.expose(2.4, 2, '"Your fault!" "No, YOURS!" They start a fist fight.', 'brawl'); b.learn('argue');
    },
    guarded(b) { this.foiled(b); },
    dodged(b) { this.foiled(b); },
    landed(b) { b.m.st.right = 0; },
    end(b) { if (b.m.st.sore) b.m.st.sore--; },
    next: (b, r) => ['jabN', 'jabF', 'slamN', 'slamF'][r * 4 | 0],
  },
  baron: {
    name: 'Baron Von Vein', boss: 1, area: 2, hp: 270, atk: 16, res: { blade: .5, hammer: .45, bow: .4, fire: .5, frost: .5, spark: .5 },
    look: 'Excellent host. You are the canape.',
    moves: {
      cloak: { k: 'quick', d: 1.3, tell: 'He wraps his cloak around himself.', means: 'Vanish and slash. Guard.' },
      fangs: { k: 'heavy', d: 1.9, tell: 'He throws his arms wide and bares his fangs.', means: 'Blood bite, heals him. Dodge!' },
      mist: { k: 'own', tell: 'He melts into crimson mist.', means: 'Choking mist. Freeze it with frost!' },
      goblet: { k: 'own', tell: 'He raises a goblet to your health.', means: 'Drinks to heal. Shoot the goblet!' },
    },
    facts: [
      ['goblet', 'That goblet is a very small target.', 'An arrow smashes the goblet and leaves him reeling.'],
      ['mist', 'Mist is only water in the air.', 'Frost freezes his mist form for huge damage.'],
      ['blood', 'His cheeks are rosier after a bite.', 'His bite heals him. Dodge it and he stumbles.'],
    ],
    hit(b, c) {
      if (b.m.move === 'mist') { if (c.t === 'frost') { c.mult = 2.6; c.msg = 'The mist freezes and shatters!'; b.cancel(1); b.learn('mist'); } else { c.mult = c.phys ? 0 : .4; c.msg = 'You attack fog.'; } }
      if (b.m.move === 'goblet' && c.t === 'bow') { c.mult = 2.4; c.msg = 'SMASH! Vintage everywhere!'; b.cancel(1); b.learn('goblet'); }
    },
    dodged(b, mv) { if (mv === 'fangs') { b.expose(1.8, 1, 'He bites empty air and stumbles.'); b.learn('blood'); } },
    landed(b, mv) { if (mv === 'fangs') { b.heal(.12, 'Your blood heals him.'); b.learn('blood'); } },
    run(b, mv) { if (mv === 'goblet') { b.say('"To your health. Well, mine."'); b.heal(.18); } else { b.say('The mist claws at your lungs.'); b.hurt(b.m.atk * 1.2 * (b.act_ === 'dodge' ? .5 : 1)); } },
  },

  // ---------- Frostfang Peaks ----------
  rime: {
    name: 'Rime Golem', area: 3, hp: 169, atk: 18.5, res: { blade: .25, hammer: .35, bow: .2, spark: .3 },
    look: 'Cold hands, cold heart, cold everything.',
    moves: {
      jab: { k: 'quick', d: 1, tell: 'It shifts its weight onto one fist.', means: 'Ice jab. Guard.' },
      slam: { k: 'heavy', d: 2, tell: 'It lifts both fists overhead.', means: 'Double slam. Dodge!' },
      idle: { k: 'none', tell: 'Frost creaks across its body.', means: 'Harmless.' },
    },
    facts: [
      ['conduct', 'What travels well through water?', 'Melt it with fire, then spark the wet body.'],
      ['melt', 'It keeps well away from your torch.', 'Fire melts its armour for three turns.'],
      ['cold', 'More cold is hardly a threat to it.', 'Frost heals it.'],
    ],
    hit(b, c) {
      const s = b.m.st;
      if (c.t === 'frost') { c.heal = .15; s.melt = 0; c.msg = 'It soaks up the cold and thickens.'; b.learn('cold'); } else if (c.t === 'fire') { c.mult = s.melt ? .5 : 1.2; s.melt = 4; c.msg = 'Its armour melts! It is soaking wet.'; b.learn('melt'); } else if (s.melt) { if (c.t === 'spark') { c.mult = 3; c.msg = 'ZZZAP! Lightning floods its wet body!'; b.learn('conduct'); } else c.mult = 1.1; } else c.msg = 'Chips of ice. Nothing more.';
    },
    end(b) { const s = b.m.st; if (s.melt && !--s.melt) b.say('It freezes over again.'); },
  },
  yeti: {
    name: 'Snorri', area: 3, hp: 246, atk: 20.5, res: { fire: .9 }, opener: 'out',
    look: 'A yeti having a lie-in since the last ice age.',
    moves: {
      in: { k: 'none', tell: 'It breathes in. Everything goes quiet.', means: 'Light sleep. Make no noise!' },
      out: { k: 'own', tell: 'It SNORES. The mountain shakes.', means: 'The snore hides your noise. Attack now!' },
      swat: { k: 'quick', d: 1.1, tell: 'Awake and furious! An arm swings back.', means: 'Swat. Guard.' },
      smash: { k: 'heavy', d: 2, tell: 'Awake and furious! Both fists go up.', means: 'Smash. Dodge!' },
    },
    facts: [
      ['snore', 'That snore would drown out an avalanche.', 'Attack while it snores out: it never wakes.'],
      ['wake', 'In the hush, you hear your own boots.', 'Attack on the quiet in-breath and it wakes in a rage.'],
      ['tire', 'It looks ever so sleepy.', 'Survive its rage and it nods off again.'],
    ],
    hit(b, c) {
      const s = b.m.st;
      if (s.rage) { c.mult *= .35; return; }
      if (b.m.move === 'out') { c.mult = c.t === 'hammer' ? 2 : 1.7; c.msg = 'It mumbles and sleeps on.'; b.learn('snore'); } else { c.mult = .5; s.rage = 5; c.msg = 'Its eyes snap open. Oh no.'; b.learn('wake'); }
    },
    run(b) { b.say('A freezing snore blows over you.'); b.hurt(b.m.atk * (b.act_ === 'guard' ? .15 : .5)); },
    end(b) { const s = b.m.st; if (s.rage && !--s.rage) { b.say('It yawns, curls up and starts to snore.'); b.learn('tire'); } },
    next: (b, r) => b.m.st.rage ? (r < .5 ? 'swat' : 'smash') : b.m.move === 'out' ? (r < .7 ? 'in' : 'out') : (r < .8 ? 'out' : 'in'),
  },
  basilisk: {
    name: 'Basilisk', area: 3, hp: 181, atk: 18.5, res: { blade: .4, hammer: .4, bow: .4, fire: .35, frost: .9, spark: .4 },
    look: 'If looks could kill. They can, actually.',
    moves: {
      gaze: { k: 'own', tell: 'Its eyes begin to glow pink.', means: 'Stone gaze. Guard: your shield is a mirror.' },
      lash: { k: 'quick', d: 1.1, tell: 'Its tail curls round behind it.', means: 'Tail lash. Guard.' },
      bite: { k: 'heavy', d: 2, tell: 'It coils back, jaws wide.', means: 'Venom bite. Dodge!' },
    },
    facts: [
      ['mirror', 'It never looks into still water.', 'Guard against the gaze and it turns itself to stone.'],
      ['shatter', 'Stone is tough, but it cracks.', 'Hammer the petrified Basilisk for huge damage.'],
      ['cold', 'It basks on sunny rocks for a reason.', 'It is cold-blooded: frost bites deep.'],
    ],
    hit(b, c) { if (c.t === 'frost') { c.msg = 'It shudders. It hates the cold.'; b.learn('cold'); } },
    stunHit(b, c) { if (c.t === 'hammer') { c.mult = 2.8; c.msg = 'CRACK! Chunks of statue fly off!'; b.learn('shatter'); } else { c.mult = .5; c.msg = 'Tink. It is solid stone.'; } },
    run(b) {
      if (b.act_ === 'guard') { b.expose(1, 3, 'It sees itself in your shield... and turns to stone!', 'stone'); b.learn('mirror'); } else if (b.act_ === 'dodge') b.say('You look away just in time.');
      else { b.say('You meet its eyes. Your limbs turn to stone!'); b.hurt(b.m.atk * .6); b.p.stone = 1; }
    },
  },
  snatchkin: {
    name: 'Snatchkin', area: 3, hp: 146, atk: 16, res: { blade: .7, hammer: .55, bow: .6, fire: .6, frost: .6, spark: .6 }, rich: 2.5,
    look: 'Believes in sharing. Specifically, your share.',
    moves: {
      slap: { k: 'quick', d: 1, pose: 'idle', tell: 'It cracks its knuckles and giggles.', means: 'Cheeky slap. Guard.' },
      grab: { k: 'own', tell: 'Its long fingers wiggle at your pockets.', means: 'Steals from you. Guard your purse!' },
      flee: { k: 'none', tell: 'It turns and runs with your things!', means: 'Getting away. Shoot it in the back!' },
      flee2: { k: 'own', tell: 'It is nearly out of sight!', means: 'Last chance: bow or frost!' },
    },
    facts: [
      ['back', 'A runner never looks behind.', 'Shoot it as it flees: triple damage, and it drops the loot.'],
      ['feet', 'Those feet need to touch the ground.', 'Frost freezes its feet while it runs.'],
      ['grab', 'Its eyes keep going to your pockets.', 'Guard when its fingers wiggle and it gets nothing.'],
    ],
    hit(b, c) {
      const run = b.m.move === 'flee' || b.m.move === 'flee2';
      if (!run) return;
      if (c.t === 'bow') { c.mult = 3; c.msg = 'Thwack! Right in the trousers!'; b.back(); b.cancel(1); b.learn('back'); } else if (c.t === 'frost') { c.mult = 1.2; c.msg = 'Its feet freeze to the floor!'; b.back(); b.expose(1.8, 2, null, 'frozen'); b.learn('feet'); } else if (c.melee) { c.mult = 0; c.msg = 'It is already out of reach.'; }
    },
    run(b, mv) {
      if (mv === 'flee2') { b.say('It vanishes over the ridge, cackling.'); b.over = 'fled'; return; }
      if (b.act_ === 'guard') { b.say('It pats an empty pocket and pouts.'); b.m.off = 1; b.learn('grab'); } else { b.hurt(b.m.atk * .5); b.steal(); b.learn('grab'); }
    },
    next: (b, r) => b.m.st.loot ? (b.m.move === 'flee' ? 'flee2' : 'flee') : b.m.move === 'grab' ? 'slap' : r < .55 ? 'grab' : 'slap',
  },
  snowman: {
    name: 'Old Nippy', area: 3, hp: 165, atk: 15, res: { blade: .4, hammer: .45, bow: .35, fire: .8, spark: .4 },
    look: 'Some children built him. The children have since moved away.',
    moves: {
      throw: { k: 'quick', d: 1, tell: 'He packs a snowball. It has a rock in it.', means: 'Snowball. Guard.' },
      roll: { k: 'heavy', d: 2, tell: 'He hoists a giant snowball overhead.', means: 'Boulder of snow. Dodge!' },
      gust: { k: 'own', tell: 'He calls up a gale. His hat wobbles!', means: 'Blizzard. Shoot the hat off before it hits!' },
    },
    facts: [
      ['hat', 'There must have been some magic in that old silk hat.', 'An arrow takes his hat in the gale. Without it, he is just snow.'],
      ['pack', 'You knock a lump off. He pats it back on.', 'He packs fresh snow back on every turn.'],
      ['drip', 'He stands well back from your campfire.', 'Fire makes him drip: no fresh snow for three turns.'],
    ],
    hit(b, c) {
      if (c.t === 'frost') { c.heal = .12; c.msg = 'More snow! He is delighted.'; return; }
      if (c.t === 'fire') { b.m.st.drip = 4; c.msg = 'He starts to drip. He does not like it.'; b.learn('drip'); }
      if (b.m.move === 'gust' && c.t === 'bow') { c.mult = 1.8; c.msg = 'Thwip! Off goes the magic hat!'; b.expose(2.3, 2); b.learn('hat'); }
    },
    run(b) { b.say('A howling blizzard tears at you!'); b.hurt(b.m.atk * 1.6 * (b.act_ === 'guard' ? .5 : 1)); if (b.p.mp > 0) { b.p.mp--; b.say('The cold numbs your magic.'); } },
    end(b) { const s = b.m.st; if (s.drip) s.drip--; else if (!b.m.stun && b.m.hp < b.m.max) { b.heal(.04, 'He pats fresh snow into place.'); b.learn('pack'); } },
  },
  knight: {
    name: 'Sir Gallant', area: 3, hp: 196, atk: 22, res: { blade: .25, hammer: .35, bow: .2, fire: .35, frost: .4, spark: .7 }, opener: 'thrust',
    look: 'A clockwork knight, wound up with a code of honour.',
    moves: {
      thrust: { k: 'quick', d: 1.1, tell: 'He levels his sword. Tick, tick.', means: 'Thrust. Guard.' },
      cleave: { k: 'heavy', d: 2, pose: 'cleave', tell: 'He raises the great sword high. Tick... tick...', means: 'Cleave. Dodge!' },
      salute: { k: 'own', pose: 'salute', tell: 'He lowers his sword. "You are hurt. I shall wait."', means: 'He will not strike you. Drink, or...' },
    },
    facts: [
      ['honour', 'He fights fair. Very fair.', 'Badly hurt, you can drink in peace: he waits and salutes.'],
      ['cad', 'A salute leaves his neck wide open.', 'Strike while he salutes: triple damage, but he never waits again.'],
      ['plate', 'Thick plate. But it is all metal.', 'Blades and arrows glance off. Spark runs right through.'],
    ],
    dmg: b => b.m.st.cad ? 1.3 : 1,
    hit(b, c) {
      const s = b.m.st; if (b.m.move === 'salute') { c.mult = 3; s.cad = 1; c.msg = '"CAD!" You strike mid-salute. It works. He is furious.'; b.learn('cad'); return; }
      if (c.t === 'spark' || ((c.t === 'blade' || c.t === 'bow') && b.rnd() < .5)) b.learn('plate');
    },
    run(b) { if (b.act_ === 'potion') { b.say('He waits, sword lowered, while you drink.'); b.learn('honour'); } else b.say('He holds the salute. Tick. Tick.'); },
    // never strike a foe who is already badly hurt, even if the blow was planned
    idleIf: b => !b.m.st.cad && b.p.hp < b.p.max * .4 && b.m.move !== 'salute',
    next: (b, r) => !b.m.st.cad && b.p.hp < b.p.max * .4 ? 'salute' : r < .55 ? 'thrust' : 'cleave',
  },
  sniffles: {
    name: 'Sniffles', area: 3, hp: 215, atk: 23, res: { blade: .35, hammer: .55, bow: .35, fire: .65, frost: .35, spark: .5 }, opener: 'swing',
    look: 'A baby mammoth with a dreadful cold. Bring a hankie.',
    moves: {
      swing: { k: 'quick', d: 1, tell: 'Its trunk swings back, dripping.', means: 'Trunk slap. Guard.' },
      sneeze: { k: 'heavy', d: 2.2, tell: 'Ah... ahh... AHHH... Its trunk goes up!', means: 'Colossal sneeze. Dodge!' },
      sad: { k: 'none', tell: 'It stops, and looks at you with big wet eyes.', means: 'It wants your potion. Share it!' },
    },
    facts: [
      ['cure', 'It is not angry. It is poorly. What do you take when you feel bad?', 'Drink a potion when it looks sad and it gets the potion: cured!'],
      ['fever', 'Its forehead is steaming.', 'Frost cools its fever: it hits more softly for three turns.'],
      ['wool', 'That coat keeps out more than the wind.', 'Blades and arrows get lost in all that wool.'],
    ],
    pose: b => b.calm ? 'happy' : 0,
    dmg: b => b.m.st.cool ? .55 : 1,
    hit(b, c) { if (c.t === 'frost') { b.m.st.cool = 4; c.msg = 'It sighs. The cold feels lovely on its forehead.'; b.learn('fever'); } else if (c.t === 'blade' || c.t === 'bow') { c.msg = 'Fluff flies. The wool takes the hit.'; b.learn('wool'); } },
    given(b) { if (b.m.move !== 'sad' || b.m.stun > 0) return false; b.calm = 1; b.say('You hold out the potion. Its trunk takes it... gulp.'); b.learn('cure'); return true; },
    end(b) { if (b.m.st.cool) b.m.st.cool--; },
  },
  mirror: {
    name: 'Sir Reflectalot', boss: 1, area: 3, hp: 351, atk: 18.5, res: {},
    look: 'A knight in shining armour. Very, very shining.',
    moves: {
      quick: { k: 'quick', d: 1.1, tell: 'He slides his blade behind the shield.', means: 'Snap thrust. Guard.' },
      heavy: { k: 'heavy', d: 2, tell: 'He swings his sword up and back.', means: 'Great cleave. Dodge!' },
      idle: { k: 'none', tell: 'He admires himself in the shield.', means: 'Harmless.' },
    },
    facts: [
      ['vary', 'Watch the colour of his shield after each hit.', 'Keep changing attack: every new one in a row hits harder.'],
      ['same', 'His shield remembers.', 'Repeat your last attack and it reflects back at you.'],
      ['copy', 'He studies how you defend.', 'Guard and he goes heavy. Dodge and he goes quick.'],
    ],
    hit(b, c) {
      const s = b.m.st;
      if (c.t === s.last) { c.mult = 0; s.combo = 0; c.msg = 'The shield throws it back at you!'; b.hurt(b.m.atk * 1.2); b.learn('same'); return; }
      s.combo = Math.min(5, (s.combo || 0) + 1); s.last = c.t; c.mult = .35 + .28 * s.combo;
      if (s.combo >= 3) { c.msg = `He cannot keep up! Combo x${s.combo}!`; b.learn('vary'); } else c.msg = 'The shield shimmers and changes colour.';
    },
    next(b, r) { if (b.act_ === 'guard' && r < .8) { b.learn('copy'); return 'heavy'; } if (b.act_ === 'dodge' && r < .8) return 'quick'; return r < .4 ? 'quick' : r < .75 ? 'heavy' : 'idle'; },
  },

  // ---------- Ember Deep ----------
  fuseling: {
    name: 'Fuseling', area: 4, hp: 256, atk: 27, res: { blade: .35, hammer: .35, bow: .35, fire: 1, frost: 1, spark: 1 }, init: { fuse: 3 }, opener: 'tackle',
    look: 'Short temper. Shorter fuse.',
    moves: {
      tackle: { k: 'quick', d: .9, tell: 'It hops about. Watch that fuse.', means: 'Tackle. Guard. The fuse is burning!' },
      blow: { k: 'own', pose: 'idle', tell: 'Red hot and hissing! The fuse is nearly gone!', means: 'EXPLOSION. Dodge or snuff it!' },
      panic: { k: 'none', pose: 'idle', tell: 'It pats its dead fuse in a panic.', means: 'Helpless. Hit it!' },
    },
    facts: [
      ['snuff', 'No flame, no bang.', 'Frost snuffs the fuse. Without it, it is helpless.'],
      ['bang', 'It is not as blast-proof as it thinks.', 'Dodge the explosion and it only hurts itself.'],
      ['early', 'Careful with naked flames.', 'Fire or spark sets it off right away, on both of you.'],
    ],
    hit(b, c) {
      const s = b.m.st;
      if (c.t === 'frost') { if (s.out) { c.mult = 1; return; } s.out = 3; s.fuse = 3; c.msg = 'Psst. The fuse goes out.'; b.cancel(0); b.learn('snuff'); return; }
      if (c.spell && !s.out) { c.mult = 1.6; s.fuse = 4; c.msg = 'BOOM! It goes off in both your faces!'; b.cancel(0); b.hurt(b.m.atk * 1.8); b.learn('early'); return; }
      if (s.out) { if (c.spell) { s.out = 0; c.mult = .6; c.msg = 'You relit the fuse. Why?'; } else c.mult = 2; }
    },
    run(b) { if (b.act_ === 'dodge') { b.say('BOOM! You roll clear. It does not.'); b.sear(.3); b.learn('bang'); } else { b.say('KA-BOOOOM!'); b.hurt(b.m.atk * 3 * (b.act_ === 'guard' ? .6 : 1)); } b.m.st.fuse = 4; },
    end(b) { const s = b.m.st; if (s.out) { if (!--s.out) { s.fuse = 3; b.say('It strikes a match. Fuse relit!'); } } else s.fuse = Math.max(1, s.fuse - 1); },
    next: b => b.m.st.out ? 'panic' : b.m.st.fuse <= 1 ? 'blow' : 'tackle',
  },
  volt: {
    name: 'Voltshell', area: 4, hp: 228, atk: 21, res: { blade: .5, hammer: .45, fire: .45, frost: .45 },
    look: 'Hums louder the closer you are to a bad day.',
    moves: {
      ram: { k: 'quick', d: 1, tell: 'It lowers its horn.', means: 'Horn ram. Guard.' },
      idle: { k: 'none', tell: 'It hums. The hairs on your neck rise.', means: 'Charging up.' },
      burst: { k: 'own', tell: 'Arcs of lightning leap from its shell!', means: 'Full discharge. Earth it with an arrow!' },
    },
    facts: [
      ['rod', 'Tall metal things attract lightning...', 'An arrow is a lightning rod: more charge, more damage.'],
      ['conduct', 'You are holding a long piece of metal.', 'Touch it with a blade while charged and you get the shock.'],
      ['charge', 'Count the glowing spots.', 'It gains a charge each turn and bursts at three.'],
    ],
    hit(b, c) {
      const s = b.m.st, q = s.charge || 0;
      if (c.t === 'bow') { c.mult = .5 + q * .9; s.charge = 0; if (q) { c.msg = q > 2 ? 'KRAKOOM! All of it, down the arrow!' : 'The arrow earths its charge!'; b.learn('rod'); } if (b.m.move === 'burst') b.cancel(1); } else if (c.t === 'blade' && q) { c.msg = 'ZAP! The shock runs up your blade.'; b.hurt(b.m.atk * .45 * q); b.learn('conduct'); } else if (c.t === 'spark') { c.heal = .12; s.charge = Math.min(3, q + 1); c.msg = 'It loved that. It glows brighter.'; }
    },
    run(b) { b.say('CRACKLE-BOOM!'); b.hurt(b.m.atk * 2.5 * (b.act_ === 'guard' ? .6 : 1)); b.m.st.charge = 0; b.learn('charge'); },
    end(b) { const s = b.m.st; if (!b.m.stun) s.charge = Math.min(3, (s.charge || 0) + 1); },
    next: (b, r) => (b.m.st.charge || 0) >= 3 ? 'burst' : r < .65 ? 'ram' : 'idle',
  },
  prism: {
    name: 'Prism Eye', area: 4, hp: 250, atk: 19.5, res: {}, init: { eye: 'fire' },
    look: 'Beauty is in the eye of the beholder. So are you, shortly.',
    moves: {
      beam: { k: 'own', tell: 'Its iris blazes. It is aiming.', means: 'Elemental beam. Guard.' },
      snap: { k: 'quick', d: 1, pose: 'idle', tell: 'It grinds its little teeth.', means: 'Nip. Guard.' },
      idle: { k: 'none', tell: 'The iris swirls, choosing a colour.', means: 'Harmless.' },
    },
    facts: [
      ['opposite', 'Red runs hot and blue runs cold. Upset the balance.', 'Red eye: use frost. Blue eye: use fire.'],
      ['earth', 'Yellow crackles. What ignores lightning?', 'Yellow eye: use the wooden-handled hammer.'],
      ['same', 'It enjoys its own colour.', 'Magic that matches its eye heals it.'],
    ],
    hit(b, c) {
      const s = b.m.st, weak = { fire: 'frost', frost: 'fire', spark: 'hammer' }[s.eye];
      if (c.t === weak) { c.mult = 2.3; c.msg = 'It shrieks! The wrong colour!'; b.learn(s.eye === 'spark' ? 'earth' : 'opposite'); } else if (c.t === s.eye) { c.heal = .12; c.msg = 'The eye drinks it in happily.'; b.learn('same'); } else { c.mult = .25; c.msg = 'It barely blinks.'; }
    },
    run(b) { b.say({ fire: 'A beam of fire!', frost: 'A beam of ice!', spark: 'A beam of lightning!' }[b.m.st.eye]); b.hurt(b.m.atk * 1.6 * (b.act_ === 'guard' ? .25 : b.act_ === 'dodge' ? .6 : 1)); },
    end(b) { if (b.rnd() < .6) { const o = ['fire', 'frost', 'spark'].filter(e => e !== b.m.st.eye); b.m.st.eye = o[b.rnd() * 2 | 0]; } },
  },
  ticktock: {
    name: 'Tick-Tock', area: 4, hp: 285, atk: 28, res: {}, init: { beat: 0 }, opener: 'wind',
    look: 'Never late. Never early. Never shuts up.',
    moves: {
      wind: { k: 'none', pose: 'idle', tell: 'Tick. The dial points up.', means: 'Winding. Harmless.' },
      jab: { k: 'quick', d: 1.1, tell: 'Tock. The dial points right.', means: 'Piston jab. Guard.' },
      slam: { k: 'heavy', d: 2, tell: 'Tick. The dial points down.', means: 'Brick slam. Dodge!' },
      vent: { k: 'none', tell: 'PSSSH! Its chest hatch swings open.', means: 'Cooling off. Hit it now!' },
    },
    facts: [
      ['vent', 'All that steam has to go somewhere.', 'Strike while the chest hatch is open: triple damage.'],
      ['beat', 'Up, right, down, left. Every time.', 'Its four moves never change order.'],
      ['jam', 'Delicate clockwork hates a power surge.', 'Spark jams the clock straight to venting. It needs time to recover.'],
    ],
    hit(b, c) {
      const s = b.m.st;
      if (b.m.move === 'vent') { c.mult = 2.7; c.msg = 'Cogs fly out of the open hatch!'; b.learn('vent'); return; }
      c.mult = .12; c.msg = 'Clonk. Thick brass plate.';
      if (c.t === 'spark') { if (s.jam) c.msg = 'The clock is already fried. No effect.'; else { s.jam = 5; s.beat = 2; c.mult = .6; c.msg = 'Bzzzt! The dial spins wildly!'; b.cancel(0); b.learn('jam'); } }
    },
    end(b) { const s = b.m.st; if (s.jam) s.jam--; },
    next(b) { const s = b.m.st; s.beat = (s.beat + 1) % 4; if (s.beat === 0) b.learn('beat'); return ['wind', 'jab', 'slam', 'vent'][s.beat]; },
  },
  simon: {
    name: 'Simon', area: 4, hp: 270, atk: 21, res: { blade: .3, hammer: .3, bow: .3, fire: .12, frost: .35, spark: .3 }, opener: 'yesGuard',
    look: 'A small imp with a large rule book.',
    // "Simon says" must be obeyed. An order without it must not be.
    moves: {
      yesGuard: { k: 'own', pose: 'order', want: 'guard', tell: '"Simon says: shield up!"', means: 'He said Simon says. Do it: Guard!' },
      yesDodge: { k: 'own', pose: 'order', want: 'dodge', tell: '"Simon says: roll over!"', means: 'He said Simon says. Do it: Dodge!' },
      yesStudy: { k: 'own', pose: 'order', want: 'study', tell: '"Simon says: look at me!"', means: 'He said Simon says. Do it: Study!' },
      noGuard: { k: 'own', pose: 'trick', trap: 'guard', tell: '"Shield up! Quickly!"', means: 'He did not say Simon says. Hit him!' },
      noDodge: { k: 'own', pose: 'trick', trap: 'dodge', tell: '"Roll over! Go on!"', means: 'He did not say Simon says. Hit him!' },
      noStudy: { k: 'own', pose: 'trick', trap: 'study', tell: '"Look at me! Look!"', means: 'He did not say Simon says. Hit him!' },
    },
    facts: [
      ['obey', 'Listen to exactly how he gives an order.', 'Do what Simon says, and the rules leave him wide open.'],
      ['trick', 'Sometimes two little words are missing.', 'No "Simon says"? Attack him instead, and he loses his turn.'],
      ['cheat', 'He is a very sore loser.', 'Get it wrong and the rule book bursts into flames, at you.'],
    ],
    run(b, id) {
      const mv = this.moves[id], a = b.act_;
      if (mv.want && a === mv.want) { b.expose(2.7, 1, 'You did it! "No fair!" He has to stand still.', 'sulk'); b.learn('obey'); return; }
      if (mv.trap && b.attacked) { b.say('"I never said Simon says! ...Oh. Well done."'); b.read(); b.learn('trick'); return; }
      if (mv.trap && a !== mv.trap) { b.say('"Hmph. You were listening."'); return; }
      b.say(mv.trap ? '"I did not say SIMON SAYS!"' : '"Simon SAID! You are out!"'); b.hurt(b.m.atk * 1.7); b.learn('cheat');
    },
    next: (b, r) => { const k = ['yesGuard', 'yesDodge', 'yesStudy', 'noGuard', 'noDodge', 'noStudy'].filter(k => k !== b.m.move); return k[r * k.length | 0]; },
  },
  grudge: {
    name: 'Grudgemaw', area: 4, hp: 235, atk: 19, res: { blade: .6, hammer: .6, bow: .55, fire: .4, frost: .6, spark: .6 }, opener: 'punch',
    look: 'Remembers every insult since the dawn of fire.',
    moves: {
      punch: { k: 'quick', d: .9, tell: 'It cracks its knuckles, glaring.', means: 'Jab. Guard.' },
      stomp: { k: 'heavy', d: 1.8, tell: 'It lifts one great fist up high.', means: 'Pound. Dodge!' },
      unleash: { k: 'own', tell: 'Every wound on its body blazes with light!', means: 'All your damage comes back. Guard to reflect it!' },
    },
    facts: [
      ['return', 'It throws your own strength at you. Throw it back.', 'Guard when its wounds blaze: the whole grudge hits it instead.'],
      ['store', 'Each wound starts to glow. It is counting.', 'It stores up the damage you deal, then lets it all out.'],
      ['calm', 'It seems calmer after a nice cold drink.', 'Frost cools its temper and wipes the grudge away.'],
    ],
    hit(b, c) { const s = b.m.st; if (c.t === 'frost' && s.grudge) { s.grudge = 0; if (b.m.move === 'unleash') b.cancel(0); c.mult = 1; c.msg = 'Tsssss. It forgets what it was angry about.'; b.learn('calm'); return; } s.grudge = Math.min(3, (s.grudge || 0) + 1); c.msg = s.grudge > 2 ? 'All its wounds are glowing now!' : 'The wound glows. It will remember that.'; },
    run(b) {
      const s = b.m.st, n = s.grudge || 0; s.grudge = 0; b.learn('store');
      if (b.act_ === 'guard') { b.say('The blast hits your shield and bounces back!'); b.sear(.13 * n); b.expose(1.6, 1, 'It reels from its own fury.'); b.learn('return'); } else { b.say('It gives back everything you gave it!'); b.hurt(b.m.atk * (.6 + n * 1) * (b.act_ === 'dodge' ? .7 : 1)); }
    },
    next: (b, r) => (b.m.st.grudge || 0) >= 3 || (b.m.st.grudge === 2 && r < .3) ? 'unleash' : r < .6 ? 'punch' : 'stomp',
  },
  dragon: {
    name: 'Vyrmaxia', boss: 1, area: 4, hp: 418, atk: 22, res: { blade: .3, hammer: .3, bow: .25, fire: .2, frost: .35, spark: .4 }, opener: 'tail',
    look: 'The last dragon. She made sure of that.',
    moves: {
      tail: { k: 'quick', d: 1.1, tell: 'Her tail slithers round the side.', means: 'Tail sweep. Guard.' },
      claw: { k: 'heavy', d: 1.9, tell: 'She lifts one great claw.', means: 'Claw slam. Dodge, and it sticks.' },
      breathR: { k: 'own', tell: 'Her chest glows ORANGE as she inhales.', means: 'Fire breath. Choke it with frost!' },
      breathB: { k: 'own', tell: 'Her chest glows BLUE as she inhales.', means: 'Ice breath. Choke it with fire!' },
      breathX: { k: 'own', low: 1, tell: 'Fire AND ice swirl PURPLE in her chest!', means: 'Unstable breath. Set it off with spark!' },
      fly: { k: 'own', tell: 'She beats her wings and takes off.', means: 'Dive bomb. Shoot her down!' },
    },
    facts: [
      ['choke', 'The Prism Eye had a trick like this.', 'Orange chest: frost. Blue chest: fire. She chokes on it.'],
      ['wing', 'Even dragons need both wings to fly.', 'An arrow in the wing brings her crashing down.'],
      ['stuck', 'Her claws sink deep into rock.', 'Dodge the claw slam and it sticks fast.'],
    ],
    hit(b, c) {
      const m = b.m.move;
      if ((m === 'breathR' && c.t === 'frost') || (m === 'breathB' && c.t === 'fire') || (m === 'breathX' && c.t === 'spark')) { c.mult = 1.8; c.msg = m === 'breathX' ? 'The spark sets it off inside her! KABOOM!' : 'She chokes! The breath backfires!'; b.expose(2.2, 2); b.learn('choke'); } else if (m === 'fly') { if (c.t === 'bow') { c.mult = 1.6; c.msg = 'The arrow tears her wing. She crashes!'; b.expose(2.2, 2); b.learn('wing'); } else if (c.melee) { c.mult = 0; c.msg = 'She is far above your reach.'; } } else c.msg = 'Scales like castle walls.';
    },
    dodged(b, m) { if (m === 'claw') { b.expose(2, 1, 'Her claw sinks into the rock and sticks!'); b.learn('stuck'); } },
    run(b, m) {
      const g = b.act_ === 'guard', d = b.act_ === 'dodge';
      if (m === 'fly') { b.say('She drops on you like a falling tower!'); b.hurt(b.m.atk * 2.2 * (d ? .4 : g ? .8 : 1)); } else { b.say({ breathR: 'A river of fire!', breathB: 'A storm of ice!', breathX: 'Fire and ice at once! The cave shakes!' }[m]); b.hurt(b.m.atk * (m === 'breathX' ? 2.7 : 2.3) * (g ? .5 : d ? .6 : 1)); }
    },
    end(b) { const s = b.m.st; if (!s.low && b.m.hp < b.m.max / 2) { s.low = 1; b.say('Vyrmaxia ROARS! Her scales crack and glow!'); b.wake(); } },
    next(b, r) {
      const s = b.m.st, ks = s.low ? ['breathX', 'breathX', 'breathR', 'breathB', 'fly', 'claw', 'tail'] : ['breathR', 'breathB', 'fly', 'claw', 'tail'], o = ks.filter(k => k !== b.m.move);
      if (s.low === 1) { s.low = 2; return 'breathX'; }
      return o[r * o.length | 0];
    },
  },
};
export const IDS = Object.keys(MON);

const clone = o => JSON.parse(JSON.stringify(o));
export const newPage = () => ({ kills: 0, facts: {}, tells: {}, tools: {}, done: 0 });

export class Battle {
  /** p: {hp,max,mp,mpMax,pow,tools[],potions,gold}; page: journal entry for this monster; tier: scales health and attack */
  constructor(p, id, page, rnd = Math.random, tier = { hp: 1, atk: 1 }) {
    const d = MON[id];
    this.id = id; this.def = d; this.p = p; this.page = page; this.rnd = rnd;
    p.locks = {}; p.poison = 0; p.stone = 0; p.shell = 0; this.perks = p.perks || []; p.focus = this.perks.includes('first') ? 1.5 : 0;
    this.trait = tier.trait; this.plates = this.trait === 'armoured' ? 3 : 0; const lazy = this.trait === 'drowsy';
    const hp = Math.round(d.hp * tier.hp * (lazy ? 1.4 : 1));
    this.m = { hp, max: hp, atk: d.atk * tier.atk * (lazy ? .75 : 1), st: clone(d.init || {}), move: d.opener || 'idle', stun: 0, exp: 1, spose: 0, off: 0 };
    if (!d.moves[this.m.move]) this.m.move = Object.keys(d.moves)[0];
    this.over = null; this.ev = []; this.used = {}; this.weak = {}; this.lost = 0; this.stolen = { gold: 0, potions: 0 }; this.turns = 0;
  }
  get pose() {
    const own = this.def.pose && this.def.pose(this);
    if (own) return own;
    if (this.m.stun > 0) return this.m.spose || 'stun';
    const mv = this.def.moves[this.m.move];
    return mv.pose || this.m.move;
  }
  push(e, o = {}) { if (!this.sim) this.ev.push({ e, ...o, s: { hp: this.m.hp, php: this.p.hp, mp: this.p.mp, ins: this.p.instinct || 0, pose: this.pose, st: clone(this.m.st) } }); }
  say(text) { this.push('say', { text }); }
  learn(key) {
    if (this.sim || this.page.facts[key] === 2) return;
    this.page.facts[key] = 2;
    this.push('learn', { text: this.def.facts.find(f => f[0] === key)[2] });
  }
  worn(id) { return this.perks.includes('c_' + id); }
  hurt(n) { if (this.trait === 'furious' && this.m.hp < this.m.max / 2) n *= 1.35; if (this.worn('bristleback') && this.def.moves[this.m.move].k === 'heavy') n *= .75; if (this.worn('yeti') && this.def.boss) n *= .85; if (this.p.shell) { this.p.shell--; n *= .3; }
    n = Math.max(1, Math.round(n * (.92 + this.rnd() * .16))); if (this.act_ === 'hammer') n = Math.round(n * 1.15); if (this.act_ === 'study' && this.perks.includes('scholar')) n = Math.ceil(n / 2); const save = n >= this.p.hp && this.p.hp > 0 && !this.winded && this.perks.includes('wind'); if (save) { this.winded = 1; n = this.p.hp - 1; } this.p.hp = Math.max(0, this.p.hp - n); this.lost += n; if (n > this.p.max * .12 && this.p.instinct) this.p.instinct--; this.push('phit', { n }); if (save) this.say('Second Wind! You refuse to fall.');
    if (n > this.p.max * .05 && !this.pricked) { if (this.trait === 'vampire') this.heal(n * .5 / this.m.max); if (this.trait === 'toxic') this.poison(2); } }
  heal(f, text) { const n = Math.min(this.m.max - this.m.hp, Math.round(this.m.max * f)); if (n <= 0) return; this.m.hp += n; this.push('mheal', { n, text }); }
  sear(f, text) { const n = Math.round(this.m.max * f); this.m.hp = Math.max(0, this.m.hp - n); this.push('mhit', { n, text, cls: 2, t: 'fire' }); }
  poison(n) { if (this.worn('sporeling')) return; this.p.poison = Math.max(this.p.poison, n); }
  cancel(stun) { this.cut = 1; if (stun) { this.m.stun = stun; this.m.exp = 1.4; this.m.spose = 0; } }
  expose(x, turns, text, pose = 0) { this.m.stun = turns; this.m.exp = x; this.m.spose = pose; this.cut = 1; if (text) this.say(text); }
  wake() { this.m.stun = 0; }
  steal() { const p = this.p; this.m.st.loot = 1; if (p.potions > 0 && this.rnd() < .5) { p.potions--; this.stolen.potions++; this.say('It nicks a potion!'); } else { const g = Math.min(p.gold, 20 + Math.round(p.gold * .15)); p.gold -= g; this.stolen.gold += g; this.say(`It swipes ${g} gold!`); } }
  read() { const p = this.p; if ((p.instinct || 0) < INSTINCT) { p.instinct = (p.instinct || 0) + 1; this.push('read', { n: p.instinct }); } }
  /** A blow that ignores hide, shell and tricks, for `x` times your strength. */
  strike(x, text) { if (this.p.pal) x *= 1 + BOND_UP * (this.p.hearts || 0); const n = Math.min(this.m.hp, Math.max(1, Math.round(this.p.pow * x * (.92 + this.rnd() * .16)))); this.m.hp -= n; this.push('mhit', { n, t: 'instinct', cls: 3, text }); }
  mend(f) { const p = this.p, n = Math.min(p.max - p.hp, Math.round(p.max * f)); p.hp += n; p.poison = 0; this.push('pheal', { n }); }
  instinct() { this.p.instinct = 0; const pal = PALS[this.p.pal]; if (pal) pal.go(this); else { this.strike(1.8, 'You see the opening, and take it!'); this.cancel(1); } if (this.m.hp > 0 && this.def.sensed) this.def.sensed(this); }
  back() { const s = this.stolen, p = this.p; if (s.gold || s.potions) { p.gold += s.gold; p.potions += s.potions; this.stolen = { gold: 0, potions: 0 }; this.m.st.loot = 0; this.say('It drops everything it stole!'); } this.m.st.loot = 0; }
  can(a) {
    const p = this.p;
    if (TOOLS[a]) return p.tools.includes(a) && !p.locks[a] && p.mp >= (TOOLS[a].mp || 0);
    if (a === 'potion') return p.potions > 0;
    if (a === 'instinct') return p.instinct >= INSTINCT;
    return true;
  }

  /** Play one round. Returns the events to animate. */
  act(a) {
    this.ev = []; this.act_ = a; this.attacked = !!TOOLS[a]; this.cut = 0; this.turns++; this.used[a] = 1;
    const { p, m, def } = this, wasStun = m.stun > 0;
    this.push('act', { a });
    if (TOOLS[a]) this.attack(a, wasStun);
    else {
      if (a === 'guard') { p.mp = Math.min(p.mpMax, p.mp + 1); this.push('pose', { a }); }
      if (a === 'potion' && def.given && def.given(this)) { p.potions--; return this.finish('won'); } // the beast is helped, not beaten
      if (a === 'potion') { p.potions--; const n = Math.min(p.max - p.hp, Math.round(p.max * (this.perks.includes('brew') ? .83 : .55))); p.hp += n; p.poison = 0; this.push('pheal', { n }); }
      if (a === 'study') this.study();
      if (a === 'instinct') this.instinct();
    }
    if (p.hp <= 0) return this.finish('lost');
    if (m.hp <= 0 && !(def.zero && def.zero(this))) return this.finish('won');
    this.foe(wasStun);
    while (p.stone && !this.over && p.hp > 0) { p.stone = 0; this.act_ = 'stone'; this.attacked = false; this.cut = 0; this.say(this.sleep ? 'You are fast asleep.' : 'You are stone. You can only watch.'); this.foe(false); this.sleep = 0; }
    if (this.over) return this.finish(this.over);
    if (p.hp <= 0) return this.finish('lost');
    if (m.hp <= 0) return this.finish('won');
    return this.ev;
  }
  attack(t, wasStun) {
    const { p, m, def } = this, T = TOOLS[t];
    p.mp -= T.mp || 0;
    const c = { t, melee: !!T.melee, phys: !!T.phys, spell: !T.phys, mult: def.res[t] ?? 1, msg: null, heal: 0, kill: 0 };
    const from = this.ev.length, php = p.hp;
    if (wasStun) { if (def.stunHit) def.stunHit(this, c); else c.mult = Math.max(1, c.mult > 1.3 ? 1.25 : 1) * m.exp; if (this.perks.includes('cruel')) c.mult *= 1.25; } else { def.hit && def.hit(this, c); if (m.off) c.mult *= 1.5; }
    m.off = 0;
    if (c.heal) { this.push('swing', { t }); if (c.msg) this.say(c.msg); this.heal(c.heal); this.rate(t, -1); return; }
    let n = Math.round(p.pow * T.base * c.mult * (.92 + this.rnd() * .16) * (p.focus || 1) * (1 + RANK_UP * rankOf(p.skill, t))); p.focus = 0;
    if ((t === 'fire' && this.worn('wisp')) || (t === 'frost' && this.worn('siren'))) n = Math.round(n * 1.25);
    if (this.worn('bones') && p.hp < p.max / 3) n = Math.round(n * 1.3);
    if (this.plates && !c.kill && n > 0) { this.plates--; n = Math.round(n / 2); }
    if (c.mult > 0) n = Math.max(1, n);
    if (c.kill) n = m.hp;
    const cls = c.kill ? 3 : c.mult >= 1.6 ? 3 : c.mult >= .75 ? 2 : c.mult > 0 ? 1 : 0;
    m.hp = Math.max(0, m.hp - n);
    if (!wasStun) this.rate(t, cls);
    if (cls === 3) { this.reads = 1; if (!this.sim) this.weak[t] = (this.weak[t] || 0) + 1; }
    if (cls === 3 && this.perks.includes('tap')) p.mp = Math.min(p.mpMax, p.mp + 1);
    // Show the blow first, then whatever the monster's rule caused (journal entries, counter-hits).
    const caused = this.ev.splice(from);
    this.push('mhit', { n, t, cls, text: c.msg });
    if (this.ev.length) this.ev[this.ev.length - 1].s.php = php;
    if (this.trait === 'thorny' && c.melee && n > 0 && m.hp > 0) { this.pricked = 1; this.hurt(m.atk * .3); this.pricked = 0; }
    if (this.reads) { this.reads = 0; this.read(); }
    for (const e of caused) { e.s.hp = m.hp; e.s.pose = this.pose; e.s.st = clone(m.st); this.ev.push(e); }
  }
  rate(t, cls) { if (!this.sim) this.page.tools[t] = Math.max(this.page.tools[t] ?? -1, cls); }
  study() {
    if (this.sim) return;
    const { def, page, m, p } = this, f = def.facts.find(f => !page.facts[f[0]]);
    if (m.stun <= 0) page.tells[m.move] = 1;
    if (this.worn('gloamwing')) p.mp = Math.min(p.mpMax, p.mp + 1);
    if (f) { page.facts[f[0]] = 1; this.push('clue', { text: f[1] }); } else { p.focus = 1.5; this.say('You know this beast. You pick your spot: next hit +50%.'); }
  }
  foe(wasStun) {
    const { p, m, def } = this, a = this.act_;
    if (m.stun > 0 && (wasStun || this.cut)) { if (wasStun) m.stun--; if (wasStun && m.stun === 0) this.say('It shakes itself awake.'); } else if (!this.cut && !wasStun && !(def.idleIf && def.idleIf(this))) {
      const id = m.move, mv = def.moves[id];
      if (mv.k === 'own') { this.push('lunge'); def.run(this, id); if (m.stun > 0) this.read(); this.know(id); } else if (mv.k !== 'none') {
        const base = m.atk * mv.d * (def.dmg ? def.dmg(this) : 1);
        this.push('lunge', { heavy: mv.k === 'heavy' });
        if (mv.k === 'heavy' && a === 'dodge') { this.push('miss'); this.read(); m.off = 1; if (def.dodged) def.dodged(this, id); if (m.off && !m.stun) this.say('You roll clear. It is off balance!'); } else if (mv.k === 'quick' && a === 'guard') { this.push('block'); this.hurt(base * .12); this.read(); if (this.perks.includes('spikes')) { const n = Math.min(m.hp - 1, Math.round(p.pow * .45)); if (n > 0) { m.hp -= n; this.push('mhit', { n, t: 'blade', cls: 2, text: 'It impales itself on your shield spikes.' }); } } if (def.guarded) def.guarded(this, id); } else {
          if (mv.k === 'heavy' && a === 'guard') this.say('It smashes straight through your guard!');
          if (mv.k === 'quick' && a === 'dodge') this.say('Too fast! It catches you mid-roll.');
          this.hurt(base * (a === 'guard' ? .75 : a === 'dodge' && mv.k === 'quick' && this.perks.includes('feet') ? .5 : 1)); if (p.hp > 0 && def.landed) def.landed(this, id);
        }
        this.know(id);
      }
    }
    if (this.over || p.hp <= 0) return;
    if (p.poison) { p.poison--; const n = Math.max(1, Math.round(p.max * .05)); p.hp = Math.max(0, p.hp - n); this.lost += n; this.push('phit', { n, t: 'poison' }); }
    for (const k in p.locks) if (!--p.locks[k]) delete p.locks[k];
    if (def.end && m.hp > 0) def.end(this);
    if (m.hp <= 0 || p.hp <= 0) return;
    if (m.stun <= 0) { m.spose = 0; this.pick(); }
    this.push('ready');
  }
  know(id) { if (!this.sim && !this.page.tells[id]) { this.page.tells[id] = 1; this.push('tell'); } }
  pick() {
    const { def, m } = this;
    if (def.next) { m.move = def.next(this, this.rnd()); return; }
    const ks = Object.keys(def.moves).filter(k => k !== m.move || def.moves[k].k === 'quick');
    const w = ks.map(k => def.moves[k].k === 'none' ? .6 : 1); let r = this.rnd() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < ks.length; i++) if ((r -= w[i]) <= 0) { m.move = ks[i]; return; }
    m.move = ks[0];
  }
  finish(how) {
    this.over = how;
    if (how === 'won') { this.back(); if (!this.sim) { this.page.kills++; if (this.page.facts[this.def.facts[0][0]] === 2) this.page.done = 1; } }
    this.push('over', { how });
    return this.ev;
  }
}
/** Player numbers for a level and upgrades. */
export const stats = (lv, up = {}) => ({ max: 62 + lv * 9 + (up.mail || 0) * 14, pow: 10 + lv * 1.6 + (up.edge || 0) * 2.5, mpMax: 4 + (up.vial || 0) });
export const xpFor = lv => Math.round(22 * Math.pow(lv, 1.35));
