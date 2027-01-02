/**
 * The newspaper pages of the front page (owner, 1 Jan 2027), under the lamps and the sliding screen, which stay as they are:
 *   page 1   the white page: a serif headline over the full measure, a collage that bleeds off the left edge, text in columns
 *   page 2   the yellow page: a collage as wide as the window, the headline in ink, and the story in three numbered facts
 *   page 3   The Brief: five stories built like an apartment block, every one with its own moving collage
 * Each page has a folio and ends by sending the reader to the next one, the way a printed paper does.
 * Plain HTML strings, like covers.ts. Every word comes from the summary. Styles: src/front.css.
 */
import { pencilHtml, type Pencil } from "./pencil";
import { firstLetter } from "./sheet";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
type L = "en" | "fr";
const COPY = {
  en: { page: "Page", name: "AI Broadsheet", unknown: "What we don't know yet", next: "Next", brief: "The Brief", stories: (n: number, m: number) => `${n} stories, about ${m} ${m === 1 ? "minute" : "minutes"}` },
  fr: { page: "Page", name: "AI Broadsheet", unknown: "Ce qu'on ne sait pas encore", next: "Ensuite", brief: "Le Brief", stories: (n: number, m: number) => `${n} nouvelles, environ ${m} ${m === 1 ? "minute" : "minutes"}` },
} as const;

/** What stands in the picture's place: a photo of the story's own subject, the announcement's own words, or a collage. */
export type Art = { kind: "photo"; src: string; alt: string; caption: string }
  /** A picture from the archive (src/lib/archive.ts): always with its label, in its own colours. */
  | { kind: "old"; id: string; src: string; width: number; height: number; full: boolean; tone: string; alt: string; label: string; caption: string; credit: string } | { kind: "quote"; quote: Pencil } | { kind: "cut"; html: string };
export type Next = { page: number; label: string; href: string };
export type Page = {
  page: 1 | 2; headline: string; dek: string; paras: string[]; facts: string[]; unknown: string[];
  kicker: string; date: string; by: string; credit: string; href: string; more: string; art: Art; next: Next | null;
  /** Page 1 only: the second story on its yellow field, and the short ones in the row at the foot. */
  second?: Block; shorts?: Flat[];
};
export type Block = { headline: string; dek: string; facts: string[]; kicker: string; credit: string; href: string; more: string; art: Art };
/** A story on the picture page. */
export type Tile = { headline: string; kicker: string; href: string; art: Extract<Art, { kind: "old" }> };
export type Flat = { headline: string; line: string; kicker: string; credit: string; href: string; art: Art; minutes: number };

export const folio = (l: L, page: number, kicker: string, date: string) => `<p class="nwp-fo"><span>${esc(kicker)}</span><span>${esc(date)}</span><b>${COPY[l].page} ${page}</b></p>`;
export const jump = (l: L, n: Next | null) => (n ? `<p class="nwp-ju"><a href="${esc(n.href)}"><span>${COPY[l].next}, ${COPY[l].page.toLowerCase()} ${n.page}</span> <b>${esc(n.label)}</b></a></p>` : "");
/** The picture is a second way into the story, so it is left out for whoever goes by keyboard or listens. */
const img = (a: Extract<Art, { kind: "old" }>) => `<img src="${esc(a.src)}" width="${a.width}" height="${a.height}" alt="${esc(a.alt)}" decoding="async"${a.id === "rotor" ? "" : ' loading="lazy"'}>`;
const said = (a: Extract<Art, { kind: "old" }>, l?: string) => `<p class="nwp-c"><b>${esc(a.label)}.</b> ${esc(a.caption)} <span>${esc(a.credit)}.</span>${l ?? ""}</p>`;
const art = (a: Art, href: string): string => a.kind === "old" ? `<a class="nwp-a nwp-old is-${esc(a.tone)} ${a.full ? "is-full" : "is-cut"}" href="${esc(href)}" tabindex="-1">${img(a)}</a>${said(a)}`
  : a.kind === "quote" ? `<div class="nwp-q">${pencilHtml(a.quote)}</div>`
  : a.kind === "photo" ? `<a class="nwp-a" href="${esc(href)}" tabindex="-1"><img src="${esc(a.src)}" alt="${esc(a.alt)}" decoding="async"></a><p class="nwp-c">${esc(a.caption)}</p>`
  : `<a class="nwp-a" href="${esc(href)}" tabindex="-1" aria-hidden="true">${a.html}</a>`;
const open = (l: L, u: string[]) => (u.length ? `<div class="nwp-u"><h3>${COPY[l].unknown}</h3><ul>${u.slice(0, 3).map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>` : "");
const size = (h: string) => (h.length > 92 ? " is-long" : h.length > 62 ? " is-mid" : "");

