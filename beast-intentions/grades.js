// Fight grades: how cleanly you won. The best grade for each beast is kept in its journal page.
export const GRADES = ['C', 'B', 'A', 'S'];
export const GRADE_COL = ['#a094b4', '#5ab0f0', '#7ad858', '#ffc83c'];
const parOf = boss => boss ? 10 : 6, cleanOf = boss => boss ? .15 : .08;
/** 0 to 3, from the share of your health lost and the rounds it took. */
export function grade({ lost, max, turns, boss }) {
  const l = lost / max, par = parOf(boss);
  return l <= cleanOf(boss) && turns <= par ? 3 : l <= .3 && turns <= par * 1.6 ? 2 : l <= .6 ? 1 : 0;
}
/** What to try for next time. */
export const gradeTip = ({ lost, max, turns, boss }) => lost / max > cleanOf(boss) ? 'For an S, take less damage.' : `For an S, win in ${parOf(boss)} rounds.`;
