/**
 * Small, quiet motion: elements marked data-reveal get data-reveal="in" the first time they
 * scroll into view (CSS in styles.css does the rest: stamps land, markers sweep, sections rise).
 * Also the theme toggle and a copy-to-clipboard button. All motion stops under
 * prefers-reduced-motion, and content is visible without JavaScript (the boot script adds
 * html.reveal-ready, which is what hides not-yet-revealed elements).
 */
import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { useRouterState } from "@tanstack/react-router";
import { readTheme, resolvedDark, setTheme } from "@/lib/theme";
import { useLocale } from "@/lib/locale-context";

export function RevealObserver() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") {
      document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => (el.dataset.reveal = "in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).dataset.reveal = "in";
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.15 },
    );
    const scan = () =>
      document.querySelectorAll<HTMLElement>('[data-reveal]:not([data-reveal="in"])').forEach((el) => io.observe(el));
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [path]);
  return null;
}

/** Day or night: a small lamp on a cord at the top of every page. One pull, one click, the other version of the paper. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const [dark, setDark] = useState(false);
  const [pulls, setPulls] = useState(0);
  // A reader who chose "System" before keeps it until the first pull.
  useEffect(() => setDark(resolvedDark(readTheme())), []);
  return (
    <button
      type="button"
      onClick={() => {
        setTheme(dark ? "light" : "dark");
        setDark(!dark);
        setPulls(n => n + 1);
        void import("@/editions/sound").then(m => m.hit(dark ? "on" : "off")).catch(() => { /* a silent lamp works too */ });
      }}
      className={`sw ${pulls ? "is-pull" : ""} ${className}`}
      aria-label={dark ? (fr ? "Version nuit. Passer à la version jour" : "Night version. Switch to the day version") : (fr ? "Version jour. Passer à la version nuit" : "Day version. Switch to the night version")}
    >
      <svg key={pulls} viewBox="0 0 28 50" aria-hidden="true">
        <path className="sw-c" d="M14-14V15" />
        <circle className="sw-h" cx="14" cy="33" r="17" />
        <path className="sw-s" d="M10 14h8v8h-8z" />
        <path className="sw-g" d="M10 22h8c0 4 6 6 6 13a10 10 0 0 1-20 0c0-7 6-9 6-13z" />
      </svg>
      <span suppressHydrationWarning>{dark ? (fr ? "Nuit" : "Night") : (fr ? "Jour" : "Day")}</span>
    </button>
  );
}

/** Copies text and shows a tick for a moment. */
export function CopyButton({ text, label, done, className = "" }: { text: string; label: string; done: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const t = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(t.current), []);
  return (
    <button
      type="button"
      className={`press inline-flex items-center gap-1.5 font-semibold text-lake hover:underline ${className}`}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          window.clearTimeout(t.current);
          t.current = window.setTimeout(() => setCopied(false), 1800);
        } catch {
          /* clipboard blocked: nothing to show */
        }
      }}
    >
      {copied ? <Check key="c" className="h-4 w-4 pop-in text-spruce" aria-hidden="true" /> : <Copy key="u" className="h-4 w-4" aria-hidden="true" />}
      <span aria-live="polite">{copied ? done : label}</span>
    </button>
  );
}

/** Counts up from 0 to `to` when it scrolls into view (instantly under reduced motion). */
export function CountUp({ to, className = "" }: { to: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(to);
  useEffect(() => {
    const el = ref.current;
    if (!el || to === 0 || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    setN(0);
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / 900);
        setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to]);
  return <span ref={ref} className={`tabular-nums ${className}`}>{n.toLocaleString()}</span>;
}

/**
 * A thin brass line at the very top while a page is on its way (only when loading takes longer
 * than a blink, so fast clicks show nothing). It finishes with a quick sweep and fades.
 */
export function RouteProgress() {
  const pending = useRouterState({ select: (s) => s.status === "pending" || s.isLoading });
  const [phase, setPhase] = useState<"idle" | "run" | "done">("idle");
  useEffect(() => {
    if (pending) {
      const t = window.setTimeout(() => setPhase("run"), 160);
      return () => window.clearTimeout(t);
    }
    setPhase((p) => (p === "run" ? "done" : "idle"));
  }, [pending]);
  useEffect(() => {
    if (phase !== "done") return;
    const t = window.setTimeout(() => setPhase("idle"), 420);
    return () => window.clearTimeout(t);
  }, [phase]);
  if (phase === "idle") return null;
  return <div className={`route-progress is-${phase}`} aria-hidden="true" />;
}

/**
 * How far down the story the reader is: a hairline under the section bar that fills as they
 * scroll. Pure CSS (a scroll-driven animation); browsers without it simply show nothing.
 */
const READING = /^\/(?:fr\/)?(?:article|dispatch|story|learn|guides|editor|books|ledger|desk)\/[^/]+/;
export function ReadingProgress() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  if (!READING.test(path)) return null;
  return <div className="reading-progress" aria-hidden="true" />;
}
