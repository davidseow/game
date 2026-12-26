// Say Cheese: a group photo with the phone still flat on the table. Everyone leans over the selfie camera.
// The picture stays on the phone. It works like a mirror, so each person shows up by their own side.
import { PLAYERS } from './core.js';
import { cowHead, svgDoc } from './cow.js';
export const W = 1080, H = 1440, FRAMES = ['Herd', 'Wanted', 'Moo York'];
const INK = '#2a1a22', font = (px, w = 900) => `${w} ${px}px ui-rounded, "SF Pro Rounded", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`, serif = px => `900 ${px}px "Rockwell", "Roboto Slab", Georgia, serif`;

let stream = null;
/** Turn the selfie camera on. Returns '' when it works, or why it did not. */
export async function openCamera(video) {
  if (!navigator.mediaDevices?.getUserMedia) return 'unsupported';
  const run = ++turn;
  try {
    const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 1920 }, height: { ideal: 1440 } } });
    if (run !== turn) { s.getTracks().forEach(t => t.stop()); return 'closed'; } // they left while the phone was asking
    stream = s; video.srcObject = s; await video.play(); return '';
  } catch (e) { if (run === turn) closeCamera(video); return e.name === 'NotAllowedError' ? 'denied' : e.name === 'NotFoundError' ? 'none' : 'failed'; }
}
let turn = 0;
export function closeCamera(video) { turn++; stream?.getTracks().forEach(t => t.stop()); stream = null; if (video) video.srcObject = null; }

const loadHead = (cow, mood) => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgDoc(cowHead(cow, mood), -78, -88, 156, 160, 624)); });

