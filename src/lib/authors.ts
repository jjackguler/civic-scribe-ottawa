/**
 * The author's page (/authors), asked for by the owner on 25 Dec 2026: one writer, one picture, one page a day,
 * in the spirit of award-winning newspaper pages. It opens with the editor's own book and is open to academics,
 * who are published under their own names.
 *
 * To add a page: put the text and its day here and three pictures in public/img/authors (<slug>.webp wide,
 * <slug>-tall.webp for phones, <slug>-s.webp small). It goes live by itself on its day, Ottawa time, once a named
 * editor signs `approvedBy`. `null` is a draft: seen in development, never on the site.
 *
 * Book text is exactly as printed. Never edit, shorten, join or translate it. scripts/authors-test.ts holds a
 * fingerprint of every passage.
 */
import type { Bi, Locale } from "./i18n";

export type AuthorPage = {
  slug: string;
  /** First day on the site, YYYY-MM-DD, Ottawa time. */
  day: string;
  /** Who said yes to this page. null keeps it off the site. */
  approvedBy: string | null;
  author: string;
  /** Our headline, not the author's words, unless `headIsTheirs`. */
  head: Bi;
  headIsTheirs?: boolean;
  /** Where the headline stands on a wide screen, when the left of the picture has to stay clear. */
  side?: "right";
  /** The language the text is written in. The other language shows the same text and says so. */
  lang: Locale;
  text: string[];
  /** A last sentence cut in three, for a text that ends by setting two things against each other. */
  pair?: [string, string, string];
  from: { book: string; at: Bi } | { article: Bi };
  alt: Bi;
};

export const PAGES: AuthorPage[] = [
  {
    slug: "the-first-cave-with-no-solitude",
    day: "2026-12-26",
    approvedBy: null,
    author: "Cem Jack Guler",
    head: { en: "The first cave with no solitude in it", fr: "La première caverne sans solitude" },
    lang: "en",
    text: [
      "The new cave is the first cave with no solitude in it.",
      "There is a paradox in this. More human beings are alive at the same time than at any previous point in history, and many of us live in places dense with other people. Yet proximity has not abolished loneliness, while continuous connection has begun to erode something different: solitude.",
      "The two are easy to confuse. Loneliness is the absence of a relation one wants. Solitude can be the temporary absence of other voices — the interval in which a thought has time to become one's own before it is answered from outside.",
      "Whatever else a human life requires from other people, it may also require such intervals: not isolation, but an interior space in which thought and conscience can meet before either is supplied with a response.",
      "Every earlier cave cut a person off. That was the entire point of going in — the walls were doing the work, and what they were keeping out was other people's voices, other people's framings, and the constant low supply of answers that ordinary life provides. The cave was a technology for being unsupplied.",
      "The one we have built does the opposite. It is a cave you enter in order to be connected — to everything, instantly, in quantities that feel unlimited, at a marginal cost low enough to vanish from the experience of asking. You can spend a decade inside it and never once be alone with a question long enough for the question to do anything to you.",
    ],
    pair: [
      "So the same word now names two arrangements that are exact opposites:",
      "the place people went in order to be unsupplied, and",
      "the place where being unsupplied has become impossible.",
    ],
    from: { book: "the-new-cave", at: { en: "chapter 1, The Cave, pages 12 and 13", fr: "chapitre 1, The Cave, pages 12 et 13" } },
    alt: {
      en: "A cave. Red and black prints of hands cover the old rock walls. A person stands at the far end, in front of a way out shaped like a phone, bright blue, with a crowd of hands pressed against the other side of the glass.",
      fr: "Une caverne. Des mains rouges et noires couvrent les vieilles parois. Au fond, une personne se tient devant une sortie en forme de téléphone, d'un bleu vif, où une foule de mains se presse de l'autre côté de la vitre.",
    },
  },
  {
    slug: "hands",
    day: "2026-12-27",
    approvedBy: null,
    author: "Cem Jack Guler",
    head: { en: "What survives is the absence of a hand", fr: "Ce qui reste, c'est l'absence d'une main" },
    lang: "en",
    text: [
      "On cave walls in Spain, in France, in Indonesia, in Argentina, there are hands.",
      "They were made the same way. A person placed a palm flat against the rock, took pigment into the mouth, and blew — leaving the stone stained everywhere except where the hand had been. What survives is not a drawing of a hand, but the absence of one, outlined by everything around it.",
    ],
    from: { book: "the-new-cave", at: { en: "chapter 1, The Cave, page 7", fr: "chapitre 1, The Cave, page 7" } },
    alt: { en: "A rock wall by firelight, covered with the outlines of hands in red and black pigment.", fr: "Une paroi rocheuse à la lueur du feu, couverte de contours de mains en pigment rouge et noir." },
  },
  {
    slug: "nobody-locks-that-door",
    day: "2026-12-28",
    approvedBy: null,
    author: "Cem Jack Guler",
    head: { en: "Nobody locks that door", fr: "Personne ne verrouille cette porte" },
    side: "right",
    lang: "en",
    text: [
      "A shelter does not become a prison when the walls change, because the walls do not change; it becomes a prison when the outside is forgotten — when the entrance stops being a place anyone thinks about going, not because it has been sealed but because there has stopped being any reason to walk toward it.",
      "Nobody locks that door — the door simply stops being interesting.",
    ],
    from: { book: "the-new-cave", at: { en: "chapter 1, The Cave", fr: "chapitre 1, The Cave" } },
    alt: { en: "A cave with a wide open mouth and morning light outside. An armchair and a lit screen stand inside with their backs to it.", fr: "Une caverne grande ouverte sur la lumière du matin. À l'intérieur, un fauteuil et un écran allumé lui tournent le dos." },
  },
];

