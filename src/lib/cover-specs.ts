/**
 * Front pages composed for one story. Each entry says which kind of page the story asks for
 * (src/editions/covers.ts) and gives the few words that page needs. The running text comes from
 * the summary itself, so a cover can never say more than its story.
 * To compose a day: read the story, find its shape (a price that jumped, a voice, a count), add the
 * story's id here in both languages, and check every figure against the summary.
 */
import type { Bi } from "./i18n";
import type { Cover, Tone } from "@/editions/covers";
import type { NewsroomSummary } from "./newsroom-types";

type Spec = { tone: Tone; headline: Bi; dek: Bi } & (
  | { kind: "hang"; moods?: boolean; items: { value: number; label: Bi; note: Bi }[] }
  | { kind: "interrupt"; says: { en: string[]; fr: string[] }; sayLabel: Bi }
  | { kind: "doors"; count: number; knock: Bi; each: Bi; answers: { en: string[]; fr: string[] } }
);

export const COVERS: Record<string, Spec> = {
  // Friend's pendant, 24 Dec 2026. The Verge: first $129, then $249, now $999 a month.
  e0lppk: {
    kind: "hang", moods: true, tone: "sky",
    headline: { en: "A Friend now costs $999 a month", fr: "Un Friend coûte maintenant 999 $ par mois" },
    dek: { en: "The AI companion you wear around your neck was $129 at first. It can now shop for you, too.", fr: "Le compagnon d'IA qui se porte au cou coûtait 129 $ à l'origine. Il peut maintenant faire des achats pour vous." },
    items: [
      { value: 129, label: { en: "$129", fr: "129 $" }, note: { en: "at first", fr: "à l'origine" } },
      { value: 249, label: { en: "$249", fr: "249 $" }, note: { en: "after that", fr: "ensuite" } },
      { value: 999, label: { en: "$999", fr: "999 $" }, note: { en: "every month, now", fr: "chaque mois, maintenant" } },
    ],
  },
  // Gemini Live Duplex, 21 Dec 2026: a voice model that hears you while it speaks.
  abduplex26: {
    kind: "interrupt", tone: "coral",
    headline: { en: "Say “mm-hmm” to an AI. Should it stop talking?", fr: "Quand on dit « hum hum », une IA doit-elle se taire ?" },
    dek: { en: "Google says its new voice model listens while it speaks. Tap a bubble to butt in.", fr: "Google dit que son nouveau modèle vocal écoute tout en parlant. Touchez une bulle pour l'interrompre." },
    says: { en: ["mm-hmm", "Wait.", "mm-hmm", "uh-huh"], fr: ["hum hum", "Attendez.", "hum hum", "oui oui"] },
    sayLabel: { en: "Say it", fr: "Dites-le" },
  },
  // Transluce, 21 Dec 2026: all 12 services make outside safety tests harder.
  "1qsgg1r": {
    kind: "doors", tone: "black", count: 12,
    headline: { en: "12 chatbots. 12 locks for the people who test them", fr: "12 robots. 12 verrous pour ceux qui les testent" },
    dek: { en: "A group called Transluce says every service it studied makes outside safety tests harder, by law or by code.", fr: "Le groupe Transluce affirme que chaque service étudié complique les tests de sécurité indépendants, par le droit ou par la technique." },
    knock: { en: "Go on, knock.", fr: "Allez-y, frappez." },
    each: { en: "Knock on door %n", fr: "Frapper à la porte %n" },
    answers: {
      en: ["Door %n did not open.", "Nor did door %n.", "Which 12 services? The report we read does not say.", "More than a billion people a day use them, Transluce says.", "Transluce wants the law to protect the testers."],
      fr: ["La porte %n est restée fermée.", "La porte %n aussi.", "Quels sont ces 12 services ? L'article lu ne le dit pas.", "Plus d'un milliard de personnes les utilisent chaque jour, dit Transluce.", "Transluce veut que la loi protège les testeurs."],
    },
  },
};

export const COVER_ANSWERS = (id: string, l: "en" | "fr") => { const s = COVERS[id]; return s?.kind === "doors" ? s.answers[l] : undefined; };

