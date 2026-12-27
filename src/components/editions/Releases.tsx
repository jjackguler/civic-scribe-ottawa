/** Official releases as quiet headlines. They open the government's own page: that text is theirs, and we keep no copy of it. */
import { Heads } from "./Section";
import { dayOf } from "@/lib/panels";
import { useLocale } from "@/lib/locale-context";
import type { Story } from "@/lib/news";

export function Releases({ items, first }: { items: Story[]; first?: number }) {
  const { locale } = useLocale();
  return <Heads first={first} rows={items.map(s => ({ headline: s.title, href: s.link, day: dayOf(s.publishedAt, locale, true), credit: s.source, out: true }))} />;
}
