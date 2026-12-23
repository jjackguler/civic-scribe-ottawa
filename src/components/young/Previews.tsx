/**
 * Small moving pictures for the newest games, drawn in code. They show what the game is
 * about in one glance. Pure SVG and CSS: they weigh next to nothing and stop under
 * reduced motion (see "Young Lab, animated games" in styles.css).
 */
import { useEffect, useRef, useState } from "react";
import { INKS, useCanvas } from "@/components/young/Stage";
import type { ActivityId } from "@/lib/young-lab";
import type { Thing } from "@/lib/young/static";

function Doodle() {
  return (
    <svg viewBox="0 0 320 180" className="yl-mini" aria-hidden="true">
      <rect width="320" height="180" fill="#fffdf6" />
      <g fill="none" stroke="var(--ink)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="yl-mini-draw">
        <path pathLength={1} d="M52 92 L62 34 L92 60 Q112 54 130 60 L160 34 L168 92 Q168 146 110 148 Q52 146 52 92" />
        <path pathLength={1} d="M86 92 v10 M134 92 v10" />
        <path pathLength={1} d="M100 116 Q110 126 120 116" />
        <path pathLength={1} d="M64 112 L30 106 M66 122 L34 130 M156 112 L190 106 M154 122 L186 130" />
      </g>
      <g className="yl-mini-bars">
        {[["var(--yl-mint)", 1, 52], ["var(--yl-sun)", 0.42, 88], ["var(--yl-coral)", 0.2, 124]].map(([c, s, y], i) => (
          <g key={i} transform={`translate(212 ${y})`}><rect width="88" height="22" rx="6" fill="#fff" stroke="var(--ink)" strokeWidth="3" /><rect width="88" height="22" rx="6" fill={c as string} stroke="var(--ink)" strokeWidth="3" style={{ ["--s" as string]: s }} /></g>
        ))}
      </g>
    </svg>
  );
}

const HULL = "M15 0 Q3 -8 -11 -6 L-8 0 L-11 6 Q3 8 15 0 Z";
function Fleet() {
  const orbit = "M118 60 a42 34 0 1 1 -0.1 0 Z", road = "M24 146 C90 170 190 168 246 140 S292 84 268 52";
  return (
    <svg viewBox="0 0 320 180" className="yl-mini" aria-hidden="true">
      <rect width="320" height="180" fill="#bfe0ea" />
      <g fill="none" stroke="rgba(11,97,104,.22)" strokeWidth="2">{[24, 58, 92, 126, 160].map(y => <path key={y} d={`M0 ${y} q20 -7 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0`} />)}</g>
      <g fill="#e8d6ac" stroke="var(--ink)" strokeWidth="3"><path d="M212 -4 h24 q8 40 -2 64 q-6 30 6 46 l-26 4 q-10 -24 -4 -50 q-6 -30 2 -64 Z" /></g>
      <circle cx="268" cy="36" r="19" fill="var(--yl-sun)" stroke="var(--ink)" strokeWidth="3" /><circle cx="268" cy="36" r="8" fill="#fff6d2" stroke="var(--ink)" strokeWidth="2.5" />
      <path d={road} fill="none" stroke="var(--spruce)" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" />
      {[0, 1, 2, 3].map(i => <path key={i} d={HULL} className="yl-mini-sail" style={{ offsetPath: `path("${orbit}")`, animationDelay: `${-i * 0.75}s` }} fill="#fffdf6" stroke="var(--ink)" strokeWidth="2.4" />)}
      {[0, 1].map(i => <path key={i} d={HULL} className="yl-mini-sail is-road" style={{ offsetPath: `path("${road}")`, animationDelay: `${-i * 2.6}s` }} fill="var(--yl-sun)" stroke="var(--ink)" strokeWidth="2.4" />)}
    </svg>
  );
}

