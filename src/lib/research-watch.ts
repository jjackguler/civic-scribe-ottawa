/** Loads the AI Research Watch articles committed to src/content/research-watch/*.json at build time. */
import { loadResearchFiles, type ResearchEntry } from "./research-watch-schema";

export * from "./research-watch-schema";

const FILES = import.meta.glob("../content/research-watch/*.json", { eager: true });
const loaded = loadResearchFiles(FILES);
if (loaded.rejected.length && typeof console !== "undefined") {
  for (const r of loaded.rejected) console.warn(`[research-watch] ${r.file} left off the site: ${r.errors.join("; ")}`);
}

/** Signed articles only; unsigned drafts never reach the site. */
export const RESEARCH_WATCH: ResearchEntry[] = loaded.entries;
