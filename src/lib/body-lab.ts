import type { Bi } from "@/lib/i18n";

/**
 * Body Lab: six interactive organ labs (/labs/body, /labs/body/<slug>).
 *
 * Each lab is a self-contained page in public/lab-apps/body/<slug>/ (shared engine bodylab.js,
 * one AI-generated cutaway, simulations written in code) embedded in our own page.
 * Owner decision (30 Nov 2026): the generated-imagery exception for Labs covers this series,
 * with the same rules: always labelled AI-generated, no real person's face.
 * Films and posters live on the `media` branch (labs/body-lab/), pinned below.
 */
const MEDIA_SHA = "b11dfaf15ddff44a78c83f1c783b7786f1dfbce2";
const media = (file: string) => `https://cdn.jsdelivr.net/gh/jjackguler/civic-scribe-ottawa@${MEDIA_SHA}/labs/body-lab/${file}`;
const pubmed = (q: string) => `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(q)}`;

export type BodySource = { title: string; url: string };
export type Organ = {
  slug: "fingertip" | "eye" | "heart" | "ear" | "tongue" | "knee";
  title: Bi;
  dek: Bi;
  hook: Bi;
  modes: Bi;
  imageNote: Bi;
  thumb: string;
  app: string;
  video: string;
  poster: string;
  sources: BodySource[];
};

export const BODY_LAB = {
  title: { en: "Body Lab", fr: "Labo du corps" } satisfies Bi,
  dek: {
    en: "Each lab pairs an AI-generated anatomical cutaway with live simulations built on published measurements: click the parts, move the sliders, see how the body works.",
    fr: "Chaque labo associe une coupe anatomique générée par IA à des simulations fondées sur des mesures publiées : cliquez sur les parties, bougez les curseurs, voyez comment le corps fonctionne.",
  } satisfies Bi,
  method: {
    en: "The cutaway pictures were generated with Google Gemini (the heart is a 3D model made with Meshy from a Gemini picture). They are illustrations, not photographs or specimens, and small anatomical details may be simplified or imperfect. Labels, interactions and simulations are written in code by our newsroom with Claude. Numbers come from the sources listed on each lab; the simulations are simplified teaching models, not medical tools.",
    fr: "Les coupes ont été générées avec Google Gemini (le cœur est un modèle 3D créé avec Meshy à partir d'une image Gemini). Ce sont des illustrations, pas des photographies ni des pièces anatomiques ; certains détails peuvent être simplifiés ou imparfaits. Les légendes, interactions et simulations sont codées par notre rédaction avec Claude. Les chiffres viennent des sources citées dans chaque labo ; les simulations sont des modèles pédagogiques simplifiés, pas des outils médicaux.",
  } satisfies Bi,
};

const appUrl = (slug: string) => `/lab-apps/body/${slug}/index.html`;

