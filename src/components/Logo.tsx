import { Nameplate } from "./editions/Nameplate";

/** The name of the paper. AI in cells is the mark; nothing stands beside it. */
export function Logo({ compact = false, inverse = false, masthead = false, led = false }: { led?: boolean; compact?: boolean; inverse?: boolean; masthead?: boolean }) {
  return (
    <span className={`brand-wordmark inline-flex items-center leading-none whitespace-nowrap ${inverse ? "text-brand-paper" : "text-brand-ink"} ${masthead ? "text-[2.1rem] lg:text-[2.7rem]" : compact ? "text-[1.5rem]" : "text-[1.9rem]"}`}>
      <Nameplate led={led} />
    </span>
  );
}