const TONES: Tone[] = ["sky", "sun", "coral", "white"];
const amount = (n: string, unit = "") => parseFloat(n.replace(/[\s\u00a0\u202f]/g, "").replace(/,(?=\d{3})/g, "").replace(",", ".")) * (/^(m|M)/.test(unit) && !/^milliard/i.test(unit) ? 1e6 : /^(b|milliard)/i.test(unit) ? 1e9 : 1);
const UNIT = "(?:[\\s\\u00a0\\u202f]?(million|billion|millions?|milliards?))?";
const JUMP = {
  en: new RegExp(`from (\\$)([\\d.,]+\\d|\\d)${UNIT} to \\$([\\d.,]+\\d|\\d)${UNIT}`, "i"),
  fr: new RegExp(`de ()([\\d][\\d.,\\u00a0\\u202f ]*)${UNIT}(?:[\\s\\u00a0\\u202f]de)?[\\s\\u00a0\\u202f]?\\$ à ([\\d][\\d.,\\u00a0\\u202f ]*)${UNIT}(?:[\\s\\u00a0\\u202f]de)?[\\s\\u00a0\\u202f]?\\$`, "i"),
};
const SAID = { en: /“([^“”]{2,24})”/, fr: /«[\s\u00a0\u202f]*([^«»]{2,24}?)[\s\u00a0\u202f]*»/ };

/**
 * An ordinary day, with no entry above: a price that went "from $X to $Y" hangs from the masthead,
 * and a headline with something said in it is interrupted by it. Read from the summary's own words,
 * in this language only. Without either shape the answer is null, and cutCover() below dresses the day.
 */
export function autoCover(s: NewsroomSummary, l: "en" | "fr", x: { paras: string[]; by: string; credit: string; href: string; more: string }): Cover | null {
  const c = s[l], tone = TONES[Math.floor(Date.parse(s.createdAt) / 86_400_000) % TONES.length], base = { tone, headline: c.headline, dek: c.dek, ...x };
  const m = `${c.headline} ${c.dek} ${c.news}`.match(JUMP[l]);
  if (m) {
    const [, , a, ua = "", b, ub = ""] = m, was = amount(a, ua || ub), now = amount(b, ub);
    const label = (n: string, u: string) => (l === "en" ? `$${n}${u ? ` ${u}` : ""}` : `${n.trim()}${u ? ` ${u}` : ""} $`);
    if (was > 0 && now > 0 && now / was < 60 && was / now < 60) return { ...base, kind: "hang", items: [{ value: was, label: label(a, ua || ub), note: l === "fr" ? "avant" : "before" }, { value: now, label: label(b, ub), note: l === "fr" ? "maintenant" : "now" }] };
  }
  const q = c.headline.match(SAID[l]);
  if (q) return { ...base, kind: "interrupt", says: [q[1]], sayLabel: l === "fr" ? "Dites-le" : "Say it" };
  return null;
}
/** Any other day: the story's photo, cut into the shape of the day. Six shapes and four papers, so a pairing comes back after twelve days.
 * A picture made for the story is a composition of its own: it only gets the torn edge. A story with no picture runs on its headline and words. */
export function cutCover(s: NewsroomSummary, l: "en" | "fr", image: { src: string; alt: string; whole?: boolean } | null, photo: string, x: { paras: string[]; by: string; credit: string; href: string; more: string }): Cover {
  const day = Math.floor(Date.parse(s.createdAt) / 86_400_000);
  return { ...x, kind: "cut", tone: TONES[day % TONES.length], shape: image?.whole ? 4 : day % 6, headline: s[l].headline, dek: s[l].dek, image: image && { src: image.src, alt: image.alt }, photo };
}
/** True when both languages can carry a composed page. */
export const composes = (s: NewsroomSummary): boolean => { const x = { paras: [], by: "", credit: "", href: "", more: "" }; return !!COVERS[s.id] || (!!autoCover(s, "en", x) && !!autoCover(s, "fr", x)); };

/** The cover in one language, with the summary's own paragraphs, byline, sources and link. */
export function coverOf(id: string, l: "en" | "fr", x: { paras: string[]; by: string; credit: string; href: string; more: string }): Cover | null {
  const s = COVERS[id];
  if (!s) return null;
  const base = { tone: s.tone, headline: s.headline[l], dek: s.dek[l], ...x };
  if (s.kind === "hang") return { ...base, kind: "hang", moods: s.moods, items: s.items.map(i => ({ value: i.value, label: i.label[l], note: i.note[l] })) };
  if (s.kind === "interrupt") return { ...base, kind: "interrupt", says: s.says[l], sayLabel: s.sayLabel[l] };
  return { ...base, kind: "doors", count: s.count, knock: s.knock[l], each: s.each[l] };
}
