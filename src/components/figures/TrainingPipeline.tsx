import { useLocale } from "@/lib/locale-context";
import type { Bi } from "@/lib/i18n";
import type { FigureProps } from "./GuideFigure";

const STEPS: { label: Bi; text: Bi; tone: string }[] = [
  { label: { en: "Examples in", fr: "Exemples" }, text: { en: "text · images · audio", fr: "texte · images · audio" }, tone: "bg-signal text-signal-ink" },
  { label: { en: "Model adjusts", fr: "Le modèle s'ajuste" }, text: { en: "prediction → error → update", fr: "prédiction → erreur → mise à jour" }, tone: "bg-[#0E6A70] text-white" },
  { label: { en: "Patterns out", fr: "Motifs appris" }, text: { en: "useful regularities", fr: "régularités utiles" }, tone: "bg-[#0B2A2F] text-white" },
];

export function TrainingPipeline({ step }: FigureProps) {
  const { pick, locale } = useLocale();
  const shown = Math.min(step, STEPS.length);
  return (
    <div className="font-sans">
      <p className="text-[0.8rem] font-bold uppercase tracking-[0.12em] text-[#56635F]">{locale === "fr" ? "Une boucle d'apprentissage" : "A learning loop"}</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto_1fr_auto_1fr] sm:items-stretch">
        {STEPS.map((s, i) => (
          <div key={i} className="contents">
            <div className={`min-h-24 border-[3px] border-[#0B2A2F] p-3 transition-opacity duration-500 ${i < shown ? "opacity-100" : "opacity-25"} ${s.tone}`}>
              <p className="text-[0.68rem] font-bold uppercase tracking-[0.12em] opacity-80">{pick(s.label)}</p>
              <p className="mt-2 text-[1rem] font-semibold leading-tight">{pick(s.text)}</p>
            </div>
            {i < STEPS.length - 1 && <div className="hidden items-center justify-center text-2xl font-bold text-[#0B2A2F] sm:flex" aria-hidden="true">→</div>}
          </div>
        ))}
      </div>
      <div className={`mt-4 border-2 border-[#0B2A2F] bg-[#ffffff] p-3 text-[0.9rem] text-[#0B2A2F] transition-opacity duration-500 ${step >= 3 ? "opacity-100" : "opacity-25"}`}>
        <strong>{locale === "fr" ? "À retenir : " : "Important: "}</strong>
        {locale === "fr" ? "un modèle n'apprend pas les données qu'il n'a jamais vues; il peut donc mal répondre sur des cas absents ou rares dans ses exemples." : "a model cannot learn from data it never saw, so it may perform poorly on cases missing or rare in its examples."}
      </div>
    </div>
  );
}
