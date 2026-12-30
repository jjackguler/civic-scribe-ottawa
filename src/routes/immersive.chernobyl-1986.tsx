import { useEffect, useRef, useState, type MouseEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Footprints, Play } from "lucide-react";
import { CaseHero, FilmBlock, SectionTitle, StillGrid } from "@/components/CaseBits";
import { PageShell } from "@/components/PageShell";
import { ShareBar } from "@/components/ShareBar";
import { useLocale } from "@/lib/locale-context";
import { SITE } from "@/lib/site";
import { absUrl, publisherRef, seoHead } from "@/lib/seo";
import { CHERNOBYL as c, CHERNOBYL_CAPTIONS, CHERNOBYL_WALK } from "@/lib/immersive-chernobyl";

export const Route = createFileRoute("/immersive/chernobyl-1986")({
  head: ({ match }) =>
    seoHead(match, {
      title: `${c.title}: an immersive case file — ${SITE.name}`,
      description: c.dek,
      image: absUrl(c.og, "en"),
      imageWidth: 1200,
      imageHeight: 630,
      imageAlt: c.heroAlt,
      type: "article",
      jsonLd: (_l, url) => [
        {
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: c.title,
          headline: c.title,
          description: c.dek,
          url,
          image: absUrl(c.og, "en"),
          inLanguage: "en",
          dateModified: c.updated,
          publisher: publisherRef,
          about: c.question,
          isAccessibleForFree: true,
          video: {
            "@type": "VideoObject",
            name: c.film.title,
            description: c.film.body,
            thumbnailUrl: absUrl(c.film.poster, "en"),
            contentUrl: c.film.src,
            uploadDate: c.updated,
          },
        },
      ],
    }),
  component: ChernobylPage,
});

