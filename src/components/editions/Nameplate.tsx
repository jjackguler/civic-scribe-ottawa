import { useEffect, useId, useRef } from "react";
import { PLATE } from "@/editions/nameplate";

/**
 * The name of the paper: AI in cells, Broadsheet in ink, in the colour of the text around it.
 * With `led` the cells light up now and then (src/editions/led.ts), and stay lit by night.
 */
export function Nameplate({ led = false }: { led?: boolean }) {
  const ref = useRef<SVGSVGElement>(null), id = `np${useId().replace(/\W/g, "")}`;
  useEffect(() => {
    if (!led) return;
    let stop = () => {}, gone = false;
    void import("@/editions/led").then(m => { if (!gone && ref.current) stop = m.mountLed(ref.current); }).catch(() => { /* the name reads the same in ink */ });
    return () => { gone = true; stop(); };
  }, [led]);
  return (
    <svg ref={ref} className={led ? "np is-led" : "np"} viewBox={`0 -30 ${PLATE.width} ${PLATE.height + 30}`} role="img" aria-label="AI Broadsheet" fill="currentColor" style={led ? ({ "--lit": `url(#${id})` } as React.CSSProperties) : undefined}>
      {/* Night: four lights, three rows of cells each. */}
      {led && <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="800">{NIGHT.map((c, i) => [<stop key={`${c}a`} offset={i / 4} stopColor={c} />, <stop key={`${c}b`} offset={(i + 1) / 4} stopColor={c} />])}</linearGradient>}
      <g className="np-c">{PLATE.cells.map(([x, y]) => <rect key={`${x} ${y}`} x={x} y={y} width={PLATE.cell} height={PLATE.cell} />)}</g>
      <path d={PLATE.ink} />
    </svg>
  );
}
const NIGHT = ["#ff7a5e", "#ffd23e", "#5fdc96", "#6cc3ff"];
