/** Loads the Viral Check entries committed to src/content/reality-check/*.json at build time. */
import { loadRealityCheckFiles, type RealityCheckEntry } from "./reality-check-schema";

export * from "./reality-check-schema";

const FILES = import.meta.glob("../content/reality-check/*.json", { eager: true });
const loaded = loadRealityCheckFiles(FILES);
if (loaded.rejected.length && typeof console !== "undefined") {
  for (const r of loaded.rejected) console.warn(`[reality-check] ${r.file} left off the site: ${r.errors.join("; ")}`);
}

/** Signed entries only; unsigned drafts never reach the site. */
export const REALITY_CHECK: RealityCheckEntry[] = loaded.entries;
