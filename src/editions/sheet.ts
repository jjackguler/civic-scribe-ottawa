/**
 * The composed page under a stage (owner, 27 Dec 2026: "like the SND award papers I gave you: page structure, fonts,
 * outsize, image and graphic, spacing"). Not a list of rows but one newspaper page, built on twelve columns:
 *   folio   the line at the head of every page: its name, its sections, the day, its number
 *   sheet   a white page set into the black. The lead with its columns, one number as large as the page allows,
 *           two stories in two different voices. On the black side: the story's film, the number drawn as a hundred
 *           lamps (a second film when it is not a share), and what else there is in brief
 *   turn    the foot of the page: the pages before and after it
 * One thing on a page is outsized, everything else keeps to the columns. Styles: src/sheet.css. Rules: docs/look.md.
 * Plain HTML strings, like stage.ts: the server, React and the example pages use the same code.
 */
import type { Film, Locale } from "./stage";
import { length } from "./stage";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const PLAY = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M13 9l19 11-19 11z" fill="currentColor"/></svg>`;
const COPY = {
  en: { more: "The full summary and its sources", watch: "Watch", brief: "In brief", share: (n: number) => `${n} of 100 lamps are lit` },
  fr: { more: "Le résumé complet et ses sources", watch: "Voir", brief: "En bref", share: (n: number) => `${n} lampes sur 100 sont allumées` },
} as const;

export type Item = { headline: string; href: string; dek: string; paras: string[]; credit: string };
/** `share`: only when the number says "n of every hundred"; growth or a price is never drawn as a share. */
export type Figure = { big: string; small: string; share: number | null; item: Item };
export type Sheet = { lead: Item; film: { film: Film; index: number } | null; second: { film: Film; index: number } | null; figure: Figure | null; pair: Item[]; brief: Item[] };

/** The first letter stands over three lines. Read aloud, the word stays whole. */
export function firstLetter(text: string): string {
  const m = text.match(/^(["“«]?\s?[\p{L}\d])(\S*)([\s\S]*)$/u);
  return m ? `<p class="sh-d"><span class="sr-only">${esc(m[1] + m[2])}</span><span aria-hidden="true"><b>${esc(m[1])}</b>${esc(m[2])}</span>${esc(m[3])}</p>` : `<p>${esc(text)}</p>`;
}
/** How wide a number is at type size 1, near enough to let it fill the page and never leave it. */
const wide = (t: string) => [...t].reduce((a, c) => a + (c === "%" ? 1.05 : /[.,\s\u00a0il1]/.test(c) ? 0.31 : /[mw]/i.test(c) ? 0.86 : 0.53), 0).toFixed(2);
const head = (x: Item, tag: "h2" | "h3", cls: string) => `<${tag} class="${cls}"><a href="${esc(x.href)}">${esc(x.headline)}</a></${tag}>`;
const foot = (x: Item, l: Locale) => `<p class="sh-c">${esc(x.credit)}. <a href="${esc(x.href)}">${COPY[l].more}</a></p>`;
/** A long headline is set a size smaller: the page keeps its shape. */
const size = (t: string) => (t.length > 78 ? " is-long" : t.length > 52 ? " is-mid" : "");

/** A hundred lamps, `n` of them lit. */
export function lamps(n: number, label: string): string {
  const dot = (i: number) => `<circle cx="${(i % 10) * 10 + 5}" cy="${Math.floor(i / 10) * 10 + 5}" r="3.7"${i < n ? "" : ` class="is-off"`}/>`;
  return `<svg class="sh-l" viewBox="0 0 100 100" role="img" aria-label="${esc(label)}">${Array.from({ length: 100 }, (_, i) => dot(i)).join("")}</svg>`;
}
export const filmHtml = (f: Film, index: number, l: Locale) => `<a class="sh-f" href="${esc(f.href)}" data-rail="${index}" aria-label="${esc(`${COPY[l].watch}: ${f.title}`)}"><img src="${esc(f.poster)}" alt="" width="1080" height="1920" loading="lazy" decoding="async" referrerpolicy="no-referrer"><i>${PLAY}</i></a><p class="sh-fc"><b>${esc(f.title)}</b> <span>${esc(length(f.seconds))}</span></p>`;

export function sheetHtml(s: Sheet, l: Locale): string {
  const L = COPY[l], x = s.lead, f = s.figure;
  const rows = [
    `<article class="sh-a">${head(x, "h2", `sh-h${size(x.headline)}`)}<div class="sh-k"><p class="sh-s">${esc(x.dek)}</p><div class="sh-t">${x.paras.map((p, i) => (i ? `<p>${esc(p)}</p>` : firstLetter(p))).join("")}</div>${foot(x, l)}</div></article>`,
    `<div class="sh-b is-film">${s.film ? filmHtml(s.film.film, s.film.index, l) : ""}</div>`,
  ];
  if (f) rows.push(
    `<article class="sh-a sh-n"><p class="sh-g" style="--n:${wide(f.big)}">${esc(f.big)}</p><div class="sh-k"><p class="sh-s">${esc(f.small)}</p><div>${head(f.item, "h3", "sh-i")}<p class="sh-p">${esc(f.item.dek)}</p>${foot(f.item, l)}</div></div></article>`,
    f.share === null ? `<div class="sh-b is-second">${s.second ? filmHtml(s.second.film, s.second.index, l) : ""}</div>` : `<div class="sh-b is-lamps">${lamps(f.share, L.share(f.share))}</div>`,
  );
  if (s.pair.length) rows.push(
    `<div class="sh-a sh-2">${s.pair.map((p, i) => `<article class="is-${i}">${head(p, "h3", i ? "sh-i" : "sh-w")}<p class="sh-p">${esc(p.dek)}</p><p class="sh-c">${esc(p.credit)}</p></article>`).join("")}</div>`,
    `<div class="sh-b is-brief">${s.brief.length ? `<h3 class="sh-bh">${L.brief}</h3><ul>${s.brief.map(b => `<li><a href="${esc(b.href)}">${esc(b.headline)}</a></li>`).join("")}</ul>` : ""}</div>`,
  );
  return rows.join("");
}
