import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { Heads, PageHead } from "@/components/editions/Section";
import { headOf } from "@/lib/panels";
import { DispatchRail } from "@/components/Dispatch";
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
      <div className="ed"><div className="w">
        <PageHead title={fr ? "Résumés de la rédaction" : "Newsroom summaries"} note={<>
          {fr ? "Rédigés avec l'IA. La nouvelle appartient à ceux qui l'ont annoncée ou rapportée; chaque source est en lien dans le résumé. " : "Written with AI. The news belongs to those who announced or reported it; every source is linked inside the summary. "}
          <Link to="/standards" hash="newsroom">{fr ? "Comment ils sont faits" : "How they are made"}</Link>
        </>} />
        {empty && <p className="hd-t">{fr ? "Les premiers résumés arrivent bientôt." : "The first summaries are on their way."}</p>}
        <Heads rows={articles.map(a => headOf(a, locale))} first={12} />
      </div></div>
      {!empty && articles.length === 0 && <div className="container-mw mt-10"><DispatchRail initial={initial.dispatches} variant="grid" limit={24} title={false} /></div>}
    </PageShell>
  );
}
