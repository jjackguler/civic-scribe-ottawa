/**
 * The Open Desk manifesto, v1.0 (December 2026): twelve theses, each with a "how to catch us" line. Every thesis restates a rule that is
 * already in the protocol on /standards: nothing here promises more than the protocol does. Shown on /about (src/components/about/Manifesto.tsx).
 */
import type { Bi } from "@/lib/i18n";
import { STATUS_LABEL } from "@/lib/ledger";

export const VERSION = "1.0";
export const DATED: Bi = { en: "December 2026", fr: "décembre 2026" };

export const THESES: { h: Bi; p: Bi; check: Bi }[] = [
  {
    h: { en: "Saying it is not proving it.", fr: "Dire n'est pas prouver." },
    p: {
      en: `A company's announcement proves that the company made an announcement. A record opens with the result “${STATUS_LABEL.attributed.en}”, and the claimant's own words never count as independent support for what they say.`,
      fr: `L'annonce d'une entreprise prouve qu'elle a fait une annonce. Un dossier s'ouvre avec le résultat « ${STATUS_LABEL.attributed.fr} », et les propos de l'auteur de l'affirmation ne comptent jamais comme une preuve indépendante de ce qu'ils affirment.`,
    },
    check: { en: "A “Supported” result whose only evidence comes from whoever made the claim.", fr: "Un résultat « Étayée » dont la seule preuve vient de l'auteur de l'affirmation." },
  },
  {
    h: { en: "The test is written before the result.", fr: "La vérification s'écrit avant le résultat." },
    p: {
      en: "When a record opens we write down what will be measured, the starting value, which evidence will count and which documents we expect, with dates. If the test has to change, the first version stays visible, with the reason.",
      fr: "À l'ouverture d'un dossier, nous écrivons ce qui sera mesuré, le point de départ, les éléments de preuve retenus et les documents attendus, avec leurs dates. Si la vérification doit changer, la première version reste visible, avec la raison.",
    },
    check: { en: "A result with no dated test before it, or a test that changed without a trace.", fr: "Un résultat sans vérification datée avant lui, ou une vérification modifiée sans trace." },
  },
  {
    h: { en: "What happened and why it happened are separate claims.", fr: "Ce qui s'est passé et pourquoi : deux affirmations distinctes." },
    p: {
      en: "A sentence like “we are cutting 400 jobs because of AI” holds four claims: an event, a number, a period and a cause. Each gets its own finding. A confirmed layoff is never proof of its stated cause.",
      fr: "Une phrase comme « nous supprimons 400 postes à cause de l'IA » contient quatre affirmations : un fait, un nombre, une période et une cause. Chacune reçoit sa propre conclusion. Une mise à pied confirmée ne prouve jamais la cause invoquée.",
    },
    check: { en: "A single result stamped on a sentence that mixes a fact with its cause.", fr: "Un seul résultat apposé sur une phrase qui mêle un fait et sa cause." },
  },
  {
    h: { en: "Whoever we test gets a real chance to answer.", fr: "Qui est visé peut vraiment répondre." },
    p: {
      en: "Before any verdict we send our questions in writing and wait five business days. The request, the deadline and what came back are on the record. Silence is not evidence, and a long reply is not a stronger one.",
      fr: "Avant tout verdict, nous envoyons nos questions par écrit et attendons cinq jours ouvrables. La demande, l'échéance et la réponse figurent au dossier. Le silence n'est pas une preuve, et une longue réponse n'en est pas une meilleure.",
    },
    check: { en: "A verdict dated before the reply or the deadline.", fr: "Un verdict daté d'avant la réponse ou l'échéance." },
  },
  {
    h: { en: "Machines speed the desk. People decide.", fr: "Les machines accélèrent. Les humains décident." },
    p: {
      en: "AI may watch public statements, split a claim into parts, match it against earlier words and documents and flag contradictions. It may not write a result, and what it produces is never proof of its own accuracy. Sorting is already a kind of judging, so the editor also answers for what the machine missed.",
      fr: "L'IA peut suivre les déclarations publiques, découper une affirmation, la rapprocher de paroles et de documents antérieurs et signaler les contradictions. Elle ne peut pas écrire un résultat, et ce qu'elle produit ne prouve jamais sa propre exactitude. Trier, c'est déjà juger un peu : le responsable éditorial répond donc aussi de ce que la machine a manqué.",
    },
    check: { en: "A result signed by a tool. Our own checks refuse a record whose signer is not a person.", fr: "Un résultat signé par un outil. Nos propres contrôles refusent un dossier dont le signataire n'est pas une personne." },
  },
  {
    h: { en: "We say what a machine wrote.", fr: "Nous disons ce qu'une machine a écrit." },
    p: {
      en: "We run two tracks and keep them apart. The daily news summaries are automated under rules set by the editor, labelled as such, and not every one is read by a person before it appears. Only a numbered record has been through the Open Desk. The first never borrows the standing of the second.",
      fr: "Nous tenons deux voies bien séparées. Les résumés quotidiens sont automatisés selon des règles fixées par le responsable éditorial, étiquetés comme tels, et tous ne sont pas relus par une personne avant de paraître. Seul un dossier numéroté est passé par le pupitre Open Desk. Les premiers ne bénéficient jamais du statut des seconds.",
    },
    check: { en: "An automated item with no label, or one that carries a ledger result.", fr: "Un contenu automatisé sans étiquette, ou qui porte un résultat du registre." },
  },
  {
    h: { en: "One person signs. Another reads first.", fr: "Une personne signe. Une autre relit d'abord." },
    p: {
      en: "Only a named editor writes a verdict, and a second person who is not the editor reads it before it is published. Both names are on the record. No second reader, no verdict.",
      fr: "Seul un responsable éditorial nommé écrit un verdict, et une deuxième personne, qui n'est pas ce responsable, le relit avant publication. Les deux noms figurent au dossier. Sans deuxième lecture, pas de verdict.",
    },
    check: { en: "A verdict with only one name on it.", fr: "Un verdict qui ne porte qu'un seul nom." },
  },
  {
    h: { en: "Being wrong stays on the page.", fr: "Nos erreurs restent sur la page." },
    p: {
      en: "A correction, an update, a clarification and a removal are called what they are, dated and signed. The earlier result stays visible and a record is never deleted. If material has to be removed to protect someone, the record says what kind, when and why.",
      fr: "Une correction, une mise à jour, une précision et un retrait sont nommés comme tels, datés et signés. L'ancien résultat reste visible et un dossier n'est jamais supprimé. Si un contenu doit être retiré pour protéger quelqu'un, le dossier dit de quel type, quand et pourquoi.",
    },
    check: { en: "A record that changed with nothing added to its history.", fr: "Un dossier modifié sans nouvelle ligne à son historique." },
  },
  {
    h: { en: "We come back.", fr: "Nous revenons." },
    p: {
      en: `An announcement is loud on day one and forgotten by month three. Every record returns to the desk on each document date in its test, and three and six months after it opened. We publish the check even when the honest answer is still “${STATUS_LABEL.unresolved.en}”.`,
      fr: `Une annonce fait du bruit le premier jour et tombe dans l'oubli au troisième mois. Chaque dossier fait l'objet d'un nouveau suivi à chaque date de document prévue, puis trois et six mois après son ouverture. Nous publions le suivi même quand la réponse honnête reste « ${STATUS_LABEL.unresolved.fr} ».`,
    },
    check: { en: "A return date that passed with nothing published.", fr: "Une date de retour passée sans rien de publié." },
  },
  {
    h: { en: "We show what we left out.", fr: "Nous montrons ce que nous avons écarté." },
    p: {
      en: "Choosing which claims to test is a power. We count the statements we screened and the records we opened separately and publish both numbers, with an anonymised summary of what readers proposed and why each was opened or not.",
      fr: "Choisir les affirmations à vérifier confère un pouvoir. Nous comptons séparément les déclarations examinées et les dossiers ouverts et nous publions les deux chiffres, avec un résumé anonymisé de ce que les lecteurs ont proposé et de la raison pour laquelle chaque proposition a été retenue ou non.",
    },
    check: { en: "A ten-week season that closes without those two numbers.", fr: "Une saison de dix semaines qui se termine sans ces deux chiffres." },
  },
  {
    h: { en: "Money buys no result.", fr: "L'argent n'achète aucun résultat." },
    p: {
      en: "No sponsor or supporter can choose a claim, set a result, see it before publication or stop it. We take no money, shares or paid advice from a company on the ledger, and every funder who gives CAD 1,000 or more in a year is named.",
      fr: "Aucun commanditaire ni soutien ne peut choisir une affirmation, fixer un résultat, le voir avant publication ou l'arrêter. Nous n'acceptons ni argent, ni actions, ni conseil rémunéré d'une entreprise inscrite au registre, et tout bailleur de fonds qui verse 1 000 $ CA ou plus par année est nommé.",
    },
    check: { en: "A company on the ledger among our funders.", fr: "Une entreprise du registre parmi nos bailleurs de fonds." },
  },
  {
    h: { en: "The method is not ours to keep.", fr: "La méthode ne nous appartient pas." },
    p: {
      en: "The protocol, its change log and every record are public, and the ledger is published as open data. Any newsroom, classroom or reader may copy the method, run it and tell us where it fails.",
      fr: "Le protocole, son journal des modifications et chaque dossier sont publics, et le registre est publié en données ouvertes. Toute rédaction, toute classe et tout lecteur peut reprendre la méthode, l'appliquer et nous dire où elle échoue.",
    },
    check: { en: "A record on the site that is missing from the open data.", fr: "Un dossier présent sur le site mais absent des données ouvertes." },
  },
];

