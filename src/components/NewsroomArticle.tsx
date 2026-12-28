/**
 * A newsroom summary's page: our headline, summary text and cover, written with AI from
 * other outlets' reporting, with every fact tied to the outlet that reported it. The
 * reporting is theirs, so the page has no byline: it says what it is and who reported.
 *
 * Built from the Dispatch page's parts (DispatchArticle.tsx): "In 30
 * seconds", the reading-depth switch, "Who reported what", Listen, Report an
 * error and Your take. Added here: the AI label, a topic photo with its credit,
 * section headings, our own background pages, FAQ, further reading
 * and related articles.
 */
import { AiBadge } from "./Trust";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, BookOpen, ExternalLink } from "lucide-react";
import { useMemo, useRef, type ReactNode } from "react";
import { useLocale } from "@/lib/locale-context";
import { localePath } from "@/lib/seo";
import { splitMarkers, stripMarkers, type DispatchSource } from "@/lib/dispatch";
import { creditWord, FORMAT_LABEL, SECTION_HEADING, openQuestionOf, type NewsroomArticle, type NewsroomSummary } from "@/lib/newsroom";
import { deskLabel, deskOfSummary } from "@/lib/desks";
import type { Locale } from "@/lib/i18n";
import { Photo, PhotoCredit, photoFor } from "./look/Photo";
import { COVERS, pencilFor } from "@/lib/cover-specs";
import { pencilHtml } from "@/editions/pencil";
import { FollowButton } from "./look/OpenQuestions";
import { usePens } from "./editions/Islands";
import { StoryPassage } from "./editions/Front";
import { typeHtml } from "@/editions/type";
import { COVER_ART } from "@/lib/cover-art";
import { ThirtySecondsPen } from "./look/ThirtySeconds";
import { NewsroomGrid } from "./NewsroomLead";
import { keepNames, listOutlets } from "./Dispatch";
import { Chip, DepthSwitch, EaseHeight, Ledger, Listen, ReportError, clock, useDepth } from "./DispatchArticle";
import { YourTake } from "./YouthKit";
import { ShareBar } from "./ShareBar";
import { ArticleTools } from "./MobileApp";

const COPY = {
  en: {
    word: "Newsroom summary",
    label: (o: string, m: string) => `A newsroom summary of reporting by ${o}, written with AI (${m}) and checked automatically against that reporting. The reporting is theirs.`,
    fromOwn: (o: string, checks: string, m: string) => `Written with AI (${m}) from what ${o} published itself, and checked automatically against it.${checks ? ` Second check: ${checks}.` : ""} What a company says about itself is marked as its claim.`,
    how: "How newsroom summaries are made",
    story: "The story",
    expert: "For specialists",
    plainNote: "The plain version: the same news in everyday words.",
    unfolded: "How it unfolded",
    unfoldedSub: "Times as the sources state them.",
    sources: "Sources",
    sourcesSub: "Every fact in this summary comes from these reports. Read them in full.",
    readAt: "Read at",
    reported: "Published",
    official: "Own announcement",
    faq: "Questions readers ask",
    further: "On AI Broadsheet",
    furtherSub: "Our own guides for the background.",
    background: "Background from our guide",
    related: "More newsroom summaries",
    words: (n: number) => `${Math.max(1, Math.round(n / 220))} min read`,
    published: "Published",
    updated: "Updated",
  },
  fr: {
    word: "Résumé de la rédaction",
    label: (o: string, m: string) => `Résumé de la rédaction des reportages de ${o}, rédigé avec l'IA (${m}) et vérifié automatiquement contre ces reportages. Le reportage est le leur.`,
    fromOwn: (o: string, checks: string, m: string) => `Texte rédigé avec l'IA (${m}) à partir de ce que ${o} a publié, et vérifié automatiquement contre cette source.${checks ? ` Deuxième vérification : ${checks}.` : ""} Ce qu'une entreprise dit d'elle-même est présenté comme son affirmation.`,
    how: "Comment sont faits les résumés de la rédaction",
    story: "Le résumé",
    expert: "Pour les spécialistes",
    plainNote: "La version simple : la même nouvelle, en mots de tous les jours.",
    unfolded: "Le déroulement",
    unfoldedSub: "Les moments tels que les sources les donnent.",
    sources: "Sources",
    sourcesSub: "Chaque fait de ce résumé vient de ces reportages. Lisez-les en entier.",
    readAt: "Lire sur",
    reported: "Publié",
    official: "Annonce officielle",
    faq: "Les questions des lecteurs",
    further: "Sur AI Broadsheet",
    furtherSub: "Nos propres guides, pour le contexte.",
    background: "Contexte tiré de notre guide",
    related: "Autres résumés de la rédaction",
    words: (n: number) => `${Math.max(1, Math.round(n / 220))} min de lecture`,
    published: "Publié",
    updated: "Mis à jour",
  },
} as const;

