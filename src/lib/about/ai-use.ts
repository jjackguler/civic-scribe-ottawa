/** How we use AI: every AI label on the site, what we never do, and the usual questions. Principles and labels only (owner decision, 28 Oct 2026). Shown on /standards#ai. */
import type { Bi } from "@/lib/i18n";
import { SITE } from "@/lib/site";

export type Label = {
  badge: "assisted" | "summary" | "headline" | "translated";
  where: Bi;
  means: Bi;
  human: Bi;
};

export const LABELS: Label[] = [
  {
    badge: "assisted",
    where: {
      en: "“From our desk” pieces (made in Buildgena Studio)",
      fr: "Textes « De notre pupitre » (réalisés dans Buildgena Studio)",
    },
    means: {
      en: "Drafted with AI assistance from the sources listed under the piece.",
      fr: "Rédigés avec l'aide de l'IA à partir des sources citées sous le texte.",
    },
    human: {
      en: "A named editor edits and approves each piece before it is published. The approver and the date are shown on the page.",
      fr: "Un responsable éditorial nommé révise et approuve chaque texte avant sa publication. Son nom et la date figurent sur la page.",
    },
  },
  {
    badge: "summary",
    where: {
      en: "Newsroom summaries in News",
      fr: "Résumés de la rédaction, dans Actualités",
    },
    means: {
      en: "Summaries of what companies and governments announced themselves, and of what other outlets reported, written with AI and checked automatically against every source they cite. Each one links to those sources. Some show one sentence of the announcement in large type, word for word, with a pencil mark that software placed. A photo runs only when it shows the very thing the story is about, and its caption says what that is. The front page prints it in black and white.",
      fr: "Résumés de ce que des entreprises et des gouvernements ont annoncé eux-mêmes et de ce que d'autres médias ont rapporté, rédigés avec l'IA et vérifiés automatiquement contre chaque source citée. Chacun renvoie à ces sources. Certains montrent en grand une phrase de l'annonce, mot pour mot, avec un trait de crayon placé par un logiciel. Une photo ne paraît que si elle montre le sujet même de la nouvelle, et sa légende le dit. La une l'imprime en noir et blanc.",
    },
    human: {
      en: "This is routine, automated coverage under editorial rules set by the editor. Not every summary is reviewed by a person before it appears; sensitive topics can be held for review, and the editor answers for corrections.",
      fr: "Il s'agit d'une couverture courante et automatisée, encadrée par des règles fixées par le responsable éditorial. Chaque résumé n'est pas relu par une personne avant de paraître; les sujets sensibles peuvent être retenus pour révision, et le responsable répond des corrections.",
    },
  },
  {
    badge: "headline",
    where: {
      en: "Some headlines on story cards and story pages",
      fr: "Certains titres sur les cartes et pages de nouvelles",
    },
    means: {
      en: "A short headline and brief written with AI from the publishers' own headlines. An automatic check rejects it if it adds a number or a name the sources don't contain. The publisher's original headline is always shown next to it.",
      fr: "Un court titre et résumé rédigés avec l'IA à partir des titres des éditeurs. Une vérification automatique les rejette s'ils ajoutent un chiffre ou un nom absent des sources. Le titre original de l'éditeur est toujours affiché à côté.",
    },
    human: {
      en: "Automated, under rules set by the editor. Report anything wrong and we fix it.",
      fr: "Automatisé, selon des règles fixées par le responsable éditorial. Signalez toute erreur et nous la corrigerons.",
    },
  },
  {
    badge: "translated",
    where: {
      en: "Headlines shown in the other language",
      fr: "Titres affichés dans l'autre langue",
    },
    means: {
      en: "Machine translation between English and French, with the original headline available.",
      fr: "Traduction automatique entre l'anglais et le français, le titre original restant disponible.",
    },
    human: {
      en: "Automated. The link always goes to the publisher's original.",
      fr: "Automatisé. Le lien mène toujours à l'original de l'éditeur.",
    },
  },
];

