/**
 * The editions design: the front page can dress itself from any day's stories, every page of the
 * site is still reachable from the seven sections, and the crossword and map work from headlines alone.
 *
 *   npx tsx scripts/editions-test.ts
 */
import { openNow } from "../src/lib/funding";
import { releaseParts, TENDERS } from "../src/lib/releases";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { COVER_ART, halfOf, pickLead, pickLeads, readsRight } from "../src/lib/cover-art";
import { briefHtml, pageHtml, picturesHtml, type Page } from "../src/editions/front";
import { ARCHIVE, archiveFor, archiveLabel, archiveSrc, pairsFor } from "../src/lib/archive";
import { cutFor, cutHtml, lines as cutLines } from "../src/editions/cuts";
import { calmCover, COVERS, coverOf, pencilFor } from "../src/lib/cover-specs";
import { filmsFor } from "../src/lib/films";
import { coverHtml } from "../src/editions/covers";
import { sizes } from "../src/editions/pencil";
import { clockSvg, handRing, lampsHtml } from "../src/editions/lamps";
import { placesIn } from "../src/lib/places";
import { CAVE, HEADS, passageText } from "../src/lib/new-cave";
import { makeCrossword } from "../src/editions/crossword";
import { inkPath, markPath, words } from "../src/editions/pen";
import { framed } from "../src/editions/funnies";
import { LAND } from "../src/editions/land";
import { camera, dots, spot } from "../src/editions/world";
import { advance, hands, setType, typeHtml } from "../src/editions/type";
import { PLATE } from "../src/editions/nameplate";
import { board, cellOf, COLS, isLetter, LIGHTS, ROWS, SECONDS, SHOWS } from "../src/editions/led";
import { artImage, creditLine, imageAlt, photoFor, photoOf, topicPhotoUrl } from "../src/lib/topic-images";
import { creditWord, type NewsroomSummary } from "../src/lib/newsroom-types";
import { firstLetter, lamps, sheetHtml } from "../src/editions/sheet";
import { claimPanels, CLAIM_FILMS, filmStage, figureOf, sectionStage, sheetOf } from "../src/lib/panels";
import { headsHtml, railHtml, stageHtml } from "../src/editions/stage";
import type { Original } from "../src/lib/originals-types";
import type { RealityCheckEntry } from "../src/lib/reality-check-schema";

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

// The lead: a page composed for the story, a drawn cover while it is fresh, else the newest story on the calm page. Never nothing.
assert.equal(pickLead([]), null);
const plain = HEADLINES.map((_, i) => story(i, i * 3));
assert.deepEqual([pickLead(plain)!.story.id, pickLead(plain)!.dress], ["s0", "cover"]);
assert.deepEqual([pickLeads(plain).second!.story.id, pickLeads(plain).second!.dress], ["s1", "cover"], "the second story never repeats the first");
// White, then yellow (owner, 26 Dec 2026): one yellow page, on words, never under another coloured one.
{
  const withArt = (s: NewsroomSummary) => ({ ...s, cover: { ...s.cover, art: { file: "a", small: "a", alt: { en: "", fr: "" } } } }) as unknown as NewsroomSummary, tones = (xs: NewsroomSummary[]) => { const p = pickLeads(xs); return [p.lead?.story.id, p.lead?.tone, p.second?.story.id, p.second?.tone]; };
  const [a, b, c, ...more] = plain, sun = Object.keys(COVERS).find(k => COVERS[k].tone === "sun")!, white = Object.keys(COVERS).filter(k => COVERS[k].tone === "white");
  assert.deepEqual(tones(plain), ["s0", "white", "s1", "sun"]);
  assert.deepEqual(tones([withArt(a), withArt(b), c, ...more]), ["s0", "white", "s2", "sun"], "a photo keeps the plain sheet, the next words get the yellow");
  assert.deepEqual(tones([{ ...a, id: sun }, b, c]), [sun, "sun", "s1", "white"], "never two together");
  assert.deepEqual(tones([{ ...a, id: white[0] }, { ...b, id: sun }, c]), [white[0], "white", sun, "sun"], "a page made by hand goes second in its own colour");
  assert.deepEqual(tones([{ ...a, id: white[0] }, { ...b, id: white[1] }, c]), [white[0], "white", white[1], "white"]);
  assert.deepEqual(tones([a]), ["s0", "white", undefined, undefined]);
}
assert.equal(pickLead([...plain.slice(0, 2), story(2, 6, "72%"), ...plain.slice(3)])!.story.id, "s0", "a number is not a page of its own");
const artId = Object.keys(COVER_ART)[0];
assert.equal(pickLead([...plain, { ...story(9, 90), id: artId }])!.dress, "art");
assert.equal(pickLead([...plain, { ...story(9, 200), id: artId }])!.dress, "cover", "a drawn cover retires after five days");
const handId = Object.keys(COVERS)[0];
assert.deepEqual([pickLead([...plain.slice(0, 3), { ...story(9, 9), id: handId }, { ...story(9, 10), id: artId }])!.story.id], [handId], "a page made by hand leads its day");
assert.equal(pickLead([...plain, { ...story(9, 60), id: handId }])!.story.id, "s0", "and leaves after a day and a half");
for (const a of Object.values(COVER_ART)) {
  assert(existsSync(join(ROOT, "public", a.src)), a.src);
  for (const side of [a.left, a.right]) assert(/^polygon\((?:[\d.]+%? [\d.]+%?,?)+\)$/.test(side), side);
}

