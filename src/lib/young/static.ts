/**
 * Picture from static: a real, very small diffusion machine.
 *
 * Big picture makers are trained to do one thing: look at a noisy picture and guess what
 * it looked like before the noise. Do that again and again, starting from pure static,
 * and a picture appears. Here the "guess" is worked out exactly from 24 drawings: how
 * much does this noisy patch look like the same patch of each drawing? (For a small set
 * of examples this is the best possible answer, so there is nothing to train.)
 *
 * `piece` is how big a patch the machine looks at. The whole picture: it can only rebuild
 * a drawing it has seen. Small pieces: every corner makes its own choice, so new pictures
 * appear, and so do mistakes like a fish with two tails.
 */
import type { Bi } from "../i18n";
import { STATIC_B64 } from "./data/doodles.ts";
import { raster, unpackDrawings } from "./doodle.ts";
import { rng } from "./fleet.ts";

export const PX = 48;
export const STEPS = 48;
export const THINGS = ["cat", "fish", "house", "tree", "sailboat", "butterfly"] as const;
export type Thing = (typeof THINGS)[number];
export const THING_NAME: Record<Thing, Bi> = {
  cat: { en: "cat", fr: "chat" }, fish: { en: "fish", fr: "poisson" }, house: { en: "house", fr: "maison" },
  tree: { en: "tree", fr: "arbre" }, sailboat: { en: "sailboat", fr: "voilier" }, butterfly: { en: "butterfly", fr: "papillon" },
};
/** Patch radius in pixels; 0 means "the whole picture at once". */
export const PIECES = [0, 11, 5] as const;

const cache = new Map<Thing, Float32Array[]>();
export function album(t: Thing): Float32Array[] {
  let a = cache.get(t);
  if (!a) {
    // -1 is paper, 1 is ink, the usual scale for these machines.
    a = unpackDrawings(STATIC_B64[t]).map(d => raster(d, PX, 15).map(v => v * 2 - 1));
    cache.set(t, a);
  }
  return a;
}

export function noise(seed: number): Float32Array {
  const r = rng(seed), out = new Float32Array(PX * PX);
  for (let i = 0; i < out.length; i++) out[i] = Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283185 * r());
  return out;
}

const HI = 12, LO = 0.06;
/** How much static is left at step i (0 = all static, STEPS = clear). */
export const sigma = (i: number) => (i >= STEPS ? 0 : (HI ** (1 / 5) + (i / (STEPS - 1)) * (LO ** (1 / 5) - HI ** (1 / 5))) ** 5);

/** Sum of a picture over a (2r+1) square around every pixel. */
function boxSum(a: Float32Array, r: number, tmp: Float32Array, out: Float32Array) {
  for (let y = 0; y < PX; y++) { let s = 0; for (let x = -r; x < PX; x++) { if (x + r < PX) s += a[y * PX + x + r]; if (x - r - 1 >= 0) s -= a[y * PX + x - r - 1]; if (x >= 0) tmp[y * PX + x] = s; } }
  for (let x = 0; x < PX; x++) { let s = 0; for (let y = -r; y < PX; y++) { if (y + r < PX) s += tmp[(y + r) * PX + x]; if (y - r - 1 >= 0) s -= tmp[(y - r - 1) * PX + x]; if (y >= 0) out[y * PX + x] = s; } }
}

/** The best guess at the clear picture behind `x`, given `s` static on top. `who` gets the most-copied drawing. */
export function clean(x: Float32Array, s: number, ex: Float32Array[], piece: number): Float32Array {
  const n = PX * PX, inv = 1 / (2 * s * s), out = new Float32Array(n);
  if (piece === 0) {
    const e = ex.map(y => { let d = 0; for (let i = 0; i < n; i++) { const q = x[i] - y[i]; d += q * q; } return -d * inv; });
    const top = Math.max(...e), w = e.map(v => Math.exp(v - top)), sum = w.reduce((p, q) => p + q, 0);
    ex.forEach((y, k) => { const f = w[k] / sum; if (f > 1e-5) for (let i = 0; i < n; i++) out[i] += f * y[i]; });
    return out;
  }
  const tmp = new Float32Array(n), d2 = new Float32Array(n), E = ex.map(() => new Float32Array(n)), top = new Float32Array(n).fill(-Infinity);
  ex.forEach((y, k) => {
    for (let i = 0; i < n; i++) { const q = x[i] - y[i]; d2[i] = q * q; }
    boxSum(d2, piece, tmp, E[k]);
    for (let i = 0; i < n; i++) { E[k][i] = -E[k][i] * inv; if (E[k][i] > top[i]) top[i] = E[k][i]; }
  });
  const sum = new Float32Array(n);
  ex.forEach((y, k) => { for (let i = 0; i < n; i++) { const w = Math.exp(E[k][i] - top[i]); sum[i] += w; out[i] += w * y[i]; } });
  for (let i = 0; i < n; i++) out[i] /= sum[i];
  return out;
}

/** Every step from static to picture, scaled so 0 is paper and 1 is ink. Frame 0 is pure static. */
export function develop(t: Thing, seed: number, piece: number): Float32Array[] {
  const ex = album(t), start = noise(seed), n = PX * PX, frames: Float32Array[] = [];
  let x = start.map(v => v * sigma(0));
  for (let i = 0; i < STEPS; i++) {
    const s = sigma(i), nx = sigma(i + 1), guess = clean(x, s, ex, piece), k = Math.sqrt(1 + s * s);
    // Shown at a steady contrast, so the static looks like static and not like a white page.
    frames.push(x.map(v => Math.min(1, Math.max(0, 0.5 + (v / k) * 0.5))));
    const y = new Float32Array(n);
    for (let p = 0; p < n; p++) y[p] = guess[p] + (nx / s) * (x[p] - guess[p]);
    x = y;
  }
  frames.push(x.map(v => Math.min(1, Math.max(0, (v + 1) / 2))));
  return frames;
}

/** Which drawing in the album is closest to this picture, and how close (0 = the same, 1 = nothing alike). */
export function closest(picture: Float32Array, t: Thing): { index: number; gap: number } {
  let index = 0, gap = Infinity;
  album(t).forEach((y, k) => {
    let d = 0, ink = 1e-6;
    for (let i = 0; i < y.length; i++) { const v = (y[i] + 1) / 2; d += (v - picture[i]) ** 2; ink += v * v + picture[i] ** 2; }
    if (d / ink < gap) { gap = d / ink; index = k; }
  });
  return { index, gap };
}
