import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Pause, Play, Volume2 } from "lucide-react";
import type { Story } from "@/lib/news";
import { display, timeAgo, useNow } from "@/lib/news";
import type { Original } from "@/lib/originals-types";
import { FORMAT_LABEL, type NewsroomSummary } from "@/lib/newsroom-types";
import { useLocale } from "@/lib/locale-context";
import { StoryLink, storyKicker } from "./StoryCard";
import { mmss, originalKind, usePreviewOk } from "./Originals";
import { NewsroomCover, coverEvidence } from "./NewsroomCover";
import { keepNames, listOutlets } from "./Dispatch";
import { editorialArtFor } from "@/lib/editorial-art";
import { HeroMotif } from "./HeroMotif";
import { motifFor } from "@/lib/hero-motif";

/** One of our own productions (explainer or opening titles) on the stage. */
export type OriginalSlide = { kind: "original"; original: Original };
/** One of our newsroom's articles on the stage, with its house cover. */
export type ArticleSlide = { kind: "article"; article: NewsroomSummary };
/** An item of our own for the column beside the stage. */
export type OwnItem = OriginalSlide | ArticleSlide;

export type StorySlide = {
  kind?: "story";
  story: Story;
  outlets: number;
  sources: string[];
  developing: boolean;
  breaking: boolean;
  trend: "ca" | "us" | null;
};

export type HeroSlide = StorySlide | OriginalSlide | ArticleSlide;

export const slideKey = (sl: HeroSlide) => (sl.kind === "original" ? sl.original.id : sl.kind === "article" ? sl.article.id : sl.story.id);
const slideTitle = (sl: HeroSlide, locale: "en" | "fr") => (sl.kind === "original" ? sl.original.title : sl.kind === "article" ? keepNames(sl.article[locale].headline) : display(sl.story, locale).title);
export const ownDate = (x: OwnItem) => (x.kind === "original" ? x.original.publishedAt : x.article.createdAt);

const SLIDE_MS = 7000;
/** Our own videos get longer on stage: the silent preview needs time to land. */
const ORIGINAL_MS = 12000;

/**
 * The front page's stage: our own work, our videos and our newsroom's articles,
 * one at a time on a dark stage, with a column of more of our own beside it.
 * (Wire stories only stand in while our own list is still loading, and never with
 * an outlet's photo.) Rotation is opt-in; pauses on hover, on keyboard focus, while
 * a video plays with sound, with the pause button, and never moves for
 * reduced-motion readers.
 */
