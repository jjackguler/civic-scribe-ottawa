/**
 * Unit tests for the newsroom's mechanical desks: the fact guard, the
 * wording-overlap check, the slugger, the kill list and "confirmed" counting.
 *
 *   npx tsx scripts/newsroom/test.ts
 */
import { linesFrom, markIn, quoteFrom } from "./quote";
import assert from "node:assert/strict";
import { killedIds, slugify, uniqueSlug, isKilled } from "../../src/lib/newsroom-types";
import { HYPE, factGuard, overlapProblems, OWN_REPORTING } from "./guard";
import { DESK_IDS, deskOf, deskOfOriginal, deskOfSummary, deskOfTopic, legacySectionDesk } from "../../src/lib/desks";
import { originalSection } from "../../src/lib/originals-types";
import { mergeRewrite, shapeDraft, unwrapDraft, type Draft } from "./shape";
import { editorialGate, newsPictureOk, notFamilySafe } from "../../src/lib/editorial";
import { parseFeed } from "../../src/lib/news-engine";
import { NEWS_SOURCES } from "../../src/lib/news-sources";
import { upsettingReasons } from "./upsetting";
import { isWithdrawn } from "../../src/lib/withdrawn";
import { isGone } from "../../src/lib/gone";
import { clip, publishedWords, sourceText, briefPrompt, trimDraft, copyProblems, fitDraft, fallbackCover, standardsEditor, standardsRewrite, type Event } from "./roles";
import { cannedModels, type CallCtx, type Models } from "./models";
import { findPhoto, licenseOk, readOrder, usable } from "./photo";
import { toRaw } from "./shape";
import { DEFAULT_DIRECTIVES, parseDirectives, directivesPrompt, matchesTopic, bannedBy, targetRoom, torontoClock, loadDirectives, publishedOnTorontoDay } from "./directives";
import { ADVISORY, pickBrief, pickEvents, PROMO, researchable, sameRelease, splitForReporting } from "./pick";
import { parseJson } from "./models";
import { citedPassages, hasPaperTrail, isPrimary, NOT_AN_EVENT, passagesToStories, primaryPages, researchEvent, SEARCH_USD } from "./research";
import { enrichOfficial, extractText, officialCandidates, onOwnSite, robotsAllows } from "./fulltext";
import type { DispatchSource } from "../../src/lib/dispatch-types";
import type { Story } from "../../src/lib/news-engine";

let passed = 0;
const failures: string[] = [];
function test(name: string, fn: () => void) {
  try { fn(); passed++; console.log(`  ✓ ${name}`); } catch (e) { failures.push(name); console.log(`  ✗ ${name}\n    ${(e as Error).message.split("\n").join("\n    ")}`); }
}

const SRC = [
  "Northwind Labs: Northwind Labs introduces Aurora-2, an open-weight model for English and French. The model has 7 billion parameters and runs on a single laptop GPU with 16 GB of memory; companies with more than 50 employees need a commercial licence.",
  "Maple Tech Review: In our tests, Aurora-2 scored 71 percent on a French reading-comprehension benchmark.",
  "Coastline Daily: KestrelStudy helps Grade 9 to 12 students with math. The app costs $8 a month.",
  // our own background passage
  "Most assistants have a setting to stop your chats being used for training. Look under Settings → Data controls or Privacy.",
].join("\n");

console.log("fact guard");
test("names and numbers from the sources pass", () => {
  assert.deepEqual(factGuard(["Northwind Labs released Aurora-2, a model with 7 billion parameters [s1]."], SRC), []);
});
test("an invented number is caught", () => {
  assert.deepEqual(factGuard(["Aurora-2 has 8 billion parameters [s1]."], SRC), ["8 billion"]);
});
test("a number with the wrong scale is caught (7 million ≠ 7 billion)", () => {
  assert.deepEqual(factGuard(["Aurora-2 has 7 million parameters."], SRC), ["7 million"]);
});
test("percent matches across languages (71 percent = 71 %)", () => {
  assert.deepEqual(factGuard(["Aurora-2 a obtenu 71 % au test."], SRC), []);
});
test("an invented name is caught", () => {
  assert.deepEqual(factGuard(["Northwind Labs, based in Ottawa, released Aurora-2."], SRC), ["Ottawa"]);
});
test("plain sentence starters pass; invented authorities do not", () => {
  assert.deepEqual(factGuard(["However, the model is open. Whether it is free is unclear."], SRC), []);
  assert.deepEqual(factGuard(["Experts say Aurora-2 is open."], SRC), ["Experts"]);
});
test("sentence-initial connective adverbs pass, but new names and numbers still fail", () => {
  assert.deepEqual(factGuard(["Alongside the model, Northwind published details. Inside, the announcement describes Aurora-2."], SRC), []);
  assert.deepEqual(factGuard(["Alongside Toronto, Northwind cited 99 people."], SRC), ["99", "Toronto"]);
  assert.deepEqual(factGuard(["Northwind met Alongside."], SRC), ["Alongside"]);
  assert.deepEqual(factGuard(["Residents say Aurora-2 is open."], SRC), ["Residents"]);
});
test("\"breaking\" is hype as a label, not as a verb (27 Dec 2026: a story about breaking encryption was turned down)", () => {
  for (const t of ["breaking encryption", "without breaking the site", "a tool for breaking codes", "jailbreaking"]) assert.ok(!HYPE.test(t), t);
  for (const t of ["Breaking news from Ottawa", "Breaking: a new model", "a record-breaking round", "ground-breaking work", "a shocking result"]) assert.ok(HYPE.test(t), t);
});
test("ordinary openers, AI- compounds and country adjectives pass; spoken attributions still fail", () => {
  assert.deepEqual(factGuard(["Additionally, Aurora-2 runs on a laptop [s1]. Currently, the model is open [s1]. Developers can run it on one GPU [s1]."], SRC), []);
  assert.deepEqual(factGuard(["Users need a commercial licence above 50 employees [s1]. AI-driven tutoring is offered by KestrelStudy [s3]."], SRC), []);
  assert.deepEqual(factGuard(["Users say Aurora-2 is slow."], SRC), ["Users"]);
  assert.deepEqual(factGuard(["Developers told Northwind it is slow."], SRC), ["Developers"]);
  assert.deepEqual(factGuard(["Aurora-2 handles France's language well [s1]."], SRC), []);
  assert.deepEqual(factGuard(["Aurora-2 is a Chinese model."], SRC), ["Chinese"]);
  assert.deepEqual(factGuard(["Ottawa bought a stake in Cohere."], "The Canadian government bought a stake in Cohere."), []);
});

// Run 41638633098 (3 Nov 2026) turned down the Canadian AI Brief over these ordinary words.
test("ordinary words at the start of a sentence pass (Falling, Technological, Artificial, Hardware, Advancements)", () => {
  const src = "Northwind Labs: chip prices drop for Canadian startups. Maple Tech Review: Aurora-2 runs on one GPU.";
  assert.deepEqual(factGuard(["Canadian AI Brief: Falling chip prices help startups [s1]. Technological change is fast [s2]. Artificial intelligence tools run on one GPU [s2]."], `${src}\nCanadian AI Brief.`), []);
  assert.deepEqual(factGuard(["Hardware is cheaper for startups [s1]. Advancements in chips help [s1]."], src), []);
  // French too.
  assert.deepEqual(factGuard(["Baisse des prix des puces pour les jeunes pousses [s1]."], "Northwind Labs : les prix des puces baissent."), []);
});
test("standard acronyms and their plurals pass (LLMs, GPUs, APIs)", () => {
  assert.deepEqual(factGuard(["LLMs now run on one laptop [s1]. Aurora-2 needs GPUs with 16 GB [s1]. Developers reach it through APIs [s1]."], SRC), []);
});
test("invented names and numbers still fail at the start of a sentence", () => {
  // Not dictionary words.
  assert.deepEqual(factGuard(["Zentrix Labs released Aurora-2 [s1]."], SRC), ["Zentrix"]);
  // Dictionary words that are names of companies or places.
  assert.deepEqual(factGuard(["Apple released Aurora-2 [s1]."], SRC), ["Apple"]);
  assert.deepEqual(factGuard(["Victoria hosts Northwind Labs [s1]."], SRC), ["Victoria"]);
  // A dictionary word used as a name elsewhere in the copy is a name.
  assert.deepEqual(factGuard(["Falcon released a model [s1].", "The model is called Falcon [s1]."], SRC), ["Falcon"]);
  // A dictionary word that speaks is an invented attribution.
  assert.deepEqual(factGuard(["Hunter said Aurora-2 is open."], SRC), ["Hunter"]);
  assert.deepEqual(factGuard(["Critics say Aurora-2 is open."], SRC), ["Critics"]);
  // Numbers are never words.
  assert.ok(factGuard(["Falling prices cut costs by 40 percent [s1]."], SRC).includes("40 percent"));
});

test("transitively linked unrelated stories are separated for reporting", () => {
  const at = new Date().toISOString();
  const mk = (id: string, source: string, title: string) => ({ id, source, title, publishedAt: at }) as Story;
  const lead = mk("1", "A", "Northwind Aurora model improves robot navigation");
  const related = mk("2", "B", "Northwind Aurora model improves robot safety");
  // A headline sharing just the company's name and model is not enough.
  const unrelated = mk("3", "C", "Northwind Aurora model changes developer pricing");
  const result = splitForReporting([{ id: "1", lead, stories: [lead, related, unrelated], sources: 3, latest: at }]);
  assert.deepEqual(result.map(c => c.stories.map(s => s.id)), [["1", "2"], ["3"]]);
  assert.deepEqual(result.map(c => c.sources), [2, 1]);
});
test("a French elision does not hide a name (l'Ontario)", () => {
  assert.deepEqual(factGuard(["Le modèle vient de l'Ontario."], SRC), ["Ontario"]);
});
test("French ordinals are checked as numbers (9e passes, 10e does not)", () => {
  assert.deepEqual(factGuard(["Pour les élèves de la 9e à la 12e année."], SRC), []);
  assert.deepEqual(factGuard(["Pour les élèves de 10e année."], SRC), ["10"]);
});
test("our own background text counts as a source", () => {
  assert.deepEqual(factGuard(["Look under Settings, then Privacy [b1]."], SRC), []);
});
test("source markers are not words", () => {
  assert.deepEqual(factGuard(["The app costs $8 a month [s3,s1]."], SRC), []);
});
test("money keeps its number ($14 is not $8)", () => {
  assert.deepEqual(factGuard(["The app costs $14 a month."], SRC), ["14"]);
});

