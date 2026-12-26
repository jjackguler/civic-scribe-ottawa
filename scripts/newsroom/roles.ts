/**
 * The editorial team. Each desk is a separate model call with its own role
 * prompt plus the house voice, and each one's verdict is kept with the article.
 *
 *   reporter   → writes the English article from the sources (and our own background text only)
 *   copy       → mechanical fact guard + house style; one rewrite pass when it fails
 *   standards  → checks the charter; a fail is never published
 *   translator → Canadian French, same guard, one retry
 *   seo        → titles, dek, meta description, slugs, keywords, FAQ, internal links
 *   designer   → article format and the typographic house cover
 */
import { VALUES, editorialGate } from "../../src/lib/editorial";
import type { DispatchSource } from "../../src/lib/dispatch-types";
import {
  COVER_COLORS, COVER_MOTIFS, FORMATS, TOPIC_KICKER, TOPIC_MOTIF, countWords, slugify, stripAllMarkers,
  type ArticleFormat, type Cover, type CoverText, type Faq, type RoleName, type RoleNote,
} from "../../src/lib/newsroom-types";
import { IDEAS, PICTURE_TONES, pictureFor, readPicture, THINGS } from "../../src/editions/pictures";
import type { Models } from "./models";
import { alignFrench, markerKeys, mergeRewrite, shapeDraft, toRaw, type Draft, type RawDraft } from "./shape";
import { copiedSentences, draftFields, factGuard, overlapProblems, splitSentences, styleProblems } from "./guard";
import type { LinkOption, Passage } from "./library";
import { DEFAULT_DIRECTIVES, directivesPrompt, type Directives } from "./directives";

/** The owner's directives for this run (newsroom/DIRECTIVES.md); run.ts sets them once. */
let DIRECTIVES: Directives = DEFAULT_DIRECTIVES;
export function useDirectives(d: Directives) { DIRECTIVES = d; }

/**
 * Same house voice as src/lib/editorial.ts (HOUSE_VOICE), copied by hand
 * because the pipeline runs outside the site bundle. Keep them in sync.
 */
export const HOUSE_VOICE = `House voice of AI Broadsheet (applies to everything you write):
- Human-centred: where the sources allow, say what the news means for people (rights, work, privacy, children, safety, democracy). Never invent an impact the sources don't support.
- Evidence and independence: facts come only from the supplied sources; never invent names, numbers, quotes, motives or consequences. Attribute claims, acknowledge uncertainty and keep reporting independent of advertisers and political parties.
- Democracy and human rights: uphold civil liberties, freedom of expression and accountable institutions. Report human-rights violations clearly when supported by the sources; do not turn reporting into party-political advocacy.
- Dignity: never demean any person or group; no stereotypes; no language that ranks one race, nation, religion or group above another. Report hateful acts as harms, never repeat slurs.
- Freedom of belief and conscience: respect freedom of thought, conscience, religion, belief and non-belief, including the freedom to practise a religion, hold or change a belief, or hold no religious belief. Treat religious and non-religious people, including agnostics and atheists, with equal fairness. Never mock, demean or discriminate against anyone because of faith, conscience or worldview. Never describe founders' or staff's personal beliefs.
- Family-safe: no sexual, erotic or graphic detail of any kind. If a story involves abuse, describe the harm and the response only, without detail.
- Balanced: neither fear nor hype about technology; no sensational words, no exclamation marks.`;

export type Event = {
  id: string;
  topic: string;
  lens: string[];
  sources: DispatchSource[];
  /** Each outlet's excerpt, aligned with `sources`. */
  excerpts: string[];
  background: (Passage & { key: string })[];
  /** "canada" when any of its reports is about Canada (the owner's focus ranks these first). */
  region?: "canada" | "world";
  /** How many other outlets' reports were gathered because the first ones were too thin. */
  gathered?: number;
  /** How many web pages the research step (research.ts) cited for this event. Such articles wait for the editor. */
  researched?: number;
  /** Set for the morning roundup slot (several separate Canadian stories, one article). */
  brief?: { title: { en: string; fr: string } };
};

export type Outcome<T> = { ok: true; value: T; note: RoleNote } | { ok: false; note: RoleNote };

const now = () => new Date().toISOString();
const note = (role: RoleName, model: string, verdict: RoleNote["verdict"], notes: string[]): RoleNote => ({ role, model, at: now(), verdict, notes: notes.slice(0, 20) });

/** Everything the fact guard accepts for this event: the reporting plus our own background text. */
/**
 * Each source's publication date, as the reporter sees it ("published") and as it would write it:
 * "2026-10-26", "Monday, October 26, 2026", "lundi 26 octobre 2026". The date is in the material we
 * hand the model, so writing it is not an invented fact. Toronto time, like the rest of the site.
 */
export function publishedWords(iso: string | undefined): string {
  const d = iso ? new Date(iso) : null;
  if (!d || Number.isNaN(d.getTime())) return "";
  const o = { weekday: "long", year: "numeric", month: "long", day: "numeric", timeZone: "America/Toronto" } as const;
  const day = d.toLocaleDateString("en-CA", { timeZone: "America/Toronto" });
  return `(${day}; ${d.toLocaleDateString("en-US", o)}; ${d.toLocaleDateString("fr-CA", o)})`;
}

export function sourceText(e: Event, lang: "en" | "fr" | "both" = "both"): string {
  const reporting = e.sources.map((s, i) => `${s.outlet}: ${s.title}. ${e.excerpts[i] ?? ""} ${publishedWords(s.publishedAt)}`).join("\n");
  const bg = e.background.map(b => [lang !== "fr" ? b.text.en : "", lang !== "en" ? b.text.fr : "", b.title.en, b.title.fr].join(" ")).join("\n");
  // The brief's own name ("Canadian AI Brief") is our label, not a fact from the reporting.
  const label = e.brief ? `\n${e.brief.title.en}. ${e.brief.title.fr}.` : "";
  return `${reporting}\n${bg}${label}`;
}

