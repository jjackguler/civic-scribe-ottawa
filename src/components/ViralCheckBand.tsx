import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { REALITY_CHECK, STAMP_SHORT } from "@/lib/reality-check";
import { useLocale } from "@/lib/locale-context";

/** Front page: the three newest signed Viral Check entries. Renders nothing until one is signed. */
export function ViralCheckBand({ className = "" }: { className?: string }) {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const items = REALITY_CHECK.slice(0, 3);
  if (items.length === 0) return null;
  return (
    <section className={className} aria-labelledby="viral-check-title">
      <div className="border-t-[3px] border-ink pt-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">{fr ? "Vérification virale" : "Viral check"}</p>
          <h2 id="viral-check-title" className="hl text-[1.9rem] leading-tight mt-1">{fr ? "Ce qui circule, vérifié" : "What's going around, checked"}</h2>
        </div>
        <Link to="/reality-check" className="inline-flex items-center gap-1 font-semibold text-[0.9rem] text-lake hover:underline">
          {fr ? "Toutes les vérifications" : "All checks"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
      <ul className="mt-4 grid sm:grid-cols-3 sm:divide-x divide-line border-t border-line">
        {items.map(e => (
          <li key={e.id} className="py-4 sm:px-5 first:sm:pl-0 border-b border-line sm:border-b-0">
            <Link to="/reality-check" hash={e.id} className="group block">
              <span className="inline-block border-2 border-live text-live font-bold text-[0.72rem] uppercase tracking-[0.08em] px-2 py-0.5">
                {(e.stamp ?? STAMP_SHORT[e.status])[locale]}
              </span>
              <span className="block hl text-[1.2rem] leading-snug mt-2 group-hover:underline">{e.title[locale]}</span>
              <span className="block text-[0.9rem] text-muted-ink mt-1 leading-snug line-clamp-2">{e.claim[locale]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
