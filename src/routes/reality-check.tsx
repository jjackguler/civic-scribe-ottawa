import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { Breadcrumbs } from "@/components/Trust";
import { STATUS_TONE } from "@/components/Ledger";
import { useLocale } from "@/lib/locale-context";
import { STATUS_HELP, STATUS_LABEL, ledgerDate } from "@/lib/ledger";
import { REALITY_CHECK, STAMP_SHORT, type RealityCheckEntry } from "@/lib/reality-check";
import { SITE } from "@/lib/site";
import { seoHead } from "@/lib/seo";

const TITLE = { en: "Viral Check", fr: "Vérif virale" };

/** Viral Check: fast, signed checks on AI images, videos and claims spreading on social media. */
export const Route = createFileRoute("/reality-check")({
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

function Entry({ e }: { e: RealityCheckEntry }) {
  const { locale, pick } = useLocale();
  const fr = locale === "fr";
  const big = e.stamp ?? STAMP_SHORT[e.status];
  const refuted = e.status === "refuted";
  return (
    <article id={e.id} className="scroll-mt-24 py-7 border-b border-line">
      <p className="flex flex-wrap items-center gap-3">
        <span
          className={`stamp ${refuted ? "!text-[1.15rem] !px-3 !py-1" : "!text-[0.9rem] !px-2.5"} ${STATUS_TONE[e.status]}`}
          title={pick(STATUS_HELP[e.status])}
        >
          {pick(big)}
        </span>
        <span className="kicker text-muted-ink">
          {pick(STATUS_LABEL[e.status])} · {fr ? "Vu sur" : "First seen on"} {e.firstSeen.platform}, {seenDate(e.firstSeen.date, locale)}
        </span>
      </p>
      <h2 className="hl text-[1.6rem] sm:text-[1.9rem] mt-3 max-w-[40ch]">
        <a href={`#${e.id}`} className="hover:underline">{pick(e.title)}</a>
      </h2>
      <p className="font-serif italic text-ink/70 mt-2 max-w-[70ch]">“{pick(e.claim)}”</p>
      <dl className="mt-4 grid gap-3 max-w-[70ch] leading-relaxed">
        <div><dt className="inline font-bold text-spruce">{fr ? "Ce qui est vrai. " : "What's real. "}</dt><dd className="inline">{pick(e.real)}</dd></div>
        <div><dt className="inline font-bold text-live">{fr ? "Ce qui cloche. " : "What's wrong or missing. "}</dt><dd className="inline">{pick(e.wrong)}</dd></div>
      </dl>
      <p className="mt-4 text-[0.85rem] text-muted-ink">
        {fr ? "Sources : " : "Sources: "}
        {e.sources.map((s, i) => (
          <span key={s.url}>
            {i > 0 && " · "}
            <a href={s.url} rel="noopener nofollow" target="_blank" className="text-lake hover:underline">{s.name}</a>
          </span>
        ))}
        {" · "}
        {fr ? "Vérifié le " : "Checked "}{ledgerDate(e.checkedAt, locale)} {fr ? "par" : "by"} {e.approvedBy}
      </p>
    </article>
  );
}

function RealityCheckPage() {
  const { locale, pick } = useLocale();
  const fr = locale === "fr";
  return (
    <PageShell>
      <div className="container-mw pt-6">
        <Breadcrumbs items={[{ label: pick(TITLE) }]} />
        <header className="mt-6 pb-8 border-b border-line">
          <p className="kicker">{SITE.name} — {SITE.openDesk.subtitle[locale]}</p>
          <h1 className="hl text-[2.5rem] sm:text-[3.2rem] mt-1">
            {fr ? "Vu passer en boucle? " : "Seen it go viral? "}
            <span className="text-live">{fr ? "Voici ce qui est vrai." : "Here's what's true."}</span>
          </h1>
          <p className="font-serif text-[1.2rem] leading-relaxed text-ink/80 mt-3 max-w-[62ch]">
            {fr
              ? "Des vérifications rapides des images, vidéos et affirmations sur l'IA qui circulent sur les réseaux. Nous jugeons l'affirmation, jamais la personne : aucun compte n'est nommé. Chaque résultat suit le protocole Open Desk, cite ses sources et est signé par un responsable éditorial."
              : "Fast checks on AI images, videos and claims spreading on social media. We judge the claim, never the person: no account is named. Every result follows the Open Desk protocol, cites its evidence and is signed by a named editor."}
          </p>
          <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[0.92rem] font-semibold">
            <Link to="/standards" hash="statuses" className="text-lake hover:underline">{fr ? "Nos résultats expliqués" : "What our results mean"}</Link>
            <Link to="/tips" className="text-lake hover:underline">{fr ? "Signaler une publication virale" : "Send us a viral post"}</Link>
            <Link to="/corrections" className="text-lake hover:underline">Corrections</Link>
          </p>
        </header>
        {REALITY_CHECK.length === 0 ? (
          <p className="py-16 hl text-[1.5rem]">{fr ? "Les premières vérifications arrivent bientôt." : "The first checks are on their way."}</p>
        ) : (
          <div className="grid gap-x-10 md:grid-cols-2">
            {REALITY_CHECK.map((e) => <Entry key={e.id} e={e} />)}
          </div>
        )}
      </div>
    </PageShell>
  );
}
