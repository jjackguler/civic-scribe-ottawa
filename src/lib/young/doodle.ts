/**
 * The Doodle guesser: turns strokes into 28 x 28 squares, then runs a small neural
 * network over them. Everything happens in the page: no drawing leaves the device.
 * No canvas is needed, so the same code is tested in scripts/young-lab-test.ts.
 */
import type { Bi } from "../i18n";
import { MODEL_B64, MODEL_SCALES } from "./data/doodle-model.ts";
import { OFF_LIST_B64, SAMPLES_B64 } from "./data/doodles.ts";

export type Stroke = { x: number[]; y: number[] };
export const SIDE = 28;

export const DOODLE_WORDS = [
  "cat", "fish", "house", "tree", "flower", "star", "bicycle", "umbrella", "sailboat", "apple",
  "cloud", "eyeglasses", "ladder", "pizza", "snowman", "butterfly", "key", "mushroom", "car", "moon",
] as const;
export type DoodleWord = (typeof DOODLE_WORDS)[number];
export const DOODLE_NAME: Record<DoodleWord, Bi> = {
  cat: { en: "cat", fr: "chat" }, fish: { en: "fish", fr: "poisson" }, house: { en: "house", fr: "maison" },
  tree: { en: "tree", fr: "arbre" }, flower: { en: "flower", fr: "fleur" }, star: { en: "star", fr: "étoile" },
  bicycle: { en: "bicycle", fr: "vélo" }, umbrella: { en: "umbrella", fr: "parapluie" }, sailboat: { en: "sailboat", fr: "voilier" },
  apple: { en: "apple", fr: "pomme" }, cloud: { en: "cloud", fr: "nuage" }, eyeglasses: { en: "glasses", fr: "lunettes" },
  ladder: { en: "ladder", fr: "échelle" }, pizza: { en: "pizza", fr: "pizza" }, snowman: { en: "snowman", fr: "bonhomme de neige" },
  butterfly: { en: "butterfly", fr: "papillon" }, key: { en: "key", fr: "clé" }, mushroom: { en: "mushroom", fr: "champignon" },
  car: { en: "car", fr: "voiture" }, moon: { en: "moon", fr: "lune" },
};

export function bytes(b64: string): Uint8Array {
  const s = atob(b64), out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

/** Unpack drawings: number of strokes, then for each stroke its length, x values and y values. */
export function unpackDrawings(b64: string): Stroke[][] {
  const b = bytes(b64), out: Stroke[][] = [];
  let k = 0;
  while (k < b.length) {
    const n = b[k++], d: Stroke[] = [];
    for (let i = 0; i < n; i++) { const m = b[k++]; d.push({ x: [...b.subarray(k, k + m)], y: [...b.subarray(k + m, k + 2 * m)] }); k += 2 * m; }
    out.push(d);
  }
  return out;
}
export const sampleDrawings = (w: DoodleWord) => unpackDrawings(SAMPLES_B64[w]);

/**
 * Draw strokes into a small square picture (0 = paper, 1 = ink). The drawing is first
 * moved to the middle and stretched to fit, so where and how big you draw does not matter.
 */
export function raster(strokes: Stroke[], side = SIDE, line = 16): Float32Array {
  const img = new Float32Array(side * side);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const s of strokes) for (let i = 0; i < s.x.length; i++) { x0 = Math.min(x0, s.x[i]); x1 = Math.max(x1, s.x[i]); y0 = Math.min(y0, s.y[i]); y1 = Math.max(y1, s.y[i]); }
  if (x0 === Infinity) return img;
  const big = Math.max(x1 - x0, y1 - y0, 1), k = ((256 / big) * side) / 304;
  const ox = side / 2 - ((x0 + x1) / 2) * k, oy = side / 2 - ((y0 + y1) / 2) * k, half = (line * side) / 304 / 2;
  const seg = (ax: number, ay: number, bx: number, by: number) => {
    const pad = half + 1, dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy;
    for (let y = Math.max(0, Math.floor(Math.min(ay, by) - pad)); y <= Math.min(side - 1, Math.ceil(Math.max(ay, by) + pad)); y++)
      for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - pad)); x <= Math.min(side - 1, Math.ceil(Math.max(ax, bx) + pad)); x++) {
        const px = x + 0.5 - ax, py = y + 0.5 - ay, t = len ? Math.max(0, Math.min(1, (px * dx + py * dy) / len)) : 0;
        const v = Math.min(1, half + 0.5 - Math.hypot(px - t * dx, py - t * dy)), at = y * side + x;
        if (v > img[at]) img[at] = v;
      }
  };
  for (const s of strokes) {
    const n = s.x.length;
    if (n === 1) seg(s.x[0] * k + ox, s.y[0] * k + oy, s.x[0] * k + ox, s.y[0] * k + oy);
    for (let i = 1; i < n; i++) seg(s.x[i - 1] * k + ox, s.y[i - 1] * k + oy, s.x[i] * k + ox, s.y[i] * k + oy);
  }
  return img;
}

