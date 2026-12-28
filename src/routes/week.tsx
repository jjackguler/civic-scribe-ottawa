import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { Folio, Turn } from "@/components/editions/Section";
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
      <Folio page="/week" title={fr ? "La semaine" : "The week"} note={`${sheetRange(e, fr)}. ${e.intro[locale]}`} />
      <div className="ed"><div className="w">
        <ol className="wk">
          {e.items.map((it, i) => (
            <li key={i} id={`s${i + 1}`}>
              <b className="wk-n" aria-hidden="true">{i + 1}</b>
              <div>
                <h2>{it.headline[locale]}</h2>
                <p className="sh-p">{it.stakes[locale]}</p>
                <p className="sh-c">{deskLabel(it.desk, locale)}. {fr ? "Source :" : "Source:"} {it.source.name}</p>
                <details className="vc-s">
                  <summary>{fr ? "Ce qui s'est passé" : "What happened"}</summary>
                  <p>{it.what[locale]}</p>
                  <ul>{it.facts.map((f, k) => <li key={k}>{f[locale]}</li>)}</ul>
                  <p>{fr ? "Source : " : "Source: "}{source(it.source)}</p>
                </details>
              </div>
            </li>
          ))}
        </ol>
        {e.quick.length > 0 && (
          <section id="quick" className="thr" aria-labelledby="wk-q"><h2 id="wk-q">{fr ? "En bref" : "Quick hits"}</h2>
            <ul>{e.quick.map((q, i) => <li key={i}><p className="sh-p"><b>{deskLabel(q.desk, locale)}</b> {q.text[locale]} {source(q.source)}</p></li>)}</ul>
          </section>
        )}
        <p className="by-line">
          {fr
            ? "Choix du rédacteur en chef, rédaction avec l'aide de l'IA. Les faits viennent des sources liées; les chiffres d'entreprises sont présentés comme des affirmations. "
            : "Picked by the editor, written with AI help. Every fact is on the linked page; company figures are shown as claims. "}
          <Link to="/standards" hash="ai">{fr ? "Comment nous utilisons l'IA" : "How we use AI"}</Link>
        </p>
      </div></div>
      <Turn page="/week" />
    </PageShell>
  );
}