export const ORGANS: Organ[] = [
  {
    slug: "fingertip",
    title: { en: "The fingertip", fr: "Le bout du doigt" },
    dek: { en: "Four touch sensors, a fingerprint generator and the nail.", fr: "Quatre capteurs du toucher, un générateur d'empreintes et l'ongle." },
    hook: { en: "Your fingertip can feel a bump about 13 nanometres tall.", fr: "Le bout du doigt sent une bosse d'environ 13 nanomètres." },
    modes: { en: "Anatomy · touch sensors · fingerprint · nail", fr: "Anatomie · capteurs du toucher · empreinte · ongle" },
    imageNote: { en: "Cutaway generated with Higgsfield (GPT Image).", fr: "Coupe générée avec Higgsfield (GPT Image)." },
    thumb: "/lab-apps/body/fingertip/thumb.jpg", app: appUrl("fingertip"),
    video: media("body-lab-fingertip-en.mp4"), poster: media("body-lab-fingertip-poster.jpg"),
    sources: [
      { title: "Johansson & Vallbo 1979, J Physiol: tactile units in the glabrous skin of the hand", url: pubmed("Johansson Vallbo 1979 tactile sensibility human hand relative and absolute densities") },
      { title: "Scheibert et al. 2009, Science: the role of fingerprints in coding tactile information", url: pubmed("Scheibert 2009 role of fingerprints in the coding of tactile information") },
      { title: "Skedung et al. 2013, Scientific Reports: feeling small, tactile perception limits", url: pubmed("Skedung 2013 feeling small exploring the tactile perception limits") },
      { title: "Yaemsiri et al. 2010, JEADV: growth rate of human fingernails and toenails", url: pubmed("Yaemsiri 2010 growth rate of human fingernails and toenails") },
    ],
  },
  {
    slug: "eye",
    title: { en: "The eye", fr: "L'œil" },
    dek: { en: "Focus with age, the pupil, rods, cones and the blind spot.", fr: "La mise au point avec l'âge, la pupille, les bâtonnets, les cônes et la tache aveugle." },
    hook: { en: "Each eye has a blind spot. You have never seen it.", fr: "Chaque œil a une tache aveugle. Vous ne l'avez jamais vue." },
    modes: { en: "Anatomy · focus & age · rods & cones", fr: "Anatomie · mise au point et âge · bâtonnets et cônes" },
    imageNote: { en: "Cutaway generated with Google Gemini.", fr: "Coupe générée avec Google Gemini." },
    thumb: "/lab-apps/body/eye/thumb.jpg", app: appUrl("eye"),
    video: media("body-lab-eye-en.mp4"), poster: media("body-lab-eye-poster.jpg"),
    sources: [
      { title: "Curcio et al. 1990, J Comp Neurol: human photoreceptor topography", url: pubmed("Curcio 1990 human photoreceptor topography") },
      { title: "Watson & Yellott 2012, Journal of Vision: a unified formula for light-adapted pupil size", url: pubmed("Watson Yellott 2012 unified formula for light-adapted pupil size") },
      { title: "Hofstetter 1950: amplitude of accommodation by age", url: pubmed("Hofstetter amplitude of accommodation age") },
    ],
  },
  {
    slug: "heart",
    title: { en: "The heart", fr: "Le cœur" },
    dek: { en: "A 3D heart you can turn and slice open: valves, blood flow, pressure and the electrical spark.", fr: "Un cœur en 3D à tourner et à ouvrir : valves, flux sanguin, pression et étincelle électrique." },
    hook: { en: "Your heart will beat about 100,000 times today.", fr: "Votre cœur battra environ 100 000 fois aujourd'hui." },
    modes: { en: "Anatomy in 3D · heartbeat · electrical system", fr: "Anatomie en 3D · battement · système électrique" },
    imageNote: { en: "3D model made with Meshy from a Google Gemini picture; the inside is drawn in code and simplified.", fr: "Modèle 3D créé avec Meshy à partir d'une image Google Gemini ; l'intérieur est dessiné en code et simplifié." },
    thumb: "/lab-apps/body/heart/thumb.jpg", app: appUrl("heart"),
    video: media("body-lab-heart-en.mp4"), poster: media("body-lab-heart-poster.jpg"),
    sources: [
      { title: "Tanaka et al. 2001, J Am Coll Cardiol: age-predicted maximal heart rate revisited", url: pubmed("Tanaka 2001 age-predicted maximal heart rate revisited") },
      { title: "Bazett 1920: an analysis of the time-relations of electrocardiograms", url: pubmed("Bazett analysis of the time-relations of electrocardiograms") },
      { title: "American Heart Association: how the healthy heart works", url: "https://www.heart.org/en/health-topics/congenital-heart-defects/about-congenital-heart-defects/how-the-healthy-heart-works" },
    ],
  },
  {
    slug: "ear",
    title: { en: "The ear", fr: "L'oreille" },
    dek: { en: "Where each pitch lands in the cochlea, and what age takes away. With a tone you can play.", fr: "Où chaque hauteur se pose dans la cochlée, et ce que l'âge enlève. Avec un son à jouer." },
    hook: { en: "Your eardrum moves less than the width of an atom.", fr: "Votre tympan bouge de moins que la largeur d'un atome." },
    modes: { en: "Anatomy · sound & pitch", fr: "Anatomie · son et hauteur" },
    imageNote: { en: "Cutaway generated with Google Gemini.", fr: "Coupe générée avec Google Gemini." },
    thumb: "/lab-apps/body/ear/thumb.jpg", app: appUrl("ear"),
    video: media("body-lab-ear-en.mp4"), poster: media("body-lab-ear-poster.jpg"),
    sources: [
      { title: "Greenwood 1990, J Acoust Soc Am: a cochlear frequency-position function", url: pubmed("Greenwood 1990 cochlear frequency-position function for several species") },
      { title: "Terhardt 1979: calculating virtual pitch (threshold in quiet approximation)", url: pubmed("Terhardt 1979 calculating virtual pitch") },
      { title: "ISO 7029: statistical distribution of hearing thresholds by age", url: "https://www.iso.org/standard/42916.html" },
    ],
  },
  {
    slug: "tongue",
    title: { en: "The tongue", fr: "La langue" },
    dek: { en: "Five tastes, five receptors, and why smell makes flavour.", fr: "Cinq goûts, cinq récepteurs, et pourquoi l'odorat fait la saveur." },
    hook: { en: "The “tongue map” is a myth.", fr: "La « carte de la langue » est un mythe." },
    modes: { en: "Anatomy · five tastes", fr: "Anatomie · cinq goûts" },
    imageNote: { en: "Cutaway generated with Google Gemini.", fr: "Coupe générée avec Google Gemini." },
    thumb: "/lab-apps/body/tongue/thumb.jpg", app: appUrl("tongue"),
    video: media("body-lab-tongue-en.mp4"), poster: media("body-lab-tongue-poster.jpg"),
    sources: [
      { title: "Chandrashekar et al. 2006, Nature: the receptors and cells for mammalian taste", url: pubmed("Chandrashekar 2006 receptors and cells for mammalian taste") },
      { title: "Zhang et al. 2019, Cell: sour sensing from the tongue to the brain (OTOP1)", url: pubmed("Zhang 2019 sour sensing from the tongue to the brain") },
      { title: "Roper & Chaudhari 2017, Nat Rev Neurosci: taste buds, cells, signals and synapses", url: pubmed("Roper Chaudhari 2017 taste buds cells signals and synapses") },
      { title: "Small et al. 2005, Neuron: differential neural responses evoked by orthonasal versus retronasal odorant perception", url: pubmed("Small 2005 orthonasal retronasal odorant perception neuron") },
    ],
  },
  {
    slug: "knee",
    title: { en: "The knee", fr: "Le genou" },
    dek: { en: "Joint forces measured inside real knees: walking, stairs and more.", fr: "Les forces mesurées dans de vrais genoux : marche, escaliers et plus." },
    hook: { en: "Every walking step puts about 2.6 times your weight on the knee.", fr: "Chaque pas met environ 2,6 fois votre poids sur le genou." },
    modes: { en: "Anatomy · load", fr: "Anatomie · charge" },
    imageNote: { en: "Cutaway generated with Google Gemini.", fr: "Coupe générée avec Google Gemini." },
    thumb: "/lab-apps/body/knee/thumb.jpg", app: appUrl("knee"),
    video: media("body-lab-knee-en.mp4"), poster: media("body-lab-knee-poster.jpg"),
    sources: [
      { title: "Kutzner et al. 2010, J Biomech: loading of the knee joint during activities of daily living measured in vivo", url: pubmed("Kutzner 2010 loading of the knee joint during activities of daily living measured in vivo") },
      { title: "Messier et al. 2005, Arthritis & Rheumatism: weight loss reduces knee-joint loads", url: pubmed("Messier 2005 weight loss reduces knee-joint loads in overweight and obese older adults") },
    ],
  },
];

export const organBySlug = (slug: string) => ORGANS.find(o => o.slug === slug);
