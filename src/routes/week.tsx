import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { PageHead } from "@/components/editions/Section";
import { sheetRange } from "@/components/WeekSheet";
import { useLocale } from "@/lib/locale-context";
import { deskLabel } from "@/lib/desks";
import { latestSheet } from "@/lib/week-sheet";
import { SITE } from "@/lib/site";
import { seoHead } from "@/lib/seo";

export const Route = createFileRoute("/week")({
  head: ({ match }) =>
    seoHead(match, {
      title: { en: `The week in AI, robotics and tech — ${SITE.name}`, fr: `La semaine en IA, robotique et techno — ${SITE.name}` },
      description: {
        en: "The stories that mattered this week in AI, robotics and technology, with the facts, the human stakes and a link to the original reporting.",
        fr: "Les nouvelles de la semaine en IA, robotique et techno, avec les faits, l'enjeu humain et un lien vers le reportage original.",
      },
      breadcrumbs: [{ name: { en: "The week", fr: "La semaine" }, path: "/week" }],
    }),
  component: Week,
});

function Week() {
  const { locale } = useLocale(), fr = locale === "fr", e = latestSheet();
  const source = (x: { name: string; url: string }) => <a href={x.url} target="_blank" rel="noopener">{x.name}</a>;
  return (
    <PageShell>
      <div className="ed"><div className="w">
        <PageHead title={fr ? "La semaine" : "The week"} note={`${sheetRange(e, fr)}. ${e.intro[locale]}`} />
        <ol className="hds">
          {e.items.map((it, i) => (
            <li key={i} id={`s${i + 1}`} className="hd is-full">
              <p className="hd-m"><b>{deskLabel(it.desk, locale)}</b> {fr ? "Source :" : "Source:"} {it.source.name}</p>
              <div>
                <h2>{it.headline[locale]}</h2>
                <p className="hd-t">{it.stakes[locale]}</p>
                <details>
                  <summary>{fr ? "Ce qui s'est passé" : "What happened"}</summary>
                  <p>{it.what[locale]}</p>
                  <ul>{it.facts.map((f, k) => <li key={k}>{f[locale]}</li>)}</ul>
                  <p>{fr ? "Source : " : "Source: "}{source(it.source)}</p>
                </details>
              </div>
            </li>
          ))}
          {e.quick.length > 0 && (
            <li className="hd is-full" id="quick"><p className="hd-m"><b>{fr ? "En bref" : "Quick hits"}</b></p><div>
              {e.quick.map((q, i) => <p key={i} className="hd-t" style={i ? undefined : { marginTop: 0 }}><b>{deskLabel(q.desk, locale)}</b>{q.text[locale]} {source(q.source)}</p>)}
            </div></li>
          )}
        </ol>
        <p className="by-line">
          {fr
            ? "Choix du rédacteur en chef, rédaction avec l'aide de l'IA. Les faits viennent des sources liées; les chiffres d'entreprises sont présentés comme des affirmations. "
            : "Picked by the editor, written with AI help. Every fact is on the linked page; company figures are shown as claims. "}
          <Link to="/how-we-use-ai">{fr ? "Comment nous utilisons l'IA" : "How we use AI"}</Link>
        </p>
      </div></div>
    </PageShell>
  );
}
