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
import { COVER_ART, halfOf, pickLead, pickLeads, readsRight } from "../src/lib/cover-art";
import { autoCover, COVERS, coverOf, cutCover } from "../src/lib/cover-specs";
import { filmsFor } from "../src/lib/films";
import { coverHtml, CUTS } from "../src/editions/covers";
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
import { IDEAS, pictureAlt, pictureFor, PICTURE_TONES, pictureSvg, pictureUrl, readPicture, THINGS } from "../src/editions/pictures";
import { DRAWN_CREDIT, drawnImage, imageAlt, topicPhotoUrl } from "../src/lib/topic-images";
import { creditWord, type NewsroomSummary } from "../src/lib/newsroom-types";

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

// The lead: a page composed for the story, a drawn cover while it is fresh, a number, else the photo cut to shape. Never nothing.
assert.equal(pickLead([]), null);
function counted0() { return [...plain.slice(0, 2), story(2, 6, "72%"), ...plain.slice(3)]; }
const plain = HEADLINES.map((_, i) => story(i, i * 3));
assert.deepEqual([pickLead(plain)!.story.id, pickLead(plain)!.dress], ["s0", "cover"]);
assert.deepEqual([pickLeads(plain).second!.story.id, pickLeads(plain).second!.dress], ["s1", "photo"], "the second story never repeats the first");
assert.equal(pickLeads(counted0()).second, null, "a number stands alone");
const counted = [...plain.slice(0, 2), story(2, 6, "72%"), ...plain.slice(3)];
assert.deepEqual([pickLead(counted)!.story.id, pickLead(counted)!.dress], ["s2", "number"]);
assert.equal(pickLead([...plain.slice(0, 2), story(2, 6, "GPT-6.3"), ...plain.slice(3)])!.dress, "cover", "a version is not a number");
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
  assert(html.includes("One &lt;b&gt;paragraph&lt;/b&gt;.") && !/undefined|NaN/.test(html), `${id} ${l}`);
  assert(spec.headline[l].length <= 64 && spec.dek[l].length > 20, `${id} ${l}: headline fits a poster`);
}
const doors = coverHtml(coverOf("1qsgg1r", "en", words5)!);
assert.equal((doors.match(/class="cv-door"/g) ?? []).length, 12, "twelve services, twelve doors");
const hung = coverHtml(coverOf("e0lppk", "en", words5)!), scale = [...hung.matchAll(/--d:([\d.]+)/g)].map(m => Number(m[1]));
assert(Math.abs(scale[0] ** 2 - 129 / 999) < 0.002 && scale[2] === 1, "area follows the price");
const jump = { ...story(0, 0), en: { ...story(0, 0).en, news: "The fee rose from $249 to $999 a month." }, fr: { ...story(0, 0).fr, news: "Le tarif passe de 249 $ à 999 $ par mois." } };
for (const l of ["en", "fr"] as const) { const c = autoCover(jump, l, words5); assert(c?.kind === "hang" && c.items[0].value === 249 && c.items[1].value === 999, l); }
assert.equal(autoCover(plain[0], "en", words5), null, "no shape, no invented one");
for (let d = 0; d < 6; d++) { const c = cutCover({ ...plain[0], createdAt: new Date(Date.UTC(2026, 11, 24 + d)).toISOString() }, "en", { src: "/x.webp", alt: "a \"photo\"" }, "Photo: A, CC BY 4.0", words5); assert(coverHtml(c).includes(`polygon(${CUTS[c.kind === "cut" ? c.shape : 0]})`) && coverHtml(c).includes("CC BY 4.0")); }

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
for (const to of ["/news", "/dispatch", "/week", "/canada", "/ministry", "/government", "/funding", "/reality-check", "/ledger", "/open-desk", "/manifesto", "/standards", "/corrections", "/editor", "/desk", "/interviews", "/listen", "/immersive", "/originals", "/sir-jack", "/labs", "/labs/young", "/learn", "/glossary", "/tools", "/showcase", "/app", "/ask", "/how-we-use-ai", "/about", "/newsletter", "/tips", "/advertise", "/ideas", "/authors", "/back-page"]) assert(menu.includes(to), `missing from the menu: ${to}`);
assert.equal((sections.match(/^    id: "/gm) ?? []).length, 7, "seven sections");

// Pictures named in the new pages exist, and none is heavy.
for (const f of readdirSync(join(ROOT, "public/img/editions"))) assert(readFileSync(join(ROOT, "public/img/editions", f)).length < 110_000, `${f} is over 110 KB`);
for (const p of ["src/components/editions/Front.tsx", "src/components/editions/FilmLead.tsx", "src/components/SiteHeader.tsx", "src/routes/ideas.tsx", "src/editions.css"]) {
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

// The story's own picture (26 Dec 2026): every idea with every thing draws, small and whole, in two languages.
const FIG: Record<string, number[]> = { wait: [14], gap: [3, 2.2], many: [4, 10], less: [1, 5] };
for (const idea of IDEAS) for (const [i, thing] of THINGS.entries()) {
  const p = readPicture({ idea, thing, other: thing === "page" ? "chip" : "page", tone: PICTURE_TONES[i % PICTURE_TONES.length], figure: FIG[idea] })!;
  assert.equal(p.idea, idea, `${idea} ${thing}`);
  for (const still of [true, false]) {
    const svg = pictureSvg(p, { still });
    assert(!/undefined|NaN|Infinity|null/.test(svg), `${idea} ${thing}: a hole in the drawing`);
    assert(svg.startsWith("<svg") && svg.endsWith("</svg>") && svg.length < 14_000, `${idea} ${thing}: ${svg.length} characters`);
    assert(!/<(script|foreignObject|text)|<image(?![^>]*="data:image\/png)|https?:\/\/(?!www\.w3\.org)/.test(svg), "nothing is loaded and nothing is written in a picture");
    assert(still ? !svg.includes("@keyframes") : svg.includes("prefers-reduced-motion"), "motion rests when the reader asks");
  }
  assert(pictureAlt(p, "en").length > 15 && pictureAlt(p, "fr").length > 15 && pictureAlt(p, "en") !== pictureAlt(p, "fr"));
}
// A figure is drawn to scale or not at all.
assert.equal(readPicture({ idea: "gap", thing: "shield" })!.idea, "show");
assert.equal(readPicture({ idea: "many", thing: "globe", figure: [12, 10] })!.idea, "show");
assert.equal(readPicture({ idea: "wait", thing: "phone", figure: [400] })!.idea, "show");
assert.equal(readPicture({ idea: "weigh", thing: "phone" })!.idea, "show");
assert.equal(readPicture({ idea: "open", thing: "robot face" }), null);
assert.equal(readPicture("a photo of a man"), null);
assert.deepEqual(pictureFor("Toronto gets a new OpenAI office", "", "x").thing, "town");
// It takes the place of the photo everywhere, says we drew it, and its edges are only torn, never cut into.
const mine = { ...plain[0], cover: { ...plain[0].cover, picture: readPicture({ idea: "open", thing: "town", tone: "sky" })! } };
const ours = drawnImage(mine.id, mine.cover.picture);
assert(topicPhotoUrl(ours, 480).startsWith("data:image/svg+xml") && imageAlt(ours, "fr") === pictureAlt(mine.cover.picture, "fr"));
assert(read("src/components/look/Photo.tsx").includes("if (s.cover?.picture) return drawnImage("), "the story's own picture goes before a photo");
const torn = cutCover(mine, "en", { src: pictureUrl(mine.cover.picture), alt: "a", drawn: true }, DRAWN_CREDIT.en, words5);
assert(torn.kind === "cut" && torn.shape === 4 && coverHtml(torn).includes("Picture drawn in code by AI Broadsheet"));
assert.deepEqual([creditWord({ official: true }, "en"), creditWord({}, "en"), creditWord({ official: true }, "fr")], ["Announced by", "Reported by", "Annoncé par"]);

console.log("Editions checks passed.");
