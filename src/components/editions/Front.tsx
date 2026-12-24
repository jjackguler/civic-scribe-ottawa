/** The front page of the editions design: the lead with its picture, the book box, the desks and the doors to other pages. */
import { Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { useLocale } from "@/lib/locale-context";
import { COVER_ART, type Lead } from "@/lib/cover-art";
import { CAVE } from "@/lib/new-cave";
import { BYLINE, TOPIC_KICKER, type LeadText, type NewsroomSummary, type OpenQuestion } from "@/lib/newsroom";
import { deskLabel, deskOfSummary } from "@/lib/desks";
import { REALITY_CHECK, STAMP_SHORT } from "@/lib/reality-check";
import { ledgerDate } from "@/lib/ledger";
import { Photo, PhotoCredit, photoFor } from "@/components/look/Photo";
import { DailyThree } from "@/components/look/DailyThree";
import { OpenQuestionsList } from "@/components/look/OpenQuestions";
import { figureOf } from "@/components/look/BigNumber";
import type { DailyQuiz } from "@/lib/youth-core";
import { placesIn } from "@/lib/places";

/** The first letter hangs over three lines. */
function First({ text }: { text: string }) {
  const m = text.match(/^(["“«]?\s?\p{L})([\s\S]*)$/u);
  return m ? <p><span className="dc" aria-hidden="true">{m[1]}</span><span className="sr-only">{m[1]}</span>{m[2]}</p> : <p>{text}</p>;
}

export function FrontLead({ lead, text }: { lead: Lead; text: LeadText | null }) {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const { story: s, dress } = lead;
  const c = s[locale], art = dress === "art" ? COVER_ART[s.id] : undefined, num = dress === "number" ? figureOf(s, locale) : null;
  const paras = text?.id === s.id && text[locale].length ? text[locale] : [c.news, c.matters].filter(Boolean);
  // Half the words on each side of the picture.
  const total = paras.join(" ").length;
  let run = 0;
  const half = Math.max(1, paras.findIndex(p => (run += p.length) >= total / 2) + 1);
  const image = !art && !num ? photoFor(s) : null;
  const head = art?.headline?.[locale] ?? c.headline;
  const to = { to: "/article/$slug", params: { slug: s.slug[locale] } } as const;
  const kicker = TOPIC_KICKER[s.topic]?.[locale] ?? deskLabel(deskOfSummary(s), locale);
  return (
    <article className="lead">
      {num ? (
        <>
          <p className="num1" style={{ "--n": num.before.length + num.value.length + num.unit.length * 0.6 } as React.CSSProperties}>{num.before}{num.value}{num.unit}</p>
          <p className="stand mid">{num.line}</p>
        </>
      ) : <p className="stand mid"><b>{kicker}</b> {c.dek}</p>}
      <h2 className={`mid h1 ${head.length > 62 ? "is-long" : ""}`}><Link {...to}>{head}</Link></h2>
      {num && <p className="stand mid">{c.dek}</p>}
      <p className="mid"><span className="by">{BYLINE[locale]}</span></p>
      {art ? (
        <div className="round" style={{ "--wl": art.left, "--wr": art.right } as React.CSSProperties}>
          <img src={art.src} width={art.width} height={art.height} alt={art.alt[locale]} fetchPriority="high" />
          <div className="two">
            <div className="txt l"><i aria-hidden="true" /><First text={paras[0]} />{paras.slice(1, half).map(p => <p key={p}>{p}</p>)}</div>
            <div className="txt r"><i aria-hidden="true" />{paras.slice(half).map(p => <p key={p}>{p}</p>)}</div>
          </div>
        </div>
      ) : (
        <>
          {image && <figure><Photo image={image} eager sizes="(max-width: 1080px) 100vw, 900px" /><PhotoCredit image={image} /></figure>}
          <div className="cols txt"><First text={paras[0]} />{paras.slice(1).map(p => <p key={p}>{p}</p>)}</div>
        </>
      )}
      <p className="cred">{fr ? "D'après" : "Reported by"} {s.outlets.join(", ")}.{art && ` ${art.label[locale]}.`} <Link {...to}>{fr ? "Le résumé complet et ses sources" : "The full summary and its sources"}</Link></p>
    </article>
  );
}

/** One box, once: the editor's own book, and it says so (owner, 24 Dec 2026). */
export function BookBox() {
  const { locale } = useLocale();
  const fr = locale === "fr";
  return (
    <aside className="box" aria-label={fr ? "Du livre de l'éditeur" : "From the editor's book"}>
      <header><span>{fr ? "Du livre de l'éditeur" : "From the editor's book"}</span><b>{fr ? "Idées" : "Ideas"}</b></header>
      <Link to="/ideas"><img src="/img/editions/cave.webp" width={1000} height={1154} loading="lazy" decoding="async" alt={fr ? "Image en papier découpé : une caverne, orange et jaune à l'intérieur, et une personne debout dans la lumière" : "Cut-paper picture of a cave, glowing orange and yellow inside, with one person standing in the light"} /></Link>
      <div>
        <blockquote lang="en">“{CAVE.bar.text[1]}”</blockquote>
        <p className="src">Cem Jack Guler, The New Cave, {fr ? "chapitre 17" : "chapter 17"}</p>
        <Link className="go" to="/ideas">{fr ? "La suite dans Idées" : "Read on in Ideas"}</Link>
      </div>
    </aside>
  );
}

export function TheBrief({ items }: { items: NewsroomSummary[] }) {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const taken = new Set<string>();
  if (items.length < 3) return null;
  return (
    <section className="brief w" aria-labelledby="brief-h">
      <h2 id="brief-h">{fr ? "Le Brief" : "The Brief"}</h2>
      <div className="five" style={items.length < 5 ? { gridTemplateColumns: `repeat(${items.length}, 1fr)` } : undefined}>
        {items.slice(0, 5).map(s => {
          const image = photoFor(s, taken);
          return (
            <article key={s.id}>
              <small>{placesIn(s)[0]?.name[locale] ?? TOPIC_KICKER[s.topic]?.[locale] ?? deskLabel(deskOfSummary(s), locale)}</small>
              <h3><Link to="/article/$slug" params={{ slug: s.slug[locale] }}>{s[locale].headline}</Link></h3>
              <p>{s[locale].dek}</p>
              <figure><Photo image={image} sizes="(max-width: 760px) 116px, 240px" /><PhotoCredit image={image} /></figure>
            </article>
          );
        })}
      </div>
    </section>
  );
}

/** Three narrow columns: the quiz, the newest viral check, and what nobody knows yet. */
export function Desks({ quiz, questions }: { quiz: DailyQuiz | null; questions: OpenQuestion[] | null }) {
  const { locale, pick } = useLocale();
  const fr = locale === "fr";
  const e = REALITY_CHECK[0];
  return (
    <div className="desks w">
      <section><DailyThree initial={quiz} /></section>
      {e && (
        <section aria-labelledby="viral-h">
          <h2 className="t" id="viral-h">{fr ? "Vérif virale" : "Viral check"}</h2>
          <span className={`stamp ${pick(e.stamp ?? STAMP_SHORT[e.status]).length > 9 ? "is-long" : ""}`}>{pick(e.stamp ?? STAMP_SHORT[e.status])}</span>
          <p className="q"><Link to="/reality-check" hash={e.id}>{pick(e.title)}</Link></p>
          <p>{pick(e.claim)}</p>
          <p className="cred">{fr ? "Vérifié le" : "Checked"} {ledgerDate(e.checkedAt, locale)} {fr ? "par" : "by"} {e.approvedBy}.</p>
          <Link className="go" to="/reality-check">{fr ? "Toutes les vérifications" : "All checks"}</Link>
        </section>
      )}
      <section aria-labelledby="unknown-h">
        <h2 className="t" id="unknown-h">{fr ? "On ne le sait pas encore" : "We don't know yet"}</h2>
        <OpenQuestionsList initial={questions} max={3} />
      </section>
    </div>
  );
}

/** The world as dots, with today's places on it. The land data loads only when the band comes near. */
export function MapTease({ items }: { items: NewsroomSummary[] }) {
  const { locale } = useLocale();
  const ref = useRef<HTMLCanvasElement>(null);
  const spots = items.flatMap(s => placesIn(s).slice(0, 1)).map(p => [p.lon, p.lat] as [number, number]);
  const key = spots.join();
  useEffect(() => {
    const cv = ref.current;
    if (!cv || typeof IntersectionObserver === "undefined") return;
    let stop = () => {}, gone = false;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      void import("@/editions/world").then(async w => { const land = await w.loadLand(); if (!gone) stop = w.mountTease(cv, land, spots); }).catch(() => { /* the band is a link either way */ });
    }, { rootMargin: "400px" });
    io.observe(cv);
    return () => { gone = true; io.disconnect(); stop(); };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Link className="tease" to="/immersive">
      <canvas ref={ref} aria-hidden="true" />
      <h2>{locale === "fr" ? "Entrez dans la nouvelle" : "Fly into the story"}</h2>
    </Link>
  );
}

export function BackStrip() {
  const { locale } = useLocale();
  const fr = locale === "fr";
  return (
    <section className="bkstrip" aria-labelledby="back-h">
      <div className="w">
        <img src="/img/editions/cat.webp" width={300} height={300} loading="lazy" decoding="async" alt={fr ? "Un chat dessiné à la main, découpé en papier corail, avec de gros yeux et des jambes" : "A cat drawn by hand, cut out in coral, with big eyes and legs"} />
        <div><h2 id="back-h">{fr ? "Dessinez, et ça marche" : "Draw it, and it walks"}</h2><p>{fr ? "La dernière page : un personnage que vous dessinez, et des mots croisés tirés des nouvelles du jour." : "The back page: a cartoon you draw yourself, and a crossword made from the day's headlines."}</p></div>
        <Link className="ed-btn is-full" to="/back-page">{fr ? "Aller à la dernière page" : "Turn to the back page"}</Link>
      </div>
    </section>
  );
}

export function FilmBand() {
  const { locale } = useLocale();
  const fr = locale === "fr";
  return (
    <section className="film1">
      <Link className="w" to="/originals">
        <img src="/img/editions/poster.webp" width={720} height={1280} loading="lazy" decoding="async" alt={fr ? "Première image du film : un volcan en papier découpé au-dessus d'un petit temple blanc" : "First frame of the film: a cut-paper volcano erupts over a small white temple"} />
        <div><h2>{fr ? "Le Vésuve a brûlé une bibliothèque. L'IA vient d'aider à lire un rouleau." : "Vesuvius burned a library. AI has now helped read a scroll."}</h2><p className="stand">{fr ? "À voir en 32 secondes, en anglais." : "Watch it in 32 seconds."}</p></div>
      </Link>
    </section>
  );
}
