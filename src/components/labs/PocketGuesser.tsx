import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Eraser, Shuffle } from "lucide-react";
import { useCanvas } from "@/components/young/Stage";
import { useLocale } from "@/lib/locale-context";
import type { Stroke } from "@/lib/young/doodle";

/**
 * The Labs front door is a toy, not a picture of one: draw on the pad and the small network from
 * the Doodle guesser says what it thinks, in this page. It is fetched on the first touch, so the
 * page itself stays light. The drawing is never saved or sent.
 */
type Tools = typeof import("@/lib/young/doodle");

/** A house in four strokes, so the pad never opens empty. */
const HOUSE: Stroke[] = [
  { x: [66, 66, 190, 190], y: [126, 214, 214, 126] },
  { x: [48, 128, 208], y: [134, 58, 134] },
  { x: [112, 112, 146, 146], y: [214, 166, 166, 214] },
  { x: [170, 170, 184, 184], y: [96, 70, 70, 110] },
];

export function PocketGuesser() {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const ref = useRef<HTMLCanvasElement>(null);
  const tools = useRef<Tools | null>(null);
  const strokes = useRef<Stroke[]>(HOUSE);
  const live = useRef<Stroke | null>(null);
  const shown = useRef(0);
  const [own, setOwn] = useState(false);
  const [top, setTop] = useState<{ name: string; p: number }[]>([]);

  const cv = useCanvas(ref, (g, w, h, dt) => {
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h);
    const k = Math.min(w, h) / 256, ox = (w - 256 * k) / 2, oy = (h - 256 * k) / 2;
    const all = live.current ? [...strokes.current, live.current] : strokes.current;
    // the first drawing draws itself, once
    shown.current += dt * 26;
    let left = own || cv.reduce ? Infinity : shown.current;
    g.strokeStyle = "#14171a"; g.lineWidth = Math.max(5, 7 * k); g.lineCap = "round"; g.lineJoin = "round";
    for (const s of all) {
      if (left <= 0) break;
      g.beginPath(); g.moveTo(ox + s.x[0] * k, oy + s.y[0] * k); g.lineTo(ox + s.x[0] * k + 0.1, oy + s.y[0] * k);
      for (let i = 1; i < s.x.length && left > 0; i++, left -= 5) {
        const f = Math.min(1, left / 5);
        g.lineTo(ox + (s.x[i - 1] + (s.x[i] - s.x[i - 1]) * f) * k, oy + (s.y[i - 1] + (s.y[i] - s.y[i - 1]) * f) * k);
      }
      g.stroke();
    }
  });
  const { redraw } = cv;

  const load = useCallback(async () => (tools.current ??= await import("@/lib/young/doodle")), []);
  const look = useCallback(async () => {
    const all = live.current ? [...strokes.current, live.current] : strokes.current;
    if (all.reduce((n, s) => n + s.x.length, 0) < 3) { setTop([]); return; }
    const m = await load();
    const p = m.guess(m.raster(all));
    setTop(Array.from(p, (v, i) => ({ name: m.DOODLE_NAME[m.DOODLE_WORDS[i]][locale], p: v })).sort((a, b) => b.p - a.p).slice(0, 3));
  }, [load, locale]);
  useEffect(() => { if (own) look(); }, [own, look]);

  const at = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect(), k = Math.min(r.width, r.height) / 256;
    return [(e.clientX - r.left - (r.width - 256 * k) / 2) / k, (e.clientY - r.top - (r.height - 256 * k) / 2) / k];
  };
  const asked = useRef(0);
  const down = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    ref.current?.setPointerCapture(e.pointerId);
    if (!own) { strokes.current = []; setOwn(true); }
    const [x, y] = at(e);
    live.current = { x: [x], y: [y] }; redraw();
  };
  const move = (e: React.PointerEvent) => {
    const s = live.current;
    if (!s) return;
    const [x, y] = at(e), n = s.x.length - 1;
    if (Math.hypot(x - s.x[n], y - s.y[n]) < 2) return;
    s.x.push(x); s.y.push(y); redraw();
    const now = performance.now();
    if (now - asked.current > 110) { asked.current = now; look(); }
  };
  const up = () => { if (live.current) { strokes.current = [...strokes.current, live.current]; live.current = null; look(); redraw(); } };
  const wipe = () => { strokes.current = []; live.current = null; setOwn(true); setTop([]); redraw(); };
  const lend = async () => {
    const m = await load(), word = m.DOODLE_WORDS[Math.floor(Math.random() * m.DOODLE_WORDS.length)], d = m.sampleDrawings(word);
    strokes.current = d[Math.floor(Math.random() * d.length)]; live.current = null; setOwn(true); look(); redraw();
  };

  const best = top[0];
  return (
    <div className="lab-pocket">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="lab-h text-[1.7rem]">{fr ? "Dessinez. Elle devine." : "Draw. It guesses."}</h2>
        <span className="text-[0.9rem] font-semibold">{fr ? "20 mots" : "20 words"}</span>
      </div>
      <canvas
        ref={ref} role="img" className="lab-pad"
        aria-label={fr ? "Feuille à dessin. Sans souris ni doigt, utilisez Montrez-moi un dessin." : "Drawing pad. Without a mouse or finger, use Show me a drawing."}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      />
      <p className="lab-says" aria-live="polite">
        {best
          ? <><span key={best.name} className="lab-word">{best.name}</span> <span className="tabular-nums">{best.p >= 0.75 ? (fr ? "J'en suis presque sûre." : "I'm nearly sure.") : best.p >= 0.4 ? (fr ? "Je crois." : "I think so.") : (fr ? "Je tâtonne." : "Just a hunch.")}</span></>
          : own ? (fr ? "J'attends un trait." : "Waiting for a line.") : (fr ? "À vous : effacez ma maison en dessinant." : "Your turn. Start drawing and my house makes room.")}
      </p>
      <ul className="lab-odds" aria-hidden="true">
        {[0, 1, 2].map(i => <li key={i}><span style={{ transform: `scaleX(${top[i]?.p ?? 0})` }} /><b>{top[i]?.name ?? " "}</b></li>)}
      </ul>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" className="lab-pill" onClick={lend}><Shuffle className="h-4 w-4" aria-hidden="true" />{fr ? "Montrez-moi un dessin" : "Show me a drawing"}</button>
        <button type="button" className="lab-pill" onClick={wipe}><Eraser className="h-4 w-4" aria-hidden="true" />{fr ? "Effacer" : "Clear"}</button>
        <Link to="/labs/young/$activity" params={{ activity: "doodle-guess" }} className="ml-auto inline-flex items-center gap-1.5 min-h-[44px] font-bold underline underline-offset-4">{fr ? "Le jeu complet" : "The full game"} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
      </div>
    </div>
  );
}
