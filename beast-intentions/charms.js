// Charms: trophies carved from beasts you know well. Master a beast and beat it three times to earn its charm; wear one at a time.
// A worn charm joins the hunter's perk list as "c_<beast>", and monsters.js checks for it there.
export const CHARM_KILLS = 3;
export const CHARMS = {
  sporeling: { n: 'Spore Cap', t: 'Poison cannot touch you.' },
  bristleback: { n: 'Quill Band', t: 'Heavy moves hurt 25% less.' },
  gloamwing: { n: 'Bat Ear', t: 'Studying restores 1 mana.' },
  wisp: { n: 'Wisp Lantern', t: 'Your fire burns 25% hotter.' },
  siren: { n: 'Siren Scale', t: 'Your frost bites 25% harder.' },
  bones: { n: 'Knucklebone', t: 'Hit 30% harder when badly hurt.' },
  mimic: { n: 'Mimic Tooth', t: 'Beasts drop 50% more gold.' },
  yeti: { n: 'Yeti Fur', t: 'Bosses hurt you 15% less.' },
};
export const earned = (pages, id) => !!pages[id]?.done && pages[id].kills >= CHARM_KILLS;
