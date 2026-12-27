// A small network, 3 > 4 > 4 > 2, in which six connections have a brass dial. The rest were set at the workshop.
const c = v => (v < 0 ? .12 * v : v > 1 ? 1 + .12 * (v - 1) : v);          // a globe is dark below 0 and full at 1, with a faint slope so that small turns always show
export const DIALS = [{ l: 0, a: 0, b: 0 }, { l: 0, a: 1, b: 1 }, { l: 1, a: 1, b: 0 }, { l: 1, a: 1, b: 1 }, { l: 1, a: 2, b: 1 }, { l: 2, a: 0, b: 0 }], MIN = -3, MAX = 3, STEP = .5;
const F = [[[0, .1, 0, .3], [.1, 0, 0, .2], [0, 0, 1, .3]], [[1.2, .1, .5, 0], [0, 0, .1, .4], [0, 0, 0, .5], [.05, .05, .2, .2]], [[0, 0], [0, 1.4], [.1, 0], [0, .1]]];
export const net = d => { const w = F.map(m => m.map(r => [...r])); DIALS.forEach((q, i) => { w[q.l][q.a][q.b] = d[i]; }); return w; };
/** Light goes in on the left and is weakened, passed on or blocked at every step. */
export function run(w, x) { const A = [x]; for (const m of w) { const p = A[A.length - 1]; A.push(m[0].map((_, j) => c(p.reduce((s, v, i) => s + v * m[i][j], 0)))); } return A; }
export const CASES = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [i >> 2 & 1, i >> 1 & 1, i & 1]);          // dry, hot, windy
export const JOBS = { tomato: ([d, h, w]) => [d && !h ? 1 : 0, h && !w ? 1 : 0], fern: ([d, h, w]) => [d || h ? 1 : 0, h || w ? 1 : 0] };
export const right = (o, y) => o.every((v, i) => (v > .5 ? 1 : 0) === y[i]);
export function mark(d, job) { const w = net(d); let ok = 0, e = 0; for (const x of CASES) { const A = run(w, x), o = A[3], y = JOBS[job](x); if (right(o, y)) ok++; o.forEach((v, i) => { e += (v - y[i]) ** 2; }); } return { ok, err: e / 16 }; }
/** One small turn: try every dial a notch each way, keep the turn that lowers the error most. */
export function turn(d, job) { let b = null, be = mark(d, job).err - 1e-9; for (let i = 0; i < 6; i++) for (const s of [-STEP, STEP]) { const v = d[i] + s; if (v < MIN || v > MAX) continue; const q = [...d]; q[i] = v; const e = mark(q, job).err; if (e < be) { be = e; b = { i, s, d: q, err: e }; } } return b; }
export const FIRST = [.5, 0, 1, -.5, 1.5, .5];
