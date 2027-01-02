/** The front page of the editions design: the lead with its picture, the book box, the desks and the doors to other pages. */
import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef } from "react";
import { useLocale } from "@/lib/locale-context";
import { COVER_ART, type Lead, halfOf } from "@/lib/cover-art";
import { COVER_ANSWERS, coverOf } from "@/lib/cover-specs";
import { announced } from "@/editions/pencil";
import { briefHtml, folio, jump, pageHtml, picturesHtml, type Art, type Block, type Next } from "@/editions/front";
import { archiveFor, archiveLabel, archiveSrc, type ArchivePicture, type Pair } from "@/lib/archive";
import { HUBS } from "@/lib/hubs";
import { cutFor, cutHtml, type Shape } from "@/editions/cuts";
import { HEADS, passageCredit, passageFor, passageText } from "@/lib/new-cave";
import { coverHtml } from "@/editions/covers";
import { mountCollages } from "@/editions/collage";
import { lampsHtml, mountLamps } from "@/editions/lamps";
import { filmsFor } from "@/lib/films";
import type { Original } from "@/lib/originals-types";
import { localePath } from "@/lib/seo";
import { BYLINE, creditWord, TOPIC_KICKER, type LeadText, type NewsroomSummary, type OpenQuestion } from "@/lib/newsroom";
import { deskLabel, deskOfSummary } from "@/lib/desks";
import { REALITY_CHECK, STAMP_SHORT } from "@/lib/reality-check";
import { ledgerDate } from "@/lib/ledger";
import { photoFor } from "@/components/look/Photo";
import { DailyThree } from "@/components/look/DailyThree";
import { OpenQuestionsList } from "@/components/look/OpenQuestions";
import { useOpenQuestions } from "@/lib/newsroom";
import type { DailyQuiz } from "@/lib/youth-core";
import { creditLine, imageAlt, topicPhotoUrl } from "@/lib/topic-images";
import { placesIn } from "@/lib/places";

