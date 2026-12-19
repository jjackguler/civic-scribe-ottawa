/**
 * Viral Check (Reality Check desk): fast checks on AI images, videos and claims that are spreading
 * on social media. Schema, rules and pure helpers; kept free of import.meta.glob so tests (tsx)
 * can import it. See reality-check.ts for loading.
 *
 *   src/content/reality-check/<id>.json  →  /reality-check#<id>  (and /fr/reality-check#<id>)
 *
 * House rules the schema enforces (a file that breaks one is left off the site and fails
 * scripts/reality-check-test.ts in CI):
 *   - We name the claim, never the account that spread it. A maker's own post may be linked as a
 *     source, but the copy never names or judges the person.
 *   - The result uses the Open Desk protocol's five stamps (ledger-schema STATUS_LABEL), so the
 *     ledger and this desk read as one system. "Refuted" shows as a big red FALSE.
 *   - Every entry starts with what is real, then what is wrong or missing.
 *   - Every entry cites at least one https source, and a "refuted" entry at least one source
 *     that is not the post itself (an established fact-checker or primary record).
 *   - An entry goes live only when a named human editor signs it (`approvedBy`). Unsigned files
 *     are valid drafts and stay off the site. A machine name is rejected.
 *   - Words that call people liars or frauds are rejected in the copy: we judge the claim.
 */
import { z } from "zod";
import { STATUSES, type Status } from "./ledger-schema";

export { STATUSES, type Status };

const httpsUrl = z.string().trim().url().refine((u) => /^https:\/\//i.test(u), "must be an https:// URL");
const bi = z.object({ en: z.string().trim().min(3), fr: z.string().trim().min(3) });

const MACHINE_SIGNER =
  /\b(ai|a\.i\.|claude|gpt|chatgpt|gemini|llm|bot|robot|automated|automatic|system|script|agent)\b/i;

/** Copy that judges people, not claims. "fake" stays allowed: it describes media, not a person. */
export const BANNED_WORDS = /\b(liar|liars|lying|lied|fraud|fraudster|scam|scammer|hoaxer|idiot|grifter|menteur|menteuse|escroc|arnaque)\b/i;

export const ENTRY_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const realityCheckSchema = z
  .object({
    version: z.literal(1),
    id: z.string().regex(ENTRY_ID, "lower-case words joined by hyphens"),
    status: z.enum(STATUSES),
    /** Optional short override for the stamp, e.g. "Fake image, real fence". Defaults by status. */
    stamp: bi.optional(),
    title: bi,
    claim: bi,
    real: bi,
    wrong: bi,
    /** Where and when it was first seen: platform and date only, never an account. */
    firstSeen: z.object({ platform: z.string().trim().min(1).max(40), date: z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/) }).strict(),
    sources: z.array(z.object({ name: z.string().trim().min(2), url: httpsUrl, independent: z.boolean() })).min(1),
    checkedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    approvedBy: z.string().trim().min(2).max(120).nullable(),
  })
  .strict()
  .superRefine((e, ctx) => {
    if (e.approvedBy && MACHINE_SIGNER.test(e.approvedBy))
      ctx.addIssue({ code: "custom", path: ["approvedBy"], message: "must be a named human editor" });
    if (e.status === "refuted" && !e.sources.some((s) => s.independent))
      ctx.addIssue({ code: "custom", path: ["sources"], message: "a refuted entry needs an independent source" });
    for (const k of ["title", "claim", "real", "wrong", "stamp"] as const) {
      const v = e[k];
      if (v && (BANNED_WORDS.test(v.en) || BANNED_WORDS.test(v.fr)))
        ctx.addIssue({ code: "custom", path: [k], message: "judges a person, not the claim" });
    }
  });

export type RealityCheckEntry = z.infer<typeof realityCheckSchema>;

export type Loaded = { entries: RealityCheckEntry[]; drafts: RealityCheckEntry[]; rejected: { file: string; errors: string[] }[] };

export function parseRealityCheckFile(file: string, data: unknown) {
  const out = realityCheckSchema.safeParse(data);
  if (!out.success) return { ok: false as const, errors: out.error.issues.map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`) };
  const base = file.split("/").pop()!.replace(/\.json$/, "");
  if (base !== out.data.id) return { ok: false as const, errors: [`file name ${base} must match id ${out.data.id}`] };
  return { ok: true as const, entry: out.data };
}

/** Signed entries (newest check first), unsigned drafts, and rejected files. */
export function loadRealityCheckFiles(files: Record<string, unknown>): Loaded {
  const res: Loaded = { entries: [], drafts: [], rejected: [] };
  for (const [file, mod] of Object.entries(files)) {
    const data = (mod as { default?: unknown })?.default ?? mod;
    const p = parseRealityCheckFile(file, data);
    if (!p.ok) res.rejected.push({ file, errors: p.errors });
    else (p.entry.approvedBy ? res.entries : res.drafts).push(p.entry);
  }
  res.entries.sort((a, b) => b.checkedAt.localeCompare(a.checkedAt) || a.id.localeCompare(b.id));
  return res;
}

/** The big word on the card. Refuted reads FALSE; the rest use the protocol's own label. */
export const STAMP_SHORT: Record<Status, { en: string; fr: string }> = {
  refuted: { en: "False", fr: "Faux" },
  conflicting: { en: "Conflicting evidence", fr: "Éléments contradictoires" },
  unresolved: { en: "No conclusion yet", fr: "Aucune conclusion" },
  attributed: { en: "Not yet tested", fr: "Pas encore vérifié" },
  supported: { en: "True", fr: "Vrai" },
};
