/**
 * Turning a model reply into a draft we can check, or saying why it can't be one.
 * Nothing here trusts the model: lengths are capped, unknown source markers are
 * dropped, and "confirmed" is counted (two outlets, or the party itself), never chosen.
 */
import type { DispatchAttributed, DispatchClaim, DispatchEvent, DispatchSource } from "../../src/lib/dispatch-types";
import { MARKER_RE, type ArticleSection, type SectionKind } from "../../src/lib/newsroom-types";

export type Draft = {
  headline: string;
  dek: string;
  news: string;
  thirty: string[];
  confirmed: DispatchClaim[];
  claimed: DispatchAttributed[];
  unknown: string[];
  matters: string;
  sections: ArticleSection[];
  body: { plain: string[]; expert: string[] };
  timeline: DispatchEvent[];
};

export type RawDraft = Partial<{
  skip: boolean;
  reason: string;
  headline: string; dek: string; news: string; thirty: unknown[]; matters: string; unknown: unknown[];
  confirmed: { text?: unknown; src?: unknown }[];
  claimed: { text?: unknown; by?: unknown; src?: unknown }[];
  timeline: { when?: unknown; text?: unknown; src?: unknown }[];
  article: Partial<Record<SectionKind, unknown[]>>;
  plain: unknown[];
  expert: unknown[];
}>;

const KINDS: SectionKind[] = ["news", "matters", "details", "known", "limits", "background", "next"];

const str = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
const arr = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
const keysOf = (v: unknown, valid: Set<string>) => [...new Set(arr<unknown>(v).filter((k): k is string => typeof k === "string" && valid.has(k)))];

/** The marker keys in a paragraph, in order: "[s1,s3] … [b1]" → ["s1","s3","b1"]. */
export function markerKeys(p: string): string[] {
  return [...p.matchAll(MARKER_RE)].flatMap(m => m[1].split(/\s*,\s*/));
}

/** Keep only markers that point at something real; [bN] only where background is allowed. */
function cleanMarkers(p: string, valid: Set<string>, allowB: boolean): string {
  return p.replace(MARKER_RE, (_m, ks: string) => {
    const ok = ks.split(/\s*,\s*/).filter(k => valid.has(k) && (allowB || k.startsWith("s")));
    return ok.length ? ` [${ok.join(",")}]` : "";
  }).replace(/\s+([.,;:])/g, "$1").trim();
}

/**
 * Headlines in our house style are in sentence case. Models often write Title
 * Case ("OpenAI Cuts Revenue Estimate"), which would make every word look like
 * a name to the fact guard. Lowercase capitalised words that the sources never
 * capitalise; keep real names, acronyms and brand spellings (OpenAI, iPhone).
 */
