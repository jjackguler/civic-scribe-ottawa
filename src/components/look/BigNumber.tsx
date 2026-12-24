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

const PERSON = "M-3 -84.5L-3.2 -81.6C-9 -80 -13.4 -78.6 -14.4 -72.4L-18 -50.5C-18.4 -46.6 -18 -43.4 -15.6 -42.4C-13.6 -41.8 -12.9 -43 -12.7 -45L-10.6 -61L-12.4 -36.5L-10 -36L-9.8 -4C-9.9 -1.8 -14 -1.4 -14 .6L-3.4 .6L-1 -33L1.4 -33L5 .6L15.4 .6C15.4 -1.2 11.2 -1.8 11 -4L10.6 -36L13 -36.6L12.2 -44.6L17.6 -50.2C19.8 -52.4 19.8 -54.2 19.2 -56.6L14.8 -73C13.4 -78.8 9 -80 3.4 -81.6L3.2 -84.5ZM.4 -100.2C4.6 -100.6 7 -97.4 6.6 -92.6C6.2 -87.6 3.6 -83.4 .2 -83.4C-3.2 -83.4 -5.8 -87.4 -6.2 -92C-6.6 -97 -4 -100 .4 -100.2Z";

/** "72%" as a hundred people, so a share is something you can see. */
function Crowd({ n, label }: { n: number; label: string }) {
  return <div className="ed-crowd" role="img" aria-label={label}>{Array.from({ length: 100 }, (_, i) => <svg key={i} viewBox="-20 -101 41 103" className={i < n ? "is-in" : undefined}><path d={PERSON} /></svg>)}</div>;
}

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
          <p className="lk-line"><span className="sr-only">{f.before}{f.value} {f.unit}. </span>{f.line}</p>
          {f.unit === "%" && !f.before && /^\d{1,2}$/.test(f.value) && <Crowd n={+f.value} label={fr ? `${f.value} personnages sur 100 en couleur` : `${f.value} of 100 figures in colour`} />}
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
