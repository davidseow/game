// Dough or Die: circle your finger to spin dough, lift to fling it.

const MAX_LOOPS = 5;        // one more than this and the dough tears
const ENEMY_HP = 10;
const START_HEARTS = 3;
const ATTACK_EVERY = 4000;  // ms between enemy hits

const $ = (id) => document.getElementById(id);
const pad = $('pad');
const pizza = $('pizza');
const loopsEl = $('loops');
const enemy = $('enemy');
const knight = $('knight');
const overlay = $('overlay');

let hearts, enemyHp, over, nextAttack;
let spinning = false, torn = false, swept = 0, lastAngle = 0;

function newGame() {
  hearts = START_HEARTS;
  enemyHp = ENEMY_HP;
  over = false;
  nextAttack = performance.now() + ATTACK_EVERY;
  resetDough();
  overlay.hidden = true;
  render();
}

function render() {
  $('hearts').textContent = '❤️'.repeat(hearts) + '🖤'.repeat(START_HEARTS - hearts);
  $('enemy-hp').style.width = `${(enemyHp / ENEMY_HP) * 100}%`;
  $('enemy-hp-text').textContent = `${enemyHp}/${ENEMY_HP} HP`;
}

function loops() {
  return Math.floor(Math.abs(swept) / (2 * Math.PI));
}

function renderDough() {
  const n = loops();
  const partial = Math.abs(swept) / (2 * Math.PI);
  pizza.classList.toggle('empty', partial === 0);
  pizza.style.transform = `scale(${1 + Math.min(partial, MAX_LOOPS + 1) * 0.35}) rotate(${swept}rad)`;
  if (partial === 0) {
    loopsEl.textContent = 'Draw circles';
  } else {
    loopsEl.textContent = `Spin ${n}/${MAX_LOOPS}`;
  }
  loopsEl.classList.toggle('danger', n === MAX_LOOPS);
}

function resetDough() {
  swept = 0;
  renderDough();
}

function popup(text, cls, el) {
  const r = el.getBoundingClientRect();
  const p = document.createElement('div');
  p.className = `popup ${cls}`;
  p.style.top = `${r.top}px`;
  p.textContent = text;
  $('popups').appendChild(p);
  setTimeout(() => p.remove(), 900);
}

function replay(el, cls) {
  el.classList.remove(cls);
  void el.offsetWidth; // restart the animation
  el.classList.add(cls);
}

function angleAt(e) {
  const r = pad.getBoundingClientRect();
  return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
}

pad.addEventListener('pointerdown', (e) => {
  if (over) return;
  pad.setPointerCapture(e.pointerId);
  spinning = true;
  torn = false;
  lastAngle = angleAt(e);
  resetDough();
});

pad.addEventListener('pointermove', (e) => {
  if (!spinning || torn || over) return;
  const a = angleAt(e);
  let d = a - lastAngle;
  if (d > Math.PI) d -= 2 * Math.PI;
  if (d < -Math.PI) d += 2 * Math.PI;
  lastAngle = a;
  swept += d;
  if (loops() > MAX_LOOPS) {
    torn = true;
    resetDough();
    loopsEl.textContent = 'Torn! Lift and try again';
    popup('Torn!', 'torn', pizza);
    return;
  }
  renderDough();
});

function release() {
  if (!spinning) return;
  spinning = false;
  if (over || torn) { torn = false; resetDough(); return; }
  const dmg = loops();
  if (dmg > 0) fling(dmg);
  resetDough();
}
pad.addEventListener('pointerup', release);
pad.addEventListener('pointercancel', release);

function fling(dmg) {
  const from = pizza.getBoundingClientRect();
  const to = enemy.getBoundingClientRect();
  const size = 32 * (1 + dmg * 0.35);
  const shot = document.createElement('div');
  shot.className = 'flying';
  shot.textContent = '🍕';
  shot.style.fontSize = `${size}px`;
  shot.style.left = `${from.left + from.width / 2 - size / 2}px`;
  shot.style.top = `${from.top + from.height / 2 - size / 2}px`;
  document.body.appendChild(shot);
  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  shot.animate(
    [{ transform: 'translate(0,0) rotate(0)' }, { transform: `translate(${dx}px, ${dy}px) rotate(720deg)` }],
    { duration: 350, easing: 'ease-in' }
  ).onfinish = () => {
    shot.remove();
    if (over) return;
    enemyHp = Math.max(0, enemyHp - dmg);
    replay(enemy, 'hit');
    popup(`-${dmg}`, 'good', enemy);
    render();
    if (enemyHp === 0) end(true);
  };
}

function end(won) {
  over = true;
  spinning = false;
  resetDough();
  $('end-title').textContent = won ? 'You win! 🍕' : 'Game over';
  overlay.hidden = false;
}

function tick(now) {
  if (!over) {
    const left = nextAttack - now;
    $('windup').style.width = `${(1 - left / ATTACK_EVERY) * 100}%`;
    if (left <= 0) {
      nextAttack = now + ATTACK_EVERY;
      hearts -= 1;
      replay(enemy, 'attack');
      replay(knight, 'hurt');
      popup('-1 ❤️', 'bad', knight);
      render();
      if (hearts <= 0) end(false);
    }
  }
  requestAnimationFrame(tick);
}

overlay.addEventListener('click', newGame);

newGame();
requestAnimationFrame(tick);
