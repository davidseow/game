// The slapstick: things thrown when a line lands, and a different way to fall apart for each loser.
// Uses the Web Animations API on the shared puppet skeleton, so every gag works on every puppet.
import { INK, p, e, r, txt } from './puppets.js';
import { sfx } from './sound.js';
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches, FAST = new URLSearchParams(location.search).has('fast');
const stage = () => document.querySelector('.stage');
const part = (side, q) => stage().querySelector(`.actor.${side} ${q}`);
/** Animate and wait. stay: hold the last frame. */
const go = (el, frames, ms, opts = {}) => el.animate(frames, { duration: FAST ? 1 : ms, easing: 'ease-in-out', fill: opts.stay ? 'both' : 'none', ...opts, stay: undefined }).finished;
/** The whole puppet, set to squash towards the floor instead of its middle. */
const feet = side => { const act = part(side, '.act'); act.style.transformOrigin = '50% 95%'; return act; };
const face = (side, on) => part(side, '.act').parentElement.parentElement.classList.toggle('shock', on);

const svg = (art, w) => `<svg viewBox="-50 -50 100 100" width="${w}" style="display:block;overflow:visible">${art}</svg>`;
const THINGS = {
  tomato: { fly: e(0, 0, 26, 23, '#d1403a') + p('M-10 -20 L0 -28 L10 -20 L0 -14Z', '#20766e'), splat: p('M-30 0 L-44 -18 L-20 -18 L-16 -40 L0 -22 L22 -40 L20 -16 L44 -10 L26 6 L36 30 L10 20 L0 42 L-10 20 L-36 26Z', '#d1403a') },
  pie: { fly: p('M-34 0 H34 L24 16 H-24Z', '#c79a55') + p('M-32 0 Q-30 -20 -14 -14 Q0 -34 14 -14 Q30 -20 32 0Z', '#fffaf0'), splat: p('M-36 -4 Q-46 -30 -18 -30 Q0 -48 18 -30 Q46 -32 36 -2 Q42 28 14 26 Q8 48 -2 28 Q-34 34 -36 -4Z', '#fffaf0') },
  boot: { fly: p('M-16 -34 H12 V6 Q38 6 38 26 H-16Z', '#7a3f24') + p('M-16 26 H38'), splat: '' },
  fish: { fly: p('M-36 0 Q-6 -30 24 0 L42 -16 V16 L24 0 Q-6 30 -36 0Z', '#8fb7c9') + e(-20, -4, 4, 4, INK), splat: '' },
  // one for each comeback in lines.js, thrown when that comeback lands
  crabs: { fly: p('M-26 4 L-42 -14 M26 4 L42 -14 M-22 14 L-40 24 M22 14 L40 24 M-8 -12 V-24 M8 -12 V-24') + e(-42, -20, 10, 8, '#d1403a') + e(42, -20, 10, 8, '#d1403a') + e(0, 4, 28, 18, '#d1403a') + e(-8, -26, 6, 6, '#fff') + e(8, -26, 6, 6, '#fff') + p('M-8 8 Q0 14 8 8'), splat: '' },
  trousers: { fly: p('M-24 -36 H24 L30 38 H6 L0 -6 L-6 38 H-30Z', '#8a4b6b') + p('M-24 -26 H24') + e(-14, 6, 4, 4, '#eeb02c') + e(15, 16, 4, 4, '#eeb02c'), splat: '' },
  poop: { fly: r(-22, -26, 44, 44, '#fffaf0', 8) + e(0, -26, 22, 9, '#fffaf0') + e(0, -26, 8, 4, '#a9714b') + p('M22 0 Q36 14 24 36 L10 30 L12 18'), splat: '' },
  wind: { fly: p('M-30 14 Q-46 -6 -24 -14 Q-18 -36 4 -26 Q30 -34 30 -10 Q46 4 28 18 Q0 34 -30 14Z', '#9dbb4a'), splat: p('M-44 18 Q-60 -10 -34 -20 Q-24 -50 6 -36 Q44 -44 42 -12 Q62 8 38 26 Q0 46 -44 18Z', '#9dbb4a') + p('M-22 -4 q8 -10 16 0 t16 0 M-10 12 q8 -10 16 0') },
  sea: { fly: r(-26, -34, 52, 68, '#fffaf0', 3) + p('M-16 18 H16 M-16 26 H8') + txt(0, 6, 40, 'D', '#d1403a'), splat: '' },
  two: { fly: r(-30, -36, 60, 72, '#20766e', 5) + p('M-20 -36 V36') + txt(5, -4, 13, 'BIG') + txt(5, 12, 13, 'WORDS'), splat: '' },
  escape: { fly: `<circle r="28" fill="none" stroke="${INK}" stroke-width="24"/><circle r="28" fill="none" stroke="#fffaf0" stroke-width="16"/><circle r="28" fill="none" stroke="#d1403a" stroke-width="16" stroke-dasharray="22 22"/>`, splat: '' },
  toilet: { fly: p('M-20 -40 H16 V-8 H-20Z', '#fffaf0') + p('M-26 -6 H30 Q30 16 10 20 L14 38 H-18 L-14 20 Q-26 12 -26 -6Z', '#fffaf0'), splat: '' },
  burnt: { fly: p('M-38 -6 Q-10 -32 34 -12 Q44 6 28 10 Q0 -6 -24 14 Q-42 14 -38 -6Z', '#3a2a2a') + p('M-10 -26 q-6 -10 2 -18 M10 -26 q-6 -10 2 -18'), splat: '' },
  crumbs: { fly: p('M-34 10 Q-34 -26 0 -26 Q34 -26 34 10 V24 H-34Z', '#c79a55') + p('M-14 -20 L-8 -2 M8 -22 L14 -4'), splat: '' },
  onion: { fly: p('M0 -40 Q4 -24 20 -16 Q38 0 26 22 Q0 40 -26 22 Q-38 0 -20 -16 Q-4 -24 0 -40Z', '#c98ab0') + p('M0 -30 Q-20 0 0 30 M0 -30 Q20 0 0 30'), splat: '' },
  crack: { fly: e(-16, 4, 24, 22, '#eec06a') + e(16, 4, 24, 22, '#eec06a'), splat: '' },
  spoon: { fly: p('M-6 -8 L-3 42 H3 L6 -8Z', '#b9c4cc') + e(0, -24, 17, 22, '#b9c4cc'), splat: '' },
  mother: { fly: p('M-6 26 V-34 L26 -42 V16', 'none') + e(-16, 28, 13, 10, INK) + e(16, 18, 13, 10, INK), splat: '' },
  village: { fly: p('M-30 34 V-2 L0 -32 L30 -2 V34Z', '#f0d27a') + p('M-38 2 L0 -36 L38 2', 'none') + r(-8, 10, 16, 24, '#7a3f24', 1), splat: '' },
  soap: { fly: r(-32, -18, 64, 36, '#f2a7c3', 14) + txt(0, 6, 17, 'SOAP') + e(-28, -26, 8, 8, '#fffaf0') + e(-10, -34, 5, 5, '#fffaf0'), splat: '' },
  armpits: { fly: r(-14, -14, 28, 46, '#8fb7c9', 6) + r(-10, -34, 20, 20, '#fffaf0', 8) + txt(0, 14, 11, 'PONG'), splat: '' },
  organ: { fly: [-24, -12, 0, 12, 24].map((x, i) => r(x - 5, -20 - 16 * (2 - Math.abs(i - 2)), 10, 40 + 16 * (2 - Math.abs(i - 2)), '#eeb02c', 2)).join('') + r(-34, 18, 68, 16, '#7a3f24'), splat: '' },
  rhyme: { fly: r(-28, -34, 56, 68, '#8a2030', 5) + p('M-18 -34 V34') + txt(5, 0, 12, 'RHYMES') + txt(5, 14, 12, 'ETC'), splat: '' },
  bags: { fly: r(-34, -18, 68, 46, '#7a3f24', 6) + p('M-12 -18 V-30 H12 V-18 M-34 2 H34'), splat: '' },
  puff: { fly: r(-12, -30, 24, 44, '#8fb7c9', 8) + p('M-12 14 H12 V26 H34 V38 H-12Z', '#d1403a'), splat: '' },
  delayed: { fly: e(0, 0, 34, 34, '#fffaf0') + p('M0 0 V-22 M0 0 L14 12 M0 -34 V-42 M-24 -24 L-32 -32 M24 -24 L32 -32'), splat: '' },
  smelt: { fly: p('M-30 14 Q-46 -6 -24 -14 Q-18 -36 4 -26 Q30 -34 30 -10 Q46 4 28 18 Q0 34 -30 14Z', '#9dbb4a'), splat: p('M-44 18 Q-60 -10 -34 -20 Q-24 -50 6 -36 Q44 -44 42 -12 Q62 8 38 26 Q0 46 -44 18Z', '#9dbb4a') },
  gap: { fly: e(0, 0, 38, 14, INK) + txt(0, -20, 14, 'GAP'), splat: '' },
  weld: { fly: r(-32, -14, 32, 34, '#20766e', 4) + r(0, -14, 32, 34, '#d1403a', 4) + p('M-14 -14 V-28 H14 V-14 M-6 -4 L6 10 M6 -4 L-6 10'), splat: '' },
  lips: { fly: p('M-38 0 Q-18 -26 0 -14 Q18 -26 38 0 Q18 28 0 26 Q-18 28 -38 0Z', '#d1403a') + p('M-38 0 Q0 10 38 0'), splat: '' },
  smell: { fly: p('M-34 24 L-26 -20 Q0 -36 26 -20 L34 24 L18 18 Q0 26 -18 18Z', '#fffaf0') + p('M-10 -40 q6 -6 0 -12 M8 -40 q6 -6 0 -12') + txt(0, 6, 12, 'PANTS'), splat: '' },
  guts: { fly: p('M-34 -14 q10 -18 20 0 t20 0 t20 0 q10 14 -8 16 h-40 q-18 6 -6 18 q14 8 24 0 t26 2', 'none').replace('stroke-width="4"', 'stroke-width="18"') + p('M-34 -14 q10 -18 20 0 t20 0 t20 0 q10 14 -8 16 h-40 q-18 6 -6 18 q14 8 24 0 t26 2', 'none').replace('stroke-width="4"', 'stroke-width="10"').replace(INK, '#f2a7c3'), splat: '' },
  roll: { fly: e(0, 0, 36, 22, '#c79a55') + p('M-18 -12 L-8 4 M-2 -16 L8 4 M14 -14 L22 0'), splat: '' },
};
THINGS.bottom = THINGS.boot; // straight up it
/** Throw something at a side's face. It sticks, slides off, or bounces. */
async function hurl(side, kind) {
  const t = THINGS[kind], area = stage().getBoundingClientRect(), f = part(side, '.p-eyes').getBoundingClientRect();
  const x = f.left + f.width / 2 - area.left - 48, y = f.top + f.height / 2 - area.top - 48, from = side === 'foe' ? -80 : area.width + 20;
  const el = document.createElement('div'); el.className = 'thing'; el.innerHTML = svg(t.fly, 96); stage().append(el); sfx.whoosh();
  await go(el, [{ transform: `translate(${from}px, ${area.height}px) rotate(0)` }, { transform: `translate(${(from + x) / 2}px, ${y - 60}px) rotate(400deg)`, easing: 'ease-in' }, { transform: `translate(${x}px, ${y}px) rotate(720deg)` }], 520, { easing: 'linear', stay: true });
  if (['wind', 'smelt', 'smell', 'toilet', 'poop'].includes(kind)) sfx.parp(); else if (t.splat) sfx.splat(); else sfx.bonk();
  if (t.splat) { el.innerHTML = svg(t.splat, 116); go(el, [{ transform: `translate(${x - 10}px, ${y - 10}px) scale(.4)` }, { transform: `translate(${x - 10}px, ${y - 10}px) scale(1.15)`, offset: .12 }, { transform: `translate(${x - 10}px, ${y}px)`, offset: .5 }, { transform: `translate(${x - 10}px, ${y + 150}px) scale(.7, 1.3)`, opacity: 0 }], 1500, { stay: true }).then(() => el.remove()); }
  else go(el, [{ transform: `translate(${x}px, ${y}px)` }, { transform: `translate(${x + (from > 0 ? 60 : -60)}px, ${y - 80}px) rotate(-200deg)` }, { transform: `translate(${x + (from > 0 ? 120 : -120)}px, ${area.height}px) rotate(-420deg)` }], 700, { stay: true }).then(() => el.remove());
}

