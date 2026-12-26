/**
 * What the reader left on the front page: things learned this week, questions they follow and
 * the lines they marked on story pages. Renders nothing for a first visit. Browser only.
 */
import { Link } from "@tanstack/react-router";
import { useLocale } from "@/lib/locale-context";
import { quizDay } from "@/lib/youth-core";
import { useClippings, useFollowed, useLearned, weekOf } from "@/lib/look-store";

export function YourPage() {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const [clips, setClips] = useClippings();
  const [followed, setFollowed] = useFollowed();
  const [learned, , ready] = useLearned();
  if (!ready) return null;
  const week = weekOf(quizDay());
  const n = week.reduce((sum, d) => sum + (learned[d]?.length ?? 0), 0);
  const mine = followed.filter(q => q.locale === locale);
  const cuts = clips.filter(c => c.locale === locale).slice(-6).reverse();
  if (!n && !mine.length && !cuts.length) return null;
  return (
    <section className="lk-wrap lk-mine" aria-label={fr ? "Votre une" : "Your front page"}>
      {n > 0 && <p><b>{fr ? `${n} ${n === 1 ? "chose apprise" : "choses apprises"}` : `${n} new ${n === 1 ? "thing" : "things"}`}</b> {fr ? "cette semaine." : "learned this week."}</p>}
      {mine.length > 0 && (
        <div className="lk-mine-q">
          <b>{fr ? "Vous suivez :" : "You follow:"}</b>
          <ul>
            {mine.map(q => (
              <li key={q.id}>
                <Link to="/article/$slug" params={{ slug: q.slug }}>{q.text}</Link>
                <button type="button" onClick={() => setFollowed(p => p.filter(x => x.id !== q.id))} aria-label={`${fr ? "Ne plus suivre" : "Stop following"}: ${q.text}`}>×</button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {cuts.length > 0 && (
        <div className="lk-clips">
          <h2 className="lk-h">{fr ? "Vos coupures" : "Your clippings"}</h2>
          <ul>
            {cuts.map(c => (
              <li key={`${c.article}${c.text}`}>
                <Link to="/article/$slug" params={{ slug: c.slug }}><mark>{c.text}</mark><span>{c.title}</span></Link>
                <button type="button" onClick={() => setClips(p => p.filter(x => !(x.article === c.article && x.text === c.text)))}>{fr ? "Jeter" : "Toss"}</button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
