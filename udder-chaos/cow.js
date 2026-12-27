// The cow, drawn as SVG text. Used on screen and, turned into a picture, in the photo frame.
const wrap = (inner, extra = '') => `<g ${extra} stroke-linejoin="round" stroke-linecap="round">${inner}</g>`;
const INK = '#2a1a22';
/** Her faces. The first four are her temper, from 0 to 3; the rest come and go while she is milked. */
const FACES = {
  happy: ['open', '', 'smile'], calm: ['half', '', 'flat'], cross: ['open', 'frown', 'sad'], furious: ['red', 'glare', 'roar'],
  uneasy: ['side', 'worry', 'wobble'], wince: ['wink', 'worry', 'teeth'], grimace: ['shut', 'glare', 'teeth'], shock: ['wide', 'up', 'o'], bliss: ['smiling', '', 'grin'], tired: ['half', 'worry', 'tongue'], asleep: ['smiling', '', 'o'],
};
/** Her head, about 130 wide, centred on 0,0: big made-up eyes, long lashes, rosy cheeks and lipstick. `face` is a name from FACES, or 0 to 3 for her temper. */
export function cowHead(c, face = 0) {
  const s = `stroke="${INK}" stroke-width="3.2"`, thick = `stroke="${INK}" stroke-width="4.6" fill="none"`, [eyes, brow, mouth] = typeof face === 'number' ? Object.values(FACES)[face] : FACES[face];
  const ear = x => `<path d="M${x * 32} -20 C${x * 44} -34 ${x * 66} -26 ${x * 68} -8 C${x * 58} 4 ${x * 42} 0 ${x * 33} -7Z" fill="${c.patch}" ${s}/><path d="M${x * 40} -17 Q${x * 54} -22 ${x * 61} -9 Q${x * 50} -4 ${x * 40} -11Z" fill="${c.udder}"/><circle cx="${x * 60}" cy="6" r="5" fill="#ffd84a" ${s} />`;
  const horn = x => `<path d="M${x * 15} -43 Q${x * 27} -46 ${x * 26} -58 Q${x * 36} -46 ${x * 27} -35Z" fill="#fbe3b4" ${s}/>`;
  const lashes = (x, y, up = -1) => `<path d="M${x * 26} ${y} q${x * 7} ${up * 1} ${x * 11} ${up * 7} M${x * 23} ${y + up * 5} q${x * 5} ${up * 3} ${x * 7} ${up * 9} M${x * 18} ${y + up * 7.5} q${x * 2} ${up * 4} ${x * 2} ${up * 9}" stroke="${INK}" stroke-width="3.6" fill="none"/>`;
  const shade = x => `<path d="M${x * 17 - 12.5} -14 C${x * 17 - 12} -29 ${x * 17 + 12} -29 ${x * 17 + 12.5} -14 C${x * 17 + 8} -23 ${x * 17 - 8} -23 ${x * 17 - 12.5} -14Z" fill="${c.lid}" ${s}/>`;
  const ball = (x, r, dot, dx = 0, dy = 1, iris = c.iris) => `<ellipse cx="${x * 17}" cy="-11" rx="${r}" ry="${r * 1.12}" fill="#fff" ${s}/><circle cx="${x * 16 + dx}" cy="${-10 + dy}" r="${dot}" fill="${iris}"/><circle cx="${x * 16 + dx}" cy="${-10 + dy}" r="${dot * .58}" fill="${INK}"/><circle cx="${x * 16 + dx + dot * .35}" cy="${-10 + dy - dot * .4}" r="${dot * .32}" fill="#fff"/>`;
  const squeeze = x => `<path d="M${x * 28} -21 L${x * 9} -11 L${x * 28} -2" ${thick}/><path d="M${x * 29} -21 l${x * 9} -4 M${x * 29} -3 l${x * 9} 3" stroke="${INK}" stroke-width="3.6"/>`; // screwed up tight: > <
  const eye = x => ({ open: () => ball(x, 12, 8) + shade(x) + lashes(x, -17), red: () => ball(x, 11.5, 4.5, 0, 1, '#d3142a') + shade(x) + lashes(x, -17), wide: () => ball(x, 14, 4) + lashes(x, -21), side: () => ball(x, 11.5, 6.4, 4, 2) + shade(x) + lashes(x, -17), shut: () => squeeze(x), wink: () => x < 0 ? squeeze(x) : ball(x, 11.5, 5) + lashes(x, -18),
    half: () => ball(x, 11.5, 7, 0, 3) + `<path d="M${x * 17 - 13} -9 C${x * 17 - 13} -28 ${x * 17 + 13} -28 ${x * 17 + 13} -9Z" fill="${c.lid}" ${s}/>` + lashes(x, -10), smiling: () => `<path d="M${x * 17 - 11} -7 Q${x * 17} -23 ${x * 17 + 11} -7" ${thick}/>` + lashes(x, -11) })[eyes]();
  const lid = x => ({ frown: `<path d="M${x * 28} -33 Q${x * 18} -32 ${x * 9} -25" ${thick}/>`, glare: `<path d="M${x * 30} -37 Q${x * 18} -35 ${x * 7} -25" ${thick}/>`, worry: `<path d="M${x * 28} -28 Q${x * 20} -37 ${x * 10} -37" ${thick}/>`, up: `<path d="M${x * 28} -33 Q${x * 18} -43 ${x * 9} -36" ${thick}/>` })[brow] ?? '';
  const lips = d => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="11"/><path d="${d}" fill="none" stroke="${c.lips}" stroke-width="6"/>`, open = (d, fill = '#6d0f24') => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="11"/><path d="${d}" fill="${fill}" stroke="${c.lips}" stroke-width="5.5"/>`;
  const M = { smile: lips('M-12 28 Q-5 33 0 31 Q5 33 12 28 Q0 41 -12 28') + `<path d="M-17 25 l-2 -3 M17 25 l2 -3" ${s}/>`, flat: lips('M-10 31 Q-4 28 0 30 Q4 28 10 31 Q0 35 -10 31'), sad: lips('M-11 34 Q-4 27 0 29 Q4 27 11 34 Q0 33 -11 34'), roar: open('M-13 37 Q-6 22 0 25 Q6 22 13 37 Q0 42 -13 37Z'), wobble: lips('M-13 31 q4 -5 9 0 t9 0 t9 0'),
    teeth: open('M-17 26 Q0 22 17 26 Q19 38 13 39 Q0 42 -13 39 Q-19 38 -17 26Z', '#fff') + `<path d="M-15 32 H15 M-8 26 V38 M0 25 V39 M8 26 V38" fill="none" stroke="${INK}" stroke-width="1.8"/>`, o: open('M0 24 C10 24 10 42 0 42 C-10 42 -10 24 0 24Z'), grin: open('M-15 26 Q-5 30 0 28 Q5 30 15 26 Q11 42 0 42 Q-11 42 -15 26Z'),
    tongue: lips('M-12 29 Q0 35 12 29') + `<path d="M0 32 C-2 46 1 53 7 53 C14 52 13 42 11 31Z" fill="#ff7f98" ${s}/><path d="M6 36 V45" stroke="#d14a68" stroke-width="2.2"/>` };
  const steam = mouth === 'roar' ? `<path d="M-38 24 q-14 -4 -16 8 M38 24 q14 -4 16 8" stroke="#fff" stroke-width="7" fill="none"/>` : '';
  return wrap(`${extraBack[c.id] ?? ''}${horn(-1)}${horn(1)}${ear(-1)}${ear(1)}
    <path d="M0 -47 C27 -47 38 -28 34 -6 C32 8 25 14 24 24 C22 42 12 46 0 46 C-12 46 -22 42 -24 24 C-25 14 -32 8 -34 -6 C-38 -28 -27 -47 0 -47Z" fill="${c.hide}" ${s}/>
    <path d="M6 -45 C27 -44 36 -26 32 -5 C24 6 8 2 6 -12 C5 -24 0 -34 6 -45Z" fill="${c.patch}" opacity=".85"/>
    <ellipse cy="27" rx="27" ry="18" fill="${c.udder}" ${s}/><ellipse cx="-9" cy="16" rx="2.8" ry="3.6" fill="${INK}"/><ellipse cx="9" cy="16" rx="2.8" ry="3.6" fill="${INK}"/><ellipse cx="-27" cy="7" rx="7" ry="4.5" fill="#ff6f91" opacity=".6"/><ellipse cx="27" cy="7" rx="7" ry="4.5" fill="#ff6f91" opacity=".6"/>
    ${extraFront[c.id] ?? ''}${eye(-1)}${eye(1)}${lid(-1)}${lid(1)}${M[mouth]}${steam}`);
}
const line = `stroke="${INK}" stroke-width="2.8"`, curl = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${line}/>`;
const locks = f => [-1, 1].map(x => `<path d="M${x * 14} -48 C${x * 50} -56 ${x * 62} -20 ${x * 46} 4 C${x * 40} 20 ${x * 56} 28 ${x * 46} 44 C${x * 40} 54 ${x * 26} 48 ${x * 28} 34 L${x * 24} -20Z" fill="${f}" ${line}/>`).join('');
const extraBack = {
  daisy: locks('#e8a13c'), rouge: `${[-34, -12, 12, 34].map(a => `<path transform="rotate(${a} 0 -40)" d="M0 -42 C-15 -60 -13 -82 0 -90 C13 -82 15 -60 0 -42Z" fill="${a % 34 ? '#e2203f' : '#ff6f8a'}" ${line}/>`).join('')}${locks('#7a1f2c')}`,
  ballerina: curl(0, -58, 15, '#b9794e'), disco: [[-38, -34], [-52, -12], [-46, 14], [38, -34], [52, -12], [46, 14], [-20, -50], [20, -50], [0, -56]].map(([x, y]) => curl(x, y, 19, '#6b3a1c')).join(''),
};
const extraFront = {
  daisy: `<path d="M-30 -30 C-20 -52 14 -54 30 -34 C16 -38 8 -40 -2 -34 C-10 -30 -20 -26 -30 -30Z" fill="#e8a13c" ${line}/><g transform="translate(-27 -41)">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-8" rx="5" ry="7" fill="#fff" ${line} transform="rotate(${a})"/>`).join('')}<circle r="5" fill="#ffc72e" ${line}/></g>`,
  mooriel: `<g fill="#ff5fa2" ${line}>${[-24, 0, 24].map(x => `<rect x="${x - 11}" y="${-58 + Math.abs(x) * .3}" width="22" height="18" rx="8"/><path d="M${x - 4} ${-56 + Math.abs(x) * .3} v14 M${x + 4} ${-56 + Math.abs(x) * .3} v14"/>`).join('')}</g>`,
  rouge: `<path d="M-33 -30 Q0 -50 33 -30 L32 -38 Q0 -58 -32 -38Z" fill="#ffd84a" ${line}/><path d="M0 -55 l7 9 l-7 9 l-7 -9Z" fill="#e2203f" ${line}/><circle cx="15" cy="19" r="1.8" fill="${INK}"/>`,
  ballerina: `<path d="M-31 -31 C-22 -52 22 -52 31 -31 C16 -42 -16 -42 -31 -31Z" fill="#b9794e" ${line}/><path d="M-20 -43 L-16 -58 L-8 -48 L0 -64 L8 -48 L16 -58 L20 -43 Q0 -50 -20 -43Z" fill="#ffe9a8" ${line}/><circle cy="-52" r="3" fill="#ff7fb0" ${line}/>`,
  disco: `<path d="M-32 -30 Q0 -46 32 -30 L32 -39 Q0 -56 -32 -39Z" fill="#ff4fa3" ${line}/><path d="M0 -55 l3 6 l7 1 l-5 5 l1 7 l-6 -3 l-6 3 l1 -7 l-5 -5 l7 -1Z" fill="#ffd84a" ${line}/>`,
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
/** Her bottom, seen from behind and about 240 wide, for sitting on people. The tail is its own group so it can swing. */
export const rump = c => wrap(`<path d="M-84 40 V92 H-40 V50 M84 40 V92 H40 V50" fill="${c.hide}" stroke="${INK}" stroke-width="6"/><path d="M-86 78 H-38 V98 H-86Z M86 78 H38 V98 H86Z" fill="#4a3630" stroke="${INK}" stroke-width="6"/>
  <path d="M0 -92 C-60 -104 -122 -62 -122 4 C-122 62 -78 86 -42 84 C-20 83 -6 74 0 62 C6 74 20 83 42 84 C78 86 122 62 122 4 C122 -62 60 -104 0 -92Z" fill="${c.hide}" stroke="${INK}" stroke-width="7"/>
  <path d="M-117 -8 C-112 -44 -88 -70 -62 -76 C-44 -52 -58 -22 -80 -14 C-94 -8 -104 4 -117 -8Z M112 34 C100 62 74 78 50 78 C44 52 62 34 82 34 C94 34 102 26 112 34Z" fill="${c.patch}"/>
  <path d="M0 62 C-7 34 -5 4 0 -18" fill="none" stroke="${INK}" stroke-width="6"/><path d="M-92 44 Q-74 66 -48 66 M92 -34 Q84 -58 62 -70" fill="none" stroke="${INK}" stroke-opacity=".25" stroke-width="5"/>
  <g class="wag"><path d="M-8 -84 C-16 -50 14 -30 0 12 L10 14 C26 -30 2 -52 9 -84Z" fill="${c.hide}" stroke="${INK}" stroke-width="5"/><path d="M4 8 C-20 24 -18 50 4 62 C26 50 28 24 4 8Z" fill="${c.patch}" stroke="${INK}" stroke-width="5"/><path d="M5 8 L-20 -6 V22Z M5 8 L30 -6 V22Z" fill="${c.lips}" stroke="${INK}" stroke-width="4"/><circle cx="5" cy="8" r="6" fill="${c.lips}" stroke="${INK}" stroke-width="4"/></g>`);
