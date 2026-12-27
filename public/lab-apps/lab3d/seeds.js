// The wind tunnel's mind: seeds with four measurements, a simple rule for how long they stay up, and breeding.
// A teaching model of a maple seed, tuned so that good shapes exist but nobody has written them down.
export const N = 20, KEEP = 5, GENES = ['w', 'b', 'm', 't'];   // wing length, wing breadth, weight of the nut, tilt of the wing
const clamp = v => Math.max(0.02, Math.min(1, v)), bell = (x, c, s) => Math.exp(-(((x - c) / s) ** 2));
/** How far along the tunnel it gets, 0 to 1. */
export function flight(g) {
  const len = 0.35 + 0.65 * g.w, br = 0.12 + 0.4 * g.b, area = len * br, nut = 0.08 + 0.42 * g.m;
  const spin = bell(g.t, 0.64, 0.2) * bell(br / len, 0.36, 0.2) * bell(nut / area, 0.85, 0.6);   // the right tilt, shape and balance make it whirl
  const fall = Math.sqrt((nut + 0.5 * area) / (area * (0.35 + 3.6 * spin)));
  return { spin, dist: Math.min(1, 0.62 / fall) };
}
const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
export const first = (r = Math.random) => Array.from({ length: N }, () => { const g = { w: clamp(0.25 + 0.3 * r()), b: clamp(0.55 + 0.4 * r()), m: clamp(0.5 + 0.45 * r()), t: clamp(0.05 + 0.4 * r()) }; return { ...g, ...flight(g) }; });
/** The best flyers, or the ones a person picked. */
export const choose = (pop, picked = null) => (picked && picked.length ? picked.slice(0, KEEP) : pop.map((s, i) => i).sort((a, b) => pop[b].dist - pop[a].dist).slice(0, KEEP));
/** Twenty children: every measurement comes from one of two parents, with a small copying mistake. */
export function breed(pop, parents, slip = 0.07, r = Math.random) {
  return Array.from({ length: N }, () => { const a = pop[parents[r() * parents.length | 0]], b = pop[parents[r() * parents.length | 0]], g = {}; for (const k of GENES) g[k] = clamp((r() < 0.5 ? a : b)[k] + gauss(r) * slip); return { ...g, ...flight(g) }; });
}
export const mean = pop => pop.reduce((a, s) => a + s.dist, 0) / pop.length;
export const top = pop => Math.max(...pop.map(s => s.dist));
