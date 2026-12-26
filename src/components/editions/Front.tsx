/** The front page of the editions design: the lead with its picture, the book box, the desks and the doors to other pages. */
import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef } from "react";
import { useLocale } from "@/lib/locale-context";
import { COVER_ART, type Lead, halfOf } from "@/lib/cover-art";
import { autoCover, composes, COVER_ANSWERS, coverOf, cutCover, quoteCover } from "@/lib/cover-specs";
import { HEADS, passageCredit, passageFor, passageText } from "@/lib/new-cave";
import { coverHtml } from "@/editions/covers";
import { lampsHtml, mountLamps } from "@/editions/lamps";
import { filmsFor } from "@/lib/films";
import type { Original } from "@/lib/originals-types";
import { localePath } from "@/lib/seo";
import { BYLINE, creditWord, TOPIC_KICKER, type LeadText, type NewsroomSummary, type OpenQuestion } from "@/lib/newsroom";
import { deskLabel, deskOfSummary } from "@/lib/desks";
import { REALITY_CHECK, STAMP_SHORT } from "@/lib/reality-check";
import { ledgerDate } from "@/lib/ledger";
import { Photo, PhotoCredit, photoFor } from "@/components/look/Photo";
import { Hands } from "./Hands";
import { DailyThree } from "@/components/look/DailyThree";
import { OpenQuestionsList } from "@/components/look/OpenQuestions";
import { figureOf } from "@/components/look/BigNumber";
import type { DailyQuiz } from "@/lib/youth-core";
import { creditLine, imageAlt, photoOf, topicPhotoUrl } from "@/lib/topic-images";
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
  const half = halfOf(paras);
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
      <h2 className={`mid h1 ${head.length > 62 ? "is-long" : ""}`}><Link {...to}><Hands>{head}</Hands></Link></h2>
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
      <p className="cred">{creditWord(s, locale)} {s.outlets.join(", ")}.{art && ` ${art.label[locale]}.`} <Link {...to}>{fr ? "Le résumé complet et ses sources" : "The full summary and its sources"}</Link></p>
    </article>
  );
}

/** React writes innerHTML again for every new object, even with the same words in it, and that wipes the listeners. One object per text. */
const useMarkup = (html: string) => useMemo(() => ({ __html: html }), [html]);

/** The day's own page: composed around its story, in src/editions/covers.ts. */
export function CoverFront({ lead, text }: { lead: Lead; text: LeadText | null }) {
  const { locale } = useLocale();
  const fr = locale === "fr", s = lead.story, c = s[locale], ref = useRef<HTMLElement>(null);
  const words = {
    paras: (text?.id === s.id && text[locale].length ? text[locale] : [c.news, c.matters].filter(Boolean)).slice(0, 5),
    by: BYLINE[locale], credit: `${creditWord(s, locale)} ${s.outlets.join(", ")}.`,
    href: localePath(`/article/${s.slug[locale]}`, locale), more: fr ? "Le résumé complet et ses sources" : "The full summary and its sources",
  };
  const image = photoFor(s);
  const cover = coverOf(s.id, locale, words) ?? (composes(s) ? autoCover(s, locale, words) : null)
    ?? (image ? null : quoteCover(s, locale, words))
    ?? cutCover(s, locale, image && { src: topicPhotoUrl(image, 960), alt: imageAlt(image, locale), whole: !photoOf(image) }, image ? creditLine(image, locale) : "", words);
  const html = coverHtml(cover), markup = useMarkup(html);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let stop = () => {}, gone = false;
    void Promise.all([import("@/editions/covers"), import("@/editions/sound")]).then(([m, snd]) => { if (!gone) stop = m.wakeCover(el, { play: snd.hit, answers: COVER_ANSWERS(s.id, locale) }); }).catch(() => { /* the page reads the same without it */ });
    return () => { gone = true; stop(); };
  }, [s.id, locale, html]);
  // coverHtml escapes every word it is given; the drawing around them is ours.
  return <section ref={ref} className={`ed cv is-${cover.tone} is-${cover.kind}${cover.kind === "object" ? ` is-${cover.shape}` : ""}`} dangerouslySetInnerHTML={markup} />;
}

