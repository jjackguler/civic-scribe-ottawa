/**
 * The AI Broadsheet Newsroom: original articles, written with AI by a staged
 * editorial team, from events several outlets report (or one party's own
 * official announcement). See docs/newsroom.md.
 *
 *   1. Build the news desk (same engine as the site) and pick events we
 *      haven't written (pick.ts).
 *   2. Reporter → copy editor → standards editor → translator → SEO editor →
 *      page designer (roles.ts), each a separate model call with its own role
 *      prompt and the house voice. Any desk can stop the article; the reason
 *      is logged in the store.
 *   3. Write articles/<id>.json and index.json into the store folder; the
 *      workflow commits it to the `newsroom` branch.
 *
 * Usage:  npx tsx scripts/newsroom/run.ts [--dry-run] [--store dir] [--max n]
 *   --dry-run   fixture desk + canned desk replies: no feeds, no API, no key; writes to out/newsroom-store
 * Env:    ANTHROPIC_API_KEY or GEMINI_API_KEY (one is required outside --dry-run; Claude is used when both are set)
 *         NEWSROOM_MAX_PER_RUN (default 4), NEWSROOM_DAILY_CAP (default 40): events attempted
 *         NEWSROOM_GEMINI_WRITER (gemini-3.1-pro-preview), NEWSROOM_GEMINI_CHECKER (gemini-3.8-flash)
 *         NEWSROOM_CLAUDE_WRITER / CLAUDE_MODEL, NEWSROOM_CLAUDE_CHECKER
 *         GEMINI_IMAGE_MODEL (optional: abstract cover illustrations; needs GEMINI_API_KEY)
 */
import { upsettingReasons } from "./upsetting";
import { appendFile } from "node:fs/promises";
import { resolve } from "node:path";
import { humanLens } from "../../src/lib/editorial";
import { countWords, uniqueSlug, type NewsroomArticle, type NewsroomCopy, type RoleNote } from "../../src/lib/newsroom-types";
import { loadAttempts, recordAttempt, releaseAttempt, triesToday, MAX_TRIES_PER_DAY } from "./attempts";
import { cannedModels, illustrate, liveModels, type Models } from "./models";
import { findPhoto } from "./photo";
import { LINKS, loadGlossary } from "./library";
import { pickBrief, pickEvents, researchable, type Skip } from "./pick";
import { hasPaperTrail, loadResearchLog, NOT_AN_EVENT, primaryPages, researchEvent, saveResearchLog } from "./research";
import { writeDraftsPreview } from "./preview";
import type { Story } from "../../src/lib/news-engine";
import { copyEditor, pageDesigner, reporter, seoEditor, standardsEditor, standardsRewrite, translator, useDirectives, type Event, type Seo, type SeoCopy } from "./roles";
import { focusHits, loadDirectives, publishedOnTorontoDay, targetRoom, torontoClock, type Directives } from "./directives";
import type { Draft } from "./shape";
import { openStore, type Store } from "./store";

const args = process.argv.slice(2);
const DRY = args.includes("--dry-run");
/** Default: stories that could upset people are turned down and sensitive ones publish. NEWSROOM_REVIEW=hold holds sensitive stories for a human; =off publishes everything that passes the desks. */
const REVIEW = (process.env.NEWSROOM_REVIEW ?? "auto").trim().toLowerCase();

/**
 * Stories a human editor must approve before they go out: anything that could
 * damage a person's reputation, or touches health, money, elections, children
 * or safety. Low-risk news (launches, research, tools) is published by the desks.
 */
