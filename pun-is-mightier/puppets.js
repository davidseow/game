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
};

/** One puppet as an SVG string. Any part can be left out. */
export function puppet(id) {
  const c = CAST[id], skin = c.skin, boots = c.boots || INK, n = c.nose || 7, k = c.big || 1, [a, b] = c.eyes || [11, 9];
  return `<svg class="puppet" viewBox="0 0 200 270" aria-hidden="true">
<g class="p-legl">${limb('M86 188 L84 244', c.legs)}${p('M74 256 Q72 240 86 240 Q104 244 104 256Z', boots)}</g>
<g class="p-legr">${limb('M114 188 L116 244', c.legs)}${p('M106 256 Q104 240 118 240 Q138 244 138 256Z', boots)}</g>
<g class="p-top"><g class="p-back">${limb('M76 126 Q52 146 58 172', c.sleeve || c.coat)}${e(58, 176, 9, 9, skin)}</g>
<g class="p-body">${c.body || r(66, 108, 68, 92, c.coat, 16)}</g>
<g class="p-head"><g transform="translate(${100 - 100 * k} ${104 - 104 * k}) scale(${k})">${c.behind || ''}${HEADS[c.head || 'round'](skin)}${c.hair || ''}
<g class="p-eyes">${eye(102, 60, a)}${eye(126, 60, b)}</g>
<g class="p-brows">${p('M88 44 L111 49 M119 48 L136 41')}</g>
<g class="p-shut">${p('M102 86 Q114 93 126 84')}</g><g class="p-open">${e(114, 87, 11, 8, '#8a2030')}</g>
${e(116, 74, n, n * .75, skin)}${c.over || ''}<g class="p-hat">${c.hat || ''}</g></g></g>
<g class="p-front">${c.hold || ''}${limb('M126 126 Q150 134 150 160', c.sleeve || c.coat)}${e(150, 163, 10, 10, skin)}</g></g></svg>`;
}
