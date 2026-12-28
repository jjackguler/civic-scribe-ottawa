/**
 * The two pages about the paper (/about and /standards) are a few numbered chapters. Closed, a chapter is its name and one line; the whole text is
 * on the page either way, so search engines and readers without JavaScript have it. An address with a #name opens the chapter that holds it.
 */
import { useEffect, type ReactNode } from "react";
import { useLocale } from "@/lib/locale-context";
import type { Rule } from "@/lib/about/standards";

function openTarget() {
  const id = decodeURIComponent(window.location.hash.slice(1)), el = id && document.getElementById(id);
  if (!el) return;
  for (let d = el.closest("details"); d; d = d.parentElement?.closest("details") ?? null) d.open = true;
  // After the fold has opened and the router has done its own scrolling.
  window.setTimeout(() => el.scrollIntoView({ block: "start" }), 60);
}

export function Chapters({ children }: { children: ReactNode }) {
  useEffect(() => {
    openTarget();
    window.addEventListener("hashchange", openTarget);
    // A second press on a link to the same #name changes nothing in the address, so the press itself is heard too.
    const press = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a[href*='#']") as HTMLAnchorElement | null;
      if (a && a.pathname === window.location.pathname) window.setTimeout(openTarget, 0);
    };
    document.addEventListener("click", press);
    return () => { window.removeEventListener("hashchange", openTarget); document.removeEventListener("click", press); };
  }, []);
  return <div className="chs"><div className="container-mw">{children}</div></div>;
}

export function Chapter({ n, id, title, line, open, children }: { n: number; id: string; title: string; line: string; open?: boolean; children: ReactNode }) {
  return (
    <details id={id} className="ch" open={open}>
      <summary><b aria-hidden="true">{n}</b><span><h2>{title}</h2><small>{line}</small></span><i aria-hidden="true" /></summary>
      <div className="ch-b">{children}</div>
    </details>
  );
}

/** Rules as a list: the name on the left, the words on the right. */
export function Rules({ rules }: { rules: Rule[] }) {
  const { pick } = useLocale();
  return (
    <>
      {rules.map(r => (
        <section key={r.h.en} id={r.id} className="ab-r">
          {/* Older links point here by a previous name (#dispatches). */}
          {r.alias && <span id={r.alias} aria-hidden="true" />}
          <h3>{pick(r.h)}</h3>
          <div>{r.p.map(p => <p key={p.en}>{pick(p)}</p>)}</div>
        </section>
      ))}
    </>
  );
}