/** Paint the camera picture (mirrored, filling the frame), or a painted cow when there is no camera. */
export function drawScene(g, src, sw, sh, mirror, info) {
  if (src && sw) {
    const k = Math.max(W / sw, H / sh); g.save(); g.translate(W / 2, H / 2); if (mirror) g.scale(-1, 1); g.drawImage(src, -sw * k / 2, -sh * k / 2, sw * k, sh * k); g.restore();
  } else {
    g.fillStyle = info.cow.ground; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.13)';
    for (let i = 0; i < 16; i += 2) { g.beginPath(); g.moveTo(W / 2, H / 2); g.arc(W / 2, H / 2, 1200, i * Math.PI / 8, (i + 1) * Math.PI / 8); g.fill(); }
    if (info.head) g.drawImage(info.head, W / 2 - 290, H / 2 - 300, 580, 595);
  }
}
const both = (g, f) => { for (const r of [0, 1]) { g.save(); if (r) { g.translate(W, H); g.rotate(Math.PI); } f(r); g.restore(); } }; // once for each end of the phone
function text(g, s, x, y, f, fill, { line = 0, ink = INK, max = 900, align = 'center' } = {}) { g.font = f; g.textAlign = align; g.lineJoin = 'round'; if (line) { g.lineWidth = line; g.strokeStyle = ink; g.strokeText(s, x, y, max); } g.fillStyle = fill; g.fillText(s, x, y, max); }
function blob(g, x, y, r, q, a) { g.beginPath(); g.ellipse(x, y, r, q, a, 0, 7); g.fill(); }
/** A name tag at each side, turned to face its player. `end` and `edge` are how far in from the short ends and long sides. */
function tags(g, info, end, edge, style) {
  for (const [p, q] of PLAYERS.entries()) {
    const w = 460, h = 108, paper = style === 'paper', c = paper ? '#5a3417' : '#fff';
    g.save(); g.translate(W / 2, H / 2); g.rotate(q.rot * Math.PI / 180); g.translate(0, q.ux ? W / 2 - edge : H / 2 - end);
    if (style !== 'plain') { g.rotate(p % 2 ? .02 : -.02); g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, paper ? 6 : 30); g.fillStyle = paper ? '#fff3d2' : q.color; g.fill(); g.lineWidth = 7; g.strokeStyle = c; g.stroke(); }
    const line = style === 'plain' ? 11 : 0; text(g, q.name, 0, -14, font(31, 800), c, { line }); text(g, info.titles[p], 0, 32, font(44), style === 'plain' ? '#ffe14d' : c, { line, max: w - 36 }); g.restore();
  }
}
function peek(g, info, x, y, a, size) { if (info.head) { g.save(); g.translate(x, y); g.rotate(a); g.drawImage(info.head, -size / 2, -size * .51, size, size * 1.026); g.restore(); } }
function drip(g, y, depth) { // a wavy edge of milk running inwards
  g.beginPath(); g.moveTo(0, 0); g.lineTo(0, y); const n = 9; for (let i = 0; i < n; i++) { const x0 = i * W / n, w = W / n, d = depth * [.5, 1, .3, .8, .45, .95, .35, .7, .5][i]; g.bezierCurveTo(x0 + w * .15, y + d * 1.35, x0 + w * .85, y + d * 1.35, x0 + w, y); } g.lineTo(W, 0); g.closePath(); g.fill();
}
const DRAW = [
  function herd(g, info) {
    g.save(); g.beginPath(); g.rect(0, 0, W, H); g.roundRect(46, 150, W - 92, H - 300, 90); g.clip('evenodd'); g.fillStyle = '#fffaf0'; g.fillRect(0, 0, W, H); g.fillStyle = info.cow.patch;
    for (const [x, y, r, q, a] of [[60, 90, 150, 70, .3], [560, 20, 170, 60, 0], [1010, 130, 110, 90, .5], [20, 520, 70, 120, 0], [1070, 620, 70, 140, 0], [10, 980, 60, 110, .2], [90, 1390, 160, 70, -.2], [620, 1430, 190, 56, 0], [1040, 1300, 120, 80, .7]]) blob(g, x, y, r, q, a); g.restore();
    g.lineWidth = 9; g.strokeStyle = INK; g.beginPath(); g.roundRect(46, 150, W - 92, H - 300, 90); g.stroke();
    // an udder pokes in from the left, and the cow leans in from the right
    g.fillStyle = info.cow.udder; g.strokeStyle = INK; g.lineWidth = 9; for (const y of [-76, 0, 76]) { g.beginPath(); g.roundRect(60, 330 + y - 25, 150 - Math.abs(y) * .3, 50, 25); g.fill(); g.stroke(); } g.beginPath(); g.ellipse(30, 330, 100, 140, 0, 0, 7); g.fill(); g.stroke();
    tags(g, info, 176, 70); peek(g, info, W - 150, H - 268, -.3, 330);
    both(g, r => { text(g, info.captions[r], W / 2, H - 28, font(68), '#fff', { line: 18, max: W - 90 }); });
  },
  function wanted(g, info) {
    g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#e9c48a'; g.fillRect(0, 0, W, H); g.restore();
    g.save(); g.beginPath(); g.rect(0, 0, W, H); g.rect(70, 215, W - 140, H - 430); g.clip('evenodd'); g.fillStyle = '#ecd2a0'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(120,70,20,.13)'; for (const [x, y, r] of [[80, 60, 150], [980, 300, 120], [40, 900, 120], [1000, 1380, 190], [420, 1420, 90], [600, 40, 110]]) blob(g, x, y, r, r * .7, .4); g.restore();
    g.strokeStyle = '#5a3417'; g.lineWidth = 10; g.strokeRect(70, 215, W - 140, H - 430); g.lineWidth = 5; g.strokeRect(26, 26, W - 52, H - 52);
    both(g, r => { text(g, r ? 'STILL WANTED' : 'WANTED', W / 2, H - 92, serif(r ? 104 : 124), '#5a3417', { max: W - 120 }); text(g, r ? 'Reward: half a cheese sandwich' : 'For crimes against dairy', W / 2, H - 46, font(42, 800), '#5a3417'); }); tags(g, info, 262, 78, 'paper');
    g.fillStyle = '#7b8794'; for (const [x, y] of [[50, 50], [W - 50, 50], [50, H - 50], [W - 50, H - 50]]) blob(g, x, y, 13, 13, 0);
    peek(g, info, 160, H - 330, .3, 270);
  },
  function magazine(g, info) {
    for (const r of [0, 1]) { const q = g.createLinearGradient(0, r ? 0 : H, 0, r ? 430 : H - 430); q.addColorStop(0, 'rgba(200,20,90,.88)'); q.addColorStop(1, 'rgba(200,20,90,0)'); g.fillStyle = q; g.fillRect(0, r ? 0 : H - 430, W, 430); }
    g.fillStyle = '#fff'; both(g, () => drip(g, 8, 26));
    both(g, r => { text(g, "MOO YORK", W / 2, H - 92, serif(168), '#fff', { max: W - 80 }); text(g, info.captions[r], W / 2, H - 352, font(50), '#fff', { line: 12 }); }); tags(g, info, 272, 64, 'plain');
    both(g, r => { text(g, r ? 'Is your farmer a bad moo-d? Take our quiz' : '12 looks to wear while being milked', W / 2, H - 46, font(36, 800), '#fff', { line: 8 }); });
    peek(g, info, W - 150, H - 440, -.3, 280);
  },
];
/** Everything the frames need, worked out once. */
export async function prepare({ cow, titles, captions, mood = 0 }) { return { cow, titles, captions, head: await loadHead(cow, mood) }; }
/** Draw the finished picture */
export function drawFrame(g, n, info) { DRAW[n](g, info); }
/** Offer the picture to the phone's share sheet, or download it. Returns how it went. */
export async function keep(canvas) {
  const blob = await new Promise(ok => canvas.toBlob(ok, 'image/jpeg', .92)); if (!blob) return 'failed';
  const file = new File([blob], 'udder-chaos.jpg', { type: 'image/jpeg' });
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return 'shared'; } catch (e) { if (e.name === 'AbortError') return 'cancelled'; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); return 'downloaded';
}
