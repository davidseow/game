// Google Analytics: shares the property Gator Grab Auto uses, so every event here starts "bi_" to keep the games apart.
// Only the published copy sends anything. Add ?debug to send from anywhere and see it in GA's DebugView.
const ID = 'G-12LJQZ49KH', VERSION = 'beast-4'; // bump VERSION with each release, to compare one with the next
const debug = new URLSearchParams(location.search).has('debug'), on = debug || location.hostname.endsWith('.github.io');
const layer = window.dataLayer = window.dataLayer || [];
function gtag() { layer.push(arguments); } // GA needs the real arguments object, not an array
if (on) {
  const home = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  gtag('js', new Date()); gtag('set', 'user_properties', { launch: home ? 'home_screen' : 'browser' }); gtag('config', ID, debug ? { debug_mode: true } : {});
  const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID; document.head.append(s);
}
/** Record an event. Does nothing on a local copy; never breaks the game if GA is blocked or offline. */
export function track(name, params = {}) { if (on) gtag('event', 'bi_' + name, { ...params, game: 'beast-intentions', app_version: VERSION }); }
