// Pocket Dungeon: random floors with stairs, more goblins each floor, permadeath restart,
// and relics you find and keep across runs.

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
const RELICS_KEY = 'pocket-dungeon.relics';
const EAR_KILLS_KEY = 'pocket-dungeon.earKills';
const EAR_KILLS_PER_HP = 10;
const EAR_MAX_BONUS = 5;
const RELIC_SLOTS = 2;
const RELIC_CHANCE = 1 / 3; // chance a floor has a relic on it
const SHIELD_BLOCK_CHANCE = 0.25;
const RELICS = {
  fang: { ch: 'f', name: 'Fang', desc: 'heal 1 HP per kill' },
  shield: { ch: 's', name: 'Iron Shield', desc: 'blocks 1 in 4 goblin hits' },
  pick: { ch: 'p', name: "Miner's Pick", desc: 'bump an inner wall twice to break it' },
  ear: { ch: 'e', name: 'Goblin Ear', desc: '+1 max HP per 10 kills, lost if dropped' },
};

let map, player, goblins, items, dead, floor;
let best = loadBest();
let relics = loadRelics(); // carried relic ids per slot, or null
let earKills = loadEarKills(); // kills while carrying the Goblin Ear
let cracks; // set of "x,y" walls cracked by the Pick on this floor
const gridEl = document.getElementById('grid');
const gfx = gridEl.getContext('2d');

// Animation: units glide from (fx, fy) to (x, y) after each turn, flash white
// when hurt, and bob 1px when idle. Reduce Motion turns off glide and bob.
const SLIDE_MS = 100;
const FLASH_MS = 130;
const BOB_MS = 450; // time per bob step
const reduceMotion = window.matchMedia
  && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let animStart = 0;
const msgEl = document.getElementById('msg');
const hpEl = document.getElementById('hp');
const relicsEl = document.getElementById('relics');
const soundEl = document.getElementById('sound');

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

// Carried relics live in localStorage, kept through death until dropped.
function loadRelics() {
  try {
    const saved = JSON.parse(localStorage.getItem(RELICS_KEY));
    if (Array.isArray(saved)) {
      return Array.from({ length: RELIC_SLOTS }, (_, i) => (RELICS[saved[i]] ? saved[i] : null));
    }
  } catch {
    // fall through: storage unavailable or bad data
  }
  return Array(RELIC_SLOTS).fill(null);
}

function saveRelics() {
  try {
    localStorage.setItem(RELICS_KEY, JSON.stringify(relics));
  } catch {
    // ignore: storage unavailable
  }
}

function loadEarKills() {
  try {
    return Math.max(0, parseInt(localStorage.getItem(EAR_KILLS_KEY), 10) || 0);
  } catch {
    return 0;
  }
}

function saveEarKills() {
  try {
    localStorage.setItem(EAR_KILLS_KEY, String(earKills));
  } catch {
    // ignore: storage unavailable
  }
}

function earBonus() {
  return has('ear') ? Math.min(EAR_MAX_BONUS, Math.floor(earKills / EAR_KILLS_PER_HP)) : 0;
}

function maxHp() {
  return player.baseMax + earBonus();
}

// Called after a relic leaves the slots: losing the Ear resets its growth.
function afterRelicLost(id) {
  if (id === 'ear' && !has('ear')) {
    earKills = 0;
    saveEarKills();
  }
  player.hp = Math.min(player.hp, maxHp());
}

function has(id) {
  return relics.includes(id);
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
    items = [];
    cracks = new Set();
    if (Math.random() < RELIC_CHANCE) {
      const spots = open.filter((t) => t !== start && t !== stairs && !goblinAt(t.x, t.y));
      const r = pick(spots);
      items.push({ x: r.x, y: r.y, id: pick(Object.keys(RELICS)) });
    }
    m[stairs.y][stairs.x] = '>';
    map = m;
    player.x = start.x;
    player.y = start.y;
    snapAll();
    return;
  }
}