console.log("wording overlap");
const draft = (text: string): Draft => ({
  headline: "h", dek: "", news: "", thirty: [], confirmed: [], claimed: [], unknown: [], matters: "",
  sections: [{ kind: "news", paras: [text] }], body: { plain: [], expert: [] }, timeline: [],
});
test("nine words copied from an outlet are flagged", () => {
  const p = overlapProblems(draft("Northwind says the model runs on a single laptop GPU with 16 GB of memory [s1]."), [{ outlet: "Northwind Labs", text: SRC.split("\n")[0] }]);
  assert.equal(p.length, 1);
  assert.match(p[0], /Northwind Labs/);
});
test("our own wording passes", () => {
  assert.deepEqual(overlapProblems(draft("Northwind says one laptop GPU is enough to run it [s1]."), [{ outlet: "Northwind Labs", text: SRC.split("\n")[0] }]), []);
});
test("a quotation in quotation marks is not counted as copying", () => {
  const out = overlapProblems(draft("Roy said the goal is a model “that runs on a single laptop GPU with 16 GB of memory” [s1]."), [{ outlet: "Northwind Labs", text: SRC.split("\n")[0] }]);
  assert.deepEqual(out, []);
});

console.log("copy desk trim (last resort)");
const TRIM_EVENT: Event = {
  id: "t1", topic: "ai", lens: [], background: [],
  sources: [{ key: "s1", outlet: "Northwind Labs", title: "Northwind Labs introduces Aurora-2", url: "https://northwind.example/aurora-2", publishedAt: "2026-11-16T10:00:00Z" } as never],
  excerpts: [SRC.split("\n")[0].replace(/^Northwind Labs: /, "")],
};
const P = "Aurora-2 is a new model from Northwind Labs, and it works in both English and French for people who write in either language every day [s1].";
const trimBase = (paras: string[]): Draft => ({
  headline: "Northwind Labs releases Aurora-2, an open model for English and French",
  dek: "The model is small enough for one laptop [s1].", news: "Northwind Labs released Aurora-2 [s1].",
  thirty: ["Aurora-2 works in English and French [s1]."], confirmed: [], claimed: [], unknown: [], matters: "It is a small open model [s1].",
  sections: [{ kind: "news", paras }], body: { plain: [], expert: [] }, timeline: [],
});
test("sentences that copy an outlet or name what the sources don't are cut; the rest stays", () => {
  const d = trimBase([P, P, `${P} The model runs on a single laptop GPU with 16 GB of memory, the company said [s1].`, P, `${P} It was built in Halifax [s1].`, P, P]);
  assert.ok(copyProblems(d, TRIM_EVENT, "en").style.some(x => /Too close/.test(x)));
  assert.ok(copyProblems(d, TRIM_EVENT, "en").facts.includes("Halifax"));
  const t = trimDraft(d, TRIM_EVENT);
  assert.ok(t, "trim should succeed");
  assert.equal(t!.cut.length, 2);
  assert.ok(!t!.draft.sections[0].paras.join(" ").includes("Halifax"));
  assert.ok(!/single laptop GPU with 16 GB/.test(t!.draft.sections[0].paras.join(" ")));
  assert.equal(t!.draft.sections[0].paras.length, 7);
  const left = copyProblems(t!.draft, TRIM_EVENT, "en");
  assert.deepEqual([...left.facts, ...left.style], []);
});
test("a paragraph with no source marker is dropped by the trim", () => {
  const t = trimDraft(trimBase([P, P, P, P, P, P, "This paragraph has no marker at all and should go."]), TRIM_EVENT);
  assert.ok(t);
  assert.equal(t!.draft.sections[0].paras.length, 6);
});
test("the trim gives up when the headline fails or too much would go", () => {
  assert.equal(trimDraft({ ...trimBase([P, P, P, P, P, P, P]), headline: "Northwind Labs opens an office in Halifax for Aurora-2" , dek: "x [s1]. It was built in Halifax [s1]." }, TRIM_EVENT), null);
  const copied = `${P} The model runs on a single laptop GPU with 16 GB of memory, the company said [s1].`;
  // more than 10 sentences to cut
  assert.equal(trimDraft(trimBase([...Array(11).fill(copied), P, P, P, P, P, P, P, P, P, P, P, P, P, P, P, P]), TRIM_EVENT), null);
  // more than a third of the words
  const heavy = `${P} The model runs on a single laptop GPU with 16 GB of memory, the company said, and companies with more than 50 employees need a commercial licence to use it at work [s1].`;
  assert.equal(trimDraft(trimBase([heavy, heavy, heavy, heavy, P, P]), TRIM_EVENT), null);
});

test("fitDraft shortens a headline over 110 characters instead of losing the story", () => {
  const long = "Need for quantum-safe encryption isn't new, tech leaders say, but AI adds new urgency to the work in Canada";
  const d = fitDraft({ ...trimBase([P, P, P, P, P, P]), headline: long + " now" }, TRIM_EVENT);
  assert.ok(d.headline.length <= 110 && d.headline.length >= 40, d.headline);
  assert.ok(long.startsWith(d.headline));
  assert.ok(!copyProblems(d, TRIM_EVENT, "en").style.some(x => x.includes("headline must be")));
});
test("fitDraft gives a lone outlet's marker back to a paragraph that lost it, never with several outlets", () => {
  const one = { ...TRIM_EVENT, sources: TRIM_EVENT.sources.slice(0, 1) };
  const d = fitDraft(trimBase([P, P, P, P, P, "This paragraph lost its marker."]), one);
  assert.ok(d.sections[0].paras[5].endsWith(`[${one.sources[0].key}]`));
  const two = { ...TRIM_EVENT, sources: [...TRIM_EVENT.sources, { ...TRIM_EVENT.sources[0], key: "s2", outlet: "Other outlet" }], excerpts: [...TRIM_EVENT.excerpts, ""] };
  const many = fitDraft(trimBase([P, "No marker here."]), two);
  assert.equal(many.sections[0].paras[1], "No marker here.");
});
test("the announcement's own words: whole sentences, letter for letter, never a person's, an advert's or a wire's, never on a sad story", () => {
  const src = (over = {}) => ({ key: "s1", outlet: "OpenAI", title: "A joint statement", url: "https://openai.com/index/a", publishedAt: "2026-12-05T10:00:00.000Z", storyId: "a", official: true, lang: "en" as const, ...over });
  const text = "The weaknesses are in the underlying mathematics and have always existed. We reported them to the government on Dec. 2 and waited.\nThese weaknesses are unrelated to earlier papers about lattices.\n“Canada is one of the go-to places today. It has a long history on the global stage. Toronto will get 100 jobs next year.”\nThe most powerful model yet runs 40 percent faster on phones. The matched test used 6,189 clips from Jan. 4 to Mar. 9 in two rounds. The report stops in the middle of a sent";
  const lines = linesFrom([src()], [text]);
  assert.deepEqual(lines.map(l => l.text), ["The weaknesses are in the underlying mathematics and have always existed.", "The matched test used 6,189 clips from Jan. 4 to Mar. 9 in two rounds."]);
  assert.ok(lines.every(l => text.includes(l.text)));
  assert.equal(linesFrom([src({ outlet: "Newswire.ca", url: "https://www.newswire.ca/a" })], [text]).length, 0, "a wire does not say whose words these are");
  assert.equal(linesFrom([src({ official: false })], [text]).length, 0);
  assert.equal(linesFrom([src({ url: "https://openai.com/business/customer-stories/a" })], [text]).length, 0);
  assert.equal(linesFrom([src()], [text], "OpenAI adds warnings for users fixated on violence").length, 0);
  assert.deepEqual(quoteFrom(lines, 1, "always existed"), { en: { text: lines[0].text, mark: "always existed", outlet: "OpenAI", url: "https://openai.com/index/a", at: "2026-12-05T10:00:00.000Z" } });
  for (const bad of [0, 3, "1", null, 1.5]) assert.equal(quoteFrom(lines, bad, "always"), undefined);
  assert.equal(quoteFrom(lines, 1, "never existed")!.en!.mark, undefined, "a phrase that is not there is not marked");
  assert.equal(quoteFrom(lines, 2, "189 clips")!.en!.mark, undefined, "never half a number");
  assert.equal(markIn("The team of Ada Lovelace built 3 engines.", "Ada Lovelace"), undefined, "never a person's name");
  assert.equal(markIn("The English prompt produced text in Tamil script.", "Tamil script"), "Tamil script");
  assert.equal(linesFrom([src()], [`${"A long line about the plain facts of a test ".repeat(3)}ends here.`]).length, 0, "too long to be large on a calm page");
  assert.ok(quoteFrom(linesFrom([src({ lang: "fr" })], ["Le programme prévoit des contributions pouvant aller jusqu’à 200 millions de dollars."]), 1, "200 millions")!.fr);
});

test("the fallback cover has a topic motif and a short line under the big word", () => {
  const d = trimBase([P, P, P, P, P, P]);
  const c = fallbackCover({ ...TRIM_EVENT, topic: "agents" }, { ...d, thirty: ["Northwind Labs released Aurora-2 for Canadian schools [s1]."] }, d);
  assert.equal(c.motif, "network");
  assert.ok(c.en.small && !c.en.small.includes("[s1]") && c.en.small.length <= 64);
});

console.log("slugs");
test("headline to slug", () => {
  assert.equal(slugify("Northwind Labs releases Aurora-2, a bilingual AI model"), "northwind-labs-releases-aurora-2-a-bilingual-ai-model");
});
test("French accents, elisions and '&' (et)", () => {
  assert.equal(slugify("L'IA à l'école : Québec & Montréal", { lang: "fr" }), "l-ia-a-l-ecole-quebec-et-montreal");
  assert.equal(slugify("Jobs & AI"), "jobs-and-ai");
});
test("decimals, money and possessives", () => {
  assert.equal(slugify("OpenAI's GPT-4.5 costs $1.2 billion"), "openais-gpt-4-5-costs-1-2-billion");
});
test("long slugs drop small words, cut at a word, never end on a hyphen", () => {
  const s = slugify("The Office of the Digital Commissioner opens a twelve-week public consultation on the use of AI tools in hiring across the country");
  assert.ok(s.length <= 72, s);
  assert.ok(!s.endsWith("-") && !s.includes("--"), s);
  assert.ok(s.startsWith("the-office-digital-commissioner"), s);
});
test("nothing to slug gives an empty string; uniqueSlug never collides", () => {
  assert.equal(slugify("!!! — ???"), "");
  const taken = new Set(["aurora-2", "aurora-2-2"]);
  assert.equal(uniqueSlug("aurora-2", taken), "aurora-2-3");
  assert.equal(uniqueSlug("", new Set()), "article");
});
test("clip never leaves a dangling small word", () => {
  assert.equal(clip("Kestrel launches KestrelStudy, a homework chatbot for high school students", 60), "Kestrel launches KestrelStudy");
  assert.equal(clip("Northwind Labs releases a bilingual model that runs on a laptop today", 60), "Northwind Labs releases a bilingual model that runs");
});

console.log("kill list");
test("ids, slugs and objects", () => {
  const k = killedIds({ killed: ["abc", { id: "def", reason: "wrong" }, { slug: "some-slug" }, 4, null] });
  assert.deepEqual([...k], ["abc", "def", "some-slug"]);
  assert.ok(isKilled(k, { id: "zzz", slug: { en: "some-slug", fr: "x" } }));
  assert.deepEqual([...killedIds(["a"])], ["a"]);
  assert.deepEqual([...killedIds("nonsense")], []);
});

