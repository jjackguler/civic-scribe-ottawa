/** The author's page: the invitation in both languages, and no book text. Run: npx tsx ../authors-test.ts (from scripts/newsroom). */
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CALL } from "../src/lib/authors";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
// It exists in both languages and never promises publication or money.
assert(!/\b(will publish|publierons|we pay|guarantee|garanti)/i.test(JSON.stringify(CALL)));
for (const v of Object.values(CALL)) for (const x of Array.isArray(v) ? v : [v]) assert(x.en && x.fr);
// The New Cave is exclusive to Kindle for now: none of it goes on this page.
for (const f of ["src/lib/authors.ts", "src/components/editions/AuthorPage.tsx", "src/routes/authors.index.tsx"]) {
  assert(!/new.cave|solitude/i.test(readFileSync(join(ROOT, f), "utf8")), `${f}: book text or a link to it`);
}
// What a reader types on the sheet stays in the browser: no request, no storage.
assert(!/fetch\(|localStorage|sessionStorage|sendBeacon/.test(readFileSync(join(ROOT, "src/components/editions/AuthorPage.tsx"), "utf8")));
for (const f of ["carriers.webp", "carriers-tall.webp", "carriers-top.webp", "carriers-top-tall.webp"]) assert(statSync(join(ROOT, "public/img/authors", f)).size < 90_000, f);
console.log("Author's page: all checks pass.");
