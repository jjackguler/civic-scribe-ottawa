import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { Folio, Turn } from "@/components/editions/Section";
import { Releases } from "@/components/editions/Releases";
import { getAiNewsFast, useAiNews, byLocale } from "@/lib/news";
import { useLocale } from "@/lib/locale-context";
import { t } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import { seoHead } from "@/lib/seo";

export const Route = createFileRoute("/ministry")({
  loader: () => getAiNewsFast(),
  head: ({ match }) =>
    seoHead(match, {
      title: { en: `AI Ministry tracker: Minister Evan Solomon — ${SITE.name}`, fr: `Suivi du ministère de l'IA : le ministre Evan Solomon — ${SITE.name}` },
      description: { en: `Every official release from Canada's Minister of Artificial Intelligence and Digital Innovation, updated through the day.`, fr: `Chaque communiqué officiel du ministre de l'Intelligence artificielle et de l'Innovation numérique du Canada, mis à jour au fil de la journée.` },
    }),
  component: MinistryPage,
});

function MinistryPage() {
  const { data } = useAiNews(Route.useLoaderData());
  const { locale } = useLocale(), fr = locale === "fr", all = byLocale(data?.stories ?? [], locale).filter(s => s.gov && s.level === "federal");
  // Official releases come in both languages; show the reader's language when there is one.
  const mine = all.filter(s => s.minister), own = mine.filter(s => s.lang === locale), official = own.length ? own : mine, others = all.filter(s => !s.minister);
  return (
    <PageShell>
      <Folio page="/ministry" title={fr ? "Le ministère de l'IA" : "AI Ministry"} note={fr ? "Communiqués du ministre Evan Solomon sur Canada.ca, sans rien y changer. Chaque titre ouvre la page officielle." : "Minister Evan Solomon's releases on Canada.ca, with nothing changed. Each headline opens the official page."}>
        <ul className="dk"><li><Link to="/canada">Canada</Link></li><li><Link to="/government">{fr ? "Gouvernements" : "Governments"}</Link></li></ul>
      </Folio>
      <div className="ed"><div className="w">
        {official.length ? <Releases items={official} first={7} /> : <p className="hds-0">{data ? t("noItems", locale) : t("loading", locale)}</p>}
        {others.length > 0 && <section aria-labelledby="m-more"><h2 id="m-more" className="hds-h">{fr ? "Autres annonces fédérales sur l'IA" : "Other federal AI announcements"}</h2><Releases items={others} first={3} large={false} /></section>}
      </div></div>
      <Turn page="/ministry" />
    </PageShell>
  );
}
