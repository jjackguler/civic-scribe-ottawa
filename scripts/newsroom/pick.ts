/**
 * Choosing what the newsroom writes about. Official first (owner's decision, 26 Dec 2026: "let's
 * write our own news", instead of retelling TechCrunch and The Decoder).
 *
 * 1. What a government, a lab or a company publishes itself: its own page is the source we write from.
 *    Other newsrooms' reports of the same event join as a second check, never as the story.
 *    Press-release wires come after the labs and governments, and never for awards or trade-show notices.
 * 2. An event only other newsrooms report waits until its own document is found (research.ts looks for
 *    it). DIRECTIVES.md, "Sources", can let such reports be written up again ("other newsrooms: also write").
 *    Never a trending link, a rumour or a leak.
 * - Never an event we already wrote (any of its stories is in the index), one
 *   the owner killed, or one rejected in the last three days.
 * - Never a story the charter's gate keeps off the site.
 * - Only fresh events (36 hours) with enough reporting to write from.
 */
import { upsettingReasons } from "./upsetting";
import type { Story } from "../../src/lib/news-engine";
import { clusterStories, type Cluster } from "../../src/lib/cluster";
import { editorialGate, humanLens, notFamilySafe } from "../../src/lib/editorial";
import type { DispatchSource } from "../../src/lib/dispatch-types";
import { pickBackground } from "./library";
import type { Event } from "./roles";
import { DEFAULT_DIRECTIVES, bannedBy, focusHits, torontoClock, type Directives } from "./directives";
import { NEWS_SOURCES } from "../../src/lib/news-sources";
import { AI_RE } from "../../src/lib/classify";

/** General feeds (wires, all-tech, government): they file about everything, so their AI matches need a second look. */
const GENERAL = new Set(NEWS_SOURCES.filter(s => !s.aiOnly).map(s => s.id));
const AI_ALL = new RegExp(AI_RE.source, "gi");
/**
 * A whole article needs a story that is about AI, not one that mentions it once. General feeds
 * (press-release wires, all-tech feeds) let in releases whose boilerplate says "AI" in passing,
 * such as an engineering firm's acquisition. Passes when any source is not a general feed, a headline
 * names AI, or the reporting mentions it at least three times.
 */
export function aboutAi(group: Story[]): boolean {
  if (group.some(s => !GENERAL.has(s.sourceId))) return true;
  if (group.some(s => AI_RE.test(s.title))) return true;
  const text = group.map(s => `${s.title} ${s.summary ?? ""}`).join(" ");
  return (text.match(AI_ALL)?.length ?? 0) >= 3;
}

/**
 * `loneOutlets`: for each outlet, when we last published an article built from that outlet alone
 * (createdAt). A lab's own blog posts every day; without a cap the front page becomes its
 * press office (Hugging Face was 9 of our 15 latest pieces on 26 Nov 2026).
 */
export type Seen = { ids: Set<string>; storyIds: Set<string>; killed: Set<string>; rejectedAt: Map<string, string>; loneOutlets?: Map<string, string>;
  /** The outlets of our newest pieces built only from official sources, newest first (one entry per piece): no party may fill the page. */
  recentOfficial?: string[][];
  /** Stages at which today's briefs were turned down (one entry per rejection). Without it, any rejection ends the day's brief. */
  briefDowns?: { id: string; stage: string }[] };

/** Desks whose refusal a fresh write can fix (wording too close to a source, a slip in the French): the brief gets one more try that day. */
export const BRIEF_REWRITABLE = new Set(["copy", "translator"]);
export const BRIEF_TRIES = 2;
/**
 * One lone-source announcement per outlet in this many hours: at most one a day from the same lab or company.
 * Hugging Face's blog and the press-release wires rest 72 hours (`restHours` in news-sources.ts).
 */
export const LONE_OUTLET_HOURS = 20;
/** And at most this many of our last ten official pieces from the same party. */
export const PARTY_SHARE = 3;
const REST = new Map(NEWS_SOURCES.filter(s => s.restHours).map(s => [s.name, s.restHours!]));
const WIRES = new Set(NEWS_SOURCES.filter(s => s.wire).map(s => s.id));
const isOfficial = (s: Story) => s.lab || s.gov;
/** `lead` is set when the event was skipped for thin reporting, so a run can research it (research.ts). */
export const WAITING = "waiting for an official source";
/** Skips a run may research: too thin to write from, or reported by others with no document behind it yet. */
export const researchable = (s: Skip) => !!s.lead && (s.why.startsWith("too little reporting") || s.why.startsWith(WAITING));
export type Skip = { id: string; title: string; why: string; lead?: Story };

