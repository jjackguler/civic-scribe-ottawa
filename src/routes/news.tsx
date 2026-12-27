import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { SectionPage } from "@/components/editions/SectionPage";
import { SECTIONS, SECTION_ABOUT, isDeskId, legacySectionDesk, type SectionId } from "@/lib/news";
import { getNewsroomFast, getSheetTextFast, useNewsroom } from "@/lib/newsroom";
import { getOriginalsFast, useOriginals } from "@/lib/originals";
import { slimOriginals } from "@/lib/originals-types";
import { setPageStatus } from "@/lib/http-status";
import { useLocale } from "@/lib/locale-context";
import { SITE } from "@/lib/site";
import { seoHead, absUrl } from "@/lib/seo";

type Search = { section?: SectionId };

const ALL_ABOUT = {
  en: "The latest artificial intelligence news in short newsroom summaries, written with AI from named sources, with our own films. Canada, AI, robotics, tech and human stakes.",
  fr: "Les dernières nouvelles sur l'intelligence artificielle en courts résumés de la rédaction, rédigés avec l'IA à partir de sources nommées, et nos propres films.",
};

export const Route = createFileRoute("/news")({
  validateSearch: (s: Record<string, unknown>): Search => {
    const v = s.section ?? s.topic;
    // Old topic and section ids (policy, labs, analysis, …) are kept as given here and moved to their desk below.
    return { section: typeof v === "string" && v ? (v as SectionId) : undefined };
  },
  // The site has five desks and no other sections: an old section link answers 301 with its parent desk,
  // and an id that was never a section lands on the full feed.
  beforeLoad: ({ search }) => {
    const v = search.section;
    if (v === undefined || isDeskId(v)) return;
    const desk = legacySectionDesk(v);
    throw redirect({ to: "/news", search: desk ? { section: desk } : {}, statusCode: 301 });
  },
  loaderDeps: ({ search }) => ({ desk: isDeskId(search.section) ? search.section : undefined }),
  loader: async ({ deps }) => {
    const [newsroom, originals, text] = await Promise.all([getNewsroomFast(1500, deps.desk), getOriginalsFast(700), getSheetTextFast(700, deps.desk)]);
    if (!newsroom?.items.length) setPageStatus(503, 120);
    return { newsroom, originals: slimOriginals(originals), text };
  },
  head: ({ match }) => {
    const section = SECTIONS.find(x => x.id === (match.search as { section?: string }).section);
    return seoHead(match, {
      title: section
        ? { en: `${section.label.en}: AI news — ${SITE.name}`, fr: `${section.label.fr} : actualité IA — ${SITE.name}` }
        : { en: `Latest AI news, updated all day — ${SITE.name}`, fr: `Dernières nouvelles sur l'IA, en continu — ${SITE.name}` },
      description: section ? SECTION_ABOUT[section.id] : ALL_ABOUT,
      canonicalSearch: section ? `?section=${section.id}` : "",
      breadcrumbs: [
        { name: { en: "Latest", fr: "En continu" }, path: "/news" },
        ...(section ? [{ name: section.label, path: `/news?section=${section.id}` }] : []),
      ],
      jsonLd: (locale, url) => [{
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: section ? section.label[locale] : locale === "fr" ? "Actualité IA" : "AI news",
        url,
        inLanguage: locale === "fr" ? "fr-CA" : "en-CA",
        isPartOf: { "@type": "WebSite", "@id": `${absUrl("/", "en")}#website` },
      }],
    });
  },
  component: NewsPage,
});

function NewsPage() {
  const initial = Route.useLoaderData();
  const { section } = Route.useSearch(), desk = isDeskId(section) ? section : undefined;
  const { data, isPending } = useNewsroom(initial.newsroom, desk), { data: originals } = useOriginals(initial.originals);
  const { locale, pick } = useLocale(), fr = locale === "fr", current = SECTIONS.find(x => x.id === desk);
  return (
    <PageShell>
      <SectionPage
        page="/news" title={current ? pick(current.label) : fr ? "Actualités" : "News"} desk={desk} stories={data?.items ?? []} originals={originals?.items ?? []} text={initial.text} loading={isPending}
        nav={(
          <nav aria-label={fr ? "Sections" : "Desks"}><ul className="dk">
            <li><Link to="/news" search={{}} aria-current={desk ? undefined : "page"}>{fr ? "Tout" : "All"}</Link></li>
            {SECTIONS.map(x => <li key={x.id}><Link to="/news" search={{ section: x.id }} aria-current={desk === x.id ? "page" : undefined}>{pick(x.label)}</Link></li>)}
          </ul></nav>
        )}
      />
    </PageShell>
  );
}
