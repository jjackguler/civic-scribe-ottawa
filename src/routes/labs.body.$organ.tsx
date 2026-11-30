import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { SectionHead, SourceList } from "@/components/LabBits";
import { useLocale } from "@/lib/locale-context";
import { SITE } from "@/lib/site";
import { seoHead, publisherRef } from "@/lib/seo";
import { BODY_LAB, ORGANS, organBySlug } from "@/lib/body-lab";

export const Route = createFileRoute("/labs/body/$organ")({
  loader: ({ params }) => {
    const o = organBySlug(params.organ);
    if (!o) throw notFound();
    return { slug: o.slug };
  },
  head: ({ match, params }) => {
    const o = organBySlug(params.organ);
    if (!o) return seoHead(match, { title: SITE.name, description: SITE.description, noindex: true });
    return seoHead(match, {
      title: { en: `Inside ${o.title.en.replace(/^The /, "the ")} — ${BODY_LAB.title.en}, ${SITE.name} Labs`, fr: `${o.title.fr} — ${BODY_LAB.title.fr}, ${SITE.name} Labs` },
      description: o.dek,
      jsonLd: (locale, url) => [{
        "@context": "https://schema.org",
        "@type": "LearningResource",
        name: o.title[locale],
        description: o.dek[locale],
        url,
        publisher: publisherRef,
        inLanguage: locale === "fr" ? "fr-CA" : "en-CA",
        learningResourceType: "Interactive simulation",
        isAccessibleForFree: true,
        about: ["Human anatomy", "Physiology", "Generative AI"],
        isPartOf: { "@type": "CreativeWorkSeries", name: BODY_LAB.title[locale] },
        citation: o.sources.map(s => s.url),
      }],
    });
  },
  component: OrganPage,
});

function OrganPage() {
  const { slug } = Route.useLoaderData();
  const o = organBySlug(slug)!;
  const { locale, pick } = useLocale();
  const fr = locale === "fr";
  const i = ORGANS.findIndex(x => x.slug === o.slug);
  const next = ORGANS[(i + 1) % ORGANS.length];
  const frame = useRef<HTMLIFrameElement>(null);
  const [h, setH] = useState(1180);
  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow) return;
      const d = e.data as { type?: string; h?: number };
      if (d && d.type === "bodylab-height" && typeof d.h === "number" && d.h > 400 && d.h < 4000) setH(Math.ceil(d.h));
    };
    window.addEventListener("message", on);
    return () => window.removeEventListener("message", on);
  }, []);

  return (
    <PageShell>
      <section className="bg-night text-white">
        <div className="container-mw pt-8 pb-10 sm:pt-12 sm:pb-12">
          <Link to="/labs/body" className="inline-flex items-center gap-1.5 text-[0.95rem] font-semibold text-white/80 hover:text-white">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {pick(BODY_LAB.title)}
          </Link>
          <p className="mt-6 text-[0.9rem] font-semibold text-brass">
            {fr ? `Labo ${i + 1} sur ${ORGANS.length}` : `Lab ${i + 1} of ${ORGANS.length}`} <span className="text-white/50">·</span> <span className="text-white/75">{pick(o.modes)}</span>
          </p>
          <h1 className="masthead-serif text-[2.4rem] sm:text-[3.3rem] leading-[1] mt-2 max-w-[20ch] hero-in">{pick(o.title)}</h1>
          <p className="font-serif text-[1.12rem] sm:text-[1.25rem] leading-relaxed text-white/80 mt-4 max-w-[42rem]">{pick(o.hook)} {pick(o.dek)}</p>
        </div>
      </section>

      <div className="container-mw">
        <p className="mt-6 rounded-[6px] border-l-4 border-brass bg-ice px-4 py-3 text-[0.98rem] leading-relaxed">
          <strong>{fr ? "Fait avec l'IA. " : "Made with AI. "}</strong>
          {pick(o.imageNote)} {fr ? "Les légendes et les simulations sont codées par la rédaction et vérifiées avec les sources ci-dessous. Ce sont des modèles pédagogiques simplifiés, pas des outils médicaux." : "Labels and simulations are written in code by the newsroom and checked against the sources below. They are simplified teaching models, not medical tools."}
        </p>
      </div>

      <section className="mt-6 bg-night" aria-label={fr ? "Le labo interactif" : "The interactive lab"}>
        <div className="mx-auto max-w-[1500px]">
          <iframe
            ref={frame}
            key={locale}
            src={`${o.app}?embed=1&lang=${locale}`}
            title={fr ? `${o.title.fr} : labo interactif` : `${o.title.en}: interactive lab`}
            className="block w-full border-0"
            style={{ height: h }}
            loading="lazy"
            allow="autoplay"
          />
        </div>
      </section>
      <div className="container-mw">
        <p className="mt-3 text-[0.95rem] text-muted-ink">
          <a href={`${o.app}?lang=${locale}`} target="_blank" rel="noopener" className="font-semibold text-lake hover:underline">{fr ? "Ouvrir le labo en plein écran" : "Open the lab full screen"}</a>
        </p>
      </div>

      <section className="container-mw mt-14" aria-labelledby="film-title">
        <SectionHead id="film-title" title={fr ? "Le film de 30 secondes" : "The 30-second film"} kicker={fr ? "En anglais" : "In English"} />
        <figure className="mt-5 max-w-[360px]">
          <div className="aspect-[9/16] overflow-hidden rounded-[8px] bg-night">
            <video src={o.video} poster={o.poster} controls preload="metadata" playsInline className="h-full w-full object-cover" />
          </div>
          <figcaption className="meta mt-2">{fr ? "Rendu directement depuis le labo. Illustration générée par IA, simulation simplifiée." : "Rendered straight from the lab. AI-generated illustration, simplified simulation."}</figcaption>
        </figure>
      </section>

      <section className="container-mw mt-14" aria-labelledby="sources-title">
        <SectionHead id="sources-title" title={fr ? "Sources" : "Sources"} />
        <SourceList items={o.sources} />
        <p className="mt-6 font-serif text-[1.02rem] leading-relaxed max-w-[46rem] text-muted-ink">{pick(BODY_LAB.method)}</p>
        <p className="mt-4"><Link to="/corrections" className="text-lake font-semibold hover:underline">{fr ? "Signaler une erreur" : "Report a problem"}</Link></p>
      </section>

      <section className="container-mw mt-12 mb-4">
        <Link to="/labs/body/$organ" params={{ organ: next.slug }} className="group flex items-center justify-between gap-4 rounded-[10px] border-2 border-night p-5 hover:bg-ice transition-colors">
          <span>
            <span className="block text-[0.9rem] font-semibold text-brass-ink">{fr ? "Labo suivant" : "Next lab"}</span>
            <span className="block masthead-serif text-[1.6rem] leading-[1.08] mt-1">{pick(next.title)}</span>
          </span>
          <ArrowRight className="h-6 w-6 text-lake" aria-hidden="true" />
        </Link>
      </section>
    </PageShell>
  );
}