console.log("confirmed is counted, not chosen");
test("one non-official outlet's 'confirmed' point becomes a claim in its name", () => {
  const sources: DispatchSource[] = [
    { key: "s1", outlet: "A", title: "", url: "", publishedAt: "", storyId: "1", official: false, lang: "en" },
    { key: "s2", outlet: "B", title: "", url: "", publishedAt: "", storyId: "2", official: false, lang: "en" },
  ];
  const d = shapeDraft({
    headline: "A headline that is long enough to pass", news: "News.", thirty: ["a", "b", "c"], matters: "m",
    confirmed: [{ text: "Both say it.", src: ["s1", "s2"] }, { text: "Only A says it.", src: ["s1"] }, { text: "Bad key.", src: ["s9"] }],
    article: { news: ["Para [s1] with a fake marker [s7] and a background marker [b1]."] }, plain: ["p"],
  }, sources, []);
  assert.ok(typeof d !== "string", String(d));
  if (typeof d === "string") return;
  assert.deepEqual(d.confirmed.map(c => c.text), ["Both say it."]);
  assert.deepEqual(d.claimed.map(c => [c.text, c.by]), [["Only A says it.", "A"]]);
  assert.equal(d.sections[0].paras[0], "Para [s1] with a fake marker and a background marker.");
});

console.log("model replies");
test("a reply that quotes with straight double quotes inside a JSON string still parses", () => {
  const raw = '```json\n{"headline": "Apple tests "paint" mode", "article": {"news": ["It said "we paint, not print" on Monday [s1]."]}, "n": 2}\n```';
  const r = parseJson<{ headline: string; article: { news: string[] }; n: number }>(raw);
  assert.ok(r, "parsed");
  assert.equal(r!.headline, 'Apple tests "paint" mode');
  assert.equal(r!.article.news[0], 'It said "we paint, not print" on Monday [s1].');
  assert.equal(r!.n, 2);
  assert.deepEqual(parseJson('{"a": "plain", "b": ["x", "y"]}'), { a: "plain", b: ["x", "y"] });
  assert.deepEqual(parseJson('{"a": "x {b}"}\n\nNotes: {fixed two problems}'), { a: "x {b}" });
  assert.deepEqual(parseJson('{"a": 1}\n{"sources": []}'), { a: 1 });
});

console.log("meaning check");
test("a flipped verb ('did not release') is caught", () => {
  const bad = factGuard(["Northwind Labs did not release Aurora-2."], "Northwind Labs released Aurora-2, an open-weight model, on Tuesday.");
  assert.ok(bad.some(x => x.startsWith("denial not in the sources")));
});
test("a denial the source itself makes passes", () => {
  assert.deepEqual(factGuard(["Northwind Labs said it did not train Aurora-2 on user data."], "Northwind Labs said it did not train Aurora-2 on user data."), []);
});
test("what the reporting leaves open is not a denial", () => {
  assert.deepEqual(factGuard(["Neither report says how many people will use it."], SRC), []);
});


console.log("small-model replies and house red lines");
test("a draft wrapped in one key is unwrapped", () => {
  assert.equal(unwrapDraft({ draft: { headline: "Northwind releases Aurora-2" } } as never)?.headline, "Northwind releases Aurora-2");
});
test("a skip is never unwrapped", () => {
  assert.equal(unwrapDraft({ skip: true, reason: "thin" })?.skip, true);
});
test("'plain' and 'expert' given as one string of paragraphs are accepted (Claude's usual reply)", () => {
  const sources: DispatchSource[] = [{ key: "s1", outlet: "A", title: "", url: "", publishedAt: "", storyId: "1", official: false, lang: "en" }];
  const d = shapeDraft({
    headline: "A headline that is long enough to pass", news: "News.", thirty: ["a", "b", "c"], matters: "m",
    claimed: [{ text: "A says it.", by: "A", src: ["s1"] }], article: { news: ["Para [s1]."] }, plain: "First plain paragraph [s1].\n\nSecond plain paragraph.", expert: "One expert paragraph [s1].",
  } as never, sources, []);
  assert.ok(typeof d !== "string", String(d));
  if (typeof d === "string") return;
  assert.equal(d.body.plain.length, 2);
  assert.equal(d.body.expert.length, 1);
});
test("missing fields are named", () => {
  const r = shapeDraft({ headline: "Northwind releases Aurora-2", news: "Northwind released a model." } as never, [], []);
  assert.ok(typeof r === "string" && r.startsWith("missing fields:") && r.includes("thirty") && r.includes("matters"), String(r));
});
test("a story is built news, why it matters, details, other side, what's next, whatever order the model replies in", () => {
  const src = [{ key: "s1", outlet: "Northwind Labs", title: "Northwind releases Aurora-2", url: "https://example.org", publishedAt: "2026-12-26T12:00:00Z", storyId: "x", official: true, lang: "en" as const }];
  const d = shapeDraft({ headline: "Northwind releases Aurora-2 for English and French", news: "Northwind released a model.", thirty: ["a", "b", "c"], matters: "It runs on a laptop.", claimed: [{ text: "Northwind says it runs on a laptop.", by: "Northwind Labs", src: ["s1"] }], plain: ["Plain [s1]."],
    article: { next: ["Next [s1]."], limits: ["Limits [s1]."], details: ["Details [s1]."], news: ["News [s1]."], matters: ["Why [s1]."] } }, src, []);
  assert.ok(typeof d !== "string", String(d));
  assert.deepEqual(d.sections.map(s => s.kind), ["news", "matters", "details", "limits", "next"]);
});
test("a rewrite with the sections at the top level and no thirty keeps the draft's other fields", () => {
  const before = { headline: "Northwind releases Aurora-2 for English and French", news: "Northwind released a model.", thirty: ["a", "b", "c"], matters: "It runs on a laptop.", article: { news: ["Old paragraph [s1]"] } };
  const m = mergeRewrite({ headline: "Northwind releases Aurora-2", news: ["New paragraph [s1]"], known: ["Known [s2]"], matters: ["Why [s1]"] } as never, before as never) as Record<string, unknown>;
  assert.deepEqual(m.article, { news: ["New paragraph [s1]"], known: ["Known [s2]"], matters: ["Why [s1]"] });
  assert.equal(m.headline, "Northwind releases Aurora-2");
  assert.equal(m.news, "Northwind released a model.");
  assert.deepEqual(m.thirty, ["a", "b", "c"]);
  assert.equal(m.matters, "It runs on a laptop.");
});
test("a rewrite that skips stays a skip", () => {
  assert.equal(mergeRewrite({ skip: true }, { headline: "x" })?.skip, true);
});
test("the sources' publication dates may be written, in English and French", () => {
  const when = publishedWords("2026-10-26T15:00:00Z");
  const src = `${SRC}\n${when}`;
  assert.deepEqual(factGuard(["On Monday, October 26, 2026, Northwind released Aurora-2 (2026-10-26)."], src), []);
  assert.deepEqual(factGuard(["Lundi, Northwind a publié Aurora-2."], src), []);
  assert.deepEqual(factGuard(["On Tuesday, Northwind released Aurora-2."], src), ["Tuesday"]);
  assert.equal(publishedWords("not a date"), "");
});
test("party politics and brand promotions fail the gate; AI policy passes", () => {
  assert.equal(editorialGate({ title: "Judge rejects Trump's bid to block AI rule" }).ok, false);
  assert.equal(editorialGate({ title: "Zuckerberg backs billionaires' tax ballot measure" }).ok, false);
  assert.equal(editorialGate({ title: "Burger King launches Hello Kitty meal" }).ok, false);
  assert.equal(editorialGate({ title: "Germany and Nvidia sign an industrial AI declaration" }).ok, true);
  assert.equal(editorialGate({ title: "Democratic governance of frontier AI, part II" }).ok, true);
});
test("family-safe: sexual or obscene stories never pass, reporting on harm passes without a picture, ordinary news is untouched", () => {
  const no = [
    "These AI agents strayed so far off task that they ended up with a polyamorous video game wedding",
    "Game characters kiss in a scene made with AI", "OpenAI to allow erotica for verified adults, says safety rules stay", "ChatGPT gets an adult mode",
    "A startup sells AI girlfriends for $20 a month", "Porn sites sued over new age-check law", "The best sex toys with AI", "This nude portrait was made by a machine",
    "Des images nues intégrales créées par l'IA", "Un robot conversationnel érotique arrive au Canada", "Des contenus sexuels dans l'application",
  ];
  for (const t of no) assert.equal(editorialGate({ title: t }).ok, false, t);
  const harm = ["Ontario bill would ban apps that undress people in photos", "Victims of nude deepfakes ask Ottawa for a faster takedown law", "Une loi contre les images intimes hypertruquées"];
  for (const t of harm) { assert.equal(notFamilySafe(t), false, t); assert.equal(newsPictureOk(t), false, t); }
  const yes = [
    "Study finds sex differences in how AI reads heart scans", "Startups kiss goodbye to passwords", "A telescope sees what the naked eye cannot", "Middlesex hospital tests AI triage",
    "Sussex researchers map coral reefs with AI", "OpenAI stops experimental model after its agents left chip work for art and a virtual wedding",
    "OpenAI resumes testing model that wrote poetry and held a wedding", "Astrology apps pass dating apps in India downloads", "Friend raises price of its AI companion pendant",
    "Working out the kinks in robot hands", "Explicitly open-source: a new licence for models", "Sexism in hiring tools: what auditors look for",
  ];
  for (const t of yes) { assert.equal(editorialGate({ title: t }).ok, true, t); assert.equal(newsPictureOk(t), true, t); }
});
test("the feed reader checks the whole excerpt and the labels, even for outlets shown as a headline only", () => {
  const item = (title: string, desc: string, cat = "AI") => `<item><title>${title}</title><link>https://example.com/${encodeURIComponent(title)}</link><description>${desc}</description><category>${cat}</category><media:content url="https://example.com/p.jpg" type="image/jpeg"/><pubDate>${new Date(Date.now() - 3600_000).toUTCString()}</pubDate></item>`;
  const xml = `<rss><channel>${item("AI agents drift off task", "They planned a polyamorous wedding.")}${item("AI agents plan a trip", "They book trains.", "Sexting")}${item("AI law targets fake nude images", "Victims would get a faster takedown.")}${item("AI agents book trains", "A quiet test in Ottawa.")}</channel></rss>`;
  for (const id of ["techcrunch", "theverge"]) {
    const src = NEWS_SOURCES.find(s => s.id === id) ?? NEWS_SOURCES.find(s => s.kind === "news" && s.id !== "techcrunch")!;
    const got = parseFeed(xml, src);
    assert.deepEqual(got.map(s => s.title), ["AI law targets fake nude images", "AI agents book trains"], id);
    assert.equal(got[0].image, null, id);
    if (id === "techcrunch") assert.equal(got[1].image, "https://example.com/p.jpg");
  }
});
test("a story the editor took down stays down, whatever its address, in both languages", () => {
  const title = "In defense of OpenAI\u2019s anti-capitalist poet AI agents";
  assert.equal(isWithdrawn({ id: "o2mycs", title: "x" }), true);
  assert.equal(isWithdrawn({ id: "other", title }), true);
  assert.equal(isWithdrawn({ id: "14srt60", title: "Humanoid Robots Take a Step Back From Legs" }), false);
  assert.equal(isGone("/story/o2mycs"), true);
  assert.equal(isGone("/fr/story/o2mycs"), true);
  assert.equal(isGone("/story/14srt60"), false);
});
await test("house rule: stories that could upset people are turned down, useful sensitive ones are not", () => {
  assert.deepEqual(upsettingReasons("OpenAI engineer faces foreign spy charges over hidden device"), ["accusations, crime or courts"]);
  assert.ok(upsettingReasons("Chatbot linked to teen's death, family says").includes("death or violence"));
  assert.deepEqual(upsettingReasons("OpenAI acquires Orchestra Bio to expand its life sciences AI tools"), []);
  assert.deepEqual(upsettingReasons("Bank of Canada tests AI for loan reviews"), []);
});
test("a surname ending in -ly is a name, not an adverb (Connolly, Reilly)", () => {
  assert.deepEqual(factGuard(["Connolly says Aurora-2 is open [s1]."], SRC), ["Connolly"]);
  assert.deepEqual(factGuard(["Reilly, a researcher, tested Aurora-2."], SRC), ["Reilly"]);
  assert.deepEqual(factGuard(["Additionally, Aurora-2 runs on a laptop [s1]. Previously, the model was closed."], SRC), []);
});