export function sentenceCase(text: string, sourceText: string): string {
  const keep = new Set([...sourceText.matchAll(/\b\p{Lu}[\p{L}\d'’-]*/gu)].map(m => m[0]));
  return text.replace(/(^|[\s(«“"])(\p{Lu}[\p{Ll}'’-]+)\b/gu, (all, pre: string, w: string, at: number) => {
    const sentenceStart = at === 0 || /[.!?:]\s*$/.test(text.slice(0, at + pre.length));
    return sentenceStart || keep.has(w) ? all : pre + w.toLowerCase();
  });
}

/**
 * Small models (the busy-day fallback) often get the envelope wrong while the content is fine:
 * the draft wrapped in one key ({"draft": {…}}, {"article": {…whole draft}}), or "thirty" as one
 * string. Unwrap those; anything still missing fails as before.
 */
export function unwrapDraft(r: RawDraft | null | undefined): RawDraft | null | undefined {
  if (!r || typeof r !== "object" || Array.isArray(r) || r.headline || r.skip) return r;
  const inner = Object.values(r).find(v => v && typeof v === "object" && !Array.isArray(v) && "headline" in (v as object));
  return inner ? { ...(inner as RawDraft) } : r;
}
/**
 * The copy editor's rewrite, onto the draft it was given. Small models often return the
 * article's sections at the top level ("news": [paragraphs], "matters", "details", "limits", "background", "next")
 * and leave out fields they didn't touch ("thirty"). Put the sections back under "article" and
 * keep the draft's own value for anything left out. The fact guard and house style run again on
 * the result, so nothing kept from the draft escapes a check.
 */
export function mergeRewrite(raw: RawDraft | null | undefined, before: RawDraft): RawDraft | null | undefined {
  const r = unwrapDraft(raw);
  if (!r || typeof r !== "object" || Array.isArray(r) || r.skip) return r;
  const out: Record<string, unknown> = { ...r };
  if (!out.article || typeof out.article !== "object") {
    const article: Partial<Record<SectionKind, unknown[]>> = {};
    for (const kind of KINDS) {
      if (Array.isArray(out[kind])) { article[kind] = out[kind] as unknown[]; delete out[kind]; }
    }
    if (Object.keys(article).length) out.article = article;
  }
  for (const [k, v] of Object.entries(before)) {
    const got = out[k];
    if (got === undefined || got === null || got === "" || (Array.isArray(got) && !got.length)) out[k] = v;
  }
  return out as RawDraft;
}

const lines = (v: unknown): unknown[] => (typeof v === "string" ? v.split(/\n+|(?:^|\s)[•\-–]\s+|(?<=[.!?])\s+(?=\p{Lu})/u).map(x => x.trim()).filter(Boolean) : arr<unknown>(v));

export function shapeDraft(raw: RawDraft | null | undefined, sources: DispatchSource[], backgroundKeys: string[], sourceText = ""): Draft | string {
  const r = unwrapDraft(raw);
  if (!r || typeof r !== "object") return "no reply";
  if (r.skip) return `skip${r.reason ? `: ${str(r.reason, 200)}` : ""}`;
  const srcKeys = new Set(sources.map(s => s.key));
  const valid = new Set([...srcKeys, ...backgroundKeys]);
  const names = `${sourceText}\n${sources.map(s => `${s.title} ${s.outlet}`).join("\n")}`;
  const sc = (t: string) => sentenceCase(t, names);
  const headline = sc(str(r.headline, 140));
  const dek = str(r.dek, 300);
  const news = str(r.news, 300);
  const thirty = lines(r.thirty).map(x => sc(str(x, 160))).filter(Boolean).slice(0, 3);
  const matters = str(r.matters, 480);
  if (!headline || !news || thirty.length !== 3 || !matters) {
    const missing = [!headline && "headline", !news && "news", thirty.length !== 3 && `thirty (${thirty.length} lines)`, !matters && "matters"].filter(Boolean).join(", ");
    return `missing fields: ${missing} (reply keys: ${Object.keys(r).slice(0, 12).join(",") || "none"})`;
  }

  const sections: ArticleSection[] = [];
  // Models sometimes return a section as one string, or the whole article as text: accept both.
  const art: Record<string, unknown> = typeof r.article === "string" ? { news: String(r.article).split(/\n\s*\n/) } : (r.article ?? {});
  for (const kind of KINDS) {
    const raw = art[kind];
    const paras = arr<unknown>(typeof raw === "string" ? raw.split(/\n\s*\n/) : raw)
      .map(p => (typeof p === "string" ? cleanMarkers(p.replace(/\s+/g, " "), valid, kind === "background") : ""))
      .filter(p => p.replace(MARKER_RE, "").trim().length > 0)
      .slice(0, 6)
      .map(p => p.slice(0, 1600));
    if (paras.length) sections.push({ kind, paras });
  }
  if (!sections.some(s => s.kind === "news")) return "no news section";

  // Claude often returns "plain" and "expert" as one string of paragraphs, not an array: accept both.
  const paras = (v: unknown) => typeof v === "string" ? v.split(/\n\s*\n/).map(x => x.trim()).filter(Boolean) : arr<unknown>(v);
  const plain = paras(r.plain).map(p => (typeof p === "string" ? cleanMarkers(p, srcKeys, false) : "")).filter(Boolean).slice(0, 3);
  const expert = paras(r.expert).map(p => (typeof p === "string" ? cleanMarkers(p, srcKeys, false) : "")).filter(Boolean).slice(0, 3);
  if (plain.length === 0) return "no plain version";

  const confirmed = arr<{ text?: unknown; src?: unknown }>(r.confirmed)
    .map(x => ({ text: str(x.text, 260), src: keysOf(x.src, srcKeys) })).filter(x => x.text && x.src.length).slice(0, 5);
  const claimed: DispatchAttributed[] = arr<{ text?: unknown; by?: unknown; src?: unknown }>(r.claimed)
    .map(x => ({ text: str(x.text, 260), by: str(x.by, 80), src: keysOf(x.src, srcKeys) })).filter(x => x.text && x.by && x.src.length).slice(0, 5);
  const unknown = arr<unknown>(r.unknown).map(x => str(x, 220)).filter(Boolean).slice(0, 4);
  const timeline = arr<{ when?: unknown; text?: unknown; src?: unknown }>(r.timeline)
    .map(x => ({ when: str(x.when, 60), text: str(x.text, 220), src: keysOf(x.src, srcKeys) })).filter(x => x.when && x.text && x.src.length).slice(0, 8);
  if (confirmed.length + claimed.length === 0) return "no points";

  // "Reported by more than one outlet" is counted, not chosen: two or more independent
  // publishers. A company, lab or agency announcing its own news is an announcement
  // in its name, never a confirmation; nothing here is "independently verified".
  const official = new Set(sources.filter(s => s.official).map(s => s.key));
  const outletOf = new Map(sources.map(s => [s.key, s.outlet]));
  const confirmedOk: DispatchClaim[] = [];
  for (const c of confirmed) {
    const independent = new Set(c.src.filter(k => !official.has(k)).map(k => outletOf.get(k)));
    if (independent.size >= 2) confirmedOk.push(c);
    else {
      const party = c.src.find(k => official.has(k));
      claimed.push({ ...c, by: outletOf.get(party ?? c.src[0]) ?? "" });
    }
  }
  return { headline, dek, news, thirty, confirmed: confirmedOk, claimed: claimed.slice(0, 6), unknown, matters, sections, body: { plain, expert }, timeline };
}

/**
 * The French must line up with the English point for point; the English
 * decides which source backs which point. Returns why it doesn't line up.
 */
export function alignFrench(fr: Draft, en: Draft): string | null {
  if (fr.confirmed.length !== en.confirmed.length || fr.claimed.length !== en.claimed.length || fr.timeline.length !== en.timeline.length) return "points don't line up with the English";
  const kinds = (d: Draft) => d.sections.map(s => s.kind).join(",");
  if (kinds(fr) !== kinds(en)) return "sections don't line up with the English";
  fr.confirmed.forEach((x, i) => (x.src = en.confirmed[i].src));
  fr.claimed.forEach((x, i) => (x.src = en.claimed[i].src));
  fr.timeline.forEach((x, i) => (x.src = en.timeline[i].src));
  return null;
}

/** The draft as the model sees it again (for the copy editor and the translator). */
export function toRaw(d: Draft): RawDraft {
  const article: Partial<Record<SectionKind, string[]>> = {};
  for (const s of d.sections) article[s.kind] = s.paras;
  return {
    headline: d.headline, dek: d.dek, news: d.news, thirty: d.thirty, confirmed: d.confirmed, claimed: d.claimed,
    unknown: d.unknown, matters: d.matters, article, plain: d.body.plain, expert: d.body.expert, timeline: d.timeline,
  };
}
