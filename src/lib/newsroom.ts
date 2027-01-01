/**
 * The Newsroom for the browser: server functions, the hook the homepage uses,
 * and helpers shared by the article page. The store is read in
 * newsroom.server.ts; the articles are written by scripts/newsroom.
 *
 *   getNewsroomFast()      for route loaders (never holds the page for long)
 *   useNewsroom(initial)   the latest articles, refreshed in the background
 *   getArticlePage({ data: { slug } })
 *   articleOgImage(a)      the social image for an article (one place to plug in a dynamic OG image)
 */
import { createServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { NEWSROOM_RAW, stripAllMarkers, type NewsroomArticle, type NewsroomSummary } from "./newsroom-types";

import { DESK_IDS, deskOfSummary, type DeskId } from "./desks";
import { ogImageFor } from "./og/url";
import type { Locale } from "./i18n";
export * from "./newsroom-types";

export type NewsroomList = { items: NewsroomSummary[] };
export type ArticlePage =
  | { status: "ok"; article: NewsroomArticle; related: NewsroomSummary[] }
  | { status: "killed"; headline: { en: string; fr: string } }
  | { status: "missing" }
  | { status: "unavailable" };

const EMPTY: NewsroomList = { items: [] };

/** The latest articles (summaries), newest first. Empty when the newsroom hasn't published yet. */
export const getNewsroom = createServerFn({ method: "GET" }).handler(async (): Promise<NewsroomList> => {
  try {
    const { newsroomState } = await import("./newsroom.server");
    return { items: (await newsroomState()).items.slice(0, 30) };
  } catch {
    return EMPTY;
  }
});

/** One desk's summaries, newest first: the front list alone holds only a few of the smaller desks. */
export const getDeskNewsroom = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ desk: z.enum(DESK_IDS as [DeskId, ...DeskId[]]) }).parse(d))
  .handler(async ({ data }): Promise<NewsroomList> => {
    try {
      const { newsroomState } = await import("./newsroom.server");
      return { items: (await newsroomState()).items.filter(i => deskOfSummary(i) === data.desk).slice(0, 30) };
    } catch {
      return EMPTY;
    }
  });

export const getArticlePage = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ slug: z.string().min(1).max(160) }).parse(d))
  .handler(async ({ data }): Promise<ArticlePage> => {
    try {
      const { articleBySlug, newsroomState, related } = await import("./newsroom.server");
      const r = await articleBySlug(data.slug);
      if (r.status === "ok") return { status: "ok", article: r.article, related: related((await newsroomState()).items, r.article, 4) };
      if (r.status === "killed") return { status: "killed", headline: { en: r.item.en.headline, fr: r.item.fr.headline } };
      return { status: r.status };
    } catch {
      return { status: "unavailable" };
    }
  });

/** One thing the sources of a recent summary leave open, for the "We don't know yet" band. */
export type OpenQuestion = { id: string; slug: { en: string; fr: string }; text: { en: string; fr: string } };

/** What a summary leaves open: the first line that reads well alone, or null. */
export function openQuestionOf(a: Pick<NewsroomArticle, "id" | "slug" | "en" | "fr">): OpenQuestion | null {
  const en = a.en.unknown ?? [], fr = a.fr.unknown ?? [];
  if (en.length !== fr.length) return null;
  const at = en.findIndex((t, i) => /^(Which|Who|When|How many|How much|How often|How long|Whether)\b/.test(t) && t.length <= 110 && !!fr[i] && fr[i].length <= 170 && fr[i] !== t);
  if (at < 0) return null;
  const clean = (t: string) => t.replace(/\s*\[[^\]]*\]/g, "").replace(/[.\s]+$/, "").trim();
  return { id: `${a.id}:${at}`, slug: { en: a.slug.en, fr: a.slug.fr }, text: { en: clean(en[at]), fr: clean(fr[at]) } };
}

/** Up to four open questions, one per recent summary, newest first. */
export const getOpenQuestions = createServerFn({ method: "GET" }).handler(async (): Promise<OpenQuestion[]> => {
  try {
    const { newestArticles } = await import("./newsroom.server");
    return (await newestArticles(12)).map(openQuestionOf).filter((x): x is OpenQuestion => !!x).slice(0, 4);
  } catch {
    return [];
  }
});

export async function getOpenQuestionsFast(ms = 150): Promise<OpenQuestion[] | null> {
  return Promise.race([getOpenQuestions().catch(() => null), new Promise<null>(r => setTimeout(() => r(null), ms))]);
}

export function useOpenQuestions(initial?: OpenQuestion[] | null) {
  return useQuery({
    queryKey: ["open-questions"],
    queryFn: () => getOpenQuestions(),
    initialData: initial?.length ? initial : undefined,
    staleTime: 15 * 60_000,
  });
}

/** The front page's lead: its opening paragraphs, without the source markers (the story page has them). */
/** `facts`: the story in up to three sentences. `unknown`: what none of its sources says. */
export type LeadText = { id: string; en: string[]; fr: string[]; facts?: { en: string[]; fr: string[] }; unknown?: { en: string[]; fr: string[] } };

