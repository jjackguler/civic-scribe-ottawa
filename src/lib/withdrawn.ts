/**
 * Other publishers' stories the editor has taken off the site. A withdrawn story is dropped from the
 * desk everywhere it could show (front page, section pages, search, feeds, the app, both languages),
 * and its /story page answers 410 (see gone.ts).
 *
 * `id` is the last part of the story's address on our site (/story/<id>). `title` catches the same
 * piece when it comes back at another address or through another outlet.
 */
export const WITHDRAWN: { id: string; title: string; on: string }[] = [
  // Editor, 24 Dec 2026: unsuitable picture and subject for a family-safe paper.
  { id: "o2mycs", title: "In defense of OpenAI's anti-capitalist poet AI agents", on: "2026-12-24" },
];

const key = (t: string) => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const IDS = new Set(WITHDRAWN.map(w => w.id));
const TITLES = new Set(WITHDRAWN.map(w => key(w.title)));

export const isWithdrawn = (s: { id: string; title: string }) => IDS.has(s.id) || TITLES.has(key(s.title));
