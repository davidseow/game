// Pocket Dungeon: slice 1, one hard-coded room plus swipe movement.

const MAP = [
  '########',
  '#......#',
  '#..##..#',
  '#......#',
  '#.#..#.#',
  '#......#',
  '#......#',
  '########',
];

const player = { x: 1, y: 1 };
let goblin = { x: 5, y: 5, hp: 3 };
const gridEl = document.getElementById('grid');
const msgEl = document.getElementById('msg');

function say(text) {
  msgEl.textContent = text;
}

function isWall(x, y) {
  return MAP[y][x] === '#';
}

function render() {
  const cells = [];
  for (let y = 0; y < MAP.length; y++) {
    for (let x = 0; x < MAP[y].length; x++) {
      let ch = MAP[y][x];
      let cls = ch === '#' ? 'wall' : 'floor';
      if (x === player.x && y === player.y) {
        ch = '@';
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

function move(dx, dy) {
  const nx = player.x + dx;
  const ny = player.y + dy;
  if (isWall(nx, ny)) return;
  if (goblin && nx === goblin.x && ny === goblin.y) {
    goblin.hp -= 1;
    if (goblin.hp > 0) {
      say(`You hit the goblin (${goblin.hp} HP left)`);
    } else {
      goblin = null;
      say('The goblin dies.');
    }
    render();
    return;
  }
  player.x = nx;
  player.y = ny;
  render();
}

// Swipe input: one move per swipe, picked by the dominant axis.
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
  if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_MIN) return;
  if (Math.abs(dx) > Math.abs(dy)) move(Math.sign(dx), 0);
  else move(0, Math.sign(dy));
});

// Keyboard input for desktop testing.
const KEYS = {
  ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
  w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
};
document.addEventListener('keydown', (e) => {
  const dir = KEYS[e.key];
  if (!dir) return;
  e.preventDefault();
  move(dir[0], dir[1]);
});

render();