const sourcesFor = (e: Event) => e.sources.map((s, i) => ({
  key: s.key, outlet: s.outlet, official: s.official, published: s.publishedAt, lang: s.lang, headline: s.title, excerpt: e.excerpts[i] ?? "",
}));
const backgroundFor = (e: Event, lang: "en" | "fr") => e.background.map(b => ({ key: b.key, page: b.page, title: b.title[lang], text: b.text[lang] }));

const RULES = `Hard rules:
- Facts ONLY from the sources' headlines and excerpts. Do not add any name, number, date, place, quote, motive, reaction or consequence that is not written there. Nothing from memory: no history, no earlier products, no figures you remember.
- Background ONLY from the "background" passages you are given (our own pages), cited with their [bN] marker, and only in article.background. If none fits the story, leave article.background empty.
- Keep every name, product name and number exactly as written in the sources (no unit or currency conversion). Never count the outlets.
- Our own words: never copy a sentence from a source; never reuse more than 8 words in a row from a source, except names, titles and direct quotes, which must be in quotation marks and attributed by name.
- Start sentences with a name from the sources or a plain function word (It, This, The, Whether, Both…). Never "Experts", "Critics", "Analysts", "Observers", "Today", "Yesterday".
- Plain verbs, short sentences, active voice. No hype, no exclamation marks, no questions in the headline, no ALL CAPS.
- A prediction, a promise or a figure from one party is a claim: write it in their name ("Northwind says…"), never as fact. Never present speculation as fact.
- If the sources disagree on a fact, give each version, attributed.`;

const SHAPE = `Return JSON:
{"headline": 50-95 characters, who did what, active voice, a statement,
 "dek": 1-2 sentences under the headline (at most 40 words) that add the most important detail,
 "news": one sentence, at most 25 words: the news,
 "thirty": exactly 3 lines, each at most 14 words, that tell the story in 30 seconds,
 "confirmed": 0-4 [{"text", "src": ["s1","s3"]}] facts stated as fact by two or more independent outlets (a company, lab or agency announcing its own news goes in "claimed", by that party),
 "claimed": 0-4 [{"text", "by", "src": [...]}] statements made by someone, in their name ("by" is that party as named in the sources; "text" written as "X says…"),
 "unknown": 1-3 short lines naming what the sources leave open, phrased neutrally ("Whether…", "When…", "How much…"), never speculating,
 "matters": at most 2 plain sentences on what this changes for an ordinary person, ONLY as far as the sources say; if they say nothing about impact, say plainly what is different now,
 "article": {
   "news": 2 paragraphs. The first is ONE sentence of at most 28 words: who did what, and the detail that makes it news. The second gives the facts a reader needs next: how many, for whom, from when, where,
   "matters": 1 paragraph of 2-3 sentences, straight after the news: what this changes for a person (rights, work, privacy, children, safety, money), only as far as the sources support it,
   "details": 1-3 paragraphs, one point each: how it works, the numbers, who said what,
   "limits": 0-2 paragraphs: what the announcing party leaves out or puts in the small print, what another source says against it, what a figure does not show. Empty when the sources give nothing of the kind,
   "background": 0-2 paragraphs from the background passages only, each sentence ending with its [bN] marker,
   "next": 1 paragraph of 1-2 sentences: the next date, step or decision the sources give, or plainly what they leave open
 },
 "plain": an ARRAY of 2 short paragraph strings for someone new to AI: the same news in everyday words, every technical term explained,
 "expert": an ARRAY of 1-3 short paragraph strings for specialists: the precise terms and figures the sources give, and where the outlets' accounts differ,
 "timeline": [{"when", "text", "src"}] ONLY for times or dates the sources themselves state ("when" copied as written); otherwise []}

Markers: end every sentence in "article", "plain" and "expert" that carries a fact with the source marker(s) it comes from, like "[s2]" or "[s1,s3]" ([bN] for background).
Building the story: this order is ours and every story follows it. Never follow the order of a source's paragraphs, and never its angle just because it comes first: decide what the news is for a reader, then lead with that. Short paragraphs: one idea, at most 3 sentences. No paragraph repeats another; "news" and "matters" must not say the same thing.
Length: "article" should be 200 to 400 words WHEN the reporting supports it. If it supports less, write less (never under 120 words): a short, exact article is better than a padded one. Never repeat a point or fill with generalities. If the reporting can't support 120 words of real information, return {"skip": true, "reason": "..."}.
Shape: "article" is an object whose values are ARRAYS of paragraph strings, e.g. {"news": ["…[s1]", "…[s2]"], "matters": ["…"], "details": ["…"], "limits": [], "background": [], "next": ["…"]}.`;

// ── reporter ───────────────────────────────────────────────────────────────
const REPORTER = `You are the reporter at the AI Broadsheet Newsroom, a bilingual (English / Canadian French) human-centred AI news site in Canada. You write ONE newsroom summary in English of ONE event, from the reporting of the outlets you are given, each as {key, outlet, official, published, lang, headline, excerpt}. "official": true means the outlet is the company, lab or government announcing its own news. Our headline, our structure, our words; their facts, credited. It is a summary of their reporting, not reporting of our own: never write "we reported", "we learned", "our reporting", "our investigation" or "AI Broadsheet has learned"; every fact is attributed to the outlet that reported it. When only one outlet reported the event, say so plainly in the text ("according to <outlet>") and never present it as confirmed by others. When the outlet is a press-release wire (GlobeNewswire, Newswire.ca), the announcing party is the company or organization that issued the release: write every statement in its name ("Acme says…", "in a news release"), never as fact, and leave out its marketing language (awards, "leading", "best", "revolutionary").

${SHAPE}

${RULES}

${HOUSE_VOICE}`;

