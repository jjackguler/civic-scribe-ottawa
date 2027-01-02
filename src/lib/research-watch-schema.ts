/**
 * AI Research Watch: a recurring series that reads one study or one first-hand account at a time.
 * Schema, rules and pure helpers; kept free of import.meta.glob so tests (tsx) can import it.
 * See research-watch.ts for loading and docs/research-watch.md for how to add an article.
 *
 *   src/content/research-watch/<slug>.json  →  /research-watch/<slug>  (and /fr/research-watch/<slug>)
 *
 * House rules the schema enforces (a file that breaks one is left off the site and fails
 * scripts/research-watch-test.ts in CI):
 *   - Every paragraph says whose voice it is: the source's ("source") or the paper's own ("ours").
 *     The page prints that beside the text, so a reader always knows which one they are reading.
 *   - Every article names one original source with an https link, what kind of text it is, and
 *     carries a research transparency note.
 *   - An article goes live only when a named human editor signs it (`approvedBy`), with a
 *     publication date and an answer to whether AI helped. Unsigned files are drafts and stay off
 *     the site. This repository is public: keep unpublished drafts out of it.
 *   - French is optional. Without it the French address shows the English text and says so.
 */
import { z } from "zod";

/** What kind of text the article reads. It decides the label beside the source's paragraphs. */
export const KINDS = ["academic", "practitioner"] as const;
export type Kind = (typeof KINDS)[number];
export type Voice = "source" | "ours";

const text = z.string().trim().min(2);
const bi = z.object({ en: text, fr: text }).strict();
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const httpsUrl = z.string().trim().url().refine((u) => /^https:\/\//i.test(u), "must be an https:// URL");
const MACHINE_SIGNER = /\b(ai|a\.i\.|claude|gpt|chatgpt|gemini|llm|bot|robot|automated|automatic|system|script|agent)\b/i;

/** A stretch of text in one voice. `tag` replaces the small line under the voice's name. */
const run = z
  .object({
    voice: z.enum(["source", "ours"]),
    tag: text.optional(),
    p: z.array(text).optional(),
    list: z.array(text).min(2).optional(),
    levels: z.array(z.object({ name: text, text }).strict()).min(2).max(4).optional(),
  })
  .strict()
  .refine((r) => r.p?.length || r.list || r.levels, "an empty run");

const copy = z
  .object({
    title: text,
    /** The <title>: at most 60 characters, or search engines cut it. */
    seoTitle: text.max(60),
    description: z.string().trim().min(50).max(155),
    dek: text,
    tags: z.array(text).min(1).max(8),
    /** `perspective` marks the paper's own closing section: it gets a field of its own. */
    sections: z.array(z.object({ h: text.optional(), perspective: z.literal(true).optional(), runs: z.array(run).min(1) }).strict()).min(1),
    note: text,
  })
  .strict();

export const researchSchema = z
  .object({
    version: z.literal(1),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "lower-case words joined by hyphens"),
    kind: z.enum(KINDS),
    /** The name beside the source's paragraphs, e.g. "Yamabe's paper". */
    voice: bi,
    source: z
      .object({
        author: text,
        title: text,
        /** Where it appeared, and the collection or type, in the source's own words. */
        publisher: text,
        series: text.optional(),
        type: bi,
        institution: text.optional(),
        date: day,
        dateIs: z.enum(["published", "accepted"]),
        doi: z.string().regex(/^10\.\d{4,9}\/\S+$/).optional(),
        url: httpsUrl,
      })
      .strict(),
    en: copy,
    fr: copy.nullable(),
    publishedAt: day.nullable(),
    updatedAt: day.optional(),
    approvedBy: z.string().trim().min(2).max(120).nullable(),
    /** Did AI help write it? `null` while nobody has answered; a signed article needs the answer. */
    aiAssisted: z.boolean().nullable(),
  })
  .strict()
  .superRefine((e, ctx) => {
    const bad = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
    if (e.approvedBy && MACHINE_SIGNER.test(e.approvedBy)) bad("approvedBy", "must be a named human editor");
    if (e.approvedBy && !e.publishedAt) bad("publishedAt", "a signed article needs a publication date");
    if (e.approvedBy && e.aiAssisted === null) bad("aiAssisted", "say whether AI helped before signing");
    for (const l of ["en", "fr"] as const) {
      const c = e[l];
      if (!c) continue;
      const voices = new Set(c.sections.flatMap((s) => s.runs.map((r) => r.voice)));
      if (voices.size < 2) bad(l, "needs both the source's voice and our own");
      if (!c.sections.some((s) => s.perspective)) bad(l, "needs a section with our own perspective");
      if (c.sections.some((s) => s.perspective && s.runs.some((r) => r.voice !== "ours"))) bad(l, "the perspective section is ours alone");
    }
  });

export type ResearchEntry = z.infer<typeof researchSchema>;
export type ResearchCopy = ResearchEntry["en"];

export type LoadedResearch = { entries: ResearchEntry[]; drafts: ResearchEntry[]; rejected: { file: string; errors: string[] }[] };

export function parseResearchFile(file: string, data: unknown) {
  const out = researchSchema.safeParse(data);
  if (!out.success) return { ok: false as const, errors: out.error.issues.map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`) };
  const base = file.split("/").pop()!.replace(/\.json$/, "");
  if (base !== out.data.slug) return { ok: false as const, errors: [`file name ${base} must match slug ${out.data.slug}`] };
  return { ok: true as const, entry: out.data };
}

/** Signed articles (newest first), unsigned drafts, and rejected files. */
export function loadResearchFiles(files: Record<string, unknown>): LoadedResearch {
  const res: LoadedResearch = { entries: [], drafts: [], rejected: [] };
  for (const [file, mod] of Object.entries(files)) {
    const p = parseResearchFile(file, (mod as { default?: unknown })?.default ?? mod);
    if (!p.ok) res.rejected.push({ file, errors: p.errors });
    else (p.entry.approvedBy ? res.entries : res.drafts).push(p.entry);
  }
  res.entries.sort((a, b) => b.publishedAt!.localeCompare(a.publishedAt!) || a.slug.localeCompare(b.slug));
  return res;
}

/** The text in the reader's language, or the English one where there is no French yet. */
export const copyOf = (e: ResearchEntry, locale: "en" | "fr"): ResearchCopy => (locale === "fr" && e.fr ? e.fr : e.en);

export const plainBody = (c: ResearchCopy) =>
  c.sections.flatMap((s) => [s.h, ...s.runs.flatMap((r) => [...(r.p ?? []), ...(r.list ?? []), ...(r.levels ?? []).map((l) => `${l.name}. ${l.text}`)])]).filter((x): x is string => !!x).join("\n\n");
export const wordsOf = (c: ResearchCopy) => plainBody(c).split(/\s+/).length;
