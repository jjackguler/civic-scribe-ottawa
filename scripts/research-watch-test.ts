/**
 * AI Research Watch checks (no network, no credentials).
 *   npx tsx scripts/research-watch-test.ts
 * 1. The schema accepts the fictional fixture and rejects every broken rule.
 * 2. Every real file in src/content/research-watch/*.json is valid and signed: this repository is public, so an
 *    unsigned draft does not belong in it.
 * 3. The page names the voice beside every stretch of text, escapes what it prints, and says when a date is not set.
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { AI_BADGE, articleHtml, researchLd, seriesHtml } from "../src/editions/research";
import { loadResearchFiles, parseResearchFile, type ResearchEntry } from "../src/lib/research-watch-schema";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const FILE = "example-study.json";
const fixture = JSON.parse(readFileSync(join(root, "scripts/fixtures/research-watch", FILE), "utf8"));
const clone = () => JSON.parse(JSON.stringify(fixture));
const ok = parseResearchFile(FILE, fixture);
assert.ok(ok.ok, "fixture should be valid");

const bad = (mutate: (e: any) => void, why: string) => {
  const e = clone();
  mutate(e);
  assert.equal(parseResearchFile(FILE, e).ok, false, `should reject: ${why}`);
};
bad((e) => { e.slug = "another"; }, "file name and slug differ");
bad((e) => { e.kind = "opinion"; }, "unknown kind of source");
bad((e) => { e.source.url = "http://example.org"; }, "http source");
bad((e) => { delete e.source.author; }, "no author");
bad((e) => { delete e.en.note; }, "no transparency note");
bad((e) => { e.en.seoTitle = "x".repeat(61); }, "a title search engines would cut");
bad((e) => { e.en.sections[0].runs.pop(); e.en.sections.pop(); }, "only the source's voice");
bad((e) => { e.en.sections[1].runs[0].voice = "source"; }, "the source speaking in our perspective");
bad((e) => { delete e.en.sections[0].runs[0].voice; }, "a stretch of text with no voice");
bad((e) => { e.approvedBy = "Claude"; }, "signed by an AI");
bad((e) => { e.publishedAt = null; }, "signed without a date");
bad((e) => { e.aiAssisted = null; }, "signed without saying whether AI helped");

const unsigned = { ...clone(), approvedBy: null, publishedAt: null, aiAssisted: null };
const l = loadResearchFiles({ [`../content/research-watch/${FILE}`]: unsigned });
assert.equal(l.entries.length, 0);
assert.equal(l.drafts.length, 1);

const href = (p: string) => p, e = (ok as { entry: ResearchEntry }).entry, html = articleHtml(e, "en", href);
assert.equal((html.match(/class="rw-v"/g) ?? []).length, 3, "every stretch of text has its voice beside it");
assert.ok(html.includes("The example paper") && html.includes("Our analysis"));
assert.ok(!html.includes("<for the tests>"), "text is escaped");
assert.ok(html.includes('href="https://example.org/paper"') && html.includes("This is a fictional fixture."));
assert.ok(articleHtml(l.drafts[0], "en", href).includes("Publication date not set"));
assert.ok(articleHtml(e, "fr", href).includes("pas encore en français"), "an English text at the French address says so");
assert.ok(articleHtml(e, "en", href, AI_BADGE.en).includes("ai-badge"));
assert.ok(seriesHtml([e], "en", href).includes("/research-watch/example-study"));
const ld = researchLd(e, "en", { url: "u", seriesUrl: "s", publisher: {}, image: "i", standards: "t" });
assert.equal(ld.datePublished, "2026-01-05");
assert.equal(ld.citation["@type"], "ScholarlyArticle");
assert.ok(!("datePublished" in ld.citation), "an acceptance date is not a publication date");
assert.ok(!("datePublished" in researchLd(l.drafts[0], "en", { url: "u", seriesUrl: "s", publisher: {}, image: "i", standards: "t" })), "a draft claims no date");

const dir = join(root, "src/content/research-watch");
const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".json")) : [];
for (const f of files) {
  const out = parseResearchFile(f, JSON.parse(readFileSync(join(dir, f), "utf8")));
  assert.ok(out.ok, `${f}: ${!out.ok ? out.errors.join("; ") : ""}`);
  assert.ok(out.entry.approvedBy, `${f}: unsigned drafts stay out of this public repository`);
  assert.notEqual(out.entry.slug, fixture.slug, `${f}: the fictional fixture must not ship`);
}
console.log(`research-watch: schema and page rules ok, ${files.length} article(s) valid`);