export function riskReasons(a: { lens?: string[]; en: { headline: string; news?: string; dek?: string } }): string[] {
  const text = `${a.en.headline} ${a.en.dek ?? ""} ${a.en.news ?? ""}`;
  const out: string[] = [];
  const rules: [RegExp, string][] = [
    [/\b(accus\w*|alleg\w*|lawsuit|sued|sues|suing|charged|arrest\w*|police|crime|criminal|fraud\w*|scandal|misconduct|fired|firing|harass\w*|investigat\w*|court|guilty|defam\w*)\b/i, "people's reputations or the law"],
    [/\b(health|medical|patients?|hospital\w*|diagnos\w*|drugs?|mental|suicide|self-harm|death|died|dies|killed)\b/i, "health or life"],
    [/\b(stocks?|shares|invest\w*|crypto\w*|bitcoin|valuation|earnings|bank\w*|loan\w*)\b/i, "money and investing"],
    [/\b(election\w*|vot(e|er|ers|ing)|ballot\w*|campaign\w*|candidate\w*|referendum)\b/i, "elections"],
    [/\b(child|children|kids?|minors?|teen\w*|students?|school\w*)\b/i, "children"],
    [/\b(war|military|weapon\w*|attack\w*|terror\w*|drone strike|security breach|hack\w*|leak\w*)\b/i, "conflict or security"],
  ];
  for (const [re, why] of rules) if (re.test(text)) out.push(why);
  for (const l of a.lens ?? []) if (["children", "health", "democracy", "safety"].includes(l) && !out.length) out.push(`people-first lens: ${l}`);
  return [...new Set(out)];
}
const arg = (name: string, def: string) => { const i = args.indexOf(name); return i >= 0 && args[i + 1] ? args[i + 1] : def; };
const env = (k: string) => process.env[k]?.trim() || "";
const STORE = resolve(arg("--store", DRY ? "out/newsroom-store" : "newsroom-store"));
const MAX = Math.max(0, Number(arg("--max", env("NEWSROOM_MAX_PER_RUN") || "4")) || 0);
const DAILY = Math.max(0, Number(env("NEWSROOM_DAILY_CAP") || "40") || 0);

const summary: string[] = [];
const log = (line: string) => { console.log(line); summary.push(line); };

/** One article in one language, as the site stores it. */
function finalCopy(d: Draft, s: SeoCopy, links: string[], lang: "en" | "fr"): NewsroomCopy {
  const standard = d.sections.flatMap(x => x.paras);
  return {
    headline: s.headline,
    news: d.news,
    thirty: d.thirty,
    confirmed: d.confirmed,
    claimed: d.claimed,
    unknown: d.unknown,
    matters: d.matters,
    timeline: d.timeline,
    body: { plain: d.body.plain, standard, expert: d.body.expert },
    seoTitle: s.seoTitle,
    dek: s.dek,
    metaDescription: s.metaDescription,
    keywords: s.keywords,
    sections: d.sections,
    faq: s.faq,
    links: links.map(id => LINKS.find(l => l.id === id)!).filter(Boolean).map(l => ({ path: l.path, label: l.title[lang] })),
  };
}

