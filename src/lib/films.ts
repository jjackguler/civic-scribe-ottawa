/** Which films hang on the front page as lamps: the newest, in the reader's language where there is a choice. */
import type { Film } from "@/editions/lamps";
import { isSirJack, originalLang, videoSlug, type Original } from "./originals-types";
import { localePath } from "./seo";

export function filmsFor(items: Original[], locale: "en" | "fr", max = 8): Film[] {
  const own = items.filter(o => o.fileUrl && o.posterUrl && o.kind !== "titles" && !isSirJack(o)).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  // Films are in English unless their title says otherwise. French readers get the French ones first; English readers none of them.
  const fr = own.filter(o => originalLang(o) === "fr"), en = own.filter(o => originalLang(o) !== "fr");
  return (locale === "fr" ? [...fr.slice(0, 2), ...en] : en).slice(0, max).map(o => ({ id: o.id, title: o.title, seconds: o.durationSec, poster: o.posterUrl!, video: o.fileUrl!, href: localePath(`/video/${videoSlug(o)}`, locale) }));
}
