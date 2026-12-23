import { HUBS, type Hub } from "../hubs";

// Search Console, Oct-Nov 2026: /glossary/algorithm had 772 impressions and no clicks, on a page of about 150 words.
export const HUB: Hub = {
  ...HUBS.find(h => h.slug === "what-is-an-algorithm")!,
  dek: {
    en: "An algorithm is a list of steps that turns a question into an answer. Here is what that means in everyday life, how it differs from AI, and what you can ask when one makes a decision about you in Canada.",
    fr: "Un algorithme est une suite d'étapes qui transforme une question en réponse. Voici ce que ça veut dire au quotidien, ce qui le distingue de l'IA et ce que vous pouvez demander quand un algorithme décide de quelque chose pour vous au Canada.",
  },
  sections: [
    {
      id: "short-answer",
      h: { en: "The short answer", fr: "La réponse courte" },
      blocks: [
        { k: "p", t: {
          en: "An **algorithm** is a set of steps, in order, that solves a problem or makes a choice. It takes something in, follows its steps and gives something out. A muffin recipe is one. So is the long division you learned in school.",
          fr: "Un **algorithme** est une suite d'étapes, dans l'ordre, qui résout un problème ou fait un choix. Il reçoit quelque chose, suit ses étapes et donne un résultat. Une recette de muffins en est un. La longue division apprise à l'école aussi.",
        } },
        { k: "p", t: {
          en: "Computers follow algorithms very fast and never get bored. That is why they sort your messages, plan your route and pick the next video. The steps can be good or bad, and a computer will follow either kind just as faithfully.",
          fr: "Les ordinateurs suivent des algorithmes très vite et ne se lassent jamais. C'est pour cela qu'ils trient vos messages, planifient votre trajet et choisissent la prochaine vidéo. Les étapes peuvent être bonnes ou mauvaises : l'ordinateur suivra les unes comme les autres.",
        } },
      ],
    },
    {
      id: "try-it",
      h: { en: "Try one yourself: sort your week", fr: "Essayez vous-même : triez votre semaine" },
      blocks: [
        { k: "p", t: {
          en: "Write five things you need to do on five slips of paper. Now follow these steps exactly.",
          fr: "Écrivez cinq choses à faire sur cinq bouts de papier. Suivez maintenant ces étapes à la lettre.",
        } },
        { k: "ol", items: [
          { en: "Give each slip 2 points if it is due this week, and 0 if not.", fr: "Donnez 2 points à chaque papier si la tâche est due cette semaine, et 0 sinon." },
          { en: "Add 1 point if someone else is waiting for it.", fr: "Ajoutez 1 point si quelqu'un d'autre l'attend." },
          { en: "Put the slips in order, highest score first.", fr: "Classez les papiers, du plus haut pointage au plus bas." },
        ] },
        { k: "p", t: {
          en: "You just ran a ranking algorithm. Feeds and search results work on the same idea, with far more signals. Now change step 1 from 2 points to 0 and sort again. The slips are the same, but the order changes, because **someone chose the points**. That choice is the part worth asking about.",
          fr: "Vous venez d'exécuter un algorithme de classement. Les fils d'actualité et les résultats de recherche reposent sur la même idée, avec beaucoup plus de signaux. Changez maintenant l'étape 1 de 2 points à 0 et recommencez. Les papiers sont les mêmes, mais l'ordre change, parce que **quelqu'un a choisi les points**. C'est ce choix qui mérite des questions.",
        } },
      ],
    },
    {
      id: "algorithm-or-ai",
      h: { en: "Is an algorithm the same as AI?", fr: "Un algorithme, est-ce la même chose que l'IA?" },
      blocks: [
        { k: "p", t: {
          en: "No. All AI uses algorithms, but most algorithms are not AI. The difference is where the rules come from.",
          fr: "Non. Toute IA utilise des algorithmes, mais la plupart des algorithmes ne sont pas de l'IA. La différence tient à l'origine des règles.",
        } },
        { k: "table", caption: { en: "Rules written by people, or patterns learned from examples", fr: "Des règles écrites par des gens, ou des régularités apprises d'exemples" },
          head: [{ en: "Question", fr: "Question" }, { en: "Rule-based algorithm", fr: "Algorithme à règles" }, { en: "AI model", fr: "Modèle d'IA" }],
          rows: [
            [{ en: "Who writes the rules?", fr: "Qui écrit les règles?" }, { en: "A person", fr: "Une personne" }, { en: "Nobody writes them out: they are learned from examples", fr: "Personne ne les écrit : elles sont apprises à partir d'exemples" }],
            [{ en: "Everyday example", fr: "Exemple quotidien" }, { en: "A thermostat that starts the heat below 19°C", fr: "Un thermostat qui démarre le chauffage sous 19 °C" }, { en: "A photo app that finds every picture of your dog", fr: "Une application qui retrouve toutes les photos de votre chien" }],
            [{ en: "Can you read why it decided?", fr: "Peut-on lire pourquoi il a décidé?" }, { en: "Usually yes, step by step", fr: "Oui en général, étape par étape" }, { en: "Often only in part", fr: "Souvent en partie seulement" }],
            [{ en: "How it goes wrong", fr: "Comment ça se trompe" }, { en: "A bad rule", fr: "Une mauvaise règle" }, { en: "Missing or unfair examples", fr: "Des exemples manquants ou injustes" }],
          ] },
        { k: "tip", t: {
          en: "Our free game [Teach the machine](/labs/young/teach-the-machine) shows the second column going wrong and getting fixed, in about eight minutes.",
          fr: "Notre jeu gratuit [Entraîne la machine](/labs/young/teach-the-machine) montre une machine qui apprend mal, puis se corrige, en huit minutes environ.",
        } },
      ],
    },
    {
      id: "decisions",
      h: { en: "When an algorithm decides about you in Canada", fr: "Quand un algorithme décide pour vous au Canada" },
      blocks: [
        { k: "p", t: {
          en: "It is becoming more common. Among Canadian businesses that use AI, 13.7% said in spring 2026 that they use it in decision-making systems, up from 5.7% a year earlier, according to [Statistics Canada](https://www150.statcan.gc.ca/n1/pub/11-621-m/11-621-m2026010-eng.htm). What you can ask depends on who is deciding.",
          fr: "C'est de plus en plus courant. Parmi les entreprises canadiennes qui utilisent l'IA, 13,7 % disaient au printemps 2026 s'en servir dans des systèmes de prise de décision, contre 5,7 % un an plus tôt, selon [Statistique Canada](https://www150.statcan.gc.ca/n1/pub/11-621-m/11-621-m2026010-eng.htm). Ce que vous pouvez demander dépend de qui décide.",
        } },
        { k: "ul", items: [
          { en: "**A federal department.** Its [directive on automated decisions](https://www.tbs-sct.canada.ca/pol/doc-eng.aspx?id=32592) says you must be told in plain language that an automated system is involved, get an explanation of the decision, and be told how to challenge it. The department must also publish an impact assessment before the system is used.", fr: "**Un ministère fédéral.** Sa [directive sur la prise de décisions automatisée](https://www.tbs-sct.canada.ca/pol/doc-eng.aspx?id=32592) prévoit qu'on vous avise en langage clair qu'un système automatisé intervient, qu'on vous explique la décision et qu'on vous dise comment la contester. Le ministère doit aussi publier une évaluation de l'incidence avant d'utiliser le système." },
          { en: "**A business in Quebec.** Under [Law 25](/guides/loi-25), it must tell you when a decision was made only by a machine and, if you ask, explain the main reasons behind it.", fr: "**Une entreprise au Québec.** Selon la [Loi 25](/guides/loi-25), elle doit vous aviser quand une décision a été prise uniquement par une machine et, si vous le demandez, vous en expliquer les principales raisons." },
          { en: "**An employer in Ontario.** With 25 or more employees, it must say in public job postings if AI helps screen or choose applicants. More in [AI and jobs in Canada](/guides/ai-and-jobs-in-canada).", fr: "**Un employeur en Ontario.** S'il compte 25 employés ou plus, il doit indiquer dans ses offres d'emploi publiques si l'IA aide à trier ou à choisir les candidats. Voir [L'IA et l'emploi au Canada](/guides/ai-and-jobs-in-canada)." },
        ] },
        { k: "h3", t: { en: "Four questions that work anywhere", fr: "Quatre questions utiles partout" } },
        { k: "ol", items: [
          { en: "Was this decided by a person, a computer or both?", fr: "Est-ce une personne, un ordinateur ou les deux qui ont décidé?" },
          { en: "What information about me did it use, and can I correct it?", fr: "Quels renseignements sur moi ont servi, et puis-je les corriger?" },
          { en: "What were the main reasons?", fr: "Quelles étaient les principales raisons?" },
          { en: "Who can look at it again?", fr: "Qui peut réexaminer la décision?" },
        ] },
      ],
    },
    {
      id: "register",
      h: { en: "Look up the government's own list", fr: "Consultez la liste du gouvernement" },
      blocks: [
        { k: "p", t: {
          en: "Since November 2025 Ottawa has published a [register of AI in the federal government](https://open.canada.ca/data/en/dataset/fcbc0200-79ba-4fa4-94a6-00e32facea6b): more than 400 systems from 42 institutions, with what each one is for and whether it is in use. It leaves out AI built into ordinary office software. You can search it for a department you deal with.",
          fr: "Depuis novembre 2025, Ottawa publie un [registre de l'IA au gouvernement fédéral](https://open.canada.ca/data/fr/dataset/fcbc0200-79ba-4fa4-94a6-00e32facea6b) : plus de 400 systèmes de 42 institutions, avec l'utilité de chacun et son état. L'IA intégrée aux logiciels de bureau courants n'y figure pas. Vous pouvez y chercher un ministère avec lequel vous faites affaire.",
        } },
      ],
    },
  ],
  faq: [
    { q: { en: "What is an algorithm in simple words?", fr: "Qu'est-ce qu'un algorithme en mots simples?" },
      a: { en: "It is a list of steps, in order, that gets you from a question to an answer. A recipe is the usual example: ingredients in, steps followed, muffins out.", fr: "C'est une suite d'étapes, dans l'ordre, qui mène d'une question à une réponse. La recette est l'exemple classique : des ingrédients, des étapes, et des muffins à la fin." } },
    { q: { en: "What is an example of an algorithm in everyday life?", fr: "Quel est un exemple d'algorithme au quotidien?" },
      a: { en: "Sorting laundry by colour, following a bus route, or a phone app that picks the fastest way home. Each follows steps to turn information into a choice.", fr: "Trier le lavage par couleur, suivre un trajet d'autobus ou laisser une application choisir le chemin le plus rapide. Chacun suit des étapes pour transformer de l'information en choix." } },
    { q: { en: "Is an algorithm the same as AI?", fr: "Un algorithme est-il la même chose que l'IA?" },
      a: { en: "No. Most algorithms follow rules that a person wrote. AI uses algorithms that learn patterns from examples, so its rules are not written out by anyone.", fr: "Non. La plupart des algorithmes suivent des règles écrites par une personne. L'IA utilise des algorithmes qui apprennent à partir d'exemples; personne n'en écrit les règles une à une." } },
    { q: { en: "Can an algorithm be unfair?", fr: "Un algorithme peut-il être injuste?" },
      a: { en: "Yes. People choose the goal, the rules and the examples, and any of the three can treat some people worse than others. That is why it helps to ask what information was used and who can review the result.", fr: "Oui. Des gens choisissent l'objectif, les règles et les exemples, et chacun de ces choix peut désavantager certaines personnes. D'où l'utilité de demander quels renseignements ont servi et qui peut réviser le résultat." } },
  ],
  terms: ["algorithm", "ai-model", "automated-decision-making", "algorithmic-impact-assessment", "algorithmic-bias", "explainability"],
  labs: ["start-here"],
  sources: [
    { name: { en: "Directive on Automated Decision-Making (Treasury Board of Canada)", fr: "Directive sur la prise de décisions automatisée (Conseil du Trésor du Canada)" }, url: "https://www.tbs-sct.canada.ca/pol/doc-eng.aspx?id=32592" },
    { name: { en: "Government of Canada AI Register", fr: "Registre de l'IA du gouvernement du Canada" }, url: "https://open.canada.ca/data/en/dataset/fcbc0200-79ba-4fa4-94a6-00e32facea6b" },
    { name: { en: "Statistics Canada: AI use by businesses, second quarter of 2026", fr: "Statistique Canada : utilisation de l'IA par les entreprises, deuxième trimestre de 2026" }, url: "https://www150.statcan.gc.ca/n1/pub/11-621-m/11-621-m2026010-eng.htm" },
  ],
};
