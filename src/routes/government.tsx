import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { Folio, Turn } from "@/components/editions/Section";
import { Releases } from "@/components/editions/Releases";
import { getAiNewsFast, useAiNews, byLocale, LEVEL_LABEL } from "@/lib/news";
import { useLocale } from "@/lib/locale-context";
import { t } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import { seoHead } from "@/lib/seo";

export const Route = createFileRoute("/government")({
  loader: () => getAiNewsFast(),
  head: ({ match }) =>
    seoHead(match, {
      title: { en: `AI and government in Canada: federal, provincial, municipal — ${SITE.name}`, fr: `L'IA et les gouvernements au Canada : fédéral, provincial, municipal — ${SITE.name}` },
      description: { en: `Artificial intelligence announcements from the Government of Canada, provinces and cities: official releases only.`, fr: `Annonces sur l'intelligence artificielle du gouvernement du Canada, des provinces et des villes : communiqués officiels seulement.` },
    }),
  component: GovernmentPage,
});

const LEVELS = ["federal", "provincial", "municipal"] as const;
const TENDERS = "canadabuys-ai";

function GovernmentPage() {
  const { data } = useAiNews(Route.useLoaderData());
  const { locale, pick } = useLocale(), fr = locale === "fr", all = byLocale(data?.stories ?? [], locale);
  const tender = (s: { sourceId: string }) => s.sourceId === TENDERS;
  // A level of government with nothing new is left out: an empty column says nothing.
  const parts = [
    ...LEVELS.map(level => ({ id: level as string, name: pick(LEVEL_LABEL[level]), first: 7, items: all.filter(s => s.gov && s.level === level && !tender(s)) })),
    { id: "tenders", name: fr ? "Appels d'offres sur l'IA" : "Tenders for AI", first: 3, items: all.filter(tender) },
  ].filter(x => x.items.length);
  return (
    <PageShell>
      <Folio page="/government" title={fr ? "L'IA et les gouvernements" : "AI and government"} note={fr ? "Communiqués officiels qui parlent d'IA. Chaque titre ouvre la page du gouvernement." : "Official releases that mention AI. Each headline opens the government's own page."}>
        <ul className="dk"><li><Link to="/canada">Canada</Link></li><li><Link to="/ministry">{fr ? "Le ministère de l'IA" : "AI Ministry"}</Link></li></ul>
      </Folio>
      <div className="ed"><div className="w">
        {!parts.length && <p className="hds-0">{data ? t("noItems", locale) : t("loading", locale)}</p>}
        {parts.map((x, i) => (
          <section key={x.id} aria-labelledby={`g-${x.id}`}>
            <h2 id={`g-${x.id}`} className="hds-h">{x.name}</h2>
            <Releases items={x.items} first={x.first} large={i === 0} />
          </section>
        ))}
      </div></div>
      <Turn page="/government" />
    </PageShell>
  );
}
