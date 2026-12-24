/**
 * The Daily Three: the first three questions of the day's quiz (quiz.server.ts makes a new set
 * every morning), played right on the front page, with a stamp for each day of the week.
 * Answers are shared with /quiz, which carries on with the last two. Browser only, no account.
 */
import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/lib/locale-context";
import { quizDay, type DailyQuiz } from "@/lib/youth-core";
import { useDailyQuiz, useQuizLocal } from "@/lib/youth";
import { buzz, useThreeDays, weekOf } from "@/lib/look-store";

const N = 3;
const COPY = {
  en: {
    name: "The Daily Three", of: "of 3", right: "You got it.", wrong: "Not this time.", answer: "The answer:",
    next: "Next question", stamp: "Get today's stamp", read: "Read the story", done: (n: number) => `${n} of 3 done`,
    lines: ["Tomorrow's another edition.", "One for the notebook.", "Sharp. The desk could use you.", "All three. Sir Jack would like a word."],
    week: "Your stamps this week. They stay on this device, no account.", more: "Two more on the quiz page", tomorrow: "Three new ones tomorrow.", days: "MTWTFSS",
  },
  fr: {
    name: "Les trois du jour", of: "sur 3", right: "C'est ça.", wrong: "Pas cette fois.", answer: "La réponse :",
    next: "Question suivante", stamp: "Obtenir le tampon du jour", read: "Lire la nouvelle", done: (n: number) => `${n} sur 3 terminées`,
    lines: ["Demain, une autre édition.", "Une pour le carnet.", "Bien vu. On vous prendrait à la rédaction.", "Les trois. Sir Jack voudrait vous parler."],
    week: "Vos tampons de la semaine. Ils restent sur cet appareil, sans compte.", more: "Deux autres sur la page du quiz", tomorrow: "Trois nouvelles demain.", days: "LMMJVSD",
  },
} as const;

export function DailyThree({ initial }: { initial?: DailyQuiz | null }) {
  const { locale } = useLocale();
  const L = COPY[locale];
  const { data: quiz } = useDailyQuiz(initial);
  const { days, save, ready } = useQuizLocal();
  const [stamps, setStamps] = useThreeDays();
  const [pos, setPos] = useState<number | null>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const qs = quiz?.[locale] ?? [];
  const qids = qs.map(q => q.id);
  const stored = quiz ? days[quiz.day] : undefined;
  const same = !!stored && stored.qids.join("|") === qids.join("|");
  const answers = same ? stored.answers : qs.map(() => null as number | null);
  const answered = answers.slice(0, N).filter(a => a != null).length;

  useEffect(() => {
    if (!ready || pos !== null || !qs.length) return;
    const first = answers.slice(0, N).findIndex(a => a == null);
    setPos(first < 0 ? N : first);
  }, [ready, qs.length]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!quiz || qs.length < N) return null;
  const at = pos ?? 0;
  const q = qs[Math.min(at, N - 1)];
  const picked = answers[Math.min(at, N - 1)];

  const choose = (k: number) => {
    if (picked != null) return;
    const next = answers.map((a, i) => (i === at ? k : a));
    const done = next.every(a => a != null);
    save(quiz.day, { qids, answers: next, done, score: done ? qs.reduce((n, x, i) => n + (next[i] === x.answer ? 1 : 0), 0) : undefined, total: qs.length });
    if (next.slice(0, N).every(a => a != null)) setStamps(p => (p.includes(quiz.day) ? p : [...p, quiz.day].slice(-60)));
    buzz(k === q.answer ? 25 : 10);
    requestAnimationFrame(() => nextRef.current?.focus({ preventScroll: true }));
  };

  const top = (
    <div className="lk-top">
      <h2 id="lk-daily-h" className="lk-h">{L.name}</h2>
      <span className="lk-dots" role="img" aria-label={L.done(answered)}>{[0, 1, 2].map(i => <i key={i} className={i < answered ? "is-on" : ""} />)}</span>
    </div>
  );

  if (at >= N) {
    const hits = qs.slice(0, N).reduce((n, x, i) => n + (answers[i] === x.answer ? 1 : 0), 0);
    const today = quizDay();
    return (
      <section id="daily" className="lk-daily" aria-labelledby="lk-daily-h">
        {top}
        <p className="lk-big">{hits}<small>{L.of}</small></p>
        <h3 className="lk-h">{L.lines[hits]}</h3>
        <p>{L.week}</p>
        <ul className="lk-week">
          {weekOf(today).map((d, i) => (
            <li key={d} className={`${stamps.includes(d) ? "is-done" : ""} ${d === today ? "is-now" : ""}`}><i aria-hidden="true">{stamps.includes(d) ? "b" : ""}</i>{L.days[i]}</li>
          ))}
        </ul>
        <p className="lk-ctl"><Link className="lk-btn" to="/quiz">{L.more}</Link></p>
        <p><b>{L.tomorrow}</b></p>
      </section>
    );
  }

  return (
    <section id="daily" className="lk-daily" aria-labelledby="lk-daily-h">
      {top}
      <h3 className="lk-h">{q.prompt}</h3>
      {q.quote && <blockquote lang={q.quoteLang} className="lk-quote">{q.quote}</blockquote>}
      <ul className="lk-opts">
        {q.options.map((o, k) => {
          const tone = picked == null ? "" : k === q.answer ? "is-right" : k === picked ? "is-miss" : "is-rest";
          return <li key={k}><button type="button" className={`lk-opt ${tone}`} disabled={picked != null} onClick={() => choose(k)}>{o}</button></li>;
        })}
      </ul>
      {picked != null && (
        <div className="lk-why" role="status">
          <b>{picked === q.answer ? L.right : L.wrong}</b>
          <p>{picked !== q.answer && <>{L.answer} {q.options[q.answer]}. </>}{q.explain}{" "}
            {q.link.to === "/dispatch/$id" ? <Link to="/dispatch/$id" params={{ id: q.link.id }}>{L.read}</Link> : <Link to="/story/$id" params={{ id: q.link.id }}>{L.read}</Link>}
          </p>
          <button ref={nextRef} type="button" className="lk-btn is-full" onClick={() => setPos(at + 1)}>{at + 1 < N ? L.next : L.stamp}</button>
        </div>
      )}
    </section>
  );
}
