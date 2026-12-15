import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Landmark } from "lucide-react";
import { useMemo } from "react";
import { PageShell, ZoneHead } from "@/components/PageShell";
import { LatestRail } from "@/components/LatestRail";
import { StoryCard, StoryLink, CoverageBadge } from "@/components/StoryCard";
import { AdSlot } from "@/components/AdSlot";
import { NewsletterBox } from "@/components/NewsletterBox";
import { LiveHero, ownDate, type HeroSlide, type OwnItem } from "@/components/LiveHero";
import { TodayLauncher } from "@/components/Today";
import { originalSection, slimOriginals } from "@/lib/originals-types";
import { DispatchRail } from "@/components/Dispatch";
import { NewsroomLead } from "@/components/NewsroomLead";
import { FromOurDesk } from "@/components/StudioCards";
import { TrustBar } from "@/components/Trust";
import { LedgerFront, OpenDeskBand } from "@/components/Ledger";
import { LEDGER } from "@/lib/ledger";
import { LabsBand } from "@/components/Labs";
import { YoungLabBand } from "@/components/YoungLab";
import { GuidesBand } from "@/components/GuidesBand";
import { WeekSheetBand } from "@/components/WeekSheet";
import { EightyEight } from "@/components/EightyEight";
import { usePulse, getPulseFast, trendMatch, type PulsePayload } from "@/lib/pulse";
import { useOriginals, getOriginalsFast } from "@/lib/originals";
import { getDispatchesFast } from "@/lib/dispatch";
import { getNewsroomFast, useNewsroom } from "@/lib/newsroom";
import {
  getFrontPageNews, useAiNews, byLocale, diversify, clusterStories, useRefinedClusters, isDeveloping, isBreaking, isFrontPool, display,
  type Story, type SectionId,
} from "@/lib/news";
import { PROGRAMS } from "@/lib/funding";
import { HUBS } from "@/lib/hubs";
import { EDITORIALS } from "@/lib/editorials";
import { useLocale } from "@/lib/locale-context";
import { t } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import { seoHead, organizationLd, websiteLd } from "@/lib/seo";

export const Route = createFileRoute("/")({
  loader: async () => {
    // Secondary desks hydrate through their own hooks; none can delay first paint.
    const [news, pulse, originals, dispatches, newsroom] = await Promise.all([
      getFrontPageNews().catch(() => null), getPulseFast(150), getOriginalsFast(150),
      getDispatchesFast(150), getNewsroomFast(150),
    ]);
    // Cards only: transcripts and full source lists stay out of the HTML (about 100 KB on 24 Nov 2026).
    return { news, pulse, originals: slimOriginals(originals), dispatches, newsroom };
  },
  head: ({ match }) =>
    seoHead(match, {
      title: { en: `${SITE.name}: ${SITE.openDesk.subtitle.en}`, fr: `${SITE.name} : ${SITE.openDesk.subtitle.fr}` },
      description: {
        en: "An Open Desk newsroom from Ottawa: what AI companies say about jobs and AI, recorded, tested against the evidence and signed by a named editor, in English and French.",
        fr: "Une rédaction Open Desk à Ottawa : ce que disent les entreprises d'IA sur l'emploi, consigné, vérifié et signé par un responsable nommé, en français et en anglais.",
      },
      jsonLd: locale => [organizationLd(locale), websiteLd(locale)],
    }),
  component: Home,
});

/** Take up to n stories that pass pred and haven't been used on the page yet. */
function take(pool: Story[], used: Set<string>, n: number, pred: (s: Story) => boolean = () => true) {
  const out: Story[] = [];
  for (const s of pool) {
    if (out.length >= n) break;
    if (used.has(s.id) || !pred(s)) continue;
    used.add(s.id);
    out.push(s);
  }
  return out;
}

const CANADA_HUBS = ["ai-and-jobs-in-canada", "ai-and-privacy"];

