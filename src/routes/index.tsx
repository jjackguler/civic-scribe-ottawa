import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { PageShell } from "@/components/PageShell";
import { StoryLink } from "@/components/StoryCard";
import { slimOriginals } from "@/lib/originals-types";
import { DispatchRail } from "@/components/Dispatch";
import { FromOurDesk } from "@/components/StudioCards";
import { TrustBar } from "@/components/Trust";
import { LedgerFront } from "@/components/Ledger";
import { LEDGER } from "@/lib/ledger";
import { GuidesBand } from "@/components/GuidesBand";
import { WeekSheetBand } from "@/components/WeekSheet";
import { EightyEight } from "@/components/EightyEight";
import { StoryStack } from "@/components/look/StoryStack";
import { YourPage } from "@/components/look/YourPage";
import { BigNumber } from "@/components/look/BigNumber";
import { CanadaToday, LabAndLetter } from "@/components/look/Bands";
import { BackStrip, CoverFront, Desks, FrontLead, IdeaBox, LampBand, MapTease, TheBrief } from "@/components/editions/Front";
import { pickLeads, readsRight } from "@/lib/cover-art";
import { usePulse, getPulseFast, trendMatch } from "@/lib/pulse";
import { useOriginals, getOriginalsFast } from "@/lib/originals";
import { getDispatchesFast } from "@/lib/dispatch";
import { getLeadTextFast, getNewsroomFast, getOpenQuestionsFast, useNewsroom } from "@/lib/newsroom";
import { getDailyQuizFast } from "@/lib/youth";
import {
  getFrontPageNews, useAiNews, byLocale, clusterStories, useRefinedClusters, isDeveloping, isBreaking, display,
} from "@/lib/news";
import { deskOfSummary } from "@/lib/desks";
import { useLocale } from "@/lib/locale-context";
import { t } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import { seoHead, organizationLd, websiteLd } from "@/lib/seo";

export const Route = createFileRoute("/")({
  loader: async () => {
    // Secondary desks hydrate through their own hooks; none can delay first paint.
    // The newsroom gets longer than the rest: its stack is the first thing on the page.
    const [news, pulse, originals, dispatches, newsroom, quiz, questions, leadText] = await Promise.all([
      getFrontPageNews().catch(() => null), getPulseFast(150), getOriginalsFast(150),
      getDispatchesFast(150), getNewsroomFast(500), getDailyQuizFast(150), getOpenQuestionsFast(400), getLeadTextFast(500),
    ]);
    // Cards only: transcripts and full source lists stay out of the HTML (about 100 KB on 24 Nov 2026).
    return { news, pulse, originals: slimOriginals(originals), dispatches, newsroom, quiz, questions, leadText };
  },
  head: ({ match }) =>
    seoHead(match, {
      // Search Console: "ai news" was the top query (323 impressions, 0 clicks) and the old title never said it.
      title: { en: `AI news today, from Canada and the world — ${SITE.name}`, fr: `Actualité de l'IA aujourd'hui, au Canada et ailleurs — ${SITE.name}` },
      description: {
        en: "The day's artificial intelligence news in plain language, from Ottawa: what happened, what the sources show and what it means for people. Free, in English and French.",
        fr: "L'actualité de l'intelligence artificielle en langage clair, depuis Ottawa : ce qui s'est passé, ce que montrent les sources et ce que ça change pour les gens. Gratuit, en français et en anglais.",
      },
      jsonLd: locale => [organizationLd(locale), websiteLd(locale)],
    }),
  component: Home,
});