export function leadTextOf(a: Pick<NewsroomArticle, "id" | "en" | "fr">): LeadText {
  const take = (c: NewsroomArticle["en"]) => {
    const out: string[] = [];
    let words = 0;
    for (const p of c.sections.flatMap(s => (s.kind === "background" ? [] : s.paras))) {
      const text = stripAllMarkers(p).trim();
      if (!text) continue;
      if (out.length >= 7 || words > 210) break;
      out.push(text);
      words += text.split(/\s+/).length;
    }
    return out;
  };
  const clean = (xs: string[] | undefined) => (xs ?? []).map(x => stripAllMarkers(x).trim()).filter(Boolean).slice(0, 3);
  return { id: a.id, en: take(a.en), fr: take(a.fr), facts: { en: clean(a.en.thirty), fr: clean(a.fr.thirty) }, unknown: { en: clean(a.en.unknown), fr: clean(a.fr.unknown) } };
}

export const getLeadText = createServerFn({ method: "GET" }).handler(async (): Promise<LeadText[] | null> => {
  try {
    const { articleById, newsroomState } = await import("./newsroom.server");
    const { pickLeads } = await import("./cover-art");
    const { lead, second } = pickLeads((await newsroomState()).items.slice(0, 30));
    const found = await Promise.all([lead, second].map(x => (x ? articleById(x.story.id) : null)));
    return found.flatMap(a => (a ? [leadTextOf(a)] : []));
  } catch {
    return null;
  }
});

/** Opening paragraphs for a section's composed page. Its lead comes after the three stories on the stage; a story that
 *  is left out of one language (readsRight) moves the next one up, so the three that can be the lead are read. */
export const getSheetText = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ desk: z.enum(DESK_IDS as [DeskId, ...DeskId[]]).optional() }).parse(d))
  .handler(async ({ data }): Promise<LeadText[]> => {
    try {
      const { articleById, newsroomState } = await import("./newsroom.server");
      const next = (await newsroomState()).items.filter(i => !data.desk || deskOfSummary(i) === data.desk).slice(3, 6);
      return (await Promise.all(next.map(s => articleById(s.id).catch(() => null)))).flatMap(a => (a ? [leadTextOf(a)] : []));
    } catch {
      return [];
    }
  });
export const getSheetTextFast = async (ms: number, desk?: DeskId): Promise<LeadText[]> => Promise.race([getSheetText({ data: { desk } }).catch(() => []), new Promise<LeadText[]>(r => setTimeout(() => r([]), ms))]);

export async function getLeadTextFast(ms = 500): Promise<LeadText[] | null> {
  return Promise.race([getLeadText().catch(() => null), new Promise<null>(r => setTimeout(() => r(null), ms))]);
}

/** For route loaders: never hold the page for long. */
export async function getNewsroomFast(ms = 1500, desk?: DeskId): Promise<NewsroomList | null> {
  return Promise.race([(desk ? getDeskNewsroom({ data: { desk } }) : getNewsroom()).catch(() => null), new Promise<null>(r => setTimeout(() => r(null), ms))]);
}

/** Dev only: `?fixture=1` shows the dry run's sample articles (feeds and model APIs are unreachable locally). */
export function newsroomFixtureRequested(search?: string): boolean {
  if (!import.meta.env.DEV) return false;
  const s = search ?? (typeof window !== "undefined" ? window.location.search : "");
  return /[?&]fixture=1\b/.test(s);
}

/** Dev only: the article page from the fixture (any unknown slug shows the first sample). */
export async function fixtureArticlePage(slug: string): Promise<ArticlePage> {
  const { FIXTURE_ARTICLES, FIXTURE_INDEX } = await import("./newsroom-fixture");
  const article = FIXTURE_ARTICLES.find(a => a.slug.en === slug || a.slug.fr === slug) ?? FIXTURE_ARTICLES[0];
  return { status: "ok", article, related: FIXTURE_INDEX.filter(i => i.id !== article.id).slice(0, 4) };
}

/**
 * The latest articles. Pass the loader's copy as `initial` when there is one.
 * Returns an empty list (and NewsroomLead renders nothing) until the newsroom publishes.
 */
export function useNewsroom(initial?: NewsroomList | null, desk?: DeskId) {
  const fixture = newsroomFixtureRequested();
  return useQuery({
    queryKey: ["newsroom", fixture, desk ?? "all"],
    queryFn: async (): Promise<NewsroomList> => {
      if (import.meta.env.DEV && fixture) {
        const { FIXTURE_INDEX } = await import("./newsroom-fixture");
        return { items: FIXTURE_INDEX };
      }
      return desk ? getDeskNewsroom({ data: { desk } }) : getNewsroom();
    },
    initialData: !fixture && initial ? initial : undefined,
    staleTime: 5 * 60_000,
    refetchInterval: 15 * 60_000,
  });
}

/**
 * The Open Graph / Twitter image for an article. Today: the brand card.
 * Another team's dynamic OG image service plugs in here, e.g.
 * `${ORIGIN}/og/article/${a.id}.png`, and every article page, the JSON-LD and
 * the sitemaps pick it up.
 */
export function articleOgImage(a: Pick<NewsroomArticle, "id"> & Partial<Pick<NewsroomArticle, "updatedAt">>, locale: Locale = "en"): string {
  return ogImageFor("article", a.id, locale, { version: a.updatedAt ?? "" });
}

/** Public URL of a file in the store (the optional cover illustration). */
export const storeFileUrl = (path: string) => `${NEWSROOM_RAW}/${path.replace(/^\/+/, "")}`;
