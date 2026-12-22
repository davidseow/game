// The rules of a duel, with no drawing in here, so sim.mjs can play it too.
// Whoever wins an exchange attacks next. A jab can be used once per duel, by either side.
import { LINES, LAME } from './lines.js';
const START_POISE = 3, ROLL = 3; // three good lines in a row and you are on a roll: double damage

export class Duel {
  /** book: { jabs: Set, backs: Set }, the lines you know. The duel adds to it as you learn. */
  constructor(foe, book, { perks = {}, rnd = Math.random } = {}) {
    Object.assign(this, { perks, fresh: true, brolly: !!perks.brolly, foe, book, rnd, turn: 'you', streak: 0, used: new Set(), said: new Set() });
    const poise = START_POISE + (perks.skin || 0); this.you = { hp: poise, max: poise }; this.them = { hp: foe.poise, max: foe.poise };
  }
  get over() { return this.you.hp <= 0 ? 'foe' : this.them.hp <= 0 ? 'you' : null; }
  pick(list) { return list[Math.floor(this.rnd() * list.length)]; }
  shuffle(list) { return list.map(x => [this.rnd(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]); }

  hitThem() {
    this.streak++; this.turn = 'you';
    const roll = this.streak >= ROLL - (this.perks.silver || 0), low = this.fresh && this.perks.low; this.fresh = false;
    this.them.hp = Math.max(0, this.them.hp - 1 - (roll ? 1 : 0) - (low ? 1 : 0));
    return roll;
  }
  /** Returns true if the bumbrella took it. */
  hitYou() {
    this.streak = 0; this.turn = 'foe';
    if (this.brolly) { this.brolly = false; return true; }
    this.you.hp = Math.max(0, this.you.hp - 1); return false;
  }

  jabsLeft() { return [...this.book.jabs].filter(id => !this.used.has(id)); }
  /** Throw a jab. Being taught a new comeback costs no poise: that's a lesson, not a loss. */
  jab(id) {
    this.used.add(id);
    if (!this.foe.knows.includes(id)) return { hit: true, roll: this.hitThem() };
    const learned = !this.book.backs.has(id);
    if (learned) { this.book.backs.add(id); this.streak = 0; this.turn = 'foe'; return { hit: false, learned }; }
    return { hit: false, learned, blocked: this.hitYou() };
  }
  /** Let them talk: hand over the turn for free. Without this, a foe who can answer all your jabs is unbeatable. */
  pass() { this.turn = 'foe'; }

  /** The foe's jab, and up to four replies. The right one is only there if you have learned it. */
  attack() {
    let left = this.foe.jabs.filter(id => !this.said.has(id));
    if (!left.length) { this.said.clear(); left = this.foe.jabs; }
    const id = this.pick(left); this.said.add(id);
    const isNew = !this.foe.boss && !this.book.jabs.has(id); if (isNew) this.book.jabs.add(id);
    const known = this.book.backs.has(id), others = this.shuffle([...this.book.backs].filter(x => x !== id)).slice(0, known ? 2 : 3);
    const replies = [...(known ? [id] : []), ...others].map(x => ({ id: x, text: LINES[x].back }));
    for (const x of this.shuffle(LAME).slice(0, Math.max(1, 3 - replies.length))) replies.push({ id: null, ...x });
    this.asked = id;
    return { id, isNew, text: this.foe.boss ? LINES[id].boss : LINES[id].jab, replies: this.shuffle(replies) };
  }
  reply(id) { if (id === this.asked) return { hit: true, roll: this.hitThem() }; return { hit: false, blocked: this.hitYou() }; }
}