function Home() {
  const { news: initial, pulse: initialPulse, originals: initialOriginals, dispatches, newsroom, quiz, questions, leadText } = Route.useLoaderData();
  const { data: originals } = useOriginals(initialOriginals);
  const { data, isError } = useAiNews(initial);
  const { data: pulse } = usePulse(initialPulse);
  const { data: nrData } = useNewsroom(newsroom);
  const { locale } = useLocale();
  const fr = locale === "fr";

  const all = byLocale(data?.stories ?? [], locale);
  const heuristic = useMemo(() => clusterStories(all), [data, locale]); // eslint-disable-line react-hooks/exhaustive-deps
  const clusters = useRefinedClusters(heuristic);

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

  const articles = (nrData?.items ?? []).filter(a => readsRight(a, locale));
  // Other outlets' events get one compact block lower on the page (owner, 10 Nov 2026: the front was drowning in them).
  const topClusters = ranked.slice(0, 5);

  // Our summaries: a white page and a yellow one, five quiet rows under them, eight in the stack, one on Canada further down.
  const { lead: top1, second } = pickLeads(articles);
  const cover = top1?.dress === "cover" ? top1 : null, lead = cover ? null : top1;
  const rest = articles.filter(a => a.id !== top1?.story.id && a.id !== second?.story.id);
  const textOf = (id: string) => leadText?.find(x => x.id === id) ?? null;
  const brief = rest.slice(0, 5);
  const deck = rest.slice(5, 13);
  const later = rest.slice(13);
  const canadaLead = later.find(a => deskOfSummary(a) === "canada") ?? deck.find(a => deskOfSummary(a) === "canada");
  const ownAll = [...(originals?.items ?? [])].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  const loading = !data && !isError;

  // Top strip: breaking (3+ outlets in 2 h) or developing (3+ in 6 h).
  const top = ranked[0];
  const alert = top && (isBreaking(top) || isDeveloping(top)) ? { kind: isBreaking(top) ? "breaking" as const : "developing" as const, story: top.lead, outlets: top.sources } : null;

  return (
    <PageShell>
      <h1 className="sr-only">{SITE.name} — {SITE.openDesk.subtitle[locale]}</h1>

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

      {/* The editions design (owner, 24 Dec 2026: "Taslağı kur"). docs/look.md. */}
      {cover && <CoverFront lead={cover} text={textOf(cover.story.id)} />}
      {second && <CoverFront lead={second} text={textOf(second.story.id)} />}
      {lead && (
        <div className="ed"><div className="w"><div className="front">
          <FrontLead lead={lead} text={textOf(lead.story.id)} />
          <IdeaBox day={lead.story.createdAt} />
        </div></div></div>
      )}
      <div className="ed">
        <TheBrief items={brief} />
        {cover && <div className="w ibx"><IdeaBox day={cover.story.createdAt} /></div>}
      </div>
      {cover && <LampBand items={ownAll} />}
      <div className="mt-10"><BigNumber items={rest} /></div>
      {!cover && <LampBand items={ownAll} />}
      {deck.length > 0 ? (
        <StoryStack items={deck} />
      ) : (
        <section className="lk-stk">
          <div className="lk-wrap"><div className="lk-side"><h2 className="lk-h">{SITE.name}</h2><p className="lk-how">{loading ? t("loading", locale) : t("feedDown", locale)}</p></div></div>
        </section>
      )}
      <YourPage />
      <div className="ed">
        <Desks quiz={quiz} questions={questions} />
        <MapTease items={articles} />
        <BackStrip />
      </div>
      <CanadaToday lead={canadaLead} elsewhere={topClusters.map(c => ({ story: c.lead, outlets: c.sources }))} />

      {/* 88 seconds (owner request, 10 Nov 2026): the AI day in 88 s, our newsroom first. */}
      <div className="lk-reel"><EightyEight initialNews={initial} initialNewsroom={newsroom} originals={ownAll} className="container-mw" /></div>

      {/* Explained: the evergreen guides people search for (Search Console, Dec 2026), newest first. */}
      <GuidesBand className="container-mw pt-12" />
      <LabAndLetter />

      {/* The editor's own parts: each is hidden while it has nothing fresh to show. */}
      <WeekSheetBand className="container-mw pb-12" />
      {LEDGER.length > 0 && <LedgerFront className="container-mw pb-12" />}
      <FromOurDesk className="container-mw pb-12" />
      {articles.length === 0 && <DispatchRail initial={dispatches} className="container-mw pb-12" />}
      <div className="container-mw"><TrustBar /></div>
    </PageShell>
  );
}