export function LiveHero({ slides, latest, own = [] }: { slides: HeroSlide[]; latest: Story[]; own?: OwnItem[] }) {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [hover, setHover] = useState(false);
  const [userPaused, setUserPaused] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [mediaPlaying, setMediaPlaying] = useState(false);
  const paused = hover || userPaused || reduced || mediaPlaying;
  const n = slides.length;
  const idx = Math.max(0, slides.findIndex(sl => slideKey(sl) === activeKey));
  const setI = (next: number | ((previous: number) => number)) => {
    const k = typeof next === "function" ? next(idx) : next;
    if (slides[k]) setActiveKey(slideKey(slides[k]));
  };
  const curKey = n ? slideKey(slides[idx]) : "";
  // Keep the selected story even if a background refresh reorders the edition.
  useEffect(() => {
    if (curKey) setActiveKey(curKey);
    setMediaPlaying(false);
  }, [curKey]);

  // No automatic rotation for reduced-motion readers, nor on phones: the lead story
  // stays put while someone reads it; the tabs and arrows still move on request.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce), (max-width: 767px)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const cur = n ? slides[idx] : null;
  const slideMs = cur?.kind === "original" || cur?.kind === "article" ? ORIGINAL_MS : SLIDE_MS;

  useEffect(() => {
    if (paused || n < 2) return;
    const t = setTimeout(() => setI(x => (x + 1) % n), slideMs);
    return () => clearTimeout(t);
  }, [idx, paused, n, slideMs]);

  if (!cur) return null;

  return (
    <section className="bg-night text-white" aria-roledescription="carousel" aria-label={fr ? "À la une, en direct" : "Top stories, live"}>
      <div className="container-mw frontpage-stage py-5 lg:py-6">
        <div
          className={`min-w-0 ${paused ? "hero-paused" : ""}`}
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          onFocus={() => setHover(true)}
          onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setHover(false); }}
          onKeyDown={e => {
            if (e.key === "ArrowRight") { setI(x => (x + 1) % n); e.preventDefault(); }
            if (e.key === "ArrowLeft") { setI(x => (x - 1 + n) % n); e.preventDefault(); }
          }}
        >
          {cur.kind === "original"
            ? <OriginalStage key={cur.original.id} o={cur.original} onPlayingChange={setMediaPlaying} />
            : cur.kind === "article"
              ? <ArticleStage key={cur.article.id} a={cur.article} />
              : <StoryStage key={cur.story.id} s={cur} />}

          {/* Slide picker with progress */}
          <div className="mt-3 grid gap-2" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr)) auto` }} role="group" aria-label={fr ? "Choisir une nouvelle" : "Choose a story"}>
            {slides.map((sl, k) => (
              <button
                key={slideKey(sl)}
                aria-pressed={k === idx}
                aria-label={slideTitle(sl, locale)}
                onClick={() => setI(k)}
                className={`press min-h-11 self-start text-left min-w-0 group/tab ${k === idx ? "text-white" : "text-white/55 hover:text-white/85"}`}
              >
                <span className="block h-[3px] bg-white/15 overflow-hidden transition-[height] group-hover/tab:h-[5px]">
                  {k === idx ? (
                    <span key={`p-${idx}-${paused}`} className={`block h-full bg-signal ${paused ? "" : "hero-progress"}`} style={{ ["--hero-ms" as string]: `${slideMs}ms` }} />
                  ) : k < idx ? <span className="block h-full bg-white/40" /> : null}
                </span>
                <span className="hidden md:block mt-2 text-[0.8rem] font-semibold leading-snug line-clamp-2">
                  {sl.kind === "original" && <span className="text-signal">{fr ? "Vidéo · " : "Video · "}</span>}
                  {sl.kind === "article" && <span className="text-signal">{fr ? "Résumé · " : "Summary · "}</span>}
                  {slideTitle(sl, locale)}
                </span>
              </button>
            ))}
            <button
              onClick={() => setUserPaused(p => !p)}
              className="press self-start min-h-11 min-w-11 grid place-items-center text-white/70 hover:text-white"
              aria-label={userPaused ? (fr ? "Reprendre le défilement" : "Resume rotation") : (fr ? "Mettre en pause" : "Pause rotation")}
            >
              {userPaused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {own.length > 0 ? <OwnColumn items={own} /> : <LiveColumn stories={latest} />}
      </div>
    </section>
  );
}

/**
 * A story on the stage. The photo and the words never share pixels: the
 * headline has its own column on the left (below the photo on phones) and the
 * photo its own on the right, uncovered, so both read cleanly.
 */
function StoryStage({ s }: { s: StorySlide }) {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const d = display(s.story, locale);
  const art = editorialArtFor(s.story.id);
  const motif = motifFor({ title: `${s.story.title} ${d.title}`, summary: d.summary, topic: s.story.topic });
  const [animateArt, setAnimateArt] = useState(false);
  return (
    <div>
    <StoryLink s={s.story} className="group lead-spread focus-visible:outline focus-visible:outline-2 focus-visible:outline-brass">
      {/* Photo, or the house pattern when there is none */}
      <div className="lead-art relative overflow-hidden bg-night">
        {art ? (
          animateArt && art.video ? <video src={art.video} poster={art.image} muted autoPlay loop playsInline className="absolute inset-0 h-full w-full object-contain" aria-label={art.alt[locale]} />
            : <img src={art.image} alt={art.alt[locale]} width={1200} height={900} fetchPriority="high" loading="eager" decoding="async" className="absolute inset-0 h-full w-full object-contain" />
        ) : (
          <div className="absolute inset-0" aria-hidden="true">
            <HeroMotif motif={motif} seed={s.story.id} />
            <p className="absolute inset-x-0 bottom-0 bg-night/95 px-5 py-3 text-right masthead-serif text-signal text-[2.2rem] sm:text-[3rem] lg:text-[3.4rem] leading-none whitespace-nowrap overflow-hidden">{storyKicker(s.story, locale)}</p>
          </div>
        )}
        <span className="absolute top-3 right-3 bg-night/90 text-white/85 text-[0.7rem] px-2 py-1">{art ? (fr ? "Illustration IA · AI Broadsheet" : "AI illustration · AI Broadsheet") : (fr ? "Illustration animée · AI Broadsheet" : "Animated illustration · AI Broadsheet")}</span>
      </div>

      <div className="lead-copy min-w-0 flex">
        <div className="w-full flex flex-col justify-center p-5 sm:p-7 border-l-[4px] border-signal">
          <p className="flex flex-wrap items-center gap-2 text-[0.8rem] font-bold">
            {s.breaking ? (
              <span className="bg-live text-white px-2 py-0.5">{fr ? "Dernière heure" : "Breaking"}</span>
            ) : s.developing ? (
              <span className="inline-flex items-center gap-1.5 bg-white text-live px-2 py-0.5"><span className="live-dot" aria-hidden="true" />{fr ? "En développement" : "Developing"}</span>
            ) : null}
            {s.trend && <span className="bg-signal text-signal-ink px-2 py-0.5">{fr ? `Tendance Google ${s.trend === "ca" ? "Canada" : "É.-U."}` : `Trending on Google ${s.trend === "ca" ? "Canada" : "U.S."}`}</span>}
            <span className="text-signal">{storyKicker(s.story, locale)}</span>
            {s.outlets >= 2 && <span className="text-white/75">{fr ? `${s.outlets} médias en parlent` : `${s.outlets} outlets reporting`}</span>}
          </p>
          <h2 className="hl lead-headline text-white mt-3">
            <span>{d.title}</span>
          </h2>
          {d.summary && <p className="font-serif text-white/80 text-[1.05rem] sm:text-[1.1rem] leading-relaxed mt-3 max-w-[56ch] line-clamp-3">{d.summary}</p>}
          <p className="mt-4 text-[0.85rem] text-white/65 flex flex-wrap gap-x-3 gap-y-1">
            <span className="font-semibold text-white/85">{s.story.source}</span>
            <HeroTime iso={s.story.publishedAt} />
            {d.ai && <span>{fr ? "Titre du pupitre IA" : "AI desk headline"}</span>}
            {s.sources.length > 1 && <span>{fr ? "Aussi : " : "Also: "}{s.sources.filter(x => x !== s.story.source).slice(0, 3).join(", ")}</span>}
          </p>
        </div>
      </div>
    </StoryLink>
    {art?.video && <button onClick={() => setAnimateArt(v => !v)} className="press min-h-11 mt-2 flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-signal">
      {animateArt ? <Pause className="w-4 h-4" aria-hidden="true" /> : <Play className="w-4 h-4" aria-hidden="true" />}
      {animateArt ? (fr ? "Arrêter l'animation" : "Stop cover animation") : (fr ? "Animer la couverture · 6 s" : "Animate this cover · 6 sec")}
    </button>}
    </div>
  );
}

/**
 * Our own production on the stage: the vertical video beside its headline.
 * It plays a silent preview while it is the active slide; the play button
 * restarts it with sound and holds the carousel until it ends or is paused.
 */
function OriginalStage({ o, onPlayingChange }: { o: Original; onPlayingChange: (v: boolean) => void }) {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const previewOk = usePreviewOk();
  // The silent preview is a large file. It waits until the page has finished loading and the
  // browser is idle, and stays off when the reader asked to save data or the connection is slow.
  const [afterLoad, setAfterLoad] = useState(false);
  useEffect(() => {
    const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (c?.saveData || /(^|-)2g$|^3g$/.test(c?.effectiveType ?? "")) return;
    let idle = 0;
    const go = () => { const ric = (window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number }).requestIdleCallback; idle = ric ? ric(() => setAfterLoad(true), { timeout: 3000 }) : window.setTimeout(() => setAfterLoad(true), 1500); };
    if (document.readyState === "complete") go(); else window.addEventListener("load", go, { once: true });
    return () => { window.removeEventListener("load", go); window.clearTimeout(idle); };
  }, []);
  const preview = previewOk && afterLoad;
  const [sound, setSound] = useState(false);
  const vid = useRef<HTMLVideoElement>(null);

  const start = () => {
    const v = vid.current;
    setSound(true);
    onPlayingChange(true);
    if (v) { if (!v.getAttribute("src") && o.fileUrl) v.src = o.fileUrl; v.muted = false; v.currentTime = 0; v.controls = true; v.loop = false; v.play().catch(() => {}); }
  };

  // Landscape films (the cinema specials) sit wide beside a narrower column of text.
  const wide = o.aspect === "16:9";
  return (
    <div className="relative overflow-hidden min-h-[420px] sm:min-h-[480px] lg:min-h-[540px] bg-night-2">
      {o.posterUrl && <img src={o.posterUrl} alt="" className="absolute inset-0 h-full w-full object-cover scale-125 blur-2xl opacity-40" aria-hidden="true" />}
      <div className="absolute inset-0 bg-[linear-gradient(100deg,rgba(6,24,28,0.96)_0%,rgba(6,24,28,0.7)_55%,rgba(6,24,28,0.4)_100%)]" aria-hidden="true" />
      <div className={`relative grid min-h-[inherit] items-center gap-6 p-5 sm:p-8 lg:p-10 ${wide ? "lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]" : "sm:grid-cols-[minmax(0,1fr)_auto]"}`}>
        <div className={`hero-in order-2 min-w-0 ${wide ? "lg:order-1" : "sm:order-1"}`}>
          <p className="flex flex-wrap items-center gap-2 text-[0.8rem] font-bold">
            <span className="bg-signal text-signal-ink px-2 py-0.5">{fr ? "Original AI Broadsheet" : "AI Broadsheet Original"}</span>
            <span className="text-signal">{originalKind(o, fr)}</span>
            <span className="text-white/75 tabular-nums">{mmss(o.durationSec)}</span>
          </p>
          <h2 className={`hl text-white leading-[1.02] mt-3 max-w-[20ch] text-balance ${wide ? "text-[1.8rem] sm:text-[2.3rem] lg:text-[2.6rem]" : "text-[2rem] sm:text-[2.6rem] lg:text-[3.2rem]"}`}>{o.title}</h2>
          <p className="font-serif text-white/80 text-[1.08rem] sm:text-[1.2rem] leading-relaxed mt-3 max-w-[56ch] line-clamp-3">{o.summary}</p>
          <button onClick={start} className="press mt-5 inline-flex items-center gap-2 bg-signal text-signal-ink font-bold px-5 py-2.5">
            <Volume2 className="h-5 w-5" aria-hidden="true" />
            {sound ? (fr ? "Revoir avec le son" : "Replay with sound") : (fr ? "Regarder avec le son" : "Watch with sound")}
          </button>
          <p className="mt-3 text-[0.85rem] text-white/65">
            {o.kind === "titles"
              ? (fr ? "Voix d'IA" : "AI voice")
              : (/^no narration/i.test(o.voice) ? (fr ? "Sous-titres, d'après " : "Captions, from ") : (fr ? "Voix d'IA, d'après " : "AI voice, from ")) + o.sources.map(x => x.name).slice(0, 3).join(", ")}
          </p>
          <Link to="/originals" hash={o.id} className="mt-2 inline-flex items-center gap-1 text-[0.85rem] font-semibold text-white/85 hover:text-signal">
            {fr ? "Sources, transcription et toutes nos vidéos" : "Sources, transcript and all our videos"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <div className={wide ? "order-1 lg:order-2 w-full" : "order-1 sm:order-2 justify-self-center sm:justify-self-end"}>
          <div className={`hero-in relative bg-black shadow-[0_18px_50px_rgba(0,0,0,0.55)] ${wide ? "aspect-video w-full" : "aspect-[9/16] h-[300px] sm:h-[400px] lg:h-[460px]"}`}>
            {o.fileUrl ? (
              <video
                ref={vid}
                src={preview || sound ? o.fileUrl : undefined}
                poster={o.posterUrl}
                muted
                loop
                playsInline
                autoPlay={preview}
                preload={preview ? "auto" : "none"}
                onEnded={() => onPlayingChange(false)}
                onPause={e => { if (sound && e.currentTarget.paused) onPlayingChange(false); }}
                onPlay={() => { if (sound) onPlayingChange(true); }}
                className="h-full w-full object-cover"
              >
                <track kind="captions" />
              </video>
            ) : o.posterUrl ? <img src={o.posterUrl} alt="" className="img-cover" /> : null}
            {!sound && (
              <button onClick={start} aria-label={`${fr ? "Lire" : "Play"}: ${o.title}`} className="press group absolute inset-0 grid place-items-center">
                <span className="play-ring grid place-items-center h-16 w-16 rounded-full bg-signal text-signal-ink group-hover:scale-105 transition-transform">
                  <Play className="h-7 w-7 translate-x-0.5" fill="currentColor" aria-hidden="true" />
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * A newsroom summary on the stage: its headline and dek beside its house cover
 * (typographic, never a publisher's photo), labelled as a summary of others' reporting.
 */
function ArticleStage({ a }: { a: NewsroomSummary }) {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const c = a[locale];
  return (
    <Link to="/article/$slug" params={{ slug: a.slug[locale] }} className="group lead-spread focus-visible:outline focus-visible:outline-2 focus-visible:outline-brass">
      <div className="lead-art relative overflow-hidden bg-night grid place-items-center p-4 sm:p-6">
        <NewsroomCover cover={a.cover} locale={locale} size="hero" className="hero-in w-full shadow-[0_18px_50px_rgba(0,0,0,0.45)]" evidence={coverEvidence(a)} />
      </div>
      <div className="lead-copy min-w-0 flex">
        <div className="w-full flex flex-col justify-center p-5 sm:p-7 border-l-[4px] border-signal">
          <p className="flex flex-wrap items-center gap-2 text-[0.8rem] font-bold">
            <span className="bg-signal text-signal-ink px-2 py-0.5">{fr ? "Résumé de la rédaction" : "Newsroom summary"}</span>
            <span className="text-signal">{FORMAT_LABEL[a.format]?.[locale]}</span>
          </p>
          <h2 className="hl lead-headline text-white mt-3 group-hover:underline decoration-signal decoration-2 underline-offset-4">
            <span>{keepNames(c.headline)}</span>
          </h2>
          {c.dek && <p className="font-serif text-white/80 text-[1.05rem] sm:text-[1.1rem] leading-relaxed mt-3 max-w-[56ch] line-clamp-3">{c.dek}</p>}
          <p className="mt-4 text-[0.85rem] text-white/65 flex flex-wrap gap-x-3 gap-y-1">
            <span>{fr ? "D'après " : "Reported from "}<span className="font-semibold text-white/85">{listOutlets(a.outlets.slice(0, 3), locale)}</span>{a.outlets.length > 3 ? ` +${a.outlets.length - 3}` : ""}</span>
            <HeroTime iso={a.createdAt} />
            <span>{fr ? "Écrit avec l'IA, vérifié contre chaque source" : "Written with AI, checked against every source"}</span>
          </p>
        </div>
      </div>
    </Link>
  );
}

/** Beside the stage: more of our own work, articles and videos, newest first. */
function OwnColumn({ items }: { items: OwnItem[] }) {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const now = useNow();
  const row = "group grid grid-cols-[72px_minmax(0,1fr)] gap-3 py-3 transition-transform duration-200 hover:translate-x-1";
  return (
    <aside className="frontpage-live min-w-0" aria-label={fr ? "Nos vidéos et les résumés de la rédaction" : "Our videos and newsroom summaries"}>
      <div className="flex items-baseline justify-between gap-3 pb-3 border-b-[3px] border-signal">
        <p className="font-bold text-[1.15rem]">{fr ? "Vidéos et résumés" : "Videos and summaries"}</p>
        <Link to="/originals" className="text-[0.85rem] font-semibold text-white/70 hover:text-signal">{fr ? "Tout voir" : "See all"}</Link>
      </div>
      <p className="text-[0.8rem] text-white/60 mt-2">{fr ? "Nos vidéos et nos résumés d'annonces officielles et de reportages d'autres médias, vérifiés contre leurs sources." : "Our videos, and summaries of official announcements and other outlets' reporting, checked against their sources."}</p>
      <ol className="mt-1">
        {items.slice(0, 6).map(x => {
          const art = x.kind === "article";
          const when = ownDate(x);
          const body = (
            <>
              <span className="relative block overflow-hidden bg-night-2 aspect-square" aria-hidden="true">
                {art
                  ? <NewsroomCover cover={x.article.cover} locale={locale} size="thumb" />
                  : x.original.posterUrl && <img src={x.original.posterUrl} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />}
                {!art && (
                  <span className="absolute left-1 bottom-1 grid place-items-center h-5 w-5 rounded-full bg-signal text-signal-ink" aria-hidden="true">
                    <Play className="h-3 w-3 translate-x-[1px]" fill="currentColor" />
                  </span>
                )}
              </span>
              <span className="min-w-0">
                <span className="text-[0.72rem] text-white/55 flex gap-2">
                  <time dateTime={when} className="text-signal font-semibold shrink-0" suppressHydrationWarning>{timeAgo(when, now, locale)}</time>
                  <span className="truncate">{art ? FORMAT_LABEL[x.article.format]?.[locale] : `${fr ? "Vidéo" : "Video"} · ${mmss(x.original.durationSec)}`}</span>
                </span>
                <span className="block font-semibold leading-snug mt-0.5 text-[0.92rem] line-clamp-3 group-hover:underline">
                  {art ? keepNames(x.article[locale].headline) : x.original.title}
                </span>
              </span>
            </>
          );
          return (
            <li key={art ? x.article.id : x.original.id} className="border-b border-white/10 last:border-0">
              {art
                ? <Link to="/article/$slug" params={{ slug: x.article.slug[locale] }} className={row}>{body}</Link>
                : <Link to="/originals" hash={x.original.id} className={row}>{body}</Link>}
            </li>
          );
        })}
      </ol>
      <Link to="/news" className="mt-3 inline-flex items-center gap-1 text-[0.85rem] font-semibold text-white/70 hover:text-signal">
        {fr ? "Les manchettes IA des autres médias" : "AI headlines from other outlets"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </aside>
  );
}

function HeroTime({ iso }: { iso: string }) {
  const { locale } = useLocale();
  const now = useNow();
  return <time dateTime={iso} suppressHydrationWarning>{timeAgo(iso, now, locale)}</time>;
}

/** Newest headlines with a ticking clock; new arrivals flash in and the counter bumps. */
function LiveColumn({ stories }: { stories: Story[] }) {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const now = useNow();
  const [clock, setClock] = useState<string | null>(null);
  const seen = useRef<Set<string> | null>(null);
  const [fresh, setFresh] = useState<Set<string>>(new Set());

  useEffect(() => {
    const tick = () => setClock(new Date().toLocaleTimeString(fr ? "fr-CA" : "en-CA", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [fr]);

  const list = stories.slice(0, 7);
  const ids = list.map(s => s.id).join(",");
  useEffect(() => {
    if (!seen.current) { seen.current = new Set(list.map(s => s.id)); return; }
    const arrived = list.filter(s => !seen.current!.has(s.id)).map(s => s.id);
    arrived.forEach(id => seen.current!.add(id));
    if (arrived.length) setFresh(new Set(arrived));
  }, [ids]); // eslint-disable-line react-hooks/exhaustive-deps

  const lastHour = now ? stories.filter(s => now - new Date(s.publishedAt).getTime() < 3600_000).length : null;

  return (
    <aside className="frontpage-live min-w-0" aria-label={fr ? "Fil en direct" : "Live feed"}>
      <div className="flex items-baseline justify-between gap-3 pb-3 border-b-[3px] border-signal">
        <p className="flex items-center gap-2 font-bold text-[1.15rem]"><span className="live-dot" aria-hidden="true" />{fr ? "En direct" : "Live"}</p>
        <p className="tabular-nums text-white/70 text-[0.9rem]" aria-live="off" suppressHydrationWarning>{clock ?? " "}</p>
      </div>
      {lastHour !== null && (
        <p key={lastHour} className="count-bump text-[0.8rem] text-white/60 mt-2">
          {lastHour > 0
            ? (fr ? `${lastHour} nouvelle${lastHour === 1 ? "" : "s"} dans la dernière heure` : `${lastHour} ${lastHour === 1 ? "story" : "stories"} in the last hour`)
            : (fr ? "Les dernières nouvelles de nos sources" : "Latest from our sources")}
        </p>
      )}
      <ol className="live-headlines mt-1" aria-live="polite">
        {list.map(s => (
          <li key={s.id} className={`border-b border-white/10 last:border-0 ${fresh.has(s.id) ? "live-in" : ""}`}>
            <StoryLink s={s} className="group block py-3 transition-transform duration-200 hover:translate-x-1">
              <p className="text-[0.75rem] text-white/55 flex gap-2">
                <time dateTime={s.publishedAt} className="text-signal font-semibold" suppressHydrationWarning>{timeAgo(s.publishedAt, now, locale)}</time>
                <span className="truncate">{s.source}</span>
              </p>
              <p className="font-semibold leading-snug mt-0.5 group-hover:underline">{display(s, locale).title}</p>
            </StoryLink>
          </li>
        ))}
      </ol>
    </aside>
  );
}