/** The colour of the opening field, by desk. */
const TONE = { canada: "", ai: "is-coral", robotics: "is-sky", tech: "", people: "is-sky" } as const;

const MODEL = { claude: "Claude", gemini: "Gemini", openai: "OpenAI" } as const;

function longDate(iso: string, locale: Locale) {
  return new Date(iso).toLocaleDateString(locale === "fr" ? "fr-CA" : "en-CA", { timeZone: "America/Toronto", year: "numeric", month: "long", day: "numeric" });
}

/** A paragraph with its source badges ([s1] → the outlet) and background links ([b1] → our guide). */
function Para({ p, bySrc, bg }: { p: string; bySrc: Map<string, DispatchSource>; bg: Map<string, { path: string; title: string }> }) {
  const { locale } = useLocale();
  return (
    <p>
      {splitMarkers(p).map((run, i) => {
        const srcs = run.keys.map(k => bySrc.get(k)).filter((s): s is DispatchSource => !!s);
        const refs = run.keys.map(k => bg.get(k)).filter((b): b is { path: string; title: string } => !!b);
        if (srcs.length + refs.length === 0) return <span key={i}>{run.text}</span>;
        // The last word travels with its badges so a badge never starts a line on its own.
        const m = run.text.match(/^([\s\S]*?)(\S+)$/);
        return (
          <span key={i}>
            {m ? m[1] : run.text}
            <span className="whitespace-nowrap">
              {m ? m[2] : ""}
              {srcs.map(s => (
                <a key={s.key} href={s.url} target="_blank" rel="noopener" title={s.outlet} aria-label={`${locale === "fr" ? "Source :" : "Source:"} ${s.outlet}`}
                  className="ml-1 inline-flex h-[1.25em] min-w-[1.25em] -translate-y-[0.15em] items-center justify-center rounded-full bg-night px-1 align-middle font-sans text-[0.68em] font-bold text-white no-underline hover:bg-lake">
                  {s.key.slice(1)}
                </a>
              ))}
              {refs.map(b => (
                <a key={b.path} href={localePath(b.path, locale)} title={b.title}
                  className="ml-1 inline-flex h-[1.25em] -translate-y-[0.15em] items-center gap-0.5 rounded-full border border-lake px-1.5 align-middle font-sans text-[0.66em] font-bold text-lake no-underline hover:bg-lake hover:text-white">
                  <BookOpen className="h-[1em] w-[1em]" aria-hidden="true" />{locale === "fr" ? "Guide" : "Guide"}
                </a>
              ))}
            </span>
          </span>
        );
      })}
    </p>
  );
}

