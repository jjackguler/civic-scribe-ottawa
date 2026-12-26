/**
 * Shared pieces for the animated Young Lab games (Doodle guesser, Paper fleet, Word mixer,
 * Picture from static): a canvas that is sharp on every screen, rests when nobody is looking
 * at it and holds still under reduced motion; a "Big screen" button for the classroom board;
 * and a picture card that is made and saved on the device. Nothing here talks to a server.
 */
import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Download, Maximize2, Minimize2 } from "lucide-react";
import { useReducedMotion, useT } from "@/components/YoungLab";

export type Paint = (g: CanvasRenderingContext2D, w: number, h: number, dt: number, now: number) => void;

/**
 * Call `paint` for every frame while the canvas is on screen. With `still` (or reduced motion)
 * it paints only when `redraw` is called or the size changes.
 */
export function useCanvas(ref: RefObject<HTMLCanvasElement | null>, paint: Paint, still = false) {
  const reduce = useReducedMotion();
  const hold = still || reduce;
  const latest = useRef(paint);
  latest.current = paint;
  const once = useRef<() => void>(() => {});
  useEffect(() => {
    const cv = ref.current, g = cv?.getContext("2d");
    if (!cv || !g) return;
    let raf = 0, last = 0, seen = true, w = 0, h = 0;
    const draw = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      if (w && h) latest.current(g, w, h, dt, now);
    };
    const loop = (now: number) => { draw(now); raf = requestAnimationFrame(loop); };
    const size = () => {
      const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width; h = r.height;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(performance.now());
    };
    const wake = () => { cancelAnimationFrame(raf); raf = 0; last = 0; if (!hold && seen && !document.hidden) raf = requestAnimationFrame(loop); };
    once.current = () => { if (!raf) draw(performance.now()); };
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    const io = new IntersectionObserver(e => { seen = e[0].isIntersecting; wake(); });
    io.observe(cv);
    document.addEventListener("visibilitychange", wake);
    size(); wake();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", wake); once.current = () => {}; };
  }, [ref, hold]);
  return { still: hold, reduce, redraw: useCallback(() => once.current(), []) };
}

/** House colours for canvases, which cannot read CSS variables by themselves. */
export const INKS = { ink: "#14171a", paper: "#f7f5f0", cream: "#fff8ea", brass: "#c79a3a", gold: "#d7b54a", sun: "#ffd23e", sky: "#cfe7ff", coral: "#ff6f52", mint: "#8be3bd", live: "#c8302a", spruce: "#2b6a4e", lake: "#0b6168" } as const;
export const FACE = '"Schibsted Grotesk", system-ui, sans-serif';

