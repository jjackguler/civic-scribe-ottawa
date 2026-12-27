import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { SectionPage } from "@/components/editions/SectionPage";
import { getNewsroomFast, getSheetTextFast, useNewsroom } from "@/lib/newsroom";
import { getOriginalsFast, useOriginals } from "@/lib/originals";
import { slimOriginals } from "@/lib/originals-types";
import { dayOf } from "@/lib/panels";
import { PROGRAMS } from "@/lib/funding";
import { HUBS } from "@/lib/hubs";
import { useLocale } from "@/lib/locale-context";
import { SITE } from "@/lib/site";
import { seoHead, absUrl } from "@/lib/seo";
import { setPageStatus } from "@/lib/http-status";

/**
 * AI in Canada: our summaries and films on Canada, one number (the open funding programs in
 * funding.ts) and three guides (hubs.ts). Official releases are on /ministry and /government.
 */
const CANADA_GUIDES = ["ai-and-jobs-in-canada", "ai-and-privacy", "ai-for-small-business"];

export const Route = createFileRoute("/canada")({
  loader: async () => {
    const [newsroom, originals, text] = await Promise.all([getNewsroomFast(1500, "canada"), getOriginalsFast(700), getSheetTextFast(700, "canada")]);
    // Google reported /canada as a soft 404 when it was rendered empty: answer a temporary 503 instead of a thin 200.
    if (!newsroom?.items.length) setPageStatus(503, 120);
    return { newsroom, originals: slimOriginals(originals), text };
  },
  head: ({ match }) =>
    seoHead(match, {
      title: {
        en: `AI in Canada: policy, funding and news — ${SITE.name}`,
        fr: `L'IA au Canada : politiques, financement, nouvelles — ${SITE.name}`,
      },
      description: {
        en: "Canada's AI news in one place: federal and provincial announcements, the AI Ministry, funding programs checked against official pages, and plain guides.",
        fr: "L'actualité canadienne de l'IA en un seul endroit : annonces fédérales et provinciales, ministère de l'IA, programmes de financement vérifiés et guides clairs.",
      },
      breadcrumbs: [{ name: { en: "AI in Canada", fr: "L'IA au Canada" }, path: "/canada" }],
      jsonLd: (locale) => [
        {
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: locale === "fr" ? "L'IA au Canada" : "AI in Canada",
          url: absUrl("/canada", locale),
          inLanguage: locale === "fr" ? "fr-CA" : "en-CA",
          about: { "@type": "Country", name: "Canada" },
          hasPart: [
            ...HUBS.filter((h) => CANADA_GUIDES.includes(h.slug)).map((h) => ({
              "@type": "Article",
              name: h.title[locale],
              url: absUrl(`/guides/${h.slug}`, locale),
            })),
            {
              "@type": "WebPage",
              name: locale === "fr" ? "Financement de l'IA au Canada" : "AI funding in Canada",
              url: absUrl("/funding", locale),
            },
            {
              "@type": "WebPage",
              name: locale === "fr" ? "Suivi du ministère de l'IA" : "AI Ministry tracker",
              url: absUrl("/ministry", locale),
            },
          ],
        },
      ],
    }),
  component: CanadaHub,
});

const OPEN = PROGRAMS.filter(p => p.status === "open" || p.status === "ongoing");

function CanadaHub() {
  const initial = Route.useLoaderData();
  const { data, isPending } = useNewsroom(initial.newsroom, "canada"), { data: originals } = useOriginals(initial.originals);
  const { locale, pick } = useLocale(), fr = locale === "fr";
  return (
    <PageShell>
      <SectionPage
        page="/canada" figure={false} title="Canada" desk="canada" stories={data?.items ?? []} originals={originals?.items ?? []} text={initial.text} loading={isPending}
        nav={(
          <nav aria-label={fr ? "Au Canada" : "In Canada"}><ul className="dk">
            <li id="ministry"><Link to="/ministry">{fr ? "Le ministère de l'IA" : "AI Ministry"}</Link></li>
            <li id="governments"><Link to="/government">{fr ? "Gouvernements" : "Governments"}</Link></li>
            <li><Link to="/funding">{fr ? "Financement" : "Funding"}</Link></li>
          </ul></nav>
        )}
        middle={(
          <>
            <section id="funding" className="ed n6" aria-labelledby="ca-fund"><div className="w">
              <b aria-hidden="true">{OPEN.length}</b>
              <div>
                <h2 id="ca-fund">{fr ? `${OPEN.length} programmes financent des projets d'IA au Canada et acceptent des demandes ou sont continus` : `${OPEN.length} programs that fund AI projects in Canada are open or ongoing`}</h2>
                <ul>{OPEN.map(p => <li key={p.id}><Link to="/funding" hash={p.id}>{pick(p.name)}</Link></li>)}</ul>
                <p>{fr ? "Vérifié sur les pages officielles le" : "Checked on the official pages,"} {dayOf(OPEN[0].checked, locale, true)}. <Link to="/funding">{fr ? "Voir les programmes" : "See the programs"}</Link></p>
              </div>
            </div></section>
            <section id="guides" className="ed" aria-labelledby="ca-guides"><div className="w thr">
              <h2 id="ca-guides">{fr ? "Guides" : "Guides"}</h2>
              <ul>{HUBS.filter(h => CANADA_GUIDES.includes(h.slug)).map(h => (
                <li key={h.slug}><h3><Link to="/guides/$slug" params={{ slug: h.slug }}>{pick(h.title)}</Link></h3><p className="sh-c">{pick(h.audience)}, {h.minutes} {fr ? "min de lecture" : "min read"}</p></li>
              ))}</ul>
            </div></section>
          </>
        )}
      />
    </PageShell>
  );
}
