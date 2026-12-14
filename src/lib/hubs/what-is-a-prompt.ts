import { HUBS, type Hub } from "../hubs";

// Search Console, Nov-Dec 2026: "prompt", "prompt ai", "ai prompt" and "what is a prompt"
// were our most-seen queries (about 400 impressions a month, average position ~30).
export const HUB: Hub = {
  ...HUBS.find(h => h.slug === "what-is-a-prompt")!,
  dek: {
    en: "A prompt is the message you give an AI tool. Here is what a prompt is, what the AI does with it, the four parts that make a good one, real before-and-after examples, and what you should never put in one.",
    fr: "Une requête (ou « prompt ») est le message que vous donnez à un outil d'IA. Voici ce qu'est une requête, ce que l'IA en fait, les quatre parties d'une bonne requête, des exemples avant-après et ce qu'il ne faut jamais y mettre.",
  },
  sections: [
    {
      id: "short-answer",
      h: { en: "The short answer", fr: "La réponse courte" },
      blocks: [
        { k: "p", t: {
          en: "**A prompt is what you type or say to an AI tool to get a result.** It can be a question, an instruction, a piece of text to work on, a file or picture, or all of these at once. ChatGPT, Claude, Gemini, Copilot and image tools all start from a prompt.",
          fr: "**Une requête (en anglais, *prompt*) est ce que vous tapez ou dites à un outil d'IA pour obtenir un résultat.** Ce peut être une question, une instruction, un texte à traiter, un fichier ou une image, ou tout cela à la fois. ChatGPT, Claude, Gemini, Copilot et les outils d'images partent tous d'une requête.",
        } },
        { k: "ul", items: [
          { en: "**The AI has no other context.** It doesn't know your school, your boss or your deadline unless the prompt says so.", fr: "**L'IA n'a pas d'autre contexte.** Elle ne connaît ni votre école, ni votre patron, ni votre échéance, à moins que la requête ne le dise." },
          { en: "**Clear prompts get better answers.** Say the task, the context, the goal and the format you want.", fr: "**Une requête claire donne de meilleures réponses.** Précisez la tâche, le contexte, le but et le format voulu." },
          { en: "**A prompt is not private by default.** What you type is sent to the company's servers. Leave out names, health details and account numbers.", fr: "**Une requête n'est pas privée par défaut.** Ce que vous tapez est envoyé aux serveurs de l'entreprise. Laissez de côté les noms, les détails de santé et les numéros de compte." },
        ] },
      ],
    },
    {
      id: "four-parts",
      h: { en: "The four parts of a good prompt", fr: "Les quatre parties d'une bonne requête" },
      blocks: [
        { k: "p", t: {
          en: "You don't need special words or tricks. A good prompt answers the questions a helpful colleague would ask before starting the job.",
          fr: "Pas besoin de mots spéciaux ni de trucs. Une bonne requête répond aux questions qu'une collègue serviable poserait avant de commencer.",
        } },
        { k: "figure", fig: "prompt-anatomy", caption: { en: "Each part of a prompt removes a guess the AI would otherwise make.", fr: "Chaque partie d'une requête enlève une supposition que l'IA devrait faire." } },
        { k: "table", caption: { en: "The four parts, with the question each one answers", fr: "Les quatre parties et la question à laquelle chacune répond" },
          head: [{ en: "Part", fr: "Partie" }, { en: "Question it answers", fr: "Question" }, { en: "Example", fr: "Exemple" }],
          rows: [
            [{ en: "**Task**", fr: "**Tâche**" }, { en: "What should it make or do?", fr: "Que doit-elle produire ou faire?" }, { en: "Write a poster", fr: "Écris une affiche" }],
            [{ en: "**Context**", fr: "**Contexte**" }, { en: "What does it need to know?", fr: "Que doit-elle savoir?" }, { en: "School bake sale, Friday at noon, gym entrance", fr: "Vente de pâtisseries, vendredi midi, entrée du gymnase" }],
            [{ en: "**Goal**", fr: "**But**" }, { en: "What is it for, and who is it for?", fr: "À quoi et à qui ça sert?" }, { en: "Raise money for the food bank; parents will read it", fr: "Amasser des fonds pour la banque alimentaire; les parents le liront" }],
            [{ en: "**Format**", fr: "**Format**" }, { en: "What should the answer look like?", fr: "À quoi doit ressembler la réponse?" }, { en: "Friendly, under 40 words, one headline", fr: "Ton amical, moins de 40 mots, un titre" }],
          ] },
        { k: "tip", label: { en: "Try it", fr: "Essayez" }, t: {
          en: "Practise in our free [Prompting lab](/labs/prompting): change one part at a time and watch the answer change.",
          fr: "Exercez-vous dans notre [labo des requêtes](/labs/prompting), gratuit : changez une partie à la fois et voyez la réponse changer.",
        } },
      ],
    },
    {
      id: "what-ai-does",
      h: { en: "What the AI does with your prompt", fr: "Ce que l'IA fait de votre requête" },
      blocks: [
        { k: "p", t: {
          en: "A chatbot like ChatGPT or Claude runs on a [large language model](/glossary/large-language-model). It cuts your prompt into small pieces called [tokens](/glossary/token), then predicts the most likely next word, adds it, and repeats, one word at a time, until the answer is done.",
          fr: "Un robot conversationnel comme ChatGPT ou Claude repose sur un [grand modèle de langage](/glossary/large-language-model). Il découpe votre requête en petits morceaux appelés [jetons](/glossary/token), prédit le mot suivant le plus probable, l'ajoute et recommence, un mot à la fois, jusqu'à la fin de la réponse.",
        } },
        { k: "figure", fig: "next-word-odds", caption: { en: "A language model scores possible next words and picks a likely one. Your prompt changes those odds.", fr: "Un modèle de langage évalue les mots suivants possibles et en choisit un probable. Votre requête change ces probabilités." } },
        { k: "p", t: {
          en: "That is why wording matters: every detail you add shifts which words become likely. It is also why an AI can sound sure and still be wrong. It predicts likely text; it does not check facts unless it is connected to search or to your documents.",
          fr: "Voilà pourquoi la formulation compte : chaque détail ajouté change les mots qui deviennent probables. C'est aussi pourquoi une IA peut paraître sûre d'elle et se tromper. Elle prédit un texte probable; elle ne vérifie pas les faits, sauf si elle est reliée à une recherche ou à vos documents.",
        } },
        { k: "p", t: {
          en: "Most tools also add a hidden [system prompt](/glossary/system-prompt) before yours, with the company's own instructions. And the model can only read so much at once: its [context window](/glossary/context-window).",
          fr: "La plupart des outils ajoutent aussi, avant la vôtre, une [requête système](/glossary/system-prompt) cachée, avec les consignes de l'entreprise. Et le modèle ne peut lire qu'une quantité limitée à la fois : sa [fenêtre de contexte](/glossary/context-window).",
        } },
      ],
    },
    {
      id: "examples",
      h: { en: "Prompt examples: before and after", fr: "Exemples de requêtes : avant et après" },
      blocks: [
        { k: "table", caption: { en: "Same task, clearer prompt", fr: "Même tâche, requête plus claire" },
          head: [{ en: "Vague prompt", fr: "Requête vague" }, { en: "Clear prompt", fr: "Requête claire" }],
          rows: [
            [{ en: "Help me with my email.", fr: "Aide-moi avec mon courriel." }, { en: "Rewrite this email to my landlord about a broken heater so it is polite but firm, asks for a repair date this week, and is under 120 words: [paste email]", fr: "Réécris ce courriel à mon propriétaire au sujet d'un chauffage brisé : poli mais ferme, qui demande une date de réparation cette semaine, moins de 120 mots : [coller le courriel]" }],
            [{ en: "Explain photosynthesis.", fr: "Explique la photosynthèse." }, { en: "Explain photosynthesis to a 12-year-old in five short steps, with one everyday example, and end with two quiz questions.", fr: "Explique la photosynthèse à un enfant de 12 ans en cinq étapes courtes, avec un exemple du quotidien, et termine par deux questions de quiz." }],
            [{ en: "Make a meal plan.", fr: "Fais un plan de repas." }, { en: "Make a 5-day dinner plan for a family of four, under $120 a week in Ottawa, no nuts, 30 minutes or less per meal, as a table with a shopping list.", fr: "Fais un plan de soupers sur 5 jours pour une famille de quatre, moins de 120 $ par semaine à Ottawa, sans noix, 30 minutes ou moins par repas, en tableau avec une liste d'épicerie." }],
            [{ en: "Draw a dog.", fr: "Dessine un chien." }, { en: "A flat, two-colour illustration of a golden retriever puppy sitting on a red rug, seen from the side, plain cream background, children's book style.", fr: "Une illustration plate en deux couleurs d'un chiot golden retriever assis sur un tapis rouge, vu de côté, fond crème uni, style livre pour enfants." }],
          ] },
        { k: "h3", t: { en: "Five habits that work in any AI tool", fr: "Cinq réflexes qui marchent dans tout outil d'IA" } },
        { k: "ol", items: [
          { en: "**Give an example** of what you want. This is called [few-shot prompting](/glossary/few-shot-prompting).", fr: "**Donnez un exemple** de ce que vous voulez. C'est ce qu'on appelle la [requête avec exemples](/glossary/few-shot-prompting)." },
          { en: "**Paste the source** you want it to use, instead of hoping it knows.", fr: "**Collez la source** que l'IA doit utiliser, au lieu d'espérer qu'elle la connaisse." },
          { en: "**Ask for a format**: a table, a list, three options, a word limit.", fr: "**Demandez un format** : un tableau, une liste, trois options, un nombre de mots." },
          { en: "**Follow up.** \"Shorter\", \"more formal\" or \"explain step 3\" usually beats starting over.", fr: "**Relancez.** « Plus court », « plus formel » ou « explique l'étape 3 » vaut souvent mieux que de tout recommencer." },
          { en: "**Ask it to flag doubt**: \"Say which parts you are unsure about.\" Then check those yourself.", fr: "**Demandez-lui de signaler ses doutes** : « Dis-moi les parties dont tu n'es pas sûre. » Puis vérifiez-les vous-même." },
        ] },
      ],
    },
    {
      id: "what-not-to-share",
      h: { en: "What never to put in a prompt", fr: "Ce qu'il ne faut jamais mettre dans une requête" },
      blocks: [
        { k: "p", t: {
          en: "Depending on the provider, the product and your settings, prompts can be stored, reviewed for safety or used to train future models. Policies change, so check your tool's current privacy page. Until then, treat a prompt like a postcard.",
          fr: "Selon le fournisseur, le produit et vos réglages, les requêtes peuvent être conservées, examinées pour des raisons de sécurité ou servir à entraîner de futurs modèles. Les politiques changent : vérifiez la page de confidentialité actuelle de votre outil. D'ici là, traitez une requête comme une carte postale.",
        } },
        { k: "ul", items: [
          { en: "Passwords, bank or card numbers, SIN or health card numbers.", fr: "Mots de passe, numéros de banque ou de carte, NAS ou numéro d'assurance maladie." },
          { en: "Other people's names, addresses or health details.", fr: "Les noms, adresses ou détails de santé d'autres personnes." },
          { en: "Confidential work files, unless your employer has approved the tool.", fr: "Des documents de travail confidentiels, sauf si votre employeur a approuvé l'outil." },
        ] },
        { k: "tip", t: {
          en: "More in our guides to [using AI assistants safely](/guides/use-ai-assistants-safely) and [AI and your privacy](/guides/ai-and-privacy).",
          fr: "Plus de détails dans nos guides [Utiliser les assistants IA en sécurité](/guides/use-ai-assistants-safely) et [L'IA et votre vie privée](/guides/ai-and-privacy).",
        } },
      ],
    },
  ],
  faq: [
    { q: { en: "What is a prompt in AI?", fr: "Qu'est-ce qu'un prompt en IA?" },
      a: { en: "A prompt is the input you give an AI tool: a question, instruction, text, file or image. The AI uses it to predict and produce an answer, so clearer prompts give more useful results.", fr: "Un prompt (une requête) est ce que vous donnez à un outil d'IA : une question, une instruction, un texte, un fichier ou une image. L'IA s'en sert pour prédire et produire une réponse; une requête claire donne un résultat plus utile." } },
    { q: { en: "What is an example of a good AI prompt?", fr: "Quel est un exemple de bon prompt?" },
      a: { en: "\"Write a poster for our school bake sale on Friday at noon at the gym entrance. All money goes to the food bank. Friendly, under 40 words.\" It gives the task, context, goal and format.", fr: "« Écris une affiche pour la vente de pâtisseries de l'école vendredi midi à l'entrée du gymnase. Les profits vont à la banque alimentaire. Ton amical, moins de 40 mots. » Elle donne la tâche, le contexte, le but et le format." } },
    { q: { en: "What is prompt engineering?", fr: "Qu'est-ce que l'ingénierie de requête?" },
      a: { en: "Prompt engineering is the practice of writing and testing prompts to get reliable results, especially when AI is built into an app. For everyday use, the four parts in this guide cover most of it.", fr: "L'ingénierie de requête consiste à rédiger et tester des requêtes pour obtenir des résultats fiables, surtout quand l'IA est intégrée à une application. Pour un usage courant, les quatre parties de ce guide suffisent presque toujours." } },
    { q: { en: "Is \"prompt\" the same in French?", fr: "Comment dit-on « prompt » en français?" },
      a: { en: "French speakers often say \"prompt\". The Office québécois de la langue française recommends \"requête\" or \"invite\", and calls prompt engineering \"rédactique\".", fr: "On dit souvent « prompt ». L'Office québécois de la langue française recommande « requête » ou « invite », et appelle l'ingénierie de requête la « rédactique »." } },
    { q: { en: "Do longer prompts always work better?", fr: "Une requête plus longue est-elle toujours meilleure?" },
      a: { en: "No. Useful detail helps; padding doesn't. A short prompt with the right context beats a long one full of filler.", fr: "Non. Le détail utile aide; le remplissage, non. Une requête courte avec le bon contexte vaut mieux qu'une longue pleine de remplissage." } },
    { q: { en: "How do I write a good AI prompt?", fr: "Comment écrire un bon prompt?" },
      a: { en: "Say the task, give the context, explain the goal and ask for a format. Then read the answer and follow up with one change at a time, such as \"shorter\" or \"add an example\".", fr: "Précisez la tâche, donnez le contexte, expliquez le but et demandez un format. Lisez ensuite la réponse et relancez avec un changement à la fois, comme « plus court » ou « ajoute un exemple »." } },
    { q: { en: "Is a prompt the same as a question?", fr: "Un prompt, est-ce la même chose qu'une question?" },
      a: { en: "A question is one kind of prompt. A prompt can also be an instruction, a document to summarize, an image to describe or an example to copy.", fr: "Une question est un type de prompt. Une requête peut aussi être une instruction, un document à résumer, une image à décrire ou un exemple à imiter." } },
  ],
  terms: ["prompt", "prompt-engineering", "system-prompt", "few-shot-prompting", "context-window", "token", "large-language-model", "hallucination"],
  labs: ["prompting"],
  sources: [
    { name: { en: "Anthropic: prompt engineering overview", fr: "Anthropic : aperçu de l'ingénierie de requête (en anglais)" }, url: "https://docs.claude.com/en/docs/build-with-claude/prompt-engineering/overview" },
    { name: { en: "OpenAI: prompt engineering guide", fr: "OpenAI : guide des requêtes (en anglais)" }, url: "https://platform.openai.com/docs/guides/prompt-engineering" },
    { name: { en: "Google: prompt design strategies for Gemini", fr: "Google : stratégies de requêtes pour Gemini (en anglais)" }, url: "https://ai.google.dev/gemini-api/docs/prompting-strategies" },
    { name: { en: "Office québécois de la langue française: \"requête\"", fr: "Office québécois de la langue française : « requête »" }, url: "https://vitrinelinguistique.oqlf.gouv.qc.ca/fiche-gdt/fiche/26571209/requete" },
    { name: { en: "Office of the Privacy Commissioner of Canada: artificial intelligence", fr: "Commissariat à la protection de la vie privée du Canada : intelligence artificielle" }, url: { en: "https://www.priv.gc.ca/en/privacy-topics/technology/artificial-intelligence/", fr: "https://www.priv.gc.ca/fr/sujets-lies-a-la-protection-de-la-vie-privee/technologie/intelligence-artificielle/" } },
  ],
};
