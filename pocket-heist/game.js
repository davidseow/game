// Pocket Dungeon: random floors with stairs, more goblins each floor, permadeath restart,
// relics you find and keep across runs, and a Daily run that is the same for everyone.

// Endless maps grow with the block. The Daily always uses the first one.
// `car` is the fewest steps from the start to the getaway car. `bag` is the cash
// bag: what it pays, and how many extra steps fetching it should cost.
const GRIDS = [
  { from: 1, size: 8, walls: 8, car: 4, cops: 1 },
  { from: 4, size: 10, walls: 14, car: 7, cops: 3, bag: { cash: 300, detour: 6 } },
  { from: 7, size: 12, walls: 22, car: 10, cops: 4, bag: { cash: 500, detour: 8 } },
];
const MAX_COPS = 4; // Endless, with the extra cop at 3 stars
const GOBLIN_MIN_STEPS = 3;
const FLOORS_PER_GOBLIN = 3; // Daily: 1 goblin on floors 1-3, 2 on 4-6, 3 from floor 7
const MAX_GOBLINS = 3; // Daily, before its weekday rule
// Wanted stars: +1 per KO, -1 for a block cleared with no KOs. At
// STARS_FOR_COP or more, the next block gets +1 cop (never past MAX_COPS, or MAX_GOBLINS in the Daily).
const MAX_STARS = 5;
const STARS_FOR_COP = 3;
const STAIRS_HEAL = 3;
const BEST_KEY = 'pocket-heist.bestFloor';
const BEST_CASH_KEY = 'pocket-heist.bestCash'; // most cash banked in one Endless run
const BASE_MAX_HP = 10;
const HP_PERK_BONUS = 2;
const BIG_CAR_HEAL = 4;
// Cash (Endless): each KO pays CASH_PER_STAR × wanted stars. It's at risk until
// you reach the getaway car, and lost if you're busted first.
const CASH_PER_STAR = 100;
// Street cred: Endless perks unlocked by your best block, applied from the next
// run. `short` is the bust card's "next unlock" text. Daily gets none.
const UNLOCKS = [
  { block: 5, id: 'hp', desc: `+${HP_PERK_BONUS} max HP`, short: 'MORE HP' },
  { block: 8, id: 'starter', desc: 'a free piece of loot at the start of every run', short: 'FREE STARTER LOOT' },
  { block: 11, id: 'carHeal', desc: `getaway cars heal ${BIG_CAR_HEAL} HP`, short: 'BIGGER CAR HEAL' },
  { block: 14, id: 'slot3', desc: 'a 3rd loot slot', short: '3RD LOOT SLOT' },
  { block: 18, id: 'gold', desc: 'a gold cap', short: 'GOLD CAP' },
];
// ?best=12 pretends your best is 12 for unlocks only (testing; never saved).
const TEST_BEST = parseInt(new URLSearchParams(location.search).get('best'), 10) || 0;
// ?block=N starts Endless at block N, for testing: saves no bests or loot, sends no events.
const TEST_BLOCK = Math.max(0, parseInt(new URLSearchParams(location.search).get('block'), 10) || 0);
const RELICS_KEY = 'pocket-heist.relics';
const EAR_KILLS_KEY = 'pocket-heist.earKills';
const EAR_KILLS_PER_HP = 10;
const EAR_MAX_BONUS = 5;
const RELIC_SLOTS = 2;
const RELIC_CHANCE = 1 / 3; // chance a floor has a relic on it
const SHIELD_BLOCK_CHANCE = 0.25;
const STUN_IMMUNE_TURNS = 2; // after a stun wears off, no new stun for this many goblin turns
const STUCK_TURNS = 3; // day cop blocked this many turns in a row finds a way round
const STUN_STARS_MS = 700; // how long the yellow stun stars show after a slam

// Daily rules: one twist per weekday (0 = Sunday). Endless uses NO_RULE.
const NO_RULE = { name: '', desc: '' };
const DAILY_RULES = [
  { name: 'Shove-it Sunday', desc: 'cop sandwiches deal +2', crunch: 2 },
  { name: 'Manhunt Monday', desc: '+1 mall cop on every block', extraGoblins: 1 },
  { name: 'Yard Sale Tuesday', desc: 'loot on every block', relicEveryFloor: true },
  { name: 'Parking Lot Wednesday', desc: 'no inner walls', noInnerWalls: true },
  { name: 'Double-shift Thursday', desc: 'mall cops have 4 HP, you have 14 (energy drinks)', goblinHp: 4, playerHp: 14 },
  { name: 'Gator Friday', desc: 'everyone starts with a Gator Tooth', startRelics: ['fang'] },
  { name: 'Slam Saturday', desc: 'wall stuns last 2 turns', stunTurns: 2 },
];
const DAILY_KEY = 'pocket-heist.daily'; // today's daily result: { date, floor, kills, turns, done }
const RELICS = {
  fang: { ch: 'f', name: 'Gator Tooth', short: 'Tooth', desc: 'heal 1 HP per KO' },
  shield: { ch: 's', name: 'Pool Noodle', short: 'Noodle', desc: 'blocks 1 in 4 taser hits' },
  pick: { ch: 'p', name: 'Lawn Flamingo', short: 'Flamingo', desc: 'bump an inner wall twice to smash through' },
  ear: { ch: 'e', name: 'Clip-on Mustache', desc: '+1 max HP per 10 KOs, lost if dropped' },
};

let map, player, goblins, items, dead, floor;
let bag = null; // this block's cash bag: { x, y, cash }, or null
// Birthday surprise for one friend: ?for=den on the URL.
const FOR_DEN = (new URLSearchParams(location.search).get('for') || '').toLowerCase() === 'den';
const bdayEl = document.getElementById('bday');

// Analytics: a no-op if the GA tag is blocked or offline. Every event carries
// APP_VERSION, so a slice can be compared with the one before. Bump it each slice,
// along with the ?v= on the script and CSS links in index.html (stops stale caches).
const APP_VERSION = 'heist-25';
const RUNS_KEY = 'pocket-heist.runs'; // runs started on this phone, both modes
// Vibrate the phone (Android; iPhones ignore it). Muted along with sound.
function buzz(pattern) {
  if (Sound.isOn() && navigator.vibrate) navigator.vibrate(pattern);
}

