import type { Bi } from "./i18n";

/**
 * Canadian AI funding programs. Every entry was checked against its official
 * page on the date in `checked`. Amounts and intake windows change — the card
 * always links to the official page, and that page is the authority.
 *
 * `status` says only what the official page says: "open" when it takes applications, "ongoing" when anyone who qualifies can
 * ask at any time of the year. Everything else is "varies" or "closed". The large number on /canada and /funding is `openNow()`.
 */
export type FundingStatus = "open" | "ongoing" | "closed" | "varies" | "guide";

export type Program = {
  id: string;
  name: Bi;
  org: string;
  level: "federal" | "provincial" | "national-institute";
  audience: ("business" | "students" | "researchers" | "nonprofits" | "everyone")[];
  status: FundingStatus;
  forWhom: Bi;
  whatYouGet: Bi;
  howToStart: Bi;
  url: string;
  checked: string;
};

export const STATUS_LABEL: Record<FundingStatus, Bi> = {
  open: { en: "Accepting applications", fr: "Demandes acceptées" },
  ongoing: { en: "Ongoing program", fr: "Programme continu" },
  closed: { en: "Closed — watch for next intake", fr: "Fermé — surveillez la prochaine période" },
  varies: { en: "Dates vary, ask first", fr: "Dates variables, à vérifier" },
  guide: { en: "Policy roadmap", fr: "Feuille de route" },
};

export const AUDIENCE_LABEL: Record<Program["audience"][number], Bi> = {
  business: { en: "Businesses", fr: "Entreprises" },
  students: { en: "Students & grads", fr: "Étudiants et diplômés" },
  researchers: { en: "Researchers", fr: "Chercheurs" },
  nonprofits: { en: "Non-profits", fr: "OBNL" },
  everyone: { en: "Everyone", fr: "Tout le monde" },
};

const CHECKED = "2026-12-27";

