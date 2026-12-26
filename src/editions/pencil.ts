/**
 * The announcement's own words in large type, with the editor's pencil on them (owner, 26 Dec 2026; docs/look.md).
 * One drawing for the front page and the article page. The marks are pictures of real pencil lines, used as masks, so
 * they take the colour of the field they lie on (src/pencil.css).
 */
import type { CoverQuote } from "@/lib/newsroom-types";

export type Pencil = {
  text: string;
  /** Language of the words themselves, when it is not the page's. */
  lang?: "en" | "fr";
  mark?: string;
  /** Only on a page a person made (cover-specs.ts): the words are struck out and the right ones written under them. */
  fix?: { src: string; text: string };
  label: string;
  href: string;
};

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** A letter of the body face is about this wide, at size 1. */
const LETTER = 0.53;

/** Type sizes in hundredths of the box, for a wide box and a narrow one. The marked phrase and the longest word always fit on one line. */
export function sizes(q: Pick<Pencil, "text" | "mark">): { wide: number; narrow: number } {
  const n = q.text.length, longest = Math.max(q.mark?.length ?? 0, ...q.text.split(/\s+/).map(w => w.length));
  const cap = 92 / (longest * LETTER), of = (steps: number[]) => steps[[14, 60, 100, 140, Infinity].findIndex(x => n <= x)];
  return { wide: Math.min(cap, of([19, 8.6, 6.6, 5.6, 5])), narrow: Math.min(cap, of([18, 11.5, 9.4, 8.2, 7.4])) };
}

export function pencilHtml(q: Pencil): string {
  const s = sizes(q), at = q.mark ? q.text.indexOf(q.mark) : -1;
  const words = q.fix ? `<del class="pk is-out">${esc(q.text)}</del><ins class="pq-fix"><img src="${esc(q.fix.src)}" alt="" aria-hidden="true"><i role="presentation" style="--src:url(${esc(q.fix.src)})"></i><span class="sr-only">${esc(q.fix.text)}</span></ins>`
    : at < 0 ? esc(q.text)
    : `${esc(q.text.slice(0, at))}<span class="pk ${/\d/.test(q.mark!) ? "is-ring" : "is-line"}">${esc(q.mark!)}</span>${esc(q.text.slice(at + q.mark!.length))}`;
  return `<figure class="pq" style="--qw:${s.wide.toFixed(2)};--qn:${s.narrow.toFixed(2)}"><figcaption><a href="${esc(q.href)}" target="_blank" rel="noopener noreferrer">${esc(q.label)}</a></figcaption><blockquote cite="${esc(q.href)}"${q.lang ? ` lang="${q.lang}"` : ""}><p>${words}</p></blockquote></figure>`;
}

/** Who said it and when, so nobody takes the words for ours. */
export function announced(q: CoverQuote, l: "en" | "fr"): Pencil {
  // A page that gives a date and no hour is stamped midnight UTC: read in Toronto, that would be the day before.
  const day = new Date(q.at).toLocaleDateString(l === "fr" ? "fr-CA" : "en-CA", { month: "long", day: "numeric", timeZone: /T00:00(:00(\.0+)?)?Z$/.test(q.at) ? "UTC" : "America/Toronto" });
  return { text: q.text, mark: q.mark, href: q.url, label: l === "fr" ? `Extrait de l'annonce, ${q.outlet}, ${day}` : `From the announcement, ${q.outlet}, ${day}` };
}
