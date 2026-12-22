// Paper-puppet cast, drawn in code as SVG. Everyone shares one skeleton (legs, body, head, two arms), so any animation works on anyone.
// Puppets face right in a 200 x 270 box, feet at y 256; the foe's side of the stage is mirrored.
export const INK = '#2b2140';
const S = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
export const p = (d, f = 'none') => `<path d="${d}" fill="${f}" ${S}/>`;
export const e = (x, y, rx, ry, f) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${S}/>`;
export const r = (x, y, w, h, f, rad = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rad}" fill="${f}" ${S}/>`;
const limb = (d, f, w = 13) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 8}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
/** Lettering on a prop. style.css un-mirrors it on the foe's side. */
export const txt = (x, y, size, words, f = INK) => `<text class="txt" x="${x}" y="${y}" font-size="${size}" text-anchor="middle" font-weight="bold" fill="${f}">${words}</text>`;
const eye = (x, y, rad) => `${e(x, y, rad, rad, '#fff')}<circle class="pupil" cx="${x + rad * .3}" cy="${y + 1}" r="${rad * .42}" fill="${INK}"/>`;
const HEADS = { round: f => e(104, 68, 36, 36, f), long: f => e(104, 62, 28, 44, f), square: f => r(68, 32, 70, 70, f, 12), wide: f => e(104, 72, 45, 31, f) };

