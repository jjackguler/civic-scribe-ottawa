import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { DrawingCredit } from "@/components/editions/Front";
import { DailyCrossword, Funnies } from "@/components/editions/Islands";
import { getNewsroomFast, useNewsroom } from "@/lib/newsroom";
import { pickLead } from "@/lib/cover-art";
import { useLocale } from "@/lib/locale-context";
import { SITE } from "@/lib/site";
import { seoHead } from "@/lib/seo";

export const Route = createFileRoute("/back-page")({
  loader: () => getNewsroomFast(800),
  head: ({ match }) =>
    seoHead(match, {
      title: { en: `The back page: AI news crossword and draw-your-own cartoon — ${SITE.name}`, fr: `La dernière page : mots croisés de l'IA et dessin animé — ${SITE.name}` },
      description: {
        en: "A new crossword from the day's AI headlines, and a cartoon you draw yourself: it gets eyes and legs and walks across the front page. Free, no account.",
        fr: "Une nouvelle grille de mots croisés tirée des titres du jour sur l'IA, et un dessin qui prend vie : il reçoit des yeux et des jambes et traverse la une. Gratuit, sans compte.",
      },
    }),
  component: BackPage,
});

function BackPage() {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const { data } = useNewsroom(Route.useLoaderData());
  const items = data?.items ?? [];
  const lead = pickLead(items)?.story[locale].headline ?? SITE.tagline[locale];
  return (
    <PageShell>
      <div className="ed">
        <div className="w">
          <h1 className="title" style={{ fontSize: fr ? "clamp(46px, 9.8vw, 148px)" : "clamp(54px, 11.6vw, 172px)", paddingBottom: ".24em" }}>{fr ? "La dernière page" : "The back page"}</h1>
          <p className="stand mid" style={{ maxWidth: "30em", paddingBottom: 34 }}>{fr ? "Des mots croisés tirés des nouvelles du jour, et un personnage que vous dessinez." : "A crossword from the day's headlines, and a cartoon you draw yourself."}</p>
        </div>
        <section className="bk1" aria-labelledby="cross-h"><div className="w">
          <div className="bkh"><h2 id="cross-h">{fr ? "Lisez le journal, remplissez la grille" : "Read the paper, fill the grid"}</h2><p>{fr ? "Chaque réponse est un mot retiré d'un de nos titres. Bloqué? Ouvrez la nouvelle, il y est." : "Every answer is a word missing from one of our headlines. Stuck? Open the story, it is in there."}</p></div>
          <DailyCrossword items={items} />
        </div></section>
        <section className="bk2" aria-labelledby="funnies-h"><div className="w">
          <div className="bkh"><h2 id="funnies-h">{fr ? "Le coin des drôles" : "The Funnies"}</h2><p>{fr ? "Dessinez n'importe quoi. Ça reçoit des yeux, des jambes et un emploi, puis ça traverse le titre du jour. Votre dessin ne quitte jamais cette page." : "Draw anything. It gets eyes, legs and a job, and walks across today's headline. Your drawing never leaves this page."}</p></div>
          <Funnies headline={lead} />
          <DrawingCredit />
        </div></section>
      </div>
    </PageShell>
  );
}