async function writeOne(m: Models, store: Store, e: Event): Promise<"published" | "held" | "rejected"> {
  const roles: RoleNote[] = [];
  const headline = e.brief ? e.brief.title.en : e.sources[0]?.title ?? e.id;
  const stop = async (stage: string, n: RoleNote) => {
    roles.push(n);
    // A model that didn't answer is our failure, not the story's: don't put the story on cooldown.
    const infra = !!m.failure || !!m.usage.capped || n.notes.every(x => /no reply|not json|HTTP \d|call failed|no candidate/i.test(x));
    if (!infra) await store.reject({ id: e.id, at: new Date().toISOString(), stage, headline, reasons: n.notes });
    log(`  ✗ ${stage}: ${n.notes.slice(0, 4).join(" | ")}`);
    return "rejected" as const;
  };

  const rep = await reporter(m, e);
  if (!rep.ok) return stop("reporter", rep.note);
  roles.push(rep.note);
  log(`  reporter: ${rep.note.notes.join(", ")}`);

  const copy = await copyEditor(m, e, rep.value);
  if (!copy.ok) return stop("copy", copy.note);
  roles.push(copy.note);
  log(`  copy: ${copy.note.verdict}${copy.note.verdict === "fixed" ? ` (${copy.note.notes.length} problems fixed)` : ""}`);

  let article0 = copy.value;
  let std = await standardsEditor(m, e, article0);
  // One rewrite on the standards editor's reasons, then a second reading (fixable points no longer kill the story).
  if (!std.ok && std.note.model !== "mechanical" && !m.failure) {
    const fix = await standardsRewrite(m, e, article0, std.note.notes);
    if (fix.ok) {
      roles.push(fix.note);
      log(`  standards: rewritten (${std.note.notes.length} point(s))`);
      article0 = fix.value;
      std = await standardsEditor(m, e, article0, 1);
    }
  }
  if (!std.ok) return stop("standards", std.note);
  roles.push(std.note);
  log(`  standards: pass`);
  copy.value = article0;

  const fr = await translator(m, e, copy.value);
  if (!fr.ok) return stop("translator", fr.note);
  roles.push(fr.note);
  log(`  translator: ${fr.note.verdict}`);

  const seo = await seoEditor(m, e, copy.value, fr.value, LINKS);
  if (!seo.ok) return stop("seo", seo.note);
  roles.push(seo.note);
  const design = await pageDesigner(m, e, copy.value, fr.value);
  if (!design.ok) return stop("designer", design.note);
  roles.push(design.note);

  const cover = design.value.cover;
  // A photo of the story's own subject, or none: then the story runs on its words. Never holds up a story.
  if (!DRY && design.value.photo && env("NEWSROOM_PHOTOS") !== "off" && !m.failure) {
    const { found, note } = await findPhoto(m, { id: e.id, headline: copy.value.headline, news: copy.value.news }, design.value.photo, store.photosUsed());
    if (found) cover.art = { ...(await store.savePhoto(e.id, found.big, found.small)), ...found.art };
    design.note.notes.push(note.slice(0, 200));
    log(`  designer: ${note}`);
  }
  const imageModel = env("GEMINI_IMAGE_MODEL");
  if (!DRY && design.value.illustration && imageModel && env("GEMINI_API_KEY")) {
    await store.ensureImages();
    if (await illustrate(env("GEMINI_API_KEY"), imageModel, design.value.illustration.prompt, store.imagePath(e.id))) {
      cover.illustration = { path: `images/${e.id}.png`, alt: design.value.illustration.alt, model: imageModel };
      log(`  designer: illustration drawn (${imageModel})`);
    }
  }

  const taken = store.slugsTaken();
  const slugEn = uniqueSlug(seo.value.en.slug, taken);
  taken.add(slugEn);
  const slugFr = uniqueSlug(seo.value.fr.slug, taken);
  const now = new Date().toISOString();
  const s: Seo = seo.value;
  const article: NewsroomArticle = {
    version: 1,
    id: e.id,
    slug: { en: slugEn, fr: slugFr },
    createdAt: now,
    updatedAt: now,
    topic: e.topic,
    format: design.value.format,
    sources: e.sources,
    background: e.background.filter(b => [...copy.value.sections, ...fr.value.sections].some(x => x.paras.some(p => p.includes(b.key)))).map(b => ({ key: b.key, path: b.page, title: b.title })),
    cover,
    en: finalCopy(copy.value, s.en, s.links, "en"),
    fr: finalCopy(fr.value, s.fr, s.links, "fr"),
    model: m.provider === "gemini" ? "gemini" : "claude",
    words: { en: countWords(copy.value.sections.flatMap(x => x.paras)), fr: countWords(fr.value.sections.flatMap(x => x.paras)) },
    lens: humanLens({ title: copy.value.headline, summary: copy.value.news }),
    roles,
  };
  // House rule: nothing that could upset or harm people (checked again on the finished article).
  const upset = upsettingReasons(`${article.en.headline} ${article.en.dek ?? ""} ${article.en.news ?? ""}`);
  if (upset.length && REVIEW !== "off") return stop("house rule", { role: "standards", model: "rules", at: new Date().toISOString(), verdict: "fail", notes: [`could upset or harm people: ${upset.join(", ")}`] });
  // Health, money and other sensitive-but-useful topics publish automatically; NEWSROOM_REVIEW=hold restores the human check.
  // Articles built from web research publish like the rest (owner's decision, 27 Nov 2026). They pass the same
  // desks; NEWSROOM_RESEARCH_REVIEW=on (or hold) puts them back in front of the editor first.
  if (e.researched && ["on", "hold"].includes(env("NEWSROOM_RESEARCH_REVIEW").toLowerCase())) {
    await store.hold(article, ["built from web research: the editor reads it first"]);
    log(`  ⏸ draft for the editor (web research, ${e.researched} page(s)): add "${article.id}" to approved.json on the newsroom branch to publish`);
    return "held";
  }
  const risk = riskReasons(article);
  if (risk.length && REVIEW === "hold") {
    await store.hold(article, risk);
    log(`  ⏸ held for the editor (${risk.join("; ")}): add "${article.id}" to approved.json on the newsroom branch to publish`);
    return "held";
  }
  await store.publish(article);
  log(`  ✓ published /article/${slugEn} · /fr/article/${slugFr} (${article.words.en} words, ${article.format})`);
  return "published";
}

