import { useLocale } from "@/lib/locale-context";
import type { Bi } from "@/lib/i18n";
import type { FigureProps } from "./GuideFigure";

const PARTS: { tag: Bi; text: Bi; tone: string }[] = [
  { tag: { en: "Task", fr: "Tâche" }, text: { en: "Write a poster", fr: "Écris une affiche" }, tone: "bg-signal text-signal-ink" },
  { tag: { en: "Context", fr: "Contexte" }, text: { en: "for our school bake sale, Friday at noon, gym entrance", fr: "pour la vente de pâtisseries de l'école, vendredi midi, entrée du gymnase" }, tone: "bg-[#0E6A70] text-white" },
  { tag: { en: "Goal", fr: "But" }, text: { en: "all money goes to the food bank", fr: "tous les profits vont à la banque alimentaire" }, tone: "bg-[#0B2A2F] text-white" },
  { tag: { en: "Format", fr: "Format" }, text: { en: "friendly, under 40 words", fr: "ton amical, moins de 40 mots" }, tone: "bg-[#ffffff] text-[#0B2A2F] border-2 border-[#0B2A2F]" },
];

const LEVEL: Bi[] = [
  { en: "The AI has to guess", fr: "L'IA doit deviner" },
  { en: "Generic poster", fr: "Affiche générique" },
  { en: "Right event, wrong feel", fr: "Bon événement, mauvais ton" },
  { en: "Almost there", fr: "Presque" },
  { en: "Ready to print", fr: "Prêt à imprimer" },
];

export function PromptAnatomy({ step }: FigureProps) {
  const { pick, locale } = useLocale();
  const shown = Math.min(step, PARTS.length);
  const level = Math.min(step, LEVEL.length - 1);
  return (
    <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_150px] items-stretch font-sans">
      <div>
        <p className="text-[0.8rem] font-bold uppercase tracking-[0.12em] text-[#56635F]">{locale === "fr" ? "Votre requête" : "Your prompt"}</p>
        <div className="mt-2 min-h-[11rem] border-[3px] border-[#0B2A2F] bg-[#ffffff] p-3 sm:p-4" aria-live="polite">
          {shown === 0 && <p className="text-[#56635F] italic">{locale === "fr" ? "« Fais une affiche. »" : "\"Make a poster.\""}</p>}
          <p className="flex flex-wrap gap-2 leading-snug">
            {PARTS.slice(0, shown).map((p, i) => (
              <span key={i} className={`fig-pop inline-flex flex-col px-2.5 py-1.5 ${p.tone}`}>
                <span className="text-[0.68rem] font-bold uppercase tracking-[0.12em] opacity-80">{pick(p.tag)}</span>
                <span className="text-[1rem] font-semibold">{pick(p.text)}</span>
              </span>
            ))}
          </p>
        </div>
        <p className="mt-2 text-[0.85rem] text-[#56635F]">{locale === "fr" ? "Chaque pièce enlève une supposition à l'IA." : "Each piece removes one guess the AI would have to make."}</p>
      </div>
      <div className="flex sm:flex-col items-end sm:items-stretch gap-3">
        <p className="text-[0.8rem] font-bold uppercase tracking-[0.12em] text-[#56635F] sm:text-center">{locale === "fr" ? "Réponse" : "Answer"}</p>
        <div className="relative h-24 sm:h-auto sm:flex-1 w-14 sm:w-full border-[3px] border-[#0B2A2F] bg-[#ffffff]" role="img" aria-label={pick(LEVEL[level])}>
          <div className="absolute bottom-0 inset-x-0 bg-signal transition-[height] duration-700 ease-out" style={{ height: `${(level / (LEVEL.length - 1)) * 100}%` }} />
        </div>
        <p className="font-bold text-[#0B2A2F] text-[0.95rem] sm:text-center leading-tight">{pick(LEVEL[level])}</p>
      </div>
    </div>
  );
}