/** The first letter hangs over three lines. */
function First({ text }: { text: string }) {
  const m = text.match(/^(["“«]?\s?\p{L})([\s\S]*)$/u);
  return m ? <p><span className="dc" aria-hidden="true">{m[1]}</span><span className="sr-only">{m[1]}</span>{m[2]}</p> : <p>{text}</p>;
}

/** The day's lead when it has a drawn cover (cover-art.ts). */
export function FrontLead({ lead, text }: { lead: Lead; text: LeadText | null }) {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const s = lead.story, c = s[locale], art = COVER_ART[s.id];
  const paras = text?.id === s.id && text[locale].length ? text[locale] : [c.news, c.matters].filter(Boolean);
  const half = halfOf(paras);
  const head = art?.headline?.[locale] ?? c.headline;
  const to = { to: "/article/$slug", params: { slug: s.slug[locale] } } as const;
  const kicker = TOPIC_KICKER[s.topic]?.[locale] ?? deskLabel(deskOfSummary(s), locale);
  return (
    <article className="lead">
      <p className="stand mid"><b>{kicker}</b> {c.dek}</p>
      <h2 className={`mid h1 ${head.length > 62 ? "is-long" : ""}`}><Link {...to}>{head}</Link></h2>
      <p className="mid"><span className="by">{BYLINE[locale]}</span></p>
      {art ? (
        <div className="round" style={{ "--wl": art.left, "--wr": art.right } as React.CSSProperties}>
          <img src={art.src} width={art.width} height={art.height} alt={art.alt[locale]} fetchPriority="high" />
          <div className="two">
            <div className="txt l"><i aria-hidden="true" /><First text={paras[0]} />{paras.slice(1, half).map(p => <p key={p}>{p}</p>)}</div>
            <div className="txt r"><i aria-hidden="true" />{paras.slice(half).map(p => <p key={p}>{p}</p>)}</div>
          </div>
        </div>
      ) : <div className="cols txt"><First text={paras[0]} />{paras.slice(1).map(p => <p key={p}>{p}</p>)}</div>}
      <p className="cred">{creditWord(s, locale)} {s.outlets.join(", ")}.{art && ` ${art.label[locale]}.`} <Link {...to}>{fr ? "Le résumé complet et ses sources" : "The full summary and its sources"}</Link></p>
    </article>
  );
}

/** React writes innerHTML again for every new object, even with the same words in it, and that wipes the listeners. One object per text. */
const useMarkup = (html: string) => useMemo(() => ({ __html: html }), [html]);

/** One name for each outlet, however often or in whatever letters a feed wrote it. */
const outlets = (s: NewsroomSummary) => s.outlets.filter((o, i, all) => all.findIndex(x => x.toLowerCase() === o.toLowerCase()) === i);
/** What stands in the picture's place: the story's own photo, else the announcement's own words, else a collage of its word. */
function artOf(s: NewsroomSummary, l: "en" | "fr", shape: Shape, turn: number, width: 480 | 960, quotes = true): Art {
  const image = photoFor(s), said = s.cover?.quote?.[l];
  if (image) return { kind: "photo", src: topicPhotoUrl(image, width), alt: imageAlt(image, l), caption: creditLine(image, l) };
  if (said && quotes) return { kind: "quote", quote: announced(said, l) };
  return { kind: "cut", html: cutHtml(cutFor(s, l, turn), shape, turn) };
}
const oldArt = (p: ArchivePicture, l: "en" | "fr"): Extract<Art, { kind: "old" }> => ({ kind: "old", id: p.id, src: archiveSrc(p), width: p.width, height: p.height, full: p.full, tone: p.tone, alt: p.alt[l], label: archiveLabel(p, l), caption: p.what[l], credit: p.credit });
/** The lead's archive picture, when it has neither a photo nor words of its own. */
export const leadPicture = (s: NewsroomSummary) => (photoFor(s) || s.cover?.quote || coverOf(s.id, "en", { paras: [], by: "", credit: "", href: "", more: "" }) ? null : archiveFor(s));
const dayOf = (iso: string, l: "en" | "fr") => new Intl.DateTimeFormat(l === "fr" ? "fr-CA" : "en-CA", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "America/Toronto" }).format(new Date(iso));
const kickerOf = (s: NewsroomSummary, l: "en" | "fr") => s.cover?.[l]?.kicker || TOPIC_KICKER[s.topic]?.[l] || deskLabel(deskOfSummary(s), l);

/** A short story: its picture, its headline and one line. */
const flatOf = (s: NewsroomSummary, locale: "en" | "fr", i: number, shape: Shape = "square") => ({
  headline: s[locale].headline, line: s[locale].news || s[locale].dek, kicker: kickerOf(s, locale), credit: `${creditWord(s, locale)} ${outlets(s).slice(0, 2).join(", ")}`,
  href: localePath(`/article/${s.slug[locale]}`, locale), art: artOf(s, locale, shape, i, 960, false), minutes: (s.words || 200) / 220,
});

/** A newspaper page for the day's lead (1) and its second story (2): src/editions/front.ts, or the page a person composed for it (covers.ts). */
export function CoverFront({ lead, text, page = 1, next = null, second = null, shorts = [] }: { lead: Lead; text: LeadText | null; page?: 1 | 2; next?: Next | null; second?: { story: NewsroomSummary; text: LeadText | null } | null; shorts?: NewsroomSummary[] }) {
  const { locale } = useLocale();
  const fr = locale === "fr", s = lead.story, c = s[locale], ref = useRef<HTMLElement>(null);
  const own = text?.id === s.id ? text : null;
  const words = {
    paras: (own?.[locale].length ? own[locale] : [c.news, c.matters].filter(Boolean)).slice(0, 5),
    by: BYLINE[locale], credit: `${creditWord(s, locale)} ${outlets(s).join(", ")}.`,
    href: localePath(`/article/${s.slug[locale]}`, locale), more: fr ? "Le résumé complet et ses sources" : "The full summary and its sources",
  };
  const old = leadPicture(s), two = second?.story;
  const block: Block | undefined = two && {
    headline: two[locale].headline, dek: two[locale].dek, facts: second.text?.id === two.id ? second.text.facts?.[locale] ?? [] : [], kicker: kickerOf(two, locale), credit: `${creditWord(two, locale)} ${outlets(two).join(", ")}.`,
    href: localePath(`/article/${two.slug[locale]}`, locale), more: words.more, art: artOf(two, locale, "wide", 1, 960),
  };
  const made = coverOf(s.id, locale, words) as Parameters<typeof coverHtml>[0] | null, kicker = kickerOf(s, locale), date = dayOf(s.createdAt, locale);
  const html = made ? `<div class="w">${folio(locale, page, kicker, date)}</div>${coverHtml(made)}<div class="w">${jump(locale, next)}</div>` : pageHtml({
    ...words, page, headline: c.headline, dek: c.dek, facts: own?.facts?.[locale] ?? [], unknown: own?.unknown?.[locale] ?? [], kicker, date, next,
    art: page === 1 && old ? oldArt(old, locale) : artOf(s, locale, page === 1 ? "wide" : "banner", page - 1, 960), second: block, shorts: shorts.map((x, i) => flatOf(x, locale, i + 2)),
  }, locale);
  const markup = useMarkup(html);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const rest = mountCollages(el);
    let stop = () => {}, gone = false;
    if (made) void Promise.all([import("@/editions/covers"), import("@/editions/sound")]).then(([m, snd]) => { if (!gone) stop = m.wakeCover(el, { play: snd.hit, answers: COVER_ANSWERS(s.id, locale) }); }).catch(() => { /* the page reads the same without it */ });
    return () => { gone = true; stop(); rest(); };
  }, [s.id, locale, html]); // eslint-disable-line react-hooks/exhaustive-deps
  const tone = made ? `cv is-${made.tone} is-${made.kind}${made.kind === "object" ? ` is-${made.shape}` : ""}` : `is-${lead.tone === "sun" ? "sun" : "white"}`;
  // pageHtml and coverHtml escape every word they are given; the drawing around them is ours.
  return <section ref={ref} id={`page-${page}`} className={`ed nwp ${tone} ${page === 2 ? "is-second" : "is-first"}`} aria-label={fr ? `Page ${page}` : `Page ${page}`} dangerouslySetInnerHTML={markup} />;
}

