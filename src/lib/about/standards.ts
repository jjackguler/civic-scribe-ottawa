/** The words of /standards: the Open Desk protocol and the paper's everyday rules. Shown by src/routes/standards.tsx. */
import type { Bi } from "@/lib/i18n";
import { SITE } from "@/lib/site";

export type Rule = { id?: string; alias?: string; h: Bi; p: Bi[] };

/** The Open Desk protocol (v1.0, 8 Nov 2026): how a record is opened, tested, signed and reopened. */
export const PROTOCOL: Rule[] = [
  {
    id: "open-desk",
    h: { en: "What an Open Desk newsroom does", fr: "Ce que fait une rédaction Open Desk" },
    p: [
      { en: `${SITE.name} is an Open Desk newsroom. The ledger is our own work: we follow what companies say about AI and jobs with tests written in advance, show the evidence, the right of reply and every change of result on the same record, and a named editor signs each result after a second person has read it. Our first beat is AI and work: companies that say they are cutting or not cutting jobs because of AI.`, fr: `${SITE.name} est une rédaction Open Desk. Le registre est notre propre travail : nous suivons ce que les entreprises disent de l'IA et de l'emploi au moyen de vérifications écrites à l'avance; les éléments de preuve, le droit de réponse et chaque changement de résultat figurent dans le même dossier, et un responsable éditorial nommé signe chaque résultat après la relecture d'une deuxième personne. Notre premier thème : l'IA et l'emploi, c'est-à-dire les entreprises qui disent supprimer ou non des emplois à cause de l'IA.` },
      { en: "Each statement becomes one record with a permanent number (OD-0001, OD-0002 …). A record is never deleted: every change is added to its history with the date, the reason and the editor's name. Active follow-up can end; the record stays public and reopens when new evidence arrives.", fr: "Chaque déclaration devient un dossier au numéro permanent (OD-0001, OD-0002…). Un dossier n'est jamais supprimé : chaque changement s'ajoute à son historique avec la date, la raison et le nom du responsable. Le suivi actif peut prendre fin; le dossier reste public et se rouvre si de nouveaux éléments apparaissent." },
      { en: "A statement that is not in the ledger has not been assessed. Its absence is not a verdict.", fr: "Une déclaration absente du registre n'a pas été évaluée. Son absence n'est pas un verdict." },
    ],
  },
  {
    id: "roles",
    h: { en: "Who does what", fr: "Qui fait quoi" },
    p: [
      { en: "AI opens and prepares records: it watches public statements, splits a statement into parts that can be tested, matches them with earlier statements and documents, and flags contradictions. AI cannot write a result.", fr: "L'IA ouvre et prépare les dossiers : elle suit les déclarations publiques, découpe une déclaration en parties vérifiables, les rapproche des déclarations antérieures et des documents, et signale les contradictions. L'IA ne peut pas écrire un résultat." },
      { en: "A reporter adds evidence, talks to former staff and experts, and sends the company its questions.", fr: "Un journaliste ajoute les éléments de preuve, interroge d'anciens employés et des spécialistes, et envoie ses questions à l'entreprise." },
      { en: "The editor is the only person who writes the result, and signs it by name. Every result that is a verdict (“Supported”, “Conflicting evidence”, “Refuted”) is read before publication by a second person who is not the editor.", fr: "Le responsable éditorial est le seul à écrire le résultat, qu'il signe de son nom. Tout résultat qui constitue un verdict (« Étayée », « Éléments de preuve contradictoires », « Réfutée ») est relu avant publication par une deuxième personne qui n'est pas le responsable." },
      { en: "A reader editor, who does not work on records, takes complaints about them and can ask the editor to review a result in writing. Their appointment, term, pay if any, how they can be removed and these powers are published here before the first record opens.", fr: "Un médiateur, qui ne travaille pas sur les dossiers, reçoit les plaintes à leur sujet et peut demander par écrit au responsable de réexaminer un résultat. Sa nomination, la durée de son mandat, sa rémunération le cas échéant, les conditions de sa révocation et ces pouvoirs sont publiés ici avant l'ouverture du premier dossier." },
      { en: "Creators who share our records use only records an editor has signed, show the record number and the date of the result, update their post when the record changes, and take no money from a company they cover. Witnesses who give us video or testimony are asked for consent and named if they agree. We do not pay for testimony; we verify where and when their material was recorded.", fr: "Les créateurs qui relaient nos dossiers n'utilisent que des dossiers signés, affichent le numéro du dossier et la date du résultat, mettent leur publication à jour quand le dossier change et n'acceptent aucun argent d'une entreprise qu'ils couvrent. Les témoins qui nous confient une vidéo ou un témoignage donnent leur consentement et sont nommés s'ils le souhaitent. Nous ne payons pas pour un témoignage; nous vérifions où et quand leur document a été enregistré." },
    ],
  },
  {
    id: "test",
    h: { en: "The test comes first", fr: "La vérification d'abord" },
    p: [
      { en: "Every claim is split into four parts, each tested on its own: what happened, how many, when, and the stated cause. “Jobs were cut” and “AI caused the cuts” are different claims, and the record can say one is supported while the evidence for the other is not enough.", fr: "Chaque affirmation est découpée en quatre parties vérifiées séparément : ce qui s'est passé, combien, quand et la cause invoquée. « Des postes ont été supprimés » et « l'IA en est la cause » sont deux affirmations différentes; le dossier peut établir l'une tout en constatant que les éléments manquent pour l'autre." },
      { en: "When a record opens, before any result, we write down what will be measured, the starting value, the scope, which evidence will count, and which documents we expect and by when. If the test has to change, the change is recorded with its reason; the first version stays visible.", fr: "À l'ouverture du dossier, avant tout résultat, nous écrivons ce qui sera mesuré, le point de départ, la portée, les éléments de preuve retenus, et les documents attendus avec leur date. Si la vérification doit changer, le changement est consigné avec sa raison; la première version reste visible." },
    ],
  },
];

