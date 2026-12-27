/**
 * What stands on a section page: which films and summaries go on its stage, and which headlines under it.
 * Only our own things: newsroom summaries, films, signed checks. No other outlet's headline (owner, 26 Dec 2026).
 * Pure module: the server, the browser, the tests and the example pages use the same code.
 */
import type { Film, FilmPanel, Head, Panel } from "@/editions/stage";
import { calmCover, coverOf } from "./cover-specs";
import { deskOfOriginal, type DeskId } from "./desks";
import { BYLINE, creditWord, type NewsroomSummary } from "./newsroom-types";
import { isSirJack, originalLang, videoSlug, type Original } from "./originals-types";
import { STAMP_SHORT, type RealityCheckEntry } from "./reality-check-schema";
import { localePath } from "./seo";
import { creditLine, imageAlt, photoFor, topicPhotoUrl } from "./topic-images";

type L = "en" | "fr";
const MORE = { en: "The full summary and its sources", fr: "Le résumé complet et ses sources" };
const day = (iso: string, l: L, year = false) => new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso).toLocaleDateString(l === "fr" ? "fr-CA" : "en-CA", { month: "long", day: "numeric", ...(year ? { year: "numeric" as const } : {}), timeZone: "America/Toronto" });

/** Films with a file of their own, newest first, in the reader's language where there is a choice. */
export function playable(items: Original[], l: L): Original[] {
  const own = items.filter(o => o.fileUrl && o.posterUrl && o.kind !== "titles").sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  return own.filter(o => (originalLang(o) === "fr" ? l === "fr" : true));
}
export const asFilm = (o: Original, l: L): Film => ({ id: o.id, title: o.title, seconds: o.durationSec, poster: o.posterUrl!, video: o.fileUrl!, href: localePath(`/video/${videoSlug(o)}`, l), wide: o.aspect === "16:9" });
/** The daily newspaper collages read well small and look alike large: the stage takes films with a picture of their own first. */
const collage = (o: Original) => /newspaper pages/i.test(o.credits ?? "");
/** Upright films for a stage, best pictures first. The Sir Jack archive stays in its archive. */
export function forStage(items: Original[], l: L): Original[] {
  const list = playable(items, l).filter(o => !isSirJack(o) && o.aspect !== "16:9");
  return [...list.filter(o => !collage(o)), ...list.filter(collage)];
}
const names = (o: Original) => o.sources.map(s => s.name.replace(/\s*[(·].*$/, "").replace(/,\s*\d{1,2} [A-Z][a-z]+ \d{4}$/, "").replace(/,\s*(preprint|via)\b.*$/i, "").trim()).filter((x, i, a) => x && a.indexOf(x) === i).slice(0, 2).join(", ");
export function filmPanel(o: Original, l: L): FilmPanel {
  const film = asFilm(o, l), from = names(o), captions = /^no narration/i.test(o.voice);
  const how = captions ? (l === "fr" ? "Sous-titres" : "Captions") : l === "fr" ? "Voix d'IA" : "AI voice";
  return { kind: "film", film, by: l === "fr" ? "Film d'AI Broadsheet" : "AI Broadsheet film", credit: from ? `${how}, ${l === "fr" ? "d'après" : "from"} ${from}.` : `${how}.`, href: film.href, more: l === "fr" ? "Texte et sources" : "Text and sources" };
}

const STOP = new Set("about after again against also among because been being from have into more most over said says than that their them then there these they this those through under what when where which while will with would your plans report reports reported canada canadian openai google microsoft".split(" "));
const tokens = (t: string) => new Set(t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/[^a-z0-9]+/).filter(w => w.length >= 4 && !STOP.has(w)));
/** Our film on this very story: it links to it, or it came within four days and shares at least three telling words. */
export function filmOn(s: NewsroomSummary, films: Original[]): Original | undefined {
  const linked = films.find(o => [o.readMore?.url, o.readMore?.urlFr].some(u => u?.includes(`/article/${s.slug.en}`) || u?.includes(`/article/${s.slug.fr}`)));
  if (linked) return linked;
  const want = tokens(s.en.headline);
  return films.find(o => Math.abs(Date.parse(o.publishedAt) - Date.parse(s.createdAt)) < 4 * 86_400_000 && [...tokens(o.title)].filter(w => want.has(w)).length >= 3);
}

export function storyPanel(s: NewsroomSummary, l: L, sun = false): Panel {
  const x = { paras: [], by: BYLINE[l], credit: `${creditWord(s, l)} ${s.outlets.slice(0, 3).join(", ")}.`, href: localePath(`/article/${s.slug[l]}`, l), more: MORE[l] };
  const base = { by: x.by, credit: x.credit, href: x.href, more: x.more }, image = photoFor(s);
  const c = coverOf(s.id, l, x) ?? calmCover(s, l, image && { src: topicPhotoUrl(image, 960), alt: imageAlt(image, l) }, image ? creditLine(image, l) : "", x);
  if (c.kind === "object") return { ...base, kind: "picture", shape: c.shape, headline: c.headline, image: c.image, caption: c.note ? `${c.note.lead} ${c.note.text}` : "" };
  if (c.kind === "calm" && c.image) return { ...base, kind: "picture", shape: "photo", headline: c.headline, image: c.image, caption: c.photo };
  const quote = c.kind === "quote" || c.kind === "calm" ? c.quote : null;
  return { ...base, kind: "words", tone: sun ? "sun" : "white", headline: c.headline, quote };
}

