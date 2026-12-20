// Undo one feature: node revert.mjs <commit>. Lines here are long and shared between features, so a plain `git revert` often
// conflicts. This merges word by word instead. It only edits files; check the game, then commit. `git checkout .` undoes it.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'ignore'] });
const c = process.argv[2]; if (!c) { console.log('Usage: node revert.mjs <commit>'); process.exit(2); }
process.chdir(git('rev-parse', '--show-toplevel').trim());
if (git('status', '--porcelain', '-uno').trim()) { console.log('Commit or undo your other changes first.'); process.exit(2); }
const show = (rev, f) => { try { return git('show', `${rev}:${f}`); } catch { return null; } };
// one word or symbol per line, with real line breaks and spaces kept as escaped tokens
const split = s => (s.match(/\w+|\s+|[^\w\s]/g) || []).map(t => JSON.stringify(t)).join('\n') + '\n', join_ = s => s.split('\n').filter(Boolean).map(t => JSON.parse(t)).join('');
const dir = mkdtempSync(join(tmpdir(), 'revert-')), out = []; let bad = 0;
for (const f of git('diff', '--name-only', `${c}^`, c).trim().split('\n')) {
  const was = show(`${c}^`, f), made = show(c, f), now = existsSync(f) ? show('HEAD', f) : null;
  if (was === null) { if (now === made) out.push([f, null]); else { console.log('Changed since, left alone:', f); bad++; } continue; }
  if (now === null || made === null) { console.log('Added or deleted since, left alone:', f); bad++; continue; }
  const p = [now, made, was].map((s, i) => { const n = join(dir, String(i)); writeFileSync(n, split(s)); return n; }), r = spawnSync('git', ['merge-file', '-p', '--diff3', ...p], { encoding: 'utf8', maxBuffer: 1e8 });
  // Features added side by side look like a clash. If this feature's words are still there, whole and only once, swap just them.
  let left = 0; r.stdout = r.stdout.replace(/^<{7} .*\n([^]*?)^\|{7} .*\n([^]*?)^={7}\n([^]*?)^>{7} .*\n/gm, (all, ours, mine, old) => { const n = mine ? ours.split(mine).length - 1 : 0; if (n === 1) return ours.replace(mine, () => old); left++; return all; });
  if (left || r.status < 0 || r.status > 127) { console.log('Real clash, needs a person:', f); bad++; } else out.push([f, join_(r.stdout)]);
}
rmSync(dir, { recursive: true });
if (bad) { console.log('Nothing was changed.'); process.exit(1); }
for (const [f, s] of out) s === null ? rmSync(f) : writeFileSync(f, s);
console.log('Reverted in your files, not committed:', out.map(o => o[0]).join(', '));