export const PROTOCOL_AFTER: Rule[] = [
  {
    id: "reply",
    h: { en: "Right of reply and archiving", fr: "Droit de réponse et archivage" },
    p: [
      { en: "Before any verdict, the company or person is sent written questions and given five business days to answer, ending at 5 p.m. Ottawa time. Weekends and Canadian federal and Ontario statutory holidays do not count. A shorter window is used only when a written reason is published on the record, and is never under 48 hours.", fr: "Avant tout verdict, l'entreprise ou la personne reçoit des questions écrites et dispose de cinq jours ouvrables pour répondre, jusqu'à 17 h, heure d'Ottawa. Les fins de semaine et les jours fériés fédéraux et ontariens ne comptent pas. Un délai plus court n'est utilisé que si sa raison est publiée dans le dossier, et n'est jamais inférieur à 48 heures." },
      { en: "If we raise a new substantive point, the company gets more time, and the extension is recorded with its reason. The record shows whether a reply was received, the company declined to comment, or nothing arrived by the deadline. Silence is not evidence, and the length of a reply does not decide the result. If the company later corrects or withdraws its statement, that is recorded separately from our result.", fr: "Si nous soulevons un nouveau point de fond, l'entreprise obtient un délai supplémentaire, consigné avec sa raison. Le dossier indique si une réponse a été reçue, si l'entreprise a refusé de commenter ou si rien n'est arrivé à l'échéance. Le silence n'est pas une preuve, et la longueur d'une réponse ne décide pas du résultat. Si l'entreprise corrige ou retire ensuite sa déclaration, cela est consigné à part de notre résultat." },
      { en: "Every claim is saved with an archived copy (for example on the Wayback Machine), so the record holds even if the original page changes or disappears.", fr: "Chaque affirmation est conservée avec une copie archivée (par exemple sur la Wayback Machine), pour que le dossier tienne même si la page d'origine change ou disparaît." },
    ],
  },
  {
    id: "reopen",
    h: { en: "Reopening", fr: "Réouverture" },
    p: [
      { en: "Every record comes back to the desk on each document date in its test, and 3 and 6 months after it opened. At 6 months the editor decides whether to continue or close active follow-up. No verdict is forced: “No conclusion yet” can stay, with its reason, and the record reopens when new evidence arrives.", fr: "Chaque dossier revient sur la table à chaque date de document prévue dans sa vérification, ainsi que 3 et 6 mois après son ouverture. À 6 mois, le responsable décide de poursuivre ou de clore le suivi actif. Aucun verdict n'est forcé : « Aucune conclusion à ce stade » peut rester, avec sa raison, et le dossier se rouvre si de nouveaux éléments apparaissent." },
      { en: "A new result is added to the history; the old one stays visible.", fr: "Un nouveau résultat s'ajoute à l'historique; l'ancien reste visible." },
    ],
  },
  {
    id: "record-corrections",
    h: { en: "Corrections, updates and removals", fr: "Corrections, mises à jour et retraits" },
    p: [
      { en: "A change to a record is labelled as a correction (we got something wrong), an update (something new happened) or a clarification (we said it unclearly). Each is dated and signed; a correction also says how the error happened.", fr: "Toute modification d'un dossier est indiquée comme une correction (nous nous sommes trompés), une mise à jour (un fait nouveau) ou une précision (nous nous sommes mal exprimés). Chacune est datée et signée; une correction indique aussi l'origine de l'erreur." },
      { en: "If we must remove material to protect a source or someone's personal information, or on legal advice, we do not republish it, and the record says what kind of material was removed, when and why.", fr: "Si nous devons retirer un contenu pour protéger une source ou des renseignements personnels, ou sur avis juridique, nous ne le republions pas, et le dossier indique quel type de contenu a été retiré, quand et pourquoi." },
    ],
  },
  {
    id: "conflicts",
    h: { en: "Money and conflicts of interest", fr: "Argent et conflits d'intérêts" },
    p: [
      { en: "Forbidden: money, shares or paid advice from any company whose statements are in the ledger, for the desk and everyone who signs or reads a result.", fr: "Interdit : argent, actions ou conseil rémunéré de toute entreprise dont les déclarations figurent au registre, pour le pupitre et toute personne qui signe ou relit un résultat." },
      { en: "Disclosed, with the person stepping away from the record, whatever the amount: any other tie to a company or person on a record, such as a past job, a family member, a grant or a partnership.", fr: "Déclaré, la personne se retirant du dossier, quel que soit le montant : tout autre lien avec une entreprise ou une personne visée par un dossier, comme un ancien emploi, un proche, une subvention ou un partenariat." },
      { en: "Every funder that gives CAD 1,000 or more in a year is listed by name on our ownership and funding page.", fr: "Tout bailleur de fonds qui verse 1 000 $ CA ou plus par année est nommé sur notre page propriété et financement." },
    ],
  },
  {
    id: "proposals",
    h: { en: "How statements are chosen", fr: "Comment les déclarations sont choisies" },
    p: [
      { en: "Readers can propose a statement through our private tips channel. We do not publish who proposed it; we publish an anonymised summary of proposals and why each was opened or not.", fr: "Les lecteurs peuvent proposer une déclaration par notre canal de signalement confidentiel. Nous ne publions pas l'identité de la personne; nous publions un résumé anonymisé des propositions et la raison pour laquelle chacune a été ouverte ou non." },
      { en: "The desk works in seasons of 10 weeks, with at most 10 active records at once. Statements screened and records opened are counted separately, and we publish both numbers with how many were watched, so readers can see what was left out. A new beat opens only when at least 10 eligible candidates are waiting.", fr: "Le pupitre travaille par saisons de 10 semaines, avec au plus 10 dossiers actifs à la fois. Les déclarations examinées et les dossiers ouverts sont comptés séparément, et nous publions ces deux nombres avec le nombre de déclarations suivies, pour que les lecteurs voient ce qui a été écarté. Un nouveau thème n'ouvre que lorsqu'au moins 10 candidats admissibles attendent." },
      { en: "For the first 20 records, two editors classify each one without seeing the other's result, and we publish how often they disagreed.", fr: "Pour les 20 premiers dossiers, deux responsables classent chacun sans voir le résultat de l'autre, et nous publions la fréquence de leurs désaccords." },
    ],
  },
  {
    id: "changes",
    h: { en: "Changes to this protocol", fr: "Modifications du protocole" },
    p: [
      { en: "Clarification, 15 December 2026. This page said that we do not re-publish other outlets' AI news and that newsroom summaries were being phased out. Neither matched what we publish: automated, labelled summaries of other outlets' reporting run every day beside the ledger. Both sentences now say so. The same day we removed the promise to pay witnesses: we do not pay for testimony. The Open Desk manifesto was published the same day.", fr: "Précision, 15 décembre 2026. Cette page disait que nous ne republions pas l'actualité IA des autres médias et que les résumés de la rédaction étaient en voie d'être remplacés. Ni l'un ni l'autre ne correspondait à ce que nous publions : des résumés automatisés et étiquetés de reportages d'autres médias paraissent chaque jour à côté du registre. Les deux phrases le disent maintenant. Le même jour, nous avons retiré la promesse de rémunérer les témoins : nous ne payons pas pour un témoignage. Le manifeste Open Desk a été publié le même jour." },
      { en: "v1.0, 8 November 2026. The evidence result, the stage of the review and the right of reply are kept apart; readers see the result as the stamp and the other two as small lines under it. Every verdict now needs a second reader (EFCSN Code §2.J). The reply window is five business days instead of 48 hours. Each record has a test written in advance and four parts tested separately. The 6-month return decides whether to continue or close follow-up, without forcing a verdict. Corrections are typed and signed; removals are recorded. New rules on conflicts of interest, how statements are chosen, and a reader editor. The labels were reworded (“Attributed only” is now “Recorded, not yet tested”; “Unresolved” is now “No conclusion yet”), and structured data no longer gives results a number.", fr: "v1.0, 8 novembre 2026. Le résultat, l'étape de l'examen et le droit de réponse sont désormais distincts; le résultat est affiché comme tampon, les deux autres en petites lignes dessous. Tout verdict exige maintenant une deuxième lecture (Code EFCSN §2.J). Le délai de réponse passe de 48 heures à cinq jours ouvrables. Chaque dossier comporte une vérification écrite à l'avance et quatre parties vérifiées séparément. Le retour à 6 mois décide de poursuivre ou de clore le suivi, sans forcer de verdict. Les corrections sont typées et signées; les retraits sont consignés. Nouvelles règles sur les conflits d'intérêts, le choix des déclarations et le médiateur. Les libellés ont été reformulés (« Attribuée seulement » devient « Déclaration consignée »; « Non résolue » devient « Aucune conclusion à ce stade »), et les données structurées n'attribuent plus de note chiffrée." },
      { en: "v0.9, 6 November 2026. First public version: five statuses, a 48-hour reply window, a second reader for “Refuted”, reopening at 3 and 6 months.", fr: "v0.9, 6 novembre 2026. Première version publique : cinq statuts, délai de réponse de 48 heures, deuxième lecture pour « Réfutée », réouverture à 3 et 6 mois." },
      { en: "Records keep the protocol version they were opened under.", fr: "Les dossiers conservent la version du protocole sous laquelle ils ont été ouverts." },
    ],
  },
];