export const PROGRAMS: Program[] = [
  {
    id: "mitacs-ai-advantage",
    name: { en: "Mitacs AI Advantage", fr: "Mitacs Avantage IA" },
    org: "Mitacs, funded by the Government of Canada",
    level: "federal",
    audience: ["business", "nonprofits", "students"],
    status: "open",
    forWhom: {
      en: "Companies, non-profits, hospitals, municipalities and Indigenous governments that want to adopt AI — paired with students, recent grads (within 2 years) and postdocs.",
      fr: "Entreprises, OBNL, hôpitaux, municipalités et gouvernements autochtones qui veulent adopter l'IA — jumelés à des étudiants, diplômés récents (moins de 2 ans) et postdoctorants.",
    },
    whatYouGet: {
      en: "Co-funded AI work placements in two streams: ADOPT (from AI readiness to a working implementation) and AI+X (applied AI research in your sector). Part of a federal plan for 10,000 placements over five years.",
      fr: "Stages en IA cofinancés dans deux volets : ADOPT (de la préparation à la mise en œuvre) et IA+X (recherche appliquée dans votre secteur). Fait partie d'un plan fédéral de 10 000 stages sur cinq ans.",
    },
    howToStart: { en: "Contact a Mitacs advisor to scope a project. There is no deadline: Mitacs says both streams stay open for up to five years.", fr: "Communiquez avec un conseiller Mitacs pour définir un projet. Pas de date limite : selon Mitacs, les deux volets restent ouverts jusqu'à cinq ans." },
    url: "https://innovation.mitacs.ca/en/ai-advantage",
    checked: CHECKED,
  },
  {
    id: "nrc-irap",
    name: { en: "NRC IRAP (Industrial Research Assistance Program)", fr: "PARI CNRC (Programme d'aide à la recherche industrielle)" },
    org: "National Research Council of Canada",
    level: "federal",
    audience: ["business"],
    status: "ongoing",
    forWhom: {
      en: "Incorporated, for-profit Canadian SMEs with 500 or fewer employees developing new or improved technology products, services or processes in Canada.",
      fr: "PME canadiennes constituées, à but lucratif, de 500 employés ou moins, qui développent des produits, services ou procédés technologiques au Canada.",
    },
    whatYouGet: {
      en: "Advice from an industrial technology advisor and possible funding for innovation projects — including AI projects. IRAP's AI Assist initiative also funds short AI advisory engagements for SMEs through partner organizations.",
      fr: "Conseils d'un conseiller en technologie industrielle et financement possible de projets d'innovation, y compris en IA. L'initiative Assistance IA finance aussi de courts mandats-conseils en IA pour les PME par l'entremise d'organismes partenaires.",
    },
    howToStart: { en: "Call NRC IRAP at 1-877-994-4727, any time of year. If your business is ready, you meet an advisor. That does not guarantee funding.", fr: "Appelez le PARI CNRC au 1-877-994-4727, en tout temps de l'année. Si votre entreprise est prête, vous rencontrez un conseiller. Cela ne garantit pas de financement." },
    url: "https://nrc.canada.ca/en/support-technology-innovation/financial-support-technology-innovation",
    checked: CHECKED,
  },
  {
    id: "raii",
    name: { en: "Regional Artificial Intelligence Initiative (RAII)", fr: "Initiative régionale en intelligence artificielle (IRIA)" },
    org: "Canada's regional development agencies (FedDev Ontario, FedNor, CED Québec, ACOA, PrairiesCan, PacifiCan, CanNor)",
    level: "federal",
    audience: ["business"],
    status: "open",
    forWhom: {
      en: "AI start-ups and growing firms bringing products to market, and SMEs adopting AI in sectors such as agriculture, health and manufacturing.",
      fr: "Jeunes pousses et entreprises en croissance en IA qui commercialisent des produits, et PME qui adoptent l'IA dans l'agriculture, la santé ou la fabrication.",
    },
    whatYouGet: {
      en: "Funding for AI productization and commercialization, and for AI adoption. $500 million was added over five years in 2026, for $700 million in all.",
      fr: "Financement pour la commercialisation de produits d'IA et pour l'adoption de l'IA. En 2026, 500 millions de dollars sur cinq ans s'y sont ajoutés, pour 700 millions en tout.",
    },
    howToStart: { en: "Apply to your regional agency. Southern Ontario, Ottawa included: until January 19, 2027. The Prairies and Quebec: open all year. Northern Ontario: assessed as they come in. British Columbia is closed for now. Elsewhere, ask the agency.", fr: "Adressez-vous à votre agence régionale. Sud de l'Ontario, y compris Ottawa : jusqu'au 19 janvier 2027. Prairies et Québec : ouvert toute l'année. Nord de l'Ontario : demandes évaluées à mesure. Colombie-Britannique : fermé pour l'instant. Ailleurs, demandez à l'agence." },
    url: "https://ised-isde.canada.ca/site/ised/en/regional-artificial-intelligence-initiative",
    checked: "2026-12-24",
  },
  {
    id: "compute-access",
    name: { en: "AI Compute Access Fund", fr: "Fonds d'accès au calcul pour l'IA" },
    org: "Innovation, Science and Economic Development Canada",
    level: "federal",
    audience: ["business"],
    status: "closed",
    forWhom: {
      en: "Canadian companies and non-profits building AI products or services, with fewer than 500 employees and a research team in Canada.",
      fr: "Entreprises et organismes sans but lucratif canadiens qui développent des produits ou services d'IA, avec moins de 500 employés et une équipe de recherche au Canada.",
    },
    whatYouGet: {
      en: "Up to 80% of eligible costs for sovereign cloud computing, up to half with other providers based in Canada, on projects worth $100,000 to $5 million.",
      fr: "Jusqu'à 80 % des coûts admissibles de calcul infonuagique souverain, et jusqu'à la moitié chez les autres fournisseurs établis au Canada, pour des projets de 100 000 $ à 5 M$.",
    },
    howToStart: { en: "The health and life sciences call stopped taking new statements of interest on December 17, 2026. Calls for other sectors are to follow; watch the official page.", fr: "L'appel en santé et sciences de la vie n'accepte plus de déclarations d'intérêt depuis le 17 décembre 2026. D'autres secteurs suivront; surveillez la page officielle." },
    url: "https://ised-isde.canada.ca/site/ised/en/canadian-sovereign-ai-compute-strategy/ai-compute-access-fund",
    checked: "2026-12-19",
  },
  {
    id: "sred",
    name: { en: "SR&ED tax incentive", fr: "Programme de la RS&DE" },
    org: "Canada Revenue Agency",
    level: "federal",
    audience: ["business"],
    status: "ongoing",
    forWhom: {
      en: "Canadian businesses doing qualifying research and experimental development — which can include building new AI systems.",
      fr: "Entreprises canadiennes qui font de la recherche et du développement expérimental admissibles, ce qui peut inclure la création de systèmes d'IA.",
    },
    whatYouGet: { en: "Tax credits and refunds on eligible R&D spending.", fr: "Crédits d'impôt et remboursements sur les dépenses de R-D admissibles." },
    howToStart: { en: "Read CRA's eligibility guidance and claim with your corporate tax return.", fr: "Lisez les critères de l'ARC et faites la demande avec votre déclaration de revenus." },
    url: "https://www.canada.ca/en/revenue-agency/services/scientific-research-experimental-development-tax-incentive-program.html",
    checked: CHECKED,
  },
  {
    id: "scale-ai",
    name: { en: "Scale AI Acceleration", fr: "Scale AI — Accélération" },
    org: "Scale AI, Canada's AI Global Innovation Cluster",
    level: "national-institute",
    audience: ["business"],
    status: "varies",
    forWhom: {
      en: "Start-ups building applied AI for supply chains and industry — through Scale AI's accredited incubators and accelerators across Canada.",
      fr: "Jeunes pousses qui créent de l'IA appliquée aux chaînes d'approvisionnement et à l'industrie, par les incubateurs et accélérateurs agréés de Scale AI.",
    },
    whatYouGet: {
      en: "Funded coaching, mentorship and commercialization support. Start-ups don't apply directly — join one of the partner programs.",
      fr: "Accompagnement, mentorat et soutien à la commercialisation financés. Les jeunes pousses passent par un programme partenaire.",
    },
    howToStart: { en: "Browse the partner programs Scale AI funds and apply to one. Each partner sets its own dates.", fr: "Parcourez les programmes partenaires financés par Scale AI. Chaque partenaire fixe ses dates." },
    url: "https://www.scaleai.ca/acceleration/the-programs-were-investing-in/",
    checked: CHECKED,
  },
  {
    id: "ai-for-all",
    name: { en: "Canada's National AI Strategy: AI for All", fr: "Stratégie nationale sur l'IA du Canada : L'IA pour tous" },
    org: "Innovation, Science and Economic Development Canada",
    level: "federal",
    audience: ["everyone"],
    status: "guide",
    forWhom: {
      en: "Anyone who wants to know where federal AI money is going next. Launched June 2026.",
      fr: "Quiconque veut savoir où ira le financement fédéral en IA. Lancée en juin 2026.",
    },
    whatYouGet: {
      en: "The roadmap behind new programs: free AI training for everyone in Canada, support for SME and non-profit adoption, and up to 90,000 AI jobs and placements for young Canadians by 2031.",
      fr: "La feuille de route des nouveaux programmes : formation gratuite en IA pour tous, soutien à l'adoption par les PME et OBNL, et jusqu'à 90 000 emplois et stages en IA pour les jeunes d'ici 2031.",
    },
    howToStart: { en: "Read the overview, then watch for program launches here.", fr: "Lisez l'aperçu, puis suivez les lancements de programmes ici." },
    url: "https://ised-isde.canada.ca/site/ised/en/node/1036",
    checked: "2026-10-06",
  },
  {
    id: "vector-oci",
    name: { en: "Vector Institute and Ontario Centre of Innovation", fr: "Institut Vecteur et Centre d'innovation de l'Ontario" },
    org: "Province of Ontario partners",
    level: "provincial",
    audience: ["business", "researchers"],
    status: "varies",
    forWhom: {
      en: "Ontario SMEs that want help adopting AI, and companies working with Ontario researchers.",
      fr: "PME ontariennes qui veulent de l'aide pour adopter l'IA, et entreprises qui collaborent avec des chercheurs de l'Ontario.",
    },
    whatYouGet: {
      en: "Provincially funded programs that connect companies with AI engineers and researchers, plus OCI technology-adoption funding for SMEs.",
      fr: "Programmes financés par la province qui jumellent les entreprises à des ingénieurs et chercheurs en IA, et financement d'adoption technologique du CIO.",
    },
    howToStart: { en: "Start with OCI's Digital Competence Centre: it takes requests for a digital plan and runs a grant for retailers. Vector lists its industry programs on its site.", fr: "Commencez par le Centre de compétences numériques du CIO : il reçoit les demandes de plan numérique et offre une subvention aux détaillants. Vecteur présente ses programmes pour l'industrie sur son site." },
    url: "https://www.oc-innovation.ca/programs/digital-competence-centre/",
    checked: CHECKED,
  },
  {
    id: "cifar",
    name: { en: "CIFAR Pan-Canadian AI programs", fr: "Programmes pancanadiens d'IA du CIFAR" },
    org: "CIFAR, with Amii (Edmonton), Mila (Montréal) and Vector (Toronto)",
    level: "national-institute",
    audience: ["researchers"],
    status: "varies",
    forWhom: { en: "University researchers and research teams working on AI.", fr: "Chercheurs universitaires et équipes de recherche en IA." },
    whatYouGet: {
      en: "Canada CIFAR AI Chairs, catalyst grants and AI safety research funding.",
      fr: "Chaires en IA Canada-CIFAR, subventions catalyseurs et financement de la recherche en sûreté de l'IA.",
    },
    howToStart: { en: "CIFAR's page lists no open call right now. Write to CIFAR to hear about the next one.", fr: "La page du CIFAR n'annonce aucun appel ouvert en ce moment. Écrivez au CIFAR pour connaître le prochain." },
    url: "https://cifar.ca/ai/",
    checked: CHECKED,
  },
];

/** The programs a reader can ask today, and the oldest day one of them was checked. */
export const openNow = (list: Program[] = PROGRAMS) => list.filter(p => p.status === "open" || p.status === "ongoing");
export const oldestCheck = (list: Program[]) => list.map(p => p.checked).sort()[0];
