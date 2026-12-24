import { PLATE } from "@/editions/nameplate";

/** The name of the paper: AI in cells, Broadsheet in ink. As tall as `height` says, in the colour of the text around it. */
export function Nameplate({ className = "" }: { className?: string }) {
  return (
    <svg className={`np ${className}`} viewBox={`0 -30 ${PLATE.width} ${PLATE.height + 30}`} role="img" aria-label="AI Broadsheet" fill="currentColor">
      <g className="np-c">{PLATE.cells.map(([x, y]) => <rect key={`${x} ${y}`} x={x} y={y} width={PLATE.cell} height={PLATE.cell} />)}</g>
      <path d={PLATE.ink} />
    </svg>
  );
}
