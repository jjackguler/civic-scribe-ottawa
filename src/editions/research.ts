/**
 * AI Research Watch (src/lib/research-watch-schema.ts): the series page, one article, and what search engines get.
 * Plain HTML strings, like sheet.ts: the server, React and the preview page use the same code.
 * Styles: src/research.css. The opening field is the one of every story page (.lk-art in look.css).
 *
 * The one idea: a reader always sees whose words they are reading. The name of the voice stands in the margin beside
 * the text, and our own closing section has a field of its own.
 */
import { copyOf, plainBody, wordsOf, type Kind, type ResearchCopy, type ResearchEntry } from "../lib/research-watch-schema";
import { typeHtml } from "./type";

type Locale = "en" | "fr";
type Run = ResearchCopy["sections"][number]["runs"][number];

export const SERIES = {
  path: "/research-watch",
  name: "AI Research Watch",
  category: { en: "Research & Analysis", fr: "Recherche et analyse" },
  title: { en: "AI Research Watch: studies and field accounts, read closely", fr: "AI Research Watch : études et récits de terrain, lus de près" },
  description: {
    en: "A recurring AI Broadsheet series. Each article reads one study or one first-hand account of AI, and keeps its claims apart from our own analysis.",
    fr: "Une série d'AI Broadsheet. Chaque article lit une étude ou un récit de terrain sur l'IA, et sépare ce que dit la source de notre propre analyse.",
  },
  dek: {
    en: "One study or one first-hand account of AI at a time, read closely. What the source says stays apart from what we think.",
    fr: "Une étude ou un récit de terrain sur l'IA à la fois, lu de près. Ce que dit la source reste séparé de ce que nous pensons.",
  },
} as const;

