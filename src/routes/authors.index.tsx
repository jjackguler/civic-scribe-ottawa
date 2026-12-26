import { createFileRoute } from "@tanstack/react-router";
import authorsCss from "../authors.css?url";
import { AuthorsView } from "@/components/editions/AuthorPage";
import { PageShell } from "@/components/PageShell";
import { seoHead } from "@/lib/seo";
import { SITE } from "@/lib/site";

/** This page's own sheet, after the site's. */
const withCss = (h: ReturnType<typeof seoHead>) => ({ ...h, links: [...h.links, { rel: "stylesheet", href: authorsCss }] });

export const Route = createFileRoute("/authors/")({
  head: ({ match }) =>
    withCss(seoHead(match, {
      title: { en: `The author's page: academics, write about AI — ${SITE.name}`, fr: `La page de l'auteur : universitaires, écrivez sur l'IA — ${SITE.name}` },
      description: {
        en: "Do you study AI? Send an article for readers outside your field. It can be published here under your own name. Critical work is welcome.",
        fr: "Vous étudiez l'IA? Envoyez un article pour des lecteurs hors de votre domaine. Il peut être publié ici sous votre nom. Les travaux critiques sont les bienvenus.",
      },
      breadcrumbs: [{ name: { en: "Ideas", fr: "Idées" }, path: "/ideas" }, { name: { en: "The author's page", fr: "La page de l'auteur" }, path: "/authors" }],
    })),
  component: () => <PageShell><AuthorsView /></PageShell>,
});
