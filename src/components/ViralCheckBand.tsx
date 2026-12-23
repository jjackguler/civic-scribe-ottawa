import { Link } from "@tanstack/react-router";
import { REALITY_CHECK, STAMP_SHORT } from "@/lib/reality-check";
import { useLocale } from "@/lib/locale-context";

/** Front page: the three newest signed Viral Check entries. Renders nothing until one is signed. */
export function ViralCheckBand({ className = "" }: { className?: string }) {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const items = REALITY_CHECK.slice(0, 3);
  if (items.length === 0) return null;
  return (
    <section className={`lk-vir lk-band ${className}`} aria-labelledby="viral-check-title">
      <div className="lk-wrap">
        <div className="lk-head">
          <h2 id="viral-check-title" className="lk-h">{fr ? "Vu passer?" : "Seen it go viral?"}</h2>
          <p>
            {fr ? "On vérifie l'affirmation, jamais la personne qui l'a partagée." : "We check the claim, never the person who shared it."}{" "}
            <Link to="/reality-check">{fr ? "Toutes les vérifications" : "All checks"}</Link>
          </p>
        </div>
        <ul className="lk-vs">
          {items.map(e => (
            <li key={e.id}>
              <Link to="/reality-check" hash={e.id}>
                <span className={`lk-stamp ${e.status === "refuted" ? "is-false" : ""}`}>{(e.stamp ?? STAMP_SHORT[e.status])[locale]}</span>
                <h3 className="lk-h">{e.title[locale]}</h3>
                <p className="line-clamp-4">{e.claim[locale]}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
