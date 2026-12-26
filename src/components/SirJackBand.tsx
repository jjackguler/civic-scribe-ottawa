import { Link } from "@tanstack/react-router";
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
    .slice(0, 2);
  if (cases.length === 0) return null;

  return (
    <section aria-labelledby="sir-jack-band" className={`lk-jack lk-band ${className}`}>
      <div className="lk-wrap">
        <div className="lk-say">
          <h2 id="sir-jack-band" className="lk-h">
            {fr ? "Les dossiers Sir Jack" : "The Sir Jack Files"}
          </h2>
          <p>
            {fr
              ? "Une histoire d'IA, un renard méfiant, environ une minute. Chaque affaire nomme ses sources."
              : "One AI story, one suspicious fox, about a minute. Every case names its sources."}
          </p>
          <p>
            <Link to="/sir-jack" className="lk-btn">
              {fr ? "Toutes les affaires" : "All the cases"}
            </Link>
          </p>
        </div>
        {cases.map((o) => (
          <div key={o.id} className="lk-case">
            <OriginalCard o={o} />
          </div>
        ))}
      </div>
    </section>
  );
}