const HOURS = 36;
/** A party's own page stays the best source for longer than a report does, and many carry only a date, not an hour. */
const OFFICIAL_HOURS = 72;
/** With only this little of the party's own text, we would really be writing from the other outlets. */
const OFFICIAL_MIN = 450;
/** Paid-for notices: awards, rankings, market-size reports, trade-show booths, new board members. Wires only. */
export const PROMO = /\b(awards?|winners?|best (?:work)?places?|best compan\w+|ranked|ranking|highly cited|recogni[sz]ed (?:as|by|for)|named (?:a|an|one of|to|among)|market (?:size|to (?:reach|hit)|report|worth)|to (?:present|exhibit|showcase|speak|participate) (?:at|in)|booths?|webinar|appoints?|joins? .*\bboard|shareholders?|class action|premio|vencedor\w*|prix)\b/i;
/** "Minister to make an announcement": the news comes later, in the release itself. */
export const ADVISORY = /\b(media advisory|avis aux médias|to (?:make (?:an? )?.*announcement|announce|highlight|attend|visit|deliver remarks|hold)|(?:fera une annonce|annoncera|assistera|participera|soulignera))\b/i;
/** A customer's success story is an advertisement, also on the lab's own site. */
const CUSTOMER_STORY = /\/(customer-stories|customers|case-stud\w+)\//i;

const STOP = new Set("about after against their there these those which while with from into over than that this what when will would could should says said new news ai".split(" "));
const words = (t: string) => new Set(t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/[^a-z0-9-]+/).filter(w => w.length >= 4 && !STOP.has(w)));
const sharedWords = (a: string, b: string) => { const A = words(a); return [...words(b)].filter(w => A.has(w)).length; };
const titleWords = (t: string) => new Set([...words(t)].filter(w => !["model", "models", "company", "companies"].includes(w)));
const sharedTitleWords = (a: string, b: string) => { const A = titleWords(a); return [...titleWords(b)].filter(w => A.has(w)).length; };
const REJECT_COOLDOWN_MS = 72 * 3600_000;
const RUMOUR = /\b(reportedly|rumou?rs?|leak(ed|s)?|sources say|could be|might be|rumeur|selon des sources)\b/i;
/**
 * Same event: three title words, or one title word and five words of headline plus the first lines. Only the
 * first lines, because an official page read in full shares five words with almost anything about its company,
 * and the company's own name is no evidence either.
 */
const opening = (s: Story) => `${s.title} ${(s.summary ?? "").slice(0, 400)}`;
const sameEvent = (a: Story, b: Story) => {
  if (sharedTitleWords(a.title, b.title) >= 3) return true;
  const party = titleWords(`${isOfficial(a) ? a.source : ""} ${isOfficial(b) ? b.source : ""}`), A = titleWords(a.title);
  return [...titleWords(b.title)].some(w => A.has(w) && !party.has(w)) && sharedWords(opening(a), opening(b)) >= 5;
};
/** First five letters of the longer words: enough to see that "Quantum Champions" and "champions du quantique" are one programme. */
const stems = (s: Story) => new Set(`${s.title} ${s.summary ?? ""}`.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/[^a-z]+/).filter(w => w.length >= 5).map(w => w.slice(0, 5)));
/** The English and the French text of one government release: published within two minutes of each other, about the same things. */
export function sameRelease(a: Story, b: Story): boolean {
  if (!a.gov || !b.gov || a.lang === b.lang || a.level !== b.level) return false;
  if (Math.abs(Date.parse(a.publishedAt) - Date.parse(b.publishedAt)) > 120_000) return false;
  const A = stems(a);
  return [...stems(b)].filter(w => A.has(w)).length >= 3;
}
/** Two or more outlets: one sentence each can't carry an article (the reporter skipped those, at a paid call each). */
const MULTI_MIN = 400;

/** Split transitive desk clusters before using them as evidence for one article.
 * Every included report must match the lead directly, not merely another
 * cluster member. Rich excerpts can corroborate differently worded headlines.
 * Singletons remain eligible for the existing one-source rules; we never
 * discard a story here.
 */
