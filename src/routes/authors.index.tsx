import { createFileRoute } from "@tanstack/react-router";
import authorsCss from "../authors.css?url";
import { AuthorsView } from "@/components/editions/AuthorPage";
import { PageShell } from "@/components/PageShell";
import { livePages, todaysPage } from "@/lib/authors";
import { ORIGIN, seoHead } from "@/lib/seo";
import { SITE } from "@/lib/site";

/** Drafts show in development only, so the page can be judged before a word of it is public. */
/** This page's own sheet, after the site's. */
const withCss = (h: ReturnType<typeof seoHead>) => ({ ...h, links: [...h.links, { rel: "stylesheet", href: authorsCss }] });
const DRAFTS = import.meta.env.DEV || import.meta.env.VITE_AUTHOR_DRAFTS === "1";

export const Route = createFileRoute("/authors/")({
  // Decided once, on the server or on navigation, so the page cannot change its mind between the two.
  loader: () => {
    const page = todaysPage(undefined, DRAFTS);
    return { page, others: livePages(undefined, DRAFTS).filter(p => p.slug !== page?.slug) };
  },
  head: ({ match, loaderData }) =>
    withCss(seoHead(match, {
      title: { en: `The author's page: writers on AI — ${SITE.name}`, fr: `La page de l'auteur : écrire sur l'IA — ${SITE.name}` },
      description: {
        en: "One writer, one picture, one text on people and AI. Academics can send an article on AI and be published here under their own name.",
        fr: "Un auteur, une image, un texte sur l'humain et l'IA. Les universitaires peuvent envoyer un article sur l'IA et être publiés ici sous leur nom.",
      },
      ...(loaderData?.page ? { image: `${ORIGIN}/img/authors/${loaderData.page.slug}.jpg`, imageAlt: loaderData.page.alt, imageWidth: 1200, imageHeight: 675 } : {}),
      breadcrumbs: [{ name: { en: "Ideas", fr: "Idées" }, path: "/ideas" }, { name: { en: "The author's page", fr: "La page de l'auteur" }, path: "/authors" }],
    })),
  component: Authors,
});

function Authors() {
  const { page, others } = Route.useLoaderData();
  return <PageShell><AuthorsView page={page} others={others} /></PageShell>;
}
