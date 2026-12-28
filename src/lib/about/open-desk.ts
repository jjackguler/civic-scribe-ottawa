/** Open Desk Journalism in short: aims, commitments and first-season targets (the owner's concept paper v2 and transition plan, Nov 2026). Shown on /standards. */
import type { Bi } from "@/lib/i18n";

export const AIMS: Bi[] = [
  { en: "A public, permanent record of what powerful actors in AI say about work, kept before a claim goes viral, not after.", fr: "Un registre public et permanent de ce que disent les acteurs puissants de l'IA sur le travail, tenu avant qu'une affirmation ne devienne virale, pas après." },
  { en: "Readers who can tell at a glance whether a claim is only recorded, still without a conclusion, supported, contradicted by other evidence or refuted.", fr: "Des lecteurs qui voient d'un coup d'œil si une affirmation est seulement consignée, encore sans conclusion, étayée, contredite par d'autres éléments ou réfutée." },
  { en: "AI that makes a small desk fast, with people who stay accountable for every decision.", fr: "Une IA qui rend un petit pupitre rapide, avec des personnes qui répondent de chaque décision." },
  { en: "Creators and witnesses as partners: credited, and tied to a record that can be checked.", fr: "Des créateurs et des témoins comme partenaires : crédités, et liés à un dossier vérifiable." },
];

export const COMMITMENTS: { h: Bi; p: Bi }[] = [
  {
    h: { en: "We separate attribution from verification", fr: "Nous séparons l'attribution de la vérification" },
    p: { en: "Quoting a company correctly is not the same as accepting what it says. A company's announcement shows that it said something; on its own it never counts as independent support.", fr: "Citer correctement une entreprise ne revient pas à accepter ce qu'elle dit. Son annonce prouve qu'elle l'a dit; à elle seule, elle ne compte jamais comme une preuve indépendante." },
  },
  {
    h: { en: "Every important claim gets a traceable record", fr: "Chaque affirmation importante a un dossier traçable" },
    p: { en: "Claims that could change what a reader understands or decides get a permanent number, the source passage, an archived copy and the evidence for and against. We also say what the evidence does not show.", fr: "Les affirmations qui peuvent changer ce qu'un lecteur comprend ou décide reçoivent un numéro permanent, le passage source, une copie archivée et les preuves pour et contre. Nous disons aussi ce que les preuves ne montrent pas." },
  },
  {
    h: { en: "A person is responsible for what we publish", fr: "Une personne répond de ce que nous publions" },
    p: { en: "Choosing the story, judging the evidence, giving the right of reply, approving and correcting stay with a named editor. AI is a tool; its output is never proof of its own accuracy.", fr: "Le choix du sujet, le jugement des preuves, le droit de réponse, l'approbation et la correction restent à un responsable nommé. L'IA est un outil; ce qu'elle produit ne prouve jamais sa propre exactitude." },
  },
  {
    h: { en: "Change stays visible", fr: "Les changements restent visibles" },
    p: { en: "A new development, a correction, a clarification and a retraction are named as what they are. Every change of result keeps its date, reason and signature, and the earlier result stays on the page.", fr: "Un fait nouveau, une correction, une précision et un retrait sont nommés comme tels. Chaque changement de résultat garde sa date, sa raison et sa signature, et l'ancien résultat reste affiché." },
  },
  {
    h: { en: "We listen to readers and protect sources", fr: "Nous écoutons les lecteurs et protégeons les sources" },
    p: { en: "Readers can suggest claims, bring documents and challenge a record. Accuracy is not a vote: the editor weighs the evidence and explains the decision. Whistleblowers, children and people under pressure can stay anonymous, for stated reasons.", fr: "Les lecteurs peuvent proposer des affirmations, apporter des documents et contester un dossier. L'exactitude ne se vote pas : le responsable pèse les preuves et explique sa décision. Lanceurs d'alerte, enfants et personnes sous pression peuvent rester anonymes, pour des raisons énoncées." },
  },
  {
    h: { en: "Evidence does not bend to tone or funders", fr: "Les preuves ne plient ni devant le ton ni devant les financeurs" },
    p: { en: "Hope, solutions and harm appear as far as the evidence shows them, no further. No sponsor or supporter can choose a story, set a result, see it before publication or stop it, and we take no money from companies on the ledger.", fr: "L'espoir, les solutions et les torts apparaissent dans la mesure où les preuves les montrent, pas davantage. Aucun commanditaire ni soutien ne peut choisir un sujet, fixer un résultat, le voir avant publication ou l'arrêter, et nous n'acceptons aucun argent des entreprises inscrites au registre." },
  },
];

export const TARGETS: { n: number; suffix?: string; h: Bi }[] = [
  { n: 50, h: { en: "statements screened in the first 10 weeks; we publish how many became records, and why", fr: "déclarations examinées en 10 semaines; nous publions combien sont devenues des dossiers, et pourquoi" } },
  { n: 10, h: { en: "active records at most at any time, so each one gets real testing", fr: "dossiers actifs au plus à la fois, pour que chacun soit vraiment vérifié" } },
  { n: 5, h: { en: "business days of right of reply before any verdict", fr: "jours ouvrables de droit de réponse avant tout verdict" } },
  { n: 80, suffix: "%", h: { en: "of readers in our tests tell “recorded” from “supported by the evidence”", fr: "des lecteurs testés distinguent « consignée » et « étayée par les éléments disponibles »" } },
];
