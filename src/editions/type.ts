/**
 * Headlines set the way a poster printer sets them: every line fills the whole measure.
 * The letters are chosen for the news, not for the page (faceFor), so the front page looks
 * different from one day to the next, and a reader can tell a money story from a law story
 * before reading a word:
 *   wood    the everyday face. Its letters stretch or squeeze until the line is full
 *   price   money: a shopkeeper's painted sign
 *   talk    voices, companions, chat: soft and round
 *   lock    safety, security, secrets: stencilled, like a crate
 *   gothic  law, courts and government: the old letter of the newspapers
 *   melt    climate, energy, water: letters that have started to melt
 * Everything is worked out from the widths in type-metrics.ts, on the server, with no measuring in
 * the browser. Two settings of each headline are written, one for a wide column and one for a
 * narrow one (src/paper.css shows the right one). They are drawn from attributes, so the page holds the
 * sentence once: for screen readers, for search engines and for whoever copies it.
 */
import { CHARS, FACES, type Face } from "./type-metrics";

export type { Face };
type Line = { text: string; size: number; wdth: number | null; top: number; bottom: number };

const WIDTHS = [50, 75, 100, 125, 150];
const table = new Map<Face, Record<string, number>[]>();
function widths(face: Face): Record<string, number>[] {
  let t = table.get(face);
  if (!t) {
    const chars = [...CHARS];
    t = FACES[face].adv.map(row => Object.fromEntries(row.split(" ").map((n, i) => [chars[i], Number(n) / 1000])));
    table.set(face, t);
  }
  return t;
}
const plain = (ch: string) => (/\s/.test(ch) ? " " : ch === "\u2011" ? "-" : ch);
/** The width of a text at type size 1. */
export function advance(face: Face, text: string, wdth = 100): number {
  const t = widths(face), at = t.length === 1 ? 0 : Math.max(0, Math.min(3.9999, (wdth - 50) / 25)), i = Math.floor(at), k = at - i;
  let sum = 0;
  for (const raw of text) {
    const ch = plain(raw), key = ch in t[0] ? ch : (ch.normalize("NFD")[0] ?? "n"), a = t[i][key] ?? 0.62;
    sum += t.length === 1 ? a : a + ((t[i + 1][key] ?? a) - a) * k;
  }
  return sum;
}

/** Words into `n` lines of about the same length. A number keeps its sign and its unit beside it. */
function breakLines(face: Face, words: string[], n: number): string[] {
  const w = words.map(x => advance(face, x)), sp = advance(face, " "), total = w.reduce((a, b) => a + b, 0) + sp * (words.length - n), mean = total / n;
  const best: { cost: number; from: number }[][] = [];
  for (let k = 0; k <= n; k++) best.push(words.map(() => ({ cost: Infinity, from: -1 })).concat({ cost: Infinity, from: -1 }));
  best[0][0].cost = 0;
  for (let k = 1; k <= n; k++) for (let e = k; e <= words.length; e++) {
    let len = -sp;
    for (let s = e - 1; s >= k - 1; s--) {
      len += w[s] + sp;
      // A short word at the end of a line reads badly: "the", "a", "de".
      const c = best[k - 1][s].cost + ((len - mean) / mean) ** 2 + (e < words.length && (words[e - 1].length < 3 || /^\d+$/.test(words[e - 1])) ? 0.05 : 0);
      if (c < best[k][e].cost) best[k][e] = { cost: c, from: s };
    }
  }
  const out: string[] = [];
  for (let k = n, e = words.length; k > 0; k--) { const s = best[k][e].from; out.unshift(words.slice(s, e).join(" ")); e = s; }
  return out;
}

