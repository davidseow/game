// Paige's hats. Most are won from bosses; the rest are for being very good, very keen or very bad.
import { CAST, INK, p, e, r, txt } from './puppets.js';
const tilt = art => `<g transform="translate(0 6)">${art}</g>`;
export const HATS = {
  feather: { name: 'The Usual', how: 'Yours already', art: CAST.paige.hat },
  hat: { name: 'Hat, Too', how: 'Beat Captain Obvious', won: G => G.beaten.includes('obvious'), art: CAST.obvious.hat.replace('>HAT<', '>ALSO HAT<').replace('font-size="17"', 'font-size="8"') },
  crown: { name: 'Fork Royal', how: 'Beat Ladle Macbeth', won: G => G.beaten.includes('ladle'), art: tilt(CAST.ladle.hat) },
  bat: { name: 'Bat Hat', how: 'Beat Count Rhymula', won: G => G.beaten.includes('rhymula'), art: `<g class="p-pet">${p('M104 34 Q84 6 48 14 Q30 -2 12 8 Q22 14 20 28 Q34 24 40 36 Q56 28 66 42 Q84 36 104 44 Q124 36 142 42 Q152 28 168 36 Q174 24 188 28 Q186 14 196 8 Q178 -2 160 14 Q124 6 104 34Z', '#5b4a7d')}${p('M84 26 L80 0 L94 10 H114 L128 0 L124 26 Q104 42 84 26Z', '#5b4a7d')}${e(96, 18, 6, 6, '#fff')}${e(113, 18, 6, 6, '#fff')}${p('M100 30 l3 6 l3 -6', '#fff')}</g>` },
  chimney: { name: 'Smoking Hat', how: 'Beat Loco Motive', won: G => G.beaten.includes('loco'), art: tilt(CAST.loco.hat) },
  tall: { name: 'Tall Order', how: 'Beat Lord Literal', won: G => G.beaten.includes('literal'), art: tilt(CAST.literal.hat) },
  jester: { name: 'Fool Marks', how: 'Learn every line in the quip book', won: (G, total) => G.book.jabs.size + G.book.backs.size >= total, art: p('M64 42 Q30 40 22 6 Q50 -14 78 14 Q92 -34 104 -36 Q118 -34 130 14 Q160 -14 186 6 Q178 40 144 42 Q104 28 64 42Z', '#d1403a') + p('M78 14 Q92 -34 104 -36 Q118 -34 130 14 L120 34 H88Z', '#eeb02c') + e(22, 8, 8, 8, '#eeb02c') + e(104, -40, 8, 8, '#20766e') + e(186, 8, 8, 8, '#eeb02c') },
  bread: { name: 'Daily Bread', how: 'Win the Daily Dispute three days running', won: G => G.dailyBest >= 3, art: p('M58 40 Q38 10 66 2 Q104 -18 144 2 Q170 10 150 40 Q104 26 58 40Z', '#c79a55') + p('M78 4 L86 22 M100 -4 L106 16 M124 0 L128 20') },
  dunce: { name: 'Point Taken', how: 'Lose ten duels', won: G => G.losses >= 10, art: p('M70 42 L104 -52 L138 42 Q104 28 70 42Z', '#fffaf0') + txt(104, 24, 26, 'D', '#d1403a') + r(62, 34, 84, 10, '#fffaf0', 5) },
};
export const wear = id => { CAST.paige.hat = (HATS[id] || HATS.feather).art; };
export const wonHats = (G, total) => Object.keys(HATS).filter(k => !HATS[k].won || HATS[k].won(G, total));