const COPY = {
  en: {
    front: "Front page", kinds: "Whose words you are reading", kindsNote: "Every article names the voice next to the text.",
    academic: "Academic research", practitioner: "Practitioner observation", ours: "AI Broadsheet", oursTag: "Our analysis",
    what: {
      academic: "A paper accepted or published by a journal or a conference. The article says what kind of paper it is and how much of it we read.",
      practitioner: "Somebody describing their own work. It can show what is possible. It is not a controlled study.",
      ours: "Our own reading, examples and proposals. They are not findings of the source.",
    },
    min: (n: number) => `${n} min read`, draft: "Draft. Publication date not set", updated: "Updated", read: "Read the article", on: "On",
    source: "Original source", author: "Author", work: "Title", where: { academic: "Journal", practitioner: "Published by" }, series: "Collection", type: "Type", inst: "Institution",
    published: "Published", accepted: "Accepted", doi: "DOI", open: "Read the original", note: "Research transparency", topics: "Topics", level: "Level", all: "All of AI Research Watch", lang: "",
  },
  fr: {
    front: "À la une", kinds: "De qui sont ces mots", kindsNote: "Chaque article nomme la voix à côté du texte.",
    academic: "Recherche universitaire", practitioner: "Observation de terrain", ours: "AI Broadsheet", oursTag: "Notre analyse",
    what: {
      academic: "Un article accepté ou publié par une revue ou un congrès. Nous disons de quel type d'article il s'agit et ce que nous en avons lu.",
      practitioner: "Une personne qui décrit son propre travail. Cela peut montrer ce qui est possible. Ce n'est pas une étude contrôlée.",
      ours: "Notre propre lecture, nos exemples et nos propositions. Ce ne sont pas des résultats de la source.",
    },
    min: (n: number) => `${n} min de lecture`, draft: "Ébauche. Date de publication à fixer", updated: "Mis à jour le", read: "Lire l'article", on: "Sur",
    source: "Source originale", author: "Auteur ou autrice", work: "Titre", where: { academic: "Revue", practitioner: "Publié par" }, series: "Collection", type: "Type", inst: "Établissement",
    published: "Publié le", accepted: "Accepté le", doi: "DOI", open: "Lire l'original", note: "Transparence de la recherche", topics: "Sujets", level: "Niveau", all: "Toute la série AI Research Watch", lang: "Cet article n'existe pas encore en français.",
  },
} as const;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const longDay = (iso: string, l: Locale) => new Date(`${iso}T12:00:00Z`).toLocaleDateString(l === "fr" ? "fr-CA" : "en-CA", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
const time = (iso: string, l: Locale) => `<time datetime="${iso}">${longDay(iso, l)}</time>`;
const minutes = (c: ResearchCopy) => Math.max(1, Math.round(wordsOf(c) / 220));
const dated = (e: ResearchEntry, l: Locale) => (e.publishedAt ? time(e.publishedAt, l) : `<b class="rw-dr">${COPY[l].draft}</b>`);
/** `path` is a site path; the caller's `href` gives the address in the reader's language. */
export type Href = (path: string) => string;
export const articlePath = (e: ResearchEntry) => `${SERIES.path}/${e.slug}`;

// ── one article ────────────────────────────────────────────────────────────
function runHtml(r: Run, l: Locale): string {
  const L = COPY[l];
  return [
    ...(r.p ?? []).map((p) => `<p>${esc(p)}</p>`),
    r.list ? `<ul class="rw-li">${r.list.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "",
    r.levels ? `<ol class="rw-lv">${r.levels.map((x, i) => `<li><b class="rw-n" aria-hidden="true">${i + 1}</b><h3><span class="sr-only">${L.level} ${i + 1}: </span>${esc(x.name)}</h3><p>${esc(x.text)}</p></li>`).join("")}</ol>` : "",
  ].join("");
}

function sectionHtml(s: ResearchCopy["sections"][number], e: ResearchEntry, l: Locale): string {
  const L = COPY[l];
  const who = (r: Run) => (r.voice === "ours" ? { name: L.ours, tag: r.tag ?? L.oursTag } : { name: e.voice[l], tag: r.tag ?? L[e.kind] });
  const runs = s.runs.map((r) => { const w = who(r); return `<div class="rw-r is-${r.voice}"><p class="rw-v"><b>${esc(w.name)}</b> <span>${esc(w.tag)}</span></p><div class="rw-t">${runHtml(r, l)}</div></div>`; }).join("");
  return `<section class="rw-s${s.perspective ? " is-ours-alone" : ""}"><div class="w">${s.h ? `<h2>${esc(s.h)}</h2>` : ""}${runs}</div></section>`;
}

/** The site's label for work that AI helped with (AiBadge in components/Trust.tsx), as a string. */
export const AI_BADGE = {
  en: `<a href="/standards#ai"><span class="ai-badge"><i aria-hidden="true">AI</i>AI-assisted</span></a> `,
  fr: `<a href="/fr/standards#ai"><span class="ai-badge"><i aria-hidden="true">AI</i>Assisté par l'IA</span></a> `,
} as const;

/** `badge`: AI_BADGE, for an article that AI helped to write. */
export function articleHtml(e: ResearchEntry, l: Locale, href: Href, badge = ""): string {
  const L = COPY[l], c = copyOf(e, l), s = e.source, english = l === "fr" && !e.fr;
  const facts: [string, string][] = [
    [L.author, esc(s.author)], [L.work, `<span lang="en">${esc(s.title)}</span>`], [L.where[e.kind], esc(s.publisher)],
    ...(s.series ? [[L.series, `<span lang="en">${esc(s.series)}</span>`] as [string, string]] : []),
    [L.type, esc(s.type[l])], ...(s.institution ? [[L.inst, esc(s.institution)] as [string, string]] : []),
    [L[s.dateIs], time(s.date, l)], ...(s.doi ? [[L.doi, esc(s.doi)] as [string, string]] : []),
  ];
  return `<article class="ed rw"${english ? ' lang="en"' : ""}>
<header class="lk-art${e.kind === "academic" ? " is-sky" : ""}"><div class="lk-tx">
<p class="lk-top-line"><a href="${href("/")}">${L.front}</a><a href="${href(SERIES.path)}" lang="en">${SERIES.name}</a><span>${SERIES.category[l]}</span></p>
<h1 class="lk-h">${typeHtml(c.title, { wide: 40, narrow: 56, plain: true })}</h1>
<p class="lk-intro">${esc(c.dek)}</p>
<p class="lk-meta">${badge}${dated(e, l)}${e.updatedAt && e.updatedAt !== e.publishedAt ? ` · ${L.updated} ${time(e.updatedAt, l)}` : ""} · ${L.min(minutes(c))}<br>${L.on} <a href="#source">${esc(s.author)}, ${esc(s.publisher)}</a> · ${L[e.kind]}</p>
</div></header>
${english ? `<p class="rw-en w" lang="fr">${L.lang}</p>` : ""}
<div class="rw-b">${c.sections.map((x) => sectionHtml(x, e, l)).join("")}</div>
<section class="rw-f" id="source"><div class="w">
<div><h2>${L.source}</h2><dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
<p class="rw-o"><a href="${esc(s.url)}" target="_blank" rel="noopener">${L.open}</a><small>${esc(new URL(s.url).hostname.replace(/^www\./, ""))}</small></p></div>
<div class="rw-nt"><h2>${L.note}</h2><p>${esc(c.note)}</p><p class="rw-tg"><b>${L.topics}</b> ${c.tags.map(esc).join(", ")}</p></div>
</div></section>
<p class="rw-all w"><a href="${href(SERIES.path)}">${L.all}</a></p>
</article>`;
}

// ── the series ─────────────────────────────────────────────────────────────
function keyHtml(l: Locale): string {
  const L = COPY[l];
  const row = (k: Kind | "ours") => `<li class="is-${k}"><h3>${k === "ours" ? L.oursTag : L[k]}</h3><p>${L.what[k]}</p></li>`;
  return `<section class="rw-k"><div class="w"><h2>${L.kinds}</h2><p class="rw-kn">${L.kindsNote}</p><ul>${row("academic")}${row("practitioner")}${row("ours")}</ul></div></section>`;
}

/** The newest article on white, the one before it on yellow, older ones as quiet rows (docs/look.md: white, then yellow). */
export function seriesHtml(entries: ResearchEntry[], l: Locale, href: Href): string {
  const L = COPY[l];
  const line = (e: ResearchEntry) => `<p class="rw-c">${dated(e, l)} · ${L[e.kind]} · ${esc(e.source.author)}, ${esc(e.source.publisher)}</p>`;
  const lang = (e: ResearchEntry) => (l === "fr" && !e.fr ? ' lang="en"' : "");
  const big = entries.slice(0, 2).map((e, i) => { const c = copyOf(e, l); return `<article class="rw-e${i ? " is-sun" : ""}"${lang(e)}><div class="w"><h2><a href="${href(articlePath(e))}">${esc(c.title)}</a></h2><div><p class="sh-s">${esc(c.dek)}</p>${line(e)}<p class="rw-go"><a href="${href(articlePath(e))}">${L.read}</a></p></div></div></article>`; }).join("");
  const rest = entries.slice(2).map((e) => { const c = copyOf(e, l); return `<li${lang(e)}>${line(e)}<h2><a href="${href(articlePath(e))}">${esc(c.title)}</a></h2><p>${esc(c.dek)}</p></li>`; }).join("");
  return `<div class="ed rw"><header class="rw-h"><div class="w"><h1 lang="en">${SERIES.name}</h1><p class="sh-s">${SERIES.dek[l]}</p></div></header>${big}${rest ? `<ul class="rw-q w">${rest}</ul>` : ""}${keyHtml(l)}</div>`;
}

// ── search engines ─────────────────────────────────────────────────────────
type Ld = { url: string; seriesUrl: string; publisher: unknown; image: string; standards: string };
/** Article, with the source it reads as citation. No byline is claimed: the author is the paper. */
export function researchLd(e: ResearchEntry, l: Locale, x: Ld) {
  const c = copyOf(e, l), s = e.source, tag = (v: Locale) => (v === "fr" ? "fr-CA" : "en-CA");
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${x.url}#article`,
    headline: c.title.slice(0, 110),
    description: c.description,
    articleSection: SERIES.category[l],
    genre: SERIES.category[l],
    keywords: c.tags.join(", "),
    articleBody: plainBody(c),
    wordCount: wordsOf(c),
    url: x.url,
    mainEntityOfPage: { "@type": "WebPage", "@id": x.url },
    ...(e.publishedAt ? { datePublished: e.publishedAt, dateModified: e.updatedAt ?? e.publishedAt } : {}),
    inLanguage: tag(l === "fr" && e.fr ? "fr" : "en"),
    author: x.publisher,
    publisher: x.publisher,
    image: [x.image],
    isAccessibleForFree: true,
    publishingPrinciples: x.standards,
    isPartOf: { "@type": "CreativeWorkSeries", name: SERIES.name, url: x.seriesUrl },
    isBasedOn: s.url,
    citation: {
      "@type": e.kind === "academic" ? "ScholarlyArticle" : "Article",
      headline: s.title,
      author: { "@type": "Person", name: s.author, ...(s.institution ? { affiliation: { "@type": "Organization", name: s.institution } } : {}) },
      publisher: { "@type": "Organization", name: s.publisher },
      // Only a day of publication is a publication date; "accepted" is not.
      ...(s.dateIs === "published" ? { datePublished: s.date } : {}),
      ...(s.doi ? { identifier: { "@type": "PropertyValue", propertyID: "DOI", value: s.doi } } : {}),
      url: s.url,
    },
  };
}
