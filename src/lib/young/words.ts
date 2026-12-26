/**
 * Word mixer: real arithmetic on a real map of meaning (GloVe, learned by counting which
 * words keep each other company). No list of recipes and no chatbot: every answer below
 * is worked out from the numbers, in the page.
 */
import { DIMS, VECTORS_B64, WORDS } from "./data/word-map.ts";
import { bytes } from "./doodle.ts";

export { WORDS };
export const N = WORDS.length;
export const INDEX = new Map(WORDS.map((w, i) => [w[0], i]));
let vec: Float32Array | null = null;
function vectors(): Float32Array {
  if (vec) return vec;
  const q = new Int8Array(bytes(VECTORS_B64).buffer), v = new Float32Array(q.length);
  for (let i = 0; i < N; i++) { let s = 0; for (let k = 0; k < DIMS; k++) s += q[i * DIMS + k] ** 2; s = Math.sqrt(s); for (let k = 0; k < DIMS; k++) v[i * DIMS + k] = q[i * DIMS + k] / s; }
  return (vec = v);
}
export function likeness(a: number, b: number) { const v = vectors(); let s = 0; for (let k = 0; k < DIMS; k++) s += v[a * DIMS + k] * v[b * DIMS + k]; return s; }

function near(target: Float32Array, not: number[], count: number) {
  const v = vectors(); let len = 0;
  for (let k = 0; k < DIMS; k++) len += target[k] ** 2;
  len = Math.sqrt(len) || 1;
  const all: { i: number; score: number }[] = [];
  for (let i = 0; i < N; i++) { if (not.includes(i)) continue; let s = 0; for (let k = 0; k < DIMS; k++) s += v[i * DIMS + k] * target[k]; all.push({ i, score: s / len }); }
  return all.sort((p, q) => q.score - p.score).slice(0, count);
}
/** The words closest to both: a + b. */
export function mix(a: number, b: number, count = 3) {
  const v = vectors(), t = new Float32Array(DIMS);
  for (let k = 0; k < DIMS; k++) t[k] = v[a * DIMS + k] + v[b * DIMS + k];
  return near(t, [a, b], count);
}
let table: Float32Array | null = null;
/** Just the winner of a + b, from a table of likeness; quick enough to search thousands of pairs for a hint. */
export function mixTop(a: number, b: number): number {
  if (!table) { table = new Float32Array(N * N); for (let i = 0; i < N; i++) for (let j = i; j < N; j++) table[i * N + j] = table[j * N + i] = likeness(i, j); }
  let best = -Infinity, at = 0;
  for (let i = 0; i < N; i++) { if (i === a || i === b) continue; const s = table[a * N + i] + table[b * N + i]; if (s > best) { best = s; at = i; } }
  return at;
}
/** Same jump: a is to b as c is to ... (b - a + c). */
export function jump(a: number, b: number, c: number, count = 3) {
  const v = vectors(), t = new Float32Array(DIMS);
  for (let k = 0; k < DIMS; k++) t[k] = v[b * DIMS + k] - v[a * DIMS + k] + v[c * DIMS + k];
  return near(t, [a, b, c], count);
}
/** The words on everyone's shelf at the start. */
export const STARTERS = ["water", "fire", "tree", "king", "bird", "moon", "ship", "music", "snow", "sand", "game", "heart"];
/** Words to hunt for: each can be reached from the starters (checked in scripts/young-lab-test.ts). */
export const QUESTS = ["spacecraft", "forest", "queen", "guitar", "robot", "dragon", "hockey", "volcano", "bee", "detective", "penguin", "pirate"];
/** a : b = c : ?, all of which the numbers get right. */
export const JUMPS: [string, string, string, string][] = [
  ["king", "queen", "prince", "princess"],
  ["france", "paris", "japan", "tokyo"],
  ["teacher", "school", "doctor", "hospital"],
  ["farmer", "farm", "chef", "kitchen"],
  ["singer", "song", "writer", "book"],
  ["astronaut", "spacecraft", "sailor", "ship"],
];
/** ... and some it gets wrong, on purpose left in. */
export const MISSES: [string, string, string, string][] = [
  ["bird", "nest", "bear", "cave"],
  ["bee", "honey", "cow", "milk"],
  ["france", "paris", "canada", "ottawa"],
];