/** How a side takes a hit, picked at random. The front row always enjoys it. */
const REACTIONS = [
  // the hat leaves first
  side => go(part(side, '.p-hat'), [{ transform: 'none' }, { transform: 'translateY(-90px) rotate(200deg)' }, { transform: 'translateY(-60px) rotate(340deg)' }, { transform: 'rotate(360deg)' }], 800),
  // a full spin on the spot
  side => go(part(side, '.act'), [{ transform: 'scaleX(1)' }, { transform: 'scaleX(-1)' }, { transform: 'scaleX(1)' }, { transform: 'scaleX(-1)' }, { transform: 'scaleX(1) rotate(9deg)' }, { transform: 'none' }], 800),
  // head goes round like an owl's
  side => go(part(side, '.p-head'), [{ transform: 'none' }, { transform: 'translateY(-30px) rotate(180deg)' }, { transform: 'translateY(-14px) rotate(360deg)' }, { transform: 'rotate(360deg)' }], 800),
  // squashed flat, then boing
  side => go(part(side, '.act'), [{ transform: 'none' }, { transform: 'scale(1.6, .25)' }, { transform: 'scale(.7, 1.35)' }, { transform: 'scale(1.15, .85)' }, { transform: 'none' }], 750),
];
const any = list => list[Math.floor(Math.random() * list.length)];
export function cheer() { sfx.crowd(); stage().querySelectorAll('.crowd svg').forEach((s, i) => go(s, [{ transform: 'none' }, { transform: 'translateY(-16px) rotate(6deg)' }, { transform: 'none' }, { transform: 'translateY(-10px) rotate(-6deg)' }, { transform: 'none' }], 700, { delay: FAST ? 0 : i * 45 })); }
/** line: the comeback that landed, if there was one, so the right thing gets thrown. */
export async function hit(side, roll, line) {
  if (CALM) return;
  if (side === 'foe') { // Paige makes her point
    go(part('you', '.p-front'), [{ transform: 'none' }, { transform: 'rotate(-50deg)' }, { transform: 'rotate(55deg)' }, { transform: 'none' }], 520);
    go(part('you', '.act'), [{ transform: 'none' }, { transform: 'translateX(-6%)' }, { transform: 'translateX(16%) rotate(7deg)' }, { transform: 'none' }], 520);
  }
  await hurl(side, roll ? 'roll' : THINGS[line] ? line : side === 'you' ? any(['tomato', 'boot']) : any(['tomato', 'pie', 'fish', 'boot']));
  face(side, true); cheer(); await any(REACTIONS)(side); face(side, false);
}

