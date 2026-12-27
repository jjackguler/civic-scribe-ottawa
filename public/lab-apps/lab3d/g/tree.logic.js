// Eight finds, ten questions, and a tree that has room for three questions in a row.
export const FINDS = ['key', 'cone', 'acorn', 'bark', 'feather', 'antler', 'shell', 'pebble'];
const Y = (...a) => FINDS.map(f => a.includes(f));
export const ASK = { plant: Y('key', 'cone', 'acorn', 'bark'), wind: Y('key', 'bark', 'feather'), seed: Y('key', 'cone', 'acorn'), regrow: Y('feather', 'antler', 'bark', 'key', 'acorn', 'cone'), animal: Y('feather', 'antler', 'shell'), spiral: Y('cone', 'shell'), click: Y('acorn', 'antler', 'shell', 'pebble'), yearly: Y('feather', 'antler'), big: Y('antler'), forest: Y(...FINDS) };
delete ASK.regrow;
export const QS = Object.keys(ASK);
/** Nodes 0..6 of the tree: 0 at the top, children 2i+1 (yes) and 2i+2 (no). Bowls 0..7 from yes-yes-yes to no-no-no. */
export function flow(q) { const at = Array.from({ length: 7 }, () => []), bowl = Array.from({ length: 8 }, () => []); FINDS.forEach((f, i) => { let n = 0; for (let l = 0; l < 3; l++) { at[n].push(i); if (!q[n]) return; n = 2 * n + (ASK[q[n]][i] ? 1 : 2); } bowl[n - 7].push(i); }); return { at, bowl }; }
export const path = (q, has) => { let n = 0; const P = []; for (let l = 0; l < 3; l++) { if (!q[n]) return P; const y = has(q[n]); P.push(y); n = 2 * n + (y ? 1 : 2); } return P; };
/** The machine's way: at every fork take the question that splits the pile most evenly. */
export function grow(from = []) { const q = [...from]; while (q.length < 7) q.push(null); for (let n = 0; n < 7; n++) { const S = flow(q.map((v, i) => (i < n ? v : null))).at[n]; let b = null, bs = -1; for (const k of QS) { const y = S.filter(i => ASK[k][i]).length, s = Math.min(y, S.length - y); let look = 0; if (n < 3) { for (const side of [true, false]) { const part = S.filter(i => ASK[k][i] === side); look += Math.max(0, ...QS.map(z => { const v = part.filter(i => ASK[z][i]).length; return Math.min(v, part.length - v); })); } } const v = s * 10 + look; if (v > bs) { bs = v; b = k; } } q[n] = b; } return q; }
export const alone = q => flow(q).bowl.filter(b => b.length === 1).length;
// things from outside the forest, answered as honestly as the questions allow
export const NEW = { puck: ['click'], cap: ['click'], glove: [], egg: ['animal', 'forest'] };
export const has = (thing, k) => NEW[thing].includes(k);
