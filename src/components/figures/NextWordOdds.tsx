import { useLocale } from "@/lib/locale-context";
import type { FigureProps } from "./GuideFigure";

const DATA = {
  en: { words: ["The", "bake", "sale", "is", "on"], odds: [["Friday", 41], ["the", 23], ["Saturday", 18], ["sale", 2]] as [string, number][] },
  fr: { words: ["La", "vente", "de", "pâtisseries", "a", "lieu"], odds: [["vendredi", 41], ["le", 23], ["samedi", 18], ["vente", 2]] as [string, number][] },
};

export function NextWordOdds({ step }: FigureProps) {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const d = DATA[fr ? "fr" : "en"];
  const pickTop = step >= 3;
  return (
    <div className="font-sans">
      <p className="text-[0.8rem] font-bold uppercase tracking-[0.12em] text-[#56635F]">{fr ? "1. La requête est découpée en morceaux (jetons)" : "1. The prompt is cut into pieces (tokens)"}</p>
      <p className="mt-2 flex flex-wrap gap-1.5">
        {d.words.map((w, i) => <span key={i} className="border-2 border-[#0B2A2F] bg-[#ffffff] px-2 py-0.5 font-semibold">{w}</span>)}
        <span className={`border-2 px-2 py-0.5 font-semibold transition-colors duration-500 ${pickTop ? "border-[#0B2A2F] bg-signal text-signal-ink fig-pop" : "border-dashed border-[#56635F] text-[#56635F]"}`}>{pickTop ? d.odds[0][0] : "?"}</span>
      </p>
      <p className="mt-5 text-[0.8rem] font-bold uppercase tracking-[0.12em] text-[#56635F]">{fr ? "2. Le modèle estime le mot suivant le plus probable" : "2. The model scores every possible next word"}</p>
      <ul className="mt-2 grid gap-1.5 list-none p-0 m-0">
        {d.odds.map(([w, p], i) => (
          <li key={w} className="list-none m-0 font-sans grid grid-cols-[6.5rem_minmax(0,1fr)_3rem] items-center gap-2">
            <span className={`font-semibold ${pickTop && i === 0 ? "text-[#0B2A2F]" : "text-[#56635F]"}`}>{w}</span>
            <span className="h-5 bg-[#ffffff] border border-[#cfd5d2]">
              <span className={`block h-full transition-[width] duration-700 ease-out ${i === 0 ? "bg-signal" : "bg-[#0E6A70]/60"}`} style={{ width: step >= 2 ? `${p * 2}%` : "0%" }} />
            </span>
            <span className="text-right tabular-nums text-[0.9rem]">{step >= 2 ? `${p}%` : ""}</span>
          </li>
        ))}
      </ul>
      <p className={`mt-4 border-l-[5px] border-signal pl-3 font-semibold text-[#0B2A2F] transition-opacity duration-500 ${step >= 4 ? "opacity-100" : "opacity-0"}`}>
        {fr ? "3. Il ajoute un mot, puis recommence. Un mot à la fois. Une requête plus précise change ces probabilités." : "3. It adds a word, then starts again, one word at a time. A clearer prompt shifts these odds."}
      </p>
      <p className="mt-2 text-[0.78rem] text-[#56635F]">{fr ? "Probabilités illustratives." : "Odds are illustrative."}</p>
    </div>
  );
}
