/**
 * The picture beside a story: its own, or none. Owner, 26 Dec 2026, on a photo of a Toronto building
 * beside a story about OpenAI's Toronto office: "This photo is misleading! Never!" So a real photo runs
 * only when it shows the story's own subject (scripts/newsroom/photo.ts checks that) and its caption
 * says what it is. The same day the owner turned down the 3D objects that stood in for photos ("are we
 * making a newspaper with children's toys?"), so there is no library any more: no stock photos, no
 * stand-in pictures. A story without a picture of its own runs on its words.
 *
 * Pure module: safe on the server and in the browser.
 */
import { NEWSROOM_RAW, type NewsroomSummary, type StoryArt } from "./newsroom-types";

export type TopicImage = {
  id: string;
  /** What the picture shows, for screen readers and photo captions. */
  alt: { en: string; fr: string };
  /** Where it lives in the newsroom's store. */
  art: StoryArt;
};

export const artImage = (id: string, a: StoryArt): TopicImage => ({ id: `art-${id}`, alt: a.alt, art: a });
/** The story's own picture, or none. */
export const photoFor = (s: Pick<NewsroomSummary, "id" | "cover">): TopicImage | null => (s.cover?.art ? artImage(s.id, s.cover.art) : null);
export const imageAlt = (t: TopicImage, locale: "en" | "fr") => t.alt[locale];
/** A real photo, with its credit; null for a picture we made. */
export const photoOf = (t: TopicImage): StoryArt | null => (t.art.license ? t.art : null);
/** A photo's caption says what it shows, so nobody has to guess. */
export const photoCaption = (a: StoryArt, locale: "en" | "fr") => `${locale === "fr" ? "Photo :" : "Photo:"} ${a.alt[locale].replace(/\.$/, "")}.`;
/** Caption and credit as one line of text, where it can't carry links. Empty for our own illustrations: they run without a line (owner, 26 Dec 2026). */
export const creditLine = (t: TopicImage, locale: "en" | "fr") => { const a = photoOf(t); return a ? `${photoCaption(a, locale)} ${a.author}, ${a.license}` : ""; };

/** The file in the newsroom's store: about 1280 or 500 pixels wide. */
export const topicPhotoUrl = (t: TopicImage, width: 960 | 480) => `${NEWSROOM_RAW}/${(width === 960 ? t.art.file : t.art.small).replace(/^\/+/, "")}`;
