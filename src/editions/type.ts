/**
 * Headlines in two hands. What a machine says or counts (numbers, prices, model names, AI itself, words in
 * quotation marks) is set in cells, the way a machine sees a letter. Everything the paper says is set in ink.
 * It is the same idea as the name of the paper (nameplate.ts), so a reader sees at once which words are the claim.
 *
 * Every line fills the whole measure. Sizes come from the letter widths in type-metrics.ts, on the server, with no
 * measuring in the browser. Two settings are written, one for a wide column and one for a narrow one (src/paper.css
 * shows the right one). They are drawn from attributes, so the page holds the sentence once: for screen readers, for
 * search engines and for whoever copies it.
 */
import { CHARS, GRID, INK, INK_WIDTHS } from "./type-metrics";

type Run = { text: string; grid: boolean };
type Word = Run[];
export type Line = { runs: Run[]; text: string; size: number; wdth: number; top: number; bottom: number };

const row0 = (s: string) => { const n = s.split(" "); return Object.fromEntries([...CHARS].map((c, i) => [c, Number(n[i]) / 1000])) as Record<string, number>; };
let tables: { ink: Record<string, number>[]; grid: Record<string, number> } | null = null;
const widths = () => (tables ??= { ink: INK.map(row0), grid: row0(GRID) });
const plain = (ch: string) => (/\s/.test(ch) ? " " : ch === "\u2011" ? "-" : ch);
const of = (t: Record<string, number>, ch: string) => t[ch] ?? t[ch.normalize("NFD")[0]] ?? 0.62;
/** The width of a text at type size 1. */
export function advance(text: string, grid: boolean, wdth = 88): number {
  const t = widths();
  let i = 0;
  while (i < INK_WIDTHS.length - 2 && wdth > INK_WIDTHS[i + 1]) i++;
  const k = Math.max(0, Math.min(1, (wdth - INK_WIDTHS[i]) / (INK_WIDTHS[i + 1] - INK_WIDTHS[i])));
  let sum = 0;
  for (const raw of text) { const ch = plain(raw); if (grid) sum += of(t.grid, ch); else { const a = of(t.ink[i], ch); sum += a + (of(t.ink[i + 1], ch) - a) * k; } }
  return sum;
}

/** The words of a headline, each cut into what is in cells and what is in ink. Closing marks stay with the paper. */
export function hands(headline: string): Word[] {
  let quoted = false;
  return headline.trim().split(/ +(?![$€%](?:\s|$))/).filter(Boolean).map(w => {
    const opens = /[“«]/.test(w), inside = quoted || opens;
    if (opens) quoted = true;
    if (/[”»]/.test(w)) quoted = false;
    const m = w.match(/^([(]*(?:[ld]['’](?=IA))?)(.*?)((?:['’]s)?[.,:;!?)]*)$/is), core = m?.[2] ?? w;
    if (!m || !core || !(inside || /\d/.test(core) || /^(AI|IA)$/.test(core))) return [{ text: w, grid: false }];
    return [{ text: m[1], grid: false }, { text: core, grid: true }, { text: m[3], grid: false }].filter(r => r.text);
  });
}
const joined = (words: Word[]): Run[] => {
  const out: Run[] = [];
  words.forEach((w, i) => {
    for (const [j, r] of w.entries()) {
      const text = (i && !j ? " " : "") + r.text, last = out[out.length - 1];
      // A space between two words in cells is a cell too.
      if (last && last.grid === r.grid) last.text += text;
      else if (r.grid && text.startsWith(" ") && last) { last.text += " "; out.push({ text: text.slice(1), grid: true }); }
      else out.push({ text, grid: r.grid });
    }
  });
  return out;
};
const span = (runs: Run[], wdth?: number) => runs.reduce((a, r) => a + advance(r.text, r.grid, wdth), 0);

/** Words into `n` lines of about the same length. */
function breakLines(words: Word[], n: number): Word[][] {
  const w = words.map(x => span(x)), sp = advance(" ", false), total = w.reduce((a, b) => a + b, 0) + sp * (words.length - n), mean = total / n;
  const best = Array.from({ length: n + 1 }, () => Array.from({ length: words.length + 1 }, () => ({ cost: Infinity, from: -1 })));
  best[0][0].cost = 0;
  const weak = (x: Word) => { const t = x.map(r => r.text).join(""); return t.length < 3 && !x.some(r => r.grid) || /^\d+$/.test(t); };
  for (let k = 1; k <= n; k++) for (let e = k; e <= words.length; e++) {
    let len = -sp;
    for (let s = e - 1; s >= k - 1; s--) {
      len += w[s] + sp;
      // A short word or a bare count at the end of a line reads badly: "the", "a", "12".
      const c = best[k - 1][s].cost + ((len - mean) / mean) ** 2 + (e < words.length && weak(words[e - 1]) ? 0.14 : 0);
      if (c < best[k][e].cost) best[k][e] = { cost: c, from: s };
    }
  }
  const out: Word[][] = [];
  for (let k = n, e = words.length; k > 0; k--) { const s = best[k][e].from; out.unshift(words.slice(s, e)); e = s; }
  return out;
}