function Timeline({ a, locale }: { a: NewsroomArticle; locale: Locale }) {
  const L = COPY[locale];
  const c = a[locale];
  const bySrc = new Map(a.sources.map(s => [s.key, s]));
  if (c.timeline.length === 0) return null;
  return (
    <section aria-labelledby="nr-unfold-h">
      <h2 id="nr-unfold-h" className="hl text-[1.2rem]">{L.unfolded}</h2>
      <p className="meta mt-1">{L.unfoldedSub}</p>
      <ol className="mt-4 relative border-l-2 border-night pl-5 grid gap-5">
        {c.timeline.map((e, i) => (
          <li key={i} className="relative">
            <span aria-hidden="true" className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-night bg-signal" />
            <p className="text-[0.85rem] font-bold text-brass-ink">{e.when}</p>
            <p className="mt-0.5 leading-snug">{e.text}</p>
            <p className="mt-2 flex flex-wrap gap-1.5">{e.src.map(k => bySrc.get(k) && <Chip key={k} s={bySrc.get(k)!} />)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Block({ id, title, sub, children, className = "" }: { id: string; title: string; sub?: string; children: ReactNode; className?: string }) {
  return (
    <section aria-labelledby={id} className={className}>
      <h2 id={id} className="hl text-[1.2rem]">{title}</h2>
      {sub && <p className="meta mt-1">{sub}</p>}
      {children}
    </section>
  );
}

/** "A newsroom summary of reporting by …, written with AI" — on every summary. */
export function NewsroomLabel({ a, dark = false, className = "" }: { a: NewsroomArticle; dark?: boolean; className?: string }) {
  const { locale } = useLocale();
  const names = (official: boolean) => { const n = [...new Set(a.sources.filter(s => s.official === official).map(s => s.outlet))]; return n.length ? listOutlets(n, locale) : ""; };
  const own = names(true), others = names(false), m = MODEL[a.model] ?? "AI";
  return (
    <p className={`text-[0.92rem] leading-snug ${dark ? "text-white/80" : "text-muted-ink"} ${className}`}>
      {own ? COPY[locale].fromOwn(own, others, m) : COPY[locale].label(others, m)}{" "}
      <Link to="/standards" hash="newsroom" className={`font-semibold underline underline-offset-2 ${dark ? "text-signal" : "text-lake"} hover:no-underline`}>{COPY[locale].how}</Link>
    </p>
  );
}

export function NewsroomArticleView({ a, related }: { a: NewsroomArticle; related: NewsroomSummary[] }) {
  const { locale } = useLocale();
  const L = COPY[locale];
  const c = a[locale];
  const headText = keepNames(c.headline);
  // One object per headline: React rewrites the markup of every new one. typeHtml escapes the words.
  const heading = useMemo(() => ({ __html: typeHtml(headText, { wide: 40, narrow: 56, plain: !COVERS[a.id] }) }), [headText, a.id]);
  const desk = deskOfSummary(a);
  const photo = photoFor(a);
  // The pencil, on a page a person made. pencilHtml escapes its words.
  const quoted = useMemo(() => { const p = pencilFor(a, locale); return p && { __html: pencilHtml(p) }; }, [a, locale]);
  const by = creditWord({ official: a.sources.length > 0 && a.sources.every(s => s.official) }, locale);
  const drawn = COVER_ART[a.id];
  const open = openQuestionOf(a);
  const [depth, setDepth] = useDepth();
  // Pens at the bottom of the screen: the story is paper (owner, 24 Dec 2026).
  const paper = useRef<HTMLDivElement>(null);
  usePens(paper, { id: `${a.id}:${locale}`, title: c.headline, select: ".nr-prose p", again: depth });
  const bySrc = useMemo(() => new Map(a.sources.map(s => [s.key, s])), [a]);
  const bg = useMemo(() => new Map(a.background.map(b => [b.key, { path: b.path, title: b.title[locale] }])), [a, locale]);
  const sources = [...a.sources].sort((x, y) => x.publishedAt.localeCompare(y.publishedAt));
  const outlets = [...new Set(sources.map(s => s.outlet))];
  const words = c.sections.flatMap(s => s.paras);
  // The depth switch measures each depth's length; "expert" is the article plus the specialists' notes.
  const depthBody = { plain: c.body.plain, standard: words, expert: [...words, ...c.body.expert] };
  const own = a.sources.some(s => s.official);
  const spoken = useMemo(() => [
    own ? (locale === "fr" ? "Un résumé de la rédaction d'AI Broadsheet, rédigé avec l'IA, à partir d'une annonce officielle." : "An AI Broadsheet newsroom summary of an official announcement, written with AI.") : locale === "fr" ? "Un résumé de la rédaction d'AI Broadsheet, rédigé avec l'IA, de reportages d'autres médias." : "An AI Broadsheet newsroom summary of other outlets' reporting, written with AI.",
    `${c.headline}.`, c.dek, ...words.map(stripMarkers),
    `${by} ${listOutlets(outlets, locale)}.`,
  ].join("\n\n").slice(0, 4000), [c, words, outlets, locale, by, own]);

  const further = [
    ...a.background.map(b => ({ path: b.path, label: b.title[locale] })),
    ...c.links,
  ].filter((x, i, all) => all.findIndex(y => y.path === x.path) === i).slice(0, 5);

  const sectionsView = (
    <div className="prose-mw nr-prose mt-6">
      {c.sections.map(s => (
        <div key={s.kind} data-kind={s.kind}>
          {SECTION_HEADING[s.kind][locale] && <h2>{SECTION_HEADING[s.kind][locale]}</h2>}
          {s.kind === "background" && <p className="text-[0.85rem]! font-sans! font-semibold! text-muted-ink! mb-2!">{L.background}</p>}
          {s.paras.map((p, i) => <Para key={i} p={p} bySrc={bySrc} bg={bg} />)}
        </div>
      ))}
    </div>
  );

  return (
    <article lang={locale === "fr" ? "fr-CA" : "en-CA"} className="nr-article">
      <header>
        <div className={`lk-art ${TONE[desk]}`}>
          <div className="lk-tx">
            <p className="lk-top-line">
              <Link to="/">{locale === "fr" ? "À la une" : "Front page"}</Link>
              <Link to="/news" search={{ section: desk }}>{deskLabel(desk, locale)}</Link>
              <span>{FORMAT_LABEL[a.format][locale]}</span>
            </p>
            <h1 className="lk-h" dangerouslySetInnerHTML={heading} />
            {c.dek && <p className="lk-intro">{c.dek}</p>}
            <p className="lk-meta">
              <Link to="/standards" hash="ai"><AiBadge kind="summary" /></Link>{" "}
              <time dateTime={a.createdAt} suppressHydrationWarning>{longDate(a.createdAt, locale)}</time>
              {a.updatedAt.slice(0, 16) !== a.createdAt.slice(0, 16) && <> · {L.updated} <time dateTime={a.updatedAt} suppressHydrationWarning>{longDate(a.updatedAt, locale)}</time></>}
              {" · "}{L.words(a.words[locale])}<br />
              {by} <a href="#sources">{listOutlets(outlets, locale)}</a>
            </p>
          </div>
          {(drawn || photo) && <div className={`lk-ph ${drawn ? "is-drawn" : ""}`}>{drawn ? <img src={drawn.src} width={drawn.width} height={drawn.height} alt={drawn.alt[locale]} fetchPriority="high" /> : photo && <Photo image={photo} eager sizes="(max-width: 900px) 100vw, 50vw" />}</div>}
          {!drawn && !photo && quoted && <div className="lk-ph is-quote" dangerouslySetInnerHTML={quoted} />}
        </div>
        <div className="container-mw">{drawn ? <p className="lk-cred">{drawn.label[locale]}.</p> : <PhotoCredit image={photo} />}</div>
      </header>

      <div className="container-mw pt-6 sm:pt-8">
        <NewsroomLabel a={a} className="max-w-[80ch]" />
        <ArticleTools title={c.headline} summary={c.dek} source={locale === "fr" ? "Résumé de la rédaction d'AI Broadsheet" : "AI Broadsheet newsroom summary"} publishedAt={a.createdAt} />
        <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1fr)_340px] items-start">
          <ThirtySecondsPen id={a.id} slug={a.slug[locale]} title={c.headline} lines={c.thirty} />
          <div className="grid gap-6 mt-6">
            <div className="lk-listen"><Listen d={a} audio={false} text={spoken} /></div>
            {open && (
              <div className="lk-box">
                <h2 className="lk-h">{locale === "fr" ? "On ne le sait pas encore" : "We don't know yet"}</h2>
                <p>{open.text[locale]}</p>
                <FollowButton q={open} />
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="container-mw pt-12 sm:pt-14 grid gap-x-12 gap-y-12 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div ref={paper} className="min-w-0 max-w-[760px]">
          {a.format === "timeline" && <Timeline a={a} locale={locale} />}
          <section aria-labelledby="nr-story-h" className={a.format === "timeline" ? "mt-12" : ""}>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="nr-story-h" className="masthead-serif text-[1.75rem] sm:text-[2.05rem] leading-tight">{L.story}</h2>
              <DepthSwitch value={depth} onChange={setDepth} body={depthBody} />
            </div>
            <EaseHeight k={depth}>
              {depth === "plain" ? (
                <div className="prose-mw nr-prose mt-6">
                  <p className="text-[0.9rem]! font-sans! text-muted-ink!">{L.plainNote}</p>
                  {c.body.plain.map((p, i) => <Para key={i} p={p} bySrc={bySrc} bg={bg} />)}
                </div>
              ) : (
                <>
                  {sectionsView}
                  {depth === "expert" && c.body.expert.length > 0 && (
                    <div className="prose-mw nr-prose mt-2 border-l-[4px] border-brass pl-5">
                      <h2 className="mt-2!">{L.expert}</h2>
                      {c.body.expert.map((p, i) => <Para key={i} p={p} bySrc={bySrc} bg={bg} />)}
                    </div>
                  )}
                </>
              )}
            </EaseHeight>
          </section>

          <div className="mt-6 border-t border-line pt-5 grid gap-3">
            <NewsroomLabel a={a} />
            <ReportError title={c.headline} />
          </div>
        </div>

        <aside className="min-w-0 grid gap-10 content-start">
          {a.format !== "timeline" && <Timeline a={a} locale={locale} />}
          <Block id="nr-sources-h" title={L.sources} sub={L.sourcesSub}>
            <ol id="sources" className="mt-3 scroll-mt-24">
              {sources.map(s => (
                <li key={s.key} className="py-3 border-b border-line">
                  <a href={s.url} target="_blank" rel="noopener" className="group flex gap-3">
                    <span className="mt-0.5 inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-night px-1.5 text-[0.78rem] font-bold text-white tabular-nums">{s.key.slice(1)}</span>
                    <span className="min-w-0">
                      <span className="block font-bold text-[0.92rem]">{s.outlet}{s.official && <span className="ml-2 text-[0.75rem] font-semibold text-brass-ink">{L.official}</span>}</span>
                      <span className="block leading-snug group-hover:underline" lang={s.lang === "fr" ? "fr" : "en"}>{s.title}</span>
                      <time dateTime={s.publishedAt} className="meta mt-1 block" suppressHydrationWarning>{L.reported} {clock(s.publishedAt, locale)}</time>
                      <span className="mt-0.5 inline-flex items-center gap-1 text-[0.85rem] font-semibold text-lake">{L.readAt} {s.outlet}<ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /></span>
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </Block>
          {further.length > 0 && (
            <Block id="nr-further-h" title={L.further} sub={L.furtherSub}>
              <ul className="mt-3 grid gap-2">
                {further.map(l => (
                  <li key={l.path}>
                    <a href={localePath(l.path, locale)} className="group flex items-start justify-between gap-3 border border-line bg-surface p-3 hover:border-night">
                      <span className="font-semibold leading-snug group-hover:underline">{l.label}</span>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-lake" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </Block>
          )}
        </aside>
      </div>

      <div className="container-mw"><StoryPassage id={a.id} /></div>

      <div className="container-mw pt-12 sm:pt-14">
        <div className="relative pt-3 border-t-[3px] border-night">
          <span className="absolute left-0 -top-[3px] h-[3px] w-14 bg-signal" aria-hidden="true" />
          <Ledger d={a} />
        </div>
      </div>

      <div className="container-mw pt-12 sm:pt-14 grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 max-w-[760px]">
          {c.faq.length > 0 && (
            <section aria-labelledby="nr-faq-h" id="faq">
              <h2 id="nr-faq-h" className="masthead-serif text-[1.75rem] sm:text-[2.05rem] leading-tight">{L.faq}</h2>
              <div className="mt-4 border-t-[3px] border-night">
                {c.faq.map((f, i) => (
                  <details key={i} className="nr-faq group border-b border-line" open={i === 0}>
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-4 font-bold text-[1.08rem] leading-snug [&::-webkit-details-marker]:hidden">
                      <span>{f.q}</span>
                      <span aria-hidden="true" className="nr-faq-mark mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-night text-[0.9rem] leading-none">+</span>
                    </summary>
                    <p className="pb-5 font-serif text-[1.12rem] leading-relaxed max-w-[64ch]">{f.a}</p>
                  </details>
                ))}
              </div>
            </section>
          )}
          <ShareBar url={`/article/${a.slug[locale]}`} title={c.headline} text={`${c.headline}\n${c.dek}`} campaign="article" className={c.faq.length > 0 ? "mt-12" : "mt-6"} />
          <YourTake dispatchId={a.id} headline={c.headline} className="mt-6" />
        </div>
      </div>

      {related.length > 0 && (
        <div className="container-mw pt-14">
          <h2 className="masthead-serif text-[1.75rem] sm:text-[2.05rem] leading-tight mb-5">{L.related}</h2>
          <NewsroomGrid items={related} columns={4} />
        </div>
      )}
    </article>
  );
}
