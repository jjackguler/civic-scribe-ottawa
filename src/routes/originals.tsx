import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { FilmLead, FilmPanels } from "@/components/editions/FilmLead";
import { OriginalCard } from "@/components/Originals";
import { getOriginalsFast, useOriginals } from "@/lib/originals";
import { useLocale } from "@/lib/locale-context";
import { SITE } from "@/lib/site";
import { ORIGINAL_SECTIONS, originalSection, videoLd } from "@/lib/originals-types";
import { seoHead, publisherRef } from "@/lib/seo";

export const Route = createFileRoute("/originals")({
  loader: () => getOriginalsFast(),
  head: ({ match, loaderData }) =>
    seoHead(match, {
      jsonLd: (_l, url) => [{ "@context": "https://schema.org", "@type": "ItemList", name: "AI Broadsheet Originals", itemListElement: (loaderData?.items ?? []).slice(0, 30).map((o, i) => ({ "@type": "ListItem", position: i + 1, item: videoLd(o, url, publisherRef) })) }],
      title: { en: `Watch: AI news films and explainers — ${SITE.name}`, fr: `À voir : films et explicatifs sur l'IA — ${SITE.name}` },
      description: {
        en: "Short video explainers of the day's biggest AI stories, written from the publishers' reporting and checked against it, with an AI voice or on-screen captions.",
        fr: "De courtes vidéos qui expliquent les grandes nouvelles en IA du jour, écrites à partir des reportages des éditeurs et vérifiées, avec une voix d'IA ou des sous-titres à l'écran.",
      },
    }),
  component: OriginalsPage,
});

/** News first; The Sir Jack Files close the page as an archive (owner, 24 Dec 2026). */
const SHELVES = [...ORIGINAL_SECTIONS.filter(s => s.id === "news"), ...ORIGINAL_SECTIONS.filter(s => s.id !== "news" && s.id !== "noir"), ...ORIGINAL_SECTIONS.filter(s => s.id === "noir")];

function OriginalsPage() {
  const initial = Route.useLoaderData();
  const { data } = useOriginals(initial);
  const { locale } = useLocale();
  const fr = locale === "fr";
  const items = data?.items ?? [];
  return (
    <PageShell>
      <FilmLead />
      <FilmPanels items={items} />
      <section className="container-mw mt-10">
        {items.length === 0 ? (
          <p className="font-serif text-[1.15rem] max-w-xl">{fr ? "Les premiers explicatifs arrivent bientôt." : "The first explainers are on their way."}</p>
        ) : (
          SHELVES.map(s => {
            const shelf = items.filter(o => originalSection(o) === s.id);
            if (!shelf.length) return null;
            return (
              <div key={s.id} id={s.id} className="mb-14 scroll-mt-24">
                <h2 className="masthead-serif text-[2.2rem] sm:text-[3rem] leading-none pt-3 border-t-[7px] border-ink">{s.id === "noir" && <span className="font-sans text-[0.9rem] font-bold tracking-normal align-middle mr-3">{fr ? "Archives" : "Archive"}</span>}{fr ? s.fr : s.en}</h2>
                <p className="font-serif text-[1.05rem] text-muted-foreground mb-5">{fr ? s.dekFr : s.dekEn}
                  {s.id === "noir" && <> <Link to="/sir-jack" className="text-lake font-semibold hover:underline whitespace-nowrap">{fr ? "Ouvrir les dossiers →" : "Open the case files →"}</Link></>}
                </p>
                <div className="grid gap-x-6 gap-y-10 grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                  {shelf.map(o => <OriginalCard key={o.id} o={o} />)}
                </div>
              </div>
            );
          })
        )}
      </section>
      <section className="container-mw mt-14 max-w-3xl">
        <h2 className="masthead-serif text-[1.6rem] mb-2">{fr ? "Comment ils sont faits" : "How they're made"}</h2>
        <p className="font-serif text-[1.1rem] leading-relaxed">
          {fr
            ? "Nos choix éditoriaux passent en premier, puis les résumés de notre rédaction, puis les sujets rapportés par plusieurs médias. Les textes sont rédigés avec l'aide de l'IA à partir des sources citées. Des contrôles automatiques comparent les noms, les chiffres et les citations aux textes sources; ils ne remplacent pas la vérification humaine. Les voix sont synthétiques et les crédits de chaque vidéo précisent les outils et les médias utilisés. Les images d'archives du collage sont décoratives : elles ne représentent pas les personnes de la nouvelle."
            : "Our editorial selections come first, followed by our newsroom summaries and stories reported by multiple outlets. Scripts are written with AI assistance from the cited sources. Automated checks compare names, numbers and quotations with those texts; they do not replace human verification. Voices are synthetic, and each video's credits identify the tools and media used. Archive images in the collage are decoration, not depictions of the people in the story."}
        </p>
        <p className="mt-3"><Link to="/standards" hash="ai-desk" className="text-lake font-semibold hover:underline">{fr ? "Nos normes" : "Our standards"}</Link></p>
      </section>
    </PageShell>
  );
}
