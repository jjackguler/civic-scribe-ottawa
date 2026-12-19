import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { OriginalCard } from "./Originals";
import { useLocale } from "@/lib/locale-context";
import { caseNumber, isSirJack, originalPublishable, type Original } from "@/lib/originals-types";

/**
 * Front-page band for The Sir Jack Files (owner, 19 Dec 2026: "we had great videos, show the Sir Jack
 * Files too"). The newest vertical cases, newest first, each playable in place; renders nothing when
 * the manifest has none yet.
 */
export function SirJackBand({
  originals,
  className = "",
}: {
  originals: Original[];
  className?: string;
}) {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const cases = originals
    .filter((o) => isSirJack(o) && o.aspect !== "16:9" && originalPublishable(o))
    .sort(
      (a, b) =>
        b.publishedAt.localeCompare(a.publishedAt) || (caseNumber(b) ?? 0) - (caseNumber(a) ?? 0),
    )
    .slice(0, 4);
  if (cases.length === 0) return null;

  return (
    <section aria-labelledby="sir-jack-band" className={`bg-night text-white ${className}`}>
      <div className="container-mw py-10 sm:py-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-brass font-bold text-[0.78rem] tracking-[0.22em] uppercase">
              {fr ? "Une série originale d'AI Broadsheet" : "An AI Broadsheet original series"}
            </p>
            <h2
              id="sir-jack-band"
              className="masthead-serif text-[2.2rem] sm:text-[2.8rem] leading-[1] mt-2"
            >
              {fr ? "Les dossiers Sir Jack" : "The Sir Jack Files"}
            </h2>
            <p className="font-serif text-[1.05rem] text-white/75 mt-2 max-w-[52ch]">
              {fr
                ? "Un détective renard ouvre les affaires de l'IA de la semaine, en une minute, sources à l'appui."
                : "A fox detective opens the week's AI cases in about a minute, every one built from named sources."}
            </p>
          </div>
          <Link
            to="/sir-jack"
            className="inline-flex items-center gap-1.5 font-bold text-brass hover:underline underline-offset-4"
          >
            {fr ? "Toutes les affaires" : "All the cases"}{" "}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid gap-x-5 gap-y-8 grid-cols-2 lg:grid-cols-4">
          {cases.map((o) => (
            <OriginalCard key={o.id} o={o} />
          ))}
        </div>
      </div>
    </section>
  );
}