export function splitForReporting(clusters: Cluster[]): Cluster[] {
  return clusters.flatMap(cluster => {
    const remaining = [...cluster.stories];
    const parts: Cluster[] = [];
    while (remaining.length) {
      const lead = remaining.shift()!;
      const related = remaining.filter(s => sameEvent(lead, s));
      for (const s of related) remaining.splice(remaining.indexOf(s), 1);
      const stories = [lead, ...related];
      parts.push({ id: lead.id, lead, stories, sources: new Set(stories.map(s => s.source)).size,
        latest: stories.reduce((latest, s) => s.publishedAt > latest ? s.publishedAt : latest, lead.publishedAt) });
    }
    return parts;
  });
}

/** How much of a report the writer sees. An official page fetched in full (fulltext.ts) is the source itself, so it may give more. */
export const EXCERPT = 900;
export const OFFICIAL_EXCERPT = 2500;
const excerptOf = (s: Story) => (s.summary ?? "").slice(0, s.lab || s.gov ? OFFICIAL_EXCERPT : EXCERPT);

function toSources(stories: Story[]): { sources: DispatchSource[]; excerpts: string[] } {
  // One report per outlet (its newest), richest excerpts first, at most six, then in publishing order.
  const byOutlet = new Map<string, Story>();
  for (const s of [...stories].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))) if (!byOutlet.has(s.source)) byOutlet.set(s.source, s);
  const chosen = [...byOutlet.values()]
    .sort((a, b) => (b.summary?.length ?? 0) - (a.summary?.length ?? 0))
    .slice(0, 6)
    // The party's own page is [s1]: the story is written from it, the others check it.
    .sort((a, b) => Number(isOfficial(b)) - Number(isOfficial(a)) || a.publishedAt.localeCompare(b.publishedAt));
  return {
    sources: chosen.map((s, i) => ({ key: `s${i + 1}`, outlet: s.source, title: s.title, url: s.link, publishedAt: s.publishedAt, storyId: s.id, official: s.lab || s.gov, lang: s.lang })),
    excerpts: chosen.map(excerptOf),
  };
}

function toEvent(id: string, lead: Story, stories: Story[]): Event {
  const { sources, excerpts } = toSources(stories);
  const text = sources.map((s, i) => `${s.title}. ${excerpts[i]}`).join("\n");
  return {
    id,
    topic: lead.topic,
    lens: humanLens({ title: lead.title, summary: lead.summary }),
    sources,
    excerpts,
    background: pickBackground(text).map((p, i) => ({ ...p, key: `b${i + 1}` })),
    region: stories.some(s => s.region === "canada") ? "canada" : "world",
  };
}

/**
 * Events worth writing now, best first, plus why the others were passed over.
 * The owner's directives (newsroom/DIRECTIVES.md) add banned topics, skipped
 * here before any paid call, and focus topics: Canadian stories first, then
 * stories on a focus topic, then the usual order.
 */
