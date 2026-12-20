// Save codes: the whole save as text, to keep somewhere safe or carry to another phone. Browsers may clear a site's data without asking.
const MARK = 'BEAST1.';
export const pack = S => MARK + btoa(unescape(encodeURIComponent(JSON.stringify(S))));
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
/** The save inside a code, or null if it is damaged or not one of ours. */
export function unpack(code) {
  try {
    const t = code.replace(/\s+/g, ''); if (!t.startsWith(MARK)) return null; const j = JSON.parse(decodeURIComponent(escape(atob(t.slice(MARK.length)))));
    return plain(j) && ['lv', 'xp', 'hp', 'mp', 'gold', 'potions', 'area', 'open'].every(k => Number.isFinite(j[k])) && j.lv >= 1 && [0, 1, 2, 3, 4].includes(j.area) && plain(j.pages) && plain(j.up) && Array.isArray(j.tools) ? j : null;
  } catch { return null; }
}
/** A real text box over the game, because a canvas cannot be pasted into. Calls back with the text, or not at all if cancelled. */
export function askCode(done) {
  const d = document.createElement('div'), t = document.createElement('textarea'), row = document.createElement('div'), b = (s, f) => { const e = document.createElement('button'); e.textContent = s; e.onclick = f; row.append(e); };
  d.className = 'code'; t.placeholder = 'Paste your save code here'; t.autocapitalize = 'off'; t.spellcheck = false; b('Cancel', () => d.remove()); b('Load it', () => { d.remove(); done(t.value); });
  for (const k of ['keydown', 'keyup']) d.addEventListener(k, e => e.stopPropagation()); // typing must not steer the hunter
  d.append(t, row); document.body.append(d); t.focus();
}
