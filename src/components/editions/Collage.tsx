/** A moving collage as a band of the page (src/editions/collage.ts), with a line, a few ways in and its small credit. */
import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { mountCollages, SCENES, sceneHtml, type Extra, type SectionScene } from "@/editions/collage";
import { useLocale } from "@/lib/locale-context";
import type { Bi } from "@/lib/i18n";
import { LEDGER } from "@/lib/ledger";

type Door = { to: string; hash?: string; label: Bi };
type Band = { title: Bi; line: Bi; doors: Door[] };
export const BANDS: Partial<Record<SectionScene, Band>> = {
  immersive: {
    title: { en: "Immersive Journalism", fr: "Journalisme immersif" },
    line: { en: "Some stories have to be walked through. We rebuild the place, put you in it, and show the record behind every step.", fr: "Certaines histoires se parcourent à pied. Nous reconstituons le lieu, nous vous y faisons entrer et nous montrons le document derrière chaque pas." },
    doors: [
      { to: "/immersive/titanic-1912", label: { en: "Titanic, 14 April 1912", fr: "Titanic, 14 avril 1912" } },
      { to: "/immersive/challenger-1986", label: { en: "Challenger, 28 January 1986", fr: "Challenger, 28 janvier 1986" } },
      { to: "/immersive", label: { en: "Fly into today's stories", fr: "Entrez dans les nouvelles du jour" } },
    ],
  },
  desk: {
    title: { en: "Open Desk", fr: "Open Desk" },
    line: { en: "We don't ask you to trust us. Four questions go with every important claim, and you can read the answers.", fr: "Nous ne vous demandons pas de nous croire. Quatre questions suivent chaque affirmation importante, et vous pouvez lire les réponses." },
    doors: [
      { to: "/standards", label: { en: "See the desk at work", fr: "Voir le pupitre à l'œuvre" } },
      ...(LEDGER.length ? [{ to: "/ledger", label: { en: "The ledger of claims", fr: "Le registre des affirmations" } }] : [{ to: "/reality-check", label: { en: "The claims we checked", fr: "Les affirmations vérifiées" } }]),
      { to: "/corrections", label: { en: "What we got wrong", fr: "Ce que nous avons corrigé" } },
    ],
  },
  lab: {
    title: { en: "Lab", fr: "Labo" },
    line: { en: "Here you don't read about AI, you try it. Train a small machine, look inside it, break it.", fr: "Ici, on ne lit pas sur l'IA, on l'essaie. Entraînez une petite machine, regardez dedans, cassez-la." },
    doors: [
      { to: "/labs", label: { en: "Open the lab", fr: "Ouvrir le labo" } },
      { to: "/labs/young", label: { en: "Young Lab, for school age", fr: "Labo jeunesse" } },
      { to: "/back-page", label: { en: "Crossword and cartoon", fr: "Mots croisés et dessin" } },
    ],
  },
};

/** The scene alone. */
export function Scene({ id, extra, className = "", children }: { id: SectionScene; extra?: Extra; className?: string; children?: ReactNode }) {
  const { locale } = useLocale(), ref = useRef<HTMLDivElement>(null), html = sceneHtml(id, locale, extra), markup = useMemo(() => ({ __html: html }), [html]);
  useEffect(() => (ref.current ? mountCollages(ref.current) : undefined), [html]);
  return <div className={`kb-s ${className}`}><div ref={ref} dangerouslySetInnerHTML={markup} />{children}</div>;
}

/** `low`: a shorter scene at the head of a page that says the rest itself; then no doors. */
export function CollageBand({ id, extra, low = false }: { id: SectionScene; extra?: Extra; low?: boolean }) {
  const { locale } = useLocale(), band = BANDS[id], credit = SCENES[id].credit?.[locale];
  return (
    <section className={`ed kb is-${id}${low ? " is-low" : ""}`} aria-label={band?.title[locale]}>
      <Scene id={id} extra={extra} />
      {!low && band && (
        <div className="w kb-f">
          <div><h2 className="sr-only">{band.title[locale]}</h2><p>{band.line[locale]}</p></div>
          <ul>{band.doors.map(d => <li key={d.to}><Link to={d.to as never} hash={d.hash}>{d.label[locale]}</Link></li>)}</ul>
        </div>
      )}
      {credit && <p className="w kb-c">{credit}</p>}
    </section>
  );
}
