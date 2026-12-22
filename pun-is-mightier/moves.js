// The slapstick: things thrown when a line lands, and a different way to fall apart for each loser.
// Uses the Web Animations API on the shared puppet skeleton, so every gag works on every puppet.
import { INK, p, e } from './puppets.js';
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches, FAST = new URLSearchParams(location.search).has('fast');
const stage = () => document.querySelector('.stage');
const part = (side, q) => stage().querySelector(`.actor.${side} ${q}`);
/** Animate and wait. stay: hold the last frame. */
const go = (el, frames, ms, opts = {}) => el.animate(frames, { duration: FAST ? 1 : ms, easing: 'ease-in-out', fill: opts.stay ? 'forwards' : 'none', ...opts, stay: undefined }).finished;
const face = (side, on) => part(side, '.act').parentElement.parentElement.classList.toggle('shock', on);

const svg = (art, w) => `<svg viewBox="-50 -50 100 100" width="${w}" style="display:block;overflow:visible">${art}</svg>`;
const THINGS = {
  tomato: { fly: e(0, 0, 26, 23, '#d1403a') + p('M-10 -20 L0 -28 L10 -20 L0 -14Z', '#20766e'), splat: p('M-30 0 L-44 -18 L-20 -18 L-16 -40 L0 -22 L22 -40 L20 -16 L44 -10 L26 6 L36 30 L10 20 L0 42 L-10 20 L-36 26Z', '#d1403a') },
  pie: { fly: p('M-34 0 H34 L24 16 H-24Z', '#c79a55') + p('M-32 0 Q-30 -20 -14 -14 Q0 -34 14 -14 Q30 -20 32 0Z', '#fffaf0'), splat: p('M-36 -4 Q-46 -30 -18 -30 Q0 -48 18 -30 Q46 -32 36 -2 Q42 28 14 26 Q8 48 -2 28 Q-34 34 -36 -4Z', '#fffaf0') },
  boot: { fly: p('M-16 -34 H12 V6 Q38 6 38 26 H-16Z', '#7a3f24') + p('M-16 26 H38'), splat: '' },
  fish: { fly: p('M-36 0 Q-6 -30 24 0 L42 -16 V16 L24 0 Q-6 30 -36 0Z', '#8fb7c9') + e(-20, -4, 4, 4, INK), splat: '' },
  roll: { fly: e(0, 0, 36, 22, '#c79a55') + p('M-18 -12 L-8 4 M-2 -16 L8 4 M14 -14 L22 0'), splat: '' },
};
/** Throw something at a side's face. It sticks, slides off, or bounces. */
async function hurl(side, kind) {
  const t = THINGS[kind], area = stage().getBoundingClientRect(), f = part(side, '.p-eyes').getBoundingClientRect();
  const x = f.left + f.width / 2 - area.left - 32, y = f.top + f.height / 2 - area.top - 32, from = side === 'foe' ? -80 : area.width + 20;
  const el = document.createElement('div'); el.className = 'thing'; el.innerHTML = svg(t.fly, 64); stage().append(el);
  await go(el, [{ transform: `translate(${from}px, ${area.height}px) rotate(0)` }, { transform: `translate(${(from + x) / 2}px, ${y - 60}px) rotate(400deg)`, easing: 'ease-in' }, { transform: `translate(${x}px, ${y}px) rotate(720deg)` }], 520, { easing: 'linear', stay: true });
  if (t.splat) { el.innerHTML = svg(t.splat, 84); go(el, [{ transform: `translate(${x - 10}px, ${y - 10}px) scale(.4)` }, { transform: `translate(${x - 10}px, ${y - 10}px) scale(1.15)`, offset: .12 }, { transform: `translate(${x - 10}px, ${y}px)`, offset: .5 }, { transform: `translate(${x - 10}px, ${y + 150}px) scale(.7, 1.3)`, opacity: 0 }], 1500, { stay: true }).then(() => el.remove()); }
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
export function cheer() { stage().querySelectorAll('.crowd svg').forEach((s, i) => go(s, [{ transform: 'none' }, { transform: 'translateY(-16px) rotate(6deg)' }, { transform: 'none' }, { transform: 'translateY(-10px) rotate(-6deg)' }, { transform: 'none' }], 700, { delay: FAST ? 0 : i * 45 })); }
export async function hit(side, roll) {
  if (CALM) return;
  await hurl(side, roll ? 'roll' : side === 'you' ? any(['tomato', 'boot']) : any(['tomato', 'pie', 'fish', 'boot']));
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
  // Goes stiff, tips over, one leg twitches.
  async paige() {
    const act = part('you', '.act'); await go(act, [{ transform: 'none' }, { transform: 'rotate(5deg)' }, { transform: 'translate(22%, 33%) rotate(-88deg)', easing: 'ease-in' }], 900, { stay: true });
    await go(part('you', '.p-legr'), [{ transform: 'none' }, { transform: 'rotate(-26deg)' }, { transform: 'none' }, { transform: 'rotate(-20deg)' }, { transform: 'none' }], 600);
  },
};
export async function knockout(side, id) {
  stage().querySelector('.actor.' + side).classList.remove('idle'); face(side, true); if (!CALM) { cheer(); await KO[id](); }
}
/** The winner celebrates, without dignity. */
export function dance(side) {
  if (CALM) return;
  go(part(side, '.act'), [{ transform: 'none' }, { transform: 'translateY(-12%) rotate(-10deg)' }, { transform: 'scale(1.1, .85)' }, { transform: 'translateY(-12%) rotate(10deg)' }, { transform: 'none' }], 520, { iterations: FAST ? 1 : 5 });
  for (const [leg, a] of [['.p-legl', 30], ['.p-legr', -30]]) go(part(side, leg), [{ transform: 'none' }, { transform: `rotate(${a}deg)` }, { transform: 'none' }], 260, { iterations: FAST ? 1 : 10 });
}