async function main() {
  // The desk's own background writers (AI desk headlines, Worker dispatches) must not spend from this run.
  process.env["MAX_DAILY_CLAUDE_CALLS"] = "-1";

  let models: Models;
  let stories;
  if (DRY) {
    const [{ FIXTURE_STORIES }, { CANNED }] = await Promise.all([import("./fixture-stories"), import("./fixtures")]);
    stories = FIXTURE_STORIES;
    models = cannedModels(CANNED);
    log(`Newsroom dry run: fixture desk, canned desk replies, store ${STORE}`);
  } else {
    const live = liveModels();
    if (!live) {
      throw new Error("Newsroom configuration is incomplete. Check the provider, API key and model prices in the log. No content was generated.");
    }
    models = live;
    const { loadNews, useNewsroomExcerpts } = await import("../../src/lib/news-engine");
    useNewsroomExcerpts();
    const desk = await loadNews();
    stories = desk.stories;
    log(`Newsroom: ${desk.stories.length} stories on the desk; writer ${models.model("writer")}, checks ${models.model("checker")}`);
    // Official announcements with a feed excerpt too short to write from: read the announcing party's own page
    // (robots.txt obeyed, capped, no paid calls) before the length bar in pick.ts applies. Third-party reporting is never fetched.
    const { enrichOfficial } = await import("./fulltext");
    const filled = await enrichOfficial(stories, { log });
    log(`Full text: ${filled} official announcement(s) read from their own pages.`);
  }
  await loadGlossary();
  const directives = await loadDirectives();
  if (DRY) directives.newsrooms = "write"; // the fixture desk also covers the path for other newsrooms' reports
  useDirectives(directives);
  log(`Directives (${directives.from}): target ${directives.target.min}-${directives.target.max} a day; other newsrooms: ${directives.newsrooms === "check" ? "check only" : "also write"}; focus ${directives.focus.map(t => t.label).join("; ") || "none"}; ${directives.banned.length} banned topic(s) on top of the house rules; morning brief ${directives.brief.on ? `${directives.brief.fromHour}:00-${directives.brief.toHour}:00 Toronto` : "off"}`);
  for (const w of directives.warnings) log(`::warning title=Newsroom directives::${w}`);
  const store = await openStore(STORE);

  // Human approvals need no paid calls and must still work after the daily cap.
  for (const id of await store.releaseApproved()) log(`✓ published ${id} (approved by the editor)`);

  const today = new Date().toISOString().slice(0, 10);
  const doneToday = store.index.items.filter(i => i.createdAt.startsWith(today)).length + store.rejected.filter(r => r.at.startsWith(today)).length;
  // Outcomes on record, or attempts started (incl. infra failures), whichever is higher.
  const attempts = await loadAttempts(STORE, today);
  const attemptedToday = Math.max(doneToday, attempts.count);
  attempts.count = attemptedToday; // Seed migration from existing outcomes before the first persistent increment.
  const budget = Math.min(MAX, Math.max(0, DAILY - attemptedToday));
  if (budget === 0) { log(`Caps reached (${attemptedToday} attempted today, cap ${DAILY}; ${MAX} per run). Nothing to do.`); return finish(models); }
  // The owner's daily target: once `max` pieces are out today, stop (no more paid calls). It never raises the caps above.
  // Counted on the Toronto day, the site's clock; the cost caps above stay on the UTC day.
  const publishedToday = publishedOnTorontoDay(store.index.items.map(i => i.createdAt));
  const room = targetRoom(publishedToday, directives);
  log(`Today (Toronto ${torontoClock().date}): ${publishedToday} published, target ${directives.target.min}-${directives.target.max}.`);
  if (room === 0) { log(`Daily target reached (${publishedToday} of ${directives.target.max}). Nothing more today.`); return finish(models); }

  const seen = {
    ids: new Set(store.index.items.map(i => i.id)),
    // A morning brief only mentions its stories: they may still get their own article.
    storyIds: new Set(store.index.items.filter(i => !i.id.startsWith("brief-")).flatMap(i => i.storyIds)),
    killed: store.killed,
    rejectedAt: new Map(store.rejected.map(r => [r.id, r.at] as const)),
    briefDowns: store.rejected.filter(r => r.id.startsWith("brief-")).map(r => ({ id: r.id, stage: r.stage })),
    // Newest first wins: the latest lone-source article per outlet (pick.ts caps one per outlet in 72 h).
    loneOutlets: new Map([...store.index.items].filter(i => !i.id.startsWith("brief-") && i.outlets.length === 1)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt)).map(i => [i.outlets[0], i.createdAt] as const)),
    recentOfficial: [...store.index.items].filter(i => i.official && !i.id.startsWith("brief-"))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 10).map(i => i.outlets),
  };
  let { events, skipped } = pickEvents(stories, seen, Date.now(), directives);
  log(`store: ${STORE} (${store.index.items.length} published, ${store.rejected.length} on record as turned down)`);
  // Too few events with enough reporting: research a few thin ones on the web (research.ts), then pick again.
  if (!DRY && models.provider === "claude" && events.length < Math.min(budget, room)) {
    const research = await researchThin(models, skipped, directives, today, Math.min(budget, room) - events.length);
    if (research.size) ({ events, skipped } = pickEvents(stories, seen, Date.now(), directives, research));
  }
  if (!DRY) {
    const brief = pickBrief(stories, seen, Date.now(), directives);
    log(`${directives.brief.title.en}: ${brief.event ? `picked (${brief.why})` : `not this run, ${brief.why}`}`);
    if (brief.event && !store.has(brief.event.id)) events.unshift(brief.event);
  }
  for (const s of skipped.slice(0, 30)) log(`skip ${s.id}: ${s.why} — ${s.title}`);
  if (events.length === 0) {
    const thin = skipped.filter(s => s.why.startsWith("too little reporting")).length, waiting = skipped.filter(s => s.why.startsWith("waiting")).length;
    log(`No new events to write.${thin ? ` ${thin} event(s) had too little reporting even after gathering other outlets.` : ""}${waiting ? ` ${waiting} reported only by other newsrooms, no official source yet.` : ""}`);
    return finish(models);
  }

  let published = 0, rejected = 0, held = 0, paused = 0;
  for (const e of events.slice(0, budget)) {
    if (models.failure || models.usage.capped) break;
    if (published >= room) { log(`Daily target reached (${publishedToday + published} of ${directives.target.max}): the rest wait.`); break; }
    if (store.has(e.id)) continue;
    // An event that keeps failing without an outcome (no rejection on record) was picked again every run and
    // used up the whole daily cap on its own (18 Dec 2026: 29 tries of one event). Give it a rest until tomorrow.
    if (triesToday(attempts, e.id) >= MAX_TRIES_PER_DAY) { log(`skip ${e.id}: already tried ${triesToday(attempts, e.id)} times today without an outcome`); continue; }
    log(`\n▸ ${e.id}: ${e.brief ? `${e.brief.title.en} (${e.sources.length} stories)` : e.sources[0]?.title} (${new Set(e.sources.map(s => s.outlet)).size} outlet(s)${e.sources.some(s => s.official) ? ", official" : ""}${e.gathered ? `, ${e.gathered} gathered` : ""}${e.region === "canada" ? ", Canada" : ""})`);
    const tokensBefore = models.usage.inTokens + models.usage.outTokens;
    await recordAttempt(STORE, attempts, e.id);
    try {
      const r = await writeOne(models, store, e);
      // Busy before any token was billed: not an attempt, so it doesn't use up the daily cap.
      if (models.busy && models.usage.inTokens + models.usage.outTokens === tokensBefore) { await releaseAttempt(STORE, attempts, e.id); paused++; continue; }
      if (r === "published") published++; else if (r === "held") held++; else rejected++;
    } catch (err) {
      // An unexpected error stops this event only; nothing half-written reaches the store.
      log(`  ✗ error: ${(err as Error).message}`);
      rejected++;
    }
  }
  log(`\n${published} published, ${held} held for the editor, ${rejected} turned down${paused ? `, ${paused} paused (provider busy)` : ""}, ${Math.max(0, events.length - budget)} left for a later run.`);
  return finish(models);
}

