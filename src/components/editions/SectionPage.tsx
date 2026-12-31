/** News, its desks and Canada: the folio, the stage, one composed page, the films. Only our own pages; no other outlet's headline (owner, 26 Dec 2026). */
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Films, Folio, Heads, Rail, Sheet, Stage, Turn } from "./Section";
import { sectionStage, sheetOf } from "@/lib/panels";
import type { DeskId } from "@/lib/desks";
import { readsRight } from "@/lib/cover-art";
import type { LeadText } from "@/lib/newsroom";
import type { NewsroomSummary } from "@/lib/newsroom-types";
import type { Original } from "@/lib/originals-types";
import { useLocale } from "@/lib/locale-context";
import { SITE } from "@/lib/site";
import { t } from "@/lib/i18n";

export function SectionPage({ title, page, desk, stories: all, originals, text, loading, nav, middle, figure = "share" }: { title: string; page: "/news" | "/canada"; desk?: DeskId; stories: NewsroomSummary[]; originals: Original[]; text?: LeadText[]; loading?: boolean; nav?: ReactNode; middle?: ReactNode; figure?: "share" | false }) {
  const { locale } = useLocale(), fr = locale === "fr", stories = all.filter(s => readsRight(s, locale));
  const { panels, used } = sectionStage(stories, originals, locale, desk, page === "/canada" ? "canada" : desk ? undefined : "news"), { sheet, rows, rail, films } = sheetOf(stories, originals, used, locale, { desk, figure, text });
  return (
    <>
      <Folio title={title} page={page} quiet={!desk || page === "/canada"}>{nav}</Folio>
      <Stage panels={panels} title={title} />
      <Films films={films}>
        {!stories.length && <div className="ed"><p className="w hd-t">{loading ? t("loading", locale) : fr ? "Aucun résumé pour le moment." : "No summaries right now."}</p></div>}
        <Sheet sheet={sheet} />
        <Rail films={rail} title="Films" all={{ href: fr ? "/fr/originals" : "/originals", label: fr ? "Tous les films" : "All films" }} />
      </Films>
      {middle}
      <div className="ed"><div className="w older"><Heads key={desk ?? "all"} rows={rows} first={0} /></div></div>
      <Turn page={page} />
      <div className="ed"><p className="w by-line">
        {fr
          ? `Résumés de la rédaction d'${SITE.name}, rédigés avec l'IA. Le reportage appartient aux médias nommés à côté de chaque titre; les liens sont dans le résumé. `
          : `${SITE.name} newsroom summaries, written with AI. The reporting belongs to the outlets named beside each headline; the links are inside the summary. `}
        <Link to="/standards" hash="ai">{fr ? "Comment nous utilisons l'IA" : "How we use AI"}</Link>
      </p></div>
    </>
  );
}
