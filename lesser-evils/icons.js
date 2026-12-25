// Turns emoji into chunky little bitmaps: drawn tiny, with fewer colours and a dark outline, then scaled up with hard edges.
const N = 16, cache = new Map(), PIC = /(?![◀▶])\p{Extended_Pictographic}\uFE0F?/gu;
export function icon(ch) {
  if (cache.has(ch)) return cache.get(ch); const c = document.createElement('canvas'), big = document.createElement('canvas'); big.width = big.height = 64; c.width = c.height = N + 2; const b = big.getContext('2d'); b.font = '52px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif'; b.textAlign = 'center'; b.textBaseline = 'middle'; if (ch === '🪙') { for (const [r, col] of [[27, '#d98a1a'], [22, '#ffd23d']]) { b.fillStyle = col; b.beginPath(); b.arc(32, 32, r, 0, 7); b.fill(); } b.fillStyle = '#fff6b8'; b.fillRect(20, 14, 6, 16); b.fillStyle = '#d98a1a'; b.fillRect(29, 20, 7, 24); } else b.fillText(ch, 32, 35); // coins look grey on some phones, so ours is drawn
  const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(big, 0, 0, 64, 64, 1, 1, N, N); const im = x.getImageData(0, 0, N + 2, N + 2), d = im.data, solid = [];
  for (let i = 0; i < d.length; i += 4) { solid.push(d[i + 3] > 105); if (d[i + 3] > 105) { for (let k = 0; k < 3; k++) d[i + k] = Math.min(255, Math.round((d[i + k] - 128) * 1.15 / 42 + 3) * 42); d[i + 3] = 255; } else d[i + 3] = 0; }
  const W = N + 2; solid.forEach((s, i) => { if (s) return; const X = i % W, Y = i / W | 0; if ((X && solid[i - 1]) || (X < W - 1 && solid[i + 1]) || (Y && solid[i - W]) || (Y < W - 1 && solid[i + W])) { d[i * 4] = 30; d[i * 4 + 1] = 16; d[i * 4 + 2] = 40; d[i * 4 + 3] = 255; } });
  x.putImageData(im, 0, 0); c.url = c.toDataURL(); cache.set(ch, c); return c;
}
/** Swap every picture in some text or HTML for its bitmap. */
export const pixels = html => String(html).replace(PIC, ch => `<img class="px" src="${icon(ch).url}" alt="">`);
export const splitIcon = s => { const m = s.match(/^\p{Extended_Pictographic}\uFE0F?/u); return m ? [icon(m[0]), s.slice(m[0].length).trim()] : [null, s]; };