/** Today in Ottawa, YYYY-MM-DD. */
export const ottawaDay = (d: Date = new Date()): string =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);

/** Pages readers can see, newest first. `drafts` shows every page, for development only. */
export const livePages = (today = ottawaDay(), drafts = false, all = PAGES): AuthorPage[] =>
  all.filter(p => drafts || (p.approvedBy !== null && p.day <= today)).sort((a, b) => b.day.localeCompare(a.day));

/** The page of the day: the newest one. With drafts on, the first in the list, so the opening page can be judged. */
export const todaysPage = (today = ottawaDay(), drafts = false): AuthorPage | null => (drafts ? PAGES[0] : livePages(today)[0]) ?? null;

export const pageBySlug = (slug: string, today = ottawaDay(), drafts = false): AuthorPage | null =>
  livePages(today, drafts).find(p => p.slug === slug) ?? null;

export const longDay = (day: string, l: Locale) =>
  new Date(`${day}T12:00:00Z`).toLocaleDateString(l === "fr" ? "fr-CA" : "en-CA", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

/** The invitation to academics. */
export const CALL = {
  head: { en: "Do you study AI? This page can carry your name.", fr: "Vous étudiez l'IA? Cette page peut porter votre nom." },
  text: {
    en: "This page is open to academics. If your research touches artificial intelligence, in any field, send us an article. We can publish it here under your own name.",
    fr: "Cette page est ouverte aux universitaires. Si vos recherches touchent à l'intelligence artificielle, dans n'importe quel domaine, envoyez-nous un article. Nous pouvons le publier ici, sous votre nom.",
  },
  critics: {
    en: "We make this paper with AI, and we question AI in it. Critical work is welcome, including work that questions papers like ours.",
    fr: "Nous faisons ce journal avec l'IA, et nous y remettons l'IA en question. Les travaux critiques sont les bienvenus, y compris ceux qui interrogent des journaux comme le nôtre.",
  },
  sendHead: { en: "What to send", fr: "Ce qu'il faut envoyer" },
  send: [
    { en: "An article written for readers outside your field, or a published paper with a link and a summary in plain words.", fr: "Un article écrit pour des lecteurs hors de votre domaine, ou une étude déjà publiée, avec un lien et un résumé en mots simples." },
    { en: "Your name as it should be printed, your university, and how to reach you.", fr: "Votre nom tel qu'il doit être imprimé, votre université et un moyen de vous joindre." },
    { en: "Who paid for the research, and whether AI helped you write.", fr: "Qui a financé la recherche, et si l'IA vous a aidé à écrire." },
  ],
  after: {
    en: "The editor reads every article and decides. Being published here is not peer review.",
    fr: "Le responsable éditorial lit chaque article et décide. Être publié ici n'équivaut pas à une évaluation par les pairs.",
  },
} satisfies Record<string, Bi | Bi[]>;