// Composed pages: complete in both languages, safe with any text, and the picture is to scale.
const words5 = { paras: ["One <b>paragraph</b>."], by: "By", credit: "Reported by A & B.", href: "/article/x", more: "More" };
for (const [id, spec] of Object.entries(COVERS)) for (const l of ["en", "fr"] as const) {
  const html = coverHtml(coverOf(id, l, words5)!);
  assert(html.includes("&lt;b&gt;paragraph&lt;/b&gt;.") && !/undefined|NaN/.test(html), `${id} ${l}`);
  assert(spec.headline[l].length <= 64 && spec.dek[l].length > 20, `${id} ${l}: headline fits a poster`);
}
const doors = coverHtml(coverOf("1qsgg1r", "en", words5)!);
assert.equal((doors.match(/class="cv-door"/g) ?? []).length, 12, "twelve services, twelve doors");
const hung = coverHtml(coverOf("e0lppk", "en", words5)!), scale = [...hung.matchAll(/--d:([\d.]+)/g)].map(m => Number(m[1]));
assert(Math.abs(scale[0] ** 2 - 129 / 999) < 0.002 && scale[2] === 1, "area follows the price");

// Lamps: every film is a link without code, pictures wait, the archive series stays in the archive.
const film = (id: string, title: string) => ({ id, title, publishedAt: `2026-12-${id}T00:00:00Z`, summary: "", durationSec: 61, fileUrl: "https://x/v.mp4", posterUrl: "https://x/p.jpg", sources: [], transcript: "", voice: "", aiImages: false });
const films = filmsFor([film("20", "Who checked the Mars rover route?"), film("21", "The Sir Jack Files #17: The Case"), film("22", "Ottawa donne aux artistes une place à la table"), film("23", "What is new in the lab")], "en");
assert.deepEqual(films.map(f => f.id), ["23", "20"]);
const band = lampsHtml(films, "en", true);
assert(band.includes('href="/video/who-checked-the-mars-rover-route"') && !/<image href/.test(band) && band.replace(/<[^>]*>/g, "").includes("2 lights are on"));
assert(!/NaN|undefined/.test(clockSvg() + handRing(3)));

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
for (const to of ["/news", "/week", "/canada", "/government", "/funding", "/reality-check", "/ledger", "/standards", "/corrections", "/editor", "/desk", "/listen", "/immersive", "/originals", "/sir-jack", "/labs", "/labs/young", "/learn", "/glossary", "/tools", "/showcase", "/app", "/ask", "/about", "/newsletter", "/tips", "/advertise", "/ideas", "/authors", "/back-page"]) assert(menu.includes(to), `missing from the menu: ${to}`);
assert.equal((sections.match(/^    id: "/gm) ?? []).length, 8, "eight sections");

// Pictures named in the new pages exist, and none is heavy.
for (const f of readdirSync(join(ROOT, "public/img/editions"))) assert(readFileSync(join(ROOT, "public/img/editions", f)).length < 110_000, `${f} is over 110 KB`);
for (const p of ["src/components/editions/Front.tsx", "src/components/editions/FilmLead.tsx", "src/components/editions/OwnFilm.tsx", "src/components/SiteHeader.tsx", "src/routes/ideas.tsx", "src/editions.css"]) {
  for (const m of read(p).matchAll(/\/img\/editions\/([\w-]+\.webp)/g)) assert(existsSync(join(ROOT, "public/img/editions", m[1])), `${p}: ${m[1]}`);
}
// The book is quoted, never rewritten: the longest passage as printed.
assert(CAVE.gap.text[0].startsWith("If a definition of the human being has to be revised every time"));
assert(Object.keys(CAVE).every(k => HEADS[k as keyof typeof HEADS].en && HEADS[k as keyof typeof HEADS].fr && !/undefined/.test(passageText(k as keyof typeof CAVE))));
// No section is named after the book or the column (owner, 24 Dec 2026).
assert(!/New Cave|Neoteric/.test([...sections.matchAll(/label: \{[^}]*\}/g)].join(" ")));
// Every font a style sheet asks for is here, with its licence.
for (const f of ["src/styles.css", "src/editions.css", "src/paper.css"]) for (const m of read(f).matchAll(/fonts\/([\w-]+\.woff2)/g)) assert(existsSync(join(ROOT, "src/fonts", m[1])), m[1]);
for (const f of ["Literata", "SchibstedGrotesk", "MartianGrotesk"]) assert(existsSync(join(ROOT, `src/fonts/OFL-${f}.txt`)), f);
// The text runs down both sides of the picture, also when there are only two paragraphs of unequal length.
assert.equal(halfOf(["a".repeat(165), "b".repeat(210)]), 1);
assert.equal(halfOf(["a".repeat(100), "b".repeat(100), "c".repeat(100), "d".repeat(100)]), 2);
assert.equal(halfOf(["only one"]), 1);
// A new markup object on every render makes React write the page again, and the lamps stop answering.
assert(!/dangerouslySetInnerHTML=\{\{/.test(read("src/components/editions/Front.tsx")), "keep one markup object per text");
// The row is as wide as its lamps, not as wide as its longest title.
assert(!/\.lm \{[^}]*max-content/.test(read("src/day.css")), "lamps would grow with their titles");
// A lent drawing sits inside the paper, whatever its shape.
for (const d of [[{ x: [0, 255], y: [0, 120] }], [{ x: [10, 30], y: [0, 255] }]]) for (const l of framed(d)) assert([...l.x, ...l.y].every(v => v > 25 && v < 231));
// An upright film is shown whole on a wide screen: its row may not grow with the film.
assert(/\.rl section \{[^}]*grid-template: minmax\(0, 1fr\)/.test(read("src/day.css")), "the player would crop upright films");
// Headlines in two hands: every line is full, none runs over, and the page holds the sentence once.
for (const h of [...HEADLINES, "Un Friend coûte maintenant 999\u00a0$ par mois", "GPT", "Ş"]) for (const [want, cap] of [[32, 20], [74, 30]]) {
  const ls = setType(h, want, cap);
  assert.equal(ls.map(l => l.text).join(" "), h, "no word lost");
  for (const l of ls) { const w = l.runs.reduce((a, r) => a + advance(r.text, r.grid, l.wdth), 0) * l.size; assert(w <= 99.4 && (w > 98 || l.size >= cap - 0.01), `"${l.text}" is ${w}`); }
}
{ const h = typeHtml(`<b>"Tests" & co</b>`); assert(!h.includes("<b>\"") && h.replace(/<[^>]*>/g, "") === "&lt;b&gt;&quot;Tests&quot; &amp; co&lt;/b&gt;", h); }
const cells = (h: string) => hands(h).flat().filter(r => r.grid).map(r => r.text);
assert.deepEqual(cells("A Friend now costs $999 a month"), ["$999"]);
assert.deepEqual(cells("Say “mm-hmm” to an AI. Should GPT-6.3 stop?"), ["“mm-hmm”", "AI", "GPT-6.3"]);
assert.deepEqual(cells("Une IA dit « hum hum »"), ["IA", "«", "hum", "hum", "»"]);
assert.deepEqual(cells("Un Friend coûte 999 $ par mois"), ["999 $"], "a price keeps its sign");
assert.deepEqual(cells("AI’s 5 rules, d’IA."), ["AI", "5", "IA"]);
assert.deepEqual(cells("Jouez avec l'IA"), ["IA"]);
assert.deepEqual(cells("Robots fold shirts"), [], "no machine word, no cells");
assert(/className="ed-plate"><Nameplate led \/><\/Link>/.test(read("src/components/SiteHeader.tsx")) && PLATE.cells.length > 80 && PLATE.ink.startsWith("M"), "the name: AI in cells, Broadsheet in ink");
// The lights in the name: every cell sits on the board, each show lights the letters and ends dark.
assert(PLATE.cells.map(cellOf).every(([c, r]) => c > 0 && c < COLS - 1 && r > 0 && r < ROWS - 1) && new Set(PLATE.cells.map(p => cellOf(p).join())).size === PLATE.cells.length);
for (const s of Object.keys(SHOWS)) {
  const lit = (t: number) => [...board(s, t)].filter(x => x > 0).length;
  assert(lit(0) === 0 && lit(SECONDS - 0.001) < 25 && lit(4) > 60, `${s}: ${lit(4)}`);
  assert([0.7, 2, 3.8].every(t => board(s, t).every((x, i) => x < LIGHTS.length && (x === 0 || s === "hello" || isLetter(i)))), s);
}
// Two papers: no pure white behind text by day, and every colour field has a night of its own.
{ const css = read("src/paper.css"), night = css.slice(css.indexOf("/* 3. Night")); assert(!/--(paper|surface|sheet): #fff/i.test(css)); for (const t of ["--paper", "--sheet", "--sun-f", "--sky-f", "--coral-f"]) assert(new RegExp(`${t}: #`).test(night), t); }

// The story's own photo (26 Dec 2026): it names its photographer, and what we made says so.
const art = { file: "images/x.jpg", small: "images/x-500.jpg", alt: { en: "A street in Toronto", fr: "Une rue de Toronto" }, author: "A. Person", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0", page: "https://commons.wikimedia.org/wiki/File:X.jpg" };
const shot = artImage("x", art), made = artImage("y", { ...art, author: "", license: "", licenseUrl: "", page: "" });
assert(topicPhotoUrl(shot, 480).endsWith("/images/x-500.jpg") && topicPhotoUrl(shot, 960).endsWith("/images/x.jpg") && imageAlt(shot, "fr") === "Une rue de Toronto");
assert(photoOf(shot) && creditLine(shot, "en") === "Photo: A street in Toronto. A. Person, CC BY 4.0", "a photo's caption says what it shows");
assert(!photoOf(made) && creditLine(made, "fr") === "");
for (const f of ["components/look/Photo.tsx", "components/EightyEight.tsx", "lib/topic-images.ts", "components/about/AiUse.tsx", "lib/about/ai-use.ts"]) assert(!/made in code with the help|r[ée]alis[ée]e en code avec l.aide de l.IA, et|Illustration ?:/.test(read(`src/${f}`)), f);
// No stand-in stands beside a story (owner, 26 Dec 2026: no misleading photos, and no toy objects either): its own picture, or none.
for (const d of ["topics", "scenes"]) assert(!existsSync(new URL(`../public/img/${d}`, import.meta.url)), d);
const dressed = (cover: object) => ({ id: "x", cover: { color: "night", motif: "rules", en: { kicker: "", big: "" }, fr: { kicker: "", big: "" }, ...cover } }) as Parameters<typeof photoFor>[0];
assert(photoFor(dressed({})) === null && photoFor(dressed({ art }))?.art === art);
// The newspaper pages (1 Jan 2027): every story without a hand-made page. One picture, photo, words or collage, never two of them.
const pic = { src: "/x.webp", alt: "a \"photo\"" };
const paper = (c: ReturnType<typeof calmCover>, page: 1 | 2 = 1, x: Partial<Page> = {}) => { const k = c as Extract<typeof c, { kind: "calm" }>; return pageHtml({ page, headline: k.headline, dek: "dek", paras: k.paras, facts: [], unknown: [], kicker: "k", date: "d", by: k.by, credit: k.credit, href: k.href, more: k.more, art: k.image ? { kind: "photo", ...k.image, caption: k.photo } : k.quote ? { kind: "quote", quote: k.quote } : { kind: "cut", html: cutHtml(cutFor(plain[0], "en"), "wide") }, next: null, ...x }, "en"); };
const big = (h: string) => [/class="nwp-a"[^>]*><img/, /class="pq"/, /class="kg /].filter(r => r.test(h)).length;
// The announcement's own words (26 Dec 2026): letter for letter, only in their own language, escaped, one mark, and no correction without a person.
const said = { text: "The error rate was 19.9% lower with the <b>Arabic</b> instruction.", mark: "19.9% lower", outlet: "A & B", url: "https://example.org/a", at: "2026-12-18T00:00:00.000Z" };
const spoke = { ...plain[0], cover: { ...plain[0].cover, quote: { en: said } } };
const large = paper(calmCover(spoke, "en", null, "", words5));
assert(large.includes(`<span class="pk is-ring">19.9% lower</span> with the &lt;b&gt;Arabic&lt;/b&gt; instruction.`) && large.includes("From the announcement, A &amp; B, December 18") && !/is-out|<del|<ins/.test(large), large);
assert(paper(calmCover({ ...spoke, cover: { ...spoke.cover, quote: { en: { ...said, mark: "instruction" } } } }, "en", null, "", words5)).includes('pk is-line'), "no number, no ring");
const shown = paper(calmCover(spoke, "en", pic, "Photo: A, CC BY 4.0", words5)), bare = paper(calmCover(plain[0], "en", null, "", words5)), french = paper(calmCover(spoke, "fr", null, "", words5));
assert(shown.includes("CC BY 4.0") && !shown.includes('class="pq"'), "a photo and a quotation never share the page");
assert(bare.includes('class="kg ') && !/nwp-c/.test(bare) && !french.includes('class="pq"'), "no picture, no gap: a collage of its own word; and we never set our own translation as a quotation");
for (const h of [large, shown, bare, french]) assert.equal(big(h), 1, "one large thing");
for (let d = 0; d < 5; d++) assert.equal(calmCover({ ...spoke, createdAt: new Date(Date.UTC(2026, 11, 24 + d)).toISOString() }, "en", null, "", words5).tone, "white", "no colour unless the page asks for it");
assert(!/<i data-t/.test(paper(calmCover({ ...plain[0], en: { ...plain[0].en, headline: "AI wrote 72% of it" } }, "en", null, "", words5))) && /<i data-t/.test(typeHtml("AI wrote 72% of it")), "the calm page speaks in one hand");
{
  // Escaped, numbered, and with a way on. Facts stand on page 2, or its paragraphs when there are none.
  const page = paper(calmCover(plain[0], "en", null, "", words5), 2, { facts: ["One <b>", "Two", "Three", "Four"], unknown: ["When?"], next: { page: 3, label: "The <Brief>", href: "#page-3" } });
  assert(page.includes("One &lt;b&gt;") && !page.includes("Four") && page.includes("The &lt;Brief&gt;") && page.includes('href="#page-3"') && page.includes("What we don't know yet"), page);
  assert(paper(calmCover(plain[0], "en", null, "", words5), 2).includes('<ol class="nwp-f'), "a page without facts still has its text");
  // Each collage says the story's own word and nothing else; the same picture in both languages.
  const say = (id: string, headline: string, en: string, fr = en, small = "things") => ({ id, en: { headline, dek: "" }, cover: { en: { big: en, small }, fr: { big: fr, small } } });
  const kinds: [ReturnType<typeof say>, string][] = [[say("a", "Safeguards for common encryption", "Encryption", "Chiffrement"), "cipher"], [say("b", "An open-source sandbox for agents", "Sandbox"), "boxes"], [say("c", "60 announcements", "60"), "leaves"], [say("d", "A bill of $1.6 billion", "$1.6", "1,6"), "number"], [say("e", "Seven things", "7"), "number"], [say("f", "Ottawa and Cohere", "Cohere"), "jostle"]];
  for (const [x, kind] of kinds) for (const l of ["en", "fr"] as const) assert.equal(cutFor(x, l).kind, kind, x.en.headline);
  assert.equal((cutHtml(cutFor(kinds[2][0], "en"), "square").match(/<i class="is-[abc]"/g) ?? []).length, 60, "as many slips as the story counts");
  assert(cutHtml(cutFor(kinds[3][0], "en"), "square").includes("things"), "a figure never stands alone");
  assert.equal(new Set([0, 1, 2, 3].map(t => cutFor(kinds[5][0], "en", t).kind)).size, 4, "two neighbours never move in the same way");
  for (const w of ["Omni-CoWork", "Zenbook", "Œuvre", "a<b", "", "Jobs in Canada"]) for (const shape of ["banner", "wide", "square"] as const) for (let t = 0; t < 4; t++) { const h = cutHtml(cutFor(say("z", "x", w), "en", t), shape, t); assert(!/NaN|undefined|a<b/.test(h), `${w} ${shape}`); assert.equal(cutLines(w, shape).join("").replace(/\s/g, ""), w.replace(/\s/g, "")); }
  // Every moving part stands still for a reader who wants no motion, and while it is out of view.
  const css = read("src/front.css");
  for (const m of css.matchAll(/([^{}]*)\{[^{}]*animation: (?:ct|kg)-/g)) assert(/\.is-armed/.test(m[1]), m[1]);
  assert(/\.ct\.is-armed:not\(\.is-on\) \* \{ animation-play-state: paused/.test(css));
  const flats = Array.from({ length: 6 }, (_, i) => ({ headline: `H${i}`, line: "l", kicker: "k", credit: "c", href: "/a", minutes: 1, art: { kind: "cut" as const, html: cutHtml(cutFor(plain[i % plain.length], "en", i), "square", i) } }));
  assert.equal((briefHtml(flats, "en", 3).match(/<article/g) ?? []).length, 5);
}
assert.equal(pencilFor(spoke, "en"), null, "on the story's own page the headline is the large thing");
assert(pencilFor({ ...spoke, id: "abguard26" }, "fr")!.fix && Object.entries(COVERS).filter(([, c]) => c.kind === "pencil").length === 1, "words are struck out only on a page made by a person");
for (const t of ["x".repeat(20), "a ".repeat(80)]) for (const v of Object.values(sizes({ text: t, mark: "m".repeat(24) }))) assert(v > 2 && v * 24 * 0.53 <= 92.01, "the marked phrase fits on one line");
for (const f of ["ring", "line", "strike", "two-en", "two-fr"]) assert(existsSync(new URL(`../public/img/pencil/${f}.webp`, import.meta.url)), f);
for (const c of Object.values(COVERS)) if (c.kind === "object") for (const src of [c.image.src, c.shadow].filter(Boolean)) assert(existsSync(new URL(`../public${src}`, import.meta.url)), src);
assert(pickLead([plain[0], { ...spoke, id: "own" }, ...plain.slice(1)])!.story.id === "own", "a story with its own words goes before a plain one");
assert.deepEqual([creditWord({ official: true }, "en"), creditWord({}, "en"), creditWord({ official: true }, "fr")], ["Announced by", "Reported by", "Annoncé par"]);

// The section pages (26 Dec 2026): a stage, headlines, a rail. Everything on them is ours; without code every film and story is a link.
const reel = [film("20", "Who checked the Mars rover route?"), film("21", "The Sir Jack Files #17: The Case"), film("22", "Toronto hospital tests robot nurses"), film("23", "What is new in the lab"), { ...film("19", "Robots at home"), aspect: "16:9" }] as unknown as Original[];
const { panels, used } = sectionStage(plain, reel, "en"), stage = stageHtml(panels, "en", "News"), under = sheetOf(plain, reel, used, "en"), sheet = sheetHtml(under.sheet!, "en");
assert.equal(panels[0].kind, "film", "a film opens the stage");
assert(!/Sir Jack|Robots at home/.test(stage), "the archive and wide films stay off the stage");
assert.equal((stage.match(/data-go=/g) ?? []).length, panels.length);
assert(!/NaN|undefined/.test(stage) && (stage.match(/href="[^"]*"/g) ?? []).every(h => /^href="\/(video|article)\//.test(h)), "only our own pages");
// The composed page (27 Dec 2026): everything that is not on the stage is on the page or behind its button, once.
assert(under.rows.every(r => r.href.startsWith("/article/")) && under.rows.length + under.ids.size === plain.length - [...used].filter(id => plain.some(x => x.id === id)).length, "nothing said twice, nothing lost");
assert(!/NaN|undefined/.test(sheet) && (sheet.match(/href="[^"]*"/g) ?? []).every(h => /^href="\/(video|article)\//.test(h)), "the composed page holds only our own pages");
assert((sheet.match(/class="sh-g"/g) ?? []).length <= 1 && (sheet.match(/<h2/g) ?? []).length === 1, "one outsized number, one lead");
for (const m of sheet.matchAll(/data-rail="(\d+)"/g)) assert(under.films[Number(m[1])], "a film on the page is in the player");
const counted = (big: string, small: string) => figureOf({ ...plain[0], cover: { ...plain[0].cover, en: { kicker: "", big, small }, fr: { kicker: "", big, small } } }, "en");
assert.equal(counted("72%", "of Americans say so")!.share, 72);
assert.equal(counted("40%", "more films than last year")!.share, null, "growth is never drawn as a share");
assert.equal(counted("GPT-6", "a model"), null, "a name is not a number");
assert.equal((lamps(72, "x").match(/<circle/g) ?? []).length, 100); assert.equal((lamps(72, "x").match(/is-off/g) ?? []).length, 28);
assert(firstLetter("Élan <b>").includes('<span class="sr-only">Élan</span>') && !firstLetter("a <b>").includes("<b> "), "a first letter is read as part of its word");
assert(!/Sir Jack/.test(railHtml(under.rail, "fr", "Films")) && headsHtml([{ headline: "<b>", href: "/a", day: "x", credit: "y" }], "en").includes("&lt;b&gt;"));
const nurses = filmStage(reel, "en", 5, [plain.find(x => x.en.headline.startsWith("Toronto hospital"))!].map(x => ({ ...x, createdAt: "2026-12-22T00:00:00Z" })));
assert(!JSON.stringify(nurses).includes("robot nurses"), "a story that is large on the page does not get its film above it too");
const bothLangs = (t: string) => ({ en: t, fr: t }), check = (id: string, status: string) => ({ id, status, claim: bothLangs(`Claim ${id}`), title: bothLangs(id), checkedAt: "2026-12-19", approvedBy: "A Person", sources: [] }) as unknown as RealityCheckEntry;
const marks = stageHtml(claimPanels([check("a", "attributed"), check("b", "refuted")], "en"), "en", "Checked");
assert.equal((marks.match(/is-ring/g) ?? []).length, 1, "only a signed false gets the ring");
assert(marks.indexOf("Claim b") < marks.indexOf("Claim a") && CLAIM_FILMS.length > 3);
for (const f of ["news", "canada", "index"]) assert(!/StoryLink|StoryCard|LatestRail|AdSlot|clusterStories/.test(read(`src/routes/${f}.tsx`)), `${f}: no other outlet's headline, no advertisement`);

// One page for official releases (27 Dec 2026): the minister once, in the reader's language, and a level with nothing is left out and said.
const rel = (id: string, o: object) => ({ id, title: id, link: `https://www.canada.ca/${id}.html`, lang: "en", gov: true, level: "federal", minister: false, sourceId: "gc-en", publishedAt: "2026-12-20T00:00:00Z", ...o }) as unknown as Parameters<typeof releaseParts>[0][number];
const some = [rel("a", { minister: true }), rel("a-fr", { minister: true, lang: "fr" }), rel("b", {}), rel("t", { sourceId: TENDERS }), rel("a2", { link: "https://www.canada.ca/a.html?x=1" })];
const shape = (l: "en" | "fr", x = some) => releaseParts(x, l).parts.map(p => `${p.id}:${p.items.map(s => s.id)}`).join(" ");
assert.equal(shape("en"), "minister:a federal:b tenders:t"); assert.equal(shape("fr").split(" ")[0], "minister:a-fr");
assert(releaseParts(some, "en").federalOnly && !releaseParts([...some, rel("o", { level: "provincial" })], "en").federalOnly && !releaseParts([], "en").federalOnly);
assert(/to: "\/government", statusCode: 301/.test(read("src/routes/ministry.tsx")) && !read("src/components/editions/Section.tsx").includes("/ministry"));
// The large number on Canada counts only programs a reader can ask today; the floating Keeper stays off the pages, its own page in the menu.
assert(openNow().every(p => p.url.startsWith("https://") && p.checked >= "2026-12-01") && !openNow().some(p => ["compute-access", "cifar"].includes(p.id)));
assert(!/^import .*KeeperLauncher/m.test(read("src/components/PageShell.tsx")) && menu.includes("/ask"));

// Fewer pages (owner, 28 Dec 2026): each old address leads to its new place, nothing on the site points at the old ones, and the menu holds none of them.
const MOVED: [string, string, string?][] = [["dispatch.index", "/news"], ["today", "/app"], ["podcast", "/listen"], ["interviews", "/listen", "interviews"], ["watch", "/originals"], ["open-desk", "/standards"], ["how-we-use-ai", "/standards", "ai"], ["manifesto", "/about", "manifesto"], ["values", "/about", "values"]];
const GONE = MOVED.map(([f]) => `/${f.replace(".index", "")}`), files = (d: string): string[] => readdirSync(join(ROOT, d), { withFileTypes: true }).flatMap(e => (e.isDirectory() ? files(`${d}/${e.name}`) : [`${d}/${e.name}`]));
for (const [f, to, hash] of MOVED) assert(new RegExp(`redirect\\(\\{ to: "${to}", ${hash ? `hash: "${hash}", ` : f === "today" ? "search: \\{ sixty: 1 \\}, " : ""}statusCode: 301`).test(read(`src/routes/${f}.tsx`)), `/${f} leads to ${to}`);
for (const f of files("src").filter(f => /\.tsx?$/.test(f) && !/routeTree|fixture/.test(f))) for (const p of GONE) assert(!new RegExp(`(to=|to: |href=|path: |absUrl\\(|localePath\\(|\\["|\\]\\()"?${p}["#)]`).test(read(f)), `${f} still points at ${p}`);
// The words moved whole: the signed manifesto, the protocol, the commitments, and every #name that older links use.
const about = read("src/lib/about/manifesto.ts") + read("src/components/about/Manifesto.tsx"), rules = read("src/lib/about/standards.ts"), std = read("src/routes/standards.tsx") + read("src/components/about/AiUse.tsx") + read("src/components/about/OpenDesk.tsx") + rules;
assert.equal((about.match(/check: \{ en:/g) ?? []).length, 12, "twelve theses, each with its way to catch us");
for (const id of ["statuses", "desk", "ai", "labels", "qa", "ai-desk", "newsroom", "reply", "conflicts", "changes"]) assert(std.includes(`id="${id}"`) || std.includes(`id: "${id}"`), `/standards#${id}`);
for (const id of ["who", "ownership", "values", "manifesto", "contact"]) assert(read("src/routes/about.tsx").includes(`id="${id}"`), `/about#${id}`);

// The owner turned Bodoni Moda down on 1 Jan 2027: no page loads it or names it, and no thin cut of another serif comes in its place.
for (const f of files("src").filter(f => /\.(css|tsx?)$/.test(f) && f !== "src/paper.css")) assert(!/["'](Bodoni|Playfair|Didot)|display(-italic)?\.woff2|"opsz"/.test(read(f)), `${f} sets a headline in hairlines`);
assert(/--font-display-serif: "Literata"/.test(read("src/paper.css")) && !/@font-face[^}]*Bodoni/.test(read("src/paper.css")));

// Titanic 1912 and Chernobyl 1986: the walk in public/lab-apps/ and the page load the same pinned media, and every file the walk's first page names is there.
for (const [name, slug] of [["titanic", "titanic-1912"], ["chernobyl", "chernobyl-1986"]]) {
  const walk = `public/lab-apps/${name}`, first = read(`${walk}/index.html`), parts = readdirSync(join(ROOT, walk, "assets"));
  const sha = read(`src/lib/immersive-${name}.ts`).match(/_MEDIA = "([0-9a-f]{40})"/)![1];
  assert(parts.filter(f => f.endsWith(".js")).some(f => read(`${walk}/assets/${f}`).includes(`civic-scribe-ottawa@${sha}/immersive/${slug}/`)), `the ${name} walk was built for other media: build it again`);
  for (const m of first.matchAll(/\.\/assets\/([^"]+)/g)) assert(parts.includes(m[1]), `the ${name} walk misses ${m[1]}`);
  assert(/noindex/.test(first) && read(`${walk}/film/${slug}.en.vtt`).startsWith("WEBVTT"));
}

// Moving collages (30 Dec 2026): every scene draws in both languages, its pictures are there, and old pictures are named.
{
  const { sceneHtml, SCENES, paperWords, paperNumber } = await import("../src/editions/collage"), { STORY_SCENES } = await import("../src/lib/scenes");
  for (const id of Object.keys(SCENES) as (keyof typeof SCENES)[]) for (const l of ["en", "fr"] as const) {
    const html = sceneHtml(id, l, { claim: `A "claim" <b>`, verdict: "False", lines: [{ text: "One <i>", href: "/a" }] });
    assert(!/undefined|NaN/.test(html), `scene ${id} ${l}`);
    assert(!html.includes("<b>\"") && !html.includes("One <i>"), `scene ${id} escapes its words`);
    for (const [, file] of html.matchAll(/src="(\/img\/[^"]+)"/g)) assert(existsSync(join(ROOT, "public", file)), `${id}: no picture ${file}`);
    if (/titanic|canoe|press\.webp|typewriter|lawyer|earth/.test(html) || id === "watch") assert(SCENES[id].credit?.[l], `${id}: the old picture has no credit`);
  }
  // The globe stays on its own page: it once stood 4 % taller than its scene and touched the lamps above (owner, 31 Dec 2026).
  const css = read("src/collage.css"), globe = css.match(/\.kg-globe \{[^}]*?width: min\((\d+)cqw, (\d+)cqh\)/);
  assert(globe && Number(globe[1]) <= 96 && Number(globe[2]) <= 94, "the globe is larger than its scene");
  assert(/\.kg \{[^}]*overflow: hidden;[^}]*clip-path: inset\(0\)/.test(css), "a scene keeps its pieces inside");
  // A word, a claim and a tag stand in a band of their own; no picture is ever put into it (owner, 1 Jan 2027: pictures and titles ran into each other).
  for (const id of ["news", "canada", "immersive", "desk", "watch", "checked", "ideas", "lawyer"] as const) {
    const [, head] = sceneHtml(id, "en", { claim: "A claim", verdict: "False" }).match(/<div class="kg-hd">([\s\S]*?)<\/div><div class="kg-pc">/)!;
    assert(head && !/<img|kg-glass|kg-horse|kg-press/.test(head), `${id}: a picture in the word's band`);
  }
  assert(/\.kg-s\.is-set > \* \{[^}]*overflow: hidden/.test(css), "a picture stays in its own part");
  assert(/--peek: 0px/.test(read("src/stage.css")), "on a phone the next page stood at the edge as a dark strip");
  for (const s of Object.values(STORY_SCENES)) assert(s in SCENES, `no such scene: ${s}`);
  assert.equal(paperWords("OpenAI plans <2 offices").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(), "OpenAI plans &lt;2 offices", "a cut-out headline still reads as one sentence");
  assert(paperNumber("69 %").includes('<span class="sr-only">69 %</span>'), "a number is read aloud once");
}

// Two style sheets may not use one short class name for two things: the newspaper pages once took .np from the name in the header and shrank it.
{
  const own = (f: string) => new Set([...read(f).matchAll(/\.(nwp|ct|np)(-[a-z0-9]+)?(?![\w-])/g)].map(m => m[0]));
  const front = own("src/front.css"), rest = new Set(files("src").filter(f => f.endsWith(".css") && f !== "src/front.css").flatMap(f => [...own(f)]));
  for (const c of front) assert(!rest.has(c), `front.css and another sheet both use ${c}`);
}

console.log("Editions checks passed.");

// The picture archive (2 Jan 2027): every picture exists, is labelled and credited, and no story or picture comes twice.
{
  const say = (id: string, headline: string, day = "30") => ({ id, createdAt: `2026-12-${day}T10:00:00Z`, en: { headline } });
  for (const p of ARCHIVE) {
    assert(existsSync(new URL(`../public${archiveSrc(p)}`, import.meta.url)), p.id);
    for (const l of ["en", "fr"] as const) assert(p.what[l] && p.alt[l] && archiveLabel(p, l) && !/[–—]/.test(p.what[l]), p.id);
    assert(/CC0|CC BY \d|public domain/.test(p.credit), `${p.id}: a picture without a free licence`);
    assert.equal(!!p.own, archiveLabel(p, "en") === "Photo", "only a photo of the story's own subject is called a photo");
  }
  assert.equal(archiveFor(say("a", "Researchers publish a new paper")), null, "research is not search, and no match means no picture");
  assert.equal(archiveFor(say("a", "Google shares tips for the new year")), null);
  const list = [say("1", "Plain news"), say("2", "A $99 phone"), say("3", "AI Mode in Search"), say("4", "SpaceX satellites"), say("5", "Another phone"), say("6", "A new chip", "02")];
  const pairs = pairsFor(list);
  assert.deepEqual(pairs.map(p => p.story.id), ["4", "2", "3"], "the photo of the subject first, then newest first, nothing older than sixteen days");
  assert.equal(pairsFor(list.slice(0, 3)).length, 0, "two make no page");
  const tile = (p: (typeof ARCHIVE)[number]) => ({ headline: "H <b>", kicker: "k", href: "/a", art: { kind: "old" as const, id: p.id, src: archiveSrc(p), width: p.width, height: p.height, full: p.full, tone: p.tone, alt: p.alt.en, label: archiveLabel(p, "en"), caption: p.what.en, credit: p.credit } });
  const html = picturesHtml(ARCHIVE.slice(0, 7).map(tile), "en", 2, null);
  assert.equal((html.match(/From the archive\./g) ?? []).length, 6);
  assert(!/H <b>|undefined/.test(html));
}
