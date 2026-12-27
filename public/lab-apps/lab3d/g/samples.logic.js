// The helper's mind at the sample bench: four things it can measure on a slide, and four weights that it learns.
import { gauss, clamp, shuffle } from '../kit.js';
// hairs, parts inside, straight edges: how much of each a kind really has
export const KIND = { paramecium: [1, .9, .8, .1], amoeba: [1, 0, .7, .1], flea: [1, .8, .9, .15], rotifer: [1, .7, .8, .2], spirogyra: [1, 0, .9, .6], volvox: [1, .15, .85, .05], diatom: [1, 0, .65, .9], euglena: [1, .3, .75, .1], bubble: [0, 0, .05, 0], sand: [0, 0, .15, .9], fibre: [0, .15, .1, .5], plastic: [0, 0, .05, .8], salt: [0, 0, .1, 1], glass: [0, 0, .05, .95], oil: [0, 0, .12, 0], soot: [0, .15, .2, .45] };
let id = 0;
export const slide = (kind, green, r = Math.random) => { const [a, h, n, s] = KIND[kind], q = v => clamp(v + .1 * gauss(r)) * 2 - 1; return { id: ++id, kind, alive: !!a, green, seed: 1 + (r() * 9999 | 0), f: [green ? 1 : -1, q(h), q(n), q(s)] }; };
export const tray1 = (r = Math.random) => shuffle([...['paramecium', 'spirogyra', 'amoeba', 'volvox', 'euglena'].map(k => slide(k, true, r)), ...['bubble', 'sand', 'fibre', 'salt', 'oil'].map(k => slide(k, false, r))], r);
export const tray2 = (r = Math.random) => shuffle([slide('flea', true, r), slide('diatom', false, r), slide('rotifer', false, r), slide('amoeba', false, r), slide('plastic', true, r), slide('bubble', true, r), slide('glass', true, r), slide('soot', false, r)], r);
export const exam = (r = Math.random) => shuffle([slide('flea', false, r), slide('rotifer', false, r), slide('diatom', false, r), slide('paramecium', false, r), slide('bubble', true, r), slide('plastic', true, r), slide('glass', true, r), slide('sand', true, r)], r);
/** Learns by small corrections, starting from nothing. It is never told what any of the four things means. */
export function learn(slides, rounds = 160) { const w = [0, 0, 0, 0, 0]; for (let k = 0; k < rounds; k++) { const g = [0, 0, 0, 0, 0]; for (const s of slides) { const e = 1 / (1 + Math.exp(-score(w, s))) - (s.alive ? 1 : 0); s.f.forEach((v, i) => { g[i] += e * v; }); g[4] += e; } for (let i = 0; i < 5; i++) w[i] -= .35 * (g[i] / slides.length + (i < 4 ? .02 * w[i] : 0)); } return w; }
export const score = (w, s) => s.f.reduce((a, v, i) => a + w[i] * v, w[4]);
export const says = (w, s) => score(w, s) > 0;
export const looks = w => { const a = w.slice(0, 4).map(Math.abs), t = a.reduce((x, y) => x + y, 0) || 1; return a.map(v => v / t); };