export function pickEvents(stories: Story[], seen: Seen, now = Date.now(), d: Directives = DEFAULT_DIRECTIVES, research: Map<string, Story[]> = new Map()): { events: Event[]; skipped: Skip[] } {
  const events: Event[] = [];
  const skipped: Skip[] = [];
  const fresh = (iso: string, hours = HOURS) => now - new Date(iso).getTime() < hours * 3600_000;
  const freshOfficial = (s: Story) => fresh(s.publishedAt, WIRES.has(s.sourceId) ? HOURS : OFFICIAL_HOURS);
  const used = new Set<string>();
  const textOf = (group: Story[]) => group.map(s => `${s.title} ${s.summary ?? ""}`).join(" ");
  const fitForGroup = (s: Story) => (fresh(s.publishedAt) || (isOfficial(s) && freshOfficial(s))) && s.kind !== "trending" && !seen.storyIds.has(s.id) && !used.has(s.id) &&
    editorialGate({ title: s.title, summary: s.summary }).ok && !upsettingReasons(`${s.title} ${s.summary ?? ""}`).length && !bannedBy(`${s.title} ${s.summary ?? ""}`, d) && !RUMOUR.test(`${s.title} ${s.summary ?? ""}`);
  /** Before giving up on thin reporting: other outlets' reports of the same event, from the whole desk (government releases too). */
  const gather = (lead: Story, group: Story[]) => {
    const outlets = new Set(group.map(s => s.source));
    const more: Story[] = [];
    for (const s of stories) {
      if (outlets.size >= 6) break;
      if (outlets.has(s.source) || group.includes(s) || !fitForGroup(s) || !sameEvent(lead, s)) continue;
      more.push(s); outlets.add(s.source);
    }
    return more;
  };

  const covered = (id: string, group: Story[]) => {
    if (seen.ids.has(id) || seen.killed.has(id)) return "already written";
    if (group.some(s => seen.storyIds.has(s.id))) return "already written (shares a story with one of our newsroom summaries)";
    const r = seen.rejectedAt.get(id) ?? group.map(s => seen.rejectedAt.get(s.id)).find(Boolean);
    if (r && now - new Date(r).getTime() < REJECT_COOLDOWN_MS) return "rejected recently";
    return null;
  };

  /** Why the charter, the house rules or the owner's directives keep an event off the site, or null. */
  const houseReason = (lead: Story, group: Story[]): string | null => {
    const gate = editorialGate({ title: lead.title, summary: lead.summary });
    if (!gate.ok) return `charter gate (${gate.reason})`;
    if (!aboutAi(group)) return "not about AI: only general feeds, no AI in a headline, fewer than three mentions in the reporting";
    const upset = upsettingReasons(textOf(group));
    if (upset.length) return `house rule, could upset or harm people (${upset.join(", ")})`;
    if (notFamilySafe(textOf(group))) return "charter gate (explicit)";
    const banned = bannedBy(textOf(group), d);
    return banned ? `owner's directives, banned topic (${banned})` : null;
  };

  const consider = (id: string, lead: Story, group: Story[], minChars: number) => {
    const why = houseReason(lead, group) ?? covered(id, group);
    if (why) return skipped.push({ id, title: lead.title, why });
    if (group.some(s => used.has(s.id))) return skipped.push({ id, title: lead.title, why: "already part of another event in this run" });
    const chars = (g: Story[]) => g.reduce((t, s) => t + (s.summary?.length ?? 0), 0);
    let all = group;
    // Once two or more outlets carry the event, the multi-outlet bar applies; a lone report must carry the article alone.
    const need = (g: Story[]) => new Set(g.map(s => s.source)).size >= 2 ? Math.min(minChars, MULTI_MIN) : minChars;
    let gathered = 0;
    if (chars(all) < need(all)) {
      const more = gather(lead, all);
      gathered = more.length;
      all = [...all, ...more];
    }
    // Web research (research.ts): passages from pages the research cited, verbatim. The same house rules apply to them.
    const found = chars(all) < need(all) ? research.get(id) ?? [] : [];
    if (found.length) {
      const upsetting = upsettingReasons(textOf(found));
      if (upsetting.length) return skipped.push({ id, title: lead.title, why: `house rule, the web research could upset or harm people (${upsetting.join(", ")})` });
      if (notFamilySafe(textOf(found))) return skipped.push({ id, title: lead.title, why: "charter gate (explicit), in the web research" });
      const bannedFound = bannedBy(textOf(found), d);
      if (bannedFound) return skipped.push({ id, title: lead.title, why: `owner's directives, banned topic in the web research (${bannedFound})` });
      all = [...all, ...found];
    }
    if (chars(all) < need(all)) return skipped.push({ id, title: lead.title, lead, why: `too little reporting to write from (${chars(all)} characters of excerpts from ${new Set(all.map(s => s.source)).size} outlet(s)${gathered ? `, after gathering ${gathered} more` : ", no other outlet found"}${found.length ? `, after web research` : ""}; needs ${need(all)})` });
    // The party's own page could not be read: never write from the others' reports in its name.
    if (d.newsrooms === "check" && isOfficial(lead) && chars(all.filter(isOfficial)) < OFFICIAL_MIN)
      return skipped.push({ id, title: lead.title, lead, why: `too little reporting to write from: ${lead.source}'s own page gave ${chars(all.filter(isOfficial))} characters (needs ${OFFICIAL_MIN})` });
    for (const s of all) used.add(s.id);
    const e = toEvent(id, lead, all);
    if (gathered) e.gathered = gathered;
    if (found.length) e.researched = found.length;
    events.push(e);
  };

  const clusters: Cluster[] = splitForReporting(clusterStories(stories, HOURS));

  // 1. What governments, labs and companies publish themselves, each with the newsrooms' reports of the same event as a check.
  const own = stories.filter(s => isOfficial(s) && s.kind !== "trending" && freshOfficial(s));
  const twin = new Map<string, Story>();
  for (const s of own) if (s.lang === "fr" && !twin.has(s.id)) {
    const en = own.find(x => x.lang === "en" && !twin.has(x.id) && sameRelease(x, s));
    if (en) { twin.set(en.id, s); twin.set(s.id, en); }
  }
  const official = own
    .filter(s => !(s.lang === "fr" && twin.has(s.id))) // the English text leads; the French one gives the translator its names
    .map(lead => {
      const other = twin.get(lead.id);
      const mates = clusters.find(c => c.stories.includes(lead))?.stories ?? [];
      // A report the house rules keep off the site is left out; one we already used shows the event is already written.
      const reports = stories.filter(s => s !== lead && s !== other && !isOfficial(s) && (seen.storyIds.has(s.id) || fitForGroup(s)) &&
        (mates.includes(s) || sameEvent(lead, s) || (lead.gov && sharedWords(lead.title, s.title) >= 3)));
      return { lead, wire: WIRES.has(lead.sourceId), group: [lead, ...(other ? [other] : []), ...reports] };
    })
    .sort((a, b) => Number(a.wire) - Number(b.wire) || Number(b.group.some(s => !isOfficial(s))) - Number(a.group.some(s => !isOfficial(s))) || b.lead.publishedAt.localeCompare(a.lead.publishedAt));
  const loneThisRun = new Set<string>();
  const recent = (seen.recentOfficial ?? []).slice(0, 10);
  const wires = new Set<string>();
  for (const { lead, wire, group } of official) {
    const skip = (why: string) => skipped.push({ id: lead.id, title: lead.title, why });
    if (wire && PROMO.test(lead.title)) { skip("a paid notice (award, ranking, market report, trade show), not news"); continue; }
    if (lead.gov && ADVISORY.test(lead.title)) { skip("an advisory: the news comes with the release itself"); continue; }
    if (CUSTOMER_STORY.test(lead.link)) { skip("a customer story: advertising, not news"); continue; }
    const outlet = lead.source, checked = group.some(s => !isOfficial(s));
    const rest = REST.get(outlet) ?? LONE_OUTLET_HOURS;
    const last = seen.loneOutlets?.get(outlet);
    // Our own picks, not one party's press office. An event other newsrooms report too is news whoever announced it.
    if (!checked && (loneThisRun.has(outlet) || (last && now - new Date(last).getTime() < rest * 3600_000))) { skip(`${outlet} already had its own announcement on our front page in the last ${rest} hours`); continue; }
    if (!checked && recent.filter(o => o.includes(outlet)).length >= PARTY_SHARE) { skip(`${outlet} already has ${PARTY_SHARE} of our last ${recent.length} official pieces`); continue; }
    const before = events.length;
    // One source has to carry a whole article (120+ words): thin blog excerpts only burn a model call and get turned down.
    consider(lead.id, lead, group, 600);
    if (events.length > before) { if (!checked) loneThisRun.add(outlet); if (wire) wires.add(lead.id); }
  }

  // 2. Events only other newsrooms report. They are not ours to retell: research.ts looks for the document behind them.
  for (const c of clusters) {
    if (c.stories.some(isOfficial)) continue;
    const text = `${c.lead.title} ${c.lead.summary ?? ""}`;
    if (c.lead.kind === "trending") { skipped.push({ id: c.id, title: c.lead.title, why: "single outlet, a trending link" }); continue; }
    if (c.sources === 1 && RUMOUR.test(text)) { skipped.push({ id: c.id, title: c.lead.title, why: "single outlet, rumour or leak" }); continue; }
    if (d.newsrooms === "write") { consider(c.id, c.lead, c.stories, c.sources >= 2 ? MULTI_MIN : 450); continue; }
    const found = (research.get(c.id) ?? []).filter(isOfficial);
    if (!found.length) {
      const reason = houseReason(c.lead, c.stories) ?? covered(c.id, c.stories);
      skipped.push(reason ? { id: c.id, title: c.lead.title, why: reason }
        : { id: c.id, title: c.lead.title, lead: c.lead, why: `${WAITING}: only ${[...new Set(c.stories.map(s => s.source))].slice(0, 3).join(", ")} reported it` });
      continue;
    }
    consider(c.id, c.lead, [...(research.get(c.id) ?? []), ...c.stories], 600);
    const e = events[events.length - 1];
    if (e?.id === c.id) e.researched = research.get(c.id)!.length;
  }
  // The owner's focus: Canadian stories first, then a focus topic; ties keep the order above (most-covered first).
  const score = (e: Event) => (e.region === "canada" ? 2 : 0) + (focusHits(e.sources.map((s, i) => `${s.title} ${e.excerpts[i] ?? ""}`).join(" "), d).length ? 1 : 0);
  const ranked = events.map((e, i) => ({ e, i, s: score(e) - (wires.has(e.id) ? 3 : 0) })).sort((a, b) => b.s - a.s || a.i - b.i).map(x => x.e);
  return { events: ranked, skipped };
}