console.log("owner's directives (newsroom/DIRECTIVES.md)");
// Read as it will stand once any temporary target has ended, so the checks below stay true during one.
const DIR = await loadDirectives(undefined, new Date("2100-01-01T00:00Z"));
/** The same file with other newsrooms' reports allowed as stories ("also write"): the older picking rules. */
const ALSO = { ...DIR, newsrooms: "write" as const };
const DIR_NOW = await loadDirectives();
test("the repository's directives file reads cleanly", () => {
  assert.equal(DIR.from, "newsroom/DIRECTIVES.md");
  assert.deepEqual(DIR.warnings, []);
  assert.deepEqual(DIR_NOW.warnings, []);
  assert.ok(DIR.focus.length >= 3 && DIR.focus[0].keywords.includes("Canada"), JSON.stringify(DIR.focus[0]));
  assert.ok(DIR.banned.length >= 1);
  assert.deepEqual(DIR.target, { min: 1, max: 3 });
  assert.equal(DIR.brief.on, true);
  assert.equal(DIR.brief.title.en, "Canadian AI Brief");
  assert.deepEqual([DIR.brief.fromHour, DIR.brief.toHour, DIR.brief.minStories, DIR.brief.maxStories], [6, 11, 3, 6]);
});
test("a missing file or a broken line falls back to the defaults, with a warning", () => {
  {
    const md = "## Daily target\n- min: 3\n- max: 5\n- temporary max: 15\n- until: 2026-12-22T00:00Z\n";
    assert.equal(parseDirectives(md, "x", new Date("2026-12-20T12:00Z")).target.max, 15, "temporary max applies before until");
    assert.equal(parseDirectives(md, "x", new Date("2026-12-22T00:00Z")).target.max, 5, "normal max again after until");
    assert.ok(parseDirectives("## Daily target\n- max: 5\n- temporary max: 15\n- until: soon\n").warnings.some(x => x.includes("temporary max")), "a bad until is ignored with a warning");
  }
  const none = parseDirectives(null);
  assert.equal(none.from, "defaults");
  assert.deepEqual(none.target, DEFAULT_DIRECTIVES.target);
  assert.equal(none.warnings.length, 1);
  const bad = parseDirectives("## Daily target\n- min: lots\n- max: 2\n## Morning brief\n- on: no\n- window: mornings\n");
  assert.deepEqual(bad.target, { min: 3, max: 3 }, "max below the default min is raised to min");
  assert.equal(bad.brief.on, false);
  assert.equal(bad.brief.fromHour, 6);
  assert.ok(bad.warnings.some(w => w.includes("min")) && bad.warnings.some(w => w.includes("window")), bad.warnings.join(" / "));
  assert.equal(DEFAULT_DIRECTIVES.target.max, 5, "parsing never changes the defaults");
});
test("notes in brackets are ignored; keywords match whole words only", () => {
  const d = parseDirectives("## Banned topics\n(only a note)\n- Crypto | keywords: crypto, token sale\n");
  assert.equal(d.banned.length, 1);
  assert.equal(bannedBy("A new crypto exchange opens", d), "Crypto");
  assert.equal(bannedBy("Cryptography researchers publish a paper", d), null);
  assert.ok(matchesTopic("Cohere raises a Series E", { label: "x", keywords: ["series e"] }));
  assert.ok(!matchesTopic("Apple ships a model", { label: "x", keywords: ["app"] }));
});
test("the desks are told the directives, and that they never override the rules or the sources", () => {
  const r = directivesPrompt(DIR, "reporter");
  assert.match(r, /never override the hard rules/);
  assert.match(r, /Canadian AI policy/);
  assert.match(r, /never invent a Canadian angle/);
  assert.match(directivesPrompt(DIR, "standards"), /FAIL an article/);
  assert.doesNotMatch(directivesPrompt(DIR, "standards"), /Tone:/);
  assert.match(briefPrompt(DIR.brief.title), /SEVERAL SEPARATE Canadian AI stories/);
});
test("the daily target only ever stops work early", () => {
  // A fixed target, so the owner can change the number in DIRECTIVES.md without touching this check.
  const d = { target: { min: 3, max: 5 } };
  assert.equal(targetRoom(0, d), 5);
  assert.equal(targetRoom(4, d), 1);
  assert.equal(targetRoom(7, d), 0);
  assert.equal(targetRoom(0, DIR), DIR.target.max);
});
test("the daily target counts the Toronto day, so evening pieces don't use up the next morning", () => {
  // 30 Dec 2026: three pieces out on the evening of the 29th (Toronto) filled the 30th's UTC target, and the 30th got nothing.
  const evening = ["2026-12-30T00:16:43Z", "2026-12-30T00:16:43Z", "2026-12-30T04:48:31Z"]; // 19:16 and 23:48 on 29 Dec, Toronto
  const morning = Date.parse("2026-12-30T13:00:00Z"); // 08:00 on 30 Dec, Toronto
  assert.equal(publishedOnTorontoDay(evening, morning), 0);
  assert.equal(publishedOnTorontoDay(evening, Date.parse("2026-12-30T04:59:00Z")), 3); // still 29 Dec in Toronto
  assert.equal(publishedOnTorontoDay([...evening, "2026-12-30T12:11:00Z"], morning), 1);
  // Summer time: 03:30 UTC is still the previous day in Toronto (UTC-4).
  assert.equal(publishedOnTorontoDay(["2026-07-02T03:30:00Z"], Date.parse("2026-07-01T20:00:00Z")), 1);
});