function reset() {
  // Max HP is fixed for the whole run, from the best floor at run start.
  const baseMax = BASE_MAX_HP + (best >= HP_PERK_FLOOR ? HP_PERK_BONUS : 0);
  player = { x: 0, y: 0, hp: 0, baseMax };
  player.hp = maxHp();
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

function itemAt(x, y) {
  return items.find((it) => it.x === x && it.y === y);
}

function isWall(x, y) {
  return map[y][x] === '#';
}

// Finish any glide in progress: every unit now starts from where it stands.
function snapAll() {
  for (const u of [player, ...goblins]) {
    u.fx = u.x;
    u.fy = u.y;
  }
  animStart = performance.now();
}

function flash(unit) {
  unit.flashUntil = performance.now() + FLASH_MS;
}

// Pixel position of a unit right now, including glide and bob.
function unitPixel(u, now, phase) {
  const t = reduceMotion ? 1 : Math.min(1, (now - animStart) / SLIDE_MS);
  const ease = 1 - (1 - t) * (1 - t);
  const px = (u.fx + (u.x - u.fx) * ease) * Sprites.TILE;
  let py = (u.fy + (u.y - u.fy) * ease) * Sprites.TILE;
  if (!reduceMotion && t === 1 && Math.floor(now / BOB_MS + phase) % 2) py -= 1;
  return [Math.round(px), Math.round(py)];
}

function drawMap(now) {
  gfx.clearRect(0, 0, gridEl.width, gridEl.height);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      if (map[y][x] === '#') {
        Sprites.draw(gfx, 'wall', x, y);
        if (cracks.has(`${x},${y}`)) Sprites.draw(gfx, 'crack', x, y);
        continue;
      }
      Sprites.draw(gfx, 'floor', x, y);
      if (map[y][x] === '>') Sprites.draw(gfx, 'stairs', x, y);
      const it = itemAt(x, y);
      if (it) Sprites.draw(gfx, it.id, x, y);
    }
  }
  goblins.forEach((g, i) => {
    const [px, py] = unitPixel(g, now, i * 0.5 + 0.5);
    Sprites.drawAt(gfx, 'goblin', px, py, now < (g.flashUntil || 0));
  });
  if (dead) {
    Sprites.draw(gfx, 'dead', player.x, player.y);
  } else {
    const [px, py] = unitPixel(player, now, 0);
    Sprites.drawAt(gfx, 'player', px, py, now < (player.flashUntil || 0));
  }
}

function frame(now) {
  drawMap(now);
  requestAnimationFrame(frame);
}

function render() {
  hpEl.textContent = `HP ${player.hp}/${maxHp()} · Floor ${floor} · Best ${best}`;
  drawMap(performance.now());
  relicsEl.innerHTML = relics.map((id, i) => (id
    ? `<button class="slot" data-slot="${i}"><img class="slot-icon" src="${Sprites.url(id)}" alt=""> ${slotLabel(id)}</button>`
    : `<button class="slot empty" data-slot="${i}">empty</button>`)).join('');
}

function slotLabel(id) {
  if (id !== 'ear') return RELICS[id].name;
  const bonus = earBonus();
  const progress = bonus >= EAR_MAX_BONUS ? 'max' : `${earKills % EAR_KILLS_PER_HP}/${EAR_KILLS_PER_HP}`;
  return `Ear +${bonus} (${progress})`;
}

// Step onto a relic: take it if a slot is free.
function pickUp() {
  const it = itemAt(player.x, player.y);
  if (!it) return '';
  const free = relics.indexOf(null);
  if (free === -1) return 'Slots full: tap a relic to swap it.';
  relics[free] = it.id;
  Sound.play('pickup');
  items = items.filter((o) => o !== it);
  saveRelics();
  return `You pick up the ${RELICS[it.id].name}: ${RELICS[it.id].desc}.`;
}

// Tap a slot: drop that relic on your tile (no turn used). If a relic is
// already there, swap the two. A relic left behind is gone with the floor.
function dropSlot(i) {
  if (dead || !relics[i]) return;
  const id = relics[i];
  const under = itemAt(player.x, player.y);
  if (under) {
    relics[i] = under.id;
    under.id = id;
    afterRelicLost(id);
    Sound.play('pickup');
    say(`You swap the ${RELICS[id].name} for the ${RELICS[relics[i]].name}: ${RELICS[relics[i]].desc}.`);
  } else {
    relics[i] = null;
    items.push({ x: player.x, y: player.y, id });
    afterRelicLost(id);
    Sound.play('drop');
    say(`You drop the ${RELICS[id].name}.`);
  }
  saveRelics();
  render();
}

function isOuterWall(x, y) {
  return x === 0 || y === 0 || x === SIZE - 1 || y === SIZE - 1;
}

// Bump a wall with the Pick: first bump cracks it, second breaks it.
function dig(x, y) {
  const key = `${x},${y}`;
  if (!cracks.has(key)) {
    cracks.add(key);
    Sound.play('crack');
    return 'You crack the wall.';
  }
  cracks.delete(key);
  map[y][x] = '.';
  Sound.play('crumble');
  return 'The wall crumbles.';
}