function track(name, params) {
  if (TEST_BLOCK) return;
  if (typeof gtag === 'function') gtag('event', name, { ...params, game: 'gator-grab-auto', app_version: APP_VERSION });
}

// Counts this run and returns its number (1 = first run on this phone).
function nextRunIndex() {
  if (TEST_BLOCK) return 0;
  try {
    const n = (parseInt(localStorage.getItem(RUNS_KEY), 10) || 0) + 1;
    localStorage.setItem(RUNS_KEY, String(n));
    return n;
  } catch {
    return 0; // storage unavailable
  }
}
// iPhone/iPad (iPadOS reports as a Mac with touch): Add to Home Screen is under Share.
const IS_IOS = /iPhone|iPad|iPod/.test(navigator.userAgent)
  || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
// Opened from a Home Screen icon (full screen) or in the browser.
const FROM_HOME = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)
  || navigator.standalone === true;
if (typeof gtag === 'function') {
  gtag('set', 'user_properties', { is_den: FOR_DEN ? 'yes' : 'no', launch: FROM_HOME ? 'home_screen' : 'browser' });
}
let runStartedAt = 0; // ms, for run_end's run time
let teased = false; // night tease shown this visit
let bestAtStart = 1; // Endless best when this run began, for run_end's new_best
let bestCash = loadBestCash();

let best = loadBest();
let hiddenRelics = []; // saved loot beyond the slots you have (see fitSlots)
let relics = loadRelics(); // carried relic ids per slot, or null
let earKills = loadEarKills(); // kills while carrying the Goblin Ear
let cracks; // set of "x,y" walls cracked by the Pick on this floor

// Modes: 'endless' (normal, saves Best/relics) or 'daily' (seeded, clean start,
// saves nothing but today's result). Each mode's run is kept while you switch.
let mode = 'endless';
const stashed = { endless: null, daily: null };
let floorRandom = Math.random; // map layout, goblins, relics
let dailyRule = NO_RULE; // fixed when the daily starts

// Night: 7pm to 6am on the phone's clock, Endless only, checked as each block
// loads. ?time=night or ?time=day on the URL forces it for testing.
const NIGHT_FROM = 19;
const NIGHT_UNTIL = 6;
const TIME_OVERRIDE = new URLSearchParams(location.search).get('time');
let night = false;

function isNightNow() {
  if (TIME_OVERRIDE === 'night') return true;
  if (TIME_OVERRIDE === 'day') return false;
  const h = new Date().getHours();
  return h >= NIGHT_FROM || h < NIGHT_UNTIL;
}

function rule() {
  return mode === 'daily' ? dailyRule : NO_RULE;
}

// The rule for a date key like "2026-11-29", by its weekday.
function ruleFor(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  return DAILY_RULES[new Date(y, m - 1, d).getDay()];
}
let combatRandom = Math.random; // shield blocks
const gridEl = document.getElementById('grid');
const topbarEl = document.getElementById('topbar');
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
const cashEl = document.getElementById('cash');
const relicsEl = document.getElementById('relics');
const soundEl = document.getElementById('sound');
const modesEl = document.getElementById('modes');
const ruleEl = document.getElementById('rule');
const cardEl = document.getElementById('card');
const cardImg = document.getElementById('card-img');
const cardMsg = document.getElementById('card-msg');
const cardCloseEl = document.getElementById('card-close');
const BUST_CARD_MS = 600; // let the chalk outline show before the card
let cardCanvas = null;
let cardRecord = null;

// Best floor lives in localStorage. If storage is blocked (e.g. private
// browsing), the game still works; the best just won't survive a reload.
function loadBest() {
  try {
    return Math.max(1, parseInt(localStorage.getItem(BEST_KEY), 10) || 1);
  } catch {
    return 1;
  }
}

function loadBestCash() {
  try {
    return parseInt(localStorage.getItem(BEST_CASH_KEY), 10) || 0;
  } catch {
    return 0;
  }
}

// At an Endless bust: keep the banked cash if it's a record. Returns
// { best, newBest }, where best is the record before this run.
function saveBestCash(cash) {
  const result = { best: bestCash, newBest: cash > bestCash };
  if (result.newBest && !TEST_BLOCK) {
    bestCash = cash;
    try {
      localStorage.setItem(BEST_CASH_KEY, String(cash));
    } catch {
      // ignore: storage unavailable
    }
  }
  return result;
}

// The best that unlocks count from (the ?best= test value wins).
function perkBest() {
  return TEST_BEST || best;
}

// Florida Man's look: the gold cap once earned (Endless only).
function playerSprite() {
  return hasUnlock('gold') ? 'playerGold' : 'player';
}

function hasUnlock(id) {
  return mode === 'endless' && perkBest() >= UNLOCKS.find((u) => u.id === id).block;
}

// The next unlock still to earn, or undefined when all are earned.
function nextUnlock() {
  return UNLOCKS.find((u) => u.block > perkBest());
}

// Saves a new Endless best. Returns the unlocks it just earned (maybe none).
function saveBest() {
  if (TEST_BLOCK || mode !== 'endless' || floor <= best) return [];
  const unlocked = UNLOCKS.filter((u) => perkBest() < u.block && floor >= u.block);
  best = floor;
  try {
    localStorage.setItem(BEST_KEY, String(best));
  } catch {
    // ignore: storage unavailable
  }
  return unlocked;
}

// Endless loot slots: 3 once your best earns it, else 2. (Daily is always 2.)
function slotCount() {
  return perkBest() >= UNLOCKS.find((u) => u.id === 'slot3').block ? 3 : 2;
}

// Carried relics live in localStorage, kept through death until dropped.
// Loot saved beyond the current slot count is kept aside in hiddenRelics.
function loadRelics() {
  let saved = [];
  try {
    const s = JSON.parse(localStorage.getItem(RELICS_KEY));
    if (Array.isArray(s)) saved = s.map((id) => (RELICS[id] ? id : null));
  } catch {
    // fall through: storage unavailable or bad data
  }
  return fitSlots(saved);
}

