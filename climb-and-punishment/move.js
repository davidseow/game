// How you move: run, jump, climb, dash, cling. Used by the game and by check.mjs, which proves every room can be reached. No drawing.
export const T = 16, AIR = 0, ROCK = 1, LEDGE = 2, LADDER = 3, SPIKE = 4, LAVA = 5, CRACK = 6, SEAL = 7, SPRING = 8, CRUMB = 9, BELTL = 10, BELTR = 11, FALSE = 12, WIND = 13;
const SOLID = [0, 1, 0, 0, 0, 0, 1, 1, 1, 0, 1, 1, 1, 0].map(Boolean); export const solid = t => SOLID[t];
export const HW = 5, HH = 20, GRAV = .32, JUMP = 6.35;
/** x is the middle, y is the soles of the feet. */
export const body = (x, y) => ({ x, y, vx: 0, vy: 0, on: false, face: 1, climb: false, coyote: 0, buf: 0, air: 0, dash: 0, cd: 0, wall: 0, drop: 0, under: 0, fell: 0, lock: 0 });
const at = (W, px, py) => W.at(Math.floor(px / T), Math.floor(py / T));
export function hitWall(W, x, y, hw = HW, hh = HH) { for (let py = y - 1; ; py -= 15) { const q = Math.max(py, y - hh); if (solid(at(W, x - hw, q)) || solid(at(W, x + hw - .01, q))) return true; if (q <= y - hh) return false; } }
/** A floor under these feet? Ledges, ladder tops and lava (with Cold Feet) only count from above. */
function floorAt(W, x, y, hw, oldY, o) {
  const ty = Math.floor(y / T); let best = -1;
  for (const px of [x - hw, x, x + hw - .01]) {
    const tx = Math.floor(px / T), t = W.at(tx, ty); if (solid(t)) { best = t; break; }
    if (oldY > ty * T + .01) continue; if ((t === LEDGE || t === CRUMB) && !o.drop) { if (W.gone?.(tx, ty)) continue; best = Math.max(best, t); } if (t === LAVA && o.cold) best = Math.max(best, t);
    if (t === LADDER && W.at(tx, ty - 1) !== LADDER && !o.drop) best = Math.max(best, t);
  } return best;
}
/** Move anything by its speed. Returns what it hit. */
export function slide(b, W, hw, hh, o = {}) {
  const hit = { x: 0, up: 0, floor: -1 }; let n = Math.ceil(Math.abs(b.vx) / 6) || 1;
  for (let k = 0; k < n; k++) { const nx = b.x + b.vx / n; if (hitWall(W, nx, b.y, hw, hh)) { hit.x = Math.sign(b.vx); const e = b.vx > 0 ? Math.floor((nx + hw) / T) * T - hw : Math.floor((nx - hw) / T) * T + T + hw; if (!hitWall(W, e, b.y, hw, hh) && Math.abs(e - b.x) <= 8) b.x = e; b.vx = 0; break; } b.x = nx; }
  n = Math.ceil(Math.abs(b.vy) / 6) || 1;
  for (let k = 0; k < n; k++) {
    const ny = b.y + b.vy / n;
    if (b.vy < 0) { if (hitWall(W, b.x, ny, hw, hh)) { hit.up = 1; b.vy = 0; break; } b.y = ny; }
    else { const f = floorAt(W, b.x, ny, hw, b.y, o); if (f >= 0) { b.y = Math.floor(ny / T) * T; hit.floor = f; b.vy = 0; break; } b.y = ny; }
  } return hit;
}
/** One sixtieth of a second. i: x, y (-1 up), jump (just pressed), held, dash (just pressed). m: what you can do. Returns what happened, for sounds and buzzes. */
export function step(h, i, W, m) {
  const ev = [], jumps = m.spring ? m.loop ? 2 : 1 : 0; if (i.jump) h.buf = 8; else if (h.buf) h.buf--; if (h.cd > 0) h.cd--; if (h.drop) h.drop--; if (h.lock) h.lock--;
  const mid = at(W, h.x, h.y - 8), feet = at(W, h.x, h.y - 1), below = at(W, h.x, h.y + 1);
  if (i.dash && m.ram && !h.cd && !h.dash) { h.dash = 12; h.cd = m.dashCd || 48; h.climb = false; if (i.x) h.face = Math.sign(i.x); ev.push('dash'); }
  if (h.dash) {
    h.dash--; h.vx = h.face * 5.1; h.vy = 0; const px = h.x + h.face * (HW + 6); for (const py of [h.y - 4, h.y - 17]) if (at(W, px, py) === CRACK) { W.smash(Math.floor(px / T), Math.floor(py / T)); ev.push('smash'); }
    const r = slide(h, W, HW, HH, { cold: m.cold }); h.on = false; if (r.x) h.dash = 0; if (!h.dash) h.vx = h.face * 1.5; h.fell = h.y; return ev;
  }
  if (!h.climb && !h.lock && i.y < 0 && (mid === LADDER || feet === LADDER) && !h.buf) { h.climb = true; h.vy = 0; }
  if (!h.climb && i.y > 0 && h.on && below === LADDER) { h.climb = true; h.y += 3; }
  if (h.climb) {
    const cx = Math.floor(h.x / T) * T + 8; h.x += Math.max(-2, Math.min(2, cx - h.x)); h.vx = 0; h.air = jumps; h.fell = h.y; h.on = false;
    if (h.buf) { h.climb = false; h.buf = 0; h.lock = 12; h.vy = i.y > 0 ? 1 : -JUMP * .8; h.vx = (i.x || 0) * 1.8; ev.push('jump'); return ev; }
    if (i.x) { h.face = Math.sign(i.x); if (!i.y && !hitWall(W, h.x + i.x * 4, h.y)) { h.climb = false; h.lock = 8; h.x += i.x * 2; h.vy = 0; return ev; } }
    const v = i.y * 1.75 * (m.climb || 1), ny = h.y + v;
    if (v < 0) { if (at(W, h.x, ny - 1) !== LADDER) { h.y = Math.floor((h.y - 1) / T) * T; h.climb = false; h.on = true; h.vy = 0; h.coyote = 6; } else if (!hitWall(W, h.x, ny)) { if ((Math.floor(h.y / 12)) !== Math.floor(ny / 12)) ev.push('rung'); h.y = ny; } }
    else if (v > 0) { const t = at(W, h.x, ny); if (solid(t) || ((t === LEDGE || t === AIR) && at(W, h.x, h.y - 1) !== LADDER)) { h.climb = false; h.on = solid(t); if (solid(t)) h.y = Math.floor(ny / T) * T; } else { h.y = ny; if (t !== LADDER && at(W, h.x, ny - 8) !== LADDER) h.climb = false; } }
    return ev;
  }
  const top = 1.85 * (m.run || 1), want = (i.x || 0) * top, acc = h.on ? .32 : .22; if (h.wall) h.wall--; else { h.vx += Math.max(-acc, Math.min(acc, want - h.vx)); if (i.x) h.face = Math.sign(i.x); }
  if (h.on && i.y > 0 && (h.under === LEDGE || h.under === CRUMB)) { h.drop = 9; h.on = false; h.coyote = 0; }
  const wx = i.x ? Math.sign(i.x) : 0, cling = m.sticky && !h.on && wx && h.vy > -2 && hitWall(W, h.x + wx * 2, h.y - 4, HW, 10) && !h.wall; h.cling = cling ? wx : 0;
  if (h.buf) {
    if (h.on || h.coyote) { h.vy = -JUMP; h.buf = 0; h.on = false; h.coyote = 0; ev.push('jump'); }
    else if (cling) { h.vy = -JUMP * .97; h.vx = -wx * 2.3; h.wall = 9; h.face = -wx; h.buf = 0; h.air = jumps; ev.push('walljump'); }
    else if (h.air > 0) { h.air--; h.vy = -JUMP * .93; h.buf = 0; ev.push('double'); }
  }
  h.vy = Math.min(7, h.vy + GRAV * (h.vy < 0 && !i.held && !h.boost ? 2.1 : 1)); if (h.vy >= 0) h.boost = 0; if (cling && h.vy > .7) { h.vy = .7; h.fell = h.y; }
  h.glide = !!m.glide && !h.on && !h.air && !cling && i.held && h.vy > 0 && !(i.y > 0); if (h.glide) { h.vy = Math.min(h.vy, 1.15); h.fell = h.y; } // the Golden Parachute opens after your last jump, while you hold
  if (mid === WIND || feet === WIND) { h.vy = Math.max(h.vy - .8, -3.3); h.fell = h.y; }
  if (h.vy < 0) h.fell = h.y; const was = h.on, sp = h.vy, belt = h.on ? h.under === BELTL ? -.9 : h.under === BELTR ? .9 : 0 : 0; h.vx += belt;
  const r = slide(h, W, HW, HH, { drop: h.drop, cold: m.cold }); if (!r.x) h.vx -= belt;
  if (r.floor >= 0) { h.on = true; h.under = r.floor; h.coyote = 6; h.air = jumps; if (!was && sp > 2.5) ev.push('land'); h.drop_ = (h.y - h.fell) / T; h.fell = h.y; if (r.floor === SPRING) { h.vy = -9; h.boost = 1; h.on = false; h.coyote = 0; ev.push('spring'); } if (r.floor === CRUMB) W.crumble?.(h.x, h.y); }
  else { h.on = false; if (h.coyote) h.coyote--; }
  return ev;
}
/** The worst thing you are touching: 'spike', 'lava' or nothing. */
export function touching(h, W, m) {
  for (const px of [h.x - 3, h.x + 3]) { const t = at(W, px, h.y - 3); if (t === SPIKE) return 'spike'; if (!m.cold && (t === LAVA || at(W, px, h.y + 1) === LAVA)) return 'lava'; } return '';
}
