/** The parts every section page is made of: the stage, headlines, a rail of films, one number. Drawn by src/editions/stage.ts, styled by src/stage.css. */
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useLocale } from "@/lib/locale-context";
import { headsHtml, mountRails, mountStage, railHtml, stageHtml, type Film, type Head, type Panel } from "@/editions/stage";

/** React writes innerHTML again for every new object, even with the same words in it, and that wipes the listeners. One object per text. */
const useMarkup = (html: string) => useMemo(() => ({ __html: html }), [html]);

/** `front`: under the tall name of the front page, so a little lower. */
export function Stage({ panels, title, front = false }: { panels: Panel[]; title: string; front?: boolean }) {
  const { locale } = useLocale(), ref = useRef<HTMLElement>(null);
  const html = panels.length ? stageHtml(panels, locale, title) : "", markup = useMarkup(html);
  // The markup holds everything the panels say, so it also tells when they have changed.
  useEffect(() => (ref.current && html ? mountStage(ref.current, panels, locale) : undefined), [html, locale]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!html) return null;
  return <section ref={ref} key={html.length} className={`ed sg-box${front ? " is-front" : ""}`} aria-label={title} dangerouslySetInnerHTML={markup} />;
}

/** Everything on a page that opens the player: `films` is the order a reader swipes through them. */
export function Films({ films, children }: { films: Film[]; children: ReactNode }) {
  const { locale } = useLocale(), ref = useRef<HTMLDivElement>(null), key = films.map(f => f.id).join();
  useEffect(() => (ref.current ? mountRails(ref.current, films, locale) : undefined), [key, locale]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div ref={ref}>{children}</div>;
}

export function Rail({ films, title, all, from = 0, id }: { films: Film[]; title: string; all?: { href: string; label: string } | null; from?: number; id?: string }) {
  const { locale } = useLocale(), markup = useMarkup(railHtml(films, locale, title, all, from));
  if (!films.length) return null;
  return <section id={id} className="ed rail" aria-label={title} dangerouslySetInnerHTML={markup} />;
}

/** Headlines, `first` of them; the rest wait behind one button. */
export function Heads({ rows, first = 8, step = 10 }: { rows: Head[]; first?: number; step?: number }) {
  const { locale } = useLocale(), [n, setN] = useState(first), markup = useMarkup(headsHtml(rows.slice(0, n), locale));
  if (!rows.length) return null;
  return (
    <>
      <ol className="hds" dangerouslySetInnerHTML={markup} />
      {rows.length > n && <button type="button" className="hds-m" onClick={() => setN(x => x + step)}>{locale === "fr" ? "Plus anciens" : "Older stories"}</button>}
    </>
  );
}

/** The name of the page and one line of small print. */
export function PageHead({ title, note, children }: { title: string; note?: ReactNode; children?: ReactNode }) {
  return <header className="pg-h"><h1>{title}</h1>{note && <p>{note}</p>}{children}</header>;
}
