// The village auction: every third day, one rare thing, two neighbours, and secret limits. Rules only, no drawing.
// Faces tell you how near their limit a neighbour is. Jumping the price scares some of them off and makes others stubborn.
import * as H from './hero.js'; import { MERCHANTS } from './data.js';
const rnd = Math.random, between = (a, b) => a + rnd() * (b - a), nice = v => { const q = v < 200 ? 5 : v < 2000 ? 10 : v < 20000 ? 100 : 1000; return Math.max(5, Math.round(v / q) * q); };
/** What a jump does to each limit, and the line that hints at it. */
export const TEMPER = {
  hob: { hint: 'Bids up to what it is worth to him, whatever you do', jump: () => 1 }, dolores: { hint: 'Cannot bear to be pushed around', jump: () => 1.14 },
  bless: { hint: 'Hates a scene', jump: () => .76 }, slick: { hint: 'Smiles when he is worried', jump: () => .9 }, pavlova: { hint: 'Gets carried away, one way or the other', jump: () => rnd() < .5 ? .75 : 1.2 },
};
export const SAYS = {
  hob: ['“I will match that.”', '“Too rich for me. Well fought.”'], dolores: ['“You will have to do better than that.”', '“Take it. I shall remember this.”'], bless: ['“Oh, go on then, one more.”', '“You have it, love. You look cold.”'],
  slick: ['“Pocket change, my friend.”', '“I never wanted it. Honest.”'], pavlova: ['“Higher, darling, higher!”', '“The bell has gone quiet. I am out.”'],
};
export const due = () => H.S.day >= 3 && H.S.day % 3 === 0 && H.S.sold !== H.S.day && !H.S.daily, daysTo = () => { const d = 3 - H.S.day % 3; return H.S.day < 3 ? 3 - H.S.day : d; };
/** The lot is fixed for the day, so closing the page cannot deal you a nicer one. */
export function open() {
  const S = H.S; if (S.lot?.day === S.day) return S.lot; const left = H.unfound(), lots = [left.length && rnd() < .75 && H.makeUnique(left[rnd() * left.length | 0], S.lv + 1), H.makeItem(S.lv + 2, { r: 4 }), H.makeItem(S.lv + 2, { r: 3 }), H.makeItem(S.lv + 2, { r: 2 })].filter(Boolean), it = lots.find(i => H.valueOf(i) * 3.2 * .6 < S.gold) || lots.at(-1), worth = Math.round(H.valueOf(it) * 3.2), ks = Object.keys(MERCHANTS), a = S.day / 3 % 5 | 0, b = (a + 1 + (S.day / 15 | 0) % 4) % 5;
  return S.lot = { day: S.day, it, worth, price: nice(worth * .2), lead: null, step: nice(worth * .06), rivals: [ks[a], ks[b]].map(k => ({ k, max: worth * between(.42, .95), in: true })) };
}
/** How near the limit they look. Slick's face works backwards. */
export function look(L, r) { if (!r.in) return 'sad'; const q = L.price / r.max; if (r.k === 'slick') return q > .78 ? 'happy' : q > .5 ? 'sly' : 'think'; return q > .86 ? 'shock' : q > .66 ? 'think' : q > .4 ? 'calm' : 'happy'; }
export const raise = L => nice(L.price + L.step), jump = L => nice(L.price + L.step * 3);
/** You bid. Anyone who can still afford it answers; if nobody does, it is yours. */
export function bid(L, big) {
  L.price = big ? jump(L) : raise(L); L.lead = 'you'; const out = []; for (const r of L.rivals) if (r.in) { if (big) r.max *= TEMPER[r.k].jump(); if (r.max < raise(L)) { r.in = false; out.push(r.k); } }
  const on = L.rivals.filter(r => r.in); if (!on.length) return { won: true, out }; const r = on[rnd() * on.length | 0]; L.price = raise(L); L.lead = r.k; return { by: r.k, out };
}
export const canPay = (L, big) => H.S.gold >= (big ? jump(L) : raise(L));
export function take(L) { const S = H.S; S.gold -= L.price; S.stash.push(L.it); if (L.it.u && !S.found.includes(L.it.u)) S.found.push(L.it.u); S.sold = S.day; S.lot = null; S.n.lots = (S.n.lots || 0) + 1; return L.it; }
export function leave() { H.S.sold = H.S.day; H.S.lot = null; }
