/**
 * The author's page (/authors), asked for by the owner on 25 Dec 2026: writers on AI, published under their own names.
 * It opened on 26 Dec 2026 with the invitation to academics only.
 */
import type { Bi } from "./i18n";

/** The invitation to academics. */
export const CALL = {
  head: { en: "Do you study AI? This page can carry your name.", fr: "Vous étudiez l’IA? Cette page peut porter votre nom." },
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
