// The word globe's numbers: how alike two words are, and which words to offer next.
import { WORDS, VEC, DIMS } from './words.data.js';
import { shuffle } from '../kit.js';
export { WORDS }; export const N = WORDS.length; let V = null;
function vec() { if (V) return V; const s = atob(VEC), q = new Int8Array(s.length); for (let i = 0; i < q.length; i++) q[i] = s.charCodeAt(i); V = new Float32Array(q.length); for (let i = 0; i < N; i++) { let z = 0; for (let k = 0; k < DIMS; k++) z += q[i * DIMS + k] ** 2; z = Math.sqrt(z); for (let k = 0; k < DIMS; k++) V[i * DIMS + k] = q[i * DIMS + k] / z; } return V; }
export const like = (a, b) => { const v = vec(); let s = 0; for (let k = 0; k < DIMS; k++) s += v[a * DIMS + k] * v[b * DIMS + k]; return s; };
/** Every word, from the most to the least like word i. The word itself comes first, with rank 0. */
export const order = i => WORDS.map((_, j) => j).sort((a, b) => (b === i) - (a === i) || like(i, b) - like(i, a));
const EASY = 'water fire snow moon ocean mountain volcano tree flower garden winter night gold cat dog lion horse eagle fish whale snake bee elephant bread cheese chocolate pizza apple tomato coffee castle bridge school hospital kitchen window bed clock car train airplane ship bicycle rocket telescope robot computer camera king teacher doctor farmer pilot artist singer detective pirate baby mother piano guitar book poem movie hockey chess sword crown treasure hammer umbrella heart brain dream medicine penguin rainbow lighthouse'.split(' ');
export const SECRETS = EASY.map(w => WORDS.findIndex(x => x[0] === w)).filter(i => i >= 0);
export const warm = r => (r === 0 ? 1 : Math.max(0, 1 - Math.log(r + 1) / Math.log(N)));                 // 0 cold, 1 found
/** Eight words to try: some near the best guesses so far, some from far away. */
export function offer(tried, secret, r = Math.random) {
  const used = new Set(tried.map(g => g.i)), out = [], push = i => { if (!used.has(i) && !out.includes(i)) out.push(i); }, best = [...tried].sort((a, b) => a.rank - b.rank);
  if (best.length) { for (const [g, n] of [[best[0], 4], [best[1] || best[0], 6]]) { for (const j of shuffle(order(g.i).slice(1, 13), r)) { if (out.length >= n) break; push(j); } } }
  let guard = 0; while (out.length < 8 && guard++ < 4000) { const j = r() * N | 0; if (!best.length && j === secret) continue; if (out.every(k => like(j, k) < .32) || guard > 2000) push(j); } return shuffle(out, r);
}
const flat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[ıİ]/g, 'i').toLowerCase().replace(/œ/g, 'oe').trim();
export function find(txt, L) { const q = flat(txt); if (!q) return -1; let i = WORDS.findIndex(w => flat(w[L]) === q); if (i < 0) i = WORDS.findIndex(w => flat(w[L]).replace(/ \(.*/, '') === q); if (i < 0 && L === 0 && q.endsWith('s')) i = WORDS.findIndex(w => flat(w[0]) === q.slice(0, -1)); return i; }