/**
 * Research up to `want` events, thin ones and those only other newsrooms report (Canadian and focus-topic events first) within the per-run and daily caps.
 * Returns the cited pages per event id. Spend is added to this run's budget.
 */
async function researchThin(m: Models, skipped: Skip[], d: Directives, today: string, want: number): Promise<Map<string, Story[]>> {
  const out = new Map<string, Story[]>();
  const perRun = Math.max(0, Number(env("NEWSROOM_RESEARCH_PER_RUN") || "2") || 0);
  const daily = Math.max(0, Number(env("NEWSROOM_RESEARCH_DAILY") || "6") || 0);
  const key = env("ANTHROPIC_API_KEY");
  if (!key || perRun === 0 || daily === 0 || want <= 0) return out;
  const book = await loadResearchLog(STORE, today);
  if (daily - book.count <= 0) { log(`Web research: daily cap reached (${book.count} of ${daily}).`); return out; }
  // Spread the day's research over the day instead of spending it all in the first hour after the
  // UTC day starts (19:00-20:00 Toronto), which left the desk with nothing to write the rest of the day.
  const paced = researchPace(daily, new Date());
  const room = Math.min(perRun, want, daily - book.count, paced - book.count);
  if (room <= 0) { log(`Web research: paced (${book.count} of ${daily} used; ${paced} allowed by this hour UTC).`); return out; }
  const score = (s: Story) => (hasPaperTrail(s.title) ? 2 : 0) + (s.region === "canada" ? 2 : 0) + (focusHits(`${s.title} ${s.summary ?? ""}`, d).length ? 1 : 0);
  const thin = skipped
    .filter(s => researchable(s) && !book.at[s.id] && !NOT_AN_EVENT.test(s.title))
    .map((s, i) => ({ s, i, score: score(s.lead!) }))
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, room)
    .map(x => x.s);
  const model = env("NEWSROOM_RESEARCH_MODEL") || m.model("writer");
  for (const s of thin) {
    if (m.usage.capped) break;
    book.count++; book.at[s.id] = new Date().toISOString();
    await saveResearchLog(STORE, book);
    const r = await researchEvent(s.lead!, { apiKey: key, model });
    if (!r) { log(`Web research: no price known for ${model}, skipped.`); break; }
    m.usage.calls++; m.usage.inTokens += r.inTokens; m.usage.outTokens += r.outTokens;
    if (m.usage.usd != null) m.usage.usd += r.usd;
    log(`Web research ▸ ${s.id}: ${s.title} — ${r.note} (≈$${r.usd.toFixed(3)})`);
    const pages = d.newsrooms === "check" ? primaryPages(r.stories, s.lead!) : r.stories;
    if (r.stories.length && !pages.length) log(`  no official page among them (${[...new Set(r.stories.map(p => p.source))].slice(0, 6).join(", ")}): still waiting`);
    if (pages.length) out.set(s.id, pages);
  }
  return out;
}

