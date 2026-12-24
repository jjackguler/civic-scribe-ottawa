/**
 * The front page: a stack of our newest summaries, one card at a time. Swipe right (or press
 * Keep) to put a story on the reader's Saved list, left (or Skip) to pass. The stack ends, and
 * says so. Cards already dealt stay away on the next visit, so coming back shows only what is
 * new. Everything is kept in this browser.
 */
import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale } from "@/lib/locale-context";
import { deskLabel, deskOfSummary } from "@/lib/desks";
import type { NewsroomSummary } from "@/lib/newsroom-types";
import type { Locale } from "@/lib/i18n";
import { readSaved, writeSaved } from "@/lib/mobile-store";
import { buzz, calm, useDealt } from "@/lib/look-store";
import type { TopicImage } from "@/lib/topic-images";
import { Photo, PhotoCredit, photoFor } from "./Photo";

const SIZE = 8;
const WORDS = {
  en: ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"],
  fr: ["Aucune", "Une", "Deux", "Trois", "Quatre", "Cinq", "Six", "Sept", "Huit"],
};
const COPY = {
  en: {
    title: (n: number) => (n === 1 ? "One story, then you're done" : `${WORDS.en[n]} stories, then you're done`),
    how: "Swipe right to keep a story, left to skip it. Or use the buttons.",
    left: (n: number) => (n === 1 ? "story left" : "stories left"),
    skip: "Skip", keep: "Keep", undo: "Go back one", again: "Deal them again",
    from: "Reported by",
    end: "You're up to date.",
    kept: "You kept these for later:", none: "You kept nothing. A clean desk.",
    saved: "Your saved stories", daily: "Now the Daily Three", all: "All summaries",
    label: "Today's stories",
  },
  fr: {
    title: (n: number) => (n === 1 ? "Une nouvelle, et c'est tout" : `${WORDS.fr[n]} nouvelles, et c'est tout`),
    how: "Glissez à droite pour garder une nouvelle, à gauche pour la passer. Ou utilisez les boutons.",
    left: (n: number) => (n === 1 ? "nouvelle restante" : "nouvelles restantes"),
    skip: "Passer", keep: "Garder", undo: "Revenir d'une carte", again: "Redistribuer les cartes",
    from: "D'après",
    end: "Vous êtes à jour.",
    kept: "Vous avez gardé pour plus tard :", none: "Vous n'avez rien gardé. Un bureau bien rangé.",
    saved: "Vos nouvelles enregistrées", daily: "Au tour des trois du jour", all: "Tous les résumés",
    label: "Les nouvelles du jour",
  },
} as const;

type Card = { s: NewsroomSummary; image: TopicImage };

const pathOf = (s: NewsroomSummary, locale: Locale) => `${locale === "fr" ? "/fr" : ""}/article/${s.slug[locale]}`;

function setSaved(s: NewsroomSummary, locale: Locale, on: boolean) {
  const path = pathOf(s, locale);
  const rest = readSaved().filter(x => x.path !== path);
  writeSaved(on ? [{ path, title: s[locale].headline, summary: s[locale].dek, source: s.outlets.join(", "), publishedAt: s.createdAt, savedAt: new Date().toISOString(), locale }, ...rest] : rest);
}