export const briefId = (torontoDate: string) => `brief-${torontoDate}`;

/**
 * The morning Canadian AI Brief (owner's directives): once a day, in the first
 * run inside the window (Toronto time), a roundup of separate Canadian AI
 * stories, one per event, each with enough reporting for two sentences. The
 * same desks write and check it. Never a story the house rules, the charter
 * gate or the owner's banned topics keep off the site, never a rumour.
 */
export function pickBrief(stories: Story[], seen: Seen, now = Date.now(), d: Directives = DEFAULT_DIRECTIVES): { event: Event | null; why: string } {
  if (!d.brief.on) return { event: null, why: "switched off in the directives" };
  const { hour, date } = torontoClock(now);
  const window = `${d.brief.fromHour}:00-${d.brief.toHour}:00 Toronto`;
  if (hour < d.brief.fromHour || hour >= d.brief.toHour) return { event: null, why: `outside its window (${window})` };
  const id = briefId(date);
  if (seen.ids.has(id) || seen.killed.has(id)) return { event: null, why: "already published today" };
  if (seen.rejectedAt.has(id)) {
    // A wording refusal killed the whole day's brief (31 Dec 2026 and 1 Jan 2027): a later run in the window writes it once more.
    const downs = seen.briefDowns?.filter(r => r.id === id);
    const again = !!downs?.length && downs.length < BRIEF_TRIES && downs.every(r => BRIEF_REWRITABLE.has(r.stage));
    if (!again) return { event: null, why: "turned down earlier today (see log/rejected.json)" };
  }
  const text = (s: Story) => `${s.title} ${s.summary ?? ""}`;
  const pool = stories
    .filter(s => s.region === "canada" && s.kind !== "trending" && now - new Date(s.publishedAt).getTime() < HOURS * 3600_000)
    .filter(s => !seen.storyIds.has(s.id) && (s.summary?.length ?? 0) >= 120)
    .filter(s => editorialGate({ title: s.title, summary: s.summary }).ok && !upsettingReasons(text(s)).length && !bannedBy(text(s), d) && !RUMOUR.test(text(s)))
    // Official releases first, then focus topics, then the richest reporting, then the newest.
    .sort((a, b) => Number(isOfficial(b)) - Number(isOfficial(a)) || focusHits(text(b), d).length - focusHits(text(a), d).length || (b.summary?.length ?? 0) - (a.summary?.length ?? 0) || b.publishedAt.localeCompare(a.publishedAt));
  const chosen: Story[] = [];
  for (const s of pool) {
    if (chosen.length >= d.brief.maxStories) break;
    if (!chosen.some(c => c.link === s.link || sameEvent(c, s))) chosen.push(s);
  }
  if (chosen.length < d.brief.minStories) return { event: null, why: `only ${chosen.length} separate Canadian stor${chosen.length === 1 ? "y" : "ies"} with enough reporting (needs ${d.brief.minStories})` };
  chosen.sort((a, b) => a.publishedAt.localeCompare(b.publishedAt));
  const sources: DispatchSource[] = chosen.map((s, i) => ({ key: `s${i + 1}`, outlet: s.source, title: s.title, url: s.link, publishedAt: s.publishedAt, storyId: s.id, official: s.lab || s.gov, lang: s.lang }));
  const excerpts = chosen.map(s => (s.summary ?? "").slice(0, 900));
  const all = chosen.map(text).join("\n");
  const topics = chosen.map(s => s.topic);
  const topic = topics.sort((a, b) => topics.filter(t => t === b).length - topics.filter(t => t === a).length)[0] ?? "policy";
  return {
    event: {
      id, topic, lens: humanLens({ title: chosen[0].title, summary: all }), sources, excerpts,
      background: pickBackground(all).map((p, i) => ({ ...p, key: `b${i + 1}` })),
      region: "canada", brief: { title: d.brief.title },
    },
    why: `${chosen.length} Canadian stories`,
  };
}
