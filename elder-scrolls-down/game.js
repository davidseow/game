// Elder Scrolls Down: scroll down the tower. Creep past chests, flick past ghosts.

const FLOORS = 20;
const START_HEARTS = 3;
const FAST = 1.2;      // px per ms; at or above this counts as a flick
const METER_MAX = 2.4; // px per ms shown as a full meter
const SMOOTH = 0.35;   // how quickly the speed reading follows the scroll

const $ = (id) => document.getElementById(id);
const tower = $('tower');
const meterFill = $('meter-fill');
const wizard = $('wizard');
const popups = $('popups');
const overlay = $('overlay');

let floors = [];   // { el, thing, kind, done }
let hearts, gold, deepest, over;
let speed = 0;
let lastY = 0;
let lastT = 0;

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

function newGame() {
  hearts = START_HEARTS;
  gold = 0;
  deepest = 0;
  over = false;
  speed = 0;

  // Random mix, but always at least 5 of each.
  let kinds;
  do {
    kinds = Array.from({ length: FLOORS }, () => (Math.random() < 0.5 ? 'chest' : 'ghost'));
  } while (kinds.filter((k) => k === 'chest').length < 5 || kinds.filter((k) => k === 'ghost').length < 5);

  tower.innerHTML = '';
  floors = kinds.map((kind, i) => {
    const el = document.createElement('section');
    el.className = 'floor';
    el.innerHTML = `<span class="floor-num">Floor ${i + 1}</span>`;
    const thing = document.createElement('div');
    thing.className = 'thing';
    thing.textContent = kind === 'chest' ? '💰' : '👻';
    el.appendChild(thing);
    tower.appendChild(el);
    return { el, thing, kind, done: false };
  });
  const end = document.createElement('div');
  end.className = 'tower-end';
  end.textContent = 'The bottom of the tower';
  tower.appendChild(end);

  overlay.hidden = true;
  document.body.classList.remove('locked');
  window.scrollTo(0, 0);
  lastY = 0;
  lastT = performance.now();
  render();
}

function render() {
  $('hearts').textContent = '❤️'.repeat(hearts) + '🖤'.repeat(START_HEARTS - hearts);
  $('gold').textContent = `💰 ${gold}`;
  $('floor').textContent = `Floor ${deepest}/${FLOORS}`;
}

function popup(text, cls) {
  const p = document.createElement('div');
  p.className = `popup ${cls}`;
  p.textContent = text;
  popups.appendChild(p);
  setTimeout(() => p.remove(), 900);
}

function resolve(f, fast) {
  f.done = true;
  f.thing.classList.add('done');
  if (f.kind === 'chest') {
    if (fast) {
      popup('Too fast!', 'dodge');
    } else {
      gold += 1;
      popup('+1 gold', 'good');
    }
  } else if (fast) {
    popup('Dodged!', 'dodge');
  } else {
    hearts -= 1;
    popup('-1 ❤️', 'bad');
    wizard.classList.remove('hurt');
    void wizard.offsetWidth; // restart the animation
    wizard.classList.add('hurt');
  }
}

function end(won) {
  over = true;
  $('end-title').textContent = won ? 'You win!' : 'Game over';
  $('end-text').textContent = won
    ? `You reached the bottom with ${gold} gold.`
    : `The ghosts got you on floor ${deepest}.`;
  overlay.hidden = false;
  document.body.classList.add('locked');
}

function tick(now) {
  const y = Math.max(0, window.scrollY);
  const dt = now - lastT;
  if (dt > 0) {
    const raw = Math.abs(y - lastY) / dt;
    speed += (raw - speed) * SMOOTH;
  }
  lastY = y;
  lastT = now;

  const fast = speed >= FAST;
  meterFill.style.width = `${Math.min(100, (speed / METER_MAX) * 100)}%`;
  meterFill.classList.toggle('fast', fast);

  if (!over) {
    // The wizard sits at the middle of the screen. Anything whose middle
    // has scrolled above that line has been passed.
    const line = window.innerHeight / 2;
    for (let i = 0; i < floors.length && !over; i++) {
      const f = floors[i];
      if (f.done) continue;
      const r = f.thing.getBoundingClientRect();
      if (r.top + r.height / 2 > line) break; // floors are in order
      resolve(f, fast);
      deepest = i + 1;
      if (hearts <= 0) end(false);
      else if (deepest === FLOORS) end(true);
    }
    render();
  }

  requestAnimationFrame(tick);
}

overlay.addEventListener('click', newGame);

newGame();
requestAnimationFrame(tick);