/** What she gets out when she is bored, drawn beside or on her face (0,0 is the middle of her head). */
export const nailFile = c => `<g transform="translate(140 0) rotate(90) scale(.45)">${hoof}</g><g class="saw"><rect x="88" y="-46" width="13" height="92" rx="6" fill="${c.lips}" stroke="${INK}" stroke-width="4"/><path d="M94.500 -34 V34" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-dasharray="2 5"/></g><g class="shine" fill="#ffe14d" stroke="${INK}" stroke-width="2.500">${[[112, -36], [150, 38], [84, 34]].map(([x, y]) => `<path d="M${x} ${y - 13} l4 9 l9 4 l-9 4 l-4 9 l-4 -9 l-9 -4 l9 -4Z"/>`).join('')}</g>`;
export const snooze = `<circle class="snot" cx="10" cy="17" r="1" fill="#bdeaff" fill-opacity=".85" stroke="${INK}" stroke-width="2.500"/>${[0, 1, 2].map(() => `<text class="z" font-size="34" font-weight="900" fill="#fff" stroke="${INK}" stroke-width="5" paint-order="stroke">Z</text>`).join('')}`;
export const svgDoc = (inner, x, y, w, h, px) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${px}" height="${Math.round(px * h / w)}">${inner}</svg>`;
