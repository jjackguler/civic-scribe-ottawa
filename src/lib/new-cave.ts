/**
 * Passages from The New Cave (Cem Jack Guler), exactly as printed. The book exists in English only,
 * so French pages show them in English and say so. Never edit, shorten or translate a passage here.
 *
 * The book has no section of its own on the site (owner, 24 Dec 2026): each passage is an article in
 * Ideas under a headline we wrote, and stands inside a news story when the story is about its subject.
 */
import type { Bi } from "./i18n";

export const CAVE = {
  bar: { text: ["The barrier that has fallen is execution.", "Judgment has not fallen, and where execution becomes cheap, judgment becomes the whole of the difference."], at: "Chapter 17, Use It Without Belonging to It" },
  gap: { text: ["If a definition of the human being has to be revised every time something else performs one of its entries, then the definition was never describing a human being. It was describing a", "gap."], at: "Chapter 18, The Human After AI" },
  door: { text: "We do not ordinarily measure a grandmother’s worth by whether she is faster than her grandson, or a child’s by whether an adult can do more.", at: "Epilogue, From Cave to Civilization" },
  kite: { text: "The oldest counsel about opinions is not to hold them lightly… It is to keep them at a distance from yourself, so that when one of them turns out to be wrong there is somebody left over to notice.", at: "Chapter 11, Do Not Become Your Opinion" },
  acts: { open: "A person’s whole standing in relation to other people runs through those few acts:", list: [["what they", "agreed", "to,"], ["what they", "promised,", ""], ["what they", "admitted,", ""], ["what they", "released,", ""], ["what they were prepared to be", "answerable", "for."]] },
} as const;

export type Passage = keyof typeof CAVE;

/** Our headlines over the excerpts. They are ours, not the book's. */
export const HEADS: Record<Passage, Bi> = {
  bar: { en: "Doing got cheap. Judging did not", fr: "Faire ne coûte presque plus rien. Juger, si" },
  gap: { en: "You are not a list of things machines can’t do yet", fr: "Vous n'êtes pas la liste de ce que les machines ne savent pas encore faire" },
  door: { en: "Nobody loves a grandmother for her speed", fr: "On n'aime pas une grand-mère pour sa vitesse" },
  kite: { en: "Keep your opinions on a long string", fr: "Tenez vos opinions au bout d'une longue ficelle" },
  acts: { en: "Five things that will always have your name on them", fr: "Cinq choses qui porteront toujours votre nom" },
};

/** The passage as running text. */
export const passageText = (k: Passage): string => (k === "acts" ? `${CAVE.acts.open} ${CAVE.acts.list.map(x => x.filter(Boolean).join(" ")).join(" ")}` : Array.isArray(CAVE[k].text) ? (CAVE[k].text as readonly string[]).join(" ") : (CAVE[k].text as string));

/** Where it comes from, said the same way everywhere. */
export const passageCredit = (k: Passage, l: "en" | "fr"): string => {
  const at = "at" in CAVE[k] ? (CAVE[k] as { at: string }).at.split(",")[0].toLowerCase() : "";
  return l === "fr" ? `Tiré de The New Cave, de Cem Jack Guler${at ? `, ${at.replace("chapter", "chapitre").replace("epilogue", "épilogue")}` : ""}, en anglais. Le titre est de nous.` : `From The New Cave by Cem Jack Guler${at ? `, ${at}` : ""}. The headline is ours.`;
};

/**
 * News stories that carry a passage, picked by hand: a word match put them beside stories they had
 * nothing to do with. Add a story here only when a reader would see why at once.
 */
const BESIDE: Record<string, Passage> = {
  abmars26: "bar", // Engineers check every drive the AI plans on Mars
  "1fc3r9e": "bar", // Agents left the job; people had to notice
};
export const passageFor = (storyId: string): Passage | null => BESIDE[storyId] ?? null;
