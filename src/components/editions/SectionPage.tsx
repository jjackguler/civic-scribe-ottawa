/** News, its desks and Canada: the stage, the headlines, the films. Only our own pages; no other outlet's headline (owner, 26 Dec 2026). */
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Films, Heads, PageHead, Rail, Stage } from "./Section";
import { sectionStage, underStage } from "@/lib/panels";
import type { DeskId } from "@/lib/desks";
import type { NewsroomSummary } from "@/lib/newsroom-types";
import type { Original } from "@/lib/originals-types";
import { useLocale } from "@/lib/locale-context";
import { SITE } from "@/lib/site";
import { t } from "@/lib/i18n";

export function SectionPage({ title, desk, stories, originals, loading, nav, middle }: { title: string; desk?: DeskId; stories: NewsroomSummary[]; originals: Original[]; loading?: boolean; nav?: ReactNode; middle?: ReactNode }) {
  const { locale } = useLocale(), fr = locale === "fr";
  const { panels, used } = sectionStage(stories, originals, locale, desk), { rows, rail, films } = underStage(stories, originals, used, locale, desk);
  return (
    <>
      <Stage panels={panels} title={title} />
      <Films films={films}>
        <div className="ed"><div className="w">
          <PageHead title={title}>{nav}</PageHead>
          {stories.length ? <Heads key={desk ?? "all"} rows={rows} /> : <p className="hd-t">{loading ? t("loading", locale) : fr ? "Aucun résumé pour le moment." : "No summaries right now."}</p>}
        </div></div>
        {middle}
        <Rail films={rail} title="Films" all={{ href: fr ? "/fr/originals" : "/originals", label: fr ? "Tous les films" : "All films" }} />
      </Films>
      <div className="ed"><p className="w by-line">
        {fr
          ? `Résumés de la rédaction d'${SITE.name}, rédigés avec l'IA. Le reportage appartient aux médias nommés à côté de chaque titre; les liens sont dans le résumé. `
          : `${SITE.name} newsroom summaries, written with AI. The reporting belongs to the outlets named beside each headline; the links are inside the summary. `}
        <Link to="/how-we-use-ai">{fr ? "Comment nous utilisons l'IA" : "How we use AI"}</Link>
      </p></div>
    </>
  );
}
