/**
 * The collages of the newspaper pages (owner, 1 Jan 2027: "these parts have no newspaper identity; moving collages; they
 * have to hold whoever comes in"). Every story gets one by itself, made from its own word or number, cut out of paper:
 *   subject cuts   drawn for what the story is about: cipher (encryption), boxes (isolated workspaces), leaves (a count)
 *   word cuts      the story's own large word, as paper letters, strips, rows or three printing plates
 * No photo, no borrowed object: a picture can't mislead about a story when it only says the story's own word.
 * Plain HTML strings. Without code, or for a reader who wants no motion, each one stands finished. Styles: src/front.css;
 * `mountCollages` (collage.ts) starts and stops them with the other collages.
 */
import { advance } from "./type";
import { paperNumber, type Tone } from "./collage";

export type CutKind = "cipher" | "boxes" | "leaves" | "number" | "both" | "jostle" | "slices" | "march" | "plates" | "float";
/** `word`: the story's large word. `small`: the line under a number, so that a figure never stands alone. */
export type Cut = { kind: CutKind; word: string; small?: string; stamp?: string };
export type Shape = "banner" | "wide" | "square";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const luck = (n: number) => { const x = Math.sin(n * 91.7 + 3.1) * 43758.5453; return x - Math.floor(x); };
const between = (n: number, a: number, b: number) => +(a + luck(n) * (b - a)).toFixed(2);
const wave = (name: string, cls: string) => `<i class="kg-wv ${cls}">${`<img src="/img/collage/wave-${name}.webp" width="2000" height="360" alt="" loading="lazy" decoding="async">`.repeat(6)}</i>`;

const WHOLE = /^\d{1,3}$/;
const SUBJECTS: [RegExp, CutKind][] = [
  [/\b(encrypt\w*|cryptograph\w*|ciphers?|passwords?)\b/i, "cipher"],
  [/\b(sandbox\w*|isolated (environment|workspace|space)s?)\b/i, "boxes"],
];
const WORDS: CutKind[] = ["jostle", "march", "plates", "slices"];

/** The words a story is known by, in English, so that both languages get the same picture. */
type About = { id: string; en: { headline: string; dek: string }; cover: { en: { big: string; small?: string }; fr: { big: string; small?: string } } };
/** Drawn for one story by a person who read it. `both`: two papers pushed in from two sides, and both get the stamp. */
const BY_HAND: Record<string, { kind: CutKind; stamp?: { en: string; fr: string } }> = {
  nuhvic: { kind: "both", stamp: { en: "Accepted", fr: "Accepté" } }, // the agent accepted two opposite review comments
  "3dhf8f": { kind: "float" }, // a model called Helium
};
/** `turn`: the place on the page, so that two neighbours never move in the same way. */
export function cutFor(s: About, l: "en" | "fr", turn = 0): Cut {
  const c = s.cover[l], word = c.big.trim(), small = c.small, hand = BY_HAND[s.id];
  if (hand) return { kind: hand.kind, word, small, stamp: hand.stamp?.[l] };
  const about = `${s.en.headline} ${s.en.dek}`, subject = SUBJECTS.find(([r]) => r.test(about));
  if (subject) return { kind: subject[1], word, small };
  if (WHOLE.test(word) && +word >= 10 && +word <= 100) return { kind: "leaves", word, small };
  if (/\d/.test(word)) return { kind: "number", word, small };
  return { kind: WORDS[turn % WORDS.length], word, small };
}

/** A long word breaks into lines, so that its letters stay as large as the picture. */
export function lines(word: string, shape: Shape): string[] {
  const all = [...word], want = shape === "banner" ? 14 : shape === "wide" ? 7 : 4;
  if (/\s/.test(word.trim())) return word.trim().split(/\s+/).slice(0, 3);
  if (all.length <= want + 1) return [word];
  const n = Math.min(3, Math.ceil(all.length / want)), size = Math.ceil(all.length / n);
  return Array.from({ length: n }, (_, i) => all.slice(i * size, (i + 1) * size).join("")).filter(Boolean);
}
const k = (t: string, extra = 0) => (advance(t, false, 86) + extra * [...t].length).toFixed(2);

const LOOKS = ["a", "b", "c", "d", "e", "f"] as const;
/** Each letter on its own piece of paper. Never the same paper twice in a row. */
function tiles(word: string, shape: Shape): string {
  const ls = lines(word, shape), seed = [...word].reduce((a, c) => a + c.charCodeAt(0), 0);
  let i = 0, last = -1;
  return `<div class="ct-l" style="--rows:${ls.length}">${ls.map(t => `<p style="--k:${k(t, 0.24)}">${[...t].map(c => {
    let at = Math.floor(luck(seed + i * 7) * LOOKS.length); if (at === last) at = (at + 1) % LOOKS.length; last = at;
    return `<b class="is-${LOOKS[at]}" style="--i:${i++};--r:${between(seed + i, -7, 7)}deg;--y:${between(seed + i * 3, -0.07, 0.07)}em">${esc(c)}</b>`;
  }).join("")}</p>`).join("")}</div>`;
}
const block = (word: string, shape: Shape, cls = "") => { const ls = lines(word, shape); return `<div class="ct-w ${cls}" style="--rows:${ls.length}">${ls.map(t => `<p style="--k:${k(t)}">${esc(t)}</p>`).join("")}</div>`; };