export const NOT: { h: Bi; p: Bi }[] = [
  {
    h: { en: "Not a truth score.", fr: "Pas une note de vérité." },
    p: { en: "A result is about one claim on one date, never about a company or a person as a whole. A statement that is not in the ledger has not been assessed.", fr: "Un résultat porte sur une affirmation à une date, jamais sur une entreprise ou une personne dans son ensemble. Une déclaration absente du registre n'a pas été évaluée." },
  },
  {
    h: { en: "Not an accusation.", fr: "Pas une accusation." },
    p: { en: "We say what the available evidence supports. We do not say what anyone intended.", fr: "Nous disons ce que les éléments disponibles permettent d'établir. Nous ne disons pas ce que quiconque avait en tête." },
  },
  {
    h: { en: "Not a guarantee.", fr: "Pas une garantie." },
    p: { en: "A method lowers the odds of error. It does not end them, which is why thesis 8 exists.", fr: "Une méthode réduit le risque d'erreur. Elle ne le supprime pas, et c'est la raison d'être de la thèse 8." },
  },
];

export const NEXT: { h: Bi; p: Bi }[] = [
  {
    h: { en: "A record format anyone can use", fr: "Un format de dossier que chacun peut utiliser" },
    p: { en: "The ledger's rules as a standalone format with a checker, so a student paper or a trade publication can keep its own records in the same shape. Today's shared format for fact-checks describes a final rating; it has no place for the test written in advance, the reply window or the return date.", fr: "Les règles du registre sous forme de format autonome avec son vérificateur, pour qu'un journal étudiant ou une publication spécialisée tienne ses propres dossiers dans la même forme. Le format partagé actuel pour la vérification des faits décrit une note finale; il n'a pas de place pour la vérification écrite d'avance, le délai de réponse ou la date de retour." },
  },
  {
    h: { en: "A calendar of claims due for a second look", fr: "Un calendrier des affirmations à revoir" },
    p: { en: "A public feed of the dates on which records come back, so reporters, researchers and readers can hold the same dates we do.", fr: "Un fil public des dates où les dossiers reviennent, pour que journalistes, chercheurs et lecteurs puissent tenir les mêmes échéances que nous." },
  },
  {
    h: { en: "Cards that update themselves", fr: "Des cartes qui se mettent à jour seules" },
    p: { en: "A record card other sites can embed, showing the current result. When a result changes, every copy changes with it, so an old post cannot keep an old verdict alive.", fr: "Une carte de dossier que d'autres sites peuvent intégrer, avec le résultat à jour. Quand un résultat change, chaque copie change aussi : une vieille publication ne peut plus faire vivre un vieux verdict." },
  },
  {
    h: { en: "Second readers from classrooms", fr: "Des deuxièmes lecteurs venus des salles de classe" },
    p: { en: "Journalism and computer science courses in which supervised students audit our tests and serve as named second readers. A small desk should not be the only one checking itself.", fr: "Des cours de journalisme et d'informatique où des étudiants encadrés examinent nos vérifications et agissent comme deuxièmes lecteurs nommés. Un petit pupitre ne devrait pas être seul à se contrôler." },
  },
  {
    h: { en: "Two desks, one claim", fr: "Deux pupitres, une affirmation" },
    p: { en: "Two newsrooms test the same claim separately and publish where they disagree. A disagreement shown in the open tells readers more than one confident verdict.", fr: "Deux rédactions vérifient séparément la même affirmation et publient leurs désaccords. Un désaccord montré au grand jour en dit plus aux lecteurs qu'un verdict sûr de lui." },
  },
];
