// The river table's mind: storms over six hills, a river that answers to only some of them, and a model that learns from three gauges.
// All numbers are invented for teaching.
import { gauss, clamp } from '../kit.js';
export const SPOTS = [{ k: 'A', x: -.92, y: .3 }, { k: 'B', x: -.9, y: -.33 }, { k: 'C', x: -.4, y: .33 }, { k: 'D', x: -.46, y: -.36 }, { k: 'E', x: .5, y: .34 }, { k: 'F', x: .86, y: -.34 }];
export const PULL = [.62, .56, .46, .22, 0, 0], BASE = .7, BANK = 1.6;       // metres of river per 100 mm of rain on that hill
export function storm(r = Math.random, near = null) {
  const s = near || { x: -1.15 + 2.3 * r(), y: -.45 + .9 * r(), w: .3 + .42 * r(), peak: 45 + 85 * r() };
  const rain = SPOTS.map(p => clamp(s.peak * Math.exp(-(((p.x - s.x) / s.w) ** 2 + ((p.y - s.y) / (s.w * .95)) ** 2) / 2) + 5 * gauss(r) + 3, 0, 150));
  return { ...s, rain, level: BASE + rain.reduce((a, v, i) => a + PULL[i] * v / 100, 0) + .05 * gauss(r) };
}
/** Least squares with a little caution: finds how much each gauge matters. */
export function fit(storms, at) {
  const n = at.length + 1, A = Array.from({ length: n }, () => new Array(n + 1).fill(0));
  for (const s of storms) { const x = [1, ...at.map(i => s.rain[i] / 100)]; for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) A[i][j] += x[i] * x[j]; A[i][n] += x[i] * s.level; } }
  for (let i = 1; i < n; i++) A[i][i] += .02 * storms.length;
  for (let i = 0; i < n; i++) { let q = i; for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[q][i])) q = k;[A[i], A[q]] = [A[q], A[i]]; for (let k = 0; k < n; k++) if (k !== i) { const f = A[k][i] / A[i][i]; for (let j = i; j <= n; j++) A[k][j] -= f * A[i][j]; } }
  return A.map((a, i) => a[n] / a[i]);
}
export const guess = (w, reads) => w[0] + reads.reduce((a, v, i) => a + w[i + 1] * v / 100, 0);
export const miss = (w, at, storms) => storms.reduce((a, s) => a + Math.abs(guess(w, at.map(i => s.rain[i])) - s.level), 0) / storms.length;
export const STORMS = 6, BREAK = 3;
/** The gauge that the model leans on most: the one worth breaking. */
export const key = w => { let b = 1; for (let i = 2; i < w.length; i++) if (w[i] > w[b]) b = i; return b - 1; };
/** A storm that truly floods the town and that the broken gauge hides. */
export function trap(w, at, broken, r = Math.random) {
  let best = null, bs = -9; for (let k = 0; k < 4000; k++) { const c = SPOTS[at[broken]], s = storm(r, { x: c.x + .15 * gauss(r), y: c.y + .1 * gauss(r), w: .45 + .3 * r(), peak: 110 + 30 * r() }), g = guess(w, at.map((i, q) => (q === broken ? 2 : s.rain[i]))); if (s.level > BANK + .15 && g < BANK - .1) return s; const v = Math.min(s.level - BANK, .3) - Math.max(0, g - BANK) * 2; if (v > bs) { bs = v; best = s; } } return best;
}
