// Pocket Dungeon: random floors with stairs, a goblin per floor, permadeath restart.

const SIZE = 8;
const INNER_WALLS = 8;
const STAIRS_MIN_STEPS = 4;
const GOBLIN_MIN_STEPS = 3;
const PLAYER_MAX_HP = 10;

let map, player, goblin, dead, floor;
const gridEl = document.getElementById('grid');
const msgEl = document.getElementById('msg');
const hpEl = document.getElementById('hp');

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
// the stairs and goblin can sit far enough from the player.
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
    if (!goblinSpots.length) continue;
    const g = pick(goblinSpots);
    m[stairs.y][stairs.x] = '>';
    map = m;
    player.x = start.x;
    player.y = start.y;
    goblin = { x: g.x, y: g.y, hp: 3 };
    return;
  }
}

function reset() {
  player = { x: 0, y: 0, hp: PLAYER_MAX_HP };
  floor = 1;
  dead = false;
  newFloor();
  say('');
  render();
}

function say(text) {
  msgEl.textContent = text;
}

function isWall(x, y) {
  return map[y][x] === '#';
}

function render() {
  hpEl.textContent = `HP ${player.hp}/${PLAYER_MAX_HP} · Floor ${floor}`;
  const cells = [];
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      let ch = map[y][x];
      let cls = ch === '#' ? 'wall' : ch === '>' ? 'stairs' : 'floor';
      if (x === player.x && y === player.y) {
        ch = dead ? '%' : '@';
        cls = 'player';
      } else if (goblin && x === goblin.x && y === goblin.y) {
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
  if (goblin && nx === goblin.x && ny === goblin.y) {
    goblin.hp -= 1;
    if (goblin.hp > 0) return `You hit the goblin (${goblin.hp} HP left).`;
    goblin = null;
    return 'The goblin dies.';
  }
  player.x = nx;
  player.y = ny;
  return '';
}

// Goblin turn: hit if next to the player (no diagonals), else step toward them.
function goblinAct() {
  if (!goblin) return '';
  const dx = player.x - goblin.x;
  const dy = player.y - goblin.y;
  if (Math.abs(dx) + Math.abs(dy) === 1) {
    player.hp -= 1;
    return 'The goblin hits you.';
  }
  // Try the longer axis first, then the other one.
  const steps = Math.abs(dx) >= Math.abs(dy)
    ? [[Math.sign(dx), 0], [0, Math.sign(dy)]]
    : [[0, Math.sign(dy)], [Math.sign(dx), 0]];
  for (const [sx, sy] of steps) {
    if (sx === 0 && sy === 0) continue;
    const nx = goblin.x + sx;
    const ny = goblin.y + sy;
    if (isWall(nx, ny) || (nx === player.x && ny === player.y)) continue;
    goblin.x = nx;
    goblin.y = ny;
    break;
  }
  return '';
}

function turn(dx, dy) {
  if (dead) return;
  const mine = playerAct(dx, dy);
  if (mine === null) return;
  if (map[player.y][player.x] === '>') {
    floor++;
    newFloor();
    say(`You go down to Floor ${floor}.`);
    render();
    return;
  }
  const theirs = goblinAct();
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
