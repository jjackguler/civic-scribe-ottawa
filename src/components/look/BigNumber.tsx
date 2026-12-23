/**
 * One number as big as the page, on black, between two sections. The numbers are the cover
 * numbers of our newest summaries (the design desk picks them from the reporting), each with
 * its line, its outlet and its story. Hidden when no recent cover has a number.
 */
import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale } from "@/lib/locale-context";
import type { NewsroomSummary } from "@/lib/newsroom-types";
import type { Locale } from "@/lib/i18n";
import { buzz, calm } from "@/lib/look-store";

export type Figure = { id: string; slug: string; before: string; value: string; unit: string; line: string; headline: string; outlet: string };

/** "456 m" → 456 and "m"; "$700M" → $, 700, M. Null for words and version numbers like "GPT-6.3". */
export function figureOf(s: Pick<NewsroomSummary, "id" | "slug" | "cover" | "outlets" | "en" | "fr">, locale: Locale): Figure | null {
  const c = s.cover?.[locale];
  const m = c?.big?.trim().match(/^([-−+~<>≈$€£]{0,2})(\d[\d.,\u00a0\u202f ]*\d|\d)\s*([^\d\s]{0,3}(?:\s?\$)?)$/u);
  if (!c || !m || !c.small) return null;
  return { id: s.id, slug: s.slug[locale], before: m[1], value: m[2], unit: m[3].trim(), line: c.small, headline: s[locale].headline, outlet: s.outlets[0] ?? "" };
}

export function BigNumber({ items }: { items: NewsroomSummary[] }) {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const figures = useMemo(() => items.map(s => figureOf(s, locale)).filter((f): f is Figure => !!f).slice(0, 6), [items, locale]);
  const [i, setI] = useState(0);
  const box = useRef<HTMLElement>(null);
  const [roll, setRoll] = useState<string | null>(null);
  const f = figures[i % Math.max(1, figures.length)];

  // Count up once when the band is first seen, and on "Another number". Whole numbers only.
  const play = (value: string) => {
    if (calm() || !/^\d+$/.test(value) || +value < 3) { setRoll(null); return; }
    const to = +value, t0 = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - t0) / 700));
      setRoll(p < 1 ? String(Math.round(to * (1 - (1 - p) ** 3))) : null);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const first = f?.value;
  useEffect(() => {
    const el = box.current;
    if (!el || !first || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); play(first); } }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!f) return null;
  const n = f.before.length + f.value.length + f.unit.length * 0.4;
  return (
    <section ref={box} className="lk-numb" aria-label={fr ? "Le chiffre" : "The number"}>
      <div className="lk-wrap">
        <p className="lk-huge" aria-hidden="true" style={{ "--n": n } as React.CSSProperties}>{f.before}<span>{roll ?? f.value}</span>{f.unit && <small>{f.unit}</small>}</p>
        <div aria-live="polite">
          <p><span className="sr-only">{f.before}{f.value} {f.unit}. </span>{f.line}</p>
          <p className="lk-num-h">{f.headline}</p>
          {f.outlet && <p className="lk-num-o">{fr ? "D'après" : "Reported by"} {f.outlet}</p>}
          <p className="lk-ctl">
            <Link className="lk-btn is-full" to="/article/$slug" params={{ slug: f.slug }}>{fr ? "Lire la nouvelle" : "Read the story"}</Link>
            {figures.length > 1 && <button type="button" className="lk-btn" onClick={() => { const next = (i + 1) % figures.length; setI(next); play(figures[next].value); buzz(8); }}>{fr ? "Un autre chiffre" : "Another number"}</button>}
          </p>
        </div>
      </div>
    </section>
  );
}
