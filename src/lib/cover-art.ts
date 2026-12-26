/**
 * Which story leads the front page, and how it is dressed. No hand is needed on an ordinary day:
 *   1. a page a person composed for one of the newest stories (cover-specs.ts), for a day and a half
 *   1b. a story with its own picture or its announcement's own words in large type, for a day and a half
 *   2. a cut-paper cover drawn for one of the newest stories (listed below, shown for five days)
 *   3. else the newest story on its headline
 * 1b and 3 are the calm page (calmCover): one large thing, no colour.
 * To add a drawn cover: put the picture in public/img/editions, add the story's id here, and trace
 * the two outlines (left and right half) that the text runs around. A cover may carry a shorter headline.
 */
import type { Bi } from "./i18n";
import { COVERS } from "./cover-specs";
import type { Tone } from "@/editions/covers";
import type { NewsroomSummary } from "./newsroom-types";

export type CoverArt = { src: string; width: number; height: number; alt: Bi; left: string; right: string; label: Bi; headline?: Bi };

export const COVER_ART: Record<string, CoverArt> = {
  "1fc3r9e": {
    src: "/img/editions/cake.webp", width: 1100, height: 1226,
    alt: { en: "Cut-paper picture: a three-tier wedding cake made of computer chips, with two mouse pointers as bride and groom on top", fr: "Image en papier découpé : un gâteau de mariage à trois étages fait de puces, avec deux curseurs de souris en mariés au sommet" },
    left: "polygon(100% 0,62% 0,62% 28%,65% 28%,65% 46%,46% 47%,46% 66%,24% 67%,24% 88%,11% 89%,11% 96%,60% 97%,60% 100%,100% 100%)",
    right: "polygon(0 0,34% 0,36% 28%,35% 28%,35% 46%,54% 47%,54% 66%,76% 67%,76% 88%,89% 89%,89% 96%,40% 97%,40% 100%,0 100%)",
    headline: { en: "Told to improve chips, they planned a wedding", fr: "Chargés d'améliorer des puces, ils ont planifié un mariage" },
    label: { en: "Picture drawn with AI help", fr: "Image dessinée avec l'aide de l'IA" },
  },
};

/**
 * The page's two leads, a white page and a yellow one under it (owner, 26 Dec 2026: "white and that yellow suit the page").
 * One yellow page a day, never two together, and always on words: a story with a photo has its picture already.
 *   - Second is a fresh page made by hand, if there is one, in its own colour; else the newest story without a photo, on yellow.
 *   - If the first page is a coloured one, the second stays white.
 */
export function pickLeads(items: NewsroomSummary[]): { lead: Lead | null; second: Lead | null } {
  const lead = pickLead(items);
  if (lead?.dress !== "cover") return { lead, second: null };
  const others = items.filter(s => s.id !== lead.story.id), calm = lead.tone === "white", now = Date.parse(items[0].createdAt);
  const hand = others.slice(0, 20).find(s => COVERS[s.id] && now - Date.parse(s.createdAt) <= FRESH && (calm || COVERS[s.id].tone === "white"));
  const story = hand ?? others.slice(0, 5).find(s => !s.cover?.art) ?? others[0];
  if (!story) return { lead, second: null };
  return { lead, second: { story, dress: "cover", tone: COVERS[story.id]?.tone ?? (calm && !story.cover?.art ? "sun" : "white") } };
}

/** `tone`: the field the page lies on. */
export type Lead = { story: NewsroomSummary; dress: "cover" | "art"; tone: Tone };

const DAY = 86_400_000;
/** A page of its own lasts a day and a half. */
const FRESH = 1.5 * DAY;

/** `items` newest first. Ages are measured from the newest story, so server and browser always agree. */
export function pickLead(items: NewsroomSummary[]): Lead | null {
  if (!items.length) return null;
  const now = Date.parse(items[0].createdAt), age = (s: NewsroomSummary) => now - Date.parse(s.createdAt);
  // A page made by hand beats one the paper composed by itself.
  const fresh = items.slice(0, 20).filter(s => age(s) <= FRESH), cover = fresh.find(s => COVERS[s.id]);
  if (cover) return { story: cover, dress: "cover", tone: COVERS[cover.id].tone };
  const own = fresh.slice(0, 5).find(s => s.cover?.art || s.cover?.quote);
  if (own) return { story: own, dress: "cover", tone: "white" };
  const drawn = items.slice(0, 20).find(s => COVER_ART[s.id] && age(s) <= 5 * DAY);
  if (drawn) return { story: drawn, dress: "art", tone: "white" };
  return { story: items[0], dress: "cover", tone: "white" };
}

const FRENCH = /\b(le|les|des|une|qui|est|pour|dans|aux|selon|avec)\b/gi;
/** False when a summary's text on this side of the site is in the other language (it happened on 21 Dec 2026): such a story waits for its fix off the front page. */
export function readsRight(s: NewsroomSummary, locale: "en" | "fr"): boolean {
  const c = s[locale], text = `${c.headline} ${c.dek} ${c.news}`, hits = (text.match(FRENCH) ?? []).length, words = text.split(/\s+/).length;
  return locale === "en" ? hits / words < 0.06 : words < 12 || hits / words > 0.03;
}

/** Where to break the text so that each side of the picture gets about half the words, and never an empty side. */
export function halfOf(paras: string[]): number {
  const total = paras.join("").length;
  let run = 0, best = 1, gap = Infinity;
  paras.slice(0, -1).forEach((p, i) => { run += p.length; const d = Math.abs(run - total / 2); if (d < gap) { gap = d; best = i + 1; } });
  return best;
}
