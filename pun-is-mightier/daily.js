// The Daily Dispute: one opponent a day, with a twist. The date picks both, so trying again gives you the same fight.
export const TWISTS = {
  fuse: { name: 'Short Fuse', text: 'Puzzles galore, and half the time to solve them.', foe: { rate: .8 }, secs: 10 },
  thin: { name: 'Thin Skin', text: 'Two poise each. Everybody is having a bad day.', foe: { poise: 2 }, hp: 2 },
  posh: { name: 'Ideas Above Their Station', text: 'They think they are a boss, and talk like one.', foe: { boss: true, poise: 5 } },
  thick: { name: 'Hide Like a Rhino', text: 'They have ten poise, but your inkwell is full.', foe: { poise: 10 }, ink: 5 },
  bard: { name: 'Poetry Corner', text: 'They will only speak in rhyme. Sorry.', foe: { tricks: ['rhyme'], rate: 1, poise: 5 } },
};
/** Local date as YYYY-MM-DD, days from today. */
export function day(offset = 0) { const d = new Date(); d.setDate(d.getDate() + offset); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
/** Today's opponent, from the ones already beaten, and the twist. */
export function dispute(pool, date = day()) {
  let h = 2166136261; for (const c of date + 'pun') h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; h ^= h >>> 15;
  const twists = Object.keys(TWISTS); return { foe: pool[(h >>> 0) % pool.length], twist: twists[(h >>> 8) % twists.length] };
}
