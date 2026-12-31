/** The parts every section page is made of: the stage, headlines, a rail of films, one number. Drawn by src/editions/stage.ts, styled by src/stage.css. */
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useLocale } from "@/lib/locale-context";
import { firstLetter, sheetHtml, type Sheet as SheetData } from "@/editions/sheet";
import { mountCollages } from "@/editions/collage";
import { headsHtml, mountRails, mountStage, railHtml, stageHtml, type Film, type Head, type Panel } from "@/editions/stage";

/** React writes innerHTML again for every new object, even with the same words in it, and that wipes the listeners. One object per text. */
const useMarkup = (html: string) => useMemo(() => ({ __html: html }), [html]);

/** `front`: under the tall name of the front page, so a little lower. */
export function Stage({ panels, title, front = false }: { panels: Panel[]; title: string; front?: boolean }) {
  const { locale } = useLocale(), ref = useRef<HTMLElement>(null);
  const html = panels.length ? stageHtml(panels, locale, title) : "", markup = useMarkup(html);
  // The markup holds everything the panels say, so it also tells when they have changed.
  useEffect(() => {
    if (!ref.current || !html) return;
    const stage = mountStage(ref.current, panels, locale), art = mountCollages(ref.current);
    return () => { stage(); art(); };
  }, [html, locale]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!html) return null;
  return <section ref={ref} key={html.length} className={`ed sg-box${front ? " is-front" : ""}`} aria-label={title} dangerouslySetInnerHTML={markup} />;
}

/** Everything on a page that opens the player: `films` is the order a reader swipes through them. */
export function Films({ films, children }: { films: Film[]; children: ReactNode }) {
  const { locale } = useLocale(), ref = useRef<HTMLDivElement>(null), key = films.map(f => f.id).join();
  useEffect(() => (ref.current ? mountRails(ref.current, films, locale) : undefined), [key, locale]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div ref={ref}>{children}</div>;
}

export function Rail({ films, title, all, from = 0, id, wall = false }: { wall?: boolean; films: Film[]; title: string; all?: { href: string; label: string } | null; from?: number; id?: string }) {
  const { locale } = useLocale(), markup = useMarkup(railHtml(films, locale, title, all, from));
  if (!films.length) return null;
  return <section id={id} className={`ed rail${wall ? " is-wall" : ""}`} aria-label={title} dangerouslySetInnerHTML={markup} />;
}

/** The pages of the paper, numbered in the order of the section bar; the pages inside a section come after them. */
export const PAGES = [
  { to: "/", en: "Front page", fr: "La une" }, { to: "/news", en: "News", fr: "Actualités" }, { to: "/canada", en: "Canada", fr: "Canada" }, { to: "/reality-check", en: "Checked", fr: "Vérifié" },
  { to: "/ideas", en: "Ideas", fr: "Idées" }, { to: "/labs", en: "Lab", fr: "Labo" }, { to: "/immersive", en: "Immersive Journalism", fr: "Journalisme immersif" }, { to: "/standards", en: "Open Desk", fr: "Open Desk" }, { to: "/originals", en: "Watch", fr: "Vidéos" },
  { to: "/week", en: "The week", fr: "La semaine" }, { to: "/funding", en: "Funding", fr: "Financement" }, { to: "/government", en: "Government", fr: "Gouvernement" },
] as const;
type PagePath = (typeof PAGES)[number]["to"];

/** The head of a page: its name, its sections and its number. */
export function Folio({ title, page, note, quiet = false, children }: { title: string; /** The page opens with its name in a collage: here it is only read aloud. */ quiet?: boolean; page?: PagePath; note?: ReactNode; children?: ReactNode }) {
  const n = PAGES.findIndex(p => p.to === page) + 1;
  return (
    <header className={`ed fo${quiet ? " is-quiet" : ""}`}><div className="w">
      <h1 className={quiet ? "sr-only" : undefined}>{title}</h1>{children}
      {note && <p className="fo-n">{note}</p>}
      {n > 0 && <b className="fo-d" aria-hidden="true">{n}</b>}
    </div></header>
  );
}

/** One composed page (src/editions/sheet.ts). */
export function Sheet({ sheet }: { sheet: SheetData | null }) {
  const { locale } = useLocale(), markup = useMarkup(sheet ? sheetHtml(sheet, locale) : "");
  return sheet && <div className="ed sh-box"><div className="sh" dangerouslySetInnerHTML={markup} /></div>;
}
/** A paragraph with a first letter over three lines. */
export function FirstLetter({ text }: { text: string }) {
  const markup = useMarkup(firstLetter(text).replace(/^<p[^>]*>|<\/p>$/g, ""));
  return <p className="sh-d" dangerouslySetInnerHTML={markup} />;
}

/** The foot of a page: the ones before and after it. */
export function Turn({ page }: { page: PagePath }) {
  const { locale } = useLocale(), fr = locale === "fr", i = PAGES.findIndex(p => p.to === page);
  const side = (k: number, cls: string, word: string) => (PAGES[k] ? <Link to={PAGES[k].to} className={cls}><b aria-hidden="true">{k + 1}</b><span><small>{word}</small>{PAGES[k][locale]}</span></Link> : <i />);
  return <nav className="ed tu" aria-label={fr ? "Tourner la page" : "Turn the page"}><div className="w">{side(i - 1, "is-back", fr ? "Page précédente" : "Previous page")}{side(i + 1, "is-on", fr ? "Page suivante" : "Next page")}</div></nav>;
}

/** Headlines, `first` of them; the rest wait behind one button. */
export function Heads({ rows, first = 8, step = 10 }: { rows: Head[]; first?: number; step?: number }) {
  const { locale } = useLocale(), [n, setN] = useState(first), markup = useMarkup(headsHtml(rows.slice(0, n), locale));
  if (!rows.length) return null;
  return (
    <>
      {n > 0 && <ol className="hds" dangerouslySetInnerHTML={markup} />}
      {rows.length > n && <button type="button" className="hds-m" onClick={() => setN(x => x + step)}>{locale === "fr" ? "Plus anciens" : "Older stories"}</button>}
    </>
  );
}
