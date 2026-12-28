/**
 * The outer guard, the daily caps and the per-visitor limits.
 *   npx tsx scripts/forms-test.ts runs it, and so do the production checks (no network, no credentials).
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { feedError } from "../src/lib/feed-error";
import { takeDaily } from "../src/lib/daily-budget";
import { contentPolicy, limitBody, mayBeFramed, withSecurityHeaders } from "../src/lib/request-guard";
import { allowVisitor } from "../src/lib/visitor-limit";

const SITE_URL = "https://aibroadsheet.com";
const post = (body: BodyInit, headers: Record<string, string> = {}) =>
  new Request(`${SITE_URL}/api/tip`, { method: "POST", body, headers, duplex: "half" } as RequestInit);
const stream = (chunks: number, size: number) => {
  let left = chunks;
  return new ReadableStream<Uint8Array>({
    pull(c) { if (left-- > 0) c.enqueue(new Uint8Array(size).fill(97)); else c.close(); },
  });
};

export async function securityTest() {
  // ── What a visitor may send ──
  const small = post("hello", { "content-length": "5" });
  assert.equal(await limitBody(small), small, "a small body passes untouched");
  const get = new Request(SITE_URL);
  assert.equal(await limitBody(get), get);
  const big = await limitBody(post("x", { "content-length": "999999999" }));
  assert.ok(big instanceof Response && big.status === 413, "a declared oversize body is refused unread");
  const sneaky = await limitBody(post(stream(100, 100)), 1000);
  assert.ok(sneaky instanceof Response && sneaky.status === 413, "an undeclared oversize body is refused at the limit");
  const undeclared = post(stream(3, 10));
  Object.defineProperty(undeclared, "runtime", { value: { cloudflare: 1 } });
  const kept = await limitBody(undeclared, 1000);
  assert.ok(kept instanceof Request);
  assert.equal((await kept.text()).length, 30, "an undeclared small body arrives whole");
  assert.deepEqual((kept as Request & { runtime?: unknown }).runtime, { cloudflare: 1 }, "the Workers context is kept");

  // ── Response headers ──
  const html = () => new Response("<p>x</p>", { headers: { "content-type": "text/html; charset=utf-8" } });
  const at = (path: string, host = SITE_URL, res = html()) => withSecurityHeaders(new Request(host + path), res);
  for (const p of ["/", "/editor/tools", "/fr/editor/tools", "/newsletter", "/tips", "/ask", "/labsomething"]) {
    const h = at(p).headers;
    assert.match(h.get("content-security-policy") ?? "", /frame-ancestors 'self'/, `${p} may not be framed`);
    assert.equal(h.get("x-frame-options"), "SAMEORIGIN");
  }
  for (const p of ["/labs", "/labs/young/doodle-guess", "/fr/labs/young", "/learn/what-is-ai", "/quiz"]) {
    assert.ok(mayBeFramed(p), `${p} opens inside classroom tools`);
    const h = at(p).headers;
    assert.doesNotMatch(h.get("content-security-policy") ?? "", /frame-ancestors/);
    assert.equal(h.get("x-frame-options"), null);
  }
  assert.equal(at("/", "https://preview.example.app").headers.get("x-frame-options"), null, "previews keep working in the editor");
  assert.match(contentPolicy(false), /object-src 'none'/);
  const own = new Response("{}", { headers: { "content-type": "application/json", "referrer-policy": "no-referrer" } });
  const api = at("/api/brief.json", SITE_URL, own).headers;
  assert.equal(api.get("referrer-policy"), "no-referrer", "a header that is already set wins");
  assert.equal(api.get("x-content-type-options"), "nosniff");
  assert.equal(api.get("content-security-policy"), null);
  assert.equal(at("/x", SITE_URL, new Response(null, { status: 304 })).status, 304);

  // ── Daily caps ──
  const day = new Date("2026-12-25T10:00:00Z");
  assert.ok(await takeDaily("t", 2, 1, day));
  assert.ok(await takeDaily("t", 2, 1, day));
  assert.equal(await takeDaily("t", 2, 1, day), false, "the cap holds");
  assert.ok(await takeDaily("t", 2, 1, new Date("2026-12-26T10:00:00Z")), "a new day starts at zero");
  const same = await Promise.all(Array.from({ length: 20 }, () => takeDaily("burst", 5, 1, day)));
  assert.equal(same.filter(Boolean).length, 5, "a burst cannot pass the cap");

  // Another instance's count, read from the shared cache, counts too.
  const store = new Map<string, Response>();
  const g = globalThis as unknown as { caches?: unknown };
  const before = g.caches;
  Object.defineProperty(globalThis, "caches", {
    configurable: true, writable: true,
    value: { default: { match: async (k: string) => store.get(k)?.clone(), put: async (k: string, r: Response) => void store.set(k, r) } },
  });
  assert.ok(await takeDaily("shared", 3, 2, day));
  (globalThis as unknown as { __dailyBudget: Map<string, unknown> }).__dailyBudget.clear(); // a fresh instance
  assert.equal(await takeDaily("shared", 3, 2, day), false, "a fresh instance knows what was spent");
  assert.ok(await takeDaily("shared", 3, 1, day));
  Object.defineProperty(globalThis, "caches", { configurable: true, writable: true, value: before });

  // ── Per visitor ──
  const t0 = 1_000_000;
  assert.ok(allowVisitor("a", 2, 1000, t0) && allowVisitor("a", 2, 1000, t0 + 1));
  assert.equal(allowVisitor("a", 2, 1000, t0 + 2), false);
  assert.ok(allowVisitor("b", 2, 1000, t0 + 2), "one visitor does not use up another's");
  assert.ok(allowVisitor("a", 2, 1000, t0 + 1100), "the window moves on");

  // Reader-triggered model calls stop at half the day's budget; the news desk keeps the rest.
  process.env["MAX_DAILY_CLAUDE_CALLS"] = "10";
  const { takeBudget } = await import("../src/lib/claude.server");
  let reader = 0;
  for (let i = 0; i < 20; i++) if (await takeBudget(`v${i}`)) reader++;
  assert.equal(reader, 5);
  let desk = 0;
  for (let i = 0; i < 20; i++) if (await takeBudget()) desk++;
  assert.equal(desk, 5);
  delete process.env["MAX_DAILY_CLAUDE_CALLS"];

  // ── Errors ── What broke stays in our log; the browser gets one plain sentence.
  const start = readFileSync(new URL("../src/start.ts", import.meta.url), "utf8");
  assert.match(start, /functionMiddleware: \[quietErrors\]/, "every server function goes through the quiet error filter");
  const root = readFileSync(new URL("../src/routes/__root.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(root.replace(/import\.meta\.env\.DEV \? \([^)]*\)\)?/g, ""), /error\.message|String\(error\)/, "the error screen shows no raw message");
  const log = console.error;
  console.error = () => {};
  assert.equal(feedError(new Error("HTTP 403")), "HTTP 403");
  assert.equal(feedError(new Error("connect ECONNREFUSED 10.0.0.1:443 at /src/x.ts")), "Unavailable");
  console.error = log;
  console.log("Security checks passed.");
}
