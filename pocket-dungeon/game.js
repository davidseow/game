// Pocket Dungeon: random floors with stairs, more goblins each floor, permadeath restart.

const SIZE = 8;
const INNER_WALLS = 8;
const STAIRS_MIN_STEPS = 4;
const GOBLIN_MIN_STEPS = 3;
const FLOORS_PER_GOBLIN = 3; // 1 goblin on floors 1-3, 2 on 4-6, 3 from floor 7
const MAX_GOBLINS = 3;
const STAIRS_HEAL = 3;
const BEST_KEY = 'pocket-dungeon.bestFloor';
const BASE_MAX_HP = 10;
const HP_PERK_FLOOR = 5; // best floor that unlocks the perk
const HP_PERK_BONUS = 2;

let map, player, goblins, dead, floor;
let best = loadBest();
const gridEl = document.getElementById('grid');
const msgEl = document.getElementById('msg');
const hpEl = document.getElementById('hp');

// Best floor lives in localStorage. If storage is blocked (e.g. private
// browsing), the game still works; the best just won't survive a reload.
function loadBest() {
  try {
    return Math.max(1, parseInt(localStorage.getItem(BEST_KEY), 10) || 1);
  } catch {
    return 1;
  }
}

// Returns true if this new best just unlocked the max HP perk.
function saveBest() {
  if (floor <= best) return false;
  const unlocked = best < HP_PERK_FLOOR && floor >= HP_PERK_FLOOR;
  best = floor;
  try {
    localStorage.setItem(BEST_KEY, String(best));
  } catch {
    // ignore: storage unavailable
  }
  return unlocked;
}

function rand(n) {
  return Math.floor(Math.random() * n);
}

function pick(list) {
  return list[rand(list.length)];
}

// Walking distance (no diagonals) from (sx, sy) to every reachable open tile.
function distances(m, sx, sy) {
  const dist = m.map((row) => row.map(() => -1));
  dist[sy][sx] = 0;
  const queue = [[sx, sy]];
  while (queue.length) {
    const [x, y] = queue.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx;
      const ny = y + dy;
      if (m[ny][nx] === '#' || dist[ny][nx] !== -1) continue;
      dist[ny][nx] = dist[y][x] + 1;
      queue.push([nx, ny]);
    }
  }
  return dist;
}

// Build a random floor. Retry until every open tile connects and
// the stairs and goblins can sit far enough from the player.
function newFloor() {
  for (;;) {
    const m = [];
    for (let y = 0; y < SIZE; y++) {
      const row = [];
      for (let x = 0; x < SIZE; x++) {
        const edge = x === 0 || y === 0 || x === SIZE - 1 || y === SIZE - 1;
        row.push(edge ? '#' : '.');
      }
      m.push(row);
    }
    for (let placed = 0; placed < INNER_WALLS;) {
      const x = 1 + rand(SIZE - 2);
      const y = 1 + rand(SIZE - 2);
      if (m[y][x] === '.') { m[y][x] = '#'; placed++; }
    }
    const open = [];
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) if (m[y][x] === '.') open.push({ x, y });
    }
    const start = pick(open);
    const dist = distances(m, start.x, start.y);
    if (open.some((t) => dist[t.y][t.x] === -1)) continue; // walled-off pocket
    const stairsSpots = open.filter((t) => dist[t.y][t.x] >= STAIRS_MIN_STEPS);
    if (!stairsSpots.length) continue;
    const stairs = pick(stairsSpots);
    const goblinSpots = open.filter((t) =>
      dist[t.y][t.x] >= GOBLIN_MIN_STEPS && !(t.x === stairs.x && t.y === stairs.y));
    const count = Math.min(Math.ceil(floor / FLOORS_PER_GOBLIN), MAX_GOBLINS);
    if (goblinSpots.length < count) continue;
    goblins = [];
    for (let i = 0; i < count; i++) {
      const g = goblinSpots.splice(rand(goblinSpots.length), 1)[0];
      goblins.push({ x: g.x, y: g.y, hp: 3 });
    }
    m[stairs.y][stairs.x] = '>';
    map = m;
    player.x = start.x;
    player.y = start.y;
    return;
  }
}

function reset() {
  // Max HP is fixed for the whole run, from the best floor at run start.
  const maxHp = BASE_MAX_HP + (best >= HP_PERK_FLOOR ? HP_PERK_BONUS : 0);
  player = { x: 0, y: 0, hp: maxHp, maxHp };
  floor = 1;
  dead = false;
  newFloor();
  say('');
  render();
}

function say(text) {
  msgEl.textContent = text;
}

function goblinAt(x, y) {
  return goblins.find((g) => g.x === x && g.y === y);
}

