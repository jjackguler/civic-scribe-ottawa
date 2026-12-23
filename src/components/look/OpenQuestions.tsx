/**
 * "We don't know yet": what the sources of our newest summaries leave open, each under a black
 * bar the reader can lift. The lines come from the summaries themselves ("unknown"), so the band
 * keeps itself fresh. Following one puts it at the top of the reader's front page.
 */
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { useLocale } from "@/lib/locale-context";
import { useOpenQuestions, type OpenQuestion } from "@/lib/newsroom";
import { buzz, useFollowed } from "@/lib/look-store";

export function FollowButton({ q }: { q: OpenQuestion }) {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const [list, update] = useFollowed();
  const on = list.some(x => x.id === q.id);
  return (
    <button
      type="button"
      className="lk-fol"
      aria-pressed={on}
      aria-label={`${fr ? "Suivre" : "Follow"}: ${q.text[locale]}`}
      onClick={() => { update(p => (on ? p.filter(x => x.id !== q.id) : [...p, { id: q.id, slug: q.slug[locale], locale, text: q.text[locale] }].slice(-12))); buzz(12); }}
    >
      {on ? (fr ? "Suivie" : "Following") : (fr ? "Suivre" : "Follow")}
    </button>
  );
}

function Bar({ width }: { width: number }) {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const [up, setUp] = useState(false);
  const words = fr ? "On ne le sait pas encore" : "We don't know yet";
  return (
    <button type="button" className={`lk-bar ${up ? "is-up" : ""}`} style={{ "--w": `${width}%` } as React.CSSProperties} onClick={() => { setUp(u => !u); buzz(10); }} aria-expanded={up} aria-label={up ? words : fr ? "Lever la bande noire" : "Lift the black bar"}>
      <span aria-hidden={!up}>{words}</span>
    </button>
  );
}

const WIDTHS = [62, 84, 54, 73];

export function OpenQuestionsBand({ initial }: { initial?: OpenQuestion[] | null }) {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const { data } = useOpenQuestions(initial);
  const list = data ?? [];
  if (list.length < 2) return null;
  return (
    <section className="lk-open lk-band" aria-labelledby="lk-open-h">
      <div className="lk-wrap">
        <div className="lk-head">
          <h2 id="lk-open-h" className="lk-h">{fr ? "On ne le sait pas encore" : "We don't know yet"}</h2>
          <p>{fr ? "Ce que les sources ne disent pas. Suivez une question et elle reste en haut de votre une." : "What the sources don't say. Follow a question and it stays at the top of your front page."}</p>
        </div>
        <ul className="lk-qs">
          {list.map((q, i) => (
            <li key={q.id}>
              <div>
                <h3 className="lk-h">{q.text[locale]}</h3>
                <Bar width={WIDTHS[i % WIDTHS.length]} />
                <Link to="/article/$slug" params={{ slug: q.slug[locale] }}>{fr ? "Ce qu'on sait jusqu'ici" : "What we know so far"}</Link>
              </div>
              <FollowButton q={q} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
