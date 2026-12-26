/**
 * "In 30 seconds" on a newsroom summary: three lines the reader can mark with a pen (they
 * become clippings on the front page), then "Did you know this?", which feeds the count of
 * things learned this week. Browser only.
 */
import { useLocale } from "@/lib/locale-context";
import { quizDay } from "@/lib/youth-core";
import { buzz, useClippings, useKnew, useLearned } from "@/lib/look-store";

export function ThirtySecondsPen({ id, slug, title, lines }: { id: string; slug: string; title: string; lines: string[] }) {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const [clips, setClips] = useClippings();
  const [knew, setKnew] = useKnew();
  const [learned, setLearned] = useLearned();
  const isNew = Object.values(learned).some(l => l.includes(id));
  const said = isNew ? "new" : knew.includes(id) ? "knew" : null;

  const answer = (v: "new" | "knew") => {
    const day = quizDay();
    setLearned(p => {
      const next = Object.fromEntries(Object.entries(p).map(([d, l]) => [d, l.filter(x => x !== id)]).filter(([, l]) => (l as string[]).length).slice(-30)) as Record<string, string[]>;
      if (v === "new") next[day] = [...(next[day] ?? []), id];
      return next;
    });
    setKnew(p => (v === "knew" ? [...p.filter(x => x !== id), id].slice(-200) : p.filter(x => x !== id)));
    buzz(15);
  };
  return (
    <section className="lk-thirty" aria-labelledby="lk-30-h">
      <h2 id="lk-30-h" className="lk-h">{fr ? "En 30 secondes" : "In 30 seconds"}</h2>
      <ul>
        {lines.map(text => {
          const on = clips.some(c => c.article === id && c.text === text);
          return (
            <li key={text}>
              <button type="button" className="lk-pen" aria-pressed={on} onClick={() => { setClips(p => (on ? p.filter(c => !(c.article === id && c.text === text)) : [...p, { article: id, slug, locale, text, title }].slice(-40))); buzz(8); }}>
                <span>{text}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="lk-hint">{fr ? "Touchez une ligne pour la surligner. Elle rejoint vos coupures à la une." : "Tap a line to mark it. It goes to your clippings on the front page."}</p>
      <div className="lk-knew" role="group" aria-label={fr ? "Le saviez-vous?" : "Did you know this?"}>
        <b>{fr ? "Le saviez-vous?" : "Did you know this?"}</b>
        <button type="button" className="lk-fol" aria-pressed={said === "knew"} onClick={() => answer("knew")}>{fr ? "Je le savais" : "Knew it"}</button>
        <button type="button" className="lk-fol" aria-pressed={said === "new"} onClick={() => answer("new")}>{fr ? "Nouveau pour moi" : "News to me"}</button>
      </div>
    </section>
  );
}
