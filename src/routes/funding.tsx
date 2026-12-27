import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { PageShell } from "@/components/PageShell";
import { Folio, Turn } from "@/components/editions/Section";
import { dayOf } from "@/lib/panels";
import { openNow, PROGRAMS, AUDIENCE_LABEL, STATUS_LABEL, type Program } from "@/lib/funding";
import { useLocale } from "@/lib/locale-context";
import { t } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import { seoHead } from "@/lib/seo";

export const Route = createFileRoute("/funding")({
  head: ({ match }) =>
    seoHead(match, {
      title: { en: `AI funding and grants in Canada — ${SITE.name}`, fr: `Financement et subventions en IA au Canada — ${SITE.name}` },
      description: { en: `Federal and provincial programs that fund AI adoption, compute, talent and research in Canada — who qualifies and how to start, checked against official pages.`, fr: `Programmes fédéraux et provinciaux qui financent l'adoption de l'IA, le calcul, les talents et la recherche au Canada — admissibilité et démarches, vérifiées sur les pages officielles.` },
    }),
  component: FundingPage,
});

type Aud = Program["audience"][number] | "all";

const ORDER: Record<Program["status"], number> = { open: 0, ongoing: 1, varies: 2, closed: 3, guide: 4 };

function FundingPage() {
  const { locale, pick } = useLocale(), fr = locale === "fr";
  const [aud, setAud] = useState<Aud>("all");
  const list = PROGRAMS.filter(p => aud === "all" || p.audience.includes(aud)).sort((a, b) => ORDER[a.status] - ORDER[b.status]);
  const open = openNow(list).length, one = open === 1;
  return (
    <PageShell>
      <Folio page="/funding" title={t("moneyForAi", locale)} note={fr ? "Chaque programme a été vérifié sur sa page officielle, qui fait toujours foi." : "Each program was checked against its official page, and that page always wins."}>
        <ul className="dk" role="group" aria-label={fr ? "Filtrer par public" : "Filter by audience"}>
          <li><button type="button" aria-pressed={aud === "all"} onClick={() => setAud("all")}>{t("all", locale)}</button></li>
          {(["business", "nonprofits", "students", "researchers"] as const).map(a => <li key={a}><button type="button" aria-pressed={aud === a} onClick={() => setAud(a)}>{pick(AUDIENCE_LABEL[a])}</button></li>)}
        </ul>
      </Folio>
      <div className="ed"><div className="w">
        <p className="fu-n"><b>{open}</b><span>{fr ? (open < 2 ? "programme ouvert en ce moment" : "programmes ouverts en ce moment") : one ? "program is open right now" : "programs are open right now"}</span></p>
        <ol className="fu">
          {list.map(p => (
            <li key={p.id} id={p.id}>
              <p className="vc-r">{pick(STATUS_LABEL[p.status])}</p>
              <h2>{pick(p.name)}</h2>
              <p className="sh-c">{p.org}</p>
              <p className="sh-p">{pick(p.whatYouGet)}</p>
              <details className="vc-s">
                <summary>{fr ? "Pour qui, et comment commencer" : "Who it is for, and how to start"}</summary>
                <p>{pick(p.forWhom)}</p><p>{pick(p.howToStart)}</p>
              </details>
              <p className="sh-c"><a href={p.url} target="_blank" rel="noopener">{t("officialPage", locale)}</a> {fr ? "vérifiée le" : "checked"} {dayOf(p.checked, locale, true)}</p>
            </li>
          ))}
        </ol>
        <nav className="side" aria-label={fr ? "Avant de faire une demande" : "Before you apply"}><Link to="/learn/$slug" params={{ slug: "find-ai-funding" }}>{fr ? "Guide : trouver du financement en IA au Canada" : "Guide: how to find AI funding in Canada"}</Link></nav>
      </div></div>
      <Turn page="/funding" />
    </PageShell>
  );
}
