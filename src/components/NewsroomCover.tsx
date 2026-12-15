/**
 * The house cover: newsroom summary art is typographic. A kicker, one big word or
 * number from the reporting, a short line, on a colour from our palette,
 * with a quiet motif. Never a publisher's photo, never a picture of a person.
 * An optional AI illustration (abstract, from the design desk) sits behind
 * the type and is always labelled.
 */
import type { Cover, CoverColor, CoverMotif } from "@/lib/newsroom-types";
import type { Locale } from "@/lib/i18n";
import { storeFileUrl } from "@/lib/newsroom";

const TONE: Record<CoverColor, { bg: string; ink: string; soft: string; accent: string; line: string }> = {
  night: { bg: "var(--night)", ink: "#ffffff", soft: "rgba(255,255,255,.72)", accent: "var(--signal)", line: "rgba(255,255,255,.14)" },
  lake: { bg: "var(--lake)", ink: "#ffffff", soft: "rgba(255,255,255,.78)", accent: "var(--signal)", line: "rgba(255,255,255,.16)" },
  spruce: { bg: "var(--spruce)", ink: "#ffffff", soft: "rgba(255,255,255,.78)", accent: "var(--signal)", line: "rgba(255,255,255,.15)" },
  brass: { bg: "var(--brass)", ink: "var(--ink)", soft: "rgba(16,25,27,.75)", accent: "var(--night)", line: "rgba(16,25,27,.14)" },
  signal: { bg: "var(--signal)", ink: "var(--signal-ink)", soft: "rgba(17,17,17,.72)", accent: "var(--night)", line: "rgba(17,17,17,.12)" },
  paper: { bg: "var(--ice)", ink: "var(--ink)", soft: "var(--muted-ink)", accent: "var(--lake)", line: "rgba(11,42,47,.12)" },
};