export function StoryStack({ items }: { items: NewsroomSummary[] }) {
  const { locale } = useLocale();
  const L = COPY[locale];
  const cards = useMemo<Card[]>(() => {
    const taken = new Set<string>();
    return items.slice(0, SIZE).map(s => ({ s, image: photoFor(s, taken) }));
  }, [items]);
  const [dealt, updateDealt, ready] = useDealt();
  // What happened during this visit, oldest first: it drives "Go back one" and the end card.
  const [log, setLog] = useState<{ id: string; keep: boolean }[]>([]);
  const left = cards.filter(c => !dealt.includes(c.s.id));
  const [start, setStart] = useState(cards.length);
  useEffect(() => { if (ready) setStart(cards.filter(c => !dealt.includes(c.s.id)).length); }, [ready, cards]); // eslint-disable-line react-hooks/exhaustive-deps

  const deal = (keep: boolean) => {
    const top = left[0];
    if (!top) return;
    updateDealt(p => [...p.filter(x => x !== top.s.id), top.s.id].slice(-200));
    if (keep) setSaved(top.s, locale, true);
    setLog(p => [...p, { id: top.s.id, keep }]);
    buzz(keep ? 18 : 8);
  };
  const undo = () => {
    const last = log[log.length - 1];
    if (!last) return;
    updateDealt(p => p.filter(x => x !== last.id));
    const card = cards.find(c => c.s.id === last.id);
    if (card && last.keep) setSaved(card.s, locale, false);
    setLog(p => p.slice(0, -1));
  };
  const again = () => {
    updateDealt(p => p.filter(x => !cards.some(c => c.s.id === x)));
    setLog([]);
    setStart(cards.length);
  };

  const topRef = useRef<{ leave: (keep: boolean) => void }>(null);
  const press = (keep: boolean) => topRef.current?.leave(keep);
  if (cards.length === 0) return null;
  const kept = log.filter(x => x.keep).map(x => cards.find(c => c.s.id === x.id)).filter((c): c is Card => !!c);

  return (
    <section className="lk-stk" aria-label={L.label}>
      <div className="lk-wrap">
        <div className="lk-side">
          <h2 className="lk-h">{start > 0 ? L.title(Math.min(start, SIZE)) : L.end}</h2>
          <p className="lk-how">{L.how}</p>
          <p className="lk-left" aria-live="polite"><b>{left.length}</b> {L.left(left.length)}</p>
          <div className="lk-ctl">
            {left.length > 0 && <button type="button" className="lk-btn" onClick={() => press(false)}>{L.skip}</button>}
            {left.length > 0 && <button type="button" className="lk-btn is-full" onClick={() => press(true)}>{L.keep}</button>}
            {log.length > 0 && <button type="button" className="lk-link" onClick={undo}>{L.undo}</button>}
          </div>
        </div>
        <div className="lk-deck">
          {left.length === 0 ? (
            <div className="lk-sc lk-end">
              <h3 className="lk-h">{L.end}</h3>
              <p>{kept.length ? L.kept : L.none}</p>
              {kept.length > 0 && (
                <ul>
                  {kept.map(c => (
                    <li key={c.s.id}>
                      <Link to="/article/$slug" params={{ slug: c.s.slug[locale] }}><Photo image={c.image} sizes="64px" /><span>{c.s[locale].headline}</span></Link>
                    </li>
                  ))}
                </ul>
              )}
              <p className="lk-ctl">
                <a className="lk-btn is-full" href="#daily">{L.daily}</a>
                {kept.length > 0 ? <Link className="lk-btn" to="/saved">{L.saved}</Link> : <Link className="lk-btn" to="/dispatch">{L.all}</Link>}
              </p>
              <button type="button" className="lk-link" onClick={again}>{L.again}</button>
            </div>
          ) : (
            left.slice(0, 3).map((c, i) => (
              <DeckCard key={c.s.id} card={c} depth={i} tone={cards.indexOf(c) % 3} eager={cards.indexOf(c) < 1} locale={locale} onLeave={deal} handle={i === 0 ? topRef : undefined} />
            )).reverse()
          )}
        </div>
      </div>
    </section>
  );
}