function Home() {
  const { news: initial, pulse: initialPulse, originals: initialOriginals, dispatches, newsroom } = Route.useLoaderData();
  const { data: originals } = useOriginals(initialOriginals);
  const { data, isError } = useAiNews(initial);
  const { data: pulse } = usePulse(initialPulse);
  const { data: nrData } = useNewsroom(newsroom);
  const { locale, pick } = useLocale();
  const fr = locale === "fr";

  const all = byLocale(data?.stories ?? [], locale);
  const news = diversify(all.filter(isFrontPool));
  const heuristic = useMemo(() => clusterStories(all), [data, locale]); // eslint-disable-line react-hooks/exhaustive-deps
  const clusters = useRefinedClusters(heuristic);
  const used = new Set<string>();

  // The events most newsrooms are covering, fresher first among equals.
  const ranked = clusters
    .filter(c => c.sources >= 2)
    .map(c => {
      const ageH = (Date.now() - Math.max(...c.stories.map(x => new Date(x.publishedAt).getTime()))) / 3600_000;
      const fresh = ageH < 1 ? 18 : ageH < 3 ? 10 : ageH < 8 ? 4 : ageH > 24 ? -15 : 0;
      return { c, score: c.sources * 10 + fresh + (trendMatch(c.lead, pulse) ? 15 : 0) + (isBreaking(c) ? 20 : isDeveloping(c) ? 8 : 0) };
    })
    .sort((x, y) => y.score - x.score)
    .map(x => x.c);

  const articles = nrData?.items ?? [];
  // Other outlets' events get one compact block lower on the page (owner, 10 Nov 2026: the front was drowning in them).
  const topClusters = ranked.slice(0, 6);
  topClusters.forEach(c => c.stories.forEach(s => used.add(s.id)));
  const newestFirst = [...news].sort((x, y) => y.publishedAt.localeCompare(x.publishedAt));

  const canada = take(news, used, 5, s => s.region === "canada");
  const official = all.filter(s => s.minister && s.gov && s.lang === locale).slice(0, 3);

  // The stage (owner decision, 10 Nov 2026: bring back the first edition's hero). Our own work holds it:
  // our newest videos, with one of our newsroom's articles in every other slot. Other outlets' events
  // only stand in while our own lists are empty.
  const ownAll = [...(originals?.items ?? [])].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const stageVideos = ownAll.slice(0, 4);
  const stageArticles = articles.slice(0, articles.length >= 5 ? 2 : 1);
  const ownStage: HeroSlide[] = stageVideos.flatMap((o, i) => [
    { kind: "original" as const, original: o },
    ...(stageArticles[i] ? [{ kind: "article" as const, article: stageArticles[i] }] : []),
  ]);
  const storySlides: HeroSlide[] = ranked.slice(0, 5).map(c => ({
    kind: "story" as const, story: c.lead, outlets: c.sources, sources: [...new Set(c.stories.map(s => s.source))],
    developing: isDeveloping(c), breaking: isBreaking(c), trend: trendMatch(c.lead, pulse),
  }));
  const slides: HeroSlide[] = (ownStage.length > 0 ? ownStage : storySlides).slice(0, 6);
  // Beside the stage: the rest of our own work, newest first, at most two from any one shelf.
  const perShelf = new Map<string, number>();
  const columnVideos = ownAll.filter(o => {
    if (stageVideos.includes(o)) return false;
    const shelf = originalSection(o), k = perShelf.get(shelf) ?? 0;
    if (k >= 2) return false;
    perShelf.set(shelf, k + 1);
    return true;
  });
  const columnArticles = articles.filter(a => !stageArticles.includes(a)).slice(0, 2);
  const ownColumn: OwnItem[] = [
    ...columnArticles.map(a => ({ kind: "article" as const, article: a })),
    ...columnVideos.slice(0, 6 - columnArticles.length).map(o => ({ kind: "original" as const, original: o })),
  ].sort((x, y) => ownDate(y).localeCompare(ownDate(x)));

  const editorial = EDITORIALS[0];
  const openPrograms = PROGRAMS.filter(p => p.status === "open" || p.status === "ongoing").length;
  const loading = !data && !isError;

  // Top strip: breaking (3+ outlets in 2 h) or developing (3+ in 6 h).
  const top = ranked[0];
  const alert = top && (isBreaking(top) || isDeveloping(top)) ? { kind: isBreaking(top) ? "breaking" as const : "developing" as const, story: top.lead, outlets: top.sources } : null;

  return (
    <PageShell>
      <h1 className="sr-only">{SITE.name} — {SITE.openDesk.subtitle[locale]}</h1>

      {/* Today in 60 seconds: the round story bubbles of the first edition (owner asked for them back, 10 Nov 2026). */}
      <div className="bg-night"><TodayLauncher initialNews={initial} initialDispatches={dispatches} dark className="container-mw pt-4 pb-1" /></div>

      {/* Breaking or developing: one line, only when several outlets are on the same event. */}
      {alert && (
        <div className={alert.kind === "breaking" ? "bg-live text-white" : "bg-ink text-white"}>
          <StoryLink s={alert.story} className="container-mw flex items-center gap-3 py-2.5 group">
            <span className={`shrink-0 font-bold text-[0.72rem] uppercase tracking-[0.08em] px-2 py-0.5 ${alert.kind === "breaking" ? "bg-white text-live animate-pulse motion-reduce:animate-none" : "bg-live text-white"}`}>
              {alert.kind === "breaking" ? (fr ? "Dernière heure" : "Breaking") : (fr ? "En développement" : "Developing")}
            </span>
            <span className="font-serif font-semibold text-[1.05rem] leading-snug truncate group-hover:underline">{display(alert.story, locale).title}</span>
            <span className="hidden sm:inline shrink-0 text-white/85 text-sm ml-auto">{alert.outlets} {fr ? "médias" : "outlets"}</span>
          </StoryLink>
        </div>
      )}

      {/* 88 seconds (owner request, 10 Nov 2026): the AI day in 88 s, our newsroom first. */}
      <EightyEight initialNews={initial} initialNewsroom={newsroom} originals={ownAll} className="container-mw my-8" />

      {/* The stage: our own videos and articles, the first edition's hero. */}
      {slides.length === 0 ? (
        <section className="container-mw pt-10">
          <div className="border-t-[3px] border-night pt-10 pb-16 text-center">
            <span className="live-dot inline-block" aria-hidden="true" />
            <p className="hl text-2xl mt-4">{loading ? t("loading", locale) : t("feedDown", locale)}</p>
          </div>
        </section>
      ) : (
        <LiveHero slides={slides} latest={newestFirst} own={ownColumn} />
      )}

      {/* Explained: the evergreen guides people search for (Search Console, Dec 2026), newest first. */}
      <GuidesBand className="container-mw mt-12" />

      {/* Young Lab: the part of the site real readers (classrooms) use most (Cloudflare, Dec 2026), so it sits high. */}
      <div className="mt-14"><YoungLabBand /></div>

      {/* The week in AI, robotics and tech: the editor's picks in the house format (docs/editorial-concept.md). Hidden when stale. */}
      <WeekSheetBand className="container-mw mt-12" />

      {/* Newsletter right after the week (28 Nov 2026 audit): the best AI news brands ask for the email early. */}
      <section className="mt-12 bg-night text-white">
        <div className="container-mw py-12"><NewsletterBox variant="band" /></div>
      </section>

      {/* Open Desk: the ledger of recorded and tested claims, right under our own work. */}
      {/* Hidden until the first record is signed: "The first records open soon" was the front page's most visible empty state. */}
      {LEDGER.length > 0 && <LedgerFront className="container-mw mt-12" />}
      <OpenDeskBand className="container-mw mt-10" />

      <div className="container-mw mt-8"><TrustBar /></div>

      <FromOurDesk className="container-mw mt-12" />

      {/* Our newsroom's summaries (the lead above is left out) and dispatches. */}
      <NewsroomLead initial={newsroom} exclude={stageArticles.map(a => a.id)} className="container-mw mt-12" />

      {/* Dispatches are listed only until the newsroom publishes (their pages then redirect to its articles). */}
      {articles.length === 0 && <DispatchRail initial={dispatches} className="container-mw mt-12" />}

      {/* AI in Canada: the live desk, the ministry record and the evergreen hubs. */}
      <section className="container-mw mt-14" aria-labelledby="ai-canada">
        <ZoneHead id="ai-canada" title={fr ? "L'IA au Canada" : "AI in Canada"} sub={fr ? "Nouvelles, annonces officielles, argent public et guides pratiques." : "News, official announcements, public money and practical guides."} action={<MoreLink to="/canada" />} />
        <div className="grid gap-x-10 gap-y-10 lg:grid-cols-3">
          <div>
            <h3 className="kicker text-ink pb-1 border-b border-ink">{t("canadaDesk", locale)}</h3>
            {canada.length === 0 ? <p className="meta py-3">{t("noItems", locale)}</p> : canada.map(s => <StoryCard key={s.id} s={s} variant="list" />)}
          </div>
          <div>
            <h3 className="kicker text-ink pb-1 border-b border-ink flex items-center gap-2"><Landmark className="h-4 w-4" aria-hidden="true" />{t("trackerTitle", locale)}</h3>
            {official.length === 0 ? <p className="meta py-3">{fr ? "Aucun communiqué récent." : "No recent releases."}</p> : official.map(s => <StoryCard key={s.id} s={s} variant="list" />)}
            <Link to="/ministry" className="mt-3 inline-flex items-center gap-1 text-[0.9rem] font-semibold text-lake hover:underline">{fr ? "Tout le suivi" : "The full tracker"} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </div>
          <ul className="grid gap-3 content-start">
            <HubLink to="/funding" kicker={fr ? "Financement" : "Funding"} title={fr ? "Financement de l'IA au Canada" : "AI funding in Canada"} text={fr ? `${openPrograms} programmes ouverts ou continus, vérifiés sur les pages officielles.` : `${openPrograms} open or ongoing programs, checked against official pages.`} />
            {HUBS.filter(h => CANADA_HUBS.includes(h.slug)).map(h => (
              <HubLink key={h.slug} to="/guides/$slug" params={{ slug: h.slug }} kicker={fr ? "Guide" : "Guide"} title={pick(h.short)} text={pick(h.description)} />
            ))}
          </ul>
        </div>
      </section>

      {/* Other outlets, once and compactly: the events several newsrooms are covering, and the running list. */}
      {(topClusters.length > 0 || newestFirst.length > 0) && (
        <section className="container-mw mt-14" aria-labelledby="other-outlets">
          <ZoneHead id="other-outlets" title={fr ? "Ailleurs dans l'actualité IA" : "Elsewhere in AI news"} sub={fr ? "Titres d'autres médias, avec un lien vers leur reportage." : "Headlines from other newsrooms, linked to their reporting."} action={<MoreLink to="/news" />} />
          <div className="grid gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="grid gap-x-8 sm:grid-cols-2 content-start border-t border-ink/80">
              {topClusters.map(c => (
                <div key={c.id} className="py-4 border-b border-line">
                  <StoryCard s={c.lead} variant="text" showTopic badge={<><CoverageBadge outlets={c.sources} developing={isDeveloping(c)} breaking={isBreaking(c)} /><TrendBadge s={c.lead} pulse={pulse} /></>} />
                </div>
              ))}
            </div>
            <aside className="min-w-0 grid gap-6 content-start lg:border-l lg:border-line lg:pl-8">
              <LatestRail stories={newestFirst} fetchedAt={data?.fetchedAt} limit={6} />
              <AdSlot size="mpu" placement="home-right" />
            </aside>
          </div>
        </section>
      )}

      <div className="container-mw mt-14 mb-14 max-w-3xl">
        {editorial && (
          <section aria-labelledby="eds-desk">
            <ZoneHead id="eds-desk" title={t("editorsDesk", locale)} action={<MoreLink to="/editor" />} />
            <Link to="/editor/$slug" params={{ slug: editorial.slug }} className="group block">
              <p className="kicker">{fr ? "Opinion" : "Opinion"}</p>
              <h3 className="hl text-[1.8rem] sm:text-[2.1rem] leading-[1.1] mt-1 group-hover:underline decoration-1">{pick(editorial.title)}</h3>
              <p className="dek mt-2">{pick(editorial.dek)}</p>
              <p className="meta mt-2 font-semibold text-ink">{SITE.editor.name}</p>
            </Link>
          </section>
        )}
      </div>

      <LabsBand />

    </PageShell>
  );
}

