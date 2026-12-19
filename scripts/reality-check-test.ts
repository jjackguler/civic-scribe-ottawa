/**
 * Viral Check checks (no network, no credentials).
 *   npx tsx scripts/reality-check-test.ts
 * 1. The schema accepts the fictional fixture and rejects every broken rule.
 * 2. Every real file in src/content/reality-check/*.json is valid (CI fails on a bad file).
 * 3. The fictional fixture is never shipped, and unsigned files stay drafts.
 */
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadRealityCheckFiles, parseRealityCheckFile } from "../src/lib/reality-check-schema";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const fixture = JSON.parse(readFileSync(join(root, "scripts/fixtures/reality-check/example-viral-claim.json"), "utf8"));
const clone = () => JSON.parse(JSON.stringify(fixture));
const FILE = "example-viral-claim.json";

assert.ok(parseRealityCheckFile(FILE, fixture).ok, "fixture should be valid");

const bad = (mutate: (e: any) => void, why: string) => {
  const e = clone();
  mutate(e);
  assert.equal(parseRealityCheckFile(FILE, e).ok, false, `should reject: ${why}`);
};
bad((e) => { e.version = 2; }, "unknown version");
bad((e) => { e.id = "Example Claim"; }, "id not in kebab case");
bad((e) => { e.id = "another-id"; }, "file name and id differ");
bad((e) => { e.status = "false"; }, "status outside the protocol");
bad((e) => { e.sources = []; }, "no source");
bad((e) => { e.sources[0].url = "http://example.org/x"; }, "http source");
bad((e) => { e.sources[0].independent = false; }, "refuted with no independent source");
bad((e) => { e.approvedBy = "Claude"; }, "signed by an AI");
bad((e) => { e.approvedBy = "Automated desk"; }, "signed by a system");
bad((e) => { e.title.en = "This liar faked a LEGO video"; }, "copy that judges a person");
bad((e) => { e.wrong.fr = "Un escroc a publié cette vidéo."; }, "French copy that judges a person");
bad((e) => { delete e.real; }, "no 'what's real'");
bad((e) => { e.firstSeen.account = "@someone"; }, "an account is stored");
bad((e) => { e.firstSeen.date = "last week"; }, "first-seen date not a date");

// Unsigned entries load as drafts, not as live entries.
const draft = clone();
draft.approvedBy = null;
const l = loadRealityCheckFiles({ [`../content/reality-check/${FILE}`]: draft });
assert.equal(l.entries.length, 0);
assert.equal(l.drafts.length, 1);

// 2 + 3. Real files
const dir = join(root, "src/content/reality-check");
const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".json")) : [];
for (const f of files) {
  const data = JSON.parse(readFileSync(join(dir, f), "utf8"));
  const out = parseRealityCheckFile(f, data);
  assert.ok(out.ok, `${f}: ${!out.ok ? out.errors.join("; ") : ""}`);
  assert.notEqual(data.id, fixture.id, `${f}: the fictional fixture must not ship`);
}
console.log(`reality-check: schema rules ok, ${files.length} content file(s) valid`);
