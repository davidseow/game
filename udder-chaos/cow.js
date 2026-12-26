// The cow, drawn as SVG text. Used on screen and, turned into a picture, in the photo frame.
const wrap = (inner, extra = '') => `<g ${extra} stroke-linejoin="round" stroke-linecap="round">${inner}</g>`;
const INK = '#2a1a22';
/** Her faces. The first four are her temper, from 0 to 3; the rest come and go while she is milked. */
const FACES = {
  happy: ['open', 'lash', 'smile'], calm: ['half', '', 'flat'], cross: ['open', 'frown', 'sad'], furious: ['red', 'glare', 'roar'],
  uneasy: ['side', 'worry', 'wobble'], wince: ['wink', 'worry', 'teeth'], grimace: ['shut', 'glare', 'teeth'], shock: ['wide', 'up', 'o'], bliss: ['smiling', '', 'grin'], tired: ['half', 'worry', 'tongue'],
};
/** Her head, about 120 wide, centred on 0,0. `face` is a name from FACES, or 0 to 3 for her temper. */
export function cowHead(c, face = 0) {
  const s = `stroke="${INK}" stroke-width="3.5"`, thick = `stroke="${INK}" stroke-width="5.5" fill="none"`, [eyes, brow, mouth] = typeof face === 'number' ? Object.values(FACES)[face] : FACES[face];
  const ear = x => `<path d="M${x * 32} -18 C${x * 48} -36 ${x * 70} -26 ${x * 66} -12 C${x * 58} 0 ${x * 42} -4 ${x * 32} -8Z" fill="${c.patch}" ${s}/><path d="M${x * 40} -17 Q${x * 54} -24 ${x * 59} -14 Q${x * 50} -9 ${x * 40} -13Z" fill="${c.udder}"/>`;
  const horn = x => `<path d="M${x * 14} -40 Q${x * 34} -44 ${x * 30} -64 Q${x * 44} -44 ${x * 28} -30Z" fill="#f2d9a0" ${s}/>`;
  const ball = (x, r, dot, dx = 0, dy = 2, ink = INK) => `<circle cx="${x * 17}" cy="-12" r="${r}" fill="#fff" ${s}/><circle cx="${x * 16 + dx}" cy="${-12 + dy}" r="${dot}" fill="${ink}"/>${dot > 4 ? `<circle cx="${x * 16 + dx + 1.6}" cy="${-14 + dy}" r="1.6" fill="#fff"/>` : ''}`;
  const squeeze = x => `<circle cx="${x * 17}" cy="-12" r="11" fill="${c.hide}"/><path d="M${x * 27} -21 L${x * 9} -12 L${x * 27} -4" ${thick}/>`; // screwed up tight: > <
  const eye = x => ({ open: () => ball(x, 9.5, 4.6), red: () => ball(x, 9.5, 3, 0, 2, '#c3121f'), wide: () => ball(x, 13, 2.6, 0, 0), side: () => ball(x, 10, 4.2, 4, 3), shut: () => squeeze(x), wink: () => x < 0 ? squeeze(x) : ball(x, 10.5, 3.4),
    half: () => ball(x, 9.5, 4.6, 0, 4) + `<path d="M${x * 17 - 9.5} -12 a9.5 9.5 0 0 1 19 0Z" fill="${c.hide}" ${s}/>`, smiling: () => `<circle cx="${x * 17}" cy="-12" r="11" fill="${c.hide}"/><path d="M${x * 17 - 9} -8 Q${x * 17} -21 ${x * 17 + 9} -8" ${thick}/>` })[eyes]();
  const lid = x => ({ lash: `<path d="M${x * 25} -20 l${x * 6} -5 M${x * 20} -23 l${x * 3} -6" ${s} fill="none"/>`, frown: `<path d="M${x * 28} -25 L${x * 8} -19" ${thick}/>`, glare: `<path d="M${x * 30} -31 L${x * 6} -20" ${thick}/>`, worry: `<path d="M${x * 29} -24 L${x * 10} -31" ${thick}/>`, up: `<path d="M${x * 28} -31 Q${x * 18} -40 ${x * 8} -33" ${thick}/>` })[brow] ?? '';
  const M = { smile: `<path d="M-13 27 Q0 40 13 27" fill="none" ${s}/>`, flat: `<path d="M-11 31 H11" fill="none" ${s}/>`, sad: `<path d="M-12 34 Q0 26 12 34" fill="none" ${s}/>`, roar: `<path d="M-14 36 Q0 20 14 36Z" fill="#7a1020" ${s}/>`, wobble: `<path d="M-15 32 q5 -6 10 0 t10 0 t10 0" fill="none" ${s}/>`,
    teeth: `<rect x="-21" y="24" width="42" height="16" rx="6" fill="#fff" ${s}/><path d="M-21 32 H21 M-11 24 V40 M0 24 V40 M11 24 V40" fill="none" stroke="${INK}" stroke-width="2.4"/>`, o: `<ellipse cy="34" rx="10" ry="11" fill="#7a1020" ${s}/>`, grin: `<path d="M-17 25 Q0 29 17 25 Q12 43 0 43 Q-12 43 -17 25Z" fill="#7a1020" ${s}/><path d="M-9 38 Q0 31 9 38 Q0 44 -9 38Z" fill="#ff6f88"/>`,
    tongue: `<path d="M-15 29 Q0 35 15 29" fill="none" ${s}/><path d="M-2 32 C-4 48 0 56 7 55 C15 54 14 42 11 31Z" fill="#ff6f88" ${s}/><path d="M5 36 V46" fill="none" stroke="#c93a58" stroke-width="2.5"/>` };
  const steam = mouth === 'roar' ? `<path d="M-38 24 q-14 -4 -16 8 M38 24 q14 -4 16 8" stroke="#fff" stroke-width="7" fill="none"/>` : '';
  return wrap(`${extraBack[c.id] ?? ''}${ear(-1)}${ear(1)}${horn(-1)}${horn(1)}
    <path d="M0 -46 C30 -46 37 -22 32 2 C30 24 26 44 0 46 C-26 44 -30 24 -32 2 C-37 -22 -30 -46 0 -46Z" fill="${c.hide}" ${s}/>
    <path d="M3 -44 C28 -45 34 -24 31 -4 C22 6 8 4 5 -10 C3 -24 -2 -34 3 -44Z" fill="${c.patch}"/>
    <ellipse cy="25" rx="32" ry="20" fill="${c.udder}" ${s}/><ellipse cx="-12" cy="15" rx="4" ry="5" fill="${INK}"/><ellipse cx="12" cy="15" rx="4" ry="5" fill="${INK}"/>
    ${eye(-1)}${eye(1)}${M[mouth]}${steam}${extraFront[c.id] ?? ''}${lid(-1)}${lid(1)}`);
}
const line = `stroke="${INK}" stroke-width="3"`;
const extraBack = {
  dracula: `<path d="M-52 58 L-60 4 L-26 22 L0 60 L26 22 L60 4 L52 58Z" fill="#b3122e" ${line}/>`,
  mootallica: `<path d="M-30 -44 C-70 -30 -64 40 -50 62 L-26 50 L0 58 L26 50 L50 62 C64 40 70 -30 30 -44Z" fill="#17131a" stroke="#6b5a63" stroke-width="2"/>`,
};
const extraFront = {
  daisy: `<g transform="translate(-26 -40)">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-9" rx="5.5" ry="8" fill="#fff" ${line} transform="rotate(${a})"/>`).join('')}<circle r="5.5" fill="#ffc72e" ${line}/></g>`,
  mooriel: `<g fill="#ff5fa2" ${line}>${[-20, 0, 20].map(x => `<rect x="${x - 9}" y="-60" width="18" height="16" rx="7"/><path d="M${x - 3} -58 v12 M${x + 3} -58 v12"/>`).join('')}</g>`,
  dracula: `<path d="M-10 32 l3 11 l4 -10Z M10 32 l-3 11 l-4 -10Z" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M-26 -36 Q0 -58 26 -36 Q8 -36 0 -22 Q-8 -36 -26 -36Z" fill="${INK}"/>`,
  cowsmonaut: `<circle r="66" cy="-4" fill="#bfe6ff" fill-opacity=".22" stroke="#eef4ff" stroke-width="6"/><path d="M-46 -30 Q-36 -50 -16 -56" stroke="#fff" stroke-width="7" fill="none"/><path d="M40 -56 l14 -18" ${line}/><circle cx="55" cy="-76" r="6" fill="#ff4d4d" ${line}/>`,
  mootallica: `<path d="M-28 2 l4 -5 l4 5 l-4 8Z" fill="#17131a"/><rect x="-34" y="-48" width="68" height="10" rx="4" fill="#d9202e" ${line}/>`,
};
/** Her belly seen from the bucket: hide, patches, legs and tail root. W is the screen width, S the scale. */
export function belly(c, W, S) {
  const w = W * .5 + 60 * S, h = 176 * S, k = (x, y, r, q) => `<ellipse cx="${x * W}" cy="${y * S}" rx="${r * S}" ry="${q * S}" fill="${c.patch}"/>`;
  return wrap(`<rect x="${-w}" y="${-h}" width="${w * 2}" height="${h * 2}" rx="${130 * S}" fill="${c.hide}" stroke="${INK}" stroke-width="5"/>
    <clipPath id="hide"><rect x="${-w}" y="${-h}" width="${w * 2}" height="${h * 2}" rx="${130 * S}"/></clipPath><g clip-path="url(#hide)">${k(-.42, -120, 74, 58)}${k(.46, 128, 82, 60)}${k(.12, -168, 60, 34)}${k(-.2, 172, 52, 30)}${k(.5, -60, 34, 46)}${k(-.52, 70, 36, 52)}</g>`);
}
/** A plump teat from its root (bx,by) to its tip (tx,ty). It gets thinner as it stretches. */
export function teatPath(bx, by, tx, ty, rest, S) {
  const dx = tx - bx, dy = ty - by, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
  const thin = Math.max(.55, Math.min(1.2, Math.pow(rest / len, .55))), a = 27 * S, b = 23 * S * thin, m = 21 * S * thin, r = 24 * S * Math.max(.82, thin);
  const P = (t, w) => `${(bx + dx * t + nx * w).toFixed(1)} ${(by + dy * t + ny * w).toFixed(1)}`, e = 1 + 13 * S / len;
  return `M${P(-.1, a)} C${P(.16, b)} ${P(.45, m)} ${P(.8, r)} C${P(e, r)} ${P(e, r * .3)} ${P(e, 0)} C${P(e, -r * .3)} ${P(e, -r)} ${P(.8, -r)} C${P(.45, -m)} ${P(.16, -b)} ${P(-.1, -a)} C${P(-.1 - 20 * S / len, -a * .9)} ${P(-.1 - 20 * S / len, a * .9)} ${P(-.1, a)}Z`;
}
/** The four fat quarters of the udder. Each is a group (o0-o3 for the outline, q0-q3 for the flesh) so it can swell and wobble by itself. */
export function udder(corners, S) {
  const at = 45 * S, R = 79 * S, dark = '#d9567a', each = f => corners.map((c, i) => f(c.sx * at, c.sy * at, c, i)).join('');
  return `<defs><radialGradient id="flesh" cx=".5" cy=".5" r=".5" fx=".4" fy=".34"><stop offset="0" stop-color="#ffe3e6"/><stop offset=".4" stop-color="#ffb9c5"/><stop offset=".85" stop-color="#ff9bb0"/><stop offset="1" stop-color="#f58aa3"/></radialGradient>
      <radialGradient id="tip" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${235 * S}"><stop offset=".4" stop-color="#ff9fb2"/><stop offset=".72" stop-color="#ff7d98"/><stop offset="1" stop-color="#e8537a"/></radialGradient></defs>
    ${each((x, y, c, i) => `<circle id="o${i}" cx="${x}" cy="${y}" r="${R + 4.5}" fill="${INK}"/>`)}<rect x="${-at}" y="${-at}" width="${at * 2}" height="${at * 2}" fill="#f58aa3"/>
    ${each((x, y, c, i) => `<g id="q${i}"><circle cx="${x}" cy="${y}" r="${R}" fill="url(#flesh)"/>
      <g transform="translate(${x} ${y}) scale(${c.sx * S} ${c.sy * S})" fill="none" stroke="#c0628f" stroke-opacity=".5" stroke-width="2.6" stroke-linecap="round"><path d="M-40 -8 C-22 -14 -20 4 -4 0 S14 -16 20 -34 M-20 -4 C-20 12 -34 16 -36 34 M8 -12 C20 -8 26 -14 42 -10"/></g>
      <g transform="translate(${x} ${y}) scale(${S})" fill="#fff"><path d="M-46 -14 C-44 -36 -28 -50 -8 -51 C-20 -42 -34 -30 -38 -11 C-39 -4 -46 -5 -46 -14Z" opacity=".85"/><circle cx="3" cy="-50" r="4.5" opacity=".85"/></g></g>`)}
    <path d="M0 ${-108 * S} C${7 * S} ${-60 * S} ${-6 * S} ${-30 * S} 0 0 S${-7 * S} ${60 * S} 0 ${108 * S} M${-108 * S} 0 C${-60 * S} ${-7 * S} ${-30 * S} ${6 * S} 0 0 S${60 * S} ${7 * S} ${108 * S} 0" fill="none" stroke="${dark}" stroke-width="${3.5 * S}" stroke-linecap="round" opacity=".4"/>`;
}
/** A glass bowl seen from the side, 104 wide. Milk is drawn inside by milkPath, clipped to the glass. */
export const GLASS = 'M-50 -34 H50 C50 8 32 34 14 36 H-14 C-32 34 -50 8 -50 -34Z';
/** The milk in a bowl, with a sloshing surface. fill runs from 0 to 1, t is seconds. */
export function milkPath(fill, slosh, t) {
  const y = 36 - 66 * fill, w = 1.2 + slosh * 6, a = Math.sin(t * 5) * w, b = Math.cos(t * 6) * w;
  return `M-56 40 V${(y + a).toFixed(1)} Q-28 ${(y - a - b).toFixed(1)} 0 ${(y + b * .4).toFixed(1)} T56 ${(y - a).toFixed(1)} V40Z`;
}
export const hoof = `<g stroke="${INK}" stroke-width="7" stroke-linejoin="round"><path d="M-46 -420 L-40 -40 H40 L46 -420Z" fill="#f4e6d2"/><path d="M-46 -60 Q0 -40 46 -60 L74 60 Q40 84 6 62 L0 6 L-6 62 Q-40 84 -74 60Z" fill="#4a3630"/></g>`;
export const tail = c => `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="M-13 0 C-34 120 20 200 -10 300 L14 300 C42 200 -8 120 13 0Z" fill="${c.hide}"/><path d="M2 280 C-70 330 -60 430 4 480 C70 430 74 330 2 280Z" fill="${c.patch}"/></g>`;
export const svgDoc = (inner, x, y, w, h, px) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${px}" height="${Math.round(px * h / w)}">${inner}</svg>`;
