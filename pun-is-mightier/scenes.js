// The painted backdrops, one per area. 400 x 400, floor at y 320; the edges may be cropped on narrow phones.
import { INK, p, e, r, txt } from './puppets.js';
const boards = f => p('M-10 320 H410 V410 H-10Z', f) + p('M-10 345 H410 M-10 375 H410 M60 320 L30 400 M160 320 L145 400 M250 320 L262 400 M350 320 L380 400');
const cloud = (x, y) => p(`M${x} ${y} q-4 -20 18 -20 q8 -20 30 -10 q24 -8 26 14 q20 0 16 16Z`, '#fffaf0');
const SCENES = {
  harbour: { sky: '#bfe0dd', art: cloud(40, 190) + cloud(270, 150) + p('M-10 270 Q30 255 70 270 T150 270 T230 270 T310 270 T420 270 V330 H-10Z', '#4aa3a0')
    + p('M210 262 L340 262 L322 296 L228 296Z', '#7a3f24') + p('M276 262 V150') + p('M280 156 Q330 200 280 246Z', '#fffaf0') + p('M272 170 Q236 210 272 246Z', '#d1403a')
    + r(20, 200, 26, 125, '#7a3f24') + e(33, 196, 18, 8, '#a9714b') + r(74, 240, 20, 85, '#7a3f24') + p('M46 224 Q62 250 74 246') + p('M276 150 L276 112 L388 118 L374 134 L388 150Z', '#d1403a') + txt(328, 136, 10, 'PUN INTENDED', '#fffaf0')
    + p('M176 170 V322') + r(134, 128, 86, 46, '#fffaf0') + txt(177, 147, 13, 'NO PUN') + txt(177, 164, 13, 'PARKING')
    + `<g class="bob">${p('M306 312 Q300 284 330 286 Q340 262 356 270 Q366 280 354 292 Q356 314 330 314Z', '#fff')}${p('M362 278 l16 4 l-17 5Z', '#eeb02c')}${e(352, 278, 4, 4, '#fff')}${p('M336 268 h26 M340 268 v-16 h17 v16Z', INK)}</g>`
    + `<g class="shark">${p('M96 306 Q112 270 134 306Z', '#5f7f8f')}</g>` + boards('#c79a55') },
};
export function scene(id) {
  const s = SCENES[id];
  return `<svg class="scene" viewBox="0 0 400 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect x="-400" y="-800" width="1200" height="1300" fill="${s.sky}"/>${s.art}</svg>`;
}
const HATS = ['', 'M8 14 L20 -12 L32 14Z', 'M6 12 H34 V8 H28 V-10 H12 V8 H6Z', 'M4 14 Q20 -8 36 14Z', 'M12 10 Q6 -10 20 0 Q34 -10 28 10Z'];
/** The front row: silhouettes that bounce, groan and throw things. */
export const crowd = () => `<div class="crowd">${[0, 3, 1, 4, 2, 0, 3].map((h, i) => `<svg viewBox="0 0 40 50"><path d="M${8 - i % 3} 60 V26 Q${8 - i % 3} 6 20 6 Q32 6 33 26 V60Z ${HATS[h]}" fill="${INK}"/></svg>`).join('')}</div>`;