const STARS = Array.from({ length: 46 }, (_, i) => [(i * 73.7) % 312 + 4, (i * 41.3) % 172 + 4, 1 + (i % 3) * 0.5]);
function Mixer({ fr }: { fr: boolean }) {
  return (
    <svg viewBox="0 0 320 180" className="yl-mini" aria-hidden="true">
      <rect width="320" height="180" fill="#12181d" />
      {STARS.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#efe8da" opacity={0.35 + (i % 4) * 0.12} />)}
      <g stroke="#d7b54a" strokeWidth="3.5" strokeLinecap="round" fill="none" className="yl-mini-link"><path pathLength={1} d="M70 46 L166 92" /><path pathLength={1} d="M64 138 L166 92" /><path pathLength={1} className="is-last" d="M166 92 L232 92" /></g>
      <circle cx="70" cy="46" r="6" fill="#ffd23f" /><circle cx="64" cy="138" r="6" fill="#ffd23f" />
      <g fontFamily="var(--font-display)" fontWeight="800" fontSize="17" fill="#efe8da"><text x="26" y="30">{fr ? "lune" : "moon"}</text><text x="26" y="166">{fr ? "navire" : "ship"}</text></g>
      <g className="yl-mini-pop"><rect x={fr ? 196 : 206} y="72" width={fr ? 116 : 104} height="40" rx="10" fill="#d7b54a" /><text x="258" y="98" textAnchor="middle" fontFamily="var(--font-display)" fontWeight="850" fontSize={fr ? 14 : 17} fill="#14181a">{fr ? "vaisseau spatial" : "spacecraft"}</text></g>
    </svg>
  );
}

/** Pictures for the loops: thing and static number, all made from big pieces and none of them in the album (tested). */
export const REEL: [Thing, number][] = [["house", 2], ["butterfly", 2], ["tree", 4], ["fish", 3], ["cat", 5]];

/** Real output of the static machine, running slowly: a picture appears, melts back, and the next one comes. */
export function StaticLoop({ className = "", from = 0 }: { className?: string; from?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reel = useRef<Float32Array[][]>([]);
  const at = useRef(0), clock = useRef(0);
  const tools = useRef<null | { sheet: (p: ArrayLike<number>) => HTMLCanvasElement; steps: number }>(null);
  const [ready, setReady] = useState(false);
  const cv = useCanvas(ref, (g, w, h, dt) => {
    g.fillStyle = "#2a2320"; g.fillRect(0, 0, w, h);
    const m = Math.round(w * 0.045), k = tools.current, f = reel.current[at.current % Math.max(1, reel.current.length)];
    g.fillStyle = "#fffdf6"; g.fillRect(m, m, w - 2 * m, h - 2 * m);
    if (k && f) {
      clock.current += dt;
      const c = cv.reduce ? 4.2 : clock.current, s = c < 3.2 ? (c / 3.2) * k.steps : c < 5.6 ? k.steps : Math.max(0, (1 - (c - 5.6) / 1.1) * k.steps), i = Math.min(k.steps, Math.floor(s));
      if (c > 6.7) { clock.current = 0; at.current++; }
      g.save(); g.beginPath(); g.rect(m, m, w - 2 * m, h - 2 * m); g.clip();
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(k.sheet(f[i]), m, m, w - 2 * m, h - 2 * m); g.restore();
    }
    g.strokeStyle = INKS.brass; g.lineWidth = 3; g.strokeRect(m - 1.5, m - 1.5, w - 2 * m + 3, h - 2 * m + 3);
  });
  useEffect(() => {
    let on = true;
    // The machine arrives after the page does, and works out one picture at a time.
    Promise.all([import("@/lib/young/static"), import("@/components/young/FromStatic")]).then(([m, f]) => {
      if (!on) return;
      tools.current = { sheet: f.sheet, steps: m.STEPS };
      REEL.forEach((_, i) => setTimeout(() => { if (!on) return; const [x, seed] = REEL[(i + from) % REEL.length]; reel.current.push(m.develop(x, seed, m.PIECES[1])); if (i === 0) setReady(true); cv.redraw(); }, 40 + i * 420));
    }).catch(() => {});
    return () => { on = false; };
  }, [from]); // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={ref} className={`block aspect-square ${ready ? "is-ready" : ""} ${className}`} aria-hidden="true" />;
}

export function Preview({ id, fr }: { id: ActivityId; fr: boolean }) {
  if (id === "doodle-guess") return <Doodle />;
  if (id === "paper-fleet") return <Fleet />;
  if (id === "word-mixer") return <Mixer fr={fr} />;
  if (id === "from-static") return <div className="yl-mini grid place-items-center !bg-[#2a2320]"><StaticLoop className="h-full" from={3} /></div>;
  return null;
}