export const CAST = {
  paige: { skin: '#f0c49a', coat: '#20766e', legs: '#5b4a7d', boots: '#7a3f24', big: 1.18, eyes: [13, 10],
    behind: p('M66 70 Q54 20 104 22 Q150 22 142 60 Q120 40 92 52 Q84 90 60 104 Q70 90 66 70Z', '#b4502a'),
    body: p('M74 112 Q100 102 126 112 L138 200 Q100 212 62 200Z', '#20766e') + p('M100 108 L100 204') + p('M84 110 L100 130 L118 110', '#fffaf0') + r(68, 160, 64, 9, '#7a3f24', 2),
    hair: p('M70 58 Q76 26 108 28 Q138 30 140 56 Q116 40 96 46 Q82 48 70 58Z', '#b4502a'),
    hat: p('M62 42 Q104 20 148 40 Q138 22 124 18 Q104 6 84 18 Q68 26 62 42Z', '#d1403a') + `<g class="p-pet">${p('M84 20 Q70 -44 14 -40 Q30 -30 24 -18 Q40 -16 38 -2 Q56 0 58 14 Q72 26 84 20Z', '#fffaf0')}${p('M80 16 Q62 -18 36 -28')}</g>`,
    hold: p('M150 158 L186 48 Q196 14 190 4 Q168 24 164 60 L144 162Z', '#fffaf0') + p('M150 158 L187 20') + p('M142 160 L152 163 L142 182Z', '#eeb02c') },
  quill: { skin: '#e6c2a4', coat: '#5b4a7d', legs: '#2b2140', head: 'long', nose: 13, big: 1.1, eyes: [7, 13],
    body: p('M76 112 Q100 104 124 112 L144 244 Q100 254 56 244Z', '#5b4a7d') + p('M66 200 Q100 210 136 200'),
    over: p('M82 84 Q76 150 104 176 Q134 150 130 86 Q114 98 104 84 Q94 96 82 84Z', '#fffaf0'), hat: p('M74 40 L112 -34 L136 40 Q104 28 74 40Z', '#20766e') + e(105, 40, 40, 8, '#20766e'),
    hold: p('M152 100 L150 252') },
  // Her haddock is alive, and not impressed.
  anne: { skin: '#f2bd9a', coat: '#2a8c82', legs: '#8a4b6b', head: 'wide', nose: 9, big: 1.2, eyes: [15, 9],
    body: p('M72 112 Q100 104 128 112 L148 214 Q100 226 52 214Z', '#2a8c82') + p('M80 140 L120 140 L132 214 Q100 220 70 214Z', '#fffaf0') + p('M84 184 Q92 176 104 184 L112 178 L112 192 L104 186 Q92 194 84 184Z', '#d1403a'),
    hair: p('M60 66 Q62 38 104 38 Q146 38 148 66 Q104 48 60 66Z', '#d1403a'), hat: p('M66 42 Q48 -10 84 -26 Q124 -34 124 4 Q122 30 112 42Z', '#d1403a') + p('M64 18 Q90 30 122 14 M66 -4 Q90 8 122 -8') + p('M60 4 L132 -30 M132 -30 l10 -8 m-10 8 l12 4', '#fffaf0'),
    hold: `<g class="p-pet">${p('M146 176 Q120 110 156 62 Q180 34 198 62 Q202 124 164 166 L186 198 L134 196Z', '#8fb7c9')}${p('M150 122 q8 8 0 16 M166 112 q8 8 0 16 M158 142 q8 6 0 14')}${eye(174, 78, 12)}${p('M182 98 Q192 90 200 98')}</g>` },
  // All barrel, no legs, and a gull that has moved into his hat.
  bill: { skin: '#e8a77e', coat: '#fffaf0', legs: '#2f5d8a', head: 'square', nose: 15, big: .92, eyes: [7, 12],
    body: e(100, 164, 62, 58, '#fffaf0') + p('M50 130 Q100 142 150 130 M40 152 Q100 166 160 152 M40 176 Q100 190 160 176 M50 200 Q100 212 150 200'),
    over: p('M70 76 Q50 130 86 128 Q92 146 108 130 Q128 146 132 124 Q158 122 138 78 Q124 98 104 96 Q84 96 70 76Z', '#7a3f24') + p('M112 116 l12 -4 l-2 10Z', '#eeb02c'),
    hat: p('M70 36 Q72 10 104 10 Q138 10 138 36Z', '#fffaf0') + r(66, 30, 76, 12, '#2f5d8a', 4) + `<g class="p-pet">${p('M80 10 Q74 -16 98 -14 Q100 -34 116 -32 Q130 -30 128 -14 Q128 8 106 10Z', '#fff')}${p('M128 -22 L148 -16 L127 -12Z', '#eeb02c')}${eye(116, -20, 5)}</g>`,
    hold: p('M154 164 L154 84 M130 144 Q154 184 180 144 M138 102 L170 102') + e(154, 76, 10, 10, '#eeb02c') },
  // Smuggling, very discreetly: one octopus, assorted fish, a periscope.
  marina: { skin: '#a9714b', coat: '#c79a55', legs: '#2b2140', head: 'long', big: 1.1, nose: 8,
    behind: p('M72 60 Q60 130 80 140 L130 140 Q146 120 134 56Z', INK),
    body: p('M46 200 Q20 204 24 184 Q30 176 34 186 M48 220 Q14 232 12 212', '#b86bb0') + p('M142 196 L172 180 L166 204 L176 220Z', '#ee8a4a') + p('M68 112 L88 96 L104 118 L122 96 L134 112 L154 240 Q100 254 46 240Z', '#c79a55') + r(58, 166, 86, 10, '#7a3f24', 2) + p('M66 206 Q66 184 80 184 Q94 184 94 206', '#b86bb0') + r(60, 204, 40, 22, '#c79a55') + `<g class="p-pet">${eye(75, 194, 5)}${eye(86, 194, 5)}</g>` + p('M112 204 l6 -20 l8 6 l8 -8 l0 22', '#8fb7c9') + r(106, 204, 36, 22, '#c79a55'),
    hat: p('M112 14 V-30 H132 M112 -30 V-38 H132 V-24', '#fffaf0') + p('M52 40 Q104 16 158 40 Q104 52 52 40Z', '#c79a55') + p('M76 34 Q80 0 104 8 Q130 -2 134 34 Q104 24 76 34Z', '#c79a55'),
    over: r(92, 50, 24, 20, INK, 6) + r(119, 50, 22, 20, INK, 6) + p('M98 56 l8 0 M125 56 l7 0').replace(/#2b2140/g, '#fffaf0'), hold: p('M150 160 Q150 128 172 126 Q196 126 192 146 Q184 164 164 152', '#d1403a') + p('M184 128 l14 -10 M188 134 l18 -2') },
  // The hat of a much larger captain, and a sign that is a sign.
  obvious: { skin: '#f0b48c', coat: '#2f3f8a', legs: '#fffaf0', nose: 18, big: 1.14, eyes: [12, 12],
    body: p('M62 112 Q100 98 138 112 L154 220 Q124 208 118 226 L82 226 Q76 208 46 220Z', '#2f3f8a') + p('M86 106 L114 106 L114 210 L86 210Z', '#fffaf0') + [130, 156, 182].map(y => e(74, y, 5, 5, '#eeb02c') + e(126, y, 5, 5, '#eeb02c')).join('') + p('M50 116 L80 106 M120 106 L150 116 M52 116 v12 M60 114 v12 M148 116 v12 M140 114 v12') + r(90, 122, 20, 14, '#eeb02c', 2) + txt(100, 133, 10, 'ME'),
    over: `<g class="p-tache">${p('M52 82 Q48 104 72 102 Q92 78 116 88 Q138 78 156 102 Q182 104 176 80 Q172 92 160 86 Q138 62 116 78 Q92 62 70 88 Q58 94 52 82Z', INK)}</g>`,
    hat: p('M22 32 Q104 58 186 32 Q176 -32 104 -36 Q32 -32 22 32Z', '#2f3f8a') + p('M26 28 Q104 54 182 28') + r(78, -14, 52, 26, '#eeb02c', 4) + txt(104, 5, 17, 'HAT'),
    hold: p('M150 164 L172 104') + r(142, 66, 66, 38, '#fffaf0') + txt(175, 92, 20, 'SIGN') },
  // ---- Cutlery Row
  al: { skin: '#e8b48c', coat: '#3a3a5c', legs: '#3a3a5c', head: 'long', nose: 12, big: 1.12, eyes: [8, 13],
    body: p('M64 112 Q100 100 136 112 L146 212 Q100 222 54 212Z', '#3a3a5c') + p('M74 114 V212 M126 114 V212') + p('M88 106 L100 140 L112 106Z', '#fffaf0') + p('M96 110 L104 110 L107 142 L100 152 L93 142Z', '#d1403a') + p('M56 120 q-14 40 6 60 M60 118 q0 40 -8 70', '#f0d27a'),
    over: p('M98 84 q8 -8 16 0 q10 -8 18 2 q-10 8 -18 2 q-8 6 -16 -4Z', INK), hat: `<g class="p-pet">${p('M64 36 Q58 0 88 6 Q92 -22 114 -8 Q142 -18 140 12 Q160 22 144 40 Q104 26 64 36Z', '#f0d27a')}${p('M72 30 q10 -20 22 -4 t22 -4 t20 10 M84 10 q14 -12 24 4 t24 2 M70 40 q-8 14 0 24 M142 40 q10 12 2 26')}${e(98, -10, 11, 11, '#a5482c')}${e(126, -8, 9, 9, '#a5482c')}</g>`,
    hold: p('M146 170 L164 40', '#f0d27a') + p('M156 60 V22 M164 60 V20 M172 60 V22 M156 60 Q164 72 172 60') },
  barbie: { skin: '#8d5a3c', coat: '#d1403a', legs: '#2b2140', nose: 9, big: 1.15, eyes: [13, 11],
    behind: `<g class="p-pet">${p('M62 80 Q36 60 52 30 Q56 44 66 40 Q56 2 88 -20 Q84 4 98 6 Q100 -26 128 -34 Q120 -8 138 0 Q146 -10 144 -20 Q170 20 150 70Z', '#ee8a2a')}${p('M74 70 Q60 40 84 14 Q86 30 98 26 Q104 6 118 0 Q118 24 136 30 Q146 50 138 66Z', '#eeb02c')}</g>`,
    body: p('M72 112 Q100 104 128 112 L144 214 Q100 224 56 214Z', '#fffaf0') + p('M80 122 L120 122 L134 216 Q100 222 66 216Z', '#d1403a') + txt(100, 164, 13, 'KISS') + txt(100, 178, 11, 'THE COD'),
    hold: p('M150 176 L166 92 M156 92 L160 70 M166 92 L168 68 M178 92 L178 70 M156 92 H178') + p('M146 74 Q164 52 190 62 Q198 74 184 78 Q166 72 156 86 Q144 86 146 74Z', '#a5482c') },
  sue: { skin: '#f2c9a8', coat: '#fffaf0', legs: '#c79a55', nose: 8, big: 1.1, eyes: [14, 14],
    body: p('M60 116 H140 L132 216 H68Z', '#8fb7c9') + p('M74 118 L78 214 M90 118 L92 214 M110 118 L108 214 M126 118 L122 214') + r(54, 108, 92, 14, '#8fb7c9', 6),
    hat: p('M64 40 Q34 10 62 -8 Q60 -40 96 -34 Q124 -52 136 -22 Q172 -14 154 18 Q152 34 142 40Z', '#eec06a') + p('M76 0 q8 -10 18 0 M112 -16 q8 -8 18 2 M98 18 q8 -8 16 0') + r(68, 30, 72, 14, '#fffaf0', 4), over: p('M96 40 q4 8 -2 12 M134 38 q8 6 4 14', '#8fb7c9'),
    hold: p('M150 176 L160 104 M160 104 Q136 70 166 44 Q198 72 160 104 M160 104 Q154 70 166 44 M160 104 Q178 74 166 44') },
  ladle: { skin: '#b5cf9a', coat: '#4a2c5e', legs: '#2b2140', head: 'long', nose: 16, big: 1.2, eyes: [15, 8],
    behind: p('M74 40 Q44 90 60 164 Q76 150 82 120 L128 120 Q140 150 152 158 Q158 90 134 40Z', INK),
    body: p('M72 110 Q100 100 128 110 L156 236 L138 226 L122 240 L100 228 L78 240 L62 226 L44 236Z', '#4a2c5e') + p('M84 134 L116 134 L122 206 L78 206Z', '#fffaf0') + e(94, 160, 5, 7, '#d1403a') + e(108, 184, 7, 5, '#d1403a') + p('M86 188 q4 6 0 10', '#d1403a'),
    hat: p('M66 36 L62 -4 L82 12 L104 -16 L126 12 L146 -4 L142 36 Q104 24 66 36Z', '#b9c4cc') + p('M62 -4 v-14 m-5 0 v-8 m5 8 v-8 m5 8 v-8 M104 -16 v-14 m-5 0 v-8 m5 8 v-8 m5 8 v-8 M146 -4 v-14 m-5 0 v-8 m5 8 v-8 m5 8 v-8'), over: e(130, 92, 4, 4, '#7a9a5a'),
    hold: `<g class="p-pet">${p('M150 200 L170 40')}${p('M142 30 H200 Q196 66 170 66 Q146 66 142 30Z', '#b9c4cc')}${p('M150 30 q6 -12 12 0 q8 -14 14 0 q6 -10 14 0', '#ee8a2a')}</g>` },
  // ---- Mount Rhymemore
  barry: { skin: '#dcecf2', coat: '#dcecf2', legs: 'none', ghost: true, nose: 10, head: 'wide', big: 1.2, eyes: [14, 9],
    body: p('M60 116 Q100 98 140 116 Q170 190 150 250 Q138 236 128 252 Q114 236 100 252 Q86 236 74 252 Q62 236 50 250 Q30 190 60 116Z', '#dcecf2') + p('M70 128 Q100 146 130 128 L136 160 Q100 176 64 160Z', '#b9c4cc') + e(84, 146, 7, 7, '#eeb02c') + e(116, 146, 7, 7, '#eeb02c'),
    behind: p('M60 70 Q44 110 54 140 l14 -8 M148 70 Q160 110 152 140 l-12 -8', '#eeb02c'), hat: p('M62 46 Q64 8 104 8 Q144 8 146 46 Q104 34 62 46Z', '#b9c4cc') + p('M66 28 Q36 24 38 -10 Q56 0 72 14Z', '#fffaf0') + p('M142 28 Q172 24 170 -10 Q152 0 136 14Z', '#fffaf0'),
    hold: p('M150 176 V120 M138 182 H162') + e(150, 108, 10, 13, INK) },
  viola: { skin: '#c98f6b', coat: '#8a2030', legs: INK, nose: 7, big: 1.12, eyes: [12, 15],
    behind: p('M70 90 L42 96 L58 74 L30 62 L58 52 L38 26 L68 32 L66 2 L90 20 L104 -10 L118 18 L142 0 L142 30 L170 24 L152 50 L176 62 L150 72 L162 94 L138 88Z', INK),
    body: p('M74 112 Q100 104 126 112 L132 160 L156 236 Q100 250 44 236 L68 160Z', '#8a2030') + p('M68 160 Q100 170 132 160') + p('M86 108 L100 126 L114 108'), over: p('M86 36 l12 12 M96 32 l-6 18 M128 40 q8 4 4 12'),
    hold: `<g class="p-pet">${p('M126 200 Q108 182 126 166 Q134 156 126 146 Q134 122 156 130 Q178 124 180 150 Q170 160 180 170 Q190 196 164 204 Q142 214 126 200Z', '#b4502a')}${p('M154 130 L158 76 M150 84 h14 M150 94 h14')}${p('M148 156 h14 M146 180 q8 -6 16 0')}${p('M110 190 L200 120', '#fffaf0')}</g>` },
  otto: { skin: '#b9c4cc', coat: '#e07ab0', legs: '#3a3a5c', head: 'square', nose: 6, big: 1.1, eyes: [13, 13], sleeve: '#b9c4cc',
    body: r(66, 110, 68, 94, '#e07ab0', 8) + r(78, 124, 44, 26, INK, 4) + p('M82 138 h6 l4 -8 l6 16 l6 -14 l4 6 h10', 'none').replace(INK, '#7ae0a0') + e(84, 168, 6, 6, '#d1403a') + e(102, 168, 6, 6, '#eeb02c') + e(118, 168, 6, 6, '#20766e') + txt(100, 194, 10, '1 OF 5'),
    hair: p('M66 44 Q60 0 110 -8 Q160 -14 152 30 Q138 14 124 34 Q104 20 66 44Z', '#eeb02c'), hat: p('M60 74 h-12 M54 66 v16 M140 74 h12 M150 66 v16') + e(46, 74, 6, 6, '#d1403a'),
    hold: `<g class="p-pet">${p('M150 200 Q120 190 134 164 L166 150 Q184 176 150 200Z', '#eeb02c')}${p('M156 160 L186 96 M178 92 l16 8')}${p('M140 186 L176 116')}</g>` },
  rhymula: { skin: '#dfe6ee', coat: INK, legs: INK, head: 'wide', nose: 8, big: 1.3, eyes: [12, 16],
    behind: p('M52 116 L36 60 L74 92 L134 92 L172 60 L156 116Z', '#d1403a'),
    body: p('M66 112 Q100 104 134 112 L170 246 Q150 234 138 248 Q120 236 100 250 Q80 236 62 248 Q48 234 30 246Z', INK) + p('M86 114 L100 210 L114 114Z', '#fffaf0') + p('M88 116 l12 8 l12 -8 v16 l-12 -8 l-12 8Z', '#d1403a'),
    hair: p('M58 74 Q56 36 104 38 Q152 36 150 74 Q134 48 116 52 L106 66 L94 52 Q72 48 58 74Z', INK), over: p('M104 90 l4 12 l5 -12 M118 90 l4 12 l5 -12', '#fff'),
    hold: p('M142 176 L190 62', '#fffaf0') + `<g class="p-pet">${p('M178 60 Q160 44 148 58 Q150 40 166 38 Q176 38 182 46 Q188 36 200 36 Q214 40 214 58 Q202 46 190 62Z', '#5b4a7d')}</g>` },
  // ---- Portmanteau Junction
  miss: { skin: '#f0c49a', coat: '#d1403a', legs: '#f0c49a', nose: 7, big: 1.15, eyes: [15, 15],
    behind: p('M66 60 Q30 40 10 58 Q28 62 24 74 Q44 70 48 84 Q60 90 70 90Z', '#eeb02c') + p('M74 100 Q40 96 16 116 L30 122 L22 134 Q50 126 80 112Z', '#20766e'),
    body: p('M74 112 Q100 104 126 112 L140 214 Q100 224 60 214Z', '#d1403a') + p('M100 108 V218') + e(108, 134, 3, 3, INK) + e(108, 160, 3, 3, INK), hair: p('M68 58 Q74 28 106 30 Q138 32 140 54 Q110 36 68 58Z', '#eeb02c'),
    hat: `<g class="p-pet">${e(108, 0, 34, 34, '#fffaf0')}${p('M108 0 V-22 M108 0 L124 10 M108 -30 v4 M108 26 v4 M78 0 h4 M134 0 h4')}${e(84, -34, 11, 9, '#eeb02c')}${e(132, -34, 11, 9, '#eeb02c')}</g>`,
    hold: p('M142 150 L178 118 L190 134 L154 168Z', '#fffaf0') },
  justin: { skin: '#e8b48c', coat: '#7a3f24', legs: '#3a3a5c', nose: 9, big: 1.05, eyes: [10, 14],
    body: r(46, 108, 108, 100, '#a9714b', 10) + r(46, 108, 108, 18, '#7a3f24', 6) + p('M66 126 V208 M134 126 V208') + r(84, 118, 32, 12, '#eeb02c', 3) + p('M58 208 q-10 14 4 18 q8 -4 4 -18', '#d1403a') + r(72, 142, 34, 22, '#fffaf0', 2) + txt(89, 157, 9, 'BADGER') + p('M112 172 l20 -8 l4 16 l-20 8Z', '#8fb7c9'),
    hat: p('M66 38 Q68 2 104 2 Q140 2 142 38Z', INK) + p('M54 38 H154') + `<g class="p-pet">${p('M104 2 V-20')}${p('M62 -20 Q104 -58 146 -20 Q132 -28 118 -20 Q104 -28 90 -20 Q76 -28 62 -20Z', '#d1403a')}</g>`, over: p('M100 84 q10 -10 16 0 q8 -8 16 2 q-12 6 -32 -2Z', INK),
    hold: p('M150 170 V96 M150 96 Q150 82 162 84') + p('M140 150 L150 104 L160 150Z', '#20766e') },
  carrie: { skin: '#a9714b', coat: '#b86bb0', legs: '#5b4a7d', head: 'wide', nose: 10, big: 1.05, eyes: [9, 12],
    body: e(100, 164, 52, 56, '#b86bb0') + r(30, 150, 44, 40, '#20766e', 8) + p('M40 150 Q52 128 64 150') + r(126, 178, 40, 34, '#eeb02c', 8) + p('M134 178 Q146 160 158 178') + p('M70 116 Q100 140 128 200'),
    hat: `<g class="p-pet">${r(54, 10, 100, 30, '#7a3f24', 6)}${r(66, -20, 76, 30, '#d1403a', 6)}${r(76, -46, 50, 26, '#8fb7c9', 6)}${p('M92 -46 q8 -12 18 0 M62 24 h84 M74 -6 h60')}${p('M54 26 q-16 4 -12 20 q8 2 10 -8', '#fffaf0')}</g>`,
    over: e(66, 92, 5, 5, '#eeb02c') + p('M108 92 q12 8 22 -2', '#d1403a'), hold: r(136, 164, 50, 42, '#d1403a', 6) + p('M150 164 v-10 h22 v10 M136 184 h50') },
  loco: { skin: '#8a949c', coat: '#2f5d3a', legs: '#2b2140', nose: 17, big: 1.25, eyes: [16, 12],
    body: r(52, 118, 96, 84, '#2f5d3a', 8) + r(44, 178, 112, 18, '#d1403a', 4) + p('M40 196 H160 L178 236 H22Z', '#eeb02c') + p('M64 196 L52 236 M86 196 L80 236 M100 196 V236 M114 196 L120 236 M136 196 L148 236') + txt(100, 158, 24, '404') + p('M66 168 h68'),
    behind: e(104, 68, 46, 44, '#2f5d3a'), hat: `<g class="p-pet">${p('M84 26 L78 -24 H130 L124 26Z', INK)}${r(70, -36, 68, 14, '#eeb02c', 5)}${p('M86 -40 Q66 -58 88 -66 Q90 -86 112 -78 Q136 -84 134 -62 Q148 -48 126 -40Z', '#fffaf0')}</g>`,
    over: p('M68 92 Q104 118 142 90', 'none') + p('M80 98 l4 10 M96 102 l2 10 M112 102 l0 10 M128 97 l-4 10'), hold: p('M150 164 L176 92') + e(178, 82, 14, 14, '#7ae0a0') },
  // ---- Castle Literal
  noah: { skin: '#e8b48c', coat: '#a9714b', legs: '#7a3f24', nose: 10, big: 1.08, eyes: [14, 10],
    body: [34, 62, 90, 118, 146].map(x => p(`M${x} 214 V122 L${x + 11} 108 L${x + 22} 122 V214Z`, '#c79a55')).join('') + r(26, 138, 150, 12, '#a9714b', 2) + r(26, 184, 150, 12, '#a9714b', 2) + r(70, 156, 62, 22, '#fffaf0', 2) + txt(101, 171, 11, 'WET PAINT'),
    hat: p('M70 42 L64 6 H146 L140 42Z', '#d1603a') + r(58, 0, 94, 12, '#d1603a', 3) + `<g class="p-pet">${p('M104 0 V-34 M104 -14 q-18 -2 -20 -14 q18 0 20 14 M104 -8 q16 0 20 -12 q-18 -2 -20 12', '#20766e')}${[0, 72, 144, 216, 288].map(a => e(104 + 13 * Math.cos(a / 57.3), -44 + 13 * Math.sin(a / 57.3), 8, 8, '#d1403a')).join('')}${e(104, -44, 7, 7, '#eeb02c')}</g>`,
    hold: p('M150 180 V92') + p('M132 92 H168 V74 H132Z', '#7a3f24') },
  render: { skin: '#f0c49a', coat: '#b9c4cc', legs: '#8a949c', boots: '#8a949c', nose: 8, big: 1.1, eyes: [15, 15],
    body: p('M68 112 Q100 100 132 112 L138 170 Q100 184 62 170Z', '#b9c4cc') + p('M62 172 Q100 188 138 172 L146 206 Q100 222 54 206Z', '#8a949c') + p('M100 104 V178 M70 188 v22 M100 192 v24 M130 188 v22') + p('M84 128 h32 v16 q-16 20 -32 0Z', '#fffaf0') + p('M92 146 q8 -8 16 0'),
    behind: p('M66 104 Q56 30 104 22 Q152 30 144 104Z', '#8a949c'), hat: p('M62 58 Q62 10 104 10 Q146 10 148 58 Q104 34 62 58Z', '#b9c4cc') + p('M70 34 H140 M84 24 v14 M104 22 v14 M124 24 v14') + p('M104 10 Q92 -30 52 -26 Q66 -14 62 2 Q84 -2 104 10Z', '#d1403a'), over: p('M70 98 Q104 118 140 98 L138 110 Q104 126 72 110Z', '#b9c4cc'),
    hold: `${p('M150 190 V30')}<g class="p-pet">${p('M150 34 Q172 22 190 36 T216 34 V86 Q200 98 184 86 T150 88Z', '#fffaf0')}${txt(182, 66, 13, 'SORRY')}</g>` },
  climax: { skin: '#f2c9b0', coat: '#8f7ab0', legs: '#f2c9b0', nose: 9, big: 1.12, eyes: [17, 17],
    body: p('M72 116 Q100 104 128 116 L142 220 Q100 232 58 220Z', '#8f7ab0') + p('M64 112 Q100 92 136 112 L146 150 L120 140 L100 158 L80 140 L54 150Z', '#f2a7c3') + e(82, 182, 5, 5, '#fffaf0') + e(112, 194, 5, 5, '#fffaf0') + e(98, 172, 5, 5, '#fffaf0') + e(74, 206, 5, 5, '#fffaf0'),
    hair: p('M66 64 Q58 30 90 30 Q104 18 122 30 Q152 34 144 62 Q124 38 104 44 Q80 42 66 64Z', '#d9d9e4'), hat: e(104, 14, 24, 20, '#d9d9e4') + p('M74 24 L138 2 M76 4 L136 24', '#eeb02c') + e(72, 25, 4, 4, '#d1403a') + e(74, 3, 4, 4, '#d1403a'),
    hold: `<g class="p-pet">${p('M140 176 L186 120 M160 180 L148 112')}${p('M132 156 Q150 136 176 148 L182 196 Q160 210 138 196Z', '#d1403a')}${p('M136 170 H180 M138 184 H182')}</g>` + p('M160 200 Q170 250 130 252', 'none') + e(118, 246, 14, 13, '#d1403a') },
  literal: { skin: '#d9cdb8', coat: '#4a4a55', legs: '#4a4a55', head: 'square', nose: 7, big: 1.15, eyes: [10, 10],
    body: r(54, 108, 92, 108, '#4a4a55', 0) + r(84, 108, 32, 60, '#fffaf0', 0) + r(94, 110, 12, 50, INK, 0) + r(60, 176, 34, 20, '#fffaf0', 0) + txt(77, 190, 11, 'NAME') + r(108, 176, 32, 20, '#8a949c', 0) + txt(124, 190, 9, 'POCKET'),
    hair: p('M68 46 V32 H138 V46Z', '#7a6a5a'), over: p('M94 90 H128') + e(126, 60, 16, 16, 'none') + p('M142 64 V104'), hat: r(60, 20, 86, 12, '#2b2140', 0) + r(74, -34, 58, 54, '#2b2140', 0) + r(74, 4, 58, 14, '#fffaf0', 0) + txt(103, 15, 10, 'TALL HAT'),
    hold: r(150, 74, 26, 104, '#eeb02c', 0) + p([86, 100, 114, 128, 142].map((y, i) => `M150 ${y} h${i % 2 ? 6 : 10}`).join(' ')) + p('M176 92 h22 v22 h-22', '#fffaf0') + txt(187, 107, 6, 'RULER') },
  // ---- Not in the show. Just looking for the toilet.
  derek: { skin: '#f2bd9a', coat: '#7a8a4a', legs: '#a9714b', nose: 14, big: 1.1, eyes: [8, 11],
    body: p('M64 116 Q100 100 136 116 L142 212 Q100 224 58 212Z', '#7a8a4a') + p('M100 108 V214') + e(100, 140, 3, 3, INK) + e(100, 170, 3, 3, INK) + p('M66 116 Q100 140 134 116 L130 132 Q100 152 70 132Z', '#d1403a'),
    hat: p('M58 44 Q60 14 104 14 Q148 14 152 42 L166 46 Q120 32 58 44Z', '#8f7a5a') + p('M70 30 H140 M88 18 V40 M116 16 V38'), over: p('M96 82 h34', '#7a3f24'),
    hold: p('M136 150 H172 L166 196 H142Z', '#fffaf0') + e(147, 146, 8, 8, '#c98ab0') + e(161, 144, 9, 9, '#c98ab0') + txt(154, 178, 8, 'TURNIPS') },
};

/** One puppet as an SVG string. Any part can be left out. */
export function puppet(id) {
  const c = CAST[id], skin = c.skin, boots = c.boots || INK, n = c.nose || 7, k = c.big || 1, [a, b] = c.eyes || [11, 9];
  return `<svg class="puppet" viewBox="0 0 200 270" aria-hidden="true">
${c.ghost ? '<g class="p-legl"></g><g class="p-legr"></g>' : `<g class="p-legl">${limb('M86 188 L84 244', c.legs)}${p('M74 256 Q72 240 86 240 Q104 244 104 256Z', boots)}</g>
<g class="p-legr">${limb('M114 188 L116 244', c.legs)}${p('M106 256 Q104 240 118 240 Q138 244 138 256Z', boots)}</g>`}
<g class="p-top"><g class="p-back">${limb('M76 126 Q52 146 58 172', c.sleeve || c.coat)}${e(58, 176, 9, 9, skin)}</g>
<g class="p-body">${c.body || r(66, 108, 68, 92, c.coat, 16)}</g>
<g class="p-head"><g transform="translate(${100 - 100 * k} ${104 - 104 * k}) scale(${k})">${c.behind || ''}${HEADS[c.head || 'round'](skin)}${c.hair || ''}
<g class="p-eyes">${eye(102, 60, a)}${eye(126, 60, b)}</g>
<g class="p-brows">${p('M88 44 L111 49 M119 48 L136 41')}</g>
<g class="p-shut">${p('M102 86 Q114 93 126 84')}</g><g class="p-open">${e(114, 87, 11, 8, '#8a2030')}</g>
${e(116, 74, n, n * .75, skin)}${c.over || ''}<g class="p-hat">${c.hat || ''}</g></g></g>
<g class="p-front">${c.hold || ''}${limb('M126 126 Q150 134 150 160', c.sleeve || c.coat)}${e(150, 163, 10, 10, skin)}</g></g></svg>`;
}
