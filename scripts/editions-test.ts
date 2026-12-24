/**
 * The editions design: the front page can dress itself from any day's stories, every page of the
 * site is still reachable from the seven sections, and the crossword and map work from headlines alone.
 *
 *   npx tsx scripts/editions-test.ts
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { COVER_ART, pickLead, readsRight } from "../src/lib/cover-art";
import { placesIn } from "../src/lib/places";
import { CAVE } from "../src/lib/new-cave";
import { makeCrossword } from "../src/editions/crossword";
import { inkPath, markPath, words } from "../src/editions/pen";
import { LAND } from "../src/editions/land";
import { camera, dots, spot } from "../src/editions/world";
import type { NewsroomSummary } from "../src/lib/newsroom-types";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const read = (p: string) => readFileSync(join(ROOT, p), "utf8");

const HEADLINES = [
  "Ottawa funds quantum computers for Canadian companies", "Toronto hospital tests robot nurses quietly", "Researchers teach machines about whales",
  "Montreal startup raises millions for chips", "Quebec schools try chatbots with teachers", "Farmers watch drones count cattle",
  "Calgary builds solar powered servers", "Halifax students design ocean sensors",
];
const story = (i: number, hoursAgo: number, big = "Robot"): NewsroomSummary => {
  const at = new Date(Date.UTC(2026, 11, 24, 12) - hoursAgo * 3600_000).toISOString();
  const c = { headline: HEADLINES[i % HEADLINES.length], dek: "A short line.", news: "The company said so on Monday.", matters: "It changes a few things." };
  return { id: `s${i}`, slug: { en: `s-${i}`, fr: `f-${i}` }, createdAt: at, updatedAt: at, topic: "research", format: "standard", outlets: ["A"], times: [at], storyIds: [], cover: { color: "night", motif: "dots", en: { kicker: "k", big, small: "a line" }, fr: { kicker: "k", big, small: "une ligne" } }, words: 200, en: c, fr: c };
};

// The lead: a drawn cover while it is fresh, then a number, then a photo. Never nothing.
assert.equal(pickLead([]), null);
const plain = HEADLINES.map((_, i) => story(i, i * 3));
assert.deepEqual([pickLead(plain)!.story.id, pickLead(plain)!.dress], ["s0", "photo"]);
const counted = [...plain.slice(0, 2), story(2, 6, "72%"), ...plain.slice(3)];
assert.deepEqual([pickLead(counted)!.story.id, pickLead(counted)!.dress], ["s2", "number"]);
assert.equal(pickLead([...plain.slice(0, 2), story(2, 6, "GPT-6.3"), ...plain.slice(3)])!.dress, "photo", "a version is not a number");
const artId = Object.keys(COVER_ART)[0];
assert.equal(pickLead([...plain, { ...story(9, 90), id: artId }])!.dress, "art");
assert.equal(pickLead([...plain, { ...story(9, 200), id: artId }])!.dress, "photo", "a drawn cover retires after five days");
for (const a of Object.values(COVER_ART)) {
  assert(existsSync(join(ROOT, "public", a.src)), a.src);
  for (const side of [a.left, a.right]) assert(/^polygon\((?:[\d.]+%? [\d.]+%?,?)+\)$/.test(side), side);
}

// A summary in the wrong language waits off the front page.
const mixed = { ...story(0, 0), en: { headline: "Ottawa funds quantum", dek: "Le gouvernement met en place un programme pour les entreprises.", news: "Le ministre annonce des contributions pour garder au pays des entreprises qui font des ordinateurs.", matters: "" } };
assert.equal(readsRight(mixed, "en"), false);
assert.equal(readsRight(plain[0], "en"), true);

// Places come from the text; a paper's or a person's name is not a place.
const at = (headline: string) => placesIn({ en: { headline, dek: "", news: "", matters: "" } }).map(p => p.name.en);
assert.deepEqual(at("China's new body opens in Shanghai after talks in Geneva"), ["Shanghai", "Geneva"]);
assert.deepEqual(at("The Washington Post and Boston Dynamics talk to Paris Hilton"), []);
assert.deepEqual(at("Calgary's Obsidian joins Englobe"), ["Calgary"]);

// The crossword: words from headlines, one grid a day, everything crosses, letters agree.
const src = plain.map(s => ({ id: s.id, slug: s.slug.en, headline: s.en.headline }));
const cw = makeCrossword("2026-12-24", src);
assert(cw.words.length >= 5, `only ${cw.words.length} words`);
assert.equal(JSON.stringify(cw), JSON.stringify(makeCrossword("2026-12-24", src)), "the same day gives the same grid");
const letters = new Map<string, string>();
for (const w of cw.words) for (let i = 0; i < w.word.length; i++) {
  const k = `${w.x + (w.down ? 0 : i)},${w.y + (w.down ? i : 0)}`;
  assert(!letters.has(k) || letters.get(k) === w.word[i], "crossing letters agree");
  letters.set(k, w.word[i]);
}

// Pens: whole words, and paths a browser can draw.
const line = "The quick brown fox";
assert.equal(line.slice(...words(line, 6, 11)), "quick brown");
for (const d of [inkPath([5, 5]), inkPath([0, 0, 10, 4, 20, 0, 30, 9]), markPath(0, 0, 120, 24, 3)]) assert(d.startsWith("M") && !/NaN|undefined/.test(d), d.slice(0, 60));

// The map: land where land is, and Ottawa on screen when the camera is over Canada.
const land = dots(LAND);
assert(land[0].o.length > 10_000);
const [x, y] = spot(camera(1, 1200, 800), -75.7, 45.42);
assert(x > 0 && x < 1200 && y > 0 && y < 800);

// Every page is still one tap away: menu addresses exist as routes, and no old menu page was dropped.
const sections = read("src/lib/sections.ts"), routes = new Set(readdirSync(join(ROOT, "src/routes")).filter(f => f.endsWith(".tsx")).map(f => "/" + f.replace(/\.tsx$/, "").replace(/\.index$/, "").replace(/\./g, "/")));
const menu = [...sections.matchAll(/to: "(\/[^"]*)"/g)].map(m => m[1]);
for (const to of menu) assert(routes.has(to) || to === "/immersive/challenger-1986", `menu points to a page that is not there: ${to}`);
for (const to of ["/news", "/dispatch", "/week", "/canada", "/ministry", "/government", "/funding", "/reality-check", "/ledger", "/open-desk", "/manifesto", "/standards", "/corrections", "/editor", "/desk", "/interviews", "/listen", "/immersive", "/originals", "/sir-jack", "/labs", "/labs/young", "/learn", "/glossary", "/tools", "/showcase", "/app", "/ask", "/how-we-use-ai", "/about", "/newsletter", "/tips", "/advertise", "/ideas", "/back-page"]) assert(menu.includes(to), `missing from the menu: ${to}`);
assert.equal((sections.match(/^    id: "/gm) ?? []).length, 7, "seven sections");

// Pictures named in the new pages exist, and none is heavy.
for (const f of readdirSync(join(ROOT, "public/img/editions"))) assert(readFileSync(join(ROOT, "public/img/editions", f)).length < 110_000, `${f} is over 110 KB`);
for (const p of ["src/components/editions/Front.tsx", "src/components/editions/FilmLead.tsx", "src/components/SiteHeader.tsx", "src/routes/ideas.tsx", "src/editions.css"]) {
  for (const m of read(p).matchAll(/\/img\/editions\/([\w-]+\.webp)/g)) assert(existsSync(join(ROOT, "public/img/editions", m[1])), `${p}: ${m[1]}`);
}
// The book is quoted, never rewritten: the longest passage as printed.
assert(CAVE.gap.text[0].startsWith("If a definition of the human being has to be revised every time"));
console.log("Editions checks passed.");