function isWall(x, y) {
  return map[y][x] === '#';
}

function render() {
  hpEl.textContent = `HP ${player.hp}/${player.maxHp} · Floor ${floor} · Best ${best}`;
  const cells = [];
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      let ch = map[y][x];
      let cls = ch === '#' ? 'wall' : ch === '>' ? 'stairs' : 'floor';
      if (x === player.x && y === player.y) {
        ch = dead ? '%' : '@';
        cls = 'player';
      } else if (goblinAt(x, y)) {
        ch = 'g';
        cls = 'goblin';
      }
      cells.push(`<div class="cell ${cls}">${ch}</div>`);
    }
  }
  gridEl.innerHTML = cells.join('');
}

// Player turn. Returns a message, or null if no turn was used (bumped a wall).
function playerAct(dx, dy) {
  if (dx === 0 && dy === 0) return 'You wait.';
  const nx = player.x + dx;
  const ny = player.y + dy;
  if (isWall(nx, ny)) return null;
  const target = goblinAt(nx, ny);
  if (target) {
    target.hp -= 1;
    if (target.hp > 0) return `You hit the goblin (${target.hp} HP left).`;
    goblins = goblins.filter((g) => g !== target);
    return 'The goblin dies.';
  }
  player.x = nx;
  player.y = ny;
  return '';
}

// Goblins' turn, one at a time: each hits if next to the player (no diagonals),
// else steps toward them. Goblins never share a tile.
function goblinsAct() {
  let hits = 0;
  for (const g of goblins) {
    const dx = player.x - g.x;
    const dy = player.y - g.y;
    if (Math.abs(dx) + Math.abs(dy) === 1) {
      player.hp -= 1;
      hits++;
      continue;
    }
    // Try the longer axis first, then the other one.
    const steps = Math.abs(dx) >= Math.abs(dy)
      ? [[Math.sign(dx), 0], [0, Math.sign(dy)]]
      : [[0, Math.sign(dy)], [Math.sign(dx), 0]];
    for (const [sx, sy] of steps) {
      if (sx === 0 && sy === 0) continue;
      const nx = g.x + sx;
      const ny = g.y + sy;
      if (isWall(nx, ny) || (nx === player.x && ny === player.y) || goblinAt(nx, ny)) continue;
      g.x = nx;
      g.y = ny;
      break;
    }
  }
  if (hits === 0) return '';
  if (hits === 1) return 'The goblin hits you.';
  return `${hits} goblins hit you (−${hits}).`;
}

function turn(dx, dy) {
  if (dead) return;
  const mine = playerAct(dx, dy);
  if (mine === null) return;
  if (map[player.y][player.x] === '>') {
    floor++;
    const unlocked = saveBest();
    const healed = Math.min(STAIRS_HEAL, player.maxHp - player.hp);
    player.hp += healed;
    newFloor();
    say(`You go down to Floor ${floor}.` + (healed ? ` (+${healed} HP)` : '')
      + (unlocked ? ` Perk unlocked: +${HP_PERK_BONUS} max HP from your next run!` : ''));
    render();
    return;
  }
  const theirs = goblinsAct();
  if (player.hp <= 0) {
    player.hp = 0;
    dead = true;
    say('You died. Tap to restart.');
  } else {
    say([mine, theirs].filter(Boolean).join(' '));
  }
  render();
}

function tap() {
  if (dead) reset();
  else turn(0, 0);
}

// Touch input: a swipe moves one tile, a tap waits (or restarts when dead).
const SWIPE_MIN = 24; // px
let start = null;

document.addEventListener('touchstart', (e) => {
  const t = e.changedTouches[0];
  start = { x: t.clientX, y: t.clientY };
}, { passive: true });

// Non-passive so preventDefault stops scroll and pull-to-refresh.
document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

document.addEventListener('touchend', (e) => {
  if (!start) return;
  const t = e.changedTouches[0];
  const dx = t.clientX - start.x;
  const dy = t.clientY - start.y;
  start = null;
  e.preventDefault(); // stop the synthetic click and double-tap zoom
  if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_MIN) tap();
  else if (Math.abs(dx) > Math.abs(dy)) turn(Math.sign(dx), 0);
  else turn(0, Math.sign(dy));
}, { passive: false });

// Keyboard input for desktop testing. Space waits or restarts.
const KEYS = {
  ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
  w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
};
document.addEventListener('keydown', (e) => {
  if (e.key === ' ') {
    e.preventDefault();
    tap();
    return;
  }
  const dir = KEYS[e.key];
  if (!dir) return;
  e.preventDefault();
  turn(dir[0], dir[1]);
});

reset();