export const NEVER: Bi[] = [
  {
    en: "Invent news, quotes, numbers or sources. Every fact comes from a named source, and company statements are shown as claims.",
    fr: "Inventer des nouvelles, des citations, des chiffres ou des sources. Chaque fait vient d'une source nommée, et les déclarations d'entreprises sont présentées comme des affirmations.",
  },
  {
    en: "Make pictures or video that look like news photos or footage. Our explainers use drawn, code-made scenes, and reconstructions are labelled as reconstructions.",
    fr: "Créer des images ou vidéos qui ressemblent à des photos ou séquences d'actualité. Nos explicatifs utilisent des scènes dessinées par code, et les reconstitutions sont identifiées comme telles.",
  },
  {
    en: "Show real people's faces in AI-made material, or put words in anyone's mouth: quoted lines come only from real records.",
    fr: "Montrer le visage de personnes réelles dans du contenu produit par l'IA, ou prêter des paroles à quiconque : les citations proviennent uniquement de documents réels.",
  },
  {
    en: "Hide AI use. If AI helped make something, the page says so.",
    fr: "Cacher l'usage de l'IA. Si l'IA a aidé à produire quelque chose, la page l'indique.",
  },
  {
    en: "Let advertisers or sponsors use AI to shape our coverage. They never choose, change or preview it.",
    fr: "Laisser des annonceurs ou commanditaires orienter notre couverture par l'IA. Ils ne la choisissent, ne la modifient ni ne la voient jamais à l'avance.",
  },
];

export const QA: { q: Bi; a: Bi }[] = [
  {
    q: { en: "What does AI do in the Open Desk Ledger?", fr: "Que fait l'IA dans le registre Open Desk?" },
    a: {
      en: "AI watches public statements, splits a statement into claims that can be tested, matches them with earlier statements and documents, and flags contradictions. It never writes a record's status: only a named editor does, and signs it. Each record says what AI did on it.",
      fr: "L'IA suit les déclarations publiques, découpe une déclaration en affirmations vérifiables, les rapproche des déclarations antérieures et des documents, et signale les contradictions. Elle n'écrit jamais le statut d'un dossier : seul un responsable éditorial nommé le fait et le signe. Chaque dossier précise ce que l'IA y a fait.",
    },
  },
  {
    q: { en: "Which AI models do you use?", fr: "Quels modèles d'IA utilisez-vous?" },
    a: {
      en: "Mainly Google's Gemini models, and Anthropic's Claude when we switch it on, for writing, translating and grouping stories. Narrated explainers use AI voices from ElevenLabs. Our privacy page lists what is sent to these providers.",
      fr: "Surtout les modèles Gemini de Google, et Claude d'Anthropic lorsque nous l'activons, pour rédiger, traduire et regrouper les nouvelles. Les explicatifs narrés utilisent des voix d'IA d'ElevenLabs. Notre page de confidentialité précise ce qui est transmis à ces fournisseurs.",
    },
  },
  {
    q: {
      en: "Who is responsible when AI gets something wrong?",
      fr: "Qui est responsable lorsque l'IA se trompe?",
    },
    a: {
      en: `We are. ${SITE.editor.name}, founder and editor, is accountable for everything AI Broadsheet publishes, including AI-assisted work. Report an error and we correct it in public on the corrections page.`,
      fr: `Nous. ${SITE.editor.name}, fondateur et responsable éditorial, répond de tout ce qu'AI Broadsheet publie, y compris le travail assisté par l'IA. Signalez une erreur et nous la corrigerons publiquement sur la page des corrections.`,
    },
  },
  {
    q: {
      en: "Do you use what I type or read to train AI?",
      fr: "Utilisez-vous ce que je tape ou lis pour entraîner l'IA?",
    },
    a: {
      en: "No. We don't build reader profiles. For our own writing, only publishers' public text is sent to the model provider. Questions typed into Ask the Keeper go to an AI model to get an answer, so leave out personal details.",
      fr: "Non. Nous ne créons pas de profils de lecteurs. Pour notre rédaction, seul le texte public des éditeurs est transmis au fournisseur du modèle. Les questions posées au Gardien sont envoyées à un modèle d'IA pour obtenir une réponse; n'y mettez pas de renseignements personnels.",
    },
  },
];