/** The morning roundup: several separate Canadian stories in one article, each credited on its own. */
export const briefPrompt = (t: { en: string }) => `

This run is the morning "${t.en}" slot. The sources are SEVERAL SEPARATE Canadian AI stories, not one event. Write ONE roundup article in the shape above:
- "headline": starts with "${t.en}: " and then names the most useful item for readers in Canada.
- "article.news": one paragraph per item, most useful for readers in Canada first, 2-3 sentences each, each with its own [sN] marker. Credit each item to its outlet or the party announcing it.
- "article.details": what each item confirms or claims (in the party's name). "article.next": what the items leave open. "article.matters": what the items mean for people in Canada, only as far as the sources say.
- Never link the items to each other or suggest one caused another unless a source says so. One outlet alone never confirms a fact: use "claimed".
- "thirty": one line each for the three most useful items.
Return {"skip": true, "reason": "..."} only if fewer than three items have enough reporting for two sentences each.`;

/** Researched events (research.ts): the excerpts are short passages quoted from web pages, so copying is the main risk. */
export const RESEARCHED_NOTE = "The excerpts are short passages quoted word for word from web pages. Restate every fact in new words and new sentence order: never reuse five or more words in a row from an excerpt unless you put them in quotation marks and name who said them. Every paragraph, including \"matters\", carries source markers; if the sources say nothing about why it matters to people, write one short paragraph that says what is different now, with its markers.";

/** Stories written from the party's own page (official first, 26 Dec 2026): what the reporter does with it. */
export const OFFICIAL_NOTE = "The sources marked official: true are the announcing party's own words: write the story from them, not about how others covered it. A company praises itself, so leave out its praise and answer what a reader would ask: what it does, for whom, from when, at what price, with which limits and exceptions. Small print (daily limits, regions, beta, test conditions) belongs in the story, not at the end. Sources that are not official are a second check: use them to confirm, to correct or to add what the party left out, and credit them by name. If two sources, or two documents of the same party, give different figures for the same thing, say so high up, with both figures and who gives each.";

export async function reporter(m: Models, e: Event): Promise<Outcome<Draft>> {
  const notes = [...(!e.brief && e.sources.some(s => s.official) ? [OFFICIAL_NOTE] : []), ...(e.researched ? [RESEARCHED_NOTE] : [])];
  const input = JSON.stringify({ event: { topic: e.topic, peopleSide: e.lens, ...(e.brief ? { slot: e.brief.title.en } : {}), ...(notes.length ? { note: notes.join(" ") } : {}) }, sources: sourcesFor(e), background: backgroundFor(e, "en") });
  const shape = (raw: RawDraft | null) => shapeDraft(raw, e.sources, e.background.map(b => b.key), e.sources.map((x, i) => `${x.title}. ${e.excerpts[i] ?? ""}`).join("\n"));
  const system = `${REPORTER}${e.brief ? briefPrompt(e.brief.title) : ""}${directivesPrompt(DIRECTIVES, "reporter")}`;
  let d = shape(await m.json<RawDraft>("reporter", "writer", system, input, { id: e.id, attempt: 0 }, 6000));
  // A malformed reply (not a reasoned skip) gets one second try that says what was wrong: the smaller
  // fallback model usually fixes the envelope when told. Never after an infrastructure failure.
  if (typeof d === "string" && !d.startsWith("skip") && !m.failure) {
    const fix = `${input}\n\nYour previous reply could not be used (${d}). Return ONE complete JSON object with every field of the shape at the top level: "headline", "dek", "news", "thirty" (an array of exactly 3 strings), "confirmed", "claimed", "unknown", "matters", "article", "plain", "expert", "timeline". Or {"skip": true, "reason": "..."}.`;
    d = shape(await m.json<RawDraft>("reporter", "writer", system, fix, { id: e.id, attempt: 1 }, 6000));
  }
  if (typeof d === "string") return { ok: false, note: note("reporter", m.model("writer"), "fail", [d]) };
  d = fitDraft(d, e);
  return { ok: true, value: d, note: note("reporter", m.model("writer"), "done", [`${countWords(d.sections.flatMap(s => s.paras))} words`, `${d.sections.map(s => s.kind).join(" → ")}`]) };
}

// ── copy editor ────────────────────────────────────────────────────────────
const COPY = `You are the copy editor at the AI Broadsheet Newsroom. You get an article (JSON), the sources it was written from, our background passages, and a list of problems found by our checks. Fix exactly those problems and return the whole article in the same JSON shape.
- Words flagged as "not in the sources" must go: remove the claim, or replace the word with the words the sources actually use. Never add a new fact to replace it.
- Keep every [sN] / [bN] marker on the sentence it supports. Keep the structure. Tighten, don't pad.
- House style: plain verbs, short sentences, active voice, no hype, no exclamation marks, headline a statement.

${RULES}

${HOUSE_VOICE}`;

/** Every mechanical check the copy desk runs on a draft. */
export function copyProblems(d: Draft, e: Event, lang: "en" | "fr"): { facts: string[]; style: string[] } {
  const facts = factGuard(draftFields(d), sourceText(e));
  const style = [...styleProblems(d, lang), ...overlapProblems(d, e.sources.map((s, i) => ({ outlet: s.outlet, official: !!s.official, text: `${s.title}. ${e.excerpts[i] ?? ""}` })))];
  const gate = editorialGate({ title: d.headline, summary: draftFields(d).join(" ") });
  if (!gate.ok) style.push(`House red line (${gate.reason}): the charter does not allow it.`);
  return { facts, style };
}