/** A strip cipher: one strip of paper for each letter of the word. They roll until the word stands in one row, then roll on. */
function cipher(word: string): string {
  const w = [...word.normalize("NFD").replace(/[^A-Za-z]/g, "").toUpperCase()].slice(0, 12), AT = 14, N = 27;
  return `<div class="ct-ci" style="--n:${w.length}">${w.map((c, i) => `<i style="--i:${i};--go:${(luck(i + 5) > 0.5 ? 1 : -1) * Math.round(between(i + 60, 5, 9))}"><u>${Array.from({ length: N }, (_, r) => (r === AT ? `<b>${c}</b>` : `<s>${String.fromCharCode(65 + Math.floor(luck(i * 31 + r * 7 + 2) * 26))}</s>`)).join("")}</u></i>`).join("")}</div>`;
}

/** Open boxes of cut paper, seen from above. In each one something hops and never gets out. */
function boxes(word: string): string {
  const w = 128, h = 66, d = 118, at: [number, number][] = [];
  for (let s = 0; s < 6; s++) for (let c = 0; c < 4; c++) { const r = s - c; if (r >= 0 && r < 3) at.push([c, r]); }
  const one = ([c, r]: [number, number], i: number) => `<g transform="translate(${500 + (c - r - 0.5) * w * 1.1} ${92 + (c + r) * h * 1.1})"><g class="ct-bx" style="--i:${i}"><path fill="#fbcb35" d="M${-w} 0L0 ${-h}V${d - h}L${-w} ${d}z"/><path fill="#e0ab1e" d="M0 ${-h}L${w} 0V${d}L0 ${d - h}z"/><path fill="#14171a" d="M${-w} ${d}L0 ${d - h}L${w} ${d}L0 ${d + h}z"/><g class="ct-in${i % 4 === 2 ? " is-wait" : ""}" style="--i:${i}"><circle cy="${d - 42}" r="40" fill="#ff6f52"/><circle cy="${d - 42}" r="40" fill="url(#ctd)"/></g><path fill="url(#ctn)" d="M${-w} 0L0 ${h}V${d + h}L${-w} ${d}z"/><path fill="#fcfaf3" fill-opacity=".34" d="M${-w} 0L0 ${h}V${d + h}L${-w} ${d}z"/><path fill="#14171a" d="M0 ${h}L${w} 0V${d}L0 ${d + h}z"/></g></g>`;
  return `${block(word, "banner", "is-top")}<svg class="ct-bo" viewBox="0 0 1000 640" preserveAspectRatio="xMidYMax meet"><defs><pattern id="ctn" width="380" height="250" patternUnits="userSpaceOnUse"><rect width="380" height="250" fill="#f3f0e6"/><image href="/img/collage/scrap-2.webp" x="-60" y="-50" width="500" height="346"/></pattern><pattern id="ctd" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="4.5" cy="4.5" r="2.1" fill="#14171a" fill-opacity=".5"/></pattern></defs>${at.map(one).join("")}</svg>`;
}

/** A count as that many slips of paper, and the figure on top of them. Exactly as many as the story says. */
function leaves(word: string): string {
  const n = Number(word), cols = Math.ceil(Math.sqrt(n * 1.9));
  return `<div class="ct-le" style="--c:${cols};--l:${Math.ceil(n / cols)}">${Array.from({ length: n }, (_, i) => `<i class="is-${LOOKS[Math.floor(luck(i + 9) * 3)]}" style="--i:${i};--r:${between(i, -9, 9)}deg;--x:${between(i + 70, -1, 1)}">${i + 1}</i>`).join("")}</div><div class="ct-nu">${paperNumber(word)}</div>`;
}

const slip = (cls: string, stamp: string, n: number) => `<span class="ct-sl ${cls}">${Array.from({ length: 5 }, (_, i) => `<i style="width:${between(n + i, 52, 96)}%"></i>`).join("")}<em>${esc(stamp)}</em></span>`;

const TONE: Record<CutKind, Tone[]> = {
  cipher: ["ink"], boxes: ["sky"], leaves: ["coral"], number: ["ink", "coral"], both: ["sun"], jostle: ["sky", "coral"], march: ["ink"], plates: ["paper"], slices: ["coral"], float: ["sky"],
};
const MARCH = 5;

export function cutHtml(c: Cut, shape: Shape, turn = 0): string {
  const { kind, word } = c, tones = TONE[kind], tone = tones[turn % tones.length];
  let inside = "";
  if (kind === "cipher") inside = cipher(word);
  else if (kind === "boxes") inside = boxes(word);
  else if (kind === "leaves") inside = leaves(word);
  else if (kind === "number") inside = `${wave("news", "w1")}${wave(tone === "ink" ? "coral" : "ink", "w2")}<div class="ct-nu">${paperNumber(word)}</div>`;
  else if (kind === "both") inside = `${block(word, shape)}${slip("is-1", c.stamp ?? "", 3)}${slip("is-2", c.stamp ?? "", 40)}`;
  else if (kind === "jostle") inside = `${wave("news2", "w1")}${tiles(word, shape)}`;
  else if (kind === "float") inside = `${wave("news", "w1")}${wave("coral", "w2")}${tiles(word, shape)}`;
  else if (kind === "march") inside = `<div class="ct-ma" style="--rows:${MARCH}">${Array.from({ length: MARCH }, (_, r) => `<p class="is-${r}"><span>${`<b>${esc(word)}</b>`.repeat(8)}</span></p>`).join("")}</div>`;
  else if (kind === "plates") inside = ["p1", "p2", "p3"].map(p => block(word, shape, p)).join("");
  else inside = Array.from({ length: 7 }, (_, i) => `<div class="ct-sc" style="--i:${i};--x:${(i % 2 ? 1 : -1) * between(i + 2, 5, 19)}">${block(word, shape)}</div>`).join("");
  const under = (kind === "number" || kind === "leaves") && c.small ? `<em class="ct-sm">${esc(c.small)}</em>` : "";
  return `<div class="kg is-${tone} ct is-${kind} is-${shape}"><div class="kg-s" aria-hidden="true">${inside}${under}</div></div>`;
}