function HubLink({ to, params, kicker, title, text }: { to: "/funding" | "/guides/$slug"; params?: { slug: string }; kicker: string; title: string; text: string }) {
  return (
    <li>
      <Link to={to} params={params as never} className="group block border border-line bg-surface p-4 hover:border-ink">
        <span className="kicker">{kicker}</span>
        <span className="block hl text-[1.2rem] mt-1 group-hover:underline">{title}</span>
        <span className="block text-[0.9rem] text-muted-ink mt-1 leading-snug line-clamp-2">{text}</span>
      </Link>
    </li>
  );
}

export function MoreLink({ to, section, dark = false, compact = false }: { to: "/news" | "/government" | "/ministry" | "/editor" | "/watch" | "/listen" | "/interviews" | "/showcase" | "/originals" | "/canada"; section?: SectionId; dark?: boolean; compact?: boolean }) {
  const { locale } = useLocale();
  return (
    <Link
      to={to}
      search={section ? ({ section } as never) : undefined}
      className={`shrink-0 inline-flex items-center gap-1 font-semibold text-[0.9rem] whitespace-nowrap hover:underline ${dark ? "text-brass" : "text-lake"}`}
      aria-label={compact ? t("seeAll", locale) : undefined}
    >
      {compact ? null : t("seeAll", locale)} <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </Link>
  );
}

/** "Trending on Google" when a trending search term appears in the headline. */
function TrendBadge({ s, pulse }: { s: Story; pulse: PulsePayload | undefined }) {
  const { locale } = useLocale();
  const region = trendMatch(s, pulse);
  if (!region) return null;
  const where = region === "ca" ? "Canada" : locale === "fr" ? "É.-U." : "U.S.";
  return <span className="text-[0.72rem] font-bold uppercase tracking-[0.05em] text-brass-ink">{locale === "fr" ? `Tendance Google ${where}` : `Trending on Google ${where}`}</span>;
}
