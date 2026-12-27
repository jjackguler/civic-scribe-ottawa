import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { Folio, Turn } from "@/components/editions/Section";
import { Releases } from "@/components/editions/Releases";
import { byLocale, getAiNewsFast, useAiNews } from "@/lib/news";
import { releaseParts } from "@/lib/releases";
import { useLocale } from "@/lib/locale-context";
import { t } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import { seoHead } from "@/lib/seo";

/** One page for every official release: the AI minister first, then the rest of Ottawa, provinces and cities, tenders. /ministry leads here. */
export const Route = createFileRoute("/government")({
  loader: () => getAiNewsFast(),
  head: ({ match }) =>
    seoHead(match, {
      title: { en: `Government and the AI minister: Canada's official AI releases — ${SITE.name}`, fr: `Le gouvernement et le ministre de l'IA : communiqués officiels au Canada — ${SITE.name}` },
      description: { en: `Official releases about artificial intelligence from Canada's AI minister, Evan Solomon, the federal government, provinces and cities, with open federal tenders.`, fr: `Communiqués officiels sur l'intelligence artificielle : le ministre de l'IA, Evan Solomon, le gouvernement fédéral, les provinces et les villes, et les appels d'offres fédéraux ouverts.` },
    }),
  component: GovernmentPage,
});

function GovernmentPage() {
  const { data } = useAiNews(Route.useLoaderData());
  const { locale } = useLocale(), fr = locale === "fr", { parts, federalOnly } = releaseParts(byLocale(data?.stories ?? [], locale), locale);
  return (
    <PageShell>
      <Folio page="/government" title={fr ? "Gouvernement" : "Government"} note={<>
        {fr ? "Communiqués officiels sur l'IA. Chaque titre ouvre la page du gouvernement." : "Official releases about AI. Each headline opens the government's own page."}
        {federalOnly && (fr ? " Tout vient d'Ottawa pour l'instant : nos fils des provinces et des villes n'apportent rien." : " All of it is from Ottawa for now: our feeds from provinces and cities bring nothing.")}
      </>}>
        <ul className="dk">
          <li><Link to="/canada">Canada</Link></li>
          {parts.length > 1 && parts.map(x => <li key={x.id}><a href={`#${x.id}`}>{x.short}</a></li>)}
        </ul>
      </Folio>
      <div className="ed"><div className="w">
        {!parts.length && <p className="hds-0">{data ? t("noItems", locale) : t("loading", locale)}</p>}
        {parts.map((x, i) => (
          <section key={x.id} id={x.id} aria-labelledby={`g-${x.id}`}>
            <h2 id={`g-${x.id}`} className="hds-h">{x.name}</h2>
            <Releases items={x.items} first={x.first} large={i === 0} />
          </section>
        ))}
      </div></div>
      <Turn page="/government" />
    </PageShell>
  );
}
