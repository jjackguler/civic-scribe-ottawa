/** /research-watch/<slug>: one article of AI Research Watch. Unsigned drafts answer 404 like any unknown address. */
import { createFileRoute, notFound } from "@tanstack/react-router";
import { useMemo } from "react";
import researchCss from "../research.css?url";
import { ReportError } from "@/components/DispatchArticle";
import { PageShell } from "@/components/PageShell";
import { ShareBar } from "@/components/ShareBar";
import { AI_BADGE, articleHtml, articlePath, researchLd, SERIES } from "@/editions/research";
import { useLocale } from "@/lib/locale-context";
import { copyOf, RESEARCH_WATCH } from "@/lib/research-watch";
import { absUrl, DEFAULT_OG_IMAGE, localeOf, localePath, publisherRef, seoHead } from "@/lib/seo";
import { SITE } from "@/lib/site";

const find = (slug: string) => RESEARCH_WATCH.find((e) => e.slug === slug);

export const Route = createFileRoute("/research-watch/$slug")({
  loader: ({ params }) => {
    if (!find(params.slug)) throw notFound();
  },
  head: ({ match, params }) => {
    const e = find(params.slug);
    if (!e) return seoHead(match, { title: SITE.name, description: SITE.description, noindex: true });
    const both = <K extends "title" | "seoTitle" | "description">(k: K) => ({ en: e.en[k], fr: copyOf(e, "fr")[k] });
    const h = seoHead(match, {
      title: both("seoTitle"),
      description: both("description"),
      type: "article",
      publishedTime: e.publishedAt ?? undefined,
      modifiedTime: e.updatedAt,
      section: SERIES.category,
      breadcrumbs: [{ name: SERIES.name, path: SERIES.path }, { name: both("title"), path: articlePath(e) }],
      // No French yet: the French address shows the English text, so search engines are sent to the English one.
      ...(e.fr ? {} : { canonicalLocale: "en" as const }),
      jsonLd: (l, url) => [researchLd(e, l, { url, seriesUrl: absUrl(SERIES.path, l), publisher: publisherRef, image: DEFAULT_OG_IMAGE, standards: absUrl("/standards", l) })],
    });
    return {
      ...h,
      meta: [...h.meta, ...copyOf(e, localeOf(match)).tags.map((t) => ({ property: "article:tag", content: t }))],
      links: [...h.links, { rel: "stylesheet", href: researchCss }],
    };
  },
  component: ArticlePage,
});

function ArticlePage() {
  const { slug } = Route.useParams();
  const { locale } = useLocale();
  const e = find(slug)!, c = copyOf(e, locale);
  const markup = useMemo(() => ({ __html: articleHtml(e, locale, (p) => localePath(p, locale), e.aiAssisted ? AI_BADGE[locale] : "") }), [e, locale]);
  return (
    <PageShell>
      <div dangerouslySetInnerHTML={markup} />
      <div className="container-mw pb-10 grid gap-5">
        <ShareBar url={articlePath(e)} title={c.title} text={`${c.title}\n${c.dek}`} campaign="research-watch" />
        <ReportError title={c.title} />
      </div>
    </PageShell>
  );
}
