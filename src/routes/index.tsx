import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { slimOriginals } from "@/lib/originals-types";
import { DispatchRail } from "@/components/Dispatch";
import { FromOurDesk } from "@/components/StudioCards";
import { TrustBar } from "@/components/Trust";
import { LedgerFront } from "@/components/Ledger";
import { LEDGER } from "@/lib/ledger";
import { WeekSheetBand } from "@/components/WeekSheet";
import { EightyEight } from "@/components/EightyEight";
import { BigNumber } from "@/components/look/BigNumber";
import { StoryStack } from "@/components/look/StoryStack";
import { YourPage } from "@/components/look/YourPage";
import { LabAndLetter } from "@/components/look/Bands";
import { BackStrip, CanadaPage, CoverFront, Desks, FrontLead, GuideIndex, IdeaBox, LampBand, leadPicture, MapTease, PicturePage, TheBrief } from "@/components/editions/Front";
import { CollageBand } from "@/components/editions/Collage";
import { Stage, Turn } from "@/components/editions/Section";
import { frontStage } from "@/lib/panels";
import { pairsFor } from "@/lib/archive";
import { pickLeads, readsRight } from "@/lib/cover-art";
import { COVERS } from "@/lib/cover-specs";
import { useOriginals, getOriginalsFast } from "@/lib/originals";
import { getDispatchesFast } from "@/lib/dispatch";
import { getLeadTextFast, getNewsroomFast, getOpenQuestionsFast, useNewsroom, type NewsroomSummary } from "@/lib/newsroom";
import { getDailyQuizFast } from "@/lib/youth";
import { getFrontPageNews } from "@/lib/news";
import { deskOfSummary } from "@/lib/desks";
import { useLocale } from "@/lib/locale-context";
import { t } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import { seoHead, organizationLd, websiteLd } from "@/lib/seo";

