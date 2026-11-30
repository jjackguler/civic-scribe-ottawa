/**
 * Server-only builders for /sitemap.xml and /rss.xml (+ /fr/rss.xml).
 * Imported dynamically from the server route handlers.
 */
import { loadGlossary, GLOSSARY_UPDATED } from "./glossary";
import { HUBS } from "./hubs";
import { SITE } from "./site";
import { ORIGIN, absUrl } from "./seo";
import type { Locale } from "./i18n";
import { GUIDES } from "./guides";
import { PATHS } from "./labs";
import { EPISODES } from "./history-series";
import { TRIPS } from "./field-trips";
import { ORGANS } from "./body-lab";
import { ACTIVITIES as YOUNG_ACTIVITIES } from "./young-lab";
import { EDITORIALS } from "./editorials";
import { DESK_IDS } from "./desks";
import { loadNews, withTimeout, type NewsPayload, type Story } from "./news-engine";
import type { Dispatch } from "./dispatch-types";
import type { NewsroomSummary } from "./newsroom-types";
import { ORIGINALS_MANIFEST_URL, originalPublishable, videoSlug, type OriginalsManifest } from "./originals-types";
import { STUDIO, studioRecent, type StudioDispatch } from "./studio";
import { LEDGER, lastChange } from "./ledger";

// XML 1.0 forbids most control characters; one in a feed item would break the whole file.
const esc = (s: string) =>
  s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

/** The Newsroom's published articles (killed ones left out), newest first. */
async function currentArticles(): Promise<NewsroomSummary[]> {
  const { newsroomState } = await import("./newsroom.server");
  return withTimeout(newsroomState().then(s => s.items).catch(() => []), 5000, []);
}

/** The Worker desk's dispatches: listed only while the Newsroom has published nothing (its pages redirect after). */
async function currentDispatches(articles: NewsroomSummary[]): Promise<Dispatch[]> {
  if (articles.length) return [];
  const { listDispatches } = await import("./dispatch.server");
  return withTimeout(listDispatches().catch(() => []), 3000, []);
}

/** The news desk as it stands, without waiting long for slow feeds. */

async function currentNews(): Promise<NewsPayload | null> {
  // A cold isolate needs up to ~14 s to build the desk (loadNews has its own limit).
  return withTimeout(loadNews().catch(() => null), 16000, null);
}

const isPublic = (s: Story) => s.kind !== "trending" && s.kind !== "beat";

type Entry = { path: string; changefreq: "always" | "hourly" | "daily" | "weekly" | "monthly"; priority: string; lastmod?: string };

/** Fixed pages. Only the front page and the live news desk change "always". */
const STATIC: Entry[] = [
  { path: "/", changefreq: "always", priority: "1.0" },
  { path: "/news", changefreq: "always", priority: "0.9" },
  { path: "/week", changefreq: "weekly", priority: "0.8" },
  { path: "/watch", changefreq: "hourly", priority: "0.7" },
  { path: "/showcase", changefreq: "hourly", priority: "0.7" },
  { path: "/originals", changefreq: "daily", priority: "0.7" },
  { path: "/sir-jack", changefreq: "daily", priority: "0.8" },
  { path: "/immersive", changefreq: "weekly", priority: "0.7" },
  { path: "/immersive/challenger-1986", changefreq: "monthly", priority: "0.7" },
  { path: "/podcast", changefreq: "weekly", priority: "0.7" },
  { path: "/dispatch", changefreq: "hourly", priority: "0.8" },
  { path: "/canada", changefreq: "daily", priority: "0.9" },
  { path: "/today", changefreq: "hourly", priority: "0.8" },
  { path: "/quiz", changefreq: "daily", priority: "0.7" },
  { path: "/listen", changefreq: "daily", priority: "0.6" },
  { path: "/interviews", changefreq: "daily", priority: "0.6" },
  { path: "/government", changefreq: "hourly", priority: "0.7" },
  { path: "/ministry", changefreq: "hourly", priority: "0.7" },
  { path: "/funding", changefreq: "weekly", priority: "0.7" },
  { path: "/tools", changefreq: "weekly", priority: "0.5" },
  { path: "/learn", changefreq: "weekly", priority: "0.6" },
  { path: "/labs", changefreq: "weekly", priority: "0.7" },
  { path: "/editor", changefreq: "weekly", priority: "0.6" },
  { path: "/books/the-new-cave", changefreq: "monthly", priority: "0.4" },
  { path: "/advertise", changefreq: "monthly", priority: "0.4" },
  { path: "/newsletter", changefreq: "monthly", priority: "0.4" },
  { path: "/about", changefreq: "monthly", priority: "0.4" },
  { path: "/values", changefreq: "monthly", priority: "0.5" },
  { path: "/standards", changefreq: "monthly", priority: "0.4" },
  { path: "/open-desk", changefreq: "monthly", priority: "0.8" },
  { path: "/how-we-use-ai", changefreq: "monthly", priority: "0.5" },
  { path: "/tips", changefreq: "monthly", priority: "0.3" },
  { path: "/corrections", changefreq: "weekly", priority: "0.3" },
  { path: "/privacy", changefreq: "monthly", priority: "0.2" },
  { path: "/terms", changefreq: "monthly", priority: "0.2" },
];