const describe = (p: { facts: string[]; style: string[] }) => [
  ...(p.facts.length ? [`Not in the sources (names or numbers): ${p.facts.slice(0, 16).join(", ")}.`] : []),
  ...p.style,
];

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * The copy desk's last resort, after the rewrites: cut what still fails rather
 * than turn the event down. Only removes, never adds: sentences that copy an
 * outlet's wording, that name something the sources don't, or that deny what the
 * sources don't deny; paragraphs without their source marker; list items left
 * empty. Gives up (null) when the headline itself fails, when it would cut more
 * than 10 sentences or a third of the article, or when the result still fails a check.
 */
export function trimDraft(d: Draft, e: Event): { draft: Draft; cut: string[] } | null {
  const sources = e.sources.map((s, i) => ({ outlet: s.outlet, official: !!s.official, text: `${s.title}. ${e.excerpts[i] ?? ""}` }));
  if (copiedSentences(d.headline, sources).length || factGuard([d.headline], sourceText(e)).length) return null;
  const bad = factGuard(draftFields(d), sourceText(e));
  const denials = bad.filter(b => b.startsWith("denial not in the sources: ")).map(b => b.replace(/^denial not in the sources: "/, "").replace(/"$/, "").slice(0, 60));
  const words = bad.filter(b => !b.startsWith("denial not in the sources: ")).map(w => new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRe(w)}(?![\\p{L}\\p{N}])`, "u"));
  const cut: string[] = [];
  const fails = (sent: string) => { const plain = stripAllMarkers(sent); return words.some(r => r.test(plain)) || denials.some(p => p && plain.includes(p)); };
  const trim = (t: string) => {
    const sents = splitSentences(t ?? "");
    const copied = new Set(copiedSentences(t ?? "", sources));
    return sents.filter((s, i) => { const drop = copied.has(i) || fails(s); if (drop) cut.push(s); return !drop; }).join(" ");
  };
  const list = (xs: string[]) => xs.map(trim).filter(Boolean);
  const items = <T extends { text: string }>(xs: T[], extra: (x: T) => string[] = () => []) =>
    xs.filter(x => { if (extra(x).some(fails)) { cut.push(x.text); return false; } return true; }).map(x => ({ ...x, text: trim(x.text) })).filter(x => x.text);
  const before = countWords(d.sections.flatMap(s => s.paras));
  const out: Draft = {
    ...d,
    dek: trim(d.dek), news: trim(d.news), matters: trim(d.matters),
    thirty: list(d.thirty), unknown: list(d.unknown),
    confirmed: items(d.confirmed), claimed: items(d.claimed, x => [x.by]), timeline: items(d.timeline, x => [x.when]),
    body: { plain: list(d.body.plain), expert: list(d.body.expert) },
    sections: d.sections.map(s => ({
      ...s,
      paras: s.paras.map(trim).filter(p => {
        if (!p) return false;
        const keys = markerKeys(p);
        const ok = s.kind === "background" ? keys.some(k => k.startsWith("b")) : keys.some(k => k.startsWith("s"));
        if (!ok) cut.push(p);
        return ok;
      }),
    })).filter(s => s.paras.length),
  };
  if (!cut.length || !out.dek || !out.news || !out.matters) return null;
  // Up to 10 sentences or a third of the article (was 6 / a quarter: on 24-26 Nov nearly every draft was turned down for one or two words).
  if (cut.length > 10 || countWords(out.sections.flatMap(s => s.paras)) < before * (2 / 3)) return null;
  const left = copyProblems(out, e, "en");
  return left.facts.length || left.style.length ? null : { draft: out, cut };
}

export async function copyEditor(m: Models, e: Event, d: Draft): Promise<Outcome<Draft>> {
  d = fitDraft(d, e);
  const first = copyProblems(d, e, "en");
  if (!first.facts.length && !first.style.length) return { ok: true, value: d, note: note("copy", "mechanical", "pass", ["fact guard: every name and number found in the sources", "house style: clean"]) };
  const problems = describe(first);
  // Up to three rewrites: each one after the first only when the last left fewer problems than it was given (it is converging).
  let current = d, open = problems;
  for (let attempt = 0; attempt < COPY_REWRITES; attempt++) {
    const raw = await m.json<RawDraft>("copy", "writer", COPY + directivesPrompt(DIRECTIVES, "copy"), JSON.stringify({ problems: open, article: toRaw(current), sources: sourcesFor(e), background: backgroundFor(e, "en") }), { id: e.id, attempt }, 6000);
    const shaped = shapeDraft(mergeRewrite(raw, toRaw(current)), e.sources, e.background.map(b => b.key), e.sources.map((x, i) => `${x.title}. ${e.excerpts[i] ?? ""}`).join("\n"));
    if (typeof shaped === "string") return trimmed(current, [...problems, `rewrite: ${shaped}`]);
    const fixed = fitDraft(shaped, e);
    const again = copyProblems(fixed, e, "en");
    const left = describe(again);
    if (!again.facts.length && !again.style.length) return { ok: true, value: fixed, note: note("copy", m.model("writer"), "fixed", problems) };
    if (attempt === COPY_REWRITES - 1 || left.length >= open.length || m.failure) return trimmed(fixed, [...problems, "after the rewrite:", ...left]);
    current = fixed; open = left;
  }
  return trimmed(current, problems);

  /** Cut the sentences that still fail; turn the event down only when that isn't enough. */
  function trimmed(draft: Draft, why: string[]): Outcome<Draft> {
    const t = trimDraft(draft, e);
    if (!t) return { ok: false, note: note("copy", m.model("writer"), "fail", why) };
    return { ok: true, value: t.draft, note: note("copy", m.model("writer"), "fixed", [...why, `trimmed ${t.cut.length} sentence(s) that still failed:`, ...t.cut.map(c => `cut: "${c.slice(0, 120)}"`)]) };
  }
}

// ── standards editor ───────────────────────────────────────────────────────
const CHARTER = VALUES.map(v => `- ${v.h.en}: ${v.p.en}`).join("\n");
const STANDARDS = `You are the standards editor at the AI Broadsheet Newsroom. You decide whether an article may be published under our charter. You get the article and the sources.

Our charter:
${CHARTER}

"background" holds passages from our own evergreen pages. A sentence marked [bN] is supported when background passage bN says it; it needs no outlet. Only sources [sN] and background [bN] count as evidence.

FAIL the article (pass: false) if ANY of these is true:
- it demeans a person or group, uses a stereotype, or ranks one race, nation, religion or group above another;
- it mocks religion, belief or God, or its voice dismisses faith;
- it has sexual, erotic or graphic detail, or violence for its own sake;
- it spreads fear or hype: sensational framing, alarm the sources don't support, or salesmanship for a product;
- it presents speculation as fact: a prediction, promise, motive or figure from one party stated as certain, or a consequence the sources don't state;
- it claims an impact on people that the sources don't support;
- it is unfair to someone named: an accusation without their side when the sources give it.
Minor wording issues are notes, not failures.

Return {"pass": true|false, "reasons": ["why it fails, one line each"], "notes": ["optional advice"]}.

${HOUSE_VOICE}`;

export async function standardsEditor(m: Models, e: Event, d: Draft, attempt = 0): Promise<Outcome<null>> {
  const gate = editorialGate({ title: d.headline, summary: draftFields(d).join(" ") });
  if (!gate.ok) return { ok: false, note: note("standards", "mechanical", "fail", [`${gate.reason} (editorialGate)`]) };
  const r = await m.json<{ pass?: unknown; reasons?: unknown; notes?: unknown }>("standards", "checker", STANDARDS + directivesPrompt(DIRECTIVES, "standards"), JSON.stringify({ article: toRaw(d), sources: sourcesFor(e), background: backgroundFor(e, "en") }), { id: e.id, attempt }, 1200);
  if (!r || typeof r.pass !== "boolean") return { ok: false, note: note("standards", m.model("checker"), "fail", ["no verdict from the standards desk"]) };
  const list = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").map(x => x.slice(0, 300)) : []);
  if (!r.pass) return { ok: false, note: note("standards", m.model("checker"), "fail", list(r.reasons).length ? list(r.reasons) : ["failed without a reason"]) };
  return { ok: true, value: null, note: note("standards", m.model("checker"), "pass", list(r.notes)) };
}

const STANDARDS_FIX = `You are the copy editor at the AI Broadsheet Newsroom. The standards editor turned this article down for the reasons listed in "problems". Fix exactly those problems and return the whole article in the same JSON shape. Only ever remove or reword; never add a fact that is not in the sources or background.
- A figure, promise or forecast from one party: say whose it is ("the department says", "according to <outlet>").
- Sources that disagree (one says 44, another 45): say so plainly in the headline or lead ("44 or 45 companies; the two documents differ"), or use the figure they share.
- A consequence or impact no source states: cut it.
- A [bN] sentence the background does not support: cut it.
- Keep every [sN] / [bN] marker on the sentence it supports. Keep the structure.

${RULES}

${HOUSE_VOICE}`;

/**
 * One rewrite after a standards failure, before the event is turned down (27 Nov 2026: Canadian
 * funding stories failed on fixable points, e.g. "44 or 45 companies" stated as one figure).
 * The rewrite must pass the copy desk's mechanical checks and then the standards desk again.
 */
export async function standardsRewrite(m: Models, e: Event, d: Draft, reasons: string[]): Promise<Outcome<Draft>> {
  const raw = await m.json<RawDraft>("copy", "writer", STANDARDS_FIX + directivesPrompt(DIRECTIVES, "copy"), JSON.stringify({ problems: reasons, article: toRaw(d), sources: sourcesFor(e), background: backgroundFor(e, "en") }), { id: e.id, attempt: 2 }, 6000);
  const fixed = raw ? shapeDraft(mergeRewrite(raw, toRaw(d)), e.sources, e.background.map(b => b.key), e.sources.map((x, i) => `${x.title}. ${e.excerpts[i] ?? ""}`).join("\n")) : "no reply";
  if (typeof fixed === "string") return { ok: false, note: note("standards", m.model("writer"), "fail", [...reasons, `rewrite: ${fixed}`]) };
  const p = copyProblems(fixed, e, "en");
  if (p.facts.length || p.style.length) {
    const t = trimDraft(fixed, e);
    if (!t) return { ok: false, note: note("standards", m.model("writer"), "fail", [...reasons, "after the rewrite:", ...describe(p)]) };
    return { ok: true, value: t.draft, note: note("standards", m.model("writer"), "fixed", [...reasons, `trimmed ${t.cut.length} sentence(s)`]) };
  }
  return { ok: true, value: fixed, note: note("standards", m.model("writer"), "fixed", reasons) };
}

// ── translator ─────────────────────────────────────────────────────────────
const TRANSLATOR = `You are the translator at the AI Broadsheet Newsroom. You get an English article (JSON) and the sources it was written from. Write the same article in Canadian French for the same readers: natural French newspaper style (the register of Le Devoir or La Presse), not a word-for-word translation. Canadian usage (courriel, clavardage, fin de semaine, cellulaire); "IA" for AI.

Return exactly the same JSON shape with the same number of items in every list, in the same order, the same "src" arrays, the same article sections, and the same [sN] / [bN] markers in the same sentences. Headline 50-110 characters.

${RULES}
- Keep names exactly as written in the sources; use a French form of a name only if a French source writes it that way. You may use a decimal comma and "%" with a space.

${HOUSE_VOICE}`;

export async function translator(m: Models, e: Event, en: Draft): Promise<Outcome<Draft>> {
  let bad: string[] = [];
  const notes: string[] = [];
  for (let attempt = 0; attempt < TRANSLATOR_TRIES; attempt++) {
    const retry = bad.length ? `\n\nA previous French version was rejected: ${bad.slice(0, 14).join("; ")}. Fix exactly that.` : "";
    const brief = e.brief ? `\n- This is the morning roundup: the French headline starts with "${e.brief.title.fr} : ".` : "";
    const raw = await m.json<RawDraft>("translator", "writer", TRANSLATOR + brief + directivesPrompt(DIRECTIVES, "translator"), JSON.stringify({ english: toRaw(en), sources: sourcesFor(e), background: backgroundFor(e, "fr") }) + retry, { id: e.id, attempt }, 7000);
    const shapedFr = shapeDraft(raw, e.sources, e.background.map(b => b.key), e.sources.map((x, i) => `${x.title}. ${e.excerpts[i] ?? ""}`).join("\n"));
    const fr = typeof shapedFr === "string" ? shapedFr : fitDraft(shapedFr, e);
    if (typeof fr === "string") { bad = [`shape: ${fr}`]; notes.push(`attempt ${attempt + 1}: ${fr}`); continue; }
    const misaligned = alignFrench(fr, en);
    if (misaligned) { bad = [misaligned]; notes.push(`attempt ${attempt + 1}: ${misaligned}`); continue; }
    const p = copyProblems(fr, e, "fr");
    if (p.facts.length || p.style.length) { bad = describe(p); notes.push(`attempt ${attempt + 1}: ${bad.join(" ")}`); continue; }
    return { ok: true, value: fr, note: note("translator", m.model("writer"), attempt ? "fixed" : "pass", [...notes, `${countWords(fr.sections.flatMap(s => s.paras))} mots`]) };
  }
  return { ok: false, note: note("translator", m.model("writer"), "fail", notes) };
}

// ── SEO / headline editor ──────────────────────────────────────────────────
export type SeoCopy = { seoTitle: string; headline: string; dek: string; metaDescription: string; slug: string; keywords: string[]; faq: Faq[] };
export type Seo = { en: SeoCopy; fr: SeoCopy; links: string[] };

const SEO = `You are the SEO and headline editor at the AI Broadsheet Newsroom. You get our finished article in English and French and a list of our own evergreen pages. Write, for each language:
- "seoTitle": the page title for search, at most 60 characters: the main name and the news, plain words, no clickbait, no site name;
- "headline": our display headline, 50-100 characters, specific, active, a statement, strictly what the article says (you may keep the reporter's);
- "dek": 1-2 sentences, at most 220 characters, the most useful detail after the headline;
- "metaDescription": at most 155 characters, what the reader will learn, no "click here";
- "slug": 3-8 lowercase words for the URL, in that language, no dates;
- "keywords": 3-6 search terms people would use, in that language;
- "faq": up to 3 {"q","a"} pairs a reader would ask that the article itself answers; answers 1-2 sentences using only the article's facts. Fewer is fine; none is fine.
And "links": 1-4 ids from the list of our pages that would genuinely help a reader of this article (ids only, from the list).

Every name and number you use must already be in the article, written exactly as there. No hype, no exclamation marks, no questions in titles, no ALL CAPS.
Return {"en": {...}, "fr": {...}, "links": [...]}.

${HOUSE_VOICE}`;

const DANGLING = /\s+(a|an|the|of|to|on|in|for|and|or|with|by|at|as|its|their|de|d'|la|le|les|l'|du|des|un|une|et|ou|sur|pour|dans|par|aux?|en|à)$/i;

/** Shorten to `max` characters: at a comma or colon when that keeps most of it, else at a word, never ending on a small word. */
export const clip = (s: string, max: number) => {
  if (s.length <= max) return s;
  const cut = s.slice(0, max + 1);
  const punct = Math.max(cut.lastIndexOf(", "), cut.lastIndexOf(": "), cut.lastIndexOf(" — "), cut.lastIndexOf(" : "));
  if (punct >= max * 0.45) return cut.slice(0, punct).trim();
  const at = cut.lastIndexOf(" ");
  let out = cut.slice(0, at > max * 0.5 ? at : max).replace(/[\s,;:–—-]+$/, "");
  while (DANGLING.test(out)) out = out.replace(DANGLING, "");
  return out;
};

/** Rewrites before the copy desk trims what still fails, and French versions before the translator gives up (were 2 and 2). */
export const COPY_REWRITES = 3;
export const TRANSLATOR_TRIES = 3;
/** The longest working headline the checks accept is 110 characters; clip to a little under it. */
const HEADLINE_MAX = 106;

/**
 * Mechanical fixes that never change a fact, run on every draft before the checks, so a story
 * is not lost to them (4 Dec 2026: a story was turned down only for a 114-character headline):
 *  - a headline over 110 characters is shortened at a comma, colon or word (the SEO desk writes
 *    the display headline later anyway);
 *  - when the event has ONE outlet, every fact must already come from it (the fact guard checks),
 *    so a paragraph outside the background that lost its marker gets that outlet's [s1] marker back.
 *    With several outlets we can't tell which one a paragraph came from: the copy desk fixes it.
 */
export function fitDraft(d: Draft, e: Event): Draft {
  let headline = d.headline;
  if (headline.length > 110) headline = clip(headline, HEADLINE_MAX).replace(/[\s,;:–—-]+$/, "");
  const only = e.sources.length === 1 ? e.sources[0].key : null;
  const sections = only
    ? d.sections.map(s => s.kind === "background" ? s : ({
        ...s,
        paras: s.paras.map(p => markerKeys(p).some(k => k.startsWith("s")) ? p : `${p.trim()} [${only}]`),
      }))
    : d.sections;
  return { ...d, headline, sections };
}

export async function seoEditor(m: Models, e: Event, en: Draft, fr: Draft, links: LinkOption[]): Promise<Outcome<Seo>> {
  const view = (d: Draft) => ({ headline: d.headline, dek: d.dek, news: d.news, article: d.sections.flatMap(s => s.paras) });
  const r = await m.json<{ en?: Partial<SeoCopy>; fr?: Partial<SeoCopy>; links?: unknown }>("seo", "checker", SEO, JSON.stringify({ en: view(en), fr: view(fr), pages: links.map(l => ({ id: l.id, title: l.title.en })) }), { id: e.id, attempt: 0 }, 2500);
  const notes: string[] = [];
  const src = sourceText(e);
  const one = (raw: Partial<SeoCopy> | undefined, d: Draft, lang: "en" | "fr"): SeoCopy => {
    const s = (v: unknown) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "");
    const ok = (field: string, v: string) => {
      if (!v) return false;
      const bad = factGuard([v], src);
      if (bad.length) { notes.push(`${lang} ${field} dropped (not in the sources: ${bad.join(", ")})`); return false; }
      if (/!/.test(v)) { notes.push(`${lang} ${field} dropped (exclamation mark)`); return false; }
      return true;
    };
    let headline = s(raw?.headline);
    if (!(ok("headline", headline) && headline.length >= 40 && headline.length <= 110 && !/\?/.test(headline))) headline = d.headline;
    let dek = s(raw?.dek);
    if (!(ok("dek", dek) && dek.length <= 260)) dek = d.dek;
    let seoTitle = s(raw?.seoTitle);
    if (!ok("seoTitle", seoTitle)) seoTitle = headline.length <= 60 ? headline : d.headline.length <= 60 ? d.headline : headline;
    if (seoTitle.length > 60) { notes.push(`${lang} seoTitle clipped to 60 characters`); seoTitle = clip(seoTitle, 60); }
    let metaDescription = s(raw?.metaDescription);
    if (!ok("metaDescription", metaDescription)) metaDescription = d.news;
    if (metaDescription.length > 155) metaDescription = clip(metaDescription, 154) + "…";
    const slug = slugify(s(raw?.slug) || seoTitle, { lang, max: 72 }) || slugify(headline, { lang });
    const keywords = [...new Set((Array.isArray(raw?.keywords) ? raw!.keywords : []).map(k => s(k).toLowerCase()).filter(k => k && k.length <= 40 && ok("keyword", k)))].slice(0, 6);
    const faq = (Array.isArray(raw?.faq) ? raw!.faq : [])
      .map(x => ({ q: s((x as Faq)?.q).slice(0, 160), a: s((x as Faq)?.a).slice(0, 400) }))
      .filter(x => x.q && x.a && ok("faq", `${x.q} ${x.a}`))
      .slice(0, 3);
    return { seoTitle, headline, dek, metaDescription, slug, keywords, faq };
  };
  const ids = new Set(links.map(l => l.id));
  const picked = (Array.isArray(r?.links) ? r!.links : []).filter((x): x is string => typeof x === "string" && ids.has(x)).slice(0, 4);
  const value: Seo = { en: one(r?.en, en, "en"), fr: one(r?.fr, fr, "fr"), links: picked };
  if (!r) notes.push("no reply: kept the reporter's headline and dek, built titles and slugs mechanically");
  return { ok: true, value, note: note("seo", m.model("checker"), r ? "done" : "fixed", [`en: ${value.en.seoTitle} (${value.en.seoTitle.length})`, `fr: ${value.fr.seoTitle} (${value.fr.seoTitle.length})`, ...notes]) };
}

// ── page designer ──────────────────────────────────────────────────────────
export type Design = { format: ArticleFormat; cover: Cover; illustration: { prompt: string; alt: { en: string; fr: string } } | null };

const DESIGNER = `You are the page designer at the AI Broadsheet Newsroom. Our summary art is typographic: a house cover with a kicker, one big word or number, and a short line, on a colour from our palette. We never use publishers' photos and never picture real people.

Choose:
- "format": "numbers" only if the article has a striking figure from the sources; "timeline" only if the article has 3 or more dated events; "people" when the story is mainly about what happens to people (workers, students, patients, voters); "explainer" when the news needs explaining how something works; otherwise "standard".
- "color": one of ${COVER_COLORS.join(", ")} (night is the default; lake for government and policy; spruce for health, work and people; brass for money and business; signal for a number; paper for quiet stories).
- "motif": one of ${COVER_MOTIFS.join(", ")} (network for agents and connected systems; circuit for chips, power and robots; waves for research, sound and energy; contours for places, Canada and policy; orbit for tools and apps; bars for money and growth; rings for people and health; dots for data; grid for rules and standards; rules for quiet stories).
- "en" and "fr": {"kicker": 1-3 words, "big": ONE word, name or number copied exactly from the article (at most 14 characters): the strongest one, a figure from the reporting beats a company name, "small": REQUIRED, 4-8 words that finish the thought of the big word, in plain words from the article (e.g. big "40%", small "of Canadian firms now use AI")}.
A good cover makes a reader understand the story in two seconds: the big word is the subject or the number, the small line says what happened to it.
- "picture": the story's own picture, cut paper drawn by our code from the words you choose. {"idea", "thing", "other", "tone", "figure"}. It is a sentence: the thing is what the story is about, the idea is what happened to it. A reader who sees only the picture should guess the news.
  "thing" (and "other", only for weigh and join): one of ${THINGS.join(", ")} (page = document, report or law; voice = speech and sound; pointer = AI agents that click; rack = data centre; arm = robots and factories; cube = models and datasets; town = a city or an office; shield = security; leaf = Canada).
  "idea": one of ${IDEAS.join(", ")} (open = now available to people; stop = banned, blocked or withdrawn; wait = a waiting time in days; grow = more money, size or use; less = cut, cheaper or smaller; gap = two sources give two figures for the same thing; look = tested, studied or checked; weigh = one thing against another; many = so many out of so many; join = two parties together; send = delivered or moved; plan = proposed, promised or not built yet; show = none of these).
  "figure": numbers copied from the article, drawn to scale: wait [days], gap [figure announced, figure found], many [part, whole], less [what is left, what it was]. Leave it out for the other ideas. Never estimate.
  "tone": one of ${PICTURE_TONES.join(", ")}: the background.
- "illustration": null, or {"prompt": an abstract idea (shapes, flows, structures; never people, faces, hands, real products, logos or text), "alt_en", "alt_fr"} only for "explainer" or "standard" when an abstract picture would truly help.
Return {"format", "color", "motif", "en": {...}, "fr": {...}, "picture": {...}, "illustration"}.

${HOUSE_VOICE}`;

const PEOPLE_RE = /\b(person|people|man|men|woman|women|child|children|kid|face|faces|portrait|crowd|worker|student|ceo|founder|minister|politician|hand|hands|figure|silhouette|personne|gens|homme|femme|enfant|visage|foule)\b/i;

/** The line under the big word when the design desk gives none: the first 30-second line, already checked by the copy desk. */
const smallLine = (d: Draft) => { const t = stripAllMarkers(d.thirty[0] ?? "").replace(/[.;:]+$/, "").trim(); return t ? clip(t, 64) : ""; };

export function fallbackCover(e: Event, en: Draft, fr: Draft): Cover {
  const num = (d: Draft) => d.news.match(/\d[\d.,]*\s*(%|per cent|pour cent)?/)?.[0]?.trim();
  const name = (d: Draft) => d.headline.split(/\s+/).find((w, i) => i < 4 && /^\p{Lu}[\p{L}\p{N}-]{2,13}$/u.test(w)) ?? d.headline.split(/\s+/)[0];
  const text = (d: Draft, lang: "en" | "fr"): CoverText => ({ kicker: e.topic ? topicKicker(e.topic, lang) : lang === "fr" ? "Nouvelle" : "News", big: num(d) ?? name(d), ...(smallLine(d) ? { small: smallLine(d) } : {}) });
  return { color: "night", motif: (e.topic && TOPIC_MOTIF[e.topic]) || "rules", en: text(en, "en"), fr: text(fr, "fr") };
}

const topicKicker = (t: string, lang: "en" | "fr") => TOPIC_KICKER[t]?.[lang] ?? (lang === "fr" ? "Nouvelle" : "News");

export async function pageDesigner(m: Models, e: Event, en: Draft, fr: Draft): Promise<Outcome<Design>> {
  const r = await m.json<{ format?: unknown; color?: unknown; motif?: unknown; en?: Partial<CoverText>; fr?: Partial<CoverText>; picture?: unknown; illustration?: { prompt?: unknown; alt_en?: unknown; alt_fr?: unknown } | null }>(
    "designer", "checker", DESIGNER,
    JSON.stringify({ topic: e.topic, peopleSide: e.lens, en: { headline: en.headline, news: en.news, thirty: en.thirty, timeline: en.timeline.length }, fr: { headline: fr.headline, news: fr.news } }),
    { id: e.id, attempt: 0 }, 1000,
  );
  const fb = fallbackCover(e, en, fr);
  const notes: string[] = [];
  const src = sourceText(e);
  const coverText = (raw: Partial<CoverText> | undefined, lang: "en" | "fr"): CoverText => {
    const s = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
    const kicker = s(raw?.kicker, 32);
    const big = s(raw?.big, 14);
    const small = s(raw?.small, 70);
    const pass = (v: string) => v && !factGuard([v], src).length;
    if (!pass(big)) notes.push(`${lang} big word not from the reporting: used "${fb[lang].big}"`);
    const line = pass(small) ? small : fb[lang].small;
    return { kicker: pass(kicker) ? kicker : fb[lang].kicker, big: pass(big) ? big : fb[lang].big, ...(line ? { small: line } : {}) };
  };
  let format = (FORMATS as unknown[]).includes(r?.format) ? (r!.format as ArticleFormat) : "standard";
  if (format === "timeline" && en.timeline.length < 3) { notes.push("timeline needs 3 dated events: standard"); format = "standard"; }
  const cover: Cover = {
    color: (COVER_COLORS as unknown[]).includes(r?.color) ? (r!.color as Cover["color"]) : fb.color,
    motif: (COVER_MOTIFS as unknown[]).includes(r?.motif) ? (r!.motif as Cover["motif"]) : fb.motif,
    en: coverText(r?.en, "en"),
    fr: coverText(r?.fr, "fr"),
  };
  // Every story gets its own picture. A figure the reporting doesn't have would be drawn as a fact, so it is checked like one.
  const order = readPicture(r?.picture);
  const drawn = order && !(order.figure ?? []).some(n => factGuard([String(n)], src).length) ? order : null;
  cover.picture = drawn ?? pictureFor(en.headline, `${en.dek} ${en.news}`, e.id);
  if (!drawn) notes.push(r?.picture ? "picture order not usable: drawn from the headline" : "picture drawn from the headline");
  let illustration: Design["illustration"] = null;
  const ip = r?.illustration;
  if (ip && typeof ip.prompt === "string" && (format === "explainer" || format === "standard")) {
    if (PEOPLE_RE.test(ip.prompt)) notes.push("illustration refused: it would show people");
    else illustration = { prompt: ip.prompt.slice(0, 400), alt: { en: String(ip.alt_en ?? "Abstract illustration").slice(0, 160), fr: String(ip.alt_fr ?? "Illustration abstraite").slice(0, 160) } };
  }
  if (!r) notes.push("no reply: house cover built mechanically");
  return { ok: true, value: { format, cover, illustration }, note: note("designer", m.model("checker"), r ? "done" : "fixed", [`format: ${format}`, `cover: ${cover.color}/${cover.motif} "${cover.en.big}"`, `picture: ${cover.picture.idea} ${cover.picture.thing}${cover.picture.other ? ` + ${cover.picture.other}` : ""}`, ...notes]) };
}
