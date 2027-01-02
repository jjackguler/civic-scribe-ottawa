/** /research-watch: the AI Research Watch series. Until the first article is signed there is no page (404). */
import { createFileRoute, notFound } from "@tanstack/react-router";
import { useMemo } from "react";
import researchCss from "../research.css?url";
import { PageShell } from "@/components/PageShell";
import { articlePath, SERIES, seriesHtml } from "@/editions/research";
import { useLocale } from "@/lib/locale-context";
import { copyOf, RESEARCH_WATCH } from "@/lib/research-watch";
import { absUrl, localePath, publisherRef, seoHead } from "@/lib/seo";

export const Route = createFileRoute("/research-watch/")({
  loader: () => {
    if (!RESEARCH_WATCH.length) throw notFound();
  },
  head: ({ match }) => {
    const h = seoHead(match, {
      title: SERIES.title,
      description: SERIES.description,
      breadcrumbs: [{ name: SERIES.name, path: SERIES.path }],
      noindex: !RESEARCH_WATCH.length,
      jsonLd: (l, url) => [{
        "@context": "https://schema.org", "@type": "CollectionPage", name: SERIES.name, description: SERIES.description[l], url, publisher: publisherRef,
        mainEntity: { "@type": "ItemList", itemListElement: RESEARCH_WATCH.map((e, i) => ({ "@type": "ListItem", position: i + 1, name: copyOf(e, l).title, url: absUrl(articlePath(e), l) })) },
      }],
    });
    return { ...h, links: [...h.links, { rel: "stylesheet", href: researchCss }] };
  },
  component: SeriesPage,
});

function SeriesPage() {
  const { locale } = useLocale();
  const markup = useMemo(() => ({ __html: seriesHtml(RESEARCH_WATCH, locale, (p) => localePath(p, locale)) }), [locale]);
  return <PageShell><div dangerouslySetInnerHTML={markup} /></PageShell>;
}