/** An article: each language at its own slug, each naming the other as its alternate. */
function articleEntry(a: NewsroomSummary) {
  const href = (l: Locale) => absUrl(`/article/${a.slug[l]}`, l);
  const alt = (["en", "fr"] as Locale[]).map(l => `<xhtml:link rel="alternate" hreflang="${l}" href="${esc(href(l))}"/>`).join("")
    + `<xhtml:link rel="alternate" hreflang="x-default" href="${esc(href("en"))}"/>`;
  return (["en", "fr"] as Locale[])
    .map(l => `<url><loc>${esc(href(l))}</loc><lastmod>${a.updatedAt}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority>${alt}</url>`)
    .join("\n");
}

/** A Studio piece exists in one language only: one URL, no hreflang pair. */
function studioEntry(p: StudioDispatch) {
  return `<url><loc>${esc(absUrl(`/desk/${p.id}`, p.lang))}</loc><lastmod>${p.approvedAt}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>`;
}

function urlEntry(e: Entry) {
  const alt = (["en", "fr"] as Locale[])
    .map(l => `<xhtml:link rel="alternate" hreflang="${l}" href="${esc(absUrl(e.path, l))}"/>`)
    .join("") + `<xhtml:link rel="alternate" hreflang="x-default" href="${esc(absUrl(e.path, "en"))}"/>`;
  return (["en", "fr"] as Locale[])
    .map(l =>
      `<url><loc>${esc(absUrl(e.path, l))}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ""}<changefreq>${e.changefreq}</changefreq><priority>${e.priority}</priority>${alt}</url>`,
    )
    .join("\n");
}

