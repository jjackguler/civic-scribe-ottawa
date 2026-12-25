import assert from "node:assert/strict";
import { canonicalTarget, withSiteHost } from "./site-host-wrapper.mjs";

assert.equal(canonicalTarget("https://aibroadsheet.com/fr/news?section=ai"), null);
assert.equal(canonicalTarget("https://www.aibroadsheet.com/fr/news?section=ai"), "https://aibroadsheet.com/fr/news?section=ai");
assert.equal(canonicalTarget("http://aibroadsheet.com/rss.xml"), "https://aibroadsheet.com/rss.xml");
assert.equal(canonicalTarget("http://localhost:8787/"), null);
assert.equal(canonicalTarget("https://aibroadsheet.com.example.org/"), null);

const page = (headers, status = 200) => ({ fetch: async () => new Response(status === 304 ? null : "x", { status, headers }) });
const get = (worker, url, init) => withSiteHost(worker).fetch(new Request(url, init), {}, {});

let r = await get(page({ "content-type": "text/html; charset=utf-8" }), "https://aibroadsheet.com/");
assert.equal(r.status, 200);
assert.equal(r.headers.get("x-content-type-options"), "nosniff");
assert.match(r.headers.get("cache-control"), /no-cache/);
assert.equal(r.headers.get("x-robots-tag"), null, "the real site must stay open to search engines");

r = await get(page({ "content-type": "application/json", "cache-control": "no-store", "x-robots-tag": "noindex" }), "https://aibroadsheet.com/desk-health.json");
assert.equal(r.headers.get("cache-control"), "no-store", "a page's own rule wins");
assert.equal(r.headers.get("x-robots-tag"), "noindex");

assert.equal((await get(page({}, 304), "https://aibroadsheet.com/")).status, 304);
assert.equal((await get(page({}, 410), "https://aibroadsheet.com/gone")).status, 410);
assert.equal((await get(page({}), "https://www.aibroadsheet.com/")).status, 301);
assert.equal((await get(page({}), "https://www.aibroadsheet.com/api/tip", { method: "POST", body: "{}" })).status, 308);
console.log("site-host: all checks passed");