function ChernobylPage() {
  const { locale } = useLocale();
  // Nothing of the 3D loads before someone asks for it. Wide screens open it here, small ones on the whole screen.
  const [open, setOpen] = useState(false);
  const room = useRef<HTMLDivElement>(null);
  const enter = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || window.innerWidth < 900) return;
    e.preventDefault();
    setOpen(true);
    requestAnimationFrame(() => room.current?.scrollIntoView({ block: "start" }));
  };
  // A shared link with ?walk=1 goes straight to the walk.
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has("walk")) return;
    if (window.innerWidth < 900) {
      window.location.replace(CHERNOBYL_WALK);
      return;
    }
    setOpen(true);
    requestAnimationFrame(() => room.current?.scrollIntoView({ block: "start" }));
  }, []);

  return (
    <PageShell>
      <CaseHero c={c} fr={locale === "fr"}>
        <a
          href={CHERNOBYL_WALK}
          onClick={enter}
          className="inline-flex items-center gap-2 bg-signal text-signal-ink font-bold px-5 py-3 hover:brightness-95"
        >
          <Footprints className="h-4 w-4" aria-hidden="true" /> Walk in
        </a>
        <a
          href="#film"
          className="inline-flex items-center gap-2 border border-white/40 text-white font-bold px-5 py-3 hover:bg-white/10"
        >
          <Play className="h-4 w-4" aria-hidden="true" /> Watch the film, 1 min
        </a>
      </CaseHero>

      <section className="container-mw mt-10 grid gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div>
          <p className="text-brass-ink font-bold text-[0.78rem] tracking-[0.18em] uppercase">
            The question
          </p>
          <p className="masthead-serif text-[1.7rem] sm:text-[2.1rem] leading-[1.15] text-ink mt-2">
            {c.question}
          </p>
          <p className="font-serif text-[1.12rem] leading-relaxed text-ink mt-4 max-w-[62ch]">
            {c.purpose}
          </p>
          <div className="mt-6 border-l-[3px] border-[#D9412B] pl-4">
            <p className="font-bold text-[0.8rem] tracking-[0.12em] uppercase text-ink">
              Before you begin
            </p>
            <p className="font-serif text-[1.05rem] leading-relaxed text-muted-ink mt-1">
              {c.contentNote}
            </p>
          </div>
        </div>
        <aside className="bg-surface border border-line p-5 sm:p-6 self-start">
          <dl className="grid gap-3 text-[0.92rem]">
            {c.facts.map((f) => (
              <div key={f.k} className="grid grid-cols-[6rem_minmax(0,1fr)] gap-3">
                <dt className="text-muted-ink font-semibold">{f.k}</dt>
                <dd className="text-ink">{f.v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 pt-4 border-t border-line text-[0.85rem] text-muted-ink">
            <span className="inline-block bg-signal text-signal-ink font-bold text-[0.68rem] tracking-[0.12em] uppercase px-1.5 py-0.5 mr-1.5 align-[1px]">
              Prototype
            </span>
            {c.status}
          </p>
        </aside>
      </section>

      <section id="walk" className="lab mt-16" aria-label="The walk through the places">
        <div ref={room} className="lab-window">
          {open ? (
            <iframe
              src={CHERNOBYL_WALK}
              title="Chernobyl 1986, the 3D walk"
              allow="autoplay; fullscreen"
            />
          ) : (
            <>
              <img src={c.deck} alt="" width="1920" height="1080" loading="lazy" decoding="async" />
              <a href={CHERNOBYL_WALK} className="lab-pill is-full" onClick={enter}>
                <Footprints className="h-5 w-5" aria-hidden="true" /> Walk in
              </a>
            </>
          )}
        </div>
      </section>
      <section className="container-mw">
        <p className="mt-3 text-[0.98rem] leading-relaxed text-ink">
          The 3D loads as you go, about 70 MB if you see everything, so a phone does best on Wi-Fi.{" "}
          <a href={CHERNOBYL_WALK} className="font-semibold text-lake underline underline-offset-2">
            Open full screen
          </a>
        </p>
        <ul className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {c.steps.map((s) => (
            <li key={s.title} className="border-t-2 border-ink pt-3">
              <h2 className="masthead-serif text-[1.4rem] leading-tight text-ink">{s.title}</h2>
              <p className="font-serif text-[1.04rem] leading-relaxed text-muted-ink mt-1.5">
                {s.body}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-night text-white mt-16">
        <div className="container-mw py-12 sm:py-16">
          <FilmBlock
            f={c.film}
            eyebrow="The film"
            dark
            captions={CHERNOBYL_CAPTIONS}
            note="Made with AI: a computer-made reconstruction, not footage. The voice and sound are AI-generated."
          />
          <StillGrid items={c.stills} dark />
        </div>
      </section>

      <section className="container-mw mt-16 mb-6">
        <SectionTitle eyebrow="Our work, shown" title="What is real here, and what is not" />
        <div className="grid gap-10 md:grid-cols-2">
          <Points title="How this was made" items={c.howMade} />
          <Points title="Limits" items={c.limits} />
        </div>
        <div className="border-t border-line pt-6 mt-10">
          <h3 className="font-bold text-[0.8rem] tracking-[0.14em] uppercase text-muted-ink">
            Main sources
          </h3>
          <ul className="mt-2 grid gap-1 text-[0.95rem] text-ink sm:grid-cols-2">
            {c.sources.map((s) => (
              <li key={s.href}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className="text-lake hover:underline"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[0.9rem] text-muted-ink">
            Every record is linked inside the walk, under Menu, The records. Found an error?{" "}
            <Link to="/corrections" className="text-lake font-semibold hover:underline">
              Corrections
            </Link>{" "}
            ·{" "}
            <Link to="/standards" className="text-lake font-semibold hover:underline">
              Our standards
            </Link>
          </p>
        </div>
      </section>

      <section className="container-mw mb-16">
        <ShareBar url={`/immersive/${c.slug}`} title={c.title} campaign="immersive" />
      </section>
    </PageShell>
  );
}

function Points({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="masthead-serif text-[1.6rem] text-ink">{title}</h3>
      <ul className="font-serif text-[1.04rem] leading-relaxed list-disc pl-5 space-y-1.5 mt-3 text-ink">
        {items.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    </div>
  );
}
