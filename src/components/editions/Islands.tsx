/** React wrappers for the framework-free parts in src/editions: each loads its code only in the browser. */
import { useEffect, useRef, type RefObject } from "react";
import { useLocale } from "@/lib/locale-context";
import { localePath } from "@/lib/seo";
import type { NewsroomSummary } from "@/lib/newsroom-types";

const pathTo = (slug: string, locale: "en" | "fr") => localePath(`/article/${slug}`, locale);

/** Pens at the bottom of the screen: highlight, write by hand, leave a note. `again` redraws after the text changes. */
export function usePens(ref: RefObject<HTMLElement | null>, o: { id: string; title: string; select?: string; again?: unknown }) {
  const { locale } = useLocale();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let stop = () => {}, gone = false;
    void import("@/editions/pen").then(m => { if (!gone) stop = m.attachPen(el, { id: o.id, locale, title: o.title, select: o.select }); }).catch(() => { /* the page reads the same without pens */ });
    return () => { gone = true; stop(); };
  }, [o.id, o.title, o.select, o.again, locale]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** A crossword whose answers are words missing from the newest headlines. A new day is a new grid. */
export function DailyCrossword({ items }: { items: NewsroomSummary[] }) {
  const { locale } = useLocale();
  const ref = useRef<HTMLDivElement>(null);
  const key = items.map(s => s.id).join();
  useEffect(() => {
    const el = ref.current;
    if (!el || items.length < 5) return;
    let stop = () => {}, gone = false;
    void Promise.all([import("@/editions/crossword"), import("@/editions/crossword-ui")]).then(([make, ui]) => {
      if (gone) return;
      const day = items[0].createdAt.slice(0, 10);
      const cw = make.makeCrossword(day, items.slice(0, 24).map(s => ({ id: s.id, slug: s.slug[locale], headline: s[locale].headline })));
      stop = ui.mountCrossword(el, cw, { locale, href: slug => pathTo(slug, locale) });
    });
    return () => { gone = true; stop(); };
  }, [key, locale]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div ref={ref}><p>{items.length < 5 ? (locale === "fr" ? "La grille revient avec les prochaines nouvelles." : "The grid comes back with the next headlines.") : (locale === "fr" ? "La grille se prépare…" : "Setting the grid…")}</p></div>;
}

/** Draw something; it gets eyes and legs and walks across the headline. Nothing is sent anywhere. */
export function Funnies({ headline }: { headline: string }) {
  const { locale } = useLocale();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let stop = () => {}, gone = false;
    const fr = locale === "fr";
    const date = new Date().toLocaleDateString(fr ? "fr-CA" : "en-CA", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "America/Toronto" });
    void Promise.all([import("@/editions/funnies"), import("@/lib/young/doodle")]).then(([m, d]) => {
      if (gone) return;
      stop = m.mountFunnies(el, {
        locale, headline, date,
        brain: async () => ({ guess: d.guess, raster: d.raster, words: d.DOODLE_WORDS, samples: w => d.sampleDrawings(w as never) }),
        name: w => d.DOODLE_NAME[w as keyof typeof d.DOODLE_NAME]?.[locale] ?? w,
      });
    });
    return () => { gone = true; stop(); };
  }, [headline, locale]);
  return <div ref={ref}><p>{locale === "fr" ? "La feuille arrive…" : "Fetching some paper…"}</p></div>;
}
