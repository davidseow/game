// Google Analytics: shares one property with the other games, so every event here starts "cp_" and carries a game label.
// Only the published copy sends anything. Add ?debug to send from anywhere and see it in GA's DebugView. Nothing personal is ever sent.
//
// What to ask it:
//   Do new players get hooked?   cp_step, in order: start, first_beat, first_item, left_village, first_fire, first_bank, first_deal, first_boss. The biggest drop is the thing to fix.
//   Do they come back?           cp_session has days_away and visit number. player_type is new, returning or lapsed (gone for a week or more).
//   Where do they come from?     cp_session source: share (a friend's card), home_screen, a campaign (?utm_source=) or direct. cp_share, cp_install.
//   Is the gamble working?       cp_bank and cp_press_on by nerve, cp_fall by land and why. Most trips should bank between x1.5 and x3.
//   Do merchants get read?       cp_deal (who, you, them), cp_read (who, right).
//   Do secrets get found?        cp_secret (land, piece, count, level), cp_set_done. cp_help: how many open the keyboard help.
//   Where do they get stuck?     cp_fall by room and level, cp_boss with tries and minutes.
const ID = 'G-12LJQZ49KH', VERSION = 'climb-4'; // bump VERSION with each release, to compare one with the next
const q = new URLSearchParams(location.search), debug = q.has('debug'), on = debug || location.hostname.endsWith('.github.io'), KEY = 'climb-and-punishment.visits';
const layer = window.dataLayer = window.dataLayer || []; function gtag() { layer.push(arguments); } // GA needs the real arguments object, not an array
export const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let V = { n: 0, first: Date.now(), last: 0, steps: [], from: '' }; try { V = { ...V, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* fine */ }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(V)); } catch { /* fine */ } }, DAY = 864e5, away = V.last ? Math.floor((Date.now() - V.last) / DAY) : 0, source = q.get('from') || q.get('utm_source') || (installed ? 'home_screen' : 'direct');
export const visit = { n: V.n + 1, away, source, isNew: !V.n, type: !V.n ? 'new' : away >= 7 ? 'lapsed' : 'returning' }; if (!V.from) V.from = source.slice(0, 30); V.n++; V.last = Date.now(); keep();
if (on) { gtag('js', new Date()); gtag('set', 'user_properties', { launch: installed ? 'home_screen' : 'browser', player_type: visit.type, came_from: V.from }); gtag('config', ID, debug ? { debug_mode: true } : {}); const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID; document.head.append(s); }
/** Record an event. Does nothing on a local copy; never breaks the game if GA is blocked or offline. */
export function track(name, params = {}) { if (on) gtag('event', 'cp_' + name, { ...params, game: 'climb-and-punishment', app_version: VERSION }); }
/** A first: recorded once a player, so the steps make a funnel. */
export function once(name, params = {}) { if (V.steps.includes(name)) return false; V.steps.push(name); keep(); track('step', { step: name, step_no: V.steps.length, minutes: Math.round((Date.now() - V.first) / 6e4), ...params }); return true; }
export const session = S => track('session', { visit: visit.n, days_away: visit.away, days_since_first: Math.floor((Date.now() - V.first) / DAY), source: visit.source.slice(0, 30), player_type: visit.type, level: S.lv, day: S.day });
// How long each sitting lasts, sent as the page is put away.
let since = performance.now(), info = () => ({}); export const sitting = f => { info = f; }; document.addEventListener('visibilitychange', () => { if (document.hidden) { const s = Math.round((performance.now() - since) / 1000); if (s > 4) track('sitting', { seconds: s, ...info() }); V.last = Date.now(); keep(); } else since = performance.now(); });
