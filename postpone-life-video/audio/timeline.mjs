// Prints the film's joins and scenes as JSON for audio/mix.py (reads src/films/main/shots.ts directly).
import { SHOTS, SCENES, END_S } from '../src/films/main/shots.ts';
const joins = SHOTS.slice(0, -1).map((s, k) => ({ t: SHOTS[k + 1].t0, kind: s.join.kind, len: s.join.len / 30, dir: s.join.dir ?? null }));
console.log(JSON.stringify({ end: END_S, scenes: SCENES, joins }, null, 1));