const r3 = (n: number) => Math.round(n * 1000) / 1000;
const FULL = 99.2;
/** Sizes are in hundredths of the column's width. */
function setLines(lines: Word[][], cap: number): Line[] {
  const runs = lines.map(joined), natural = runs.map(x => FULL / span(x, 88)), mean = Math.exp(natural.reduce((a, b) => a + Math.log(b), 0) / natural.length);
  return runs.map((x, i) => {
    // A little of the difference goes into the width of the letters, evenly over the line; the rest into their size.
    let lo = 78, hi = 106;
    const aim = natural[i] ** 0.7 * mean ** 0.3;
    for (let k = 0; k < 20; k++) { const mid = (lo + hi) / 2; if (span(x, mid) * aim < FULL) lo = mid; else hi = mid; }
    const wdth = Math.round(((lo + hi) / 2) * 10) / 10, size = Math.min(cap, FULL / span(x, wdth)), text = x.map(r => r.text).join("");
    return {
      runs: x, text, wdth, size: r3(size),
      top: /[ÀÂÄÉÈÊËÎÏÔÖÙÛÜ]/.test(text) ? 1.03 : /\$/.test(text) ? 0.93 : /[bdfhklàâäéèêëîïôöùûü]/.test(text) ? 0.86 : 0.81,
      bottom: /[gjpqyçQ]/.test(text) ? 0.17 : /[,;$€()]/.test(text) ? 0.12 : 0.05,
    };
  });
}
const GAP = 0.09;
const height = (ls: Line[]) => ls.reduce((a, l) => a + l.size * (l.top + l.bottom + GAP), 0);

/** The headline in as many lines as bring it closest to the wanted height (also in hundredths of the width). */
export function setType(text: string, want: number, cap: number, plain = false): Line[] {
  const words = plain ? hands(text).map(w => [{ text: w.map(r => r.text).join(""), grid: false }]) : hands(text);
  let best: Line[] = [], gap = Infinity;
  for (let n = 1; n <= Math.min(9, words.length); n++) {
    const ls = setLines(breakLines(words, n), cap), d = Math.abs(height(ls) - want);
    if (d < gap) { gap = d; best = ls; }
  }
  return best;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Both files sit 0.9 above and 0.3 below the line; the line height puts the top of the letters at the top edge of the row.
const row = (l: Line) => `<span style="font-size:${l.size}cqw;height:${r3(l.top + l.bottom + GAP)}em;line-height:${r3(2 * l.top - 0.6)};font-stretch:${l.wdth}%">${l.runs.map(r => `<${r.grid ? "i" : "b"} data-t="${esc(r.text)}"></${r.grid ? "i" : "b"}>`).join("")}</span>`;
/** A heading that keeps its own size: the same two hands, inside ordinary text. */
export const handsHtml = (text: string) => joined(hands(text)).map(r => (r.grid ? `<span class="mh">${esc(r.text)}</span>` : esc(r.text))).join("");
/** How tall the two settings come out, in parts of the column's width: for a page of a fixed height (stage.css). */
export const typeHeight = (text: string, fit: Fit = {}) => ({ wide: r3(height(setType(text, fit.wide ?? 32, 20, fit.plain)) / 100), narrow: r3(height(setType(text, fit.narrow ?? 74, 30, fit.plain)) / 100) });
/** `plain`: all in ink. For the calm page (covers.ts), where a second hand in the headline is one voice too many. */
export type Fit = { wide?: number; narrow?: number; plain?: boolean };
/** The inside of a heading: the sentence itself, and its two settings for the eye. */
export function typeHtml(text: string, fit: Fit = {}): string {
  const wide = setType(text, fit.wide ?? 32, 20, fit.plain), narrow = setType(text, fit.narrow ?? 74, 30, fit.plain);
  return `<span class="wt"><span class="sr-only">${esc(text)}</span><span class="wt-w" aria-hidden="true">${wide.map(row).join("")}</span><span class="wt-n" aria-hidden="true">${narrow.map(row).join("")}</span></span>`;
}