const r = (n: number) => Math.round(n * 1000) / 1000;
/** Sizes are in hundredths of the column's width. */
function setLines(face: Face, lines: string[], cap: number): Line[] {
  const m = FACES[face], natural = lines.map(l => 98.6 / advance(face, l)), mean = Math.exp(natural.reduce((a, b) => a + Math.log(b), 0) / natural.length);
  return lines.map((text, i) => {
    let size = natural[i], wdth: number | null = null;
    if (face === "wood") {
      // Half of the difference goes into the size of the letters, half into their width.
      size = Math.min(cap, Math.sqrt(natural[i] * mean));
      let lo = 50, hi = 150;
      for (let k = 0; k < 24; k++) { const mid = (lo + hi) / 2; if (advance(face, text, mid) * size < 98.6) lo = mid; else hi = mid; }
      wdth = Math.round(((lo + hi) / 2) * 10) / 10;
      size = Math.min(cap, 98.6 / advance(face, text, wdth));
    } else size = Math.min(cap, size);
    const tall = /[A-ZÀÂÄÆÇÉÈÊËÎÏÔÖŒÙÛÜbdfhklt0-9%?!“”"'’&]/.test(text) ? m.top : m.x + 0.1;
    return {
      text, wdth, size: r(size),
      top: r(Math.max(tall, /[ÀÂÄÉÈÊËÎÏÔÖÙÛÜàâäéèêëîïôöùûüñ]/.test(text) ? (/[ÀÂÄÉÈÊËÎÏÔÖÙÛÜ]/.test(text) ? m.acc : Math.min(m.acc, m.top + 0.02)) : 0, /[$€£]/.test(text) ? m.money[0] : 0)),
      bottom: r(Math.max(/[gjpqyçQ]/.test(text) ? m.desc : 0, /[,;“„()«»]/.test(text) ? m.comma : 0, /[$€£]/.test(text) ? m.money[1] : 0)),
    };
  });
}
const GAP = 0.1;
const height = (ls: Line[]) => ls.reduce((a, l) => a + l.size * (l.top + l.bottom + GAP), 0);

/** The headline in as many lines as bring it closest to the wanted height (also in hundredths of the width). */
export function setType(face: Face, text: string, want: number, cap: number): Line[] {
  const words = text.trim().split(/ +/).filter(Boolean);
  let best: Line[] = [], gap = Infinity;
  for (let n = 1; n <= Math.min(9, words.length); n++) {
    const ls = setLines(face, breakLines(face, words, n), cap), d = Math.abs(height(ls) - want);
    if (d < gap) { gap = d; best = ls; }
  }
  return best;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const row = (l: Line) => {
  // The files all sit 0.9 above and 0.3 below the line; this puts the capitals at the top edge of the row.
  const lh = r(2 * l.top - 0.6);
  return `<span data-t="${esc(l.text)}" style="font-size:${l.size}cqw;height:${r(l.top + l.bottom + GAP)}em;line-height:${lh}${l.wdth === null ? "" : `;font-stretch:${l.wdth}%`}"></span>`;
};
export type Fit = { wide?: number; narrow?: number };
/** The inside of a heading: the sentence for screen readers and copies, and its two settings for the eye. */
export function typeHtml(face: Face, text: string, fit: Fit = {}): string {
  const wide = setType(face, text, fit.wide ?? 34, 24), narrow = setType(face, text, fit.narrow ?? 78, 34);
  return `<span class="wt is-${face}"><span class="sr-only">${esc(text)}</span><span class="wt-w" aria-hidden="true">${wide.map(row).join("")}</span><span class="wt-n" aria-hidden="true">${narrow.map(row).join("")}</span></span>`;
}

/** Read from the story's own words, the headline first. The first match wins, in this order. */
const TELLS: [Face, RegExp][] = [
  ["melt", /climate|wildfire|drought|heat wave|glacier|electricity|power grid|energy use|water use|climat|incendie|sécheresse|canicule|électricité|énergie/i],
  ["gothic", /\b(court|judge|lawsuit|sues?|sued|law|laws|bill|act|minister|ministry|parliament|senate|regulator|government|treaty|copyright)\b|\b(tribunal|juge|poursuit|poursuite|loi|lois|ministre|ministère|parlement|sénat|gouvernement|traité|droit d'auteur)\b/i],
  ["price", /\$\s?\d|\d\s?\$|\b(price|costs?|billion|million|funding|raises|revenue|fee|cheaper)\b|\b(prix|coûte|coût|milliards?|millions?|financement|revenus?|tarif)\b/i],
  ["lock", /\b(security|hack\w*|breach|leak\w*|locks?|safety|malicious|attack\w*|privacy|surveillance|weapon\w*|military|secret)\b|\b(sécurité|pirat\w*|fuite|verrous?|malveillant\w*|attaque\w*|vie privée|surveillance|armes?|militaire|secret)\b/i],
  // "Says" is left out: nearly every headline has it.
  ["talk", /\b(voice|speak\w*|talk\w*|chat\w*|companion|friend|conversation|assistant)\b|\b(voix|parle\w*|discut\w*|compagnon|ami|conversation|assistant)\b|[“«]/i],
];
/** One answer for both languages: the English words decide, so a story wears the same letters on both sides of the site. */
export function faceFor(headline: string): Face {
  return TELLS.find(([, re]) => re.test(headline))?.[0] ?? "wood";
}

/** The name of the paper across the page. Its letters give way to the pointer and close up behind it; the line stays full. */
export function plateHtml(name: string): string {
  const size = r(setLines("wood", [name], 40)[0].size), w = plateWidths(name, null, size);
  return `<span class="pl" style="font-size:${size}cqw" aria-hidden="true">${[...name].map((ch, i) => (ch === " " ? `<i class="is-sp"> </i>` : `<i style="font-stretch:${w[i].toFixed(1)}%">${esc(ch)}</i>`)).join("")}</span>`;
}
/** The widths of the letters with the pointer at `at` (0 to 1 along the line), or at rest with null. They always add up to the same line. */
export function plateWidths(name: string, at: number | null, size: number): number[] {
  const chars = [...name], n = chars.length;
  const want = chars.map((_, i) => (at === null ? 1 + 0.42 * Math.cos((i / (n - 1)) * Math.PI * 4) : 0.55 + 1.6 * Math.exp(-(((i + 0.5) / n - at) ** 2) / 0.012)));
  let lo = 20, hi = 260;
  const set = (base: number) => want.map(w => Math.max(50, Math.min(150, base * w)));
  for (let k = 0; k < 22; k++) { const mid = (lo + hi) / 2, w = set(mid); if (chars.reduce((a, ch, i) => a + advance("wood", ch, w[i]), 0) * size < 98.6) lo = mid; else hi = mid; }
  return set((lo + hi) / 2);
}
/** `el` holds plateHtml. Moves nothing when the reader asked for less motion. */
export function wakePlate(el: HTMLElement, name: string): () => void {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const line = el.querySelector<HTMLElement>(".pl"), letters = [...el.querySelectorAll<HTMLElement>(".pl i")], size = parseFloat(line?.style.fontSize ?? "");
  if (!line || !letters.length || !size) return () => {};
  const rest = plateWidths(name, null, size), now = [...rest];
  let goal = rest, raf = 0;
  const step = () => {
    let far = 0;
    now.forEach((w, i) => { const d = goal[i] - w; far = Math.max(far, Math.abs(d)); now[i] = w + d * 0.2; letters[i].style.fontStretch = `${now[i].toFixed(1)}%`; });
    raf = far > 0.4 ? requestAnimationFrame(step) : 0;
  };
  const go = (g: number[]) => { goal = g; if (!raf) raf = requestAnimationFrame(step); };
  const move = (e: PointerEvent) => { const b = line.getBoundingClientRect(); go(plateWidths(name, (e.clientX - b.left) / b.width, size)); };
  const leave = () => go(rest);
  el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
  return () => { cancelAnimationFrame(raf); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
}
