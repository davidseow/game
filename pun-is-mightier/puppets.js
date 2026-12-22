// Paper-puppet cast, drawn in code as SVG. Everyone shares one skeleton (legs, body, head, two arms), so any animation works on anyone.
// Puppets face right in a 200 x 270 box, feet at y 256; the foe's side of the stage is mirrored.
export const INK = '#2b2140';
const S = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
export const p = (d, f = 'none') => `<path d="${d}" fill="${f}" ${S}/>`;
export const e = (x, y, rx, ry, f) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${S}/>`;
export const r = (x, y, w, h, f, rad = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rad}" fill="${f}" ${S}/>`;
const limb = (d, f, w = 13) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 8}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const HEADS = { round: f => e(104, 68, 36, 36, f), long: f => e(104, 62, 28, 44, f), square: f => r(68, 32, 70, 70, f, 12), wide: f => e(104, 72, 45, 31, f) };

export const CAST = {
  paige: { skin: '#f0c49a', coat: '#20766e', legs: '#5b4a7d', boots: '#7a3f24',
    behind: p('M66 70 Q54 20 104 22 Q150 22 142 60 Q120 40 92 52 Q84 90 60 104 Q70 90 66 70Z', '#b4502a'),
    body: p('M74 112 Q100 102 126 112 L138 200 Q100 212 62 200Z', '#20766e') + p('M100 108 L100 204') + p('M84 110 L100 130 L118 110', '#fffaf0') + r(68, 160, 64, 9, '#7a3f24', 2),
    hair: p('M70 58 Q76 26 108 28 Q138 30 140 56 Q116 40 96 46 Q82 48 70 58Z', '#b4502a'),
    hat: p('M62 42 Q104 20 148 40 Q138 22 124 18 Q104 6 84 18 Q68 26 62 42Z', '#d1403a') + p('M84 20 Q60 -14 34 -4 Q52 4 56 18 Q70 26 84 20Z', '#fffaf0'),
    hold: p('M150 158 L186 48 Q196 14 190 4 Q168 24 164 60 L144 162Z', '#fffaf0') + p('M150 158 L187 20') + p('M142 160 L152 163 L142 182Z', '#eeb02c') },
  quill: { skin: '#e6c2a4', coat: '#5b4a7d', legs: '#2b2140', head: 'long', nose: 9,
    body: p('M76 112 Q100 104 124 112 L144 244 Q100 254 56 244Z', '#5b4a7d') + p('M66 200 Q100 210 136 200'),
    over: p('M82 84 Q76 150 104 176 Q134 150 130 86 Q114 98 104 84 Q94 96 82 84Z', '#fffaf0'), hat: p('M74 40 L112 -34 L136 40 Q104 28 74 40Z', '#20766e') + e(105, 40, 40, 8, '#20766e'),
    hold: p('M152 100 L150 252') },
  anne: { skin: '#f2bd9a', coat: '#2a8c82', legs: '#8a4b6b', head: 'wide', nose: 8,
    body: p('M72 112 Q100 104 128 112 L144 206 Q100 216 56 206Z', '#2a8c82') + p('M80 140 L120 140 L130 208 Q100 212 72 208Z', '#fffaf0'),
    hair: p('M60 66 Q62 38 104 38 Q146 38 148 66 Q104 48 60 66Z', '#d1403a'), hat: e(80, 32, 20, 16, '#d1403a') + p('M66 26 Q80 34 96 26'),
    hold: p('M148 172 Q120 120 152 78 Q170 58 184 74 Q188 124 160 164 L176 190 L136 188Z', '#8fb7c9') + e(166, 86, 4, 4, INK) + p('M150 112 Q160 118 172 112') },
  bill: { skin: '#e8a77e', coat: '#fffaf0', legs: '#2f5d8a', head: 'square', nose: 10,
    body: r(64, 108, 72, 92, '#fffaf0', 18) + p('M66 130 L134 130 M65 148 L135 148 M65 166 L135 166 M66 184 L134 184'),
    over: p('M72 78 Q72 114 106 114 Q140 112 138 80 Q124 98 104 96 Q84 96 72 78Z', '#7a3f24'), hat: p('M70 36 Q72 10 104 10 Q138 10 138 36Z', '#fffaf0') + r(66, 30, 76, 12, '#2f5d8a', 4),
    hold: p('M154 160 L154 90 M138 150 Q154 176 172 150 M144 104 L166 104') + e(154, 86, 8, 8, '#eeb02c') },
  marina: { skin: '#a9714b', coat: '#c79a55', legs: '#2b2140', head: 'long',
    behind: p('M72 60 Q60 130 80 140 L130 140 Q146 120 134 56Z', INK),
    body: p('M68 112 L88 96 L104 118 L122 96 L134 112 L148 236 Q100 246 52 236Z', '#c79a55') + r(62, 162, 78, 10, '#7a3f24', 2) + e(90, 140, 3, 3, INK) + e(90, 190, 3, 3, INK) + e(112, 140, 3, 3, INK) + e(112, 190, 3, 3, INK),
    hat: p('M58 40 Q104 18 152 40 Q104 50 58 40Z', '#c79a55') + p('M76 34 Q80 4 104 10 Q130 2 134 34 Q104 24 76 34Z', '#c79a55'),
    over: r(94, 54, 20, 15, INK, 6) + r(118, 54, 18, 15, INK, 6), hold: p('M150 158 Q160 130 170 128 Q184 128 182 144 Q176 156 162 150', '#d1403a') },
  obvious: { skin: '#f0b48c', coat: '#2f3f8a', legs: '#fffaf0', boots: INK, nose: 13,
    body: p('M66 112 Q100 100 134 112 L146 208 Q124 200 118 214 L82 214 Q76 200 54 208Z', '#2f3f8a') + p('M88 108 L112 108 L112 200 L88 200Z', '#fffaf0') + e(78, 130, 4, 4, '#eeb02c') + e(78, 154, 4, 4, '#eeb02c') + e(122, 130, 4, 4, '#eeb02c') + e(122, 154, 4, 4, '#eeb02c') + p('M58 114 L80 108 M120 108 L142 114'),
    over: p('M84 88 Q98 74 116 84 Q132 74 146 90 Q130 98 116 92 Q100 100 84 88Z', INK), hat: p('M50 42 Q104 60 158 42 Q150 0 104 2 Q58 0 50 42Z', '#2f3f8a') + p('M52 40 Q104 56 156 40') + e(104, 26, 9, 9, '#eeb02c'),
    hold: p('M150 164 L186 104') + r(168, 76, 44, 32, '#fffaf0') + p('M178 92 L202 92 M194 84 L202 92 L194 100') },
};