const drop = 'translateY(130%)';
/** Knockouts, keyed by who lost. Each leaves the puppet off the stage or in a heap. */
const KO = {
  // Her haddock slaps her, then tows her out to sea.
  async anne() {
    const arm = part('foe', '.p-front'), act = part('foe', '.act');
    await go(arm, [{ transform: 'none' }, { transform: 'rotate(-50deg)' }, { transform: 'rotate(16deg)' }, { transform: 'rotate(-60deg)' }, { transform: 'rotate(16deg)' }, { transform: 'rotate(-80deg)' }], 900, { stay: true });
    await go(act, [{ transform: 'none' }, { transform: 'rotate(80deg) translateY(10%)' }], 300, { stay: true });
    await go(act, [{ transform: 'rotate(80deg) translateY(10%)' }, { transform: 'translateX(60%) rotate(74deg) translateY(10%)' }, { transform: 'translateX(300%) rotate(86deg)' }], 900, { stay: true });
  },
  // Springs a leak and flies round the harbour like a balloon.
  async bill() {
    const act = part('foe', '.act'); await go(act, [{ transform: 'none' }, { transform: 'scale(1.35, 1.15)' }, { transform: 'scale(1.3, 1.2) rotate(3deg)' }, { transform: 'scale(1.5, 1.25)' }], 900, { stay: true });
    await go(act, [{ transform: 'scale(1.5, 1.25)' }, { transform: 'translate(90%, -70%) scale(1) rotate(200deg)' }, { transform: 'translate(-20%, -110%) scale(.8) rotate(-160deg)' }, { transform: 'translate(120%, -30%) scale(.6) rotate(300deg)' }, { transform: 'translate(10%, -60%) scale(.4) rotate(-400deg)' }, { transform: 'translate(50%, 45%) scale(.18, .1)' }], 1900, { easing: 'linear', stay: true });
  },
  // Pulls the hat down, drops into the coat and leaves by periscope.
  async marina() {
    const act = part('foe', '.act'); part('foe', '.p-legl').style.opacity = part('foe', '.p-legr').style.opacity = 0;
    go(part('foe', '.p-head'), [{ transform: 'none' }, { transform: 'translateY(60px)' }], 500, { stay: true });
    await go(act, [{ transform: 'none' }, { transform: 'translateY(38%)' }], 900, { stay: true });
    await go(act, [{ transform: 'translateY(38%)' }, { transform: 'translate(-40%, 46%)' }, { transform: 'translate(-40%, 40%) scaleX(-1)' }, { transform: 'translate(-90%, 48%) scaleX(-1)' }, { transform: 'translate(-90%, 130%) scaleX(-1)' }], 1900, { stay: true });
  },
  // The hat lands on him. Then so does gravity.
  async obvious() {
    const hat = part('foe', '.p-hat'), act = part('foe', '.act');
    await go(hat, [{ transform: 'none' }, { transform: 'translateY(-190px)' }], 500, { stay: true });
    await go(hat, [{ transform: 'translateY(-190px)', easing: 'ease-in' }, { transform: 'translateY(120px) scale(1.25)' }], 380, { stay: true });
    await go(act, [{ transform: 'none' }, { transform: 'scaleY(.7)' }, { transform: 'none' }], 260);
    await go(act, [...Array(9).keys()].map(i => ({ transform: `rotate(${(i % 2 ? 1 : -1) * i * 2.4}deg)` })), 1100, { stay: true });
    await go(act, [{ transform: 'rotate(-20deg)' }, { transform: 'translateY(-60%) rotate(-10deg)' }, { transform: drop }], 800, { stay: true });
  },
  // Overcooked: every joint goes to noodle.
  async al() {
    const act = feet('foe'); for (const [q, a] of [['.p-front', 90], ['.p-back', -90], ['.p-legl', 40], ['.p-legr', -40]]) go(part('foe', q), [{ transform: 'none' }, { transform: `rotate(${a}deg)` }, { transform: `rotate(${-a}deg)` }, { transform: `rotate(${a}deg)` }], 1300, { stay: true });
    await go(act, [{ transform: 'none' }, { transform: 'skewX(14deg)' }, { transform: 'skewX(-18deg) scaleY(.9)' }, { transform: 'skewX(22deg) scaleY(.75)' }, { transform: 'skewX(-26deg) scaleY(.5)' }, { transform: 'scale(1.7, .08)' }], 1700, { stay: true });
  },
  // Lights her own fuse and goes up like a firework.
  async barbie() {
    const act = part('foe', '.act'); await go(act, [...Array(10).keys()].map(i => ({ transform: `translateX(${i % 2 ? 5 : -5}px) scale(${1 - i * .01}, ${1 + i * .012})` })), 700, { stay: true });
    await go(act, [{ transform: 'none' }, { transform: 'scaleY(.6)', offset: .25 }, { transform: 'translateY(-260%) rotate(900deg)' }], 1100, { easing: 'ease-in', stay: true });
    await go(act, [{ transform: 'translateY(-160%) scale(.2) rotate(180deg)', opacity: 1 }, { transform: 'translateY(40%) scale(.2) rotate(180deg)' }], 900, { easing: 'ease-in', stay: true });
  },
  // Somebody shut a door. She sinks, sadly, with one last puff.
  async sue() {
    const act = feet('foe'); await go(part('foe', '.p-hat'), [{ transform: 'none' }, { transform: 'scale(1.3, 1.4)' }, { transform: 'scale(1.1, .1)' }], 900, { stay: true });
    await go(act, [{ transform: 'none' }, { transform: 'scale(1.1, .7)' }, { transform: 'scale(1.1, .72)', offset: .4 }, { transform: 'scale(1.25, .4)' }, { transform: 'scale(1.25, .42)', offset: .75 }, { transform: 'scale(1.5, .12)' }], 1900, { stay: true });
  },
  // Into her own soup, with a stir.
  async ladle() {
    const act = part('foe', '.act'), pot = document.createElement('div'); pot.className = 'pot'; pot.innerHTML = `<svg viewBox="-60 -50 120 100" style="display:block;overflow:visible">${p('M-54 -34 H54 L46 40 Q0 56 -46 40Z', '#4a4a5c')}${p('M-60 -34 H60')}${txt(0, 12, 22, 'SOUP', '#fffaf0')}</svg>`; stage().append(pot);
    await go(pot, [{ transform: 'translateY(160%)' }, { transform: 'none' }], 500, { stay: true });
    await go(act, [{ transform: 'none' }, { transform: 'translateY(-55%) rotate(150deg)' }, { transform: 'translateY(30%) rotate(180deg) scale(.7)' }], 800, { stay: true });
    await go(act, [...Array(7).keys()].map(i => ({ transform: `translateY(${34 + i * 3}%) rotate(${180 + (i % 2 ? 9 : -9)}deg) scale(.7)` })), 1200, { stay: true });
    await go(act, [{ transform: 'translateY(52%) rotate(180deg) scale(.7)' }, { transform: 'translateY(60%) rotate(180deg) scale(.3)', opacity: 0 }], 400, { stay: true });
    await go(pot, [{ transform: 'none' }, { transform: 'scale(1.1, .85)' }, { transform: 'scale(.95, 1.1)' }, { transform: 'none' }], 400);
  },
  // One high note too many: swells, trembles, pops like a bubble.
  async barry() {
    const act = part('foe', '.act'); await go(act, [...Array(12).keys()].map(i => ({ transform: `translateY(-${i}%) scale(${1 + i * .03}) rotate(${i % 2 ? 3 : -3}deg)` })), 1300, { stay: true });
    for (const [q, x, y] of [['.p-head', -80, -240], ['.p-front', -230, -90], ['.p-back', 220, -60], ['.p-body', 60, 260]]) go(part('foe', q), [{ transform: 'none' }, { transform: `translate(${x}px, ${y}px) rotate(${x * 3}deg)` }], 900, { stay: true });
    await go(act, [{ opacity: 1 }, { opacity: 1, offset: .5 }, { opacity: 0 }], 900, { stay: true });
  },
  // The string goes, and so does she: twang, wall, wall, floor.
  async viola() {
    const act = part('foe', '.act'); await go(act, [{ transform: 'none' }, { transform: 'scale(.5, 1.6)' }, { transform: 'scale(1.5, .6)' }, { transform: 'scale(.4, 1.8)' }], 700, { stay: true });
    await go(act, [{ transform: 'scale(.4, 1.8)' }, { transform: 'translate(110%, -80%) rotate(300deg) scale(.8)' }, { transform: 'translate(-20%, -130%) rotate(700deg) scale(.8)' }, { transform: 'translate(115%, -30%) rotate(1000deg) scale(.8)' }, { transform: 'translate(20%, 170%) rotate(1500deg) scale(.8)' }], 1500, { easing: 'linear', stay: true });
  },
  // Dives into the crowd. The crowd moves.
  async otto() {
    const act = part('foe', '.act'), heads = [...stage().querySelectorAll('.crowd svg')].slice(2);
    await go(act, [{ transform: 'none' }, { transform: 'scaleY(.8)' }, { transform: 'translate(20%, -70%) rotate(-60deg)' }, { transform: 'translate(20%, -60%) rotate(-88deg)' }], 900, { stay: true });
    heads.forEach((h, i) => go(h, [{ transform: 'none' }, { transform: `translateX(${i < 2 ? -70 : 160}px)` }], 350, { stay: true })); await go(act, [{ transform: 'translate(20%, -60%) rotate(-88deg)' }, { transform: 'translate(20%, -56%) rotate(-92deg)' }], 600, { stay: true });
    await go(act, [{ transform: 'translate(20%, -56%) rotate(-92deg)' }, { transform: 'translate(20%, 90%) rotate(-92deg)' }], 420, { easing: 'ease-in', stay: true }); cheer();
  },
  // Sunrise. He goes bat-shaped, bumps the moon, and leaves.
  async rhymula() {
    const act = part('foe', '.act'), sun = document.createElement('div'); sun.className = 'sun'; stage().prepend(sun); stage().querySelector('.scene').style.mixBlendMode = 'multiply';
    await go(sun, [{ transform: 'translateY(100%)' }, { transform: 'none' }], 900, { stay: true });
    await go(act, [...Array(10).keys()].map(i => ({ transform: `scale(${1 - i * .08}) rotate(${i * 80}deg)` })), 800, { stay: true });
    await go(act, [{ transform: 'scale(.28)' }, { transform: 'translate(-60%, -60%) scale(.28, .14)' }, { transform: 'translate(10%, -90%) scale(.28)' }, { transform: 'translate(30%, -100%) scale(.12, .34)' }, { transform: 'translate(-40%, -80%) scale(.28, .12) rotate(180deg)' }, { transform: 'translate(-60%, 60%) scale(.28) rotate(180deg)', opacity: 1 }, { transform: 'translate(-60%, 70%) scale(.28) rotate(180deg)', opacity: 0 }], 2100, { stay: true });
  },
  // Runs for it, misses it, runs back, runs for it again.
  async miss() {
    const act = part('foe', '.act'); for (const [q, a] of [['.p-legl', 45], ['.p-legr', -45]]) go(part('foe', q), [{ transform: `rotate(${a}deg)` }, { transform: `rotate(${-a}deg)` }], 110, { iterations: FAST ? 1 : 22, direction: 'alternate' });
    await go(act, [{ transform: 'none' }, { transform: 'translateX(-90%) rotate(12deg)' }, { transform: 'translateX(-90%) scaleX(-1)' }, { transform: 'translateX(20%) scaleX(-1) rotate(12deg)' }, { transform: 'translateX(10%)' }, { transform: 'translateX(-330%) rotate(20deg)' }], 2300, { stay: true });
  },
  // Folds himself away: legs in, head in, lid shut, off on the carousel.
  async justin() {
    const act = part('foe', '.act'); go(part('foe', '.p-legl'), [{ transform: 'none' }, { transform: 'translateY(-70px) scaleY(.2)' }], 400, { stay: true }); await go(part('foe', '.p-legr'), [{ transform: 'none' }, { transform: 'translateY(-70px) scaleY(.2)' }], 400, { stay: true });
    for (const q of ['.p-front', '.p-back']) go(part('foe', q), [{ transform: 'none' }, { transform: 'scale(.1)' }], 400, { stay: true });
    await go(part('foe', '.p-head'), [{ transform: 'none' }, { transform: 'translateY(-14px)' }, { transform: 'translateY(70px) scale(0)' }], 600, { stay: true });
    await go(act, [{ transform: 'none' }, { transform: 'translateY(20%)' }, { transform: 'translateY(16%)' }, { transform: 'translateY(20%)' }], 450, { stay: true }); await go(act, [{ transform: 'translateY(20%)' }, { transform: 'translate(-300%, 20%)' }], 1500, { easing: 'linear', stay: true });
  },
  // Aah... aaah... CHOO. It all comes down.
  async carrie() {
    const act = feet('foe'), head = part('foe', '.p-head'); await go(head, [{ transform: 'none' }, { transform: 'rotate(-14deg)' }, { transform: 'rotate(-10deg)' }, { transform: 'rotate(-26deg)' }, { transform: 'rotate(-26deg)' }, { transform: 'rotate(24deg)' }], 1300);
    const hat = part('foe', '.p-hat'); go(hat, [{ transform: 'none' }, { transform: 'translateY(-50px) rotate(8deg)' }, { transform: 'translateY(150px) scale(1.7) rotate(-8deg)' }], 600, { stay: true });
    await go(act, [{ transform: 'none' }, { transform: 'none', offset: .8 }, { transform: 'scale(1.35, .3)' }], 640, { stay: true }); await go(act, [{ transform: 'scale(1.35, .3)' }, { transform: 'scale(1.3, .36)' }, { transform: 'scale(1.35, .3)' }], 500, { stay: true });
  },
  // Boiler pressure: rising. Boiler: gone.
  async loco() {
    const act = part('foe', '.act'); await go(act, [...Array(16).keys()].map(i => ({ transform: `translateX(${i % 2 ? 2 + i / 2 : -2 - i / 2}px) scale(${1 + i * .022})` })), 1600, { stay: true });
    stage().animate([{ transform: 'none' }, { transform: 'translate(8px, -6px)' }, { transform: 'translate(-8px, 5px)' }, { transform: 'translate(5px, 3px)' }, { transform: 'none' }], FAST ? 1 : 450);
    for (const [q, x, y] of [['.p-hat', 20, -420], ['.p-front', -260, -160], ['.p-back', 260, -140], ['.p-head', -30, -330], ['.p-legl', -120, 200], ['.p-legr', 140, 200]]) go(part('foe', q), [{ transform: 'none' }, { transform: `translate(${x}px, ${y}px) rotate(${x * 4}deg)` }], 1000, { easing: 'ease-out', stay: true });
    await go(part('foe', '.p-body'), [{ transform: 'none' }, { transform: 'scale(1.2) rotate(5deg)' }, { transform: 'translateY(40px) rotate(-7deg)' }], 1000, { stay: true });
  },
  // Falls over exactly like a fence.
  async noah() {
    const act = feet('foe'); await go(act, [{ transform: 'none' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(8deg)' }], 1200, { stay: true });
    await go(act, [{ transform: 'rotate(8deg)', easing: 'ease-in' }, { transform: 'translateX(-30%) rotate(88deg)' }], 600, { stay: true }); await go(act, [{ transform: 'translateX(-30%) rotate(88deg)' }, { transform: 'translate(-30%, -6%) rotate(84deg)' }, { transform: 'translateX(-30%) rotate(88deg)' }], 260); cheer();
  },
  // Falls apart one piece at a time, politely.
  async render() {
    for (const [q, x, y, a] of [['.p-front', 50, 90, 100], ['.p-back', -60, 80, -120], ['.p-hat', 40, 190, 200], ['.p-head', -40, 150, -100]]) { await go(part('foe', q), [{ transform: 'none' }, { transform: `translate(${x / 2}px, -20px) rotate(${a / 3}deg)` }, { transform: `translate(${x}px, ${y}px) rotate(${a}deg)`, easing: 'ease-in' }], 420, { stay: true }); }
    await go(part('foe', '.p-body'), [{ transform: 'none' }, { transform: 'translateY(50px) rotate(8deg)' }], 350, { stay: true });
    for (const [q, a] of [['.p-legl', -80], ['.p-legr', 80]]) await go(part('foe', q), [{ transform: 'none' }, { transform: `translateY(50px) rotate(${a}deg)` }], 260, { stay: true });
  },
  // Thunder! Lightning! The ground shakes! And then... pfft.
  async climax() {
    const act = feet('foe'), s = stage(); s.classList.add('doom'); s.animate([...Array(14).keys()].map(i => ({ transform: `translate(${i % 2 ? 5 : -5}px, ${i % 3 - 1}px)` })), FAST ? 1 : 2000);
    await go(act, [{ transform: 'none' }, { transform: 'scale(1.6)' }, { transform: 'scale(2.1)' }], 2000, { stay: true }); s.classList.remove('doom'); await go(act, [{ transform: 'scale(2.1)' }, { transform: 'scale(2.1)' }], 700);
    await go(act, [{ transform: 'scale(2.1)' }, { transform: 'translateY(-13%) scale(.22)' }], 260, { stay: true }); await go(act, [{ transform: 'translateY(-13%) scale(.22)' }, { transform: 'translateY(-13%) scale(.22)' }], 700, { stay: true });
    await go(act, [...Array(9).keys()].map(i => ({ transform: `translate(${i * -9}%, ${i % 2 ? -17 : -13}%) scale(.22)` })), 1700, { easing: 'linear', stay: true });
  },
  // Goes stiff, tips over, one leg twitches.
  async paige() {
    const act = part('you', '.act'); await go(act, [{ transform: 'none' }, { transform: 'rotate(5deg)' }, { transform: 'translate(22%, 33%) rotate(-88deg)', easing: 'ease-in' }], 900, { stay: true });
    await go(part('you', '.p-legr'), [{ transform: 'none' }, { transform: 'rotate(-26deg)' }, { transform: 'none' }, { transform: 'rotate(-20deg)' }, { transform: 'none' }], 600);
  },
};
export async function knockout(side, id) {
  stage().querySelector('.actor.' + side).classList.remove('idle'); face(side, true); if (!CALM) { cheer(); if (side === 'foe') sfx.fall(); await KO[id](); }
}
/** Somebody ambles from left to right, stopping in the middle for a look round. */
export async function stroll(el) {
  if (CALM) { await go(el, [{ transform: 'translateX(90%)' }, { transform: 'translateX(90%)' }], 2200); return; }
  const legs = [['.p-legl', 24], ['.p-legr', -24]].map(([q, a]) => el.querySelector(q).animate([{ transform: `rotate(${a}deg)` }, { transform: `rotate(${-a}deg)` }], { duration: 280, iterations: Infinity, direction: 'alternate' }));
  await go(el, [{ transform: 'translateX(-110%)' }, { transform: 'translateX(85%)' }], 1300, { easing: 'linear', stay: true }); legs.forEach(l => l.pause());
  await go(el.querySelector('.p-head'), [{ transform: 'none' }, { transform: 'rotate(-14deg)' }, { transform: 'rotate(14deg)' }, { transform: 'none' }], 1300); legs.forEach(l => l.play());
  await go(el, [{ transform: 'translateX(85%)' }, { transform: 'translateX(290%)' }], 1400, { easing: 'linear', stay: true }); legs.forEach(l => l.cancel());
}
/** Paige leaves, at speed. */
export async function legIt() {
  if (CALM) return; sfx.boing();
  for (const [leg, a] of [['.p-legl', 45], ['.p-legr', -45]]) go(part('you', leg), [{ transform: `rotate(${a}deg)` }, { transform: `rotate(${-a}deg)` }], 90, { iterations: FAST ? 1 : 14, direction: 'alternate' });
  await go(part('you', '.act'), [{ transform: 'scaleX(-1)' }, { transform: 'scaleX(-1)', offset: .35 }, { transform: 'translateX(-190%) scaleX(-1) rotate(10deg)' }], 1100, { easing: 'ease-in', stay: true });
}
/** The winner celebrates, without dignity. */
export function dance(side) {
  if (CALM) return;
  go(part(side, '.act'), [{ transform: 'none' }, { transform: 'translateY(-12%) rotate(-10deg)' }, { transform: 'scale(1.1, .85)' }, { transform: 'translateY(-12%) rotate(10deg)' }, { transform: 'none' }], 520, { iterations: FAST ? 1 : 5 });
  for (const [leg, a] of [['.p-legl', 30], ['.p-legr', -30]]) go(part(side, leg), [{ transform: 'none' }, { transform: `rotate(${a}deg)` }, { transform: 'none' }], 260, { iterations: FAST ? 1 : 10 });
}

/** Lord Literal doing exactly as he is told. */
const LITERAL = {
  async sock() {
    const s = stage(), area = s.getBoundingClientRect(), f = part('foe', '.p-eyes').getBoundingClientRect(), el = document.createElement('div'), x = f.left - area.left - 34, y = f.top - area.top + 4;
    el.className = 'thing'; el.style.zIndex = 5; el.innerHTML = svg(p('M-14 -44 H14 V4 Q38 6 38 24 Q36 36 18 36 H-14Z', '#fffaf0') + p('M-14 -30 H14 M-14 -20 H14', '#d1403a'), 90); s.append(el);
    await go(el, [{ transform: `translate(${x}px, ${area.height}px)` }, { transform: `translate(${x - 30}px, ${y - 60}px) rotate(-30deg)` }, { transform: `translate(${x}px, ${y}px) rotate(80deg) scale(.8)` }], 1100, { stay: true });
    await go(part('foe', '.p-head'), [{ transform: 'none' }, { transform: 'rotate(-8deg)' }, { transform: 'rotate(8deg)' }, { transform: 'none' }], 500); go(el, [{ opacity: 1 }, { opacity: 1, offset: .9 }, { opacity: 0 }], 4200, { stay: true }).then(() => el.remove());
  },
  async roof() {
    sfx.boing();
    const act = part('foe', '.act'); await go(act, [{ transform: 'none' }, { transform: 'scale(1.2, .5)' }, { transform: 'translateY(-150%) scale(.9, 1.2)' }], 700, { stay: true }); stage().animate([{ transform: 'none' }, { transform: 'translateY(12px)' }, { transform: 'translateY(-7px)' }, { transform: 'none' }], FAST ? 1 : 350);
    await go(act, [{ transform: 'translateY(-150%) scale(1.3, .5)' }, { transform: 'translateY(-150%) scale(1.3, .5)' }], 700, { stay: true }); await go(act, [{ transform: 'translateY(-150%) rotate(0)', easing: 'ease-in' }, { transform: 'translateY(6%) scale(1.4, .4)' }, { transform: 'none' }], 900, { stay: true });
  },
  async marbles() {
    for (let i = 0; i < 12; i++) setTimeout(sfx.tick, 600 + i * 90);
    const s = stage(), area = s.getBoundingClientRect(), f = part('foe', '.p-eyes').getBoundingClientRect(), all = [];
    for (let i = 0; i < 18; i++) { const el = document.createElement('div'), x = f.left - area.left; el.className = 'thing'; el.innerHTML = svg(e(0, 0, 40, 40, ['#d1403a', '#eeb02c', '#20766e', '#8fb7c9'][i % 4]) + p('M-14 -14 q12 -12 22 -4', 'none'), 18); s.append(el);
      all.push(go(el, [{ transform: `translate(${x}px, ${f.top - area.top}px)` }, { transform: `translate(${x + (i % 5 - 2) * 24}px, ${area.height * .86}px)`, easing: 'ease-out' }, { transform: `translate(${x + (i % 5 - 2) * 50}px, ${area.height * .72}px)` }, { transform: `translate(${(i * 53) % area.width}px, ${area.height * .87}px)` }], 1500, { delay: FAST ? 0 : i * 60, stay: true })); }
    face('foe', true); await go(part('foe', '.act'), [{ transform: 'none' }, { transform: 'none', offset: .4 }, { transform: 'translateX(-12%) rotate(16deg)' }, { transform: 'translateX(12%) rotate(-20deg)' }, { transform: 'translateX(-16%) rotate(24deg)' }, { transform: 'translate(0, -40%) rotate(-200deg)' }, { transform: 'translate(0, 0) rotate(-360deg)' }], 2600); await Promise.all(all); face('foe', false);
  },
  async hike() {
    const act = part('foe', '.act'); for (const [q, a] of [['.p-legl', 32], ['.p-legr', -32]]) go(part('foe', q), [{ transform: `rotate(${a}deg)` }, { transform: `rotate(${-a}deg)` }], 260, { iterations: FAST ? 1 : 14, direction: 'alternate' });
    await go(act, [{ transform: 'scaleX(-1)' }, { transform: 'translateX(-190%) scaleX(-1)' }], 3400, { easing: 'linear', stay: true }); cheer();
  },
};
export const literal = act => CALM ? Promise.resolve() : LITERAL[act]();
