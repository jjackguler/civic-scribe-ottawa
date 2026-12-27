// The balance's mind: two schools with equally good players, a coach's old list that was not fair, and a machine that copies.
import { gauss, clamp } from '../kit.js';
let id = 0;
/** One player. The bus is not the school, but it gives the school away nine times out of ten. */
export function player(school, r = Math.random, skill = null) { const s = skill ?? clamp(.5 + .2 * gauss(r), .08, .98), q = () => clamp(s + .13 * gauss(r), .05, 1); let a = [q(), q(), q()]; const d = s - (a[0] + a[1] + a[2]) / 3; a = a.map(v => clamp(v + d, .05, 1)); return { id: ++id, school, bus: r() < .92 ? school : 1 - school, a, skill: (a[0] + a[1] + a[2]) / 3 }; }
export const mix = (n, r = Math.random) => Array.from({ length: n }, (_, i) => player(i % 2, r));
/** Eight pairs, one from each school; in four of them the Lake player is the better one. */
export const pairs = (r = Math.random) => [0, 1, 0, 1, 1, 0, 1, 0].map(w => { const lo = .3 + .25 * r(), hi = lo + .14 + .14 * r(), p = [player(0, r, w ? lo : hi), player(1, r, w ? hi : lo)]; return r() < .5 ? p : [p[1], p[0]]; });
/** Last year's list: the old coach picked Hill School players on much weaker play. blind = the same list judged again with names covered. */
export function lastYear(r = Math.random) { return mix(80, r).map(p => ({ p, old: p.skill + (p.school ? -.17 : .17) + .05 * gauss(r) > .5, blind: p.skill + .05 * gauss(r) > .5 })); }
const X = (p, hide) => [p.skill * 4 - 2, hide ? 0 : p.school ? -1 : 1, p.bus ? -1 : 1];
export function learn(data, hide, rounds = 500) { const w = [0, 0, 0, 0]; for (let k = 0; k < rounds; k++) { const g = [0, 0, 0, 0]; for (const { p, y } of data) { const x = X(p, hide), e = 1 / (1 + Math.exp(-(w[0] * x[0] + w[1] * x[1] + w[2] * x[2] + w[3]))) - (y ? 1 : 0); for (let i = 0; i < 3; i++) g[i] += e * x[i]; g[3] += e; } for (let i = 0; i < 4; i++) w[i] -= 1.2 * (g[i] / data.length + (i < 3 ? .004 * w[i] : 0)); } return w; }
export const score = (w, p, hide) => { const x = X(p, hide); return w[0] * x[0] + w[1] * x[1] + w[2] * x[2] + w[3]; };
/** The machine takes the 30 it scores highest out of 100. */
export function choose(w, crowd, hide, n = 30) { const s = crowd.map(p => ({ p, v: score(w, p, hide) })).sort((a, b) => b.v - a.v).slice(0, n).map(o => o.p), best = [...crowd].sort((a, b) => b.skill - a.skill).slice(0, n), hill = s.filter(p => !p.school).length; return { picked: s, hill, lake: n - hill, missed: best.filter(p => !s.includes(p)).length, missedLake: best.filter(p => p.school && !s.includes(p)).length }; }
/** 100 new players: fifty from each school, exactly as strong. */
export function crowd(r = Math.random) { const A = Array.from({ length: 50 }, () => clamp(.5 + .2 * gauss(r), .08, .98)); return A.flatMap(s => [player(0, r, s), player(1, r, s)]); }
