import { HUBS, type Hub } from "../hubs";

// Search Console, Nov-Dec 2026: "loi 25", "loi 25 résumé" and "loi 25 québec" brought
// about 100 impressions a month to the privacy guide, mostly in French.
export const HUB: Hub = {
  ...HUBS.find(h => h.slug === "loi-25")!,
  dek: {
    en: "Quebec's Law 25 (Loi 25) is a sweeping overhaul of the province's privacy rules. Here is a plain summary: what it requires, when each part took effect, the fines, your rights as a person, and what it changes for AI and automated decisions.",
    fr: "La Loi 25 est une vaste réforme des règles québécoises de protection des renseignements personnels. Voici un résumé clair : ce qu'elle exige, quand chaque partie est entrée en vigueur, les sanctions, vos droits et ce qu'elle change pour l'IA et les décisions automatisées.",
  },
  sections: [
    {
      id: "short-answer",
      h: { en: "Law 25 in 30 seconds", fr: "La Loi 25 en 30 secondes" },
      blocks: [
        { k: "p", t: {
          en: "**Law 25** is the short name of Quebec's *Act to modernize legislative provisions as regards the protection of personal information*, adopted in September 2021. It updated Quebec's two privacy laws, for public bodies and for private businesses, and came into force in three waves from **September 22, 2022 to September 22, 2024**.",
          fr: "**La Loi 25** est le nom court de la *Loi modernisant des dispositions législatives en matière de protection des renseignements personnels*, adoptée en septembre 2021. Elle a mis à jour les deux lois québécoises sur la protection des renseignements personnels, celle des organismes publics et celle du secteur privé, et elle est entrée en vigueur en trois vagues, du **22 septembre 2022 au 22 septembre 2024**.",
        } },
        { k: "ul", items: [
          { en: "**Who it covers:** any business that collects personal information about people in Quebec in the course of its activities, wherever the business is based, plus Quebec public bodies.", fr: "**Qui est visé :** toute entreprise qui recueille des renseignements personnels sur des personnes au Québec dans le cadre de ses activités, où qu'elle soit établie, ainsi que les organismes publics québécois." },
          { en: "**What it requires:** a person in charge of privacy, clear consent, a public privacy policy, impact assessments, incident reporting and privacy-protective settings by default.", fr: "**Ce qu'elle exige :** une personne responsable de la protection, un consentement clair, une politique de confidentialité publique, des évaluations des facteurs relatifs à la vie privée, la déclaration des incidents et des paramètres protecteurs par défaut." },
          { en: "**Who enforces it:** the [Commission d'accès à l'information](https://www.cai.gouv.qc.ca/) (CAI), which can impose administrative penalties of up to $10 million or 2% of the previous year's worldwide turnover, whichever is greater. For offences, courts can impose fines of up to $25 million or 4%, whichever is greater.", fr: "**Qui la fait respecter :** la [Commission d'accès à l'information](https://www.cai.gouv.qc.ca/) (CAI), qui peut imposer des sanctions administratives pécuniaires allant jusqu'à 10 M$ ou 2 % du chiffre d'affaires mondial de l'exercice précédent, le montant le plus élevé étant retenu. Pour les infractions, les tribunaux peuvent imposer des amendes allant jusqu'à 25 M$ ou 4 %, le plus élevé étant retenu." },
        ] },
        { k: "tip", label: { en: "Good to know", fr: "Bon à savoir" }, t: {
          en: "This guide explains the law in plain language. It is not legal advice; for your own situation, check with the CAI or a lawyer.",
          fr: "Ce guide explique la loi en langage clair. Ce n'est pas un avis juridique; pour votre situation, consultez la CAI ou un avocat.",
        } },
      ],
    },
    {
      id: "timeline",
      h: { en: "When each part took effect", fr: "Quand chaque partie est entrée en vigueur" },
      blocks: [
        { k: "figure", fig: "loi-25-timeline", caption: { en: "The three waves of Law 25, 2022 to 2024. Since September 2024 the whole law applies.", fr: "Les trois vagues de la Loi 25, de 2022 à 2024. Depuis septembre 2024, toute la loi s'applique." } },
        { k: "table", caption: { en: "Law 25 timeline for businesses", fr: "Calendrier de la Loi 25 pour les entreprises" },
          head: [{ en: "Date", fr: "Date" }, { en: "What started", fr: "Ce qui a commencé" }],
          rows: [
            [{ en: "Sept. 22, 2022", fr: "22 sept. 2022" }, { en: "A **person in charge** of protecting personal information (by default, the head of the business), whose title and contact are published. **Confidentiality incidents** logged and, if there is a risk of serious injury, reported to the CAI and the people affected.", fr: "Une **personne responsable** de la protection des renseignements personnels (par défaut, la personne ayant la plus haute autorité), dont le titre et les coordonnées sont publiés. **Incidents de confidentialité** consignés et, s'il y a risque de préjudice sérieux, déclarés à la CAI et aux personnes concernées." }],
            [{ en: "Sept. 22, 2023", fr: "22 sept. 2023" }, { en: "Most of the law: **clear, specific consent**; a public **privacy policy**; **privacy impact assessments** for new systems and before sending data outside Quebec; **tracking and profiling off by default**; notice of **automated decisions**; the right to **de-indexing**; and the new **penalties and fines**.", fr: "L'essentiel de la loi : un **consentement clair et spécifique**; une **politique de confidentialité** publique; des **évaluations des facteurs relatifs à la vie privée** pour les nouveaux systèmes et avant de communiquer des données hors du Québec; **suivi et profilage désactivés par défaut**; avis des **décisions automatisées**; droit à la **désindexation**; et les nouvelles **sanctions et amendes**." }],
            [{ en: "Sept. 22, 2024", fr: "22 sept. 2024" }, { en: "**Data portability:** you can ask for the computerized personal information you provided in a structured, commonly used format.", fr: "**Portabilité :** vous pouvez demander les renseignements personnels informatisés que vous avez fournis, dans un format technologique structuré et couramment utilisé." }],
          ] },
      ],
    },
    {
      id: "ai",
      h: { en: "What Law 25 means for AI", fr: "Ce que la Loi 25 change pour l'IA" },
      blocks: [
        { k: "p", t: {
          en: "Law 25 does not name artificial intelligence, but several of its rules apply directly to AI tools that use personal information.",
          fr: "La Loi 25 ne nomme pas l'intelligence artificielle, mais plusieurs de ses règles s'appliquent directement aux outils d'IA qui utilisent des renseignements personnels.",
        } },
        { k: "ul", items: [
          { en: "**Decisions made only by a machine.** If a business makes a decision about you based exclusively on automated processing, such as an automated credit or hiring screen, it must tell you. On request, it must tell you what personal information was used, the reasons and the main factors and parameters behind the decision, and that you can have the information corrected. You can also submit your comments to a staff member who is in a position to review the decision. That is a right to be heard, not a guarantee the decision will change.", fr: "**Décisions prises uniquement par une machine.** Si une entreprise prend une décision à votre sujet fondée exclusivement sur un traitement automatisé, comme un tri automatisé de crédit ou d'embauche, elle doit vous en informer. Sur demande, elle doit vous dire quels renseignements personnels ont été utilisés, les raisons et les principaux facteurs et paramètres ayant mené à la décision, et que vous pouvez les faire rectifier. Vous pouvez aussi présenter vos observations à un membre du personnel en mesure de réviser la décision. C'est un droit d'être entendu, pas la garantie que la décision changera." },
          { en: "**Profiling and tracking.** When a business uses technology that can identify, locate or profile you, it must tell you, and those functions must be off by default.", fr: "**Profilage et suivi.** Lorsqu'une entreprise utilise une technologie qui permet de vous identifier, de vous localiser ou d'effectuer un profilage, elle doit vous en informer, et ces fonctions doivent être désactivées par défaut." },
          { en: "**Assessments before some AI projects.** The law requires a privacy impact assessment for any project to acquire, develop or overhaul an information system or electronic service delivery involving personal information, and before communicating personal information outside Quebec. Many AI deployments fall into one of these cases, for example tools hosted in the United States.", fr: "**Des évaluations avant certains projets d'IA.** La loi exige une évaluation des facteurs relatifs à la vie privée pour tout projet d'acquisition, de développement ou de refonte d'un système d'information ou de prestation électronique de services impliquant des renseignements personnels, ainsi qu'avant de communiquer des renseignements personnels à l'extérieur du Québec. Bien des projets d'IA entrent dans l'un de ces cas, par exemple des outils hébergés aux États-Unis." },
          { en: "**Consent has to be specific.** Using personal information for a new purpose, like training a model, can require new consent. The law has exceptions, for example a purpose consistent with the original one, or properly anonymized data, and whether one applies depends on the facts.", fr: "**Le consentement doit être spécifique.** Utiliser des renseignements personnels à une nouvelle fin, comme entraîner un modèle, peut exiger un nouveau consentement. La loi prévoit des exceptions, par exemple une fin compatible avec celle d'origine ou des données correctement anonymisées, et leur application dépend des faits." },
        ] },
        { k: "tip", t: {
          en: "Read more in our guide to [AI and your privacy](/guides/ai-and-privacy) and see how [AI training data](/glossary/training-data) works.",
          fr: "Pour aller plus loin : notre guide [L'IA et votre vie privée](/guides/ai-and-privacy) et ce qu'il faut savoir sur les [données d'entraînement](/glossary/training-data).",
        } },
      ],
    },
    {
      id: "your-rights",
      h: { en: "Your rights under Law 25", fr: "Vos droits avec la Loi 25" },
      blocks: [
        { k: "ol", items: [
          { en: "**Know** what a business holds about you, and get a copy.", fr: "**Savoir** ce qu'une entreprise détient sur vous, et en obtenir une copie." },
          { en: "**Correct** information that is wrong or incomplete.", fr: "**Faire corriger** des renseignements inexacts ou incomplets." },
          { en: "**Withdraw consent** at any time.", fr: "**Retirer votre consentement** en tout temps." },
          { en: "**Be told** when a decision about you was made only by automated processing.", fr: "**Être informé** quand une décision vous concernant a été prise uniquement par traitement automatisé." },
          { en: "**Ask for de-indexing** of a link to your information when its spread causes you serious harm, in the conditions the law sets.", fr: "**Demander la désindexation** d'un lien vers vos renseignements lorsque leur diffusion vous cause un préjudice grave, aux conditions prévues par la loi." },
          { en: "**Take your data with you** in a usable format (since 2024).", fr: "**Obtenir vos données** dans un format utilisable (depuis 2024)." },
          { en: "**Complain** to the Commission d'accès à l'information.", fr: "**Porter plainte** à la Commission d'accès à l'information." },
        ] },
      ],
    },
    {
      id: "checklist",
      h: { en: "A general starting checklist for a small business", fr: "Liste de départ générale pour une PME" },
      blocks: [
        { k: "ul", items: [
          { en: "Name the person in charge of privacy and publish their title and contact.", fr: "Désigner la personne responsable de la protection et publier son titre et ses coordonnées." },
          { en: "Publish a privacy policy in clear, simple language.", fr: "Publier une politique de confidentialité en termes simples et clairs." },
          { en: "Keep a register of confidentiality incidents.", fr: "Tenir un registre des incidents de confidentialité." },
          { en: "List the AI tools staff use and what data goes into them; assess any that receive personal information.", fr: "Dresser la liste des outils d'IA utilisés et des données qu'on y met; évaluer ceux qui reçoivent des renseignements personnels." },
          { en: "Turn tracking and profiling features off by default on your site and app.", fr: "Désactiver par défaut le suivi et le profilage sur votre site et votre application." },
          { en: "If any decision is fully automated, prepare the notice and a way for a person to review it.", fr: "Si une décision est entièrement automatisée, préparer l'avis et une façon pour une personne de la réviser." },
        ] },
        { k: "tip", t: {
          en: "More for owners in our guide to [AI for small business](/guides/ai-for-small-business).",
          fr: "Plus de conseils dans notre guide [L'IA pour les petites entreprises](/guides/ai-for-small-business).",
        } },
      ],
    },
  ],
  faq: [
    { q: { en: "What is Law 25 in Quebec?", fr: "Qu'est-ce que la Loi 25 au Québec?" },
      a: { en: "Law 25 is the 2021 Quebec law that modernized privacy rules for businesses and public bodies. It requires clear consent, a person in charge of privacy, impact assessments and incident reporting, and gives people new rights. It has been fully in force since September 22, 2024.", fr: "La Loi 25 est la loi québécoise de 2021 qui a modernisé les règles de protection des renseignements personnels pour les entreprises et les organismes publics. Elle exige un consentement clair, une personne responsable, des évaluations et la déclaration des incidents, et donne de nouveaux droits aux personnes. Elle s'applique entièrement depuis le 22 septembre 2024." } },
    { q: { en: "Does Law 25 apply to businesses outside Quebec?", fr: "La Loi 25 s'applique-t-elle aux entreprises hors du Québec?" },
      a: { en: "Yes, if they collect, hold or use personal information about people in Quebec in the course of carrying on a business there, for example by selling online to Quebec customers.", fr: "Oui, si elles recueillent, détiennent ou utilisent des renseignements personnels sur des personnes au Québec dans le cadre d'activités qu'elles y exercent, par exemple en vendant en ligne à des clients québécois." } },
    { q: { en: "What are the fines under Law 25?", fr: "Quelles sont les amendes prévues par la Loi 25?" },
      a: { en: "The CAI can impose administrative penalties of up to $10 million or 2% of the previous year's worldwide turnover, whichever is greater. Penal fines set by a court can reach $25 million or 4% of worldwide turnover, and can be doubled for repeat offences.", fr: "La CAI peut imposer des sanctions administratives pécuniaires allant jusqu'à 10 M$ ou 2 % du chiffre d'affaires mondial de l'exercice précédent, le montant le plus élevé étant retenu. Les amendes pénales fixées par un tribunal peuvent atteindre 25 M$ ou 4 % du chiffre d'affaires mondial, et être doublées en cas de récidive." } },
    { q: { en: "Does Law 25 cover AI?", fr: "La Loi 25 encadre-t-elle l'IA?" },
      a: { en: "Indirectly, yes. It requires notice when a decision is made only by automated processing (with the information, reasons and main factors used, on request), privacy assessments for new systems, specific consent for new uses of data, and profiling turned off by default.", fr: "Indirectement, oui. Elle exige d'informer la personne d'une décision prise uniquement par traitement automatisé (et, sur demande, des renseignements, raisons et principaux facteurs utilisés), d'évaluer les nouveaux systèmes, d'obtenir un consentement spécifique pour toute nouvelle utilisation des données, et de désactiver le profilage par défaut." } },
    { q: { en: "Is Law 25 the same as Bill 64?", fr: "La Loi 25 est-elle le projet de loi 64?" },
      a: { en: "Yes. It was introduced as Bill 64 and became Law 25 (chapter 25 of the 2021 statutes) when it was adopted.", fr: "Oui. Elle a été présentée comme le projet de loi no 64 et est devenue la Loi 25 (chapitre 25 des lois de 2021) à son adoption." } },
    { q: { en: "How do I make a Law 25 access request or complaint?", fr: "Comment faire une demande d'accès ou une plainte en vertu de la Loi 25?" },
      a: { en: "Write to the business's person in charge of privacy (their contact must be on its website) and ask for access or correction. If you get no answer or disagree, you can apply to the Commission d'accès à l'information. This is general information; for your situation, check the CAI's site.", fr: "Écrivez à la personne responsable de la protection des renseignements personnels de l'entreprise (ses coordonnées doivent figurer sur son site) pour demander l'accès ou la rectification. Sans réponse ou en cas de désaccord, vous pouvez vous adresser à la Commission d'accès à l'information. Ceci est une information générale; pour votre situation, consultez le site de la CAI." } },
  ],
  terms: ["law-25", "training-data"],
  labs: [],
  sources: [
    { name: { en: "Government of Quebec: new Law 25 provisions in force (Sept. 2023, in French)", fr: "Gouvernement du Québec : entrée en vigueur des nouvelles dispositions de la Loi 25 (sept. 2023)" }, url: "https://www.quebec.ca/nouvelles/actualites/details/entree-en-vigueur-des-nouvelles-dispositions-de-la-loi-25-50723" },
    { name: { en: "Commission d'accès à l'information du Québec", fr: "Commission d'accès à l'information du Québec" }, url: "https://www.cai.gouv.qc.ca/" },
    { name: { en: "Act respecting the protection of personal information in the private sector (LégisQuébec)", fr: "Loi sur la protection des renseignements personnels dans le secteur privé (LégisQuébec)" }, url: { en: "https://www.legisquebec.gouv.qc.ca/en/document/cs/P-39.1", fr: "https://www.legisquebec.gouv.qc.ca/fr/document/lc/P-39.1" } },
  ],
};
