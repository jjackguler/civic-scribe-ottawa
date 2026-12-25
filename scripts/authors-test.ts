/** The author's page: exact book text, signed pages only, pictures present and light. Run: npx tsx ../authors-test.ts (from scripts/newsroom). */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CALL, PAGES, livePages, ottawaDay, pageBySlug, todaysPage } from "../src/lib/authors";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const words = (s: string) => s.split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;

/** SHA-1 of each book passage as printed. A changed letter fails here: go back to the book, then update the line. */
const PRINTED: Record<string, string> = {
  "the-first-cave-with-no-solitude": "4d34401dab97d9f162e7c4c6b22fb34d4a70894d",
  hands: "fe577f2064d0ac8f3d91ab30761724b0f067abd6",
  "nobody-locks-that-door": "0b1755d06b726543673a2983fa83fe6667b00707",
};
let fromBook = 0;
for (const p of PAGES) {
  const all = [...p.text, ...(p.pair ? [p.pair.join(" ")] : [])];
  if ("book" in p.from) {
    assert.equal(createHash("sha1").update(all.join("\n\n")).digest("hex"), PRINTED[p.slug], `${p.slug}: the text is not the printed text`);
    fromBook += all.reduce((n, t) => n + words(t), 0);
  }
  assert(/^[a-z0-9-]+$/.test(p.slug) && /^\d{4}-\d\d-\d\d$/.test(p.day));
  assert(p.head.en && p.head.fr && p.alt.en.length > 40 && p.alt.fr.length > 40, `${p.slug}: headline and picture text in both languages`);
  for (const [f, max] of [[`${p.slug}.webp`, 420_000], [`${p.slug}-tall.webp`, 330_000], [`${p.slug}-s.webp`, 70_000], [`${p.slug}.jpg`, 260_000], ...(p.woven ? [[`${p.slug}-woven.webp`, 420_000], [`${p.slug}-woven-tall.webp`, 330_000]] as const : [])] as const) {
    const at = join(ROOT, "public/img/authors", f);
    assert(existsSync(at), `missing picture ${f}`);
    assert(statSync(at).size < max, `${f} is over ${max / 1000} KB`);
  }
}
// Soft hyphens on the woven page break lines only: without them the word is the printed one.
const breaks = readFileSync(join(ROOT, "src/components/editions/AuthorPage.tsx"), "utf8").match(/const BREAKS = "([^"]+)"/)![1].split(" ");
const inBook = new Set(PAGES.flatMap(p => p.text.concat(p.pair ?? [])).join(" ").toLowerCase().match(/\p{L}+/gu));
for (const w of breaks) assert(inBook.has(w.replaceAll("-", "")), `${w}: not a word of the text`);
assert.equal(new Set(PAGES.map(p => p.slug)).size, PAGES.length);
assert.equal(new Set(PAGES.map(p => p.day)).size, PAGES.length, "one page a day");
assert(fromBook < 5_600, `${fromBook} words from the book: a tenth of it is the most this page may carry`);

// Nothing unsigned and nothing early.
const [a, b, c] = PAGES;
const all = [{ ...a, day: "2027-01-01", approvedBy: "Ed" }, { ...b, day: "2027-01-02", approvedBy: "Ed" }, { ...c, day: "2027-01-01", approvedBy: null }];
assert.deepEqual(livePages("2027-01-01", false, all).map(p => p.slug), [a.slug]);
assert.deepEqual(livePages("2027-01-03", false, all).map(p => p.slug), [b.slug, a.slug], "newest first, drafts never");
assert.deepEqual(livePages("2026-12-31", false, all), []);
for (const p of PAGES) if (p.approvedBy === null) assert.equal(pageBySlug(p.slug, "2099-01-01"), null, `${p.slug} is unsigned and must not open`);
assert(todaysPage("2099-01-01")?.approvedBy !== null);
assert.equal(ottawaDay(new Date("2026-12-26T04:30:00Z")), "2026-12-25", "the day turns at midnight in Ottawa");

// The invitation exists in both languages and never promises publication or money.
const say = JSON.stringify(CALL);
assert(!/\b(will publish|publierons|we pay|guarantee|garanti)/i.test(say));
for (const v of Object.values(CALL)) for (const x of Array.isArray(v) ? v : [v]) assert(x.en && x.fr);
// Drafts stay behind the development switch.
for (const f of ["src/routes/authors.index.tsx", "src/routes/authors.$slug.tsx"]) assert(/import\.meta\.env\.DEV \|\|/.test(readFileSync(join(ROOT, f), "utf8")));
console.log(`Author's page: ${PAGES.length} pages, ${fromBook} words from the book, all checks pass.`);