type Layer = { w: Float32Array; b: Float32Array };
let net: Layer[] | null = null;
const CH = [1, 16, 32, 48], WORDS_N = DOODLE_WORDS.length;

function brain(): Layer[] {
  if (net) return net;
  const q = new Int8Array(bytes(MODEL_B64).buffer);
  let k = 0, s = 0;
  const take = (n: number) => { const out = new Float32Array(n), m = MODEL_SCALES[s++]; for (let i = 0; i < n; i++) out[i] = q[k + i] * m; k += n; return out; };
  net = [0, 1, 2].map(i => ({ w: take(9 * CH[i] * CH[i + 1]), b: take(CH[i + 1]) }));
  net.push({ w: take(4 * 4 * 48 * WORDS_N), b: take(WORDS_N) });
  return net;
}

/** How sure the network is of each word; the numbers add up to 1. */
export function guess(img: Float32Array): number[] {
  const L = brain();
  let x = img, side = SIDE;
  for (let l = 0; l < 3; l++) {
    const cin = CH[l], cout = CH[l + 1], out = Math.ceil(side / 2), y = new Float32Array(out * out * cout), { w, b } = L[l];
    for (let r = 0; r < out; r++) for (let c = 0; c < out; c++) {
      const at = (r * out + c) * cout;
      for (let o = 0; o < cout; o++) y[at + o] = b[o];
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
        const yy = r * 2 + i - 1, xx = c * 2 + j - 1;
        if (yy < 0 || xx < 0 || yy >= side || xx >= side) continue;
        for (let m = 0; m < cin; m++) {
          const v = x[(yy * side + xx) * cin + m];
          if (v === 0) continue;
          const wk = ((i * 3 + j) * cin + m) * cout;
          for (let o = 0; o < cout; o++) y[at + o] += v * w[wk + o];
        }
      }
      for (let o = 0; o < cout; o++) if (y[at + o] < 0) y[at + o] = 0;
    }
    x = y; side = out;
  }
  const { w, b } = L[3], z = Array.from(b);
  for (let i = 0; i < x.length; i++) if (x[i]) for (let o = 0; o < WORDS_N; o++) z[o] += x[i] * w[i * WORDS_N + o];
  const top = Math.max(...z), e = z.map(v => Math.exp(v - top)), sum = e.reduce((p, q) => p + q, 0);
  return e.map(v => v / sum);
}

/**
 * What convinced it: cover one small patch of the drawing at a time and see how much
 * surer or less sure the network gets. Positive = that patch helped this guess.
 */
export function evidence(img: Float32Array, word: number, patch = 5): Float32Array {
  const base = guess(img)[word], heat = new Float32Array(SIDE * SIDE), seen = new Float32Array(SIDE * SIDE);
  for (let y = 0; y < SIDE; y += 2) for (let x = 0; x < SIDE; x += 2) {
    const c = img.slice();
    let ink = 0;
    for (let i = 0; i < patch; i++) for (let j = 0; j < patch; j++) { const yy = y + i - 2, xx = x + j - 2; if (yy >= 0 && xx >= 0 && yy < SIDE && xx < SIDE) { ink += c[yy * SIDE + xx]; c[yy * SIDE + xx] = 0; } }
    const d = ink > 0.2 ? base - guess(c)[word] : 0;
    for (let i = 0; i < patch; i++) for (let j = 0; j < patch; j++) { const yy = y + i - 2, xx = x + j - 2; if (yy >= 0 && xx >= 0 && yy < SIDE && xx < SIDE) { heat[yy * SIDE + xx] += d; seen[yy * SIDE + xx]++; } }
  }
  let m = 1e-6;
  for (let i = 0; i < heat.length; i++) { heat[i] = seen[i] ? heat[i] / seen[i] : 0; m = Math.max(m, Math.abs(heat[i])); }
  for (let i = 0; i < heat.length; i++) heat[i] /= m;
  return heat;
}

/** Things the network was never shown. Whatever you ask, it can only answer with one of its twenty words. */
export const OFF_LIST: { id: string; name: Bi }[] = [
  { id: "guitar", name: { en: "guitar", fr: "guitare" } },
  { id: "banana", name: { en: "banana", fr: "banane" } },
  { id: "octopus", name: { en: "octopus", fr: "pieuvre" } },
];
export const offListDrawing = (id: string) => unpackDrawings(OFF_LIST_B64[id])[0];
