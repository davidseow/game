// Trail Ultra Manager — slice 1: fixed route, stamina + clock, one effort choice per leg.

// [name, km, metres up, metres down]
const ROUTE = [
  ['Village start', 5, 50, 0],
  ['Forest climb', 6, 700, 0],
  ['Ridge line', 7, 200, 100],
  ['Long descent', 6, 0, 800],
  ['Valley road', 8, 100, 0],
  ['The big climb', 7, 900, 0],
  ['Technical descent', 6, 0, 900],
  ['Run-in to finish', 5, 50, 50],
];

const EFFORTS = [
  { id: 'easy', label: 'Easy', time: 1.25, cost: 0.55 },
  { id: 'steady', label: 'Steady', time: 1.0, cost: 1.0 },
  { id: 'push', label: 'Push', time: 0.82, cost: 1.6 },
];

const CUTOFF = 425;          // minutes (7:05)
const PACE = 5.5;            // min per flat km at Steady
const UP = 6, DOWN = 1.5;    // extra min per 100 m up / down
const TIRED = 25;            // below this stamina you slow down
const TIRED_SLOW = 1.15;

let leg, clock, stamina, over;

const $ = (id) => document.getElementById(id);

function fmt(min) {
  const m = Math.round(min);
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
}

function legTime(l, e) {
  const [, km, up, down] = l;
  let t = (km * PACE + (up / 100) * UP + (down / 100) * DOWN) * e.time;
  if (stamina < TIRED) t *= TIRED_SLOW;
  return t;
}

function legCost(l, e) {
  const [, km, up, down] = l;
  let c = (km * 0.75 + (up / 100) * 1.8 + (down / 100) * 0.5) * e.cost;
  if (e.id === 'push' && up > 300) c *= 1.3; // pushing a big climb hurts extra
  return c;
}

function start() {
  leg = 0; clock = 0; stamina = 100; over = false;
  $('log').textContent = 'Start line. Pick your effort for each leg.';
  $('end').hidden = true;
  render();
}

function render() {
  $('leg-count').textContent = `Leg ${Math.min(leg + 1, ROUTE.length)} / ${ROUTE.length}`;
  $('clock').textContent = `${fmt(clock)} / cutoff ${fmt(CUTOFF)}`;
  const s = Math.max(0, stamina);
  $('stamina-fill').style.width = `${s}%`;
  $('stamina-fill').classList.toggle('low', s < TIRED);
  $('stamina').textContent = `Stamina ${Math.round(s)}${s < TIRED ? ' · tired, you slow down' : ''}`;

  const efforts = $('efforts');
  efforts.innerHTML = '';
  if (over) { $('leg').innerHTML = ''; return; }

  const l = ROUTE[leg];
  $('leg').innerHTML =
    `<div class="name">${l[0]}</div>` +
    `<div class="stats">${l[1]} km · +${l[2]} m · −${l[3]} m</div>`;

  for (const e of EFFORTS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = `<span>${e.label}</span>` +
      `<span class="hint">~${Math.round(legTime(l, e))} min · −${Math.round(legCost(l, e))}</span>`;
    b.addEventListener('click', () => run(e));
    efforts.appendChild(b);
  }
}

function run(e) {
  const l = ROUTE[leg];
  const t = legTime(l, e);
  const c = legCost(l, e);
  clock += t;
  stamina -= c;
  $('log').textContent = `${l[0]}: ${e.label} in ${Math.round(t)} min, stamina −${Math.round(c)}.`;
  leg++;

  if (stamina <= 0) return finish('DNF: bonked', `Out of stamina on ${l[0]} at ${fmt(clock)}.`);
  if (clock > CUTOFF) return finish('DNF: missed cutoff', `${fmt(clock)} is over the ${fmt(CUTOFF)} cutoff.`);
  if (leg === ROUTE.length) return finish('Finisher!', `You crossed the line in ${fmt(clock)} with ${Math.round(stamina)} stamina left.`);
  render();
}

function finish(title, text) {
  over = true;
  $('end-title').textContent = title;
  $('end-text').textContent = text;
  $('end').hidden = false;
  render();
}

$('again').addEventListener('click', start);
start();
