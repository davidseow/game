// Google Analytics: shares one property with the other games, so every event here starts "cp_" and carries a game label.
// Only the published copy sends anything. Add ?debug to send from anywhere and see it in GA's DebugView. Nothing personal is ever sent.
//
// What to ask it:
//   Do new players get hooked?   cp_step, in order: start, first_beat, first_item, left_village, first_fire, first_bank, first_deal, first_boss. The biggest drop is the thing to fix.
//   Do they come back?           cp_session has days_away and visit number. player_type is new, returning or lapsed (gone for a week or more).
//   Where do they come from?     cp_session via: share (a friend's card), home_screen, a campaign (?utm_source=) or direct. cp_share, cp_install. Never name a parameter source, medium or campaign: GA takes those for its own.
//   Is the gamble working?       cp_bank and cp_press_on by nerve, cp_fall by land and why. Most trips should bank between x1.5 and x3.
//   Do merchants get read?       cp_deal (who, you, them), cp_read (who, right).
//   Do secrets get found?        cp_secret (land, piece, count, level), cp_set_done. cp_help: how many open the keyboard help.
//   Where do they get stuck?     cp_fall by room and level, cp_boss with tries (losses to that boss so far, plus one) and seconds.
//   Does it run well?            cp_smoothness, once a sitting: kind is smooth, some stutter or choppy. cp_error: why is the message, kind is the file and line.
//
// Your own phone: open the game once with ?me=1 and its visits are marked internal, so GA's filter can leave them out. ?me=0 undoes it.
const ID = 'G-12LJQZ49KH', VERSION = 'climb-6'; // bump VERSION with each release, to compare one with the next
const q = new URLSearchParams(location.search), debug = q.has('debug'), on = debug || location.hostname.endsWith('.github.io'), KEY = 'climb-and-punishment.visits';
const layer = window.dataLayer = window.dataLayer || []; function gtag() { layer.push(arguments); } // GA needs the real arguments object, not an array
export const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let V = { n: 0, first: Date.now(), last: 0, steps: [], from: '' }; try { V = { ...V, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* fine */ }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(V)); } catch { /* fine */ } }, DAY = 864e5, away = V.last ? Math.floor((Date.now() - V.last) / DAY) : 0, source = q.get('utm_source') || q.get('from') || (installed ? 'home_screen' : 'direct');
export const visit = { n: V.n + 1, away, source, isNew: !V.n, type: !V.n ? 'new' : away >= 7 ? 'lapsed' : 'returning' }; if (!V.from) V.from = source.slice(0, 30); V.n++; V.last = Date.now(); keep();
const MINE = 'climb-and-punishment.mine'; let mine = false; try { if (q.get('me') === '1') localStorage.setItem(MINE, '1'); if (q.get('me') === '0') localStorage.removeItem(MINE); mine = !!localStorage.getItem(MINE); } catch { /* fine */ } const who = mine ? { traffic_type: 'internal' } : {};
if (on) { gtag('js', new Date()); gtag('set', 'user_properties', { launch: installed ? 'home_screen' : 'browser', player_type: visit.type, came_from: V.from }); gtag('config', ID, { ...who, ...(debug ? { debug_mode: true } : {}) }); const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID; document.head.append(s); }
/** Record an event. Does nothing on a local copy; never breaks the game if GA is blocked or offline. */
export function track(name, params = {}) { if (on) gtag('event', 'cp_' + name, { ...params, ...who, game: 'climb-and-punishment', app_version: VERSION }); }
/** A first: recorded once a player, so the steps make a funnel. */
export function once(name, params = {}) { if (V.steps.includes(name)) return false; V.steps.push(name); keep(); track('step', { step: name, step_no: V.steps.length, minutes: Math.round((Date.now() - V.first) / 6e4), ...params }); return true; }
let met = false; export const session = S => { if (met) return; met = true; track('session', { visit: visit.n, days_away: visit.away, days_since_first: Math.floor((Date.now() - V.first) / DAY), via: visit.source.slice(0, 30), player_type: visit.type, level: S.lv, day: S.day }); }; // once a visit, by whichever door they came in
// How smoothly it ran: the game reports the milliseconds between frames while you play. A frame over 30 ms is one you can see.
let frames = 0, slow = 0, spent = 0; export const frameTook = ms => { if (ms > 0 && ms < 1000) { frames++; spent += ms; if (ms > 30) slow++; } };
function smoothness() { if (frames > 300) { const p = slow / frames * 100; track('smoothness', { kind: p < 1 ? 'smooth' : p < 5 ? 'some stutter' : 'choppy', fps: Math.round(frames / spent * 1000), slow_percent: Math.round(p * 10) / 10 }); } frames = slow = spent = 0; }
// What broke: three different errors a visit at most, and only from the game's own files.
const HOME = new URL('.', import.meta.url).href, broke = new Set(); function oops(why, at) { const m = (String(at || '').split(HOME)[1] || '').match(/^([\w-]+\.js)[^:]*:(\d+)/); why = String(why).slice(0, 90); if (!m || broke.has(why) || broke.size > 2) return; broke.add(why); track('error', { why, kind: `${m[1]}:${m[2]}` }); }
addEventListener('error', e => oops(e.message, `${e.filename}:${e.lineno}`)); addEventListener('unhandledrejection', e => oops(e.reason?.message || e.reason, e.reason?.stack));
// How long each sitting lasts, sent as the page is put away.
let since = performance.now(), info = () => ({}); export const sitting = f => { info = f; }; document.addEventListener('visibilitychange', () => { if (document.hidden) { const s = Math.round((performance.now() - since) / 1000); if (s > 4) { track('sitting', { seconds: s, ...info() }); smoothness(); } V.last = Date.now(); keep(); } else since = performance.now(); });
