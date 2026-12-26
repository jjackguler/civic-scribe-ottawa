import { HUBS, type Hub } from "../hubs";

export const HUB: Hub = {
  ...HUBS.find(h => h.slug === "ai-activities-for-the-classroom")!,
  dek: {
    en: "Ten free activities that teach how AI works, each short enough for one class and each with a paper version for when the wifi is down. No accounts, and nothing students type leaves their device.",
    fr: "Dix activités gratuites pour comprendre l'IA, chacune assez courte pour une période, avec une version papier pour les jours sans wifi. Pas de compte, et rien de ce que les élèves écrivent ne quitte leur appareil.",
  },
  sections: [
    {
      id: "pick-one",
      h: { en: "Pick one by the question you want to answer", fr: "Choisissez selon la question à explorer" },
      blocks: [
        { k: "table", caption: { en: "Ages 8 to 12", fr: "De 8 à 12 ans" },
          head: [{ en: "Your question", fr: "Votre question" }, { en: "Activity", fr: "Activité" }, { en: "Play time", fr: "Temps de jeu" }, { en: "No screen? Do this", fr: "Sans écran? Faites ceci" }],
          rows: [
            [{ en: "What counts as AI?", fr: "Qu'est-ce qui est de l'IA?" }, { en: "[AI or not?](/labs/young/ai-or-not)", fr: "[IA ou pas?](/labs/young/ai-or-not)" }, { en: "12 min", fr: "12 min" }, { en: "List ten machines in the room. Mark each one: fixed rules, or learned from examples?", fr: "Notez dix machines dans la classe. Pour chacune : règles fixes, ou appris par l'exemple?" }],
            [{ en: "How does it learn?", fr: "Comment apprend-elle?" }, { en: "[Teach the machine](/labs/young/teach-the-machine)", fr: "[Entraîne la machine](/labs/young/teach-the-machine)" }, { en: "8 min", fr: "8 min" }, { en: "Place fruit on a grid by colour and shape, then guess where a green apple belongs.", fr: "Placez des fruits sur une grille par couleur et par forme, puis devinez où va une pomme verte." }],
            [{ en: "How do I spot a fake?", fr: "Comment repérer un faux?" }, { en: "[Spot the fake](/labs/young/spot-the-fake)", fr: "[Repère le faux](/labs/young/spot-the-fake)" }, { en: "8 min", fr: "8 min" }, { en: "Take two headlines. Ask of each: who made it, why, and where do the facts come from?", fr: "Prenez deux titres. Pour chacun : qui l'a fait, pourquoi, et d'où viennent les faits?" }],
            [{ en: "How do I ask it well?", fr: "Comment bien lui demander?" }, { en: "[Prompt kitchen](/labs/young/prompt-kitchen)", fr: "[La cuisine des requêtes](/labs/young/prompt-kitchen)" }, { en: "7 min", fr: "7 min" }, { en: "Cut four paper strips: role, task, detail, tone. Swap one at a time and read the request aloud.", fr: "Découpez quatre bandes de papier : rôle, tâche, détail, ton. Changez-en une à la fois et lisez à voix haute." }],
            [{ en: "Is it fair?", fr: "Est-ce juste?" }, { en: "[Fair or unfair?](/labs/young/fair-or-unfair)", fr: "[Juste ou injuste?](/labs/young/fair-or-unfair)" }, { en: "7 min", fr: "7 min" }, { en: "Read a story card, vote with thumbs, then write one fix for each unfair one.", fr: "Lisez une histoire, votez avec le pouce, puis écrivez une solution pour chaque cas injuste." }],
          ] },
        { k: "table", caption: { en: "Ages 13 to 17", fr: "De 13 à 17 ans" },
          head: [{ en: "Your question", fr: "Votre question" }, { en: "Activity", fr: "Activité" }, { en: "Play time", fr: "Temps de jeu" }, { en: "No screen? Do this", fr: "Sans écran? Faites ceci" }],
          rows: [
            [{ en: "Why does a chatbot sound so sure?", fr: "Pourquoi un robot semble-t-il si sûr de lui?" }, { en: "[Next-word machine](/labs/young/next-word)", fr: "[La machine à mot suivant](/labs/young/next-word)" }, { en: "10 min", fr: "10 min" }, { en: "Write five short sentences. Build a new one by always picking the most common next word. Is it true?", fr: "Écrivez cinq phrases courtes. Formez-en une autre en prenant toujours le mot suivant le plus fréquent. Est-elle vraie?" }],
            [{ en: "What do my apps know?", fr: "Que savent mes applications?" }, { en: "[Privacy check-up](/labs/young/privacy-check)", fr: "[Bilan de confidentialité](/labs/young/privacy-check)" }, { en: "6 min", fr: "6 min" }, { en: "List your most used apps. Which ones use your location, camera or contacts, and do they need to?", fr: "Notez vos applications préférées. Lesquelles utilisent votre position, la caméra ou les contacts, et est-ce nécessaire?" }],
            [{ en: "How is a bot built?", fr: "Comment bâtit-on un robot?" }, { en: "[Build your first chatbot](/labs/young/chatbot-rules)", fr: "[Construis ton premier robot](/labs/young/chatbot-rules)" }, { en: "10 min", fr: "10 min" }, { en: "Draw a flow chart with a safety question first. Test it with five messages from a friend.", fr: "Dessinez un organigramme avec une question de sécurité en premier. Testez-le avec cinq messages d'un ami." }],
            [{ en: "Who works on AI?", fr: "Qui travaille en IA?" }, { en: "[Career paths](/labs/young/career-paths)", fr: "[Parcours de carrière](/labs/young/career-paths)" }, { en: "6 min", fr: "6 min" }, { en: "Pick a job and prepare three questions for someone who does something close to it.", fr: "Choisissez un métier et préparez trois questions pour une personne qui fait un travail semblable." }],
            [{ en: "Is that claim true?", fr: "Cette affirmation est-elle vraie?" }, { en: "[Claim check](/labs/young/claim-check)", fr: "[Vérifie l'affirmation](/labs/young/claim-check)" }, { en: "8 min", fr: "8 min" }, { en: "Find an AI claim in an ad. Pin it up with a date, and check it again next month.", fr: "Trouvez une affirmation sur l'IA dans une publicité. Affichez-la avec une date et revérifiez-la le mois prochain." }],
          ] },
      ],
    },
    {
      id: "one-period",
      h: { en: "One activity, one 45-minute period", fr: "Une activité, une période de 45 minutes" },
      blocks: [
        { k: "ol", items: [
          { en: "**5 minutes, hook.** Ask the question from the table. Hands up, no wrong answers.", fr: "**5 minutes, accroche.** Posez la question du tableau. Mains levées, pas de mauvaise réponse." },
          { en: "**15 minutes, play.** Together on the board, or in pairs.", fr: "**15 minutes, jeu.** Tous ensemble au tableau, ou en duo." },
          { en: "**10 minutes, talk.** What surprised you? What would you change?", fr: "**10 minutes, discussion.** Qu'est-ce qui vous a surpris? Que changeriez-vous?" },
          { en: "**10 minutes, paper.** Do the version with no screen.", fr: "**10 minutes, papier.** Faites la version sans écran." },
          { en: "**5 minutes, exit question.** One thing you learned, on a sticky note.", fr: "**5 minutes, sortie.** Une chose apprise, sur un papillon adhésif." },
        ] },
        { k: "p", t: {
          en: "Lesson sheets and links to copy for students are on the [classroom page](/labs/young/classroom).",
          fr: "Les fiches de leçon et les liens à copier pour les élèves sont sur la [page pour la classe](/labs/young/classroom).",
        } },
      ],
    },
    {
      id: "before-you-start",
      h: { en: "Check three things before using any AI tool in class", fr: "Trois vérifications avant d'utiliser un outil d'IA en classe" },
      blocks: [
        { k: "ul", items: [
          { en: "**Age.** Many chatbots set a minimum age in their terms. The activities on this page use no chatbot at all.", fr: "**L'âge.** Beaucoup de robots conversationnels fixent un âge minimal dans leurs conditions. Les activités de cette page n'en utilisent aucun." },
          { en: "**Privacy.** Find out if students need an account, and what the tool keeps. Your board may have an approved list.", fr: "**La vie privée.** Vérifiez si un compte est exigé et ce que l'outil conserve. Votre centre de services ou conseil scolaire a peut-être une liste d'outils approuvés." },
          { en: "**A way out.** Have the paper version ready for families who prefer no AI tools.", fr: "**Une autre option.** Gardez la version papier prête pour les familles qui préfèrent éviter ces outils." },
        ] },
      ],
    },
    {
      id: "for-teachers",
      h: { en: "Free training for teachers", fr: "De la formation gratuite pour le personnel enseignant" },
      blocks: [
        { k: "p", t: {
          en: "The federal [National AI Literacy Initiative](https://www.canada.ca/en/innovation-science-economic-development/news/2026/09/government-of-canada-launches-national-ai-literacy-initiative.html) includes a free course for kindergarten to Grade 12 educators, built by the Alberta Machine Intelligence Institute (Amii). The first chapter opened on September 21, 2026, and five more were announced for the fall. The [course site](https://www.ailiteracyforall.ca/) lists what is open now.",
          fr: "L'[Initiative nationale de littératie en IA](https://www.canada.ca/fr/innovation-sciences-developpement-economique/nouvelles/2026/09/le-gouvernement-du-canada-lance-linitiative-nationale-de-litteratie-en-ia.html) du gouvernement fédéral comprend un cours gratuit pour le personnel enseignant de la maternelle à la 12e année, conçu par l'Alberta Machine Intelligence Institute (Amii). Le premier chapitre a ouvert le 21 septembre 2026, et cinq autres étaient annoncés pour l'automne. Le [site du cours](https://www.ailiteracyforall.ca/) indique ce qui est offert.",
        } },
      ],
    },
  ],
  faq: [
    { q: { en: "Are these AI activities really free?", fr: "Ces activités sont-elles vraiment gratuites?" },
      a: { en: "Yes. There is no account, no trial and no paid version. They run in a web browser, in English and French.", fr: "Oui. Il n'y a ni compte, ni essai, ni version payante. Elles fonctionnent dans un navigateur, en français et en anglais." } },
    { q: { en: "Do students need to use a chatbot?", fr: "Les élèves doivent-ils utiliser un robot conversationnel?" },
      a: { en: "No. The activities show how these tools work without connecting students to one.", fr: "Non. Les activités montrent comment ces outils fonctionnent sans y connecter les élèves." } },
    { q: { en: "How can I teach AI without computers?", fr: "Comment enseigner l'IA sans ordinateur?" },
      a: { en: "Use the last column of the tables above. Every activity has a version with paper and pencil.", fr: "Utilisez la dernière colonne des tableaux ci-dessus. Chaque activité a une version papier-crayon." } },
    { q: { en: "Which activity should I start with?", fr: "Par quelle activité commencer?" },
      a: { en: "For ages 8 to 12, start with AI or not? For ages 13 to 17, start with the Next-word machine, because it explains why a chatbot can be confident and wrong.", fr: "Pour les 8 à 12 ans, commencez par IA ou pas? Pour les 13 à 17 ans, commencez par La machine à mot suivant : elle explique pourquoi un robot peut être sûr de lui et se tromper." } },
  ],
  terms: ["ai-literacy", "machine-learning", "training-data", "algorithmic-bias", "prompt", "hallucination"],
  labs: ["start-here"],
  sources: [
    { name: { en: "Government of Canada: National AI Literacy Initiative (September 9, 2026)", fr: "Gouvernement du Canada : Initiative nationale de littératie en IA (9 septembre 2026)" }, url: "https://www.canada.ca/en/innovation-science-economic-development/news/2026/09/government-of-canada-launches-national-ai-literacy-initiative.html" },
    { name: { en: "AI for All: Essentials (Amii)", fr: "Site des cours nationaux de littératie en IA (Amii)" }, url: "https://www.ailiteracyforall.ca/" },
  ],
};