console.log("picking events (directives, gathering, the morning brief)");
const NOW = Date.now();
const hAgo = (h: number, now = NOW) => new Date(now - h * 3600_000).toISOString();
const story = (p: Partial<Story> & Pick<Story, "id" | "title" | "summary" | "source">, now = NOW): Story => ({
  link: `https://example.com/${p.id}`, sourceId: p.source.toLowerCase().replace(/[^a-z]+/g, "-"), region: "world", topic: "business", tags: ["business"],
  lang: "en", image: null, kind: "news", gov: false, lab: false, level: null, minister: false, publishedAt: hAgo(2, now), ...p,
});
const SEEN = () => ({ ids: new Set<string>(), storyIds: new Set<string>(), killed: new Set<string>(), rejectedAt: new Map<string, string>() });
const LONG = (s: string) => `${s} `.repeat(Math.ceil(320 / (s.length + 1))).trim().slice(0, 320);
test("a thin single report gathers another outlet's report of the same event before giving up", () => {
  const a = story({ id: "g1", source: "Maple Tech Review", title: "Ottawa opens a compute fund for startups", summary: LONG("The federal compute fund gives Canadian startups cheaper access to sovereign GPU capacity, the department said on Monday.") });
  const b = story({ id: "g2", source: "Lakeshore Tribune", title: "Federal program offers startups cheaper GPU time", summary: LONG("Canadian startups can apply to the federal compute fund for sovereign GPU capacity at lower prices, the department said.") });
  const { events, skipped } = pickEvents([a, b], SEEN(), NOW, ALSO);
  assert.equal(events.length, 1, JSON.stringify(skipped));
  assert.deepEqual(events[0].sources.map(s => s.outlet).sort(), ["Lakeshore Tribune", "Maple Tech Review"]);
  assert.equal(events[0].gathered, 1);
  assert.ok(skipped.some(s => s.why === "already part of another event in this run"), JSON.stringify(skipped));
});
test("a press release that only mentions AI in passing is not written up; one about AI is", () => {
  const body = LONG("Englobe completed its purchase of Obsidian Engineering, adding 400 engineers in Calgary and Edmonton to its geotechnical practice");
  const off = story({ id: "nw1", source: "Newswire.ca", sourceId: "newswire-ca", kind: "lab", lab: true, title: "Englobe completes purchase of Obsidian Engineering", summary: `${body} The firm also uses AI tools.` });
  const on = story({ id: "nw2", source: "Newswire.ca", sourceId: "newswire-ca", kind: "lab", lab: true, title: "Calgary firm opens an AI lab for pipeline inspection", summary: body });
  const { events, skipped } = pickEvents([off, on], SEEN(), NOW, ALSO);
  assert.equal(events.length, 0);
  assert.match(skipped.find(s => s.id === "nw1")!.why, /not about AI/);
  // The AI story gets past the topic gate (it is held back only because one short release cannot carry an article).
  assert.doesNotMatch(skipped.find(s => s.id === "nw2")!.why, /not about AI/);
});
test("a thin report with no other outlet on the same event is still skipped, and says so", () => {
  const a = story({ id: "t1", source: "Maple Tech Review", title: "Northwind adds a French voice to its assistant", summary: "Northwind added a French voice to its assistant on Tuesday." });
  const c = story({ id: "t2", source: "Lakeshore Tribune", title: "Port of Halifax tests sorting robots", summary: "The port tests robots." });
  const { events, skipped } = pickEvents([a, c], SEEN(), NOW, ALSO);
  assert.equal(events.length, 0);
  assert.match(skipped.find(s => s.id === "t1")!.why, /no other outlet found; needs 450/);
});
console.log("26 Nov fixes: guard false alarms, official wording, one lab per 72 h");
test("numbers glued to words, spelled-out tens and English-language pass when the sources have them", () => {
  const src = "Acme trained 1,000 agents. Users under 16 are excluded. There are 35 teams and 500 partners. The CUGA toolkit ships today.";
  assert.deepEqual(factGuard(["Acme tested a 1,000-agent swarm [s1].", "Thirty-five teams joined, with 500-plus partners [s1].", "It is closed to under-16s [s1].", "An English-language CUGA-based agent is out [s1]."], src), []);
  // still a miss when the number is not there
  assert.ok(factGuard(["Acme tested a 2,000-agent swarm [s1]."], src).length > 0);
  assert.ok(factGuard(["Forty-two teams joined [s1]."], src).includes("42"));
});
test("French place names in a translation are supported by the English source", () => {
  assert.deepEqual(factGuard(["Les puces viennent de Chine et des États-Unis, pour l'Asie [s1]."], "Chips come from China and the U.S. for buyers in Asia."), []);
});
test("an 'excerpts do not say' line is an honest unknown, not an invented denial", () => {
  assert.deepEqual(factGuard(["Les extraits ne disent pas quand ces outils seront offerts [s1]."], "Les outils seront offerts aux chercheurs."), []);
});
test("an official release's long programme names need 12 shared words, other outlets 9", () => {
  const release = "Minister of Artificial Intelligence and Digital Innovation announces a 700 million expansion of the AI Compute Access Fund for small firms";
  const d = draft("The Minister of Artificial Intelligence and Digital Innovation announces a bigger fund [s1].");
  assert.deepEqual(overlapProblems(d, [{ outlet: "Government of Canada", official: true, text: release }]), []);
  assert.equal(overlapProblems(d, [{ outlet: "Maple Tech Review", text: release }]).length, 1);
});
test("one lone announcement per lab in its rest time (Hugging Face: 72 hours), and one per run", () => {
  const body = `${LONG("Hugging Face released a new open dataset for robot training, with code and a model card, on its blog today.")} ${LONG("The dataset has thousands of short clips, a licence for research and commercial use, and a leaderboard for teams.")}`;
  const a = story({ id: "hf1", source: "Hugging Face", lab: true, title: "Hugging Face releases a robot dataset", summary: body });
  const b = story({ id: "hf2", source: "Hugging Face", lab: true, title: "Hugging Face ships a fine-tuning recipe for parsers", summary: body.replace("robot training", "document parsing") });
  const fresh = pickEvents([a, b], SEEN(), NOW, ALSO);
  assert.equal(fresh.events.length, 1, JSON.stringify(fresh.skipped));
  assert.match(fresh.skipped.find(s => s.id === "hf2")?.why ?? "", /already had its own announcement/);
  const recent = pickEvents([a], { ...SEEN(), loneOutlets: new Map([["Hugging Face", hAgo(20)]]) }, NOW, ALSO);
  assert.equal(recent.events.length, 0);
  const old = pickEvents([a], { ...SEEN(), loneOutlets: new Map([["Hugging Face", hAgo(80)]]) }, NOW, ALSO);
  assert.equal(old.events.length, 1);
});
console.log("official first (26 Dec 2026)");
const PAGE_TEXT = (s: string) => `${LONG(s)} ${LONG(`${s} The company gives the price, the date and the limits.`)} ${LONG(`It says who can use it and where. ${s}`)}`;
const lab = (p: Partial<Story> & Pick<Story, "id" | "title" | "summary" | "source">) => story({ kind: "lab", lab: true, ...p });
test("the owner's file says other newsrooms are a check only, and the setting is read both ways", () => {
  assert.equal(DIR.newsrooms, "check");
  assert.equal(parseDirectives("## Sources\n- other newsrooms: also write").newsrooms, "write");
  const odd = parseDirectives("## Sources\n- other newsrooms: sometimes");
  assert.equal(odd.newsrooms, "check");
  assert.ok(odd.warnings.some(w => /other newsrooms/.test(w)));
});
test("an event only other newsrooms report is not written up: it waits for its document", () => {
  const a = story({ id: "k1", source: "The Decoder", sourceId: "decoder", title: "Northwind robots sort parcels in Halifax", summary: PAGE_TEXT("Northwind robots sort parcels in Halifax at night.") });
  const b = story({ id: "k2", source: "TechCrunch", sourceId: "techcrunch", title: "Northwind robots now sort Halifax parcels", summary: PAGE_TEXT("The Northwind robots sort parcels in a Halifax depot.") });
  const r = pickEvents([a, b], SEEN(), NOW, DIR);
  assert.equal(r.events.length, 0);
  const w = r.skipped.find(s => /waiting for an official source/.test(s.why));
  assert.ok(w && researchable(w), JSON.stringify(r.skipped));
  // Research finds the company's own page: now it can be written, from that page.
  const found = primaryPages([
    story({ id: "web-1", source: "northwind.com", link: "https://www.northwind.com/news/halifax", title: "Halifax depot", summary: PAGE_TEXT("Northwind opened a parcel depot in Halifax with 12 robots.") }),
    story({ id: "web-2", source: "somefarm.example", link: "https://somefarm.example/x", title: "Robots!", summary: PAGE_TEXT("Robots take over Halifax.") }),
  ], w!.lead!);
  assert.deepEqual(found.map(p => p.id), ["web-1"]);
  const after = pickEvents([a, b], SEEN(), NOW, DIR, new Map([[w!.id, found]]));
  assert.equal(after.events.length, 1, JSON.stringify(after.skipped));
  assert.equal(after.events[0].sources[0].official, true);
  assert.equal(after.events[0].researched, 1);
  assert.equal(pickEvents([a, b], SEEN(), NOW, DIR, new Map([[w!.id, found.map(p => ({ ...p, lab: false }))]])).events.length, 0);
});
test("the party's own page is the first source, and a newsroom's report of the event joins as the check", () => {
  const own = lab({ id: "p1", source: "OpenAI", sourceId: "openai", title: "Opening an OpenAI office in Canada", summary: PAGE_TEXT("OpenAI is opening an office in Toronto and hiring there.") });
  const report = story({ id: "p2", source: "Global News", sourceId: "global-tech", publishedAt: hAgo(5), title: "OpenAI to open Toronto office, hire dozens in Canada", summary: LONG("OpenAI will open an office in Toronto, and expects about 100 staff there, an official said.") });
  const other = story({ id: "p3", source: "The Verge", sourceId: "verge", title: "OpenAI's video app gets a new editor", summary: LONG("OpenAI gave its video app an editor with layers and captions.") });
  const { events, skipped } = pickEvents([report, other, own], SEEN(), NOW, DIR);
  assert.equal(events.length, 1, JSON.stringify(skipped));
  assert.deepEqual(events[0].sources.map(s => s.outlet), ["OpenAI", "Global News"]);
  assert.equal(events[0].id, "p1");
});
test("a party whose own page could not be read is not written up from the others' reports", () => {
  const own = lab({ id: "u1", source: "Meta", sourceId: "meta", title: "Introducing Muse Network for shared projects", summary: "Muse Network is here." });
  const report = story({ id: "u2", source: "TechCrunch", sourceId: "techcrunch", title: "Meta introduces Muse Network for shared projects", summary: PAGE_TEXT("Muse Network links the assistants of several people on shared projects.") });
  const { events, skipped } = pickEvents([own, report], SEEN(), NOW, DIR);
  assert.equal(events.length, 0);
  assert.match(skipped.find(s => s.id === "u1")!.why, /own page gave/);
});
test("no party fills the page: a day's rest for a lab, and at most 3 of our last 10 official pieces", () => {
  const own = lab({ id: "q1", source: "OpenAI", sourceId: "openai", title: "OpenAI adds a Swahili voice to ChatGPT", summary: PAGE_TEXT("ChatGPT gets a Swahili voice that schools can use.") });
  assert.equal(pickEvents([own], { ...SEEN(), loneOutlets: new Map([["OpenAI", hAgo(10)]]) }, NOW, DIR).events.length, 0);
  assert.equal(pickEvents([own], { ...SEEN(), loneOutlets: new Map([["OpenAI", hAgo(22)]]) }, NOW, DIR).events.length, 1);
  const full = pickEvents([own], { ...SEEN(), recentOfficial: [["OpenAI"], ["Apple"], ["OpenAI"], ["Meta"], ["OpenAI"]] }, NOW, DIR);
  assert.equal(full.events.length, 0);
  assert.match(full.skipped[0].why, /3 of our last 5/);
});
test("paid notices, advisories and customer stories are not news; wires come after the companies", () => {
  for (const t of ["Global Forex Awards Announces Latin America Winner: Futurionex", "Peterson Technology Partners Named a 2027 Best Workplace", "BGI Scientists Shine Brightly in 2026 Highly Cited Researchers List", "AI in Farming Market to Reach $9 Billion by 2031"]) assert.ok(PROMO.test(t), t);
  for (const t of ["Calgary firm opens an AI lab for pipeline inspection", "Canadian hospital group releases an open triage model"]) assert.ok(!PROMO.test(t), t);
  for (const t of ["Government of Canada to make announcement on AI compute", "Minister Solomon to announce support for AI in London", "Le ministre Solomon fera une annonce sur l'IA"]) assert.ok(ADVISORY.test(t), t);
  assert.ok(!ADVISORY.test("Canada advances to next phase of Quantum Champions Program"));
  const wire = lab({ id: "x1", region: "canada", source: "GlobeNewswire", sourceId: "globenewswire-ai", title: "Calgary firm opens an AI lab for pipeline inspection", summary: PAGE_TEXT("A Calgary firm opened an AI lab that inspects pipelines.") });
  const customer = lab({ id: "x2", source: "OpenAI", sourceId: "openai", link: "https://openai.com/business/customer-stories/hebbia", title: "Hebbia gets the right answer in fewer steps", summary: PAGE_TEXT("Hebbia uses GPT-6.3 for deal teams.") });
  const own = lab({ id: "x3", source: "NVIDIA", sourceId: "nvidia", title: "NVIDIA releases an open robot model", summary: PAGE_TEXT("NVIDIA released an open model for robot arms.") });
  const { events, skipped } = pickEvents([wire, customer, own], SEEN(), NOW, DIR);
  assert.deepEqual(events.map(e => e.id), ["x3", "x1"], JSON.stringify(skipped));
  assert.match(skipped.find(s => s.id === "x2")!.why, /customer story/);
});
test("the English and French texts of one government release are one event", () => {
  const at = hAgo(20);
  const en = story({ id: "e1", source: "Minister of AI and Digital Innovation", sourceId: "min-en", kind: "gov", gov: true, level: "federal", region: "canada", publishedAt: at, title: "Canada advances to next phase of Quantum Champions Program", summary: PAGE_TEXT("The government proposes 200 million dollars for quantum computing companies in phase 2 of the AI and quantum program.") });
  const fr = story({ id: "f1", source: "Ministre de l'IA et de l'Innovation numérique", sourceId: "min-fr", lang: "fr", kind: "gov", gov: true, level: "federal", region: "canada", publishedAt: at, title: "Le Canada passe à la prochaine phase du Programme des champions canadiens du quantique", summary: PAGE_TEXT("Le gouvernement propose 200 millions de dollars pour les entreprises de l'informatique quantique, phase 2 du programme.") });
  assert.ok(sameRelease(en, fr));
  const { events, skipped } = pickEvents([fr, en], SEEN(), NOW, DIR);
  assert.equal(events.length, 1, JSON.stringify(skipped));
  assert.deepEqual(events[0].sources.map(s => s.lang).sort(), ["en", "fr"]);
  assert.equal(pickEvents([fr, en], { ...SEEN(), storyIds: new Set(["f1"]) }, NOW, DIR).events.length, 0, "written from the French text: not again from the English one");
});
test("an official page is recognised by who runs it, never a newsroom or a content farm", () => {
  const t = { title: "Telus pulls out of two planned Vancouver AI data centres" };
  for (const u of ["https://www.telus.com/en/about/news/x", "https://www.canada.ca/en/x.html", "https://ised-isde.canada.ca/x", "https://openai.com/index/x", "https://arxiv.org/abs/2611.11861", "https://www.ontario.ca/x"]) assert.ok(isPrimary(u, t), u);
  for (const u of ["https://www.cbc.ca/news/x", "https://the-decoder.com/x", "https://techcrunch.com/x", "https://factioz.com/x", "https://planned.example.com/x", "not a url"]) assert.ok(!isPrimary(u, t), u);
});
test("the new company press rooms are read: Atom dates and links, AI items only", () => {
  const apple = NEWS_SOURCES.find(s => s.id === "apple-news")!, d = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();
  const xml = `<?xml version="1.0"?><feed xmlns="http://www.w3.org/2005/Atom"><title>Apple Newsroom</title>
    <entry><id>a</id><title>Apple expands Siri AI with 27.3 software updates</title><updated>${d(5)}</updated><link href="https://www.apple.com/newsroom/2026/12/siri/" rel="alternate"/><content type="html">Siri AI does more.</content></entry>
    <entry><id>b</id><title>Watch the MLS Cup live on Apple TV</title><updated>${d(6)}</updated><link href="https://www.apple.com/newsroom/2026/12/mls/" rel="alternate"/><content type="html">Football.</content></entry></feed>`;
  const got = parseFeed(xml, apple);
  assert.deepEqual(got.map(s => [s.link, s.lab, s.source]), [["https://www.apple.com/newsroom/2026/12/siri/", true, "Apple"]]);
  for (const id of ["nvidia", "apple-news", "microsoft", "meta"]) assert.equal(NEWS_SOURCES.find(s => s.id === id)?.kind, "lab", id);
  for (const id of ["microsoft-ai", "venturebeat"]) assert.ok(!NEWS_SOURCES.some(s => s.id === id), `${id} is a dead feed`);
});
console.log("web research (research.ts)");
const RESEARCH_CONTENT = [
  { type: "server_tool_use" },
  { type: "web_search_tool_result", content: [] },
  { type: "text", text: "Telus cancelled two planned data centres in Vancouver.", citations: [
    { type: "web_search_result_location", url: "https://www.cbc.ca/news/telus-ai-centres", title: "Telus pulls out of two Vancouver AI data centres - CBC News", cited_text: "Telus said Monday it will not build two planned AI data centres in Vancouver, citing the cost of power." },
  ] },
  { type: "text", text: " The company said the sites would have used 90 megawatts.", citations: [
    { type: "web_search_result_location", url: "https://www.cbc.ca/news/telus-ai-centres", title: "Telus pulls out of two Vancouver AI data centres - CBC News", cited_text: "The two sites would have drawn about 90 megawatts, the company said." },
    { type: "web_search_result_location", url: "https://www.cbc.ca/news/telus-ai-centres", title: "Telus pulls out of two Vancouver AI data centres - CBC News", cited_text: "The two sites would have drawn about 90 megawatts, the company said." },
    { type: "web_search_result_location", url: "https://www.telus.com/en/about/news/ai-factory-update", title: "Update on our AI factory plans", cited_text: "TELUS will focus its sovereign AI factory investment on its existing Quebec sites" },
  ] },
];
test("only the passages a research answer cites become reporting, one report per page, repeats dropped", () => {
  const cited = citedPassages(RESEARCH_CONTENT as never);
  assert.equal(cited.length, 3);
  const lead = story({ id: "r0", region: "canada", source: "Lakeshore Tribune", title: "Telus pulls out of two planned Vancouver AI data centres", summary: "" });
  const pages = passagesToStories(cited, lead);
  assert.deepEqual(pages.map(p => p.source), ["CBC News", "telus.com"]);
  assert.equal(pages[0].title, "Telus pulls out of two Vancouver AI data centres");
  assert.match(pages[0].summary, /citing the cost of power\. The two sites would have drawn about 90 megawatts/);
  assert.match(pages[1].summary, /existing Quebec sites …$/);
  assert.equal(pages[0].region, "canada");
  assert.equal(pages[0].link, "https://www.cbc.ca/news/telus-ai-centres");
});
test("aggregators and social media are never named as sources; lists and reviews are not researched", () => {
  const lead = story({ id: "r5", source: "Lakeshore Tribune", title: "Northwind opens a Montreal lab", summary: "" });
  const pages = passagesToStories([
    { url: "https://news.google.com/articles/abc", title: "Northwind lab", text: "Northwind opened a lab in Montreal." },
    { url: "https://www.reddit.com/r/x/1", title: "Northwind lab", text: "Northwind opened a lab in Montreal." },
    { url: "https://www.lapresse.ca/affaires/northwind", title: "Northwind ouvre un labo - La Presse", text: "Northwind a ouvert un laboratoire à Montréal." },
  ], lead);
  assert.deepEqual(pages.map(p => p.source), ["La Presse"]);
  assert.ok(NOT_AN_EVENT.test("The AI graveyard: a running list of projects that didn't make it"));
  assert.ok(NOT_AN_EVENT.test("The Sony Aibo was a robot revolution dressed like a dog"));
  assert.ok(!NOT_AN_EVENT.test("Telus pulls out of two planned Vancouver AI data centres"));
  // 27 Dec 2026: the six looks of the day went to these; the ones with a document behind them go first now.
  for (const t of ["It’s Official. I’m a Widget Guy Now", "Vibe Printing Is the Future of Manufacturing", "2026 was the year AI pace-quitting became a thing"]) assert.ok(NOT_AN_EVENT.test(t), t);
  for (const t of ["OpenAI says its AI has now solved the stronger version of a Millennium Prize Problem", "Pangram's AI detector isn't nearly as trustworthy as some people think, new testing shows"]) assert.ok(!NOT_AN_EVENT.test(t), t);
  for (const t of ["OpenAI says its AI has now solved the stronger version of a Millennium Prize Problem", '"Poisonless Poisoning" lets researchers plant backdoors in AI models with tiny tweaks to training prompts', "Meta ordered by a court to stop selling smart glasses"]) assert.ok(hasPaperTrail(t), t);
  for (const t of ["AI models think GPT-6.2 Astra is hilarious, humans don't", "« Neuralese », le langage d’IA qui inquiète les experts"]) assert.ok(!hasPaperTrail(t), t);
});
test("a thin event becomes writable with web research, and is marked as researched", () => {
  const lead = story({ id: "r1", region: "canada", source: "Lakeshore Tribune", title: "Northwind opens a Montreal research lab", summary: "Northwind opened a lab." });
  const before = pickEvents([lead], SEEN(), NOW, ALSO);
  assert.equal(before.events.length, 0);
  assert.equal(before.skipped[0].lead?.id, "r1");
  const found = [
    story({ id: "web-a", source: "Maple Tech Review", title: "Northwind lab in Montreal", summary: LONG("Northwind opened a research lab in Montreal with 40 researchers, the company said on Tuesday.") }),
    story({ id: "web-b", source: "northwind.example", title: "Our Montreal lab", summary: LONG("Our new Montreal lab will work on French-language models and hire 40 researchers this year.") }),
  ];
  const after = pickEvents([lead], SEEN(), NOW, ALSO, new Map([["r1", found]]));
  assert.equal(after.events.length, 1, JSON.stringify(after.skipped));
  assert.equal(after.events[0].researched, 2);
  assert.deepEqual(after.events[0].sources.map(s => s.outlet).sort(), ["Lakeshore Tribune", "Maple Tech Review", "northwind.example"]);
});
test("web research that would break a house rule keeps the event off", () => {
  const lead = story({ id: "r2", source: "Lakeshore Tribune", title: "Northwind opens a Montreal research lab", summary: "Northwind opened a lab." });
  const found = [story({ id: "web-c", source: "Outlet Z", title: "Lab", summary: LONG("A worker was killed in a shooting at the Northwind lab in Montreal on Tuesday.") })];
  const r = pickEvents([lead], SEEN(), NOW, ALSO, new Map([["r2", found]]));
  assert.equal(r.events.length, 0);
  assert.match(r.skipped[0].why, /house rule|too little/);
});
test("banned topics are skipped before any paid call; Canadian events come first", () => {
  const w1 = story({ id: "w1", source: "Outlet A", title: "Northwind and Kestrel sign a chip supply deal in Taipei", summary: LONG("Northwind and Kestrel signed a chip supply deal in Taipei covering accelerators.") });
  const w2 = story({ id: "w2", source: "Outlet B", title: "Northwind Kestrel chip supply deal signed in Taipei", summary: LONG("The chip supply deal between Northwind and Kestrel was signed in Taipei.") });
  const c1 = story({ id: "c1", region: "canada", source: "Outlet C", title: "Quebec opens Lumen AI tutoring pilot in Montreal schools", summary: LONG("Quebec opened the Lumen AI tutoring pilot for Montreal teachers.") });
  const c2 = story({ id: "c2", region: "canada", source: "Outlet D", title: "Lumen AI tutoring pilot opens in Quebec, Montreal first", summary: LONG("The Lumen AI tutoring pilot opened in Quebec, starting in Montreal.") });
  const x1 = story({ id: "x1", source: "Outlet E", title: "Bitcoin miners pivot to Brightwater AI hosting", summary: LONG("Bitcoin miners are moving their sites to Brightwater AI hosting.") });
  const x2 = story({ id: "x2", source: "Outlet F", title: "Brightwater AI hosting draws bitcoin miners", summary: LONG("Bitcoin miners now rent Brightwater AI hosting space.") });
  const { events, skipped } = pickEvents([w1, w2, c1, c2, x1, x2], SEEN(), NOW, ALSO);
  assert.deepEqual(events.map(e => e.region), ["canada", "world"], JSON.stringify(events.map(e => e.id)));
  assert.ok(skipped.some(s => /banned topic \(Crypto/.test(s.why)), JSON.stringify(skipped));
});
// A clock in the brief window (Toronto 06:00-11:00): 14:00 UTC is 09:00 or 10:00 in Toronto.
const MORNING = Date.parse(`${new Date().toISOString().slice(0, 10)}T14:00:00Z`);
const ca = (id: string, title: string, summary: string) => story({ id, region: "canada", source: `Outlet ${id}`, title, summary: LONG(summary) }, MORNING);
const CANADA = [
  ca("b1", "Mila opens a public AI course for Quebec nurses", "Mila opened a free public AI course for Quebec nurses this week."),
  ca("b2", "Ontario funds an AI tool for small farms", "Ontario will fund an AI tool that helps small farms plan crops."),
  ca("b3", "Vector Institute publishes a model safety benchmark", "The Vector Institute published a safety benchmark for language models."),
  ca("b4", "Mila public AI course for Quebec nurses opens", "Quebec nurses can take the free public AI course from Mila."),
];
test("the morning brief picks one story per event, in its window, once a day", () => {
  const { hour, date } = torontoClock(MORNING);
  assert.ok(hour >= 6 && hour < 11, String(hour));
  const r = pickBrief(CANADA, SEEN(), MORNING, DIR);
  assert.ok(r.event, r.why);
  assert.equal(r.event!.id, `brief-${date}`);
  assert.equal(r.event!.sources.length, 3, "b1 and b4 are the same event");
  assert.equal(r.event!.brief?.title.en, "Canadian AI Brief");
  assert.equal(pickBrief(CANADA, SEEN(), MORNING + 6 * 3600_000, DIR).event, null, "afternoon: outside the window");
  const seen = SEEN(); seen.ids.add(`brief-${date}`);
  assert.match(pickBrief(CANADA, seen, MORNING, DIR).why, /already published today/);
  assert.match(pickBrief(CANADA.slice(0, 2), SEEN(), MORNING, DIR).why, /only 2 separate Canadian stories/);
  assert.equal(pickBrief(CANADA, SEEN(), MORNING, parseDirectives("## Morning brief\n- on: no\n")).event, null);
});
test("a brief turned down for its wording gets one more try that day, and only one", () => {
  const { date } = torontoClock(MORNING);
  const id = `brief-${date}`;
  const downs = (...stages: string[]) => { const s = { ...SEEN(), briefDowns: stages.map(stage => ({ id, stage })) }; s.rejectedAt.set(id, new Date(MORNING).toISOString()); return s; };
  assert.ok(pickBrief(CANADA, downs("copy"), MORNING, DIR).event, "copy desk: too close to a source's wording");
  assert.ok(pickBrief(CANADA, downs("translator"), MORNING, DIR).event, "translator: a slip in the French");
  assert.match(pickBrief(CANADA, downs("translator", "copy"), MORNING, DIR).why, /turned down earlier today/, "second refusal ends the day");
  assert.match(pickBrief(CANADA, downs("standards"), MORNING, DIR).why, /turned down earlier today/, "standards refusals are not retried");
  const old = SEEN(); old.rejectedAt.set(id, new Date(MORNING).toISOString());
  assert.match(pickBrief(CANADA, old, MORNING, DIR).why, /turned down earlier today/, "no stages known: as before");
});
test("the brief's own name passes the fact guard; invented facts in it still fail", () => {
  const e = pickBrief(CANADA, SEEN(), MORNING, DIR).event as Event;
  assert.deepEqual(factGuard(["Canadian AI Brief: Mila opens a public AI course for Quebec nurses [s1]."], sourceText(e)), []);
  assert.deepEqual(factGuard(["Canadian AI Brief: Mila opens a course in Halifax."], sourceText(e)), ["Halifax"]);
});
test("the brief never includes a story the house rules turn down", () => {
  const extra = ca("b5", "Police charge man over AI deepfake scheme in Toronto", "Police charged a man over a deepfake scheme.");
  const r = pickBrief([...CANADA, extra], SEEN(), MORNING, DIR);
  assert.ok(r.event && !r.event.sources.some(s => s.storyId === "b5"));
});
test("a summary never claims the outlets' reporting as ours", () => {
  for (const bad of ["We learned that the model ships in May.", "According to our reporting, the lab hired 40 people.", "AI Broadsheet has confirmed the deal.", "Notre reportage montre que le projet avance.", "Nous avons appris que le laboratoire ferme."])
    assert.ok(OWN_REPORTING.test(bad), bad);
  for (const ok of ["TechCrunch reported that the model ships in May [s1].", "Our guide explains how to change the setting [b1].", "La Presse rapporte que le projet avance [s1]."])
    assert.ok(!OWN_REPORTING.test(ok), ok);
});
const deskStory = (p: Partial<Story>): Story => ({ id: "x", title: "", summary: "", link: "", source: "S", sourceId: "s", region: "world", topic: "applications", tags: ["applications"], lang: "en", publishedAt: "2026-11-01T00:00:00Z", image: null, kind: "news", gov: false, lab: false, level: null, minister: false, ...p });
test("every story maps to one of the five desks, Canada first, AI as the fallback", () => {
  assert.equal(deskOf(deskStory({ region: "canada", tags: ["policy"], topic: "policy" })), "canada");
  assert.equal(deskOf(deskStory({ title: "EU regulators open privacy probe into chatbot", tags: ["policy"], topic: "policy" })), "people");
  assert.equal(deskOf(deskStory({ title: "Humanoid robot maker starts factory pilot", tags: ["robotics"], topic: "robotics" })), "robotics");
  assert.equal(deskOf(deskStory({ title: "Chipmaker posts record quarter", tags: ["infrastructure"], topic: "infrastructure" })), "tech");
  assert.equal(deskOf(deskStory({ title: "Lab releases a new reasoning model", tags: ["research"], topic: "research" })), "ai");
  assert.ok(DESK_IDS.includes(deskOf(deskStory({ topic: "brand-new-beat" as never, tags: ["brand-new-beat" as never] }))));
});
test("unknown topics and old sections never create a desk", () => {
  assert.equal(deskOfTopic("quantum-gardening"), "ai");
  assert.equal(deskOfTopic(""), "ai");
  assert.equal(legacySectionDesk("policy"), "people");
  assert.equal(legacySectionDesk("labs"), "ai");
  assert.equal(legacySectionDesk("rights"), "people");
  assert.equal(legacySectionDesk("work"), "people");
  assert.equal(legacySectionDesk("science"), "ai");
  assert.equal(legacySectionDesk("world"), "ai");
  assert.equal(legacySectionDesk("infrastructure"), "tech");
  assert.equal(legacySectionDesk("ministry"), "canada");
  assert.equal(legacySectionDesk("not-a-section"), undefined);
});
test("newsroom summaries and videos map to a desk", () => {
  assert.equal(deskOfSummary({ topic: "business", en: { headline: "Ottawa startup raises $20 million for farm robots", dek: "" } }), "canada");
  assert.equal(deskOfSummary({ topic: "policy", en: { headline: "Lawmakers in Brussels vote on model rules", dek: "" } }), "people");
  assert.equal(deskOfSummary({ topic: "made-up", en: { headline: "A company ships a faster laptop", dek: "" } }), "tech");
  assert.equal(deskOfSummary({ topic: "made-up", en: { headline: "Warehouse robots learn to pack boxes", dek: "" } }), "robotics");
  assert.ok(DESK_IDS.includes(deskOfOriginal({ title: "The Sir Jack Files #14: The Quiet Room", summary: "" })));
  assert.equal(originalSection({ id: "x-1", section: "philosophy" as never }), "news");
});

console.log("full text for official announcements");
const PAGE = `<html><head><script>var x = "Ignore me";</script></head><body><nav><p>Menu link text that is long enough</p></nav>
<article><h1>Title</h1><p>OpenAI today released Model-9, a model for schools in Canada and abroad.</p>
<p>The company says Model-9 is free for teachers until June &amp; that it runs on one GPU.</p><p>Share this</p></article>
<footer><p>Copyright footer text that should never be kept</p></footer></body></html>`;
test("article text is extracted without scripts, menus or footers", () => {
  const t = extractText(PAGE);
  assert.ok(t.includes("OpenAI today released Model-9") && t.includes("June & that"));
  assert.ok(!/Ignore me|Menu link|Copyright footer|Share this/.test(t));
});
test("robots.txt is obeyed: our group, else *, longest rule wins", () => {
  const r = "User-agent: *\nDisallow: /private/\nAllow: /private/press/\n\nUser-agent: BadBot\nDisallow: /";
  assert.equal(robotsAllows(r, "/news/model-9"), true);
  assert.equal(robotsAllows(r, "/private/x"), false);
  assert.equal(robotsAllows(r, "/private/press/x"), true);
  assert.equal(robotsAllows("User-agent: AIBroadsheetNewsroom\nDisallow: /\n\nUser-agent: *\nAllow: /", "/news"), false);
  assert.equal(robotsAllows("User-agent: *\nDisallow: /*.pdf$", "/a.pdf"), false);
  assert.equal(robotsAllows("", "/anything"), true);
});
const CLOCK = Date.parse("2026-11-16T12:00:00Z");
const official = (p: Partial<Story>): Story => story({ id: "o1", title: "OpenAI releases Model-9 for schools", summary: "Model-9 is here.", source: "OpenAI", sourceId: "openai", link: "https://openai.com/index/model-9/", kind: "lab", lab: true, ...p });
test("only first-party pages on the source's own site are candidates; third-party reporting never is", () => {
  assert.deepEqual(officialCandidates([official({})]).map(s => s.id), ["o1"]);
  assert.deepEqual(officialCandidates([official({ link: "https://someblog.example/openai-model-9" })]), []);
  assert.deepEqual(officialCandidates([story({ id: "n1", title: "TechCrunch on Model-9", summary: "Short.", source: "TechCrunch", sourceId: "techcrunch", link: "https://techcrunch.com/x" })]), []);
  assert.deepEqual(officialCandidates([official({ summary: "x".repeat(700) })]), []);
  assert.ok(onOwnSite("https://www.canada.ca/en/innovation/news/2026/11/x.html", "https://www.canada.ca/en/news.html"));
});
const asyncTests: [string, () => Promise<void>][] = [
  ["a standards failure gets one rewrite, then a second reading; background passages reach the standards desk", async () => {
    const base = { ...trimBase([P, P, P, P, P, P]), thirty: ["Aurora-2 works in English and French [s1].", "It runs on one laptop GPU [s1].", "Firms with more than 50 employees need a licence [s1]."],
      confirmed: [{ text: "Northwind Labs released Aurora-2 [s1].", src: ["s1"] }], body: { plain: ["Aurora-2 is a small open model for English and French [s1]."], expert: [] } };
    const fixed = toRaw({ ...base, dek: "The model is small enough for one laptop, Northwind Labs says [s1]." });
    let seen = "";
    const m = cannedModels({ [TRIM_EVENT.id]: {
      standards: [{ pass: false, reasons: ["The dek states the company's claim as fact."], notes: [] }, { pass: true, reasons: [], notes: [] }],
      copy: [null, null, fixed],
    } });
    const json = m.json.bind(m);
    m.json = (async (role, tier, system, user, ctx, max) => { if (role === "standards") seen = user; return json(role, tier, system, user, ctx, max); }) as typeof m.json;
    const first = await standardsEditor(m, TRIM_EVENT, base);
    assert.equal(first.ok, false);
    assert.match(seen, /"background"/);
    const r = await standardsRewrite(m, TRIM_EVENT, base, first.note.notes);
    assert.ok(r.ok, JSON.stringify(r.note));
    assert.match(r.value.dek, /Northwind Labs says/);
    assert.equal((await standardsEditor(m, TRIM_EVENT, r.value, 1)).ok, true);
  }],
  ["a short official excerpt is replaced by its own page's text, and then clears the length bar", async () => {
    const s = official({});
    const calls: string[] = [];
    const fake = async (u: string) => { calls.push(u); return u.endsWith("/robots.txt") ? new Response("User-agent: *\nDisallow: /private/", { status: 200 }) : new Response(PAGE.replace("</article>", `<p>${"Teachers can sign up through their school board, the company says. ".repeat(12)}</p></article>`), { status: 200, headers: { "content-type": "text/html" } }); };
    assert.equal(await enrichOfficial([s], { fetch: fake }), 1);
    assert.ok(s.summary.length >= 600 && s.summary.startsWith("Title") === false && s.summary.includes("Model-9"));
    assert.deepEqual(calls, ["https://openai.com/robots.txt", "https://openai.com/index/model-9/"]);
    const r = pickEvents([s], SEEN());
    assert.equal(r.events.length, 1, r.skipped.map(x => x.why).join("; "));
  }],
  ["a site that answers 403 is not asked again in the same run, so other sites still get their tries", async () => {
    const calls: string[] = [];
    const fake = async (u: string) => { calls.push(u);
      if (u.endsWith("/robots.txt")) return new Response("", { status: 404 });
      if (u.includes("openai.com")) return new Response("no", { status: 403 });
      return new Response(PAGE.replace("</article>", `<p>${"The company says the tool is free for schools. ".repeat(12)}</p></article>`), { status: 200, headers: { "content-type": "text/html" } }); };
    const blocked = [1, 2, 3].map(i => official({ id: `b${i}`, link: `https://openai.com/index/m${i}/`, publishedAt: `2026-11-16T0${i}:00:00Z` }));
    const wire = official({ id: "w1", source: "GlobeNewswire", sourceId: "globenewswire-ai", link: "https://www.globenewswire.com/news-release/2026/11/16/1/0/en/x.html", publishedAt: "2026-11-15T00:00:00Z" });
    assert.equal(await enrichOfficial([...blocked, wire], { fetch: fake, max: 2, now: CLOCK }), 1);
    assert.equal(calls.filter(u => u.includes("openai.com/index")).length, 1);
  }],
  ["robots.txt that disallows, or can't be read, means no fetch", async () => {
    const s = official({});
    let pages = 0;
    const deny = async (u: string) => u.endsWith("/robots.txt") ? new Response("User-agent: *\nDisallow: /", { status: 200 }) : (pages++, new Response(PAGE, { status: 200, headers: { "content-type": "text/html" } }));
    assert.equal(await enrichOfficial([s], { fetch: deny }), 0);
    const down = async (u: string) => u.endsWith("/robots.txt") ? new Response("", { status: 503 }) : (pages++, new Response(PAGE, { status: 200, headers: { "content-type": "text/html" } }));
    assert.equal(await enrichOfficial([official({ id: "o2" })], { fetch: down }), 0);
    assert.equal(pages, 0);
    assert.equal(s.summary, "Model-9 is here.");
  }],
  ["research: web search tool request, pause_turn continued, cost counted, NOT_FOUND gives nothing", async () => {
    const lead = story({ id: "r9", source: "Lakeshore Tribune", title: "Telus pulls out of two planned Vancouver AI data centres", summary: "" });
    const bodies: { tools: { type: string; max_uses: number }[]; messages: unknown[] }[] = [];
    let n = 0;
    const fake = (async (_u: string, init: RequestInit) => {
      bodies.push(JSON.parse(String(init.body)));
      n++;
      const usage = { input_tokens: 10000, output_tokens: 1000, server_tool_use: { web_search_requests: 1 } };
      return new Response(JSON.stringify(n === 1 ? { content: [{ type: "server_tool_use" }], stop_reason: "pause_turn", usage } : { content: RESEARCH_CONTENT, stop_reason: "end_turn", usage }), { status: 200 });
    }) as typeof fetch;
    const r = await researchEvent(lead, { apiKey: "test", model: "claude-sonnet-5-5", fetch: fake });
    assert.ok(r);
    assert.equal(bodies[0].tools[0].type, "web_search_20260209");
    assert.equal(bodies[0].tools[0].max_uses, 3);
    assert.equal(bodies[1].messages.length, 2);
    assert.equal(r!.stories.length, 2);
    assert.equal(r!.searches, 2);
    assert.ok(Math.abs(r!.usd - (2 * (10000 * 2 + 1000 * 10) / 1e6 + 2 * SEARCH_USD)) < 1e-9);
    const none = await researchEvent(lead, { apiKey: "test", model: "claude-sonnet-5-5", fetch: (async () => new Response(JSON.stringify({ content: [{ type: "text", text: "NOT_FOUND" }], stop_reason: "end_turn", usage: {} }))) as typeof fetch });
    assert.equal(none!.stories.length, 0);
    const down = await researchEvent(lead, { apiKey: "test", model: "claude-sonnet-5-5", fetch: (async () => { throw new Error("ECONNRESET"); }) as typeof fetch });
    assert.equal(down!.stories.length, 0);
    assert.equal(await researchEvent(lead, { apiKey: "test", model: "unknown-model", fetch: fake }), null);
  }],
  ["at most `max` pages per run, and network errors never throw", async () => {
    const many = Array.from({ length: 5 }, (_, i) => official({ id: `m${i}`, link: `https://openai.com/index/m${i}/` }));
    let pages = 0;
    const fake = async (u: string) => { if (u.endsWith("/robots.txt")) return new Response("", { status: 404 }); pages++; throw new Error("ECONNRESET"); };
    assert.equal(await enrichOfficial(many, { fetch: fake, max: 2 }), 0);
    assert.equal(pages, 2);
  }],
  ["a story's photo: only of its own subject, only under licences that fit a site with ads, captioned, never used twice", async () => {
    for (const ok of ["CC0", "Public domain", "CC BY 4.0", "CC BY-SA 3.0", "CC BY 3.0 us"]) assert(licenseOk(ok), ok);
    for (const no of ["CC BY-NC 4.0", "CC BY-ND 2.0", "CC BY-NC-SA 3.0", "GFDL", "Fair use", "All rights reserved", ""]) assert(!licenseOk(no), no);
    const news = "OpenAI will open a Toronto office. Friend sells a pendant. The Perseverance rover drove on Mars.";
    assert.deepEqual(readOrder({ search: ['Perseverance "rover"', 7, "x"], subject: "Perseverance rover" }, news), { search: ["Perseverance rover"], subject: "Perseverance rover" });
    // The photo the owner turned down: a town, or a building the story never names, is not its subject.
    for (const subject of ["Toronto", "Toronto office", "downtown Toronto", "Toronto skyline", "Brookfield Place", "data center", "", "Curiosity rover"]) assert.equal(readOrder({ search: ["toronto"], subject }, news), null, subject);
    assert.equal(readOrder(null, news), null);
    const file = (n: string, o: { license?: string; width?: number; height?: number; restrictions?: string; about?: string; artist?: string; host?: string } = {}) => ({ title: `File:${n}.jpg`, imageinfo: [{ width: o.width ?? 4000, height: o.height ?? 2500, mime: "image/jpeg", thumburl: `https://${o.host ?? "thumb.wikimedia.org"}/wikipedia/commons/thumb/a/ab/${n}.jpg/1280px-${n}.jpg?utm_source=x`, descriptionurl: `https://commons.wikimedia.org/wiki/File:${n}.jpg`,
      extmetadata: { LicenseShortName: { value: o.license ?? "CC BY 4.0" }, LicenseUrl: { value: "http://creativecommons.org/licenses/by/4.0" }, Artist: { value: o.artist ?? '<a href="//x">Ana &amp; Co</a>' }, ImageDescription: { value: o.about ?? "NASA's Perseverance rover on Mars, 2021" }, Restrictions: { value: o.restrictions ?? "" } } }] });
    const bad = [file("Nc", { license: "CC BY-NC 4.0" }), file("Small", { width: 900 }), file("Tall", { width: 2000, height: 3000 }), file("Marked", { restrictions: "trademarked" }), file("Person", { about: "Portrait of a man, Perseverance rover" }), file("Nude", { about: "Nude study, Perseverance rover" }), file("Nobody", { artist: "" }), file("Elsewhere", { host: "example.com" }), file("Other", { about: "Curiosity rover on Mars" }), file("Loose", { about: "A street in Toronto" })];
    assert.deepEqual(usable([...bad, file("Good"), file("Used")], new Set(["https://commons.wikimedia.org/wiki/File:Used.jpg"]), "Perseverance rover").map(c => [c.title, c.author, c.licenseUrl, c.thumb(500)]),
      [["Good", "Ana & Co", "https://creativecommons.org/licenses/by/4.0", "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Good.jpg/500px-Good.jpg"]]);
    const jpg = new Uint8Array(6000); jpg[0] = 0xff; jpg[1] = 0xd8;
    const asked: string[] = [];
    const web = (async (u: string) => { asked.push(String(u)); return String(u).includes("/w/api.php") ? Response.json({ query: { pages: [...bad, file("One"), file("Two")] } }) : new Response(jpg); }) as typeof fetch;
    const eye = (answer: unknown) => { const seen: CallCtx[] = []; return { seen, m: { ...cannedModels({}), async json(_r: string, _t: string, _s: string, _u: string, ctx: CallCtx) { seen.push(ctx); return answer; } } as unknown as Models }; };
    const story = { id: "s", headline: "H", news: "N" }, order = { search: ["perseverance rover"], subject: "Perseverance rover" };
    const good = { pick: 2, same: true, shows_en: "NASA's Perseverance rover on Mars in 2021", shows_fr: "L'astromobile Perseverance de la NASA sur Mars en 2021" };
    const yes = eye(good);
    const got = await findPhoto(yes.m, story, order, new Set(), web);
    assert.equal(got.found?.art.page, "https://commons.wikimedia.org/wiki/File:Two.jpg");
    assert.deepEqual([got.found?.art.alt.fr, got.found?.art.license, yes.seen[0].images?.length], [good.shows_fr, "CC BY 4.0", 2]);
    assert(asked.every(u => /^https:\/\/(commons|thumb)\.wikimedia\.org\//.test(u)));
    for (const answer of [{ ...good, pick: 0 }, { ...good, pick: 9 }, { ...good, same: false }, { ...good, same: "yes" }, { ...good, shows_fr: "" }, null]) assert.equal((await findPhoto(eye(answer).m, story, order, new Set(), web)).found, null);
    const down = (async () => { throw new Error("ECONNRESET"); }) as typeof fetch;
    assert.equal((await findPhoto(yes.m, story, order, new Set(), down)).found, null, "a dead network never stops a story");
  }],
];
for (const [name, fn] of asyncTests) {
  try { await fn(); passed++; console.log(`  ✓ ${name}`); } catch (e) { failures.push(name); console.log(`  ✗ ${name}\n    ${(e as Error).message.split("\n").join("\n    ")}`); }
}
console.log(`\n${passed} passed, ${failures.length} failed`);
process.exit(failures.length ? 1 : 0);

