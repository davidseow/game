// Dawn, Dusk and the small things around them, drawn on the layer above the valley.
const LOOK = [{ cloak: '#ff9d76', trim: '#ffd9a0', skin: '#ffe2c4', hair: '#b4482f', lamp: '#ffd76a' }, { cloak: '#6d62d9', trim: '#c4bcff', skin: '#e4c3ae', hair: '#241b4d', lamp: '#bcd0ff' }];
export const COLOUR = LOOK.map(l => l.cloak);
/** who: 0 Dawn, 1 Dusk. s: height. o: { walk, T, spin, face, scared, hug, alpha } */
export function person(c, x, y, s, who, o) {
  const L = LOOK[who], dir = (o.face ?? (who ? -1 : 1)), T = o.T + who * 1.7, step = o.walk ? Math.sin(T * 11) : 0, bob = o.walk ? Math.abs(Math.cos(T * 11)) * .04 : Math.sin(T * 2.2) * .012;
  c.save(); c.globalAlpha = o.alpha ?? 1; c.translate(x, y); c.rotate(o.spin || 0); c.scale(s * dir, s);
  const lx = .3, ly = -.42 + bob, g = c.createRadialGradient(lx, ly, 0, lx, ly, .75); g.addColorStop(0, L.lamp + 'bb'); g.addColorStop(.25, L.lamp + '44'); g.addColorStop(1, L.lamp + '00'); c.fillStyle = g; c.fillRect(-.6, -1.3, 1.8, 1.8);
  c.lineCap = 'round'; c.strokeStyle = '#2b2140'; c.lineWidth = .09; for (const k of [1, -1]) { c.beginPath(); c.moveTo(k * .07, -.22); c.lineTo(k * .07 + k * step * .13, -.03 - Math.max(0, k * step) * .06); c.stroke(); }
  c.translate(0, -bob); c.fillStyle = L.cloak; c.beginPath(); c.moveTo(0, -.72); c.bezierCurveTo(.2, -.68, .24, -.3, .27, -.13); c.quadraticCurveTo(0, -.05, -.31 - step * .03, -.12); c.bezierCurveTo(-.25, -.35, -.2, -.68, 0, -.72); c.fill();
  c.strokeStyle = L.trim; c.lineWidth = .045; c.beginPath(); c.moveTo(.26, -.15); c.quadraticCurveTo(0, -.07, -.29, -.14); c.stroke();
  c.fillStyle = L.hair; c.beginPath(); c.arc(-.03, -.82, .215, 0, 7); c.fill(); if (who) { c.beginPath(); c.arc(-.1, -1.03, .08, 0, 7); c.fill(); } else { c.beginPath(); c.ellipse(-.22, -.68, .09, .17, .4, 0, 7); c.fill(); }
  c.fillStyle = L.skin; c.beginPath(); c.arc(.03, -.79, .175, 0, 7); c.fill();
  c.fillStyle = '#2b2140'; const blink = Math.sin(T * 1.3) > .985 || o.hug ? .15 : 1; for (const ex of [.06, .16]) { c.beginPath(); c.ellipse(ex, -.8, .02 * (o.scared ? 1.5 : 1), .03 * blink * (o.scared ? 1.5 : 1), 0, 0, 7); c.fill(); }
  c.fillStyle = '#ff7f7f77'; c.beginPath(); c.arc(.02, -.73, .035, 0, 7); c.fill(); c.strokeStyle = '#2b2140'; c.lineWidth = .02; c.beginPath(); if (o.scared) c.arc(.11, -.71, .025, 0, 7); else c.arc(.11, -.745, .03, .2, 2.9); c.stroke();
  c.strokeStyle = L.cloak; c.lineWidth = .1; c.beginPath(); c.moveTo(.08, -.5); c.lineTo(o.hug ? .32 : .28, o.scared ? -.8 : -.5); c.stroke();
  if (!o.hug) { c.fillStyle = L.lamp; c.beginPath(); c.arc(lx, (o.scared ? -.72 : -.4), .065, 0, 7); c.fill(); c.strokeStyle = '#2b2140'; c.lineWidth = .025; c.beginPath(); c.arc(lx, (o.scared ? -.79 : -.47), .04, 3.1, 6.3); c.stroke(); }
  c.restore();
}
export function letter(c, x, y, s, alpha = 1) {
  c.save(); c.globalAlpha = alpha; c.translate(x, y); c.rotate(-.1); c.shadowColor = '#fff6'; c.shadowBlur = s * .5; c.fillStyle = '#fff6e6'; c.beginPath(); c.roundRect(-s / 2, -s * .35, s, s * .7, s * .08); c.fill(); c.shadowBlur = 0;
  c.strokeStyle = '#c96f5c'; c.lineWidth = s * .06; c.beginPath(); c.moveTo(-s * .46, -s * .3); c.lineTo(0, s * .06); c.lineTo(s * .46, -s * .3); c.stroke(); heart(c, 0, s * .05, s * .15, '#e8435a'); c.restore();
}
export function heart(c, x, y, s, colour) { c.fillStyle = colour; c.beginPath(); c.moveTo(x, y + s); c.bezierCurveTo(x - s * 1.9, y - s * .3, x - s * .8, y - s * 1.5, x, y - s * .45); c.bezierCurveTo(x + s * .8, y - s * 1.5, x + s * 1.9, y - s * .3, x, y + s); c.fill(); }