export function pageHtml(p: Page, l: L): string {
  const head = `<h2 class="nwp-h${size(p.headline)}"><a href="${esc(p.href)}">${esc(p.headline)}</a></h2>`;
  const foot = `<p class="nwp-by"><b>${esc(p.by)}</b> ${esc(p.credit)} <a href="${esc(p.href)}">${esc(p.more)}</a></p>`;
  if (p.page === 1) {
    const two = p.second, second = two ? `<div class="nwp-2" id="second"><div class="nwp-p">${art(two.art, two.href)}</div><div class="nwp-2x"><p class="nwp-k">${esc(two.kicker)}</p><h3><a href="${esc(two.href)}">${esc(two.headline)}</a></h3><p class="nwp-l">${esc(two.dek)}</p>${two.facts.length ? `<ul>${two.facts.slice(0, 2).map(f => `<li>${esc(f)}</li>`).join("")}</ul>` : ""}<p class="nwp-by">${esc(two.credit)} <a href="${esc(two.href)}">${esc(two.more)}</a></p></div></div>` : "";
    const shorts = (p.shorts ?? []).slice(0, 4), row = shorts.length ? `<div class="nwp-sh is-${shorts.length}">${shorts.map(f => `<article><div class="nwp-p">${art(f.art, f.href)}</div><p class="nwp-k">${esc(f.kicker)}</p><h3><a href="${esc(f.href)}">${esc(f.headline)}</a></h3><p class="nwp-l">${esc(f.line)}</p><p class="nwp-s">${esc(f.credit)}</p></article>`).join("")}</div>` : "";
    const text = p.paras.slice(0, 3).map((x, i) => (i ? `<p>${esc(x)}</p>` : firstLetter(x))).join("");
    return `<div class="w">${folio(l, 1, p.kicker, p.date)}${head}<div class="nwp-g"><div class="nwp-p">${art(p.art, p.href)}</div><div class="nwp-r"><p class="nwp-d">${esc(p.dek)}</p>${open(l, p.unknown)}${foot}</div><div class="nwp-t">${text}</div></div></div>${second}<div class="w">${row}${jump(l, p.next)}</div>`;
  }
  const facts = (p.facts.length ? p.facts : p.paras).slice(0, 3);
  return `<div class="w">${folio(l, 2, p.kicker, p.date)}</div><div class="nwp-p">${art(p.art, p.href)}</div><div class="w">${head}<ol class="nwp-f is-${facts.length}">${facts.map((f, i) => `<li><b aria-hidden="true">${i + 1}</b><p>${esc(f)}</p></li>`).join("")}</ol><div class="nwp-e">${open(l, p.unknown.slice(0, 2))}${foot}</div>${jump(l, p.next)}</div>`;
}

const PICTURES = {
  en: { title: "Then and now", line: "Recent news, with a picture from the archive beside it." },
  fr: { title: "Hier et aujourd'hui", line: "Des nouvelles récentes, avec une image d'archives à côté." },
} as const;
/** The picture page: each story on a field of its own colour, with the picture above the words and never under them. */
export function picturesHtml(tiles: Tile[], l: L, page: number, next: Next | null): string {
  const c = PICTURES[l];
  return `<div class="w"><p class="nwp-fo"><span>${COPY[l].name}</span><span>${c.line}</span><b>${COPY[l].page} ${page}</b></p><h2 class="nwp-n${c.title.length > 14 ? " is-long" : ""}" id="pictures-h">${c.title}</h2></div><div class="nwp-ms is-${tiles.length}">${tiles.map(t => `<article class="nwp-ti is-${esc(t.art.tone)} ${t.art.full ? "is-full" : "is-cut"} is-${esc(t.art.id)}"><a class="nwp-tp" href="${esc(t.href)}" tabindex="-1">${img(t.art)}</a><div class="nwp-tx"><p class="nwp-k">${esc(t.kicker)}</p><h3><a href="${esc(t.href)}">${esc(t.headline)}</a></h3>${said(t.art)}</div></article>`).join("")}</div><div class="w">${jump(l, next)}</div>`;
}

/** `date`: the day of the newest story in it. */
export function briefHtml(flats: Flat[], l: L, page: number, next: Next | null = null): string {
  const c = COPY[l], all = flats.slice(0, 5);
  return `<p class="nwp-fo"><span>${c.name}</span><span>${c.stories(all.length, Math.max(1, Math.round(all.reduce((a, f) => a + f.minutes, 0))))}</span><b>${c.page} ${page}</b></p><h2 class="nwp-n" id="brief-h">${c.brief}</h2><div class="nwp-ap is-${all.length}">${all.map((f, i) => `<article class="nwp-fl is-${i + 1}"><div class="nwp-p">${art(f.art, f.href)}</div><div class="nwp-x"><p class="nwp-k">${esc(f.kicker)}</p><h3><a href="${esc(f.href)}">${esc(f.headline)}</a></h3><p class="nwp-l">${esc(f.line)}</p><p class="nwp-s">${esc(f.credit)}</p></div></article>`).join("")}</div>${jump(l, next)}`;
}