/** One puppet as an SVG string. Any part can be left out. */
export function puppet(id) {
  const c = CAST[id], skin = c.skin, boots = c.boots || INK, n = c.nose || 6;
  return `<svg class="puppet" viewBox="0 0 200 270" aria-hidden="true">
<g class="p-legl">${limb('M86 188 L84 244', c.legs)}${p('M74 256 Q72 240 86 240 Q104 244 104 256Z', boots)}</g>
<g class="p-legr">${limb('M114 188 L116 244', c.legs)}${p('M106 256 Q104 240 118 240 Q138 244 138 256Z', boots)}</g>
<g class="p-top"><g class="p-back">${limb('M76 126 Q52 146 58 172', c.sleeve || c.coat)}${e(58, 176, 9, 9, skin)}</g>
<g class="p-body">${c.body || r(66, 108, 68, 92, c.coat, 16)}</g>
<g class="p-head">${c.behind || ''}${HEADS[c.head || 'round'](skin)}${c.hair || ''}
<g class="p-eyes">${e(104, 62, 9, 10, '#fff')}${e(125, 62, 8, 10, '#fff')}<circle cx="107" cy="63" r="4" fill="${INK}"/><circle cx="127" cy="63" r="4" fill="${INK}"/></g>
<g class="p-brows">${p('M94 48 L110 51 M119 51 L133 47')}</g>
<g class="p-shut">${p('M102 86 Q114 93 126 84')}</g><g class="p-open">${e(114, 87, 11, 8, '#8a2030')}</g>
${e(116, 74, n, n * .75, skin)}${c.over || ''}<g class="p-hat">${c.hat || ''}</g></g>
<g class="p-front">${c.hold || ''}${limb('M126 126 Q150 134 150 160', c.sleeve || c.coat)}${e(150, 163, 10, 10, skin)}</g></g></svg>`;
}
