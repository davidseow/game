// Turns a save into the numbers the hero fights with.
import { TREE, SNOUTS, SHELLS, RANK_UP, combosOf } from './data.js';

export const freshSave = hero => ({ v: 1, hero, level: 1, xp: 0, points: 0, tree: {}, snouts: { plain: 1 }, shells: { plain: 1 }, snout: 'plain', shell: 'plain', charms: [], worn: [], slots: 2,
  dew: 0, seeds: 0, got: {}, powers: [], twin: [], load: [], shrines: {}, best: {}, open: 0, plus: 0, seen: {}, ending: '', tips: {}, tally: { pokes: 0, foes: 0, falls: 0, downs: 0, time: 0 } });

export function sheet(s) {
  const t = k => s.tree[k] || 0, has = p => s.powers.includes(p), worn = c => s.worn.includes(c);
  const sn = SNOUTS[s.snout], sh = SHELLS[s.shell], rank = s.snouts[s.snout] || 1, shr = s.shells[s.shell] || 1, eve = s.hero === 'eve';
  const combos = Object.fromEntries(combosOf(s.powers).map(c => [c.name, true]));
  const hp = Math.round((100 + 6 * (s.level - 1) + t('tough') * 10 + (shr - 1) * RANK_UP.shell + (sh.hp || 0) + (worn('pip') ? 20 : 0) + (eve ? 0 : 20)) * (has('crust') ? 1.4 : 1));
  const might = (1 + .03 * (s.level - 1)) * (has('sharp') ? 1.3 : 1) * (worn('scale') ? 1.25 : 1) * (s.ending === 'crown' && s.plus ? 1.3 : 1);
  return {
    hp, might, combos, has: Object.fromEntries(s.powers.map(p => [p, true])), worn: Object.fromEntries(s.worn.map(c => [c, true])), tree: s.tree, load: s.load.slice(0, 2),
    dmg: sn.dmg * (1 + (rank - 1) * RANK_UP.snout) * (1 + .08 * t('poke')) * might,
    // Powers grow with your level, your snout's rank and the tree, but not with the snout you picked
    power: 11 * (1 + (rank - 1) * RANK_UP.snout * .7) * (1 + .12 * t('power')) * might,
    rate: sn.rate * (1 + .08 * t('quick')) * (eve ? 1.12 : 1), reach: sn.reach, snout: sn,
    crit: (has('lucky') ? .2 : 0) + .06 * t('crit') + (sn.crit || 0) + (worn('clover') ? .08 : 0),
    armour: 1 - (1 - (sh.armour || 0)) * (1 - .06 * t('armour')), extra: worn('scale') ? 1.15 : 1,
    speed: 6.4 * (1 + .05 * t('speed') + (sh.speed || 0) + (has('legs') ? .22 : 0)), jump: 14.6 * (1 + (sh.jump || 0)),
    sapMax: 100 + 25 * t('tank') + (sh.tank || 0), sapStart: worn('bell') ? 999 : 50 + 25 * t('tank'), sapHit: 7 * (1 + .2 * t('sap')) * (sn.sap || 1), sapTime: sh.sapTime || 0, sapCost: 1 - .12 * t('cheap'),
    dew: (has('dew') ? 2 : 1) * (1 + (sh.dew || 0)), xp: worn('book') ? 1.3 : 1, stomp: (sh.stomp || 1) * (worn('spring') ? 2 : 1), hero: s.hero,
  };
}
export const spent = (s, branch) => Object.keys(TREE[branch].skills).reduce((n, k) => n + (s.tree[k] || 0), 0);
export const canLearn = (s, branch, k) => { const d = TREE[branch].skills[k]; return s.points > 0 && (s.tree[k] || 0) < d.max && spent(s, branch) >= d.need; };
