/**
 * Front pages composed for one story. Each entry says which kind of page the story asks for
 * (src/editions/covers.ts) and gives the few words that page needs. The running text comes from
 * the summary itself, so a cover can never say more than its story.
 * To compose a day: read the story, find its shape (a price that jumped, a voice, a count), add the
 * story's id here in both languages, and check every figure against the summary.
 */
import type { Bi } from "./i18n";
import type { Cover, Tone } from "@/editions/covers";
import { announced, type Pencil } from "@/editions/pencil";
import type { NewsroomSummary } from "./newsroom-types";

type Spec = { tone: Tone; headline: Bi; dek: Bi } & (
  | { kind: "hang"; moods?: boolean; items: { value: number; label: Bi; note: Bi }[] }
  | { kind: "interrupt"; says: { en: string[]; fr: string[] }; sayLabel: Bi }
  | { kind: "object"; shape: "tall" | "wide"; image: { src: string; alt: Bi; width: number; height: number }; shadow?: string; note?: { lead: Bi; text: Bi } }
  /** The only place where the pencil may strike words out: a person has read both sources and approved it. */
  | { kind: "pencil"; words: string; lang: "en" | "fr"; fix: { src: Bi; text: Bi }; label: Bi; url: string }
  | { kind: "doors"; count: number; knock: Bi; each: Bi; answers: { en: string[]; fr: string[] } }
);

export const COVERS: Record<string, Spec> = {
  // OpenAI in Toronto, 22 Dec 2026: an office with no date. Global News: "expected to support a staff of about 100".
  aboffice26: {
    kind: "object", shape: "tall", tone: "white",
    headline: { en: "OpenAI will open a Toronto office, but gives no opening date", fr: "OpenAI ouvrira un bureau à Toronto, mais ne dit pas quand" },
    dek: { en: "The company says it will grow its team in the city “substantially”. How many jobs that means comes from news reports, not from the announcement.", fr: "L'entreprise dit vouloir agrandir « considérablement » son équipe dans la ville. Le nombre d'emplois vient des médias, pas de l'annonce." },
    image: { src: "/img/objects/chairs-100.webp", width: 560, height: 3600, alt: { en: "One hundred black office chairs in a single stack, taller than the page", fr: "Cent chaises de bureau noires en une seule pile, plus haute que la page" } },
    shadow: "/img/objects/chairs-100-shadow.webp",
    note: { lead: { en: "100 chairs, drawn to scale.", fr: "100 chaises, dessinées à l'échelle." }, text: { en: "An OpenAI official told Global News to expect about 100 people. OpenAI has not said when the office opens.", fr: "Un responsable d'OpenAI a parlé à Global News d'une centaine de personnes. OpenAI n'a pas dit quand le bureau ouvrira." } },
  },
  // Muse Network, 21 Dec 2026: two agents settle a plan while their people do something else.
  abmuse26: {
    kind: "object", shape: "wide", tone: "white",
    headline: { en: "Meta's AI agents can now make plans with your friends' agents", fr: "Les agents IA de Meta s'organisent maintenant entre amis" },
    dek: { en: "Your Muse can ask a friend's Muse which evening is free, without either of you typing. You set what it may share, but it also uses its own judgment.", fr: "Votre Muse peut demander à celle d'un ami quel soir est libre, sans que personne n'écrive. Vous fixez ce qu'elle partage, mais elle se sert aussi de son jugement." },
    image: { src: "/img/objects/chairs-two.webp", width: 2000, height: 955, alt: { en: "Two empty chairs face each other. Their shadows meet on the floor between them.", fr: "Deux chaises vides se font face. Leurs ombres se touchent sur le sol." } },
  },
  // Google DeepMind's monitor, Dec 2026. Its post says "nearly 3x", its paper gives 2.2x for the same comparison.
  abguard26: {
    kind: "pencil", tone: "sun", words: "“nearly 3x”", lang: "en",
    fix: { src: { en: "/img/pencil/two-en.webp", fr: "/img/pencil/two-fr.webp" }, text: { en: "2.2x", fr: "2,2x" } },
    label: { en: "What Google DeepMind's post says, and what its paper says", fr: "Ce que dit le billet de Google DeepMind, et ce que dit son étude" },
    url: "https://deepmind.google/blog/bringing-real-time-security-oversight-to-ai-agents/",
    headline: { en: "Google's guard for AI agents helps less than its post says", fr: "Le gardien des agents IA de Google aide moins qu'annoncé" },
    dek: { en: "The announcement says attacks fell “nearly 3x” against existing safeguards. The company's own paper gives 2.2 times for that comparison.", fr: "L'annonce parle d'attaques réduites de « près de 3 fois » par rapport aux protections existantes. L'étude de l'entreprise donne 2,2 fois pour cette comparaison." },
  },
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

/** The pencil for the article page: only on a page a person made. There the headline is the large thing, so the
 *  announcement's own words stay on the front page (one large thing per page). */
export function pencilFor(s: Pick<NewsroomSummary, "id">, l: "en" | "fr"): Pencil | null {
  const c = COVERS[s.id];
  return c?.kind === "pencil" ? handPencil(c, l) : null;
}
const handPencil = (s: Extract<Spec, { kind: "pencil" }>, l: "en" | "fr"): Pencil => ({ text: s.words, lang: s.lang === l ? undefined : s.lang, fix: { src: s.fix.src[l], text: s.fix.text[l] }, label: s.label[l], href: s.url });

/** The page every other story gets, with no hand on it (owner, 26 Dec 2026: always as calm as the page with the chairs).
 *  One large thing: a real photo of the subject, else the announcement's words in this language, else the headline.
 *  The plain sheet, or the yellow of the second page (cover-art.ts, pickLeads). No other colour without a person. */
export function calmCover(s: NewsroomSummary, l: "en" | "fr", image: { src: string; alt: string } | null, photo: string, x: { paras: string[]; by: string; credit: string; href: string; more: string }, tone: "white" | "sun" = "white"): Cover {
  const q = image ? undefined : s.cover?.quote?.[l];
  return { ...x, paras: x.paras.slice(0, 3), kind: "calm", tone, headline: s[l].headline, dek: "", quote: q ? announced(q, l) : null, image, photo };
}

/** The cover in one language, with the summary's own paragraphs, byline, sources and link. */
export function coverOf(id: string, l: "en" | "fr", x: { paras: string[]; by: string; credit: string; href: string; more: string }): Cover | null {
  const s = COVERS[id];
  if (!s) return null;
  const base = { tone: s.tone, headline: s.headline[l], dek: s.dek[l], ...x };
  if (s.kind === "hang") return { ...base, kind: "hang", moods: s.moods, items: s.items.map(i => ({ value: i.value, label: i.label[l], note: i.note[l] })) };
  if (s.kind === "interrupt") return { ...base, kind: "interrupt", says: s.says[l], sayLabel: s.sayLabel[l] };
  if (s.kind === "object") return { ...base, kind: "object", shape: s.shape, image: { ...s.image, alt: s.image.alt[l] }, shadow: s.shadow, note: s.note && { lead: s.note.lead[l], text: s.note.text[l] } };
  if (s.kind === "pencil") return { ...base, kind: "quote", quote: handPencil(s, l) };
  return { ...base, kind: "doors", count: s.count, knock: s.knock[l], each: s.each[l] };
}