// A goblin died: count it for the Ear, then apply healing relics.
function onKill() {
  Sound.play('kill');
  const parts = ['The goblin dies.'];
  if (has('ear')) {
    const before = earBonus();
    earKills++;
    saveEarKills();
    if (earBonus() > before) {
      player.hp += 1;
      Sound.play('grow');
      parts.push(`Your Ear grows: +1 max HP!`);
    }
  }
  if (has('fang') && player.hp < maxHp()) {
    player.hp += 1;
    parts.push('Your Fang heals you (+1 HP).');
  }
  return parts.join(' ');
}

// Player turn. Returns a message, or null if no turn was used (bumped a wall).
function playerAct(dx, dy) {
  if (dx === 0 && dy === 0) return 'You wait.';
  const nx = player.x + dx;
  const ny = player.y + dy;
  if (isWall(nx, ny)) {
    if (has('pick') && !isOuterWall(nx, ny)) return dig(nx, ny);
    return null;
  }
  const target = goblinAt(nx, ny);
  if (target) {
    target.hp -= 1;
    flash(target);
    Sound.play('hit');
    if (target.hp > 0) return `You hit the goblin (${target.hp} HP left).`;
    goblins = goblins.filter((g) => g !== target);
    return onKill();
  }
  player.x = nx;
  player.y = ny;
  if (!itemAt(nx, ny)) Sound.play('step');
  return pickUp();
}

// Goblins' turn, one at a time: each hits if next to the player (no diagonals),
// else steps toward them. Goblins never share a tile.
function goblinsAct() {
  let hits = 0;
  let blocks = 0;
  for (const g of goblins) {
    const dx = player.x - g.x;
    const dy = player.y - g.y;
    if (Math.abs(dx) + Math.abs(dy) === 1) {
      if (has('shield') && Math.random() < SHIELD_BLOCK_CHANCE) {
        blocks++;
      } else {
        player.hp -= 1;
        flash(player);
        hits++;
      }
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
  if (blocks) Sound.play('block');
  if (hits) Sound.play('hurt');
  const parts = [];
  if (blocks) parts.push(blocks === 1 ? 'Your shield blocks.' : `Your shield blocks ${blocks} hits.`);
  if (hits === 1) parts.push('The goblin hits you.');
  else if (hits > 1) parts.push(`${hits} goblins hit you (−${hits}).`);
  return parts.join(' ');
}

function turn(dx, dy) {
  if (dead) return;
  snapAll();
  const mine = playerAct(dx, dy);
  if (mine === null) return;
  if (map[player.y][player.x] === '>') {
    floor++;
    const unlocked = saveBest();
    const healed = Math.min(STAIRS_HEAL, maxHp() - player.hp);
    player.hp += healed;
    newFloor();
    Sound.play('stairs');
    say(`You go down to Floor ${floor}.` + (healed ? ` (+${healed} HP)` : '')
      + (unlocked ? ` Perk unlocked: +${HP_PERK_BONUS} max HP from your next run!` : ''));
    render();
    return;
  }
  const theirs = goblinsAct();
  if (player.hp <= 0) {
    player.hp = 0;
    dead = true;
    Sound.play('death');
    say('You died. Tap to restart.');
  } else {
    say([mine, theirs].filter(Boolean).join(' '));
  }
  render();
}

function renderSoundButton() {
  soundEl.textContent = Sound.isOn() ? 'Sound: on' : 'Sound: off';
}

function toggleSound() {
  Sound.toggle();
  renderSoundButton();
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
  const isTap = Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_MIN;
  if (isTap && e.target.closest && e.target.closest('#sound')) {
    toggleSound(); // no turn used
    return;
  }
  Sound.unlock(); // phones allow audio only from a user gesture
  const slot = e.target.closest && e.target.closest('.slot');
  if (isTap && slot) dropSlot(Number(slot.dataset.slot));
  else if (isTap) tap();
  else if (Math.abs(dx) > Math.abs(dy)) turn(Math.sign(dx), 0);
  else turn(0, Math.sign(dy));
}, { passive: false });

// Keyboard input for desktop testing. Space waits or restarts.
const KEYS = {
  ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
  w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
};
document.addEventListener('keydown', (e) => {
  if (e.key === 'm') {
    toggleSound();
    return;
  }
  Sound.unlock();
  if (e.key === ' ') {
    e.preventDefault();
    tap();
    return;
  }
  if (e.key === '1' || e.key === '2') {
    dropSlot(Number(e.key) - 1);
    return;
  }
  const dir = KEYS[e.key];
  if (!dir) return;
  e.preventDefault();
  turn(dir[0], dir[1]);
});

renderSoundButton();
reset();
requestAnimationFrame(frame);
