import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell, PageIntro } from "@/components/PageShell";
import { DispatchRail } from "@/components/Dispatch";
import { NewsroomGrid } from "@/components/NewsroomLead";
import { getDispatchesFast, useDispatches } from "@/lib/dispatch";
import { getNewsroomFast, useNewsroom } from "@/lib/newsroom";
import { useLocale } from "@/lib/locale-context";
import { SITE } from "@/lib/site";
import { seoHead } from "@/lib/seo";

/**
 * Newsroom summaries of other outlets' reporting. Once the Newsroom (scripts/newsroom) has published, this
 * page lists its articles; until then, the Worker-side Dispatch desk's.
 */
export const Route = createFileRoute("/dispatch/")({
  loader: async () => {
    const [dispatches, newsroom] = await Promise.all([getDispatchesFast(), getNewsroomFast()]);
    return { dispatches, newsroom };
  },
  head: ({ match }) =>
    seoHead(match, {
      title: { en: `Newsroom summaries: what was announced and reported — ${SITE.name}`, fr: `Résumés de la rédaction : ce qui a été annoncé et rapporté — ${SITE.name}` },
      description: {
        en: "AI-assisted summaries of AI news that companies and governments announced or other outlets reported first: what's confirmed, what's claimed, what's still unknown, and why it matters to people. The news is theirs, and every source is linked.",
        fr: "Des résumés, rédigés avec l'IA, de nouvelles en IA que des entreprises et des gouvernements ont annoncées ou que d'autres médias ont rapportées en premier : ce qui est confirmé, ce qui est affirmé, ce qu'on ignore encore et pourquoi c'est important. La nouvelle est la leur, et chaque source est en lien.",
      },
    }),
  component: DispatchIndex,
});

function DispatchIndex() {
  const initial = Route.useLoaderData();
  const { data } = useDispatches(initial.dispatches);
  const { data: nr } = useNewsroom(initial.newsroom);
  const { locale } = useLocale();
  const fr = locale === "fr";
  const articles = nr?.items ?? [];
  const empty = articles.length === 0 && (data?.items.length ?? 0) === 0;
  return (
    <PageShell>
      <PageIntro
        title={fr ? "Résumés de la rédaction" : "Newsroom summaries"}
        dek={fr
          ? "Quand plusieurs médias rapportent le même événement, ou qu'une entreprise, un laboratoire ou un gouvernement annonce sa propre nouvelle, notre salle de rédaction en fait un résumé, avec l'IA, à partir de leurs reportages. Le reportage est le leur : ce qui est confirmé, ce qui est affirmé, ce qu'on ignore encore. Chaque source est en lien."
          : "When several outlets report the same event, or a company, lab or government announces its own news, our newsroom summarizes it, with AI, from their reporting. The reporting is theirs; we lay out what's confirmed, what's claimed, what's still unknown. Every source is linked."}
      >
        <p className="mt-4"><Link to="/standards" hash="newsroom" className="text-lake font-semibold hover:underline">{fr ? "Comment sont faits les résumés de la rédaction" : "How newsroom summaries are made"}</Link></p>
      </PageIntro>
      <div className="container-mw mt-10">
        {empty ? (
          <p className="font-serif text-[1.15rem] max-w-xl">{fr ? "Les premiers résumés arrivent bientôt." : "The first summaries are on their way."}</p>
        ) : articles.length > 0 ? (
          <NewsroomGrid items={articles} />
        ) : (
          <DispatchRail initial={initial.dispatches} variant="grid" limit={24} title={false} />
        )}
      </div>
    </PageShell>
  );
}
