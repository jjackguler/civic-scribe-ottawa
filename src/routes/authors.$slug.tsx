import { createFileRoute, notFound } from "@tanstack/react-router";
import authorsCss from "../authors.css?url";
import { AuthorsView } from "@/components/editions/AuthorPage";
import { PageShell } from "@/components/PageShell";
import { livePages, pageBySlug } from "@/lib/authors";
import { ORIGIN, seoHead } from "@/lib/seo";
import { SITE } from "@/lib/site";

/** This page's own sheet, after the site's. */
const withCss = (h: ReturnType<typeof seoHead>) => ({ ...h, links: [...h.links, { rel: "stylesheet", href: authorsCss }] });
const DRAFTS = import.meta.env.DEV || import.meta.env.VITE_AUTHOR_DRAFTS === "1";

export const Route = createFileRoute("/authors/$slug")({
  loader: ({ params }) => {
    const page = pageBySlug(params.slug, undefined, DRAFTS);
    if (!page) throw notFound();
    return { page, others: livePages(undefined, DRAFTS).filter(p => p.slug !== page.slug) };
  },
  head: ({ match, loaderData }) => {
    const p = loaderData?.page;
    if (!p) return seoHead(match, { title: { en: `The author's page — ${SITE.name}`, fr: `La page de l'auteur — ${SITE.name}` }, description: SITE.description, noindex: true });
    return withCss(seoHead(match, {
      title: { en: `${p.head.en} — ${SITE.name}`, fr: `${p.head.fr} — ${SITE.name}` },
      description: { en: `${p.author}, on the author's page: ${p.text[0]}`, fr: `${p.author}, sur la page de l'auteur : ${p.text[0]}` },
      image: `${ORIGIN}/img/authors/${p.slug}.jpg`, imageAlt: p.alt, imageWidth: 1200, imageHeight: 675,
      type: "article", publishedTime: p.day, section: { en: "Ideas", fr: "Idées" },
      breadcrumbs: [{ name: { en: "The author's page", fr: "La page de l'auteur" }, path: "/authors" }, { name: p.head, path: `/authors/${p.slug}` }],
    }));
  },
  component: Authors,
});

function Authors() {
  const { page, others } = Route.useLoaderData();
  return <PageShell><AuthorsView page={page} others={others} /></PageShell>;
}
