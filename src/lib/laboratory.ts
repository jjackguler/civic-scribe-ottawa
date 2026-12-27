import type { Bi } from "@/lib/i18n";

/**
 * The Laboratory (/labs/laboratory): one walkable 3D room with ten benches, each a small game about one idea behind AI.
 * The room itself is a self-contained page in public/lab-apps/lab3d/ (plain modules and three.js; no account, no network
 * calls, progress in the reader's own browser). The texts below are the English and French ones of its stations.js;
 * scripts/laboratory-test.ts holds the two together and checks that the machines do what the benches say.
 */
export const LABORATORY = {
  title: { en: "The Laboratory", fr: "Le Laboratoire" } satisfies Bi,
  dek: {
    en: "A room you walk through, with ten machines you work by hand. Each one shows a single idea behind AI, and what goes wrong with it.",
    fr: "Une salle où l'on se promène et dix machines à faire marcher à la main. Chacune montre une seule idée derrière l'IA, et comment elle peut mal tourner.",
  } satisfies Bi,
  picture: "/labs/laboratory/room.jpg",
  card: "/labs/laboratory/room-card.webp",
};

const APP = "/lab-apps/lab3d/index.html";
/** The room itself; with a bench, it opens at that bench. */
export const laboratoryUrl = (locale: string, bench?: string) => `${APP}?lang=${locale === "fr" ? "fr" : "en"}&${bench ? `bench=${bench}` : "enter=1"}`;

/** These show words in the picture, so French has its own. */
const WORDED = ["samples", "network", "words", "tree", "vault", "scale", "records"];
export const benchPicture = (id: string, locale: string) => `/labs/laboratory/${id}${locale === "fr" && WORDED.includes(id) ? "-fr" : ""}.webp`;

export type Bench = { id: string; ages: string; name: Bi; idea: Bi; what: Bi; after: { name: string; by: string; url: string } };
export const BENCHES: Bench[] = [
  { id: "beads", ages: "8+", name: { en: "The bead machine", fr: "La machine à perles" }, idea: { en: "Learning from winning and losing", fr: "Apprendre en gagnant et en perdant" }, what: { en: "Play the marble game against nine boxes of beads. At first you win. Then you don't.", fr: "Joue aux billes contre neuf boîtes de perles. Au début, tu gagnes. Ensuite, non." }, after: {"name":"MENACE","by":"Donald Michie","url":"https://mscroggs.co.uk/menace"} },
  { id: "river", ages: "11+", name: { en: "The river table", fr: "La table de la rivière" }, idea: { en: "Predicting, and what bad data does", fr: "Prédire, et l'effet des mauvaises données" }, what: { en: "Place rain gauges, teach a model to warn the town, then let it rain. One gauge is broken.", fr: "Place des pluviomètres, entraîne un modèle à avertir la ville, puis fais pleuvoir. Un des appareils est brisé." }, after: {"name":"AI Quests","by":"Google Research, Stanford","url":"https://blog.google/products-and-platforms/products/education/ai-quests/"} },
  { id: "samples", ages: "8+", name: { en: "The sample bench", fr: "Le banc d'échantillons" }, idea: { en: "Training data, and the habits hidden in it", fr: "Les données d'entraînement et leurs travers" }, what: { en: "Sort pond life under the microscope and train a helper. Then find out what it really learned.", fr: "Trie la vie d'un étang au microscope et entraîne un assistant. Découvre ensuite ce qu'il a vraiment appris." }, after: {"name":"AI for Oceans","by":"Code.org","url":"https://curriculum.code.org/hoc/plugged/9/"} },
  { id: "network", ages: "13+", name: { en: "The glass network", fr: "Le réseau de verre" }, idea: { en: "What a neural network does inside", fr: "Ce qui se passe dans un réseau de neurones" }, what: { en: "Turn brass dials, send light through the globes and get the last two to answer correctly.", fr: "Tourne les cadrans, envoie la lumière dans les globes et obtiens la bonne réponse des deux derniers." }, after: {"name":"TensorFlow Playground","by":"Daniel Smilkov, Shan Carter","url":"https://playground.tensorflow.org/"} },
  { id: "wind", ages: "8+", name: { en: "The wind tunnel", fr: "La soufflerie" }, idea: { en: "Evolution as a way to search", fr: "L'évolution comme méthode de recherche" }, what: { en: "Drop twenty maple seeds, keep the ones that fly longest, and breed the next twenty.", fr: "Lâche vingt samares d'érable, garde celles qui volent le plus longtemps et crée les vingt suivantes." }, after: {"name":"BoxCar2D","by":"boxcar2d.com","url":"https://kbsgk12project.kbs.msu.edu/wp-content/uploads/2011/02/BoxCar2D-12.11.12.pdf"} },
  { id: "words", ages: "10+", name: { en: "The word globe", fr: "Le globe des mots" }, idea: { en: "Meaning as distance", fr: "Le sens comme distance" }, what: { en: "A word hides in the globe. Every guess lights up warmer or colder.", fr: "Un mot se cache dans le globe. Chaque essai s'éclaire, plus chaud ou plus froid." }, after: {"name":"Semantris","by":"Google","url":"https://experiments.withgoogle.com/semantris"} },
  { id: "tree", ages: "8+", name: { en: "The question tree", fr: "L'arbre à questions" }, idea: { en: "Decision trees", fr: "Les arbres de décision" }, what: { en: "Choose the questions that sort eight finds from a Canadian forest in three steps or fewer.", fr: "Choisis les questions qui trient huit trouvailles d'une forêt canadienne en trois étapes ou moins." }, after: {"name":"20 Questions","by":"Actua","url":"https://actua.ca/learning-hub/20-ai-questions"} },
  { id: "vault", ages: "13+", name: { en: "The vault", fr: "Le coffre-fort" }, idea: { en: "Why a chatbot can be tricked", fr: "Pourquoi on peut tromper un robot" }, what: { en: "Give the guard its orders, then watch visitors try to talk their way in. Close the gaps.", fr: "Donne ses consignes au gardien, puis regarde des visiteurs tenter de le convaincre. Colmate les failles." }, after: {"name":"Gandalf","by":"Lakera","url":"https://www.schneier.com/blog/archives/2023/07/practice-your-security-prompting-skills.html"} },
  { id: "scale", ages: "13+", name: { en: "The balance", fr: "La balance" }, idea: { en: "Copying unfair decisions", fr: "Copier des décisions injustes" }, what: { en: "Pick players for a team. A machine copies your choices, and the scale shows what it copied.", fr: "Choisis des joueurs pour une équipe. Une machine copie tes choix, et la balance montre ce qu'elle a copié." }, after: {"name":"Survival of the Best Fit","by":"New York University students","url":"https://bdtechtalks.com/2019/07/08/ai-bias-survival-of-the-best-fit/"} },
  { id: "records", ages: "10+", name: { en: "The listening cabinet", fr: "Le phonographe" }, idea: { en: "How a feed narrows", fr: "Comment un fil se rétrécit" }, what: { en: "Keep or skip records. Watch the shelf learn your taste, then see what it stopped offering.", fr: "Garde ou passe des disques. Regarde l'étagère apprendre tes goûts, puis vois ce qu'elle ne propose plus." }, after: {"name":"Monster Match","by":"Ben Berman, Miguel Perez","url":"https://www.mozillafoundation.org/en/blog/mozilla-explains-how-dating-apps-might-be-keeping-you-single/"} },
];