/** The paper's everyday rules, outside the ledger. */
export const RULES: Rule[] = [
  {
    h: { en: "Editorial leadership", fr: "Direction éditoriale" },
    p: [{ en: `Founder and editor ${SITE.editor.name} sets the editorial direction and is responsible for the publication's work and corrections. AI Broadsheet is published by ${SITE.publisher.name} in ${SITE.publisher.city} and brings together journalism, filmmaking and new forms of storytelling, with a focus on how AI affects people.`, fr: `Le fondateur et responsable éditorial ${SITE.editor.name} définit la ligne éditoriale et répond du travail de la publication et des corrections. Publié par ${SITE.publisher.name} à ${SITE.publisher.city}, AI Broadsheet associe journalisme, cinéma et nouvelles formes de récit pour explorer les effets de l'IA sur les personnes.` }],
  },
  {
    h: { en: "Accuracy and attribution", fr: "Exactitude et attribution" },
    p: [{ en: "We distinguish facts, attributed claims and opinion. Reporting should support what we publish; uncertainty is acknowledged, and material from other publishers is credited where it appears.", fr: "Nous distinguons les faits, les déclarations attribuées et l'opinion. Les informations publiées doivent être étayées; les incertitudes sont reconnues et les contenus d'autres éditeurs sont crédités là où ils apparaissent." }],
  },
  {
    id: "ai-desk",
    h: { en: "AI and editorial responsibility", fr: "IA et responsabilité éditoriale" },
    p: [{ en: "AI supports parts of our research, writing, translation and creative production. AI-assisted work is identified with a label that links to How we use AI, the first chapter of this page, which explains each label and the human role behind it. Editorial direction and accountability remain human; AI output can contain errors, which readers can report for correction.", fr: "L'IA soutient certaines étapes de recherche, de rédaction, de traduction et de création. Les contenus réalisés avec son aide portent une étiquette, expliquée dans Comment nous utilisons l'IA, le premier chapitre de cette page, avec le rôle humain qui l'accompagne. La direction et la responsabilité éditoriales restent humaines; les productions de l'IA peuvent contenir des erreurs, que les lecteurs peuvent signaler pour correction." }],
  },
  {
    id: "newsroom",
    alias: "dispatches",
    h: { en: "Newsroom summaries", fr: "Résumés de la rédaction" },
    p: [
      { en: "Newsroom summaries are AI-assisted summaries of reporting by other outlets, or of an organization's own announcement. The reporting belongs to those outlets: every summary names them, links to their originals and is labelled as a summary written with AI. Automated checks compare names, numbers and quotations with the sources; they do not replace human verification.", fr: "Les résumés de la rédaction sont des résumés, rédigés avec l'aide de l'IA, de reportages d'autres médias ou de l'annonce d'une organisation. Le reportage appartient à ces médias : chaque résumé les nomme, renvoie à leurs originaux et est identifié comme un résumé rédigé avec l'IA. Des contrôles automatiques comparent les noms, les chiffres et les citations aux sources; ils ne remplacent pas la vérification humaine." },
      { en: "Summaries are not ledger records and never carry an evidence status. They are a second, separate track: automated daily coverage, labelled as such, next to the ledger and never in its place.", fr: "Les résumés ne sont pas des dossiers du registre et ne portent jamais de statut de preuve. Ils forment une deuxième voie, distincte : une couverture quotidienne automatisée, étiquetée comme telle, à côté du registre et jamais à sa place." },
      { en: "We call something our own only when we made it: the editor's columns, interviews, videos and immersive projects. Summaries remain the publication's responsibility, and errors in them are corrected like any other.", fr: "Nous ne disons « notre » que pour ce que nous avons fait nous-mêmes : les chroniques de l'éditeur, les entretiens, les vidéos et les projets immersifs. Les résumés restent sous la responsabilité de la publication, et leurs erreurs sont corrigées comme les autres." },
    ],
  },
  {
    h: { en: "Visual and immersive storytelling", fr: "Récits visuels et immersifs" },
    p: [{ en: "We explore short documentaries, visual explainers and immersive journalism. Reconstructions and synthetic media are identified so audiences can understand what they are seeing and hearing.", fr: "Nous explorons les courts documentaires, les explications visuelles et le journalisme immersif. Les reconstitutions et les médias synthétiques sont identifiés pour que le public comprenne ce qu'il voit et entend." }],
  },
  {
    h: { en: "Opinion", fr: "Opinion" },
    p: [{ en: "Opinion is labelled and presented under the author's name, separately from news coverage.", fr: "L'opinion est identifiée et présentée sous le nom de son auteur, séparément de l'actualité." }],
  },
  {
    h: { en: "Editorial independence", fr: "Indépendance éditoriale" },
    p: [{ en: "Advertisers and sponsors do not choose or change our coverage. Advertising and sponsored material must be clearly identified.", fr: "Les annonceurs et commanditaires ne choisissent ni ne modifient notre couverture. Les publicités et les contenus commandités doivent être clairement identifiés." }],
  },
  {
    h: { en: "Corrections", fr: "Corrections" },
    p: [{ en: "Readers can report errors through the story-page link or contact the editor. We correct errors in our own work and record corrections on the corrections page.", fr: "Les lecteurs peuvent signaler une erreur depuis la page d'un article ou contacter l'éditeur. Nous corrigeons les erreurs dans nos propres contenus et consignons les corrections sur la page dédiée." }],
  },
];