/** The films as lamps, lit until you have seen them (src/editions/lamps.ts). Since 30 Dec 2026 they are the first row of the page, like stories. */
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
  return <section ref={ref} key={`${key}${locale}`} className="ed lmb is-row" aria-label={locale === "fr" ? "Films" : "Films"} dangerouslySetInnerHTML={markup} />;
}

const picture = { bar: "barrier", gap: "gap", door: "door", kite: "kite" } as const;
/** An article from Ideas beside the news. The passage changes with the day. */
export function IdeaBox({ day }: { day: string }) {
  const { locale, pick } = useLocale();
  const fr = locale === "fr", keys = Object.keys(picture) as (keyof typeof picture)[], k = keys[Math.floor(Date.parse(day) / 86_400_000) % keys.length] ?? "bar";
  return (
    <aside className="box nwp-io" aria-label={fr ? "Idées" : "Ideas"}>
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

/** The Brief, page 3: five stories built like an apartment block, each with its own moving collage (src/editions/front.ts). */
export function TheBrief({ items, page = 3, next = null }: { items: NewsroomSummary[]; page?: number; next?: Next | null }) {
  const { locale } = useLocale();
  const flats = items.slice(0, 5).map((s, i) => flatOf(s, locale, i, i ? "square" : "wide"));
  const html = flats.length ? briefHtml(flats, locale, page, next) : "";
  const markup = useMarkup(html), ref = useRef<HTMLDivElement>(null);
  useEffect(() => (ref.current ? mountCollages(ref.current) : undefined), [html]);
  if (!items.length) return null;
  return (
    <section className="ed nwp is-brief" id={`page-${page}`} aria-labelledby="brief-h">
      {/* briefHtml escapes every word it is given. */}
      <div ref={ref} className="w" dangerouslySetInnerHTML={markup} />
    </section>
  );
}

/** The picture page: recent stories, each beside a thing from the archive (src/lib/archive.ts). */
export function PicturePage({ pairs, page = 2, next = null }: { pairs: Pair<NewsroomSummary>[]; page?: number; next?: Next | null }) {
  const { locale } = useLocale(), ref = useRef<HTMLElement>(null);
  const html = pairs.length ? picturesHtml(pairs.map(p => ({ headline: p.story[locale].headline, kicker: kickerOf(p.story, locale), href: localePath(`/article/${p.story.slug[locale]}`, locale), art: oldArt(p.picture, locale) })), locale, page, next) : "";
  const markup = useMarkup(html);
  useEffect(() => (ref.current ? mountCollages(ref.current) : undefined), [html]);
  // picturesHtml escapes every word it is given.
  return html ? <section ref={ref} className="ed nwp is-pictures" id={`page-${page}`} aria-labelledby="pictures-h" dangerouslySetInnerHTML={markup} /> : null;
}

const ARM = { en: "Canadarm2, the robot arm Canada built for the space station, above the Earth on 16 February 2022.", fr: "Canadarm2, le bras robotisé que le Canada a construit pour la station spatiale, au-dessus de la Terre le 16 février 2022." };
/** The Canada page: the newest story from here and up to three more, under a picture of a thing Canada made. */
export function CanadaPage({ items, page }: { items: NewsroomSummary[]; page: number }) {
  const { locale } = useLocale(), fr = locale === "fr", [first, ...more] = items;
  if (!first) return null;
  return (
    <section className="ed nwp is-canada" id={`page-${page}`} aria-labelledby="canada-h">
      <div className="w">
        <p className="nwp-fo"><span>AI Broadsheet</span><span>{fr ? "L'IA au Canada" : "AI in Canada"}</span><b>Page {page}</b></p>
        <h2 className="nwp-n" id="canada-h">Canada</h2>
      </div>
      <figure className="nwp-cp"><img src="/img/archive/canadarm.webp" width={1335} height={889} loading="lazy" decoding="async" alt={fr ? "Un long bras robotisé blanc, marqué Canada, au-dessus des nuages et de la Terre" : "A long white robot arm marked Canada, above the clouds and the curve of the Earth"} />
        <figcaption className="nwp-c"><b>Photo.</b> {ARM[locale]} <span>NASA.</span></figcaption></figure>
      <div className="w">
        <div className={`nwp-cs is-${Math.min(items.length, 4)}`}>
          {[first, ...more.slice(0, 3)].map(s => (
            <article key={s.id}>
              <p className="nwp-k">{kickerOf(s, locale)}</p>
              <h3><Link to="/article/$slug" params={{ slug: s.slug[locale] }}>{s[locale].headline}</Link></h3>
              <p className="nwp-l">{s[locale].dek}</p>
              <p className="nwp-s">{creditWord(s, locale)} {outlets(s).slice(0, 2).join(", ")}</p>
            </article>
          ))}
        </div>
        <p className="nwp-ju"><Link to="/canada"><span>{fr ? "Toute la section" : "The whole section"}</span> <b>{fr ? "Le Canada" : "All of Canada"}</b></Link></p>
      </div>
    </section>
  );
}

/** The guides people search for, as an index like the one at the back of a printed almanac. */
export function GuideIndex({ limit = 8 }: { limit?: number }) {
  const { locale, pick } = useLocale(), fr = locale === "fr";
  return (
    <section className="ed nwp is-guides" aria-labelledby="guides-h">
      <div className="w nwp-gi">
        <div><h2 className="nwp-gh" id="guides-h">{fr ? "L'IA, expliquée" : "AI, explained"}</h2>
          <p className="nwp-l">{fr ? "Des guides courts, avec schémas animés et sources officielles." : "Short guides with moving diagrams and official sources."}</p>
          <p><Link className="ed-btn is-full" to="/guides">{fr ? "Tous les guides" : "All guides"}</Link></p></div>
        <ol>{HUBS.slice(0, limit).map(h => <li key={h.slug}><Link to="/guides/$slug" params={{ slug: h.slug }}><b>{pick(h.short)}</b><span>{h.minutes} min</span></Link></li>)}</ol>
      </div>
    </section>
  );
}

/** Three narrow columns: the quiz, the newest viral check, and what nobody knows yet. */
export function Desks({ quiz, questions }: { quiz: DailyQuiz | null; questions: OpenQuestion[] | null }) {
  const { locale, pick } = useLocale();
  const fr = locale === "fr";
  const e = REALITY_CHECK[0];
  // A desk with nothing in it is left out, heading and all.
  const open = useOpenQuestions(questions).data ?? [];
  return (
    <div className="desks w">
      <section><DailyThree initial={quiz} /></section>
      {e && (
        <section className="nwp-vi" aria-labelledby="viral-h">
          <h2 className="t" id="viral-h">{fr ? "Vérif virale" : "Viral check"}</h2>
          <span className={`stamp ${pick(e.stamp ?? STAMP_SHORT[e.status]).length > 9 ? "is-long" : ""}`}>{pick(e.stamp ?? STAMP_SHORT[e.status])}</span>
          <p className="q"><Link to="/reality-check" hash={e.id}>{pick(e.title)}</Link></p>
          <p>{pick(e.claim)}</p>
          <p className="cred">{fr ? "Vérifié le" : "Checked"} {ledgerDate(e.checkedAt, locale)} {fr ? "par" : "by"} {e.approvedBy}.</p>
          <Link className="go" to="/reality-check">{fr ? "Toutes les vérifications" : "All checks"}</Link>
        </section>
      )}
      {open.length > 0 && (
        <section aria-labelledby="unknown-h">
          <h2 className="t" id="unknown-h">{fr ? "On ne le sait pas encore" : "We don't know yet"}</h2>
          <OpenQuestionsList initial={questions} max={3} />
        </section>
      )}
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

/** The cat and the drawings we lend are by players of Google's Quick, Draw!. Their licence asks for the source, the licence and what we changed. */
export function DrawingCredit({ cat = false }: { cat?: boolean }) {
  const fr = useLocale().locale === "fr", by = <a href="https://creativecommons.org/licenses/by/4.0/" rel="license noopener" target="_blank">CC BY 4.0</a>;
  return <p className="nwp-dc">{fr
    ? <>{cat ? "Le trait du chat" : "Les dessins prêtés"} : {cat ? "une personne qui jouait" : "des personnes qui jouaient"} à Quick, Draw!, Google, {by}. Couleur, yeux et jambes : AI Broadsheet.</>
    : <>{cat ? "The cat's outline" : "The drawings we lend"}: {cat ? "a player" : "players"} of Quick, Draw!, Google, {by}. Colour, eyes and legs: AI Broadsheet.</>}</p>;
}

export function BackStrip() {
  const { locale } = useLocale();
  const fr = locale === "fr";
  return (
    <section className="bkstrip nwp-bk" aria-labelledby="back-h">
      <div className="w">
        <img src="/img/editions/cat.webp" width={300} height={300} loading="lazy" decoding="async" alt={fr ? "Un chat dessiné à la main, découpé en papier corail, avec de gros yeux et des jambes" : "A cat drawn by hand, cut out in coral, with big eyes and legs"} />
        <div><h2 id="back-h">{fr ? "Dessinez, et ça marche" : "Draw it, and it walks"}</h2><p>{fr ? "La dernière page : un personnage que vous dessinez, et des mots croisés tirés des nouvelles du jour." : "The back page: a cartoon you draw yourself, and a crossword made from the day's headlines."}</p></div>
        <Link className="ed-btn is-full" to="/back-page">{fr ? "Aller à la dernière page" : "Turn to the back page"}</Link>
        <DrawingCredit cat />
      </div>
    </section>
  );
}