export const Route = createFileRoute("/")({
  loader: async () => {
    // Secondary desks hydrate through their own hooks; none can delay first paint.
    // The newsroom gets longer than the rest: its stack is the first thing on the page.
    const [news, originals, dispatches, newsroom, quiz, questions, leadText] = await Promise.all([
      getFrontPageNews().catch(() => null), getOriginalsFast(150),
      getDispatchesFast(150), getNewsroomFast(500), getDailyQuizFast(150), getOpenQuestionsFast(400), getLeadTextFast(500),
    ]);
    // Cards only: transcripts and full source lists stay out of the HTML (about 100 KB on 24 Nov 2026).
    return { news, originals: slimOriginals(originals), dispatches, newsroom, quiz, questions, leadText };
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
  const { news: initial, originals: initialOriginals, dispatches, newsroom, quiz, questions, leadText } = Route.useLoaderData();
  const { data: originals } = useOriginals(initialOriginals);
  const { data: nrData, isPending } = useNewsroom(newsroom);
  const { locale } = useLocale(), fr = locale === "fr";

  const articles = (nrData?.items ?? []).filter(a => readsRight(a, locale));

  // Our summaries: a white page and a yellow one, five quiet rows under them, eight in the stack, one on Canada further down.
  const { lead: top1, second } = pickLeads(articles);
  const cover = top1?.dress === "cover" ? top1 : null, lead = cover ? null : top1;
  const textOf = (id: string) => leadText?.find(x => x.id === id) ?? null;
  const ownAll = [...(originals?.items ?? [])].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const told = [top1, second].flatMap(x => (x ? [x.story] : [])), stage = frontStage(articles, ownAll, locale, told);
  const rest = articles.filter(a => !told.includes(a) && !stage.stories.includes(a.id));
  // A second story that a person composed a page for keeps its own page; any other one is the yellow field on page 1.
  const own = second && COVERS[second.story.id] ? second : null, half = cover && !own && !COVERS[cover.story.id] ? second : null;
  const old = cover && leadPicture(cover.story), pairs = pairsFor<NewsroomSummary>(rest, old ? [old.id] : []), shown = new Set(pairs.map(p => p.story.id));
  // Canada has a page of its own, so its stories are kept for it.
  const words = rest.filter(a => !shown.has(a.id)), canada = words.filter(a => deskOfSummary(a) === "canada").slice(0, 4), left = words.filter(a => !canada.includes(a));
  const shorts = half ? left.slice(0, 3) : [], brief = left.slice(shorts.length, shorts.length + 5), deck = left.slice(shorts.length + 5, shorts.length + 13);
  // The pages in the order they are turned. One that has nothing to show is left out, and the rest close up.
  const names = fr ? { own: second?.story.fr.headline, pictures: "Hier et aujourd'hui", brief: "Le Brief", mix: "Idées, vérifications et un chat", canada: "Le Canada" } : { own: second?.story.en.headline, pictures: "Then and now", brief: "The Brief", mix: "Ideas, checks and a cat", canada: "Canada" };
  const order = (["own", "pictures", "brief", "mix", "canada"] as const).filter(k => (k === "own" ? second && !half : k === "pictures" ? pairs.length : k === "brief" ? brief.length : k === "canada" ? canada.length : true));
  const at = (k: (typeof order)[number]) => order.indexOf(k) + 2;
  const next = (i: number) => (order[i] ? { page: i + 2, label: names[order[i]] ?? "", href: `#page-${i + 2}` } : null), after = (k: (typeof order)[number]) => next(order.indexOf(k) + 1);

  return (
    <PageShell>
      <div className="fp">
      <h1 className="sr-only">{SITE.name} — {SITE.openDesk.subtitle[locale]}</h1>

      {/* The owner's order (30 Dec 2026): films as lamps on top, like stories; the pages that turn sideways; the white and the
          yellow page; The Brief; then one large moving collage between every two parts. docs/look.md. */}
      <LampBand items={ownAll} />
      <Stage panels={stage.panels} title={fr ? "À la une" : "Top stories"} front />

      {/* Newspaper pages (1 and 2 Jan 2027): several stories and pictures to a page, and each ends with the way to the next one. */}
      {cover && <CoverFront lead={cover} text={textOf(cover.story.id)} second={half && { story: half.story, text: textOf(half.story.id) }} shorts={shorts} next={next(0)} />}
      {second && !half && <CoverFront page={2} lead={second} text={textOf(second.story.id)} next={after("own")} />}
      {lead && (
        <div className="ed"><div className="w"><div className="front">
          <FrontLead lead={lead} text={textOf(lead.story.id)} />
          <IdeaBox day={lead.story.createdAt} />
        </div></div></div>
      )}
      <CollageBand id="immersive" />
      <PicturePage pairs={pairs} page={at("pictures")} next={after("pictures")} />
      <TheBrief items={brief} page={at("brief")} next={after("brief")} />
      <BigNumber items={rest} />
      {deck.length > 0 ? (
        <StoryStack items={deck} />
      ) : (
        <section className="lk-stk">
          <div className="lk-wrap"><div className="lk-side"><h2 className="lk-h">{SITE.name}</h2><p className="lk-how">{isPending ? t("loading", locale) : t("feedDown", locale)}</p></div></div>
        </section>
      )}
      <CollageBand id="desk" />
      <YourPage />
      <section className="ed nwp is-mix" id={`page-${at("mix")}`} aria-label={`Page ${at("mix")}`}>
        <div className="w"><p className="nwp-fo"><span>AI Broadsheet</span><span>{names.mix}</span><b>Page {at("mix")}</b></p></div>
        <div className="ed nwp-mx">
          <IdeaBox day={(top1?.story ?? articles[0])?.createdAt ?? "2026-12-26"} />
          <BackStrip />
          <Desks quiz={quiz} questions={questions} />
        </div>
      </section>
      <CanadaPage items={canada} page={at("canada")} />
      <div className="ed"><MapTease items={articles} /></div>

      {/* 88 seconds (owner request, 10 Nov 2026): the AI day in 88 s, our newsroom first. */}
      <div className="lk-reel"><EightyEight initialNews={initial} initialNewsroom={newsroom} originals={ownAll} className="container-mw" /></div>
      <CollageBand id="lab" />

      {/* Explained: the evergreen guides people search for (Search Console, Dec 2026), newest first. */}
      <GuideIndex />
      <LabAndLetter />

      {/* The editor's own parts: each is hidden while it has nothing fresh to show. */}
      <WeekSheetBand className="container-mw pb-12" />
      {LEDGER.length > 0 && <LedgerFront className="container-mw pb-12" />}
      <FromOurDesk className="container-mw pb-12" />
      {articles.length === 0 && <DispatchRail initial={dispatches} className="container-mw pb-12" />}
      <div className="container-mw"><TrustBar /></div>
      <Turn page="/" />
      </div>
    </PageShell>
  );
}
