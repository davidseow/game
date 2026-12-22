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
  kitchen: { sky: '#f3d9a4', art: p('M-10 60 H410 M-10 120 H410 M-10 180 H410 M-10 240 H410 M40 60 V120 M140 60 V120 M240 60 V120 M340 60 V120 M90 120 V180 M190 120 V180 M290 120 V180 M40 180 V240 M140 180 V240 M240 180 V240 M340 180 V240').replace('stroke-width="4"', 'stroke-width="3" opacity=".18"')
    + r(118, 96, 164, 12, '#7a3f24') + [136, 170, 204, 238, 266].map((x, i) => `<g class="bob" style="animation-delay:${i * .3}s">${p(`M${x} 108 V130`)}${i % 2 ? e(x, 146, 15, 16, '#b9c4cc') : p(`M${x - 12} 130 H${x + 12} L${x + 8} 164 H${x - 8}Z`, '#b9c4cc')}</g>`).join('')
    + r(-10, 236, 420, 90, '#b4502a') + p('M-10 236 H410') + r(150, 252, 100, 68, INK, 6) + p('M166 318 Q160 290 178 284 Q180 264 200 266 Q214 270 216 286 Q238 292 230 318Z', '#ee8a2a') + r(140, 186, 120, 40, '#fffaf0') + txt(200, 203, 12, 'TODAY: SOUP') + txt(200, 218, 12, 'TOMORROW: ALSO') + r(20, 200, 36, 36, '#fffaf0') + txt(38, 222, 11, 'FLOUR') + r(330, 206, 44, 30, '#8fb7c9') + txt(352, 226, 10, 'NOT RAT') + boards('#d9b08a') },
  mountain: { sky: '#4a4478', art: e(310, 80, 38, 38, '#f7ecd4') + e(300, 72, 6, 5, '#d9cba8') + e(322, 92, 8, 6, '#d9cba8') + [[40, 60], [110, 30], [190, 70], [250, 24], [60, 150], [160, 140], [350, 60]].map(([x, y]) => p(`M${x} ${y - 7} V${y + 7} M${x - 7} ${y} H${x + 7}`).replace(/#2b2140/g, '#f7ecd4')).join('')
    + p('M-10 330 V236 Q20 196 50 214 Q60 150 104 158 Q128 116 170 150 Q196 110 236 146 Q270 112 306 158 Q350 150 354 214 Q390 196 410 240 V330Z', '#7a6f9c')
    + [[104, 206], [174, 196], [242, 194], [310, 206]].map(([x, y], i) => `<g class="bob" style="animation-delay:${i * .5}s">${e(x - 10, y, 6, 7, '#fff')}${e(x + 12, y, 6, 7, '#fff')}<circle cx="${x - 8}" cy="${y + 1}" r="2.5" fill="${INK}"/><circle cx="${x + 14}" cy="${y + 1}" r="2.5" fill="${INK}"/></g>` + p(`M${x + 2} ${y + 2} q12 16 -2 18`) + (i % 2 ? e(x + 2, y + 36, 9, 8, INK) : p(`M${x - 12} ${y + 34} q14 10 28 0`))).join('')
    + p('M196 274 H250 V322 H196Z M206 274 V264 H240 V274', '#fffaf0') + txt(223, 292, 11, 'HERE LIES') + txt(223, 308, 11, 'A POET') + boards('#6a5a86') },
  station: { sky: '#d8c7a6', art: p('M-10 110 Q200 -60 410 110 V330 H-10Z', '#b9d3d8') + p('M60 74 V320 M130 40 V320 M200 26 V320 M270 40 V320 M340 74 V320 M-10 150 H410')
    + e(200, 92, 34, 34, '#fffaf0') + p('M200 92 L188 72 M200 92 H222') + txt(200, 142, 11, 'WRONG SINCE 1802')
    + `<g class="express">${r(-10, 226, 190, 74, '#8a2030', 8)}${r(8, 240, 34, 26, '#f7ecd4')}${r(56, 240, 34, 26, '#f7ecd4')}${r(104, 240, 34, 26, '#f7ecd4')}${e(25, 254, 7, 8, '#f0c49a')}${e(121, 254, 7, 8, '#a9714b')}${e(30, 302, 13, 13, INK)}${e(130, 302, 13, 13, INK)}${txt(84, 288, 12, 'NOT IN SERVICE')}</g>`
    + r(126, 160, 148, 48, INK, 4) + txt(200, 180, 12, '09:15 LATE', '#eeb02c') + txt(200, 198, 12, '09:30 LATER', '#eeb02c') + p('M-10 312 H410 V322 H-10Z', '#eeb02c') + boards('#a39a92') },
  castle: { sky: '#8f8a9c', art: p(Array.from({ length: 9 }, (_, y) => `M-10 ${y * 36} H410 ` + Array.from({ length: 8 }, (_, x) => `M${x * 56 + (y % 2) * 28 - 10} ${y * 36} v36`).join(' ')).join(' ')).replace('stroke-width="4"', 'stroke-width="3" opacity=".22"')
    + r(140, 60, 120, 96, '#eeb02c', 0) + r(152, 72, 96, 72, '#fffaf0', 0) + txt(200, 104, 15, 'PICTURE') + txt(200, 122, 12, '(OF A PICTURE)') + p('M146 322 V210 H254 V322Z', '#7a3f24') + e(240, 270, 5, 5, '#eeb02c') + r(166, 224, 68, 24, '#fffaf0', 0) + txt(200, 241, 14, 'DOOR')
    + r(20, 150, 80, 34, '#fffaf0', 0) + txt(60, 172, 14, 'WALL') + r(302, 170, 84, 40, '#d1403a', 0) + txt(344, 188, 11, 'NO JOKES', '#fffaf0') + txt(344, 202, 11, 'OR ELSE', '#fffaf0') + `<g class="bob">${e(40, 296, 13, 15, INK)}${e(36, 290, 3, 3, '#fff')}${e(45, 290, 3, 3, '#fff')}${p('M30 284 l-3 -12 l10 6 M50 284 l3 -12 l-10 6', INK)}</g>` + r(14, 306, 52, 16, '#fffaf0', 0) + txt(40, 318, 11, 'NOT A DOG') + boards('#6a6474') },
};
export function scene(id) {
  const s = SCENES[id];
  return `<svg class="scene" viewBox="0 0 400 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect x="-400" y="-800" width="1200" height="1300" fill="${s.sky}"/>${s.art}</svg>`;
}
const HATS = ['', 'M8 14 L20 -12 L32 14Z', 'M6 12 H34 V8 H28 V-10 H12 V8 H6Z', 'M4 14 Q20 -8 36 14Z', 'M12 10 Q6 -10 20 0 Q34 -10 28 10Z'];
/** The front row: silhouettes that bounce, groan and throw things. */
export const crowd = () => `<div class="crowd">${[0, 3, 1, 4, 2, 0, 3].map((h, i) => `<svg viewBox="0 0 40 50"><path d="M${8 - i % 3} 60 V26 Q${8 - i % 3} 6 20 6 Q32 6 33 26 V60Z ${HATS[h]}" fill="${INK}"/></svg>`).join('')}</div>`;
