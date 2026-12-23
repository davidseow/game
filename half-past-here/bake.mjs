// Makes story days 6 to 24 and writes them to days.js. Run again only to change the story: node bake.mjs
import { fork } from 'node:child_process'; import { writeFileSync } from 'node:fs'; import { cpus } from 'node:os';
import { makeDay } from './core.js';
const B = 0, R = 1, T = 2, G = 3, Y = 4, S = 5;
const PLAN = [[3,[B,R,G],0],[3,[B,S,R],1],[2,[T,B],0],[3,[T,G,B],1],[4,[B,R,G,T],0],[4,[B,R,S,G],1],[3,[Y,T,B],1],[4,[Y,R,T,B],1],[4,[S,G,B,R],2],[5,[B,R,G,T],1],[4,[Y,Y,G,B],2],[5,[S,T,R,G,B],1],[5,[B,B,R,G],2],[5,[Y,T,G,R,B],2],[4,[Y,S,T,R],2],[5,[B,R,G,T,Y],2],[5,[S,Y,B,R,T],3],[5,[Y,T,B,R,G],3],[5,[S,Y,T,B,R,G],3]];
if (process.send) { process.on('message', i => { const [count, kinds, pace] = PLAN[i]; process.send([i, makeDay(4100 + i * 37, { count, kinds, pace })]); }); }
else {
  const out = []; let next = 0;
  for (let n = 0; n < Math.max(1, cpus().length - 2); n++) {
    const c = fork(process.argv[1]), feed = () => next < PLAN.length ? c.send(next++) : c.kill();
    c.on('message', ([i, d]) => { out[i] = d; feed(); if (out.filter(Boolean).length === PLAN.length) writeFileSync(new URL('days.js', import.meta.url), '// Written by bake.mjs. Do not edit by hand.\nexport const BAKED = [\n' + out.map(d => '  ' + JSON.stringify(d)).join(',\n') + '\n];\n'); });
    feed();
  }
}
