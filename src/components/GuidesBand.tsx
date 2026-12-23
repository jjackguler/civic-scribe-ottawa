import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { ZoneHead } from "@/components/PageShell";
import { useLocale } from "@/lib/locale-context";
import { HUBS } from "@/lib/hubs";

/**
 * Front-page band for the explainer guides: the evergreen pages people search for
 * ("what is a prompt", "Loi 25", ...). Newest first, as HUBS is ordered. Each card shows
 * the question the guide answers, its reading time and when it was last checked.
 */
export function GuidesBand({ className = "", limit = 6 }: { className?: string; limit?: number }) {
  const { locale, pick } = useLocale();
  const fr = locale === "fr";
  const guides = HUBS.slice(0, limit);
  if (guides.length === 0) return null;
  const checked = (iso: string) =>
    new Date(`${iso}T12:00:00`).toLocaleDateString(fr ? "fr-CA" : "en-CA", { day: "numeric", month: "short", year: "numeric" });
  return (
    <section className={className} aria-labelledby="guides-band">
      <ZoneHead
        id="guides-band"
        title={fr ? "L'IA, expliquée" : "AI, explained"}
        sub={fr ? "Des guides courts, avec schémas animés et sources officielles. Mis à jour chaque semaine." : "Short guides with animated diagrams and official sources. Updated every week."}
        action={
          <Link to="/guides" className="shrink-0 inline-flex items-center gap-1 text-[0.9rem] font-semibold text-lake hover:underline">
            {fr ? "Tous les guides" : "All guides"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        }
      />
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 list-none p-0 m-0">
        {guides.map((h, n) => (
          <li key={h.slug} className={`rise${n >= 3 ? " hidden sm:block" : ""}`} data-reveal="" style={{ "--delay": `${(n % 3) * 70}ms` } as React.CSSProperties}>
            <Link to="/guides/$slug" params={{ slug: h.slug }} className="lift group flex h-full flex-col border border-line bg-surface hover:border-ink">
              <span className="flex items-center justify-between gap-3 bg-night text-white px-4 py-2.5 text-[0.78rem] font-bold">
                <span className="text-signal">{fr ? "Guide" : "Guide"}</span>
                <span className="text-white/75 tabular-nums">{h.minutes} min</span>
              </span>
              <span className="flex flex-1 flex-col p-4">
                <span className="hl text-[1.25rem] leading-snug group-hover:underline decoration-1">{pick(h.title)}</span>
                <span className="mt-2 text-[0.93rem] text-muted-ink leading-relaxed line-clamp-3">{pick(h.description)}</span>
                <span className="mt-auto pt-3 meta">{fr ? "Vérifié le " : "Checked "}{checked(h.updated)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
