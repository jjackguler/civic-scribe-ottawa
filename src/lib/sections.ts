/**
 * The eight sections (the owner, 24 Dec 2026; Lab, Immersive and Open Desk under their own names since 30 Dec 2026:
 * "they are what sets us apart"). One short name each on the bar; every
 * page of the site sits under one of them in the full menu. "About" is only in the menu.
 */
import type { Bi } from "./i18n";
import { DESKS, type SectionId } from "./news";
import { LEDGER } from "./ledger";
import { REALITY_CHECK } from "./reality-check";
import { RESEARCH_WATCH } from "./research-watch";
import { SITE } from "./site";
import { STUDIO } from "./studio";

export type MenuItem = { label: Bi; to: string; section?: SectionId; hash?: string };
export type Section = { id: string; label: Bi; to: string; items: MenuItem[] };

export const SECTIONS: Section[] = [
  {
    id: "news", to: "/news", label: { en: "News", fr: "Actualités" },
    items: [
      { label: { en: "Latest AI news", fr: "Dernières nouvelles" }, to: "/news" },
      { label: { en: "The week in AI, robotics and tech", fr: "La semaine en IA, robotique et techno" }, to: "/week" },
      ...DESKS.filter(d => d.id !== "canada").map(d => ({ label: d.label, to: "/news", section: d.id })),
      { label: { en: "The Brief: the news in 60 seconds", fr: "Le Brief : l'actualité en 60 secondes" }, to: "/app" },
    ],
  },
  {
    id: "canada", to: "/canada", label: { en: "Canada", fr: "Canada" },
    items: [
      { label: { en: "AI in Canada", fr: "L'IA au Canada" }, to: "/canada" },
      { label: { en: "Government and the AI minister", fr: "Gouvernement et ministre de l'IA" }, to: "/government" },
      { label: { en: "AI funding in Canada", fr: "Financement de l'IA au Canada" }, to: "/funding" },
    ],
  },
  {
    id: "checked", to: "/reality-check", label: { en: "Checked", fr: "Vérifié" },
    items: [
      ...(REALITY_CHECK.length ? [{ label: { en: "Viral Check: what's true", fr: "Vérif virale : le vrai du faux" }, to: "/reality-check" }] : []),
    ],
  },
  {
    id: "ideas", to: "/ideas", label: { en: "Ideas", fr: "Idées" },
    items: [
      { label: { en: "Ideas and culture", fr: "Idées et culture" }, to: "/ideas" },
      ...(RESEARCH_WATCH.length ? [{ label: { en: "AI Research Watch", fr: "AI Research Watch" }, to: "/research-watch" }] : []),
      { label: { en: "The author's page", fr: "La page de l'auteur" }, to: "/authors" },
      { label: { en: "Editor's desk", fr: "Mot de la rédaction" }, to: "/editor" },
      ...(STUDIO.length ? [{ label: { en: "From our desk", fr: "De notre pupitre" }, to: "/desk" }] : []),
      { label: { en: "Podcasts and interviews", fr: "Balados et entrevues" }, to: "/listen" },
    ],
  },
  {
    id: "lab", to: "/labs", label: { en: "Lab", fr: "Labo" },
    items: [
      { label: { en: "AI Labs", fr: "Les labos d'IA" }, to: "/labs" },
      { label: { en: "The back page: crossword and cartoon", fr: "La dernière page : mots croisés et dessin" }, to: "/back-page" },
      { label: { en: "Young Lab", fr: "Labo jeunesse" }, to: "/labs/young" },
      { label: { en: "Today's quiz", fr: "Le quiz du jour" }, to: "/quiz" },
      { label: { en: "Beginner guides", fr: "Guides pour débuter" }, to: "/learn" },
      { label: { en: "Glossary", fr: "Glossaire" }, to: "/glossary" },
      { label: { en: "Tools worth trying", fr: "Outils à essayer" }, to: "/tools" },
      { label: { en: "Made with AI", fr: "Fait avec l'IA" }, to: "/showcase" },
      { label: { en: "Ask the Keeper", fr: "Demandez au Gardien" }, to: "/ask" },
    ],
  },
  {
    id: "immersive", to: "/immersive", label: { en: "Immersive", fr: "Immersif" },
    items: [
      { label: { en: "Fly into the story", fr: "Entrer dans la nouvelle" }, to: "/immersive" },
      { label: { en: "Chernobyl, 1986", fr: "Tchernobyl, 1986" }, to: "/immersive/chernobyl-1986" },
      { label: { en: "Titanic, 1912", fr: "Titanic, 1912" }, to: "/immersive/titanic-1912" },
      { label: { en: "Challenger, 1986", fr: "Challenger, 1986" }, to: "/immersive/challenger-1986" },
      { label: { en: "Field trips", fr: "Sorties" }, to: "/labs/field-trips" },
    ],
  },
  {
    id: "desk", to: "/standards", label: { en: "Open Desk", fr: "Open Desk" },
    items: [
      { label: { en: "How a claim is checked, step by step", fr: "Comment une affirmation est vérifiée" }, to: "/standards" },
      ...(LEDGER.length ? [{ label: SITE.openDesk.ledger, to: "/ledger" }] : []),
      { label: { en: "Corrections", fr: "Corrections" }, to: "/corrections" },
    ],
  },
  {
    id: "watch", to: "/originals", label: { en: "Watch", fr: "Vidéos" },
    items: [
      { label: { en: "Films and explainers", fr: "Films et explicatifs" }, to: "/originals" },
      { label: { en: "Archive: The Sir Jack Files", fr: "Archives : The Sir Jack Files" }, to: "/sir-jack" },
    ],
  },
];

export const ABOUT: Section = {
  id: "about", to: "/about", label: { en: "About us", fr: "À propos" },
  items: [
    { label: { en: "How we use AI", fr: "Comment nous utilisons l'IA" }, to: "/standards", hash: "ai" },
    { label: { en: "About and ownership", fr: "À propos et propriété" }, to: "/about" },
    { label: { en: "Newsletter", fr: "Infolettre" }, to: "/newsletter" },
    { label: { en: "Send a tip", fr: "Envoyer un tuyau" }, to: "/tips" },
    { label: { en: "Founding sponsors", fr: "Commanditaires fondateurs" }, to: "/advertise" },
  ],
};

/** Pages that belong to a section without a menu line of their own. */
const ALSO: Record<string, string> = { "/article": "news", "/story": "news", "/video": "watch", "/books": "ideas", "/guides": "lab", "/quiz": "lab" };

/** The section a page belongs to: the longest matching address wins. */
export function sectionOf(path: string): string | null {
  let best = "", id: string | null = null;
  const see = (to: string, s: string) => { if ((path === to || path.startsWith(`${to}/`)) && to.length > best.length) { best = to; id = s; } };
  for (const s of SECTIONS) { see(s.to, s.id); for (const i of s.items) see(i.to, s.id); }
  for (const [to, s] of Object.entries(ALSO)) see(to, s);
  return id;
}
