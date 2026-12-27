/** Official releases: the newest one large, the others in columns beside each other. They open the government's own page: that text is theirs, and we keep no copy of it. */
import { useState } from "react";
import { dayOf } from "@/lib/panels";
import { useLocale } from "@/lib/locale-context";
import type { Story } from "@/lib/news";

export function Releases({ items, first = 7, large = true }: { items: Story[]; first?: number; large?: boolean }) {
  const { locale } = useLocale(), [n, setN] = useState(first), top = large ? items[0] : null, rest = items.slice(top ? 1 : 0, n);
  const link = (s: Story) => <a href={s.link} target="_blank" rel="noopener">{s.title}</a>, small = (s: Story) => <p className="sh-c">{s.source}, {dayOf(s.publishedAt, locale, true)}</p>;
  return (
    <>
      {top && <article className="rls"><h3 className={`sh-h${top.title.length > 78 ? " is-long" : top.title.length > 52 ? " is-mid" : ""}`}>{link(top)}</h3>{small(top)}</article>}
      {rest.length > 0 && <ul className="thr-g">{rest.map(s => <li key={s.id}><h3>{link(s)}</h3>{small(s)}</li>)}</ul>}
      {items.length > n && <button type="button" className="hds-m" onClick={() => setN(x => x + 9)}>{locale === "fr" ? "Plus anciens" : "Older releases"}</button>}
    </>
  );
}