/** Black, white, yellow, black, white: a film first, never two fields of one colour side by side when it can be helped. */
export function weave(stories: NewsroomSummary[], films: Original[], l: L): { panels: Panel[]; used: Set<string> } {
  const three = stories.slice(0, 3), words = three.find((s, i) => i > 0 && storyPanel(s, l).kind === "words"), order = words ? [three[0], words, ...three.filter(s => s !== three[0] && s !== words)] : three;
  const onStage = films.filter(o => !three.some(s => filmOn(s, [o]))).slice(0, 2), tell = order.map((s, i) => storyPanel(s, l, i === 1)), show = onStage.map(o => filmPanel(o, l));
  return { panels: [show[0], tell[0], tell[1], show[1], tell[2]].filter((p): p is Panel => !!p), used: new Set([...three.map(s => s.id), ...onStage.map(o => o.id)]) };
}

/** A section's stage. On News the films about Canada are left to the Canada page while there are others. */
export function sectionStage(stories: NewsroomSummary[], originals: Original[], l: L, desk?: DeskId) {
  const all = forStage(originals, l), here = desk ? all.filter(o => deskOfOriginal(o) === desk) : all.filter(o => deskOfOriginal(o) !== "canada");
  return weave(stories, here.length > 1 ? here : desk ? here : all, l);
}
/** Films only. `told`: summaries already large on the same page, whose own film would say it twice. */
export const filmStage = (originals: Original[], l: L, n = 5, told: NewsroomSummary[] = []): Panel[] => forStage(originals, l).filter(o => !told.some(s => filmOn(s, [o]))).slice(0, n).map(o => filmPanel(o, l));

export function headOf(s: NewsroomSummary, l: L, films: Original[] = [], rail: Film[] = []): Head {
  const o = filmOn(s, films), index = o ? rail.findIndex(f => f.id === o.id) : -1;
  return {
    headline: s[l].headline, href: localePath(`/article/${s.slug[l]}`, l), day: day(s.createdAt, l), credit: `${creditWord(s, l)} ${s.outlets.slice(0, 2).join(", ")}`,
    film: o && index >= 0 ? { index, poster: rail[index].poster, title: rail[index].title, href: rail[index].href } : null,
  };
}

/** The claims we checked, one a page. Only a signed "false" gets the ring; nothing else is called a verdict. */
export function claimPanels(entries: RealityCheckEntry[], l: L): Panel[] {
  const tones = ["black", "white", "sun"] as const, falseFirst = [...entries].sort((a, b) => Number(b.status === "refuted") - Number(a.status === "refuted"));
  return falseFirst.slice(0, 6).map((e, i) => ({
    kind: "claim", tone: tones[i % 3], claim: e.claim[l], verdict: (e.stamp ?? STAMP_SHORT[e.status])[l], out: e.status === "refuted",
    by: l === "fr" ? `Vérifié le ${day(e.checkedAt, l, true)}` : `Checked ${day(e.checkedAt, l, true)}`, credit: l === "fr" ? `par ${e.approvedBy}.` : `by ${e.approvedBy}.`, href: `#${e.id}`, more: l === "fr" ? "Ce que nous avons trouvé" : "What we found",
  }));
}
/** Films that set what is known beside what is only claimed. Chosen by hand. */
export const CLAIM_FILMS = ["202612250234-open-seconds-03-wildfire-map", "202612231203-open-seconds-02-burnt-scroll", "202612231201-open-seconds-01-bell-regina", "202612211135-mars-route", "202612231200-ai-agent-skill-traps", "202611240501-first-jobs-explainer"];
export { day as dayOf };

/** Everything under a section's stage: the headlines that are left, and the films for the rail. `films` is the player's order. */
export function underStage(stories: NewsroomSummary[], originals: Original[], used: Set<string>, l: L, desk?: DeskId) {
  const ours = playable(originals, l).filter(o => !isSirJack(o)), free = ours.filter(o => !used.has(o.id)), near = desk ? free.filter(o => deskOfOriginal(o) === desk) : [];
  const rail = [...near, ...free.filter(o => !near.includes(o))].slice(0, 12), films = [...rail, ...ours.filter(o => !rail.includes(o))].map(o => asFilm(o, l));
  return { rows: stories.filter(s => !used.has(s.id)).map(s => headOf(s, l, ours, films)), rail: films.slice(0, rail.length), films };
}
