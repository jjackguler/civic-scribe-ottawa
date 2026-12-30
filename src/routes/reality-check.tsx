import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { Films, FirstLetter, Folio, Rail, Stage, Turn } from "@/components/editions/Section";
import { asFilm, CLAIM_FILMS, claimPanels } from "@/lib/panels";
import { getOriginalsFast, useOriginals } from "@/lib/originals";
import { slimOriginals } from "@/lib/originals-types";
import { useLocale } from "@/lib/locale-context";
import { STATUS_HELP, ledgerDate } from "@/lib/ledger";
import { REALITY_CHECK, STAMP_SHORT, type RealityCheckEntry } from "@/lib/reality-check";
import { SITE } from "@/lib/site";
import { seoHead } from "@/lib/seo";

const TITLE = { en: "Viral Check", fr: "Vérif virale" };

/** Viral Check: fast, signed checks on AI images, videos and claims spreading on social media. */
export const Route = createFileRoute("/reality-check")({
  loader: async () => ({ originals: slimOriginals(await getOriginalsFast(700)) }),
  head: ({ match }) =>
    seoHead(match, {
      title: { en: `Viral Check: what's true in viral AI posts — ${SITE.name}`, fr: `Vérif virale : le vrai et le faux des publications IA virales — ${SITE.name}` },
      description: {
        en: "Fast checks on AI images, videos and claims spreading on social media. We name the claim, not the account, and show the evidence behind every result.",
        fr: "Des vérifications rapides des images, vidéos et affirmations sur l'IA qui circulent. Nous nommons l'affirmation, pas le compte, et montrons les preuves derrière chaque résultat.",
      },
      noindex: REALITY_CHECK.length === 0,
      breadcrumbs: [{ name: TITLE, path: "/reality-check" }],
    }),
  component: RealityCheckPage,
});

/** "June 2026" for a month, "December 14, 2026" for a day. */
function seenDate(d: string, locale: "en" | "fr") {
  if (d.length > 7) return ledgerDate(d, locale);
  return new Date(`${d}-15T12:00:00Z`).toLocaleDateString(locale === "fr" ? "fr-CA" : "en-CA", { year: "numeric", month: "long", timeZone: "America/Toronto" });
}

function Proof({ e }: { e: RealityCheckEntry }) {
  const { locale, pick } = useLocale(), fr = locale === "fr";
  return (
    <>
      <p className="sh-c" title={pick(STATUS_HELP[e.status])}>{fr ? "Vu sur" : "First seen on"} {e.firstSeen.platform}, {seenDate(e.firstSeen.date, locale)}</p>
      <details className="vc-s">
        <summary>{fr ? "Sources et signature" : "Sources and signature"}</summary>
        <ul>{e.sources.map(x => <li key={x.url}><a href={x.url} rel="noopener nofollow" target="_blank">{x.name}</a></li>)}</ul>
        <p>{fr ? "Vérifié le" : "Checked"} {ledgerDate(e.checkedAt, locale)} {fr ? "par" : "by"} {e.approvedBy}</p>
      </details>
    </>
  );
}

/** The result as large as the page, only when the editor signed it as false. The rest stand in columns beside each other. */
function Large({ e }: { e: RealityCheckEntry }) {
  const { locale, pick } = useLocale(), fr = locale === "fr";
  return (
    <article id={e.id} className="vc-1 w">
      <p className="vc-v">{pick(e.stamp ?? STAMP_SHORT[e.status])}<i aria-hidden="true">.</i></p>
      <h2 className="sh-h is-long">{pick(e.title)}</h2>
      <div className="vc-t">
        <p className="sh-s">{pick(e.claim)}</p>
        <div><h3>{fr ? "Ce qui est vrai" : "What's real"}</h3><FirstLetter text={pick(e.real)} /></div>
        <div><h3>{fr ? "Ce qui cloche ou manque" : "What's wrong or missing"}</h3><p>{pick(e.wrong)}</p></div>
      </div>
      <Proof e={e} />
    </article>
  );
}
function Small({ e }: { e: RealityCheckEntry }) {
  const { locale, pick } = useLocale(), fr = locale === "fr";
  return (
    <li id={e.id}>
      <p className="vc-r">{pick(e.stamp ?? STAMP_SHORT[e.status])}</p>
      <h2>{pick(e.title)}</h2>
      <p><b>{fr ? "Ce qui est vrai" : "What's real"}</b> {pick(e.real)}</p>
      <p><b>{fr ? "Ce qui cloche ou manque" : "What's wrong or missing"}</b> {pick(e.wrong)}</p>
      <Proof e={e} />
    </li>
  );
}

function RealityCheckPage() {
  const { locale, pick } = useLocale(), fr = locale === "fr", initial = Route.useLoaderData();
  const { data } = useOriginals(initial.originals);
  const films = CLAIM_FILMS.flatMap(id => { const o = data?.items.find(x => x.id === id && x.fileUrl && x.posterUrl); return o ? [asFilm(o, locale)] : []; });
  const large = REALITY_CHECK.find(e => e.status === "refuted"), rest = REALITY_CHECK.filter(e => e !== large);
  return (
    <PageShell>
      <Folio title={fr ? "Vérifié" : "Checked"} page="/reality-check" note={fr ? "Nous jugeons l'affirmation, jamais la personne : aucun compte n'est nommé." : "We judge the claim, never the person: no account is named."} />
      <Stage panels={[...(REALITY_CHECK[0] ? [{ kind: "collage" as const, scene: "checked" as const, headline: pick(REALITY_CHECK[0].title), href: `#${REALITY_CHECK[0].id}`, extra: { claim: pick(REALITY_CHECK[0].claim), verdict: pick(REALITY_CHECK[0].stamp ?? STAMP_SHORT[REALITY_CHECK[0].status]) } }] : []), ...claimPanels(REALITY_CHECK, locale)]} title={pick(TITLE)} />
      <Films films={films}>
        <div className="ed vc">
          {large && <Large e={large} />}
          {rest.length > 0 && <ol className="vc-3 w">{rest.map(e => <Small key={e.id} e={e} />)}</ol>}
          {!REALITY_CHECK.length && <p className="w hd-t">{fr ? "Les premières vérifications arrivent bientôt." : "The first checks are on their way."}</p>}
        </div>
        <Rail films={films} title={fr ? "Affirmé, ou démontré?" : "Claimed, or shown?"} />
      </Films>
      <div className="ed"><nav className="w side" aria-label={fr ? "À propos de ces vérifications" : "About these checks"}>
        <Link to="/standards" hash="statuses">{fr ? "Ce que veulent dire les résultats" : "What the results mean"}</Link>
        <Link to="/tips">{fr ? "Envoyer une publication virale" : "Send us a viral post"}</Link>
        <Link to="/corrections">Corrections</Link>
      </nav></div>
      <Turn page="/reality-check" />
    </PageShell>
  );
}