function DeckCard({ card, depth, tone, eager, locale, onLeave, handle }: {
  card: Card; depth: number; tone: number; eager: boolean; locale: Locale; onLeave: (keep: boolean) => void;
  handle?: React.RefObject<{ leave: (keep: boolean) => void } | null>;
}) {
  const L = COPY[locale];
  const { s, image } = card;
  const c = s[locale];
  const el = useRef<HTMLElement>(null);
  const drag = useRef<{ x: number; dx: number; moved: boolean; gone: boolean }>({ x: 0, dx: 0, moved: false, gone: false });
  const top = depth === 0;

  const tags = (dx: number) => {
    const node = el.current;
    if (!node) return;
    node.style.setProperty("--yes", String(Math.max(0, Math.min(1, dx / 110))));
    node.style.setProperty("--no", String(Math.max(0, Math.min(1, -dx / 110))));
  };
  const leave = (keep: boolean) => {
    const node = el.current;
    if (!node || drag.current.gone) return;
    drag.current.gone = true;
    tags(keep ? 110 : -110);
    if (calm() || !node.animate) return onLeave(keep);
    const from = node.style.transform || "none";
    const out = node.animate(
      [{ transform: from }, { transform: `translate(${keep ? 130 : -130}%, ${keep ? -6 : 8}%) rotate(${keep ? 16 : -16}deg)` }],
      { duration: 280, easing: "ease-in", fill: "forwards" },
    );
    out.onfinish = () => onLeave(keep);
    out.oncancel = () => onLeave(keep);
  };
  useEffect(() => {
    if (!handle) return;
    handle.current = { leave };
    return () => { handle.current = null; };
  });

  const on = top ? {
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => { if (e.button) return; drag.current = { x: e.clientX, dx: 0, moved: false, gone: drag.current.gone }; el.current?.setAttribute("data-down", ""); },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      const node = el.current, d = drag.current;
      if (!node || !node.hasAttribute("data-down") || d.gone) return;
      d.dx = e.clientX - d.x;
      if (!d.moved && Math.abs(d.dx) > 8) { d.moved = true; node.setPointerCapture?.(e.pointerId); node.classList.add("is-held"); }
      if (!d.moved) return;
      node.style.transform = `translate(${d.dx}px, ${Math.abs(d.dx) * 0.04}px) rotate(${d.dx / 26}deg)`;
      tags(d.dx);
    },
    onPointerUp: () => release(true),
    onPointerCancel: () => release(false),
    onClickCapture: (e: React.MouseEvent) => { if (drag.current.moved) { e.preventDefault(); e.stopPropagation(); drag.current.moved = false; } },
    onDragStart: (e: React.DragEvent) => e.preventDefault(),
  } : {};
  const release = (counts: boolean) => {
    const node = el.current;
    if (!node?.hasAttribute("data-down")) return;
    node.removeAttribute("data-down");
    node.classList.remove("is-held");
    const { dx, moved } = drag.current;
    if (counts && moved && Math.abs(dx) > 95) { leave(dx > 0); return; }
    node.style.transform = "";
    tags(0);
  };

  return (
    <article ref={el} className={`lk-sc is-${depth} tone-${tone}`} aria-hidden={top ? undefined : true} inert={top ? undefined : true} {...on}>
      <div className="lk-ph">
        <Photo image={image} eager={eager} sizes="(max-width: 900px) 94vw, 520px" />
        <b className="lk-tag is-yes" aria-hidden="true">{L.keep}</b>
        <b className="lk-tag is-no" aria-hidden="true">{L.skip}</b>
      </div>
      <div className="lk-tx">
        <p className="lk-k">{deskLabel(deskOfSummary(s), locale)} · <time dateTime={s.createdAt}>{new Date(s.createdAt).toLocaleDateString(locale === "fr" ? "fr-CA" : "en-CA", { month: "long", day: "numeric", timeZone: "America/Toronto" })}</time></p>
        <h3 className="lk-h"><Link to="/article/$slug" params={{ slug: s.slug[locale] }} draggable={false}>{c.headline}</Link></h3>
        <p className="lk-dek">{c.dek}</p>
        <p className="lk-from">{L.from} {s.outlets.slice(0, 2).join(", ")}{s.outlets.length > 2 ? ` +${s.outlets.length - 2}` : ""}</p>
        <PhotoCredit image={image} />
      </div>
    </article>
  );
}
