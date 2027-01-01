// Google Analytics: shares one property with the other games, so every event here starts "uc_" and carries a game label.
// Only the published copy sends anything. Add ?debug to send from anywhere and see it in GA's DebugView.
const ID = 'G-12LJQZ49KH', VERSION = 'udder-10'; // bump VERSION with each release, to compare one with the next
const debug = new URLSearchParams(location.search).has('debug'), on = debug || location.hostname.endsWith('.github.io');
const layer = window.dataLayer = window.dataLayer || [];
function gtag() { layer.push(arguments); } // GA needs the real arguments object, not an array
if (on) {
  const home = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  gtag('js', new Date()); gtag('set', 'user_properties', { launch: home ? 'home_screen' : 'browser' }); gtag('config', ID, debug ? { debug_mode: true } : {});
  const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID; document.head.append(s);
}
/** Record an event. Does nothing on a local copy; never breaks the game if GA is blocked or offline. Photos are never sent. */
export function track(name, params = {}) { if (on) gtag('event', 'uc_' + name, { ...params, game: 'udder-chaos', app_version: VERSION }); }