/** Research calls allowed so far today (UTC): the daily cap shared evenly across the 24 hours, rounded up. */
export function researchPace(daily: number, now: Date): number {
  const hour = now.getUTCHours() + now.getUTCMinutes() / 60;
  return Math.min(daily, Math.ceil((daily * (hour + 1)) / 24));
}

async function finish(m: Models) {
  // Drafts waiting for the editor, readable on GitHub (drafts/README.md on the newsroom branch).
  const drafts = await writeDraftsPreview(STORE);
  if (drafts) log(`Drafts waiting for the editor: ${drafts} (newsroom branch, drafts/README.md).`);
  // A busy provider is not something the owner can fix: warn, don't fail (and don't email).
  if (m.failure && m.busy) log(`::warning title=Newsroom paused: provider busy::${m.failure}`);
  else if (m.failure) {
    log(`::error title=Newsroom production failed::${m.failure}`);
    process.exitCode = 1;
  }
  log(`Model calls: ${m.usage.calls} (≈${m.usage.inTokens} tokens in, ${m.usage.outTokens} out incl. thinking; ${m.provider}, writer ${m.model("writer")}, checker ${m.model("checker")}).`);
  const b = m.usage;
  if (b.usd === null) log('Estimated spend: UNKNOWN after a network/usage error; remaining paid calls were stopped. Verify the provider billing console.');
  if (typeof b.usd === "number") log(`Estimated spend this run: ≈$${b.usd.toFixed(3)} at the illustrative rates in docs/newsroom-costs.md${b.capped ? `; ${b.capped} call(s) refused by the per-run guard` : ""}. Not a global cap.`);
  const file = env("GITHUB_STEP_SUMMARY");
  if (file) await appendFile(file, `## Newsroom\n\n\`\`\`\n${summary.join("\n")}\n\`\`\`\n`).catch(() => {});
}

main().then(() => process.exit(process.exitCode || 0), e => { console.error(e); process.exit(1); });