// Spread loot over slotCount() slots; anything past them goes to hiddenRelics.
function fitSlots(list) {
  const n = slotCount();
  hiddenRelics = list.slice(n).filter(Boolean);
  return Array.from({ length: n }, (_, i) => list[i] || null);
}

function saveRelics() {
  if (TEST_BLOCK || mode !== 'endless') return;
  try {
    localStorage.setItem(RELICS_KEY, JSON.stringify([...relics, ...hiddenRelics]));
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
  if (TEST_BLOCK || mode !== 'endless') return;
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
  return Math.floor(floorRandom() * n);
}

// Seeded random numbers (mulberry32), so a seed always gives the same sequence.
function seeded(text) {
  let a = 2166136261;
  for (let i = 0; i < text.length; i++) a = Math.imul(a ^ text.charCodeAt(i), 16777619);
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Today's date on this phone, e.g. "2026-11-28". daysAgo = 1 gives yesterday.
function todayKey(daysAgo = 0) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Daily streak: days in a row you started the Daily, as { last, count } in
// localStorage. ?streak=5 fakes a 5-day streak up to yesterday (never saved).
const STREAK_KEY = 'pocket-heist.streak';
let testStreak = parseInt(new URLSearchParams(location.search).get('streak'), 10) || 0;

function loadStreak() {
  if (testStreak) return { last: todayKey(1), count: testStreak };
  try {
    const s = JSON.parse(localStorage.getItem(STREAK_KEY));
    if (s && typeof s.last === 'string' && s.count > 0) return s;
  } catch {
    // fall through
  }
  return { last: '', count: 0 };
}

// The streak still alive: played today or yesterday, else 0.
function streakNow() {
  const s = loadStreak();
  return s.last === todayKey() || s.last === todayKey(1) ? s.count : 0;
}

// Count today's Daily. Returns the new streak.
function bumpStreak() {
  const s = loadStreak();
  if (s.last === todayKey()) return s.count;
  const count = s.last === todayKey(1) ? s.count + 1 : 1;
  if (testStreak) {
    testStreak = count; // test streak: kept for this page only
    return count;
  }
  try {
    localStorage.setItem(STREAK_KEY, JSON.stringify({ last: todayKey(), count }));
  } catch {
    // ignore: storage unavailable
  }
  return count;
}

function todayLabel() {
  return new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

function loadDaily() {
  try {
    const d = JSON.parse(localStorage.getItem(DAILY_KEY));
    if (d && d.date === todayKey()) return d;
  } catch {
    // fall through
  }
  return null;
}

function saveDaily(d) {
  try {
    localStorage.setItem(DAILY_KEY, JSON.stringify(d));
  } catch {
    // ignore: storage unavailable
  }
}

// Record daily progress after every floor, so leaving mid-run still counts.
// The map snapshot and relics are kept for the result card.
function recordDaily(done) {
  saveDaily({ date: todayKey(), done, rule: dailyRule.name, streak: streakNow(), ...snapshot() });
}

// What a result card needs: the run's numbers and the block where it ended.
function snapshot() {
  return {
    floor, kills: player.kills, turns: player.turns, sprite: playerSprite(),
    relics: relics.filter(Boolean),
    map: map.map((row) => row.join('')),
    goblins: goblins.map((g) => [g.x, g.y]),
    at: [player.x, player.y],
  };
}

// A plain room, for results saved before cards existed.
const EMPTY_ROOM = ['########', ...Array(6).fill('#......#'), '########'];

function showCard(d) {
  cardRecord = { map: EMPTY_ROOM, goblins: [], at: [3, 3], relics: [], ...d, label: todayLabel() };
  if (!d.endless && d.streak >= 2) cardRecord.tagline = `🔥 ${d.streak}-DAY STREAK`;
  cardCanvas = Card.draw(cardRecord);
  cardImg.src = cardCanvas.toDataURL('image/png');
  cardMsg.textContent = 'Long-press the card to save it, or copy it below.'
    + (d.endless || FROM_HOME ? '' : ` Tip: ${IS_IOS ? 'Share' : '⋮ menu'} → Add to Home Screen for one-tap heists.`);
  const endless = Boolean(d.endless);
  cardEl.classList.toggle('endless', endless);
  cardCloseEl.textContent = endless ? 'Post bail' : 'Back to Endless';
  cardEl.hidden = false;
}

// Endless bust card: how this run did against the best before it.
// Walking steps from the player to this block's getaway car (-1 if no path).
function stepsToCar() {
  const dist = distances(map, player.x, player.y);
  for (let y = 0; y < map.length; y++) {
    for (let x = 0; x < map.length; x++) if (map[y][x] === '>') return dist[y][x];
  }
  return -1;
}

function showBustCard() {
  const newBest = floor > bestAtStart;
  const cashResult = player.cashResult;
  if (newBest || cashResult.newBest) Sound.play('stairs'); // fanfare
  const next = nextUnlock();
  showCard({ ...snapshot(), endless: true, best: bestAtStart, newBest, seed: `${Date.now()}`,
    cash: player.cash, bestCash: cashResult.best, newBestCash: cashResult.newBest,
    lostCash: player.atRisk, carSteps: stepsToCar(),
    tagline: next && `NEXT UNLOCK: BLOCK ${next.block} · ${next.short}` });
}

// Closing the card: Daily goes back to Endless; an Endless bust posts bail.
function hideCard() {
  cardEl.hidden = true;
  if (mode === 'daily') switchMode('endless');
  else if (dead && cardRecord.endless) {
    track('retry', { floor });
    reset();
  }
}

// The front page lists every game.
function moreGames() {
  track('more_games');
  location.href = '../';
}

async function copyCard() {
  const got = await Card.copy(cardCanvas, cardRecord);
  track('share_copy', { result: got, mode });
  cardMsg.textContent = {
    both: 'Copied! Paste it into WhatsApp.',
    image: 'Image copied! Paste it into WhatsApp.',
    text: "Caption and link copied. Long-press the card to copy the picture.",
    none: 'Copying is blocked here. Long-press the card to copy or save it.',
  }[got];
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

// Map size, walls, car distance and cops for a block in the current mode.
function gridFor(block) {
  if (mode === 'daily') {
    return { ...GRIDS[0], cops: Math.ceil(block / FLOORS_PER_GOBLIN), maxCops: MAX_GOBLINS };
  }
  return { ...GRIDS.filter((g) => block >= g.from).pop(), maxCops: MAX_COPS };
}

// Pick the cash bag's tile from `spots`: far enough off the route to the car, else
// the longest detour there is. The car counts as a wall (stepping on it ends the block).
function placeBag(m, start, stairs, spots, { cash, detour }) {
  const direct = distances(m, start.x, start.y)[stairs.y][stairs.x];
  const fromCar = distances(m, stairs.x, stairs.y);
  m[stairs.y][stairs.x] = '#';
  const fromStart = distances(m, start.x, start.y);
  m[stairs.y][stairs.x] = '.';
  const extra = (t) => fromStart[t.y][t.x] + fromCar[t.y][t.x] - direct;
  const reachable = spots.filter((t) => fromStart[t.y][t.x] > 0);
  if (!reachable.length) return null;
  const need = Math.min(detour, Math.max(...reachable.map(extra)));
  const t = pick(reachable.filter((s) => extra(s) >= need));
  return { x: t.x, y: t.y, cash };
}

// Build a random floor. Retry until every open tile connects and
// the stairs and goblins can sit far enough from the player.
function newFloor() {
  if (mode === 'endless') night = isNightNow(); // Daily keeps Endless's value untouched
  floorRandom = mode === 'daily' ? seeded(`${todayKey()}:floor:${floor}`) : Math.random;
  const { size, walls, car, cops, maxCops, bag: bagRule } = gridFor(floor);
  for (;;) {
    const m = [];
    for (let y = 0; y < size; y++) {
      const row = [];
      for (let x = 0; x < size; x++) {
        const edge = x === 0 || y === 0 || x === size - 1 || y === size - 1;
        row.push(edge ? '#' : '.');
      }
      m.push(row);
    }
    for (let placed = 0; placed < (rule().noInnerWalls ? 0 : walls);) {
      const x = 1 + rand(size - 2);
      const y = 1 + rand(size - 2);
      if (m[y][x] === '.') { m[y][x] = '#'; placed++; }
    }
    const open = [];
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) if (m[y][x] === '.') open.push({ x, y });
    }
    const start = pick(open);
    const dist = distances(m, start.x, start.y);
    if (open.some((t) => dist[t.y][t.x] === -1)) continue; // walled-off pocket
    const stairsSpots = open.filter((t) => dist[t.y][t.x] >= car);
    if (!stairsSpots.length) continue;
    const stairs = pick(stairsSpots);
    const goblinSpots = open.filter((t) =>
      dist[t.y][t.x] >= GOBLIN_MIN_STEPS && !(t.x === stairs.x && t.y === stairs.y));
    const heat = player.stars >= STARS_FOR_COP ? 1 : 0;
    const count = Math.min(cops + heat, maxCops) + (rule().extraGoblins || 0);
    if (goblinSpots.length < count) continue;
    goblins = [];
    for (let i = 0; i < count; i++) {
      const g = goblinSpots.splice(rand(goblinSpots.length), 1)[0];
      goblins.push({ x: g.x, y: g.y, hp: rule().goblinHp || 3, stuck: 0 });
    }
    items = [];
    cracks = new Set();
    if (floorRandom() < RELIC_CHANCE || rule().relicEveryFloor) {
      const spots = open.filter((t) => t !== start && t !== stairs && !goblinAt(t.x, t.y));
      const r = pick(spots);
      items.push({ x: r.x, y: r.y, id: pick(Object.keys(RELICS)) });
    }
    bag = null;
    if (bagRule) {
      const spots = open.filter((t) => t !== start && t !== stairs && !goblinAt(t.x, t.y) && !itemAt(t.x, t.y));
      bag = placeBag(m, start, stairs, spots, bagRule);
      if (bag) player.bagsOffered++;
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
  // Unlocks are fixed for the whole run, from the best at run start.
  const baseMax = BASE_MAX_HP + (hasUnlock('hp') ? HP_PERK_BONUS : 0);
  const carHeal = hasUnlock('carHeal') ? BIG_CAR_HEAL : STAIRS_HEAL;
  relics = fitSlots([...relics, ...hiddenRelics]); // a new 3rd slot appears here
  player = { x: 0, y: 0, hp: 0, baseMax, carHeal, kills: 0, turns: 0, stars: 0, blockKills: 0, cash: 0, atRisk: 0,
    bags: 0, bagsOffered: 0 };
  player.hp = maxHp();
  floor = TEST_BLOCK || 1;
  dead = false;
  newFloor();
  runStartedAt = Date.now();
  bestAtStart = best;
  track('run_start', { mode: 'endless', best_floor: best, run_index: nextRunIndex() });
  const first = hasUnlock('starter') ? giveStarterLoot() : (loadDaily() ? '' : "Today's Daily heist is ready.");
  // Once per visit, by day: tease night mode so people know to come back.
  const tease = !teased && !night ? ' Night heists open at 7pm: cops only spot you in a straight line.' : '';
  teased = true;
  say((first + tease).trim(), tipOnce('swipe'));
  render();
}

// Starter loot: into a free slot, or left under you if your pockets are full.
function giveStarterLoot() {
  const id = pick(Object.keys(RELICS));
  const free = relics.indexOf(null);
  if (free === -1) {
    items.push({ x: player.x, y: player.y, id });
    return `Starter loot: a ${RELICS[id].name} is under you. Tap a slot to swap.`;
  }
  relics[free] = id;
  saveRelics();
  return `Starter loot: you start with a ${RELICS[id].name}: ${RELICS[id].desc}.`;
}

// Start today's daily: 10 HP, no relics, no perk, seeded floors, today's rule.
function startDaily() {
  dailyRule = ruleFor(todayKey());
  const start = dailyRule.startRelics || [];
  relics = Array.from({ length: RELIC_SLOTS }, (_, i) => start[i] || null);
  earKills = 0;
  const hp = dailyRule.playerHp || BASE_MAX_HP;
  player = { x: 0, y: 0, hp, baseMax: hp, kills: 0, turns: 0, stars: 0, blockKills: 0 };
  floor = 1;
  dead = false;
  combatRandom = seeded(`${todayKey()}:combat`);
  newFloor();
  const streak = bumpStreak();
  recordDaily(false);
  runStartedAt = Date.now();
  track('run_start', { mode: 'daily', best_floor: best, run_index: nextRunIndex() });
  track('daily_start', { rule: dailyRule.name, streak });
  say(`Daily ${todayLabel()} · ${dailyRule.name}: ${dailyRule.desc}. One try. No bail.`, tipOnce('swipe'));
  render();
}

function captureRun() {
  return { map, player, goblins, items, bag, dead, floor, cracks, relics, earKills, combatRandom,
    msg: msgEl.textContent };
}

function restoreRun(r) {
  ({ map, player, goblins, items, bag, dead, floor, cracks, relics, earKills, combatRandom } = r);
  snapAll();
  say(r.msg);
  render();
}

function dailyDoneText(d) {
  return `Daily done: Block ${d.floor}, ${d.kills} KOs, ${d.turns} turns. New heist tomorrow!`;
}

function switchMode(next) {
  if (next === mode) return;
  if (next === 'daily') {
    const d = loadDaily();
    if (d && (d.done || !stashed.daily)) { // finished, or started and left earlier
      if (!d.done) saveDaily({ ...d, done: true });
      showCard({ ...d, done: true });
      return;
    }
  }
  stashed[mode] = captureRun();
  mode = next;
  if (stashed[mode]) restoreRun(stashed[mode]);
  else startDaily();
}

// tip: an optional one-time hint, shown in yellow after the message.
function say(text, tip) {
  msgEl.textContent = text;
  if (tip) {
    const span = document.createElement('span');
    span.className = 'tip';
    span.textContent = `${text ? ' ' : ''}Tip: ${tip}`;
    msgEl.append(span);
  }
  fitMsg();
}

// One-time hints, each shown once per phone, in the turn it becomes useful.
// ?tips=reset forgets which ones were seen (testing).
const TIPS_KEY = 'pocket-heist.tips';
const TIPS = {
  swipe: 'Swipe to move. Tap loot to yeet it.',
  cash: 'reach the car to bank it. Busted = lost.',
  sandwich: 'slap the front one: cop sandwich hits both.',
  slam: 'slap it into the wall to stun it.',
};
let tipsSeen = loadTips();

function loadTips() {
  try {
    if (new URLSearchParams(location.search).get('tips') === 'reset') localStorage.removeItem(TIPS_KEY);
    return JSON.parse(localStorage.getItem(TIPS_KEY)) || [];
  } catch {
    return [];
  }
}

// Returns the tip's text the first time it's asked for, then '' forever.
function tipOnce(id) {
  if (tipsSeen.includes(id)) return '';
  tipsSeen.push(id);
  try {
    localStorage.setItem(TIPS_KEY, JSON.stringify(tipsSeen));
  } catch {
    // ignore: storage unavailable
  }
  return TIPS[id];
}

// After a turn: the first unseen tip that applies right now, or ''.
function turnTip(paid) {
  if (paid && !tipsSeen.includes('cash')) return tipOnce('cash');
  for (const g of goblins) {
    const dx = g.x - player.x;
    const dy = g.y - player.y;
    if (Math.abs(dx) + Math.abs(dy) !== 1) continue;
    if (goblinAt(g.x + dx, g.y + dy) && !tipsSeen.includes('sandwich')) return tipOnce('sandwich');
    if (isWall(g.x + dx, g.y + dy) && g.hp > 1 && !g.stun && !g.immune && !tipsSeen.includes('slam')) {
      return tipOnce('slam');
    }
  }
  return '';
}

// Shrink the message text (down to 10px) until it fits the space left for it.
function fitMsg() {
  msgEl.style.fontSize = '';
  for (let px = 12; px >= 10 && msgEl.scrollHeight > msgEl.clientHeight; px--) {
    msgEl.style.fontSize = `${px}px`;
  }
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
function unitPixel(u, now, phase, bob = true) {
  const t = reduceMotion ? 1 : Math.min(1, (now - animStart) / SLIDE_MS);
  const ease = 1 - (1 - t) * (1 - t);
  const px = (u.fx + (u.x - u.fx) * ease) * Sprites.TILE;
  let py = (u.fy + (u.y - u.fy) * ease) * Sprites.TILE;
  if (bob && !reduceMotion && t === 1 && Math.floor(now / BOB_MS + phase) % 2) py -= 1;
  return [Math.round(px), Math.round(py)];
}

function drawMap(now) {
  Sprites.setNight(night && mode === 'endless');
  const art = map.length * Sprites.TILE; // canvas size in art pixels
  if (gridEl.width !== art) gridEl.width = gridEl.height = art;
  gfx.clearRect(0, 0, gridEl.width, gridEl.height);
  for (let y = 0; y < map.length; y++) {
    for (let x = 0; x < map.length; x++) {
      if (map[y][x] === '#') {
        Sprites.draw(gfx, 'wall', x, y);
        if (cracks.has(`${x},${y}`)) Sprites.draw(gfx, 'crack', x, y);
        continue;
      }
      Sprites.draw(gfx, 'floor', x, y);
      if (map[y][x] === '>') Sprites.draw(gfx, 'stairs', x, y);
      const it = itemAt(x, y);
      if (it) Sprites.draw(gfx, it.id, x, y);
      if (bag && bag.x === x && bag.y === y) Sprites.draw(gfx, 'bag', x, y);
    }
  }
  goblins.forEach((g, i) => {
    const dazed = now < (g.starsUntil || 0) || g.stun > 0;
    const [px, py] = unitPixel(g, now, i * 0.5 + 0.5, !dazed);
    Sprites.drawAt(gfx, 'goblin', px, py, now < (g.flashUntil || 0));
    if (dazed) Sprites.drawAt(gfx, 'stars', px, py - 3);
    else if (g.immune) Sprites.drawAt(gfx, 'starsDim', px, py - 3);
    if (!dazed && isNightRun() && !dead && canSee(g)) Sprites.drawAt(gfx, 'alert', px, py - 5);
  });
  if (dead) {
    Sprites.draw(gfx, 'dead', player.x, player.y);
  } else {
    const [px, py] = unitPixel(player, now, 0);
    Sprites.drawAt(gfx, playerSprite(), px, py, now < (player.flashUntil || 0));
  }
}

function frame(now) {
  drawMap(now);
  requestAnimationFrame(frame);
}

// Size the map to the space the rest of the screen leaves, in whole device
// pixels per art pixel (8 per tile) so every pixel is the same size.
const GRID_MAX = 520; // css px, for tablets and desktop
function fitGrid() {
  const main = gridEl.parentElement;
  const cs = getComputedStyle(main);
  const shown = [...main.children].filter((e) => !e.hidden && getComputedStyle(e).position !== 'fixed');
  // The message line stretches into spare height, so count its minimum, not its size.
  const height = (e) => (e === msgEl ? parseFloat(getComputedStyle(e).minHeight) : e.offsetHeight);
  const others = shown.filter((e) => e !== gridEl).reduce((sum, e) => sum + height(e), 0);
  const gaps = (shown.length - 1) * parseFloat(cs.rowGap || 0);
  const freeH = main.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - others - gaps;
  const freeW = main.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const dpr = window.devicePixelRatio || 1;
  const want = Math.min(freeW, freeH, GRID_MAX);
  const art = map.length * Sprites.TILE;
  const px = Math.max(art, Math.floor((want * dpr) / art) * art) / dpr;
  gridEl.style.width = gridEl.style.height = `${px}px`;
  topbarEl.style.width = `${px}px`;
  relicsEl.style.width = `${px}px`; // three slots share the map's width
}
window.addEventListener('resize', () => render());

function render() {
  const stars = player.stars ? ` · ⭐${player.stars}` : '';
  hpEl.textContent = mode === 'daily'
    ? `Daily ${todayLabel()} · HP ${player.hp}/${maxHp()}${stars} · Block ${floor}`
    : `${night && mode === 'endless' ? '🌙 ' : ''}HP ${player.hp}/${maxHp()}${stars} · Block ${floor} · Best ${best}`;
  cashEl.hidden = mode !== 'endless';
  if (mode === 'endless') {
    cashEl.textContent = `💰 $${player.cash.toLocaleString()}`
      + (player.atRisk ? ` · at risk $${player.atRisk.toLocaleString()}` : '');
  }
  ruleEl.hidden = mode !== 'daily';
  ruleEl.textContent = mode === 'daily' ? `${dailyRule.name}: ${dailyRule.desc}` : '';
  for (const b of modesEl.querySelectorAll('.mode')) {
    b.classList.toggle('active', b.dataset.mode === mode);
  }
  const streak = streakNow();
  modesEl.querySelector('[data-mode="daily"]').textContent = streak ? `Daily 🔥${streak}` : 'Daily';
  drawMap(performance.now());
  relicsEl.classList.toggle('three', relics.length > 2);
  relicsEl.innerHTML = relics.map((id, i) => (id
    ? `<button class="slot" data-slot="${i}"><img class="slot-icon" src="${Sprites.url(id)}" alt=""><span class="slot-name">${slotLabel(id)}</span></button>`
    : `<button class="slot empty" data-slot="${i}">empty</button>`)).join('');
  fitGrid(); // last, once everything around the map has its final size
  fitMsg(); // the map's size changes the space left for the message
}

// Three slots are narrow: short names, and the mustache without its progress.
function slotLabel(id) {
  const narrow = relics.length > 2;
  if (id !== 'ear') return narrow ? RELICS[id].short : RELICS[id].name;
  const bonus = earBonus();
  if (narrow) return `Stache +${bonus}`;
  const progress = bonus >= EAR_MAX_BONUS ? 'max' : `${earKills % EAR_KILLS_PER_HP}/${EAR_KILLS_PER_HP}`;
  return `Stache +${bonus} (${progress})`;
}

// Step onto the cash bag (at risk until the car, like KO cash) or a relic (take it
// if a slot is free).
function pickUp() {
  if (bag && bag.x === player.x && bag.y === player.y) {
    const { cash } = bag;
    bag = null;
    player.atRisk += cash;
    player.bags++;
    Sound.play('pickup');
    return `You grab a bag of totally legal cash. +$${cash}.`;
  }
  const it = itemAt(player.x, player.y);
  if (!it) return '';
  const free = relics.indexOf(null);
  if (free === -1) return 'Pockets full: tap loot to swap it.';
  relics[free] = it.id;
  Sound.play('pickup');
  items = items.filter((o) => o !== it);
  saveRelics();
  return `You yoink the ${RELICS[it.id].name}: ${RELICS[it.id].desc}.`;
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
    say(`You yeet the ${RELICS[id].name} into a canal.`);
  }
  saveRelics();
  render();
}

function isOuterWall(x, y) {
  return x === 0 || y === 0 || x === map.length - 1 || y === map.length - 1;
}

// Bump a wall with the Pick: first bump cracks it, second breaks it.
function dig(x, y) {
  const key = `${x},${y}`;
  if (!cracks.has(key)) {
    cracks.add(key);
    Sound.play('crack');
    return 'Your flamingo chips the bricks.';
  }
  cracks.delete(key);
  map[y][x] = '.';
  Sound.play('crumble');
  return 'The bricks give way. Flamingo wins.';
}

// A goblin died: count it for the Ear, then apply healing relics.
function onKill() {
  player.kills++;
  Sound.play('kill');
  const parts = ['The mall cop faints dramatically.'];
  player.blockKills++;
  if (player.stars < MAX_STARS) {
    player.stars++;
    parts.push(`Wanted level up! ${'⭐'.repeat(player.stars)}`);
  }
  if (mode === 'endless') {
    const pay = CASH_PER_STAR * player.stars;
    player.atRisk += pay;
    parts.push(`+$${pay}.`);
  }
  if (has('ear')) {
    const before = earBonus();
    earKills++;
    saveEarKills();
    if (earBonus() > before) {
      player.hp += 1;
      Sound.play('grow');
      parts.push(`Your mustache grows thicker: +1 max HP!`);
    }
  }
  if (has('fang') && player.hp < maxHp()) {
    player.hp += 1;
    parts.push('You chew the Gator Tooth (+1 HP). Do not ask.');
  }
  return parts.join(' ');
}

// Bump a goblin. What is behind it matters: a wall stuns it (unless it was
// stunned just now), another goblin means both take an extra hit.
function attack(target, dx, dy) {
  const bx = target.x + dx;
  const by = target.y + dy;
  const behind = goblinAt(bx, by);
  const parts = [];
  const crunch = rule().crunch || 1;
  target.hp -= behind ? 1 + crunch : 1;
  flash(target);
  Sound.play('hit');
  if (behind) {
    behind.hp -= crunch;
    flash(behind);
    Sound.play('crunch');
    parts.push('Cop sandwich! You smash two mall cops together.');
  } else if (isWall(bx, by) && target.hp > 0 && !target.stun && !target.immune) {
    target.stun = rule().stunTurns || 1;
    target.starsUntil = performance.now() + STUN_STARS_MS;
    Sound.play('stun');
    parts.push(`You body-slam the mall cop into the wall: seeing stars! (${target.hp} HP left)`);
  } else if (target.hp > 0) {
    parts.push(`You flip-flop slap the mall cop (${target.hp} HP left).`);
  }
  for (const g of [target, behind]) {
    if (!g || g.hp > 0) continue;
    goblins = goblins.filter((o) => o !== g);
    parts.push(onKill());
  }
  return parts.join(' ');
}

// Player turn. Returns a message, or null if no turn was used (bumped a wall).
function playerAct(dx, dy) {
  if (dx === 0 && dy === 0) return 'You stand there, sweating.';
  const nx = player.x + dx;
  const ny = player.y + dy;
  if (isWall(nx, ny)) {
    if (has('pick') && !isOuterWall(nx, ny)) return dig(nx, ny);
    return null;
  }
  const target = goblinAt(nx, ny);
  if (target) return attack(target, dx, dy);
  player.x = nx;
  player.y = ny;
  if (!itemAt(nx, ny) && !(bag && bag.x === nx && bag.y === ny)) Sound.play('step');
  return pickUp();
}

// Goblins' turn, one at a time: each hits if next to the player (no diagonals),
// else steps toward them. Goblins never share a tile.
function isNightRun() {
  return night && mode === 'endless';
}

// At night a cop only sees you along its row or column with no wall between.
// By day every cop always knows where you are.
function canSee(g) {
  if (!isNightRun()) return true;
  if (g.x !== player.x && g.y !== player.y) return false;
  const sx = Math.sign(player.x - g.x);
  const sy = Math.sign(player.y - g.y);
  for (let x = g.x + sx, y = g.y + sy; x !== player.x || y !== player.y; x += sx, y += sy) {
    if (isWall(x, y)) return false;
  }
  return true;
}

// Step one tile toward (tx, ty). Returns false if blocked.
// Night: a shortest walking path, so walls can't trap a cop.
// Day: straight at you, longer axis first (easier to dodge). A day cop stuck
// for STUCK_TURNS in a row switches to the shortest path (see goblinsAct).
function stepToward(g, tx, ty) {
  return isNightRun() ? pathStep(g, tx, ty) : straightStep(g, tx, ty);
}

function straightStep(g, tx, ty) {
  const dx = tx - g.x;
  const dy = ty - g.y;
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
    return true;
  }
  return false;
}

// Shortest-path step. Ties go to the longer axis first. Returns false if no
// closer tile is free (e.g. another cop is in the way: it waits).
function pathStep(g, tx, ty) {
  const dist = distances(map, tx, ty);
  const here = dist[g.y][g.x];
  if (here <= 0) return false; // already there, or no path
  const sx0 = Math.sign(tx - g.x) || 1;
  const sy0 = Math.sign(ty - g.y) || 1;
  const across = [[sx0, 0], [-sx0, 0]];
  const down = [[0, sy0], [0, -sy0]];
  // Toward the target on the longer axis, then the shorter, then the detours.
  const [a, b] = Math.abs(tx - g.x) >= Math.abs(ty - g.y) ? [across, down] : [down, across];
  const steps = [a[0], b[0], a[1], b[1]];
  for (const [sx, sy] of steps) {
    const nx = g.x + sx;
    const ny = g.y + sy;
    if (isWall(nx, ny) || dist[ny][nx] !== here - 1) continue;
    if ((nx === player.x && ny === player.y) || goblinAt(nx, ny)) continue;
    g.x = nx;
    g.y = ny;
    return true;
  }
  return false;
}

function wander(g) {
  const open = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([sx, sy]) => {
    const nx = g.x + sx;
    const ny = g.y + sy;
    return !isWall(nx, ny) && !(nx === player.x && ny === player.y) && !goblinAt(nx, ny);
  });
  if (!open.length) return;
  const [sx, sy] = open[Math.floor(combatRandom() * open.length)];
  g.x += sx;
  g.y += sy;
}

function goblinsAct() {
  let hits = 0;
  let blocks = 0;
  for (const g of goblins) {
    if (g.stun) { // stunned: skip this turn; when it wears off, a short immunity
      g.stun--;
      if (!g.stun) g.immune = STUN_IMMUNE_TURNS;
      continue;
    }
    if (g.immune) g.immune--;
    const dx = player.x - g.x;
    const dy = player.y - g.y;
    if (!canSee(g)) { // night only: go to where it last saw you, then wander
      const going = g.lastSeen && (g.x !== g.lastSeen.x || g.y !== g.lastSeen.y);
      if (!going || !stepToward(g, g.lastSeen.x, g.lastSeen.y)) {
        g.lastSeen = null;
        wander(g);
      }
      continue;
    }
    g.lastSeen = { x: player.x, y: player.y };
    if (Math.abs(dx) + Math.abs(dy) === 1) {
      g.stuck = 0; // reached you: back to walking straight next time
      if (has('shield') && combatRandom() < SHIELD_BLOCK_CHANCE) {
        blocks++;
      } else {
        player.hp -= 1;
        flash(player);
        hits++;
      }
      continue;
    }
    // Day: once stuck STUCK_TURNS in a row, a cop keeps to the shortest path
    // until it reaches you (switching back would walk it into the same corner).
    if (g.stuck >= STUCK_TURNS) pathStep(g, player.x, player.y);
    else if (!stepToward(g, player.x, player.y)) g.stuck++;
    else g.stuck = 0;
  }
  if (blocks) Sound.play('block');
  if (hits) {
    Sound.play('hurt');
    buzz(40);
  }
  const parts = [];
  if (blocks) parts.push(blocks === 1 ? 'Your pool noodle absorbs the taser.' : `Your pool noodle absorbs ${blocks} tasers.`);
  if (hits === 1) parts.push('The mall cop tases you. Bzzt.');
  else if (hits > 1) parts.push(`${hits} mall cops tase you at once (−${hits}). Bzzzzt.`);
  return parts.join(' ');
}

function turn(dx, dy) {
  if (dead) return;
  snapAll();
  const riskBefore = player.atRisk || 0;
  const mine = playerAct(dx, dy);
  if (mine === null) return;
  player.turns++;
  if (map[player.y][player.x] === '>') {
    floor++;
    const cooled = player.blockKills === 0 && player.stars > 0;
    if (cooled) player.stars--;
    const banked = player.atRisk || 0;
    player.cash += banked;
    player.atRisk = 0;
    player.blockKills = 0;
    if (mode === 'daily') recordDaily(false);
    const unlocked = saveBest();
    track('block_reached', { mode, floor });
    for (const u of unlocked) track('perk_unlocked', { block: u.block });
    const healed = Math.min(player.carHeal || STAIRS_HEAL, maxHp() - player.hp);
    player.hp += healed;
    newFloor();
    Sound.play('stairs');
    say(`You floor it to Block ${floor}.` + (healed ? ` (+${healed} HP)` : '')
      + unlocked.map((u) => ` Street cred unlocked: ${u.desc} from your next run!`).join('')
      + (cooled ? ' The heat dies down (−⭐).' : '')
      + (banked ? ` Banked $${banked.toLocaleString()}.` : ''));
    render();
    return;
  }
  const theirs = goblinsAct();
  if (player.hp <= 0) {
    player.hp = 0;
    dead = true;
    Sound.play('death');
    buzz([120, 60, 240]);
    const cashResult = mode === 'endless' ? saveBestCash(player.cash) : null;
    player.cashResult = cashResult; // for this run's bust card
    track('run_end', {
      mode, floor, kills: player.kills, turns: player.turns, stars: player.stars,
      run_seconds: Math.round((Date.now() - runStartedAt) / 1000),
      new_best: mode === 'endless' && floor > bestAtStart ? 'yes' : 'no',
      ...(cashResult && { cash: player.cash, new_best_cash: cashResult.newBest ? 'yes' : 'no',
        bags: player.bags, bags_offered: player.bagsOffered }),
    });
    if (mode === 'daily') {
      track('daily_end', { rule: dailyRule.name, floor, kills: player.kills });
      recordDaily(true);
      const d = loadDaily() || { date: todayKey(), floor, kills: player.kills, turns: player.turns };
      say(dailyDoneText(d));
      showCard(d);
    } else {
      say(FOR_DEN ? 'BUSTED on your birthday, Den? Post bail. Birthday boy discount.' : 'BUSTED.');
      const run = player;
      setTimeout(() => { // only if still looking at this same dead run
        if (mode === 'endless' && player === run && cardEl.hidden) showBustCard();
      }, BUST_CARD_MS);
    }
  } else {
    say([mine, theirs].filter(Boolean).join(' '), turnTip((player.atRisk || 0) > riskBefore));
  }
  render();
}

function renderSoundButton() {
  soundEl.textContent = Sound.isOn() ? '🔊' : '🔇';
  soundEl.setAttribute('aria-label', Sound.isOn() ? 'Sound on' : 'Sound off');
}

function toggleSound() {
  Sound.toggle();
  renderSoundButton();
}

function tap() {
  if (dead && mode === 'daily') return; // one try: switch back to Endless to play on
  if (dead) showBustCard(); // retry is the card's "Post bail" button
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
  if (!cardEl.hidden) { // result card open: only its buttons respond
    const btn = isTap && e.target.closest && e.target.closest('#card-copy, #card-close, #card-games');
    if (btn && btn.id === 'card-copy') copyCard();
    else if (btn && btn.id === 'card-games') moreGames();
    else if (btn) hideCard();
    return;
  }
  if (!bdayEl.hidden) { // birthday banner open: a tap closes it, nothing else
    if (isTap) bdayEl.hidden = true;
    return;
  }
  if (isTap && e.target.closest && e.target.closest('#sound')) {
    toggleSound(); // no turn used
    return;
  }
  Sound.unlock(); // phones allow audio only from a user gesture
  const slot = e.target.closest && e.target.closest('.slot');
  const modeBtn = e.target.closest && e.target.closest('.mode');
  if (isTap && modeBtn) switchMode(modeBtn.dataset.mode);
  else if (isTap && slot) dropSlot(Number(slot.dataset.slot));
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
  if (!cardEl.hidden) {
    if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') hideCard();
    if (e.key === 'c') copyCard();
    return;
  }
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
  if (e.key === 'E' || e.key === 'D') { // Shift+E / Shift+D switch mode
    switchMode(e.key === 'E' ? 'endless' : 'daily');
    return;
  }
  if (e.key === '1' || e.key === '2' || e.key === '3') {
    dropSlot(Number(e.key) - 1);
    return;
  }
  const dir = KEYS[e.key];
  if (!dir) return;
  e.preventDefault();
  turn(dir[0], dir[1]);
});

// A daily left unfinished (closed or reloaded mid-run) counts as done.
{
  const d = loadDaily();
  if (d && !d.done) saveDaily({ ...d, done: true });
}
renderSoundButton();
reset();
if (FOR_DEN) {
  bdayEl.hidden = false;
  bdayEl.addEventListener('click', () => { bdayEl.hidden = true; }); // desktop
  say("Den, the mall cops heard it's your birthday. They're bringing the taser candles.");
}
requestAnimationFrame(frame);