function Motif({ motif, color }: { motif: CoverMotif; color: string }) {
  const common = { "aria-hidden": true, className: "nr-motif pointer-events-none absolute inset-0 h-full w-full", preserveAspectRatio: "xMidYMid slice", viewBox: "0 0 160 90" } as const;
  switch (motif) {
    case "grid":
      return (
        <svg {...common}>
          {Array.from({ length: 17 }, (_, i) => <line key={`v${i}`} x1={i * 10} y1={0} x2={i * 10} y2={90} stroke={color} strokeWidth={0.4} />)}
          {Array.from({ length: 10 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 10} x2={160} y2={i * 10} stroke={color} strokeWidth={0.4} />)}
        </svg>
      );
    case "rings":
      return (
        <svg {...common}>
          {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={150} cy={88} r={12 + i * 11} fill="none" stroke={color} strokeWidth={0.8} />)}
        </svg>
      );
    case "bars":
      return (
        <svg {...common}>
          {[34, 52, 41, 66, 58, 74, 49, 81].map((h, i) => <rect key={i} x={84 + i * 9} y={90 - h} width={6} height={h} fill={color} />)}
        </svg>
      );
    case "dots":
      return (
        <svg {...common}>
          {Array.from({ length: 12 * 7 }, (_, i) => <circle key={i} cx={8 + (i % 12) * 13} cy={8 + Math.floor(i / 12) * 13} r={1.1} fill={color} />)}
        </svg>
      );
    case "network": {
      // Nodes and links: agents, models, systems that talk to each other.
      const n: [number, number][] = [[18, 20], [46, 12], [40, 44], [74, 30], [70, 64], [104, 18], [110, 52], [138, 34], [132, 74], [96, 82], [24, 70], [150, 10]];
      const links: [number, number][] = [[0, 1], [0, 2], [1, 3], [2, 3], [2, 4], [3, 5], [3, 6], [4, 6], [5, 7], [6, 7], [6, 8], [4, 9], [8, 9], [2, 10], [7, 11]];
      return (
        <svg {...common}>
          {links.map(([a, b], i) => <line key={`l${i}`} x1={n[a][0]} y1={n[a][1]} x2={n[b][0]} y2={n[b][1]} stroke={color} strokeWidth={0.6} />)}
          {n.map(([x, y], i) => <circle key={`n${i}`} cx={x} cy={y} r={i % 3 === 0 ? 2.6 : 1.7} fill={color} />)}
        </svg>
      );
    }
    case "circuit":
      // Traces with right-angle turns and pads: chips, power, robots.
      return (
        <svg {...common}>
          {[12, 26, 40, 54, 68, 82].map((y, i) => (
            <g key={i}>
              <path d={`M${70 + (i % 3) * 6} ${y} H${100 + i * 4} V${y + (i % 2 ? -6 : 6)} H160`} fill="none" stroke={color} strokeWidth={0.8} />
              <circle cx={70 + (i % 3) * 6} cy={y} r={1.8} fill="none" stroke={color} strokeWidth={0.8} />
            </g>
          ))}
          <rect x={118} y={30} width={24} height={30} fill="none" stroke={color} strokeWidth={1.2} />
        </svg>
      );
    case "waves":
      // Signal lines: research, sound, energy.
      return (
        <svg {...common}>
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M0 ${14 + i * 9} C 30 ${4 + i * 9}, 50 ${24 + i * 9}, 80 ${14 + i * 9} S 130 ${4 + i * 9}, 160 ${14 + i * 9}`} fill="none" stroke={color} strokeWidth={i % 3 === 0 ? 1 : 0.5} />
          ))}
        </svg>
      );
    case "contours":
      // Map-like contour lines: places, policy, the country.
      return (
        <svg {...common}>
          {Array.from({ length: 8 }, (_, i) => (
            <ellipse key={i} cx={118} cy={46} rx={10 + i * 9} ry={6 + i * 6} transform={`rotate(${-12 + i * 3} 118 46)`} fill="none" stroke={color} strokeWidth={0.7} />
          ))}
        </svg>
      );
    case "orbit":
      // Orbits around a centre: tools and products in use.
      return (
        <svg {...common}>
          {[16, 28, 40, 52].map((r, i) => <ellipse key={i} cx={120} cy={45} rx={r * 1.4} ry={r * 0.55} transform={`rotate(-18 120 45)`} fill="none" stroke={color} strokeWidth={0.7} />)}
          <circle cx={120} cy={45} r={5} fill={color} />
          {[[95, 38], [146, 56], [104, 62], [142, 30]].map(([x, y], i) => <circle key={`p${i}`} cx={x} cy={y} r={1.8} fill={color} />)}
        </svg>
      );
    default:
      return (
        <svg {...common}>
          {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} y1={6 + i * 7.5} x2={160} y2={6 + i * 7.5} stroke={color} strokeWidth={i % 4 === 0 ? 1.2 : 0.4} />)}
        </svg>
      );
  }
}

/** What the reporting rests on: shown as a stamp on the cover (the house "evidence" language). */
export type CoverEvidence = { outlets: number; official?: boolean };

/** Evidence for a summary or a full article (sources: one entry per report). */
export function coverEvidence(x: { outlets?: string[]; official?: boolean; sources?: { outlet: string; official: boolean }[] }): CoverEvidence {
  if (x.sources) return { outlets: new Set(x.sources.map(s => s.outlet)).size, official: x.sources.length > 0 && x.sources.every(s => s.official) };
  return { outlets: x.outlets?.length ?? 0, official: x.official };
}

function stampText(e: CoverEvidence, fr: boolean): string {
  if (e.official) return fr ? "Annonce officielle" : "Official announcement";
  const n = e.outlets;
  return `${n} source${n > 1 ? "s" : ""}`;
}

/**
 * `size`: "hero" on the article page and the homepage lead, "card" in grids,
 * "thumb" for the small square next to a headline in a list.
 */
export function NewsroomCover({ cover, locale, size = "card", className = "", animate = false, label, evidence }: {
  cover: Cover;
  locale: Locale;
  size?: "hero" | "card" | "thumb";
  className?: string;
  /** Let the big word rise in once (the article page). */
  animate?: boolean;
  /** Footer line in place of "AI Broadsheet · Newsroom summary" (a designed card for another outlet's story). */
  label?: string;
  /** Sources behind the story, stamped on the cover (not on thumbs). */
  evidence?: CoverEvidence;
}) {
  const t = TONE[cover.color] ?? TONE.night;
  const c = cover[locale];
  const big = c.big || "AI";
  // The big word fills the cover's width: shorter words are set larger (container query units).
  const bigSize = size === "thumb" ? Math.min(40, 115 / Math.max(2.4, big.length)) : Math.min(size === "hero" ? 30 : 34, 135 / Math.max(2.6, big.length));
  const illustration = cover.illustration && size !== "thumb" ? cover.illustration : null;
  const fr = locale === "fr";
  return (
    <figure
      className={`nr-cover relative overflow-hidden [container-type:inline-size] ${size === "thumb" ? "aspect-square" : "aspect-[16/9]"} ${className}`}
      style={{ background: t.bg, color: t.ink }}
      data-animate={animate || undefined}
    >
      {illustration && (
        <img src={storeFileUrl(illustration.path)} alt={illustration.alt[locale]} loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-55 mix-blend-luminosity" />
      )}
      <Motif motif={cover.motif} color={t.line} />
      {size === "thumb" ? (
        <span className="absolute inset-0 flex items-center justify-center p-1.5">
          <span className="hl block max-w-full truncate leading-none tracking-[-0.03em]" style={{ fontSize: `${bigSize}cqw` }}>{big}</span>
        </span>
      ) : (
        <div className="absolute inset-0 flex flex-col justify-between p-[5.5cqw]">
          <p className="flex items-center gap-[1.6cqw] font-bold leading-none" style={{ fontSize: size === "hero" ? "clamp(0.72rem, 2.6cqw, 1.05rem)" : "clamp(0.68rem, 3.2cqw, 0.9rem)" }}>
            <span aria-hidden="true" className="nr-cover-rule inline-block h-[0.32em] w-[2.2em]" style={{ background: t.accent }} />
            <span className="truncate">{c.kicker}</span>
          </p>
          <div className="min-w-0">
            <p className="nr-cover-big hl leading-[0.86] tracking-[-0.045em] break-words" style={{ fontSize: `${bigSize}cqw` }}>{big}</p>
            {c.small && (
              <p className="mt-[2.2cqw] font-serif leading-snug" style={{ color: t.soft, fontSize: size === "hero" ? "clamp(0.85rem, 3.1cqw, 1.3rem)" : "clamp(0.75rem, 3.6cqw, 1rem)" }}>{c.small}</p>
            )}
          </div>
          <p className="flex items-center justify-between gap-2 font-semibold leading-none" style={{ color: t.soft, fontSize: "clamp(0.6rem, 2.2cqw, 0.78rem)" }}>
            <span>{label ?? `AI Broadsheet · ${fr ? "Résumé de la rédaction" : "Newsroom summary"}`}</span>
            <span className="flex items-center gap-2">
              {illustration && <span className="rounded-full border px-[1.2cqw] py-[0.4cqw]" style={{ borderColor: t.soft }}>{fr ? "Illustration IA" : "AI illustration"}</span>}
              {evidence && evidence.outlets > 0 && (
                <span className="nr-stamp inline-block -rotate-3 border-2 px-[1.2cqw] py-[0.5cqw] font-black uppercase tracking-[0.08em]" style={{ borderColor: evidence.official ? t.accent : t.ink, color: evidence.official ? t.accent : t.ink }}>
                  {stampText(evidence, fr)}
                </span>
              )}
            </span>
          </p>
        </div>
      )}
    </figure>
  );
}
