/**
 * A question for the class, a new one every day. Picked from the date on the device, so there
 * is no server call, no countdown and nothing to lose by missing a day.
 */
import type { Bi } from "../i18n";
import type { ActivityId } from "../young-lab";

export type Challenge = { game: ActivityId; ask: Bi };

export const CHALLENGES: Challenge[] = [
  { game: "doodle-guess", ask: { en: "Can your class draw a cat in three lines or fewer that the machine still gets?", fr: "Votre classe peut-elle dessiner en trois traits ou moins un chat que la machine reconnaît?" } },
  { game: "paper-fleet", ask: { en: "Before you press anything: what will the boats do if you only pay for speed?", fr: "Avant d'appuyer : que feront les bateaux si tu ne paies que la vitesse?" } },
  { game: "word-mixer", ask: { en: "Which two words make \"hockey\"? Find a pair nobody else has.", fr: "Quels deux mots donnent « hockey »? Trouve une paire que personne d'autre n'a." } },
  { game: "from-static", ask: { en: "Who can get the strangest fish out of small pieces? Vote on the winner.", fr: "Qui tirera le poisson le plus étrange des petits morceaux? Votez pour le gagnant." } },
  { game: "ai-or-not", ask: { en: "Find one machine in this room that learned from examples, and one that only follows a rule.", fr: "Trouvez dans cette pièce une machine qui a appris d'exemples et une qui suit seulement une règle." } },
  { game: "doodle-guess", ask: { en: "Draw something that isn't on its list. How sure can you make it?", fr: "Dessine une chose absente de sa liste. À quel point peux-tu la rendre sûre d'elle?" } },
  { game: "teach-the-machine", ask: { en: "Teach it badly on purpose. How many examples does it take to fix it?", fr: "Entraîne-la mal exprès. Combien d'exemples faut-il pour la corriger?" } },
  { game: "word-mixer", ask: { en: "Find a mix that makes perfect sense and one that is pure nonsense.", fr: "Trouve un mélange plein de sens et un autre qui n'en a aucun." } },
  { game: "spot-the-fake", ask: { en: "In pairs: one says real, one says fake. Convince each other with a clue, not a feeling.", fr: "En duo : l'un dit vrai, l'autre dit faux. Convainquez-vous avec un indice, pas une impression." } },
  { game: "paper-fleet", ask: { en: "Get the fleet to the light, then drop rocks in the way. How many trips until it copes?", fr: "Mène la flotte au phare, puis pose des rochers. Combien de voyages avant qu'elle s'adapte?" } },
  { game: "fair-or-unfair", ask: { en: "Pick one story and argue the side you don't agree with.", fr: "Choisis une histoire et défends le côté avec lequel tu n'es pas d'accord." } },
  { game: "from-static", ask: { en: "Stop the static halfway. Can your neighbour guess what it will become?", fr: "Arrête le bruit à mi-chemin. Ton voisin peut-il deviner ce qui va apparaître?" } },
  { game: "claim-check", ask: { en: "Bring one ad that says \"AI\". Who says it, and what is the evidence?", fr: "Apporte une pub qui dit « IA ». Qui le dit, et quelle est la preuve?" } },
];

/** The same challenge for everyone on the same calendar day. */
export function challengeFor(d: Date): Challenge {
  const day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);
  return CHALLENGES[day % CHALLENGES.length];
}