/** The films as lamps: lit until you have seen them. src/editions/lamps.ts. */
export function LampBand({ items }: { items: Original[] }) {
  const { locale } = useLocale();
  const ref = useRef<HTMLElement>(null);
  const films = filmsFor(items, locale);
  const key = films.map(f => f.id).join();
  const markup = useMemo(() => ({ __html: lampsHtml(films, locale, true) }), [key, locale]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const el = ref.current;
    return el && films.length > 2 ? mountLamps(el, films, { locale }) : undefined;
  }, [key, locale]); // eslint-disable-line react-hooks/exhaustive-deps
  if (films.length < 3) return null;
  return <section ref={ref} key={`${key}${locale}`} className="ed lmb" aria-label={locale === "fr" ? "Films" : "Films"} dangerouslySetInnerHTML={markup} />;
}

const picture = { bar: "barrier", gap: "gap", door: "door", kite: "kite" } as const;
/** An article from Ideas beside the news. The passage changes with the day. */
export function IdeaBox({ day }: { day: string }) {
  const { locale, pick } = useLocale();
  const fr = locale === "fr", keys = Object.keys(picture) as (keyof typeof picture)[], k = keys[Math.floor(Date.parse(day) / 86_400_000) % keys.length] ?? "bar";
  return (
    <aside className="box" aria-label={fr ? "Idées" : "Ideas"}>
      <header><span>{fr ? "Idées" : "Ideas"}</span><b>Opinion</b></header>
      <Link to="/ideas" hash={k} aria-hidden="true" tabIndex={-1}><img src={`/img/editions/${picture[k]}.webp`} loading="lazy" decoding="async" alt="" /></Link>
      <div>
        <h3 className="bxh"><Link to="/ideas" hash={k}>{pick(HEADS[k])}</Link></h3>
        <p className="bxp" lang="en">“{passageText(k)}”</p>
        <p className="src">Cem Jack Guler, <span lang="en">The New Cave</span></p>
        <Link className="go" to="/ideas" hash={k}>{fr ? "Lire dans Idées" : "Read it in Ideas"}</Link>
      </div>
    </aside>
  );
}

/** A passage inside a news story, when the story is about its subject. Marked as opinion, never as reporting. */
export function StoryPassage({ id }: { id: string }) {
  const { locale, pick } = useLocale();
  const k = passageFor(id), fr = locale === "fr";
  if (!k) return null;
  return (
    <aside className="ed psg" aria-label={fr ? "Idées" : "Ideas"}>
      {k !== "acts" && <img src={`/img/editions/${picture[k]}.webp`} loading="lazy" decoding="async" alt="" />}
      <div>
        <small>{fr ? "Idées, opinion" : "Ideas, opinion"}</small>
        <h2><Link to="/ideas" hash={k}>{pick(HEADS[k])}</Link></h2>
        <p className="ex" lang="en">“{passageText(k)}”</p>
        <p className="cred">{passageCredit(k, locale)}</p>
      </div>
    </aside>
  );
}

export function TheBrief({ items }: { items: NewsroomSummary[] }) {
  const { locale } = useLocale();
  const fr = locale === "fr";
  if (items.length < 3) return null;
  return (
    <section className="brief w" aria-labelledby="brief-h">
      <h2 id="brief-h">{fr ? "Le Brief" : "The Brief"}</h2>
      <div className="five" style={items.length < 5 ? { gridTemplateColumns: `repeat(${items.length}, 1fr)` } : undefined}>
        {items.slice(0, 5).map(s => {
          const image = photoFor(s);
          return (
            <article key={s.id}>
              <small>{placesIn(s)[0]?.name[locale] ?? TOPIC_KICKER[s.topic]?.[locale] ?? deskLabel(deskOfSummary(s), locale)}</small>
              <h3><Link to="/article/$slug" params={{ slug: s.slug[locale] }}>{s[locale].headline}</Link></h3>
              <p>{s[locale].dek}</p>
              {image && <figure><Photo image={image} sizes="(max-width: 760px) 116px, 240px" /><PhotoCredit image={image} /></figure>}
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