export async function buildSitemap(): Promise<string> {
  const entries: Entry[] = [...STATIC];
  // The five desks are the only sections; old topic sections redirect to them (routes/news.tsx).
  for (const id of DESK_IDS) entries.push({ path: `/news?section=${id}`, changefreq: "hourly", priority: "0.6" });
  for (const g of GUIDES) entries.push({ path: `/learn/${g.slug}`, changefreq: "monthly", priority: "0.5" });
  for (const p of PATHS) entries.push({ path: `/labs/${p.id}`, changefreq: "monthly", priority: "0.6" });
  // Evergreen: the glossary and the long-form guides.
  entries.push({ path: "/glossary", changefreq: "weekly", priority: "0.7", lastmod: GLOSSARY_UPDATED });
  for (const t of await loadGlossary()) entries.push({ path: `/glossary/${t.slug}`, changefreq: "monthly", priority: "0.6", lastmod: GLOSSARY_UPDATED });
  for (const h of HUBS) entries.push({ path: `/guides/${h.slug}`, changefreq: "monthly", priority: "0.8", lastmod: h.updated });
  // Every published Original has a page of its own (transcript, sources, VideoObject).
  const originals = await withTimeout(fetch(ORIGINALS_MANIFEST_URL).then(r => (r.ok ? (r.json() as Promise<OriginalsManifest>) : null)).catch(() => null), 4000, null);
  for (const o of (originals?.items ?? []).filter(originalPublishable)) entries.push({ path: `/video/${videoSlug(o)}`, changefreq: "monthly", priority: "0.6", lastmod: o.publishedAt.slice(0, 10) });
  // Young Lab (the passport is personal and noindex, so it stays out).
  for (const path of ["/labs/young", "/labs/young/explorers", "/labs/young/makers", "/labs/young/classroom", "/labs/young/grown-ups"]) entries.push({ path, changefreq: "monthly", priority: "0.6" });
  for (const a of YOUNG_ACTIVITIES) entries.push({ path: `/labs/young/${a.id}`, changefreq: "monthly", priority: "0.5" });
  entries.push({ path: "/labs/canada-field-guide", changefreq: "monthly", priority: "0.6" });
  for (const path of ["/labs/world-model", "/labs/teach-the-machine", "/labs/field-trips"]) entries.push({ path, changefreq: "monthly", priority: "0.6" });
  for (const t of TRIPS) entries.push({ path: `/labs/field-trips/${t.slug}`, changefreq: "monthly", priority: "0.6" });
  entries.push({ path: "/labs/body", changefreq: "monthly", priority: "0.6" });
  for (const o of ORGANS) entries.push({ path: `/labs/body/${o.slug}`, changefreq: "monthly", priority: "0.6" });
  entries.push({ path: "/labs/history", changefreq: "monthly", priority: "0.6" });
  for (const e of EPISODES) entries.push({ path: `/labs/history/${e.slug}`, changefreq: "monthly", priority: "0.6" });
  for (const e of EDITORIALS) entries.push({ path: `/editor/${e.slug}`, changefreq: "monthly", priority: "0.5", lastmod: e.date });

  // Buildgena Studio pieces (our own, editor-approved): the list page once there is something on it.
  if (STUDIO.length) entries.push({ path: "/desk", changefreq: "daily", priority: "0.8", lastmod: STUDIO[0].approvedAt.slice(0, 10) });

  // The Open Desk Ledger: the list once the first record is signed, and every record.
  if (LEDGER.length) entries.push({ path: "/ledger", changefreq: "daily", priority: "0.9", lastmod: lastChange(LEDGER[0]).slice(0, 10) });
  for (const r of LEDGER) entries.push({ path: `/ledger/${r.id}`, changefreq: "weekly", priority: "0.8", lastmod: lastChange(r).slice(0, 10) });

  const articles = await currentArticles();
  const dispatches = await currentDispatches(articles);
  for (const d of dispatches.slice(0, 200)) entries.push({ path: `/dispatch/${d.id}`, changefreq: "weekly", priority: "0.7", lastmod: d.createdAt.slice(0, 10) });
  // /story pages are noindex or redirect to newsroom summaries. Only their canonical
  // /article destinations belong here; building a sitemap needs no RSS refresh.

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${[...STUDIO.map(studioEntry), ...articles.slice(0, 1000).map(articleEntry), ...entries.map(urlEntry)].join("\n")}
</urlset>
`;
}

function excerpt(s: string, max = 240) {
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

/** null when the desk has no stories yet (cold start): the route answers 503 so readers keep their last copy. */
export async function buildRss(locale: Locale): Promise<string | null> {
  const fr = locale === "fr";
  const [news, articles] = await Promise.all([currentNews(), currentArticles()]);
  const all = (news?.stories ?? []).filter(isPublic);
  // Our own work leads the feed: Studio pieces in this language, then newsroom summaries.
  const own = [
    ...STUDIO.filter(p => p.lang === locale).slice(0, 20).map(p => ({
      title: p.title, link: absUrl(`/desk/${p.id}`, locale), date: p.approvedAt,
      body: `${p.dek} ${fr ? "Rédigé avec l'aide de l'IA; approuvé par" : "Drafted with AI assistance; approved by"} ${p.approvedBy}.`, source: null as null | { url: string; name: string },
    })),
    ...articles.slice(0, 20).map(a => ({
      title: a[locale].headline, link: absUrl(`/article/${a.slug[locale]}`, locale), date: a.createdAt,
      body: `${a[locale].dek ?? ""} ${fr ? "Résumé assisté par l'IA." : "AI-assisted summary."}`.trim(), source: null as null | { url: string; name: string },
    })),
  ];
  if (all.length === 0 && own.length === 0) return null;
  // French readers get French-language sources first, as on the site.
  const ordered = fr ? [...all.filter(s => s.lang === "fr"), ...all.filter(s => s.lang !== "fr")] : all;
  const wire = ordered.slice(0, Math.max(0, 60 - own.length)).map(s => ({
    title: s.title, link: absUrl(`/story/${s.id}`, locale), date: s.publishedAt,
    body: `${s.summary ? `${excerpt(s.summary)} ` : ""}${fr ? `Source : ${s.source}.` : `Source: ${s.source}.`}`, source: { url: s.link, name: s.source } as null | { url: string; name: string },
  }));
  const items = [...own, ...wire]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(i => `<item>
  <title>${esc(i.title)}</title>
  <link>${esc(i.link)}</link>
  <guid isPermaLink="true">${esc(i.link)}</guid>
  <pubDate>${new Date(i.date).toUTCString()}</pubDate>
${i.source ? `  <source url="${esc(i.source.url)}">${esc(i.source.name)}</source>\n` : ""}  <description>${esc(i.body)}</description>
</item>`)
    .join("\n");

  const self = absUrl("/rss.xml", locale);
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>${esc(SITE.name)}${fr ? " (français)" : ""}</title>
  <link>${esc(absUrl("/", locale))}</link>
  <atom:link href="${esc(self)}" rel="self" type="application/rss+xml"/>
  <description>${esc(SITE.description[locale])}</description>
  <language>${fr ? "fr-ca" : "en-ca"}</language>
  <copyright>${esc(`© ${new Date().getFullYear()} ${SITE.publisher.name}. ${fr ? "Les titres de tiers appartiennent à leurs éditeurs." : "Third-party headlines belong to their publishers."}`)}</copyright>
  <lastBuildDate>${new Date(news?.fetchedAt ?? Date.now()).toUTCString()}</lastBuildDate>
  <ttl>10</ttl>
  <image><url>${ORIGIN}/logo-512.png</url><title>${esc(SITE.name)}</title><link>${esc(absUrl("/", locale))}</link></image>
${items}
</channel>
</rss>
`;
}

/**
 * Google News sitemap: news of our own from the last 48 hours, in both
 * languages. Aggregator story pages (a publisher's excerpt and link) are
 * noindex and stay out: Google News is for the news we write.
 */
export async function buildNewsSitemap(): Promise<string> {
  // Empty on purpose (owner's brief, 29 Oct 2026): our newsroom pieces are AI-assisted summaries
  // of other outlets' reporting, not reporting of our own, so they are not offered to Google News.
  // List original journalism of our own here once we publish it.
  // Buildgena Studio pieces approved in the last 48 hours are our own work, each in its own language.
  const news = (loc: string, l: Locale, date: string, title: string) =>
    `<url><loc>${esc(loc)}</loc><news:news><news:publication><news:name>${esc(SITE.name)}</news:name><news:language>${l}</news:language></news:publication><news:publication_date>${date}</news:publication_date><news:title>${esc(title)}</news:title></news:news></url>`;
  const studio = studioRecent(48).map(p => news(absUrl(`/desk/${p.id}`, p.lang), p.lang, p.approvedAt, p.title));
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${studio.join("\n")}
</urlset>
`;
}
