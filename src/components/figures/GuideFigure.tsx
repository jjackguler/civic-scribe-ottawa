/**
 * Explainer graphics for /guides pages: the house "Kanıt Dili" look, drawn in
 * code (no stock photos, no AI images). Each figure lives in its own file and
 * is registered here by id; guides place one with { k: "figure", fig: "<id>" }.
 *
 * Visual rules: night / paper / signal yellow / lake teal, heavy rules, plain
 * sans labels, one idea per figure, built up step by step.
 */
import type { ComponentType } from "react";
import { RotateCcw } from "lucide-react";
import { useLocale } from "@/lib/locale-context";
import { PromptAnatomy } from "./PromptAnatomy";
import { NextWordOdds } from "./NextWordOdds";
import { Loi25Timeline } from "./Loi25Timeline";
import { TrainingPipeline } from "./TrainingPipeline";
import { useSteps } from "./useSteps";

export type FigureProps = { step: number };
type Fig = { C: ComponentType<FigureProps>; steps: number; ms?: number };

export const FIGURES: Record<string, Fig> = {
  "prompt-anatomy": { C: PromptAnatomy, steps: 5, ms: 1100 },
  "next-word-odds": { C: NextWordOdds, steps: 4, ms: 1200 },
  "loi-25-timeline": { C: Loi25Timeline, steps: 4, ms: 1000 },
  "training-pipeline": { C: TrainingPipeline, steps: 3, ms: 1100 },
};


export function GuideFigure({ fig, caption }: { fig: string; caption: string }) {
  const f = FIGURES[fig];
  const { locale } = useLocale();
  const { ref, step, replay, playing } = useSteps(f?.steps ?? 0, f?.ms);
  if (!f) return null;
  const { C } = f;
  return (
    <figure className="not-prose font-sans my-8 text-[#14181a] border-y-[3px] border-[#0B2A2F] bg-[#F4F5F2]">
      <div ref={ref} className="px-3 py-5 sm:px-6 sm:py-7"><C step={step} /></div>
      <figcaption className="flex items-start justify-between gap-4 border-t border-[#cfd5d2] px-3 py-2.5 sm:px-6 font-sans text-[0.9rem] text-[#56635F]">
        <span><span className="font-bold text-[#0B2A2F]">{locale === "fr" ? "Graphique AI Broadsheet. " : "AI Broadsheet graphic. "}</span>{caption}</span>
        <button type="button" onClick={replay} disabled={playing} className="press shrink-0 inline-flex items-center gap-1.5 font-semibold text-[#0E6A70] disabled:opacity-40">
          <RotateCcw className="h-4 w-4" aria-hidden="true" />{locale === "fr" ? "Rejouer" : "Replay"}
        </button>
      </figcaption>
    </figure>
  );
}
