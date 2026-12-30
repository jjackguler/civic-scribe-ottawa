import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import type { Film, ImmersiveCase, Still } from "@/lib/immersive";

/** The parts every case page shares: the opening picture, section titles, a film with its small print, a row of stills. */
export function CaseHero({
  c,
  fr,
  children,
}: {
  c: Pick<ImmersiveCase, "hero" | "heroAlt" | "kicker" | "title" | "dek" | "dateline">;
  fr: boolean;
  children: ReactNode;
}) {
  return (
    <section className="relative bg-black text-white overflow-hidden">
      <img
        src={c.hero}
        alt={c.heroAlt}
        className="absolute inset-0 h-full w-full object-cover opacity-80"
        fetchPriority="high"
      />
      <div
        className="absolute inset-0 bg-[linear-gradient(90deg,rgba(6,16,18,0.94)_0%,rgba(6,16,18,0.78)_38%,rgba(6,16,18,0.15)_75%)]"
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[rgba(6,16,18,0.9)] to-transparent"
        aria-hidden="true"
      />
      <div className="relative container-mw pt-8 pb-14 sm:pt-10 sm:pb-20 min-h-[560px] sm:min-h-[640px] flex flex-col">
        <Link
          to="/immersive"
          className="inline-flex items-center gap-1.5 text-white/75 hover:text-white text-[0.9rem] font-semibold self-start"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Immersive Journalism
        </Link>
        <div className="mt-auto pt-6 max-w-[44rem]">
          <p className="text-brass font-bold text-[0.8rem] tracking-[0.22em] uppercase">
            {c.kicker}
          </p>
          <h1 className="masthead-serif text-[2.6rem] sm:text-[4.2rem] leading-[0.98] mt-3">
            {c.title}
          </h1>
          <div className="h-[3px] w-24 bg-[#D9412B] mt-5" aria-hidden="true" />
          <p className="font-serif text-[1.18rem] sm:text-[1.32rem] leading-relaxed text-white/90 mt-5">
            {c.dek}
          </p>
          <p className="text-white/60 text-[0.9rem] mt-3">
            {c.dateline}
            {fr ? " · Contenu en anglais" : ""}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">{children}</div>
        </div>
      </div>
    </section>
  );
}

export function SectionTitle({
  eyebrow,
  title,
  dek,
  dark,
}: {
  eyebrow: string;
  title: string;
  dek?: string;
  dark?: boolean;
}) {
  return (
    <div className="mb-6 max-w-3xl">
      <p
        className={`${dark ? "text-brass" : "text-brass-ink"} font-bold text-[0.78rem] tracking-[0.18em] uppercase`}
      >
        {eyebrow}
      </p>
      <h2
        className={`masthead-serif text-[1.9rem] sm:text-[2.3rem] leading-[1.05] mt-1.5 ${dark ? "text-white" : "text-ink"}`}
      >
        {title}
      </h2>
      {dek && (
        <p
          className={`font-serif text-[1.08rem] leading-relaxed mt-2 ${dark ? "text-white/75" : "text-muted-ink"}`}
        >
          {dek}
        </p>
      )}
    </div>
  );
}

export function FilmBlock({
  f,
  eyebrow,
  dark,
  note = "Reconstruction rendered in Unreal Engine 5. Not archival footage. No sound.",
  captions,
}: {
  f: Film;
  eyebrow: string;
  dark?: boolean;
  /** The small print under the film: how it was made, and what it is not. */
  note?: string;
  /** English captions, on this site: a track must come from the page's own address. */
  captions?: string;
}) {
  return (
    <div id={dark ? "film" : undefined} className="scroll-mt-24">
      <SectionTitle eyebrow={eyebrow} title={f.title} dark={dark} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] items-start">
        <video
          controls
          playsInline
          preload="metadata"
          poster={f.poster}
          className="w-full aspect-video bg-black rounded-sm"
        >
          <source src={f.src} type="video/mp4" />
          {captions && (
            <track kind="captions" src={captions} srcLang="en" label="English" default />
          )}
        </video>
        <div>
          <p
            className={`font-serif text-[1.04rem] leading-relaxed ${dark ? "text-white/80" : "text-muted-ink"}`}
          >
            {f.body}
          </p>
          <ul
            className={`mt-4 flex flex-wrap gap-2 text-[0.8rem] ${dark ? "text-white/70" : "text-muted-ink"}`}
          >
            {f.specs.map((s) => (
              <li
                key={s}
                className={`border px-2 py-0.5 ${dark ? "border-white/25" : "border-line"}`}
              >
                {s}
              </li>
            ))}
          </ul>
          <p className={`mt-4 text-[0.82rem] ${dark ? "text-white/55" : "text-muted-ink"}`}>
            {note}
          </p>
        </div>
      </div>
    </div>
  );
}

export function StillGrid({ items, dark }: { items: Still[]; dark?: boolean }) {
  return (
    <div className="mt-8 grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((s) => (
        <figure key={s.src} className="min-w-0">
          <div className="aspect-[16/10] overflow-hidden bg-black">
            <img src={s.src} alt={s.alt} loading="lazy" className="h-full w-full object-cover" />
          </div>
          <figcaption
            className={`mt-2 text-[0.88rem] leading-snug ${dark ? "text-white/70" : "text-muted-ink"}`}
          >
            <strong className={dark ? "text-white font-semibold" : "text-ink font-semibold"}>
              {s.title}.
            </strong>{" "}
            {s.caption}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
