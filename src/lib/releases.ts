/** What stands on /government, in order. A part with nothing in it is left out; `federalOnly` says so when no province or city has anything.
    `stories` come in the reader's order (news.ts byLocale). */
import type { Story } from "./news-engine";
import type { Locale } from "./i18n";

export type ReleasePart = { id: string; name: string; short: string; first: number; items: Story[] };
export const TENDERS = "canadabuys-ai";

export function releaseParts(stories: Story[], locale: Locale): { parts: ReleasePart[]; federalOnly: boolean } {
  const fr = locale === "fr", all = stories.filter(s => s.gov), tender = (s: Story) => s.sourceId === TENDERS;
  const level = (l: Story["level"]) => all.filter(s => s.level === l && !s.minister && !tender(s));
  // The minister's releases come in both languages: the reader's own, when there is one.
  const mine = all.filter(s => s.minister), own = mine.filter(s => s.lang === locale), minister = own.length ? own : mine;
  // The federal feed carries the minister's releases a second time.
  const key = (s: Story) => s.link.replace(/[?#].*$/, ""), told = new Set(mine.map(key));
  const provincial = level("provincial"), municipal = level("municipal");
  const parts: ReleasePart[] = [
    { id: "minister", name: fr ? "Le ministre de l'IA, Evan Solomon" : "The AI minister, Evan Solomon", short: fr ? "Ministre" : "Minister", first: 7, items: minister },
    { id: "federal", name: fr ? "Ailleurs au gouvernement fédéral" : "Elsewhere in the federal government", short: fr ? "Fédéral" : "Federal", first: 6, items: level("federal").filter(s => !told.has(key(s))) },
    { id: "provinces", name: "Provinces", short: "Provinces", first: 6, items: provincial },
    { id: "cities", name: fr ? "Villes" : "Cities", short: fr ? "Villes" : "Cities", first: 6, items: municipal },
    { id: "tenders", name: fr ? "Appels d'offres fédéraux sur l'IA" : "Federal tenders for AI", short: fr ? "Appels d'offres" : "Tenders", first: 3, items: all.filter(tender) },
  ].filter(x => x.items.length);
  return { parts, federalOnly: parts.length > 0 && !provincial.length && !municipal.length };
}
