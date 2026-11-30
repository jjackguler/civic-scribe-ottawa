import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { SectionHead } from "@/components/LabBits";
import { useLocale } from "@/lib/locale-context";
import { SITE } from "@/lib/site";
import { seoHead, absUrl, publisherRef } from "@/lib/seo";
import { BODY_LAB, ORGANS } from "@/lib/body-lab";

export const Route = createFileRoute("/labs/body/")({
  head: ({ match }) =>
    seoHead(match, {
      title: { en: `${BODY_LAB.title.en}: six organs you can open — ${SITE.name} Labs`, fr: `${BODY_LAB.title.fr} : six organes à ouvrir — ${SITE.name} Labs` },
      description: BODY_LAB.dek,
      jsonLd: (locale, url) => [{
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: BODY_LAB.title[locale],
        url,
        numberOfItems: ORGANS.length,
        itemListElement: ORGANS.map((o, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: absUrl(`/labs/body/${o.slug}`, locale),
          item: { "@type": "LearningResource", name: o.title[locale], description: o.dek[locale], url: absUrl(`/labs/body/${o.slug}`, locale), publisher: publisherRef, isAccessibleForFree: true },
        })),
      }],
    }),
  component: BodyLabPage,
});

function BodyLabPage() {
  const { locale, pick } = useLocale();
  const fr = locale === "fr";
  return (
    <PageShell>
      <section className="bg-night text-white">
        <div className="container-mw pt-10 pb-12 sm:pt-14 sm:pb-16">
          <p className="text-[0.9rem] font-semibold text-brass">
            AI Broadsheet Labs <span className="text-white/50">·</span> <span className="text-white/70">{fr ? "fait avec l'IA, vérifié par la rédaction" : "made with AI, checked by the newsroom"}</span>
          </p>
          <h1 className="masthead-serif text-[2.6rem] sm:text-[3.6rem] leading-[0.98] mt-3 max-w-[18ch] hero-in">
            {fr ? <>Labo du corps : <span className="text-signal">six organes</span> à ouvrir.</> : <>Body Lab: <span className="text-signal">six organs</span> you can open.</>}
          </h1>
          <p className="font-serif text-[1.15rem] sm:text-[1.3rem] leading-relaxed text-white/75 mt-5 max-w-[42rem]">{pick(BODY_LAB.dek)}</p>
        </div>
      </section>

      <section className="container-mw mt-10" aria-labelledby="organs-title">
        <h2 id="organs-title" className="sr-only">{fr ? "Les organes" : "The organs"}</h2>
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ORGANS.map(o => (
            <li key={o.slug}>
              <Link to="/labs/body/$organ" params={{ organ: o.slug }} className="group flex h-full flex-col overflow-hidden rounded-[10px] border-2 border-night hover:bg-ice transition-colors">
                <img src={o.thumb} alt="" loading="lazy" className="w-full aspect-[4/3] object-cover bg-night" />
                <span className="flex flex-1 flex-col p-5">
                  <span className="block text-[0.9rem] font-semibold text-brass-ink">{pick(o.modes)}</span>
                  <span className="block masthead-serif text-[1.6rem] leading-[1.08] mt-1">{pick(o.title)}</span>
                  <span className="block mt-2 text-[1rem] leading-relaxed text-muted-ink flex-1">{pick(o.dek)}</span>
                  <span className="mt-4 inline-flex items-center gap-2 font-bold text-lake">{fr ? "Ouvrir le labo" : "Open the lab"} <ArrowRight className="h-5 w-5" aria-hidden="true" /></span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="container-mw mt-16 mb-4" aria-labelledby="method-title">
        <SectionHead id="method-title" title={fr ? "Comment ces labos sont faits" : "How these labs are made"} />
        <p className="mt-5 font-serif text-[1.05rem] leading-relaxed max-w-[46rem]">{pick(BODY_LAB.method)}</p>
        <p className="mt-6"><Link to="/corrections" className="text-lake font-semibold hover:underline">{fr ? "Signaler une erreur" : "Report a problem"}</Link></p>
      </section>
    </PageShell>
  );
}
