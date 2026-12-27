// The cabinet's mind: it offers you what listeners like you kept. It never asks why.
import { rng, gauss, clamp } from '../kit.js';
export const KINDS = ['jazz', 'folk', 'classical', 'rock', 'hiphop', 'electronic', 'choir', 'drums'], SLOTS = 24, ROUNDS = 12;
/** Sixty earlier listeners in four circles of taste. Their choices are invented. */
const TASTE = [[.9, .25, .8, .1, .15, .1, .2, .08], [.15, .3, .05, .85, .8, .45, .02, .15], [.1, .1, .1, .45, .7, .92, .02, .2], [.2, .88, .3, .55, .08, .08, .22, .2]], SIZE = [13, 20, 17, 10];
export const LISTENERS = (() => { const r = rng(77), L = []; TASTE.forEach((T, c) => { for (let i = 0; i < SIZE[c]; i++) L.push(T.map(v => clamp(v + .1 * gauss(r)))); }); return L; })();
/** How much the cabinet thinks you want each kind: other listeners' tastes, counted by how much they agree with you so far. */
export function wants(log) {
  const W = KINDS.map(() => 0); let tot = 0; for (const u of LISTENERS) { let s = 0; for (const { k, keep } of log) s += keep ? Math.log(.05 + u[k]) : Math.log(1.05 - u[k]); const w = Math.exp(s * .65); tot += w; u.forEach((v, k) => { W[k] += w * v; }); }
  return W.map((v, k) => { const mine = log.filter(q => q.k === k), y = mine.filter(q => q.keep).length, n = mine.length - y; return clamp(v / tot + .22 * y - .3 * n, .001, 2); });
}
/** What goes on the shelf: mostly the top of the list. open = the share kept for things it knows nothing about. */
export function shelf(log, open = 0, r = Math.random) {
  const push = Math.min(1, log.length / 5), w = wants(log).map(v => Math.pow(v, 1 + 1.9 * push)), base = SLOTS - Math.round(SLOTS * open), t = w.reduce((a, b) => a + b, 0), n = w.map(v => v / t * base), S = n.map(Math.floor); if (!log.length) return KINDS.flatMap((_, k) => [k, k, k]);
  let left = base - S.reduce((a, b) => a + b, 0); for (const k of n.map((v, i) => [v - S[i], i]).sort((a, b) => b[0] - a[0]).map(x => x[1])) { if (left-- <= 0) break; S[k]++; }
  const out = S.flatMap((c, k) => Array(c).fill(k)); if (open) { const few = KINDS.map((_, k) => k).sort((a, b) => S[a] - S[b]); for (let i = 0; out.length < SLOTS; i++) out.push(few[i % 6]); } return out;
}
export function next(log, open = 0, r = Math.random) { const S = shelf(log, open, r); if (!log.length) return r() * 8 | 0; const lastK = log[log.length - 1].k; for (let i = 0; i < 6; i++) { const k = S[r() * S.length | 0]; if (k !== lastK || i > 3) return k; } return S[0]; }
export const kinds = S => new Set(S).size;