export function BoardButton({ target }: { target: RefObject<HTMLElement | null> }) {
  const { t } = useT();
  const [can, setCan] = useState(false);
  const [on, setOn] = useState(false);
  useEffect(() => {
    // Phones without full screen for pages (iPhone) simply don't get the button.
    setCan(!!document.fullscreenEnabled);
    const f = () => setOn(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", f);
    return () => document.removeEventListener("fullscreenchange", f);
  }, []);
  if (!can) return null;
  const flip = () => { (document.fullscreenElement ? document.exitFullscreen() : target.current?.requestFullscreen())?.catch(() => {}); };
  return (
    <button type="button" className="yl-chip" aria-pressed={on} onClick={flip}>
      {on ? <Minimize2 className="h-4 w-4" aria-hidden="true" /> : <Maximize2 className="h-4 w-4" aria-hidden="true" />}
      {on ? t("Leave big screen", "Quitter le grand écran") : t("Big screen for class", "Grand écran pour la classe")}
    </button>
  );
}

/** On a phone the buttons and the picture don't fit on one screen: scroll the picture in when a press starts it. */
export function bringIntoView(el: HTMLElement | null, calm: boolean) {
  if (!el) return;
  const r = el.getBoundingClientRect(), top = 60, bottom = window.innerHeight - 76; // site bar above, app bar below
  const seen = Math.min(bottom, r.bottom) - Math.max(top, r.top);
  if (seen >= Math.min(r.height, bottom - top) * 0.8) return;
  el.scrollIntoView({ block: r.height < bottom - top ? "center" : "start", behavior: calm ? "auto" : "smooth" });
}

/** The frame around an animated game. In big-screen mode it fills the board and can scroll. */
export function Stage({ children, label, className = "" }: { children: ReactNode; label: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <section ref={ref} aria-label={label} className={`yl-stage ${className}`}>
      <div className="flex justify-end empty:hidden mb-3"><BoardButton target={ref} /></div>
      {children}
    </section>
  );
}

/** A small to-do list for a game: what to try, ticked as it happens. */
export function Steps({ items }: { items: { done: boolean; text: string }[] }) {
  const { t } = useT();
  const at = items.findIndex(i => !i.done);
  return (
    <ol className="yl-steps" aria-label={t("Steps", "Étapes")}>
      {items.map((it, i) => (
        <li key={i} className={it.done ? "is-done" : i === at ? "is-now" : ""} aria-current={i === at ? "step" : undefined}>
          <span aria-hidden="true">{it.done ? "✓" : i + 1}</span>
          <span>{it.text}{it.done && <span className="sr-only"> ({t("done", "fait")})</span>}</span>
        </li>
      ))}
    </ol>
  );
}

export type CardArt = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => void;

/** Wrap text to a width; returns the lines. */
function lines(g: CanvasRenderingContext2D, text: string, max: number): string[] {
  const out: string[] = [];
  let cur = "";
  for (const w of text.split(" ")) { const next = cur ? `${cur} ${w}` : w; if (cur && g.measureText(next).width > max) { out.push(cur); cur = w; } else cur = next; }
  if (cur) out.push(cur);
  return out;
}

/** Draw the picture card (1080 x 1350). It carries the result and our address, never a name. */
export function drawCard(cv: HTMLCanvasElement, o: { kicker: string; title: string; note: string; tone: string; art: CardArt }) {
  cv.width = 1080; cv.height = 1350;
  const g = cv.getContext("2d");
  if (!g) return;
  g.fillStyle = o.tone; g.fillRect(0, 0, 1080, 1350);
  g.fillStyle = INKS.ink; g.fillRect(72, 72, 960, 1226);
  g.fillStyle = INKS.cream; g.fillRect(56, 56, 960, 1226);
  g.strokeStyle = INKS.ink; g.lineWidth = 8; g.strokeRect(56, 56, 960, 1226);
  g.fillStyle = INKS.ink; g.textBaseline = "alphabetic";
  g.font = `800 34px ${FACE}`; g.fillText(o.kicker, 104, 136);
  let size = 76;
  g.font = `850 ${size}px ${FACE}`;
  while (size > 48 && lines(g, o.title, 860).length > 2) { size -= 4; g.font = `850 ${size}px ${FACE}`; }
  const head = lines(g, o.title, 860).slice(0, 3);
  head.forEach((l, i) => g.fillText(l, 104, 218 + i * size * 1.06));
  const top = 218 + (head.length - 1) * size * 1.06 + 44;
  g.font = `600 34px ${FACE}`;
  const foot = lines(g, o.note, 860).slice(0, 3), bottom = 1180 - foot.length * 46;
  g.save(); g.beginPath(); g.rect(104, top, 864, bottom - top - 20); g.clip();
  o.art(g, 104, top, 864, bottom - top - 20);
  g.restore();
  g.strokeStyle = INKS.ink; g.lineWidth = 6; g.strokeRect(104, top, 864, bottom - top - 20);
  g.fillStyle = INKS.ink; g.font = `600 34px ${FACE}`;
  foot.forEach((l, i) => g.fillText(l, 104, bottom + 38 + i * 46));
  g.font = `800 28px ${FACE}`; g.fillText("AI Broadsheet Young Lab · aibroadsheet.com/labs/young", 104, 1244);
}

/** Make the card on this device and hand it to the browser as a download. */
export function SaveCard({ make, file }: { make: () => Parameters<typeof drawCard>[1]; file: string }) {
  const { t } = useT();
  const [saved, setSaved] = useState(false);
  const save = () => {
    const cv = document.createElement("canvas");
    drawCard(cv, make());
    cv.toBlob(b => {
      if (!b) return;
      const url = URL.createObjectURL(b), a = document.createElement("a");
      a.href = url; a.download = `${file}.png`; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      setSaved(true);
    }, "image/png");
  };
  return (
    <div className="grid gap-1 justify-items-start">
      <button type="button" className="yl-btn yl-tone-sky" onClick={save}><Download className="h-5 w-5" aria-hidden="true" />{t("Save my card", "Enregistrer ma carte")}</button>
      <p className="text-[0.9rem] text-muted-ink" aria-live="polite">{saved ? t("Saved on this device.", "Enregistrée sur cet appareil.") : t("A picture for the class wall. Made on this device, with no name on it.", "Une image pour le mur de la classe. Créée sur cet appareil, sans nom.")}</p>
    </div>
  );
}
