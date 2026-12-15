import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Eye } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { Breadcrumbs } from "@/components/Trust";
import { useLocale } from "@/lib/locale-context";
import type { Bi } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import { LEDGER, STATUS_LABEL, currentStatus, isVerdict } from "@/lib/ledger";
import { seoHead, absUrl, publisherRef } from "@/lib/seo";

/**
 * The Open Desk manifesto, v1.0 (December 2026). Twelve theses, each with a "how to catch us"
 * line. Every thesis restates a rule that is already in the protocol on /standards: nothing here
 * promises more than the protocol does. The "where we stand" band counts the ledger at build time,
 * so the page cannot claim records that do not exist.
 */
const VERSION = "1.0";
const DATED: Bi = { en: "December 2026", fr: "décembre 2026" };

export const Route = createFileRoute("/manifesto")({
  head: ({ match }) =>
    seoHead(match, {
      title: { en: `The Open Desk manifesto — ${SITE.name}`, fr: `Le manifeste Open Desk — ${SITE.name}` },
      description: {
        en: "Twelve theses for journalism you can check instead of believe. Each one says how to catch us breaking it. Where we stand today, and what we owe to others.",
        fr: "Douze thèses pour un journalisme à vérifier plutôt qu'à croire. Chacune dit comment nous prendre en défaut. Où nous en sommes, et ce que nous devons à d'autres.",
      },
      breadcrumbs: [
        { name: { en: "Open Desk Journalism", fr: "Journalisme Open Desk" }, path: "/open-desk" },
        { name: { en: "Manifesto", fr: "Manifeste" }, path: "/manifesto" },
      ],
      jsonLd: (l, url) => [
        {
          "@context": "https://schema.org",
          "@type": "Article",
          url,
          headline: l === "fr" ? "Le manifeste Open Desk" : "The Open Desk manifesto",
          inLanguage: l === "fr" ? "fr-CA" : "en-CA",
          version: VERSION,
          author: { "@type": "Person", name: SITE.editor.name },
          publisher: publisherRef,
          publishingPrinciples: absUrl("/standards", l),
        },
      ],
    }),
  component: Manifesto,
});

const THESES: { h: Bi; p: Bi; check: Bi }[] = [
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

const NOT: { h: Bi; p: Bi }[] = [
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

const NEXT: { h: Bi; p: Bi }[] = [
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

function Manifesto() {
  const { locale, pick } = useLocale();
  const fr = locale === "fr";
  const opened = LEDGER.length;
  const verdicts = LEDGER.filter((r) => isVerdict(currentStatus(r))).length;
  const stats: { n: string; h: Bi }[] = [
    { n: `v${SITE.openDesk.protocolVersion}`, h: { en: "protocol, public with its change log", fr: "protocole, public avec son journal des modifications" } },
    { n: String(opened), h: { en: opened === 1 ? "record opened" : "records opened", fr: opened === 1 ? "dossier ouvert" : "dossiers ouverts" } },
    { n: String(verdicts), h: { en: verdicts === 1 ? "verdict signed" : "verdicts signed", fr: verdicts === 1 ? "verdict signé" : "verdicts signés" } },
  ];
  return (
    <PageShell>
      <div className="container-mw pt-6">
        <Breadcrumbs items={[{ label: fr ? "Journalisme Open Desk" : "Open Desk Journalism", to: "/open-desk" }, { label: fr ? "Manifeste" : "Manifesto" }]} />
      </div>

      <header className="container-mw max-w-[1100px] mt-6 pb-10 border-b border-line">
        <p className="kicker">{fr ? `Le manifeste Open Desk · v${VERSION} · ${DATED.fr}` : `The Open Desk manifesto · v${VERSION} · ${DATED.en}`}</p>
        <h1 className="hl text-[2.9rem] sm:text-[4.6rem] leading-[0.98] mt-3">
          {fr ? <>Ne nous croyez pas sur parole. <span className="marker" data-reveal="">Vérifiez.</span></> : <>Don't believe us. <span className="marker" data-reveal="">Check us.</span></>}
        </h1>
        <p className="font-serif text-[1.3rem] leading-relaxed text-ink/80 mt-6 max-w-[60ch]">
          {fr
            ? "Longtemps, le nom d'un journal a tenu lieu de preuve. Puis les machines ont appris à écrire comme une rédaction, et une phrase assurée a cessé de prouver quoi que ce soit. Notre réponse n'est pas une promesse plus forte. C'est un dossier que chacun peut examiner."
            : "For a long time, a newsroom's name stood in for proof. Then machines learned to write like a newsroom, and a confident sentence stopped being evidence of anything. Our answer is not a louder promise. It is a record anyone can inspect."}
        </p>
      </header>

      <div className="container-mw max-w-[1100px]">
        <section className="mt-12 grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)] rise" data-reveal="" aria-labelledby="why-now">
          <h2 id="why-now" className="hl text-[1.9rem] leading-tight">{fr ? "Pourquoi maintenant" : "Why now"}</h2>
          <div className="font-serif text-[1.12rem] leading-relaxed grid gap-4 max-w-[62ch]">
            <p>{fr
              ? "Nous couvrons l'intelligence artificielle, une industrie qui vit d'annonces : ce qu'un modèle sait faire, combien d'emplois il a remplacés, combien de temps il fait gagner. Ces phrases déplacent de l'argent, des carrières et des lois bien avant que quiconque les vérifie. Beaucoup ne sont jamais vérifiées."
              : "We cover artificial intelligence, an industry that runs on announcements: what a model can do, how many jobs it replaced, how much time it saves. Those sentences move money, careers and laws long before anyone tests them. Many are never tested at all."}</p>
            <p>{fr
              ? "Le journalisme Open Desk est notre façon de les vérifier en public. Une affirmation, un dossier numéroté, une vérification écrite avant de connaître la réponse, et une date à laquelle nous revenons."
              : "Open Desk Journalism is our way of testing them in public. One claim, one numbered record, one test written before the answer is known, and a date on which we come back."}</p>
            <p className="font-sans text-[1rem]">{fr
              ? "Voici douze thèses. Chacune se termine par une ligne qui dit comment nous prendre en défaut. Une thèse impossible à vérifier n'a pas sa place ici."
              : "Here are twelve theses. Each ends with a line that says how to catch us breaking it. A thesis that cannot be checked does not belong here."}</p>
          </div>
        </section>

        <section className="mt-14" aria-labelledby="theses">
          <h2 id="theses" className="sr-only">{fr ? "Les douze thèses" : "The twelve theses"}</h2>
          <ol className="grid gap-x-10 gap-y-10 md:grid-cols-2 list-none p-0 m-0">
            {THESES.map((t, n) => (
              <li key={t.h.en} id={`t${n + 1}`} className="rise scroll-mt-24 border-t-2 border-ink pt-4 flex flex-col" data-reveal="" style={{ "--delay": `${(n % 2) * 90}ms` } as React.CSSProperties}>
                <span className="hl text-[2.6rem] leading-none text-brass-ink tabular-nums" aria-hidden="true">{String(n + 1).padStart(2, "0")}</span>
                <h3 className="hl text-[1.55rem] leading-tight mt-2"><span className="sr-only">{n + 1}. </span>{pick(t.h)}</h3>
                <p className="mt-2 text-[1.02rem] leading-relaxed text-ink/85">{pick(t.p)}</p>
                <p className="mt-auto pt-4">
                  <span className="flex gap-2.5 items-start bg-surface border border-line border-l-4 border-l-brass px-3.5 py-2.5 text-[0.95rem] leading-snug">
                    <Eye className="h-4 w-4 mt-0.5 shrink-0 text-lake" aria-hidden="true" />
                    <span><strong>{fr ? "Pour nous prendre en défaut : " : "Catch us: "}</strong>{pick(t.check)}</span>
                  </span>
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-16 bg-night text-white -mx-4 sm:mx-0 px-5 sm:px-8 py-10" aria-labelledby="today">
          <h2 id="today" className="hl text-[1.9rem] leading-tight text-white">{fr ? "Où nous en sommes aujourd'hui" : "Where we stand today"}</h2>
          <ul className="mt-7 grid gap-8 sm:grid-cols-3 list-none p-0">
            {stats.map((s) => (
              <li key={s.h.en} className="border-t border-white/25 pt-3">
                <p className="hl text-[3rem] leading-none text-brass tabular-nums">{s.n}</p>
                <p className="mt-2 text-[0.95rem] text-white/80 leading-snug">{pick(s.h)}</p>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-[1.02rem] leading-relaxed text-white/85 max-w-[66ch]">
            {opened === 0
              ? (fr
                ? "Le protocole est public. Le registre est vide. Nous n'avons qu'un seul responsable éditorial, et la thèse 7 signifie qu'aucun verdict ne sera signé tant qu'un deuxième lecteur ne sera pas nommé. Tant qu'il n'y a pas de dossiers, lisez ce manifeste comme une promesse que vous pouvez nous opposer, pas comme la preuve que la méthode fonctionne."
                : "The protocol is public. The ledger is empty. We are one editor, and thesis 7 means no verdict will be signed until a second reader is named. Until there are records, read this manifesto as a promise you can hold against us, not as proof that the method works.")
              : (fr
                ? "Ces chiffres sont comptés à partir du registre lui-même, à chaque mise en ligne du site. Un petit nombre de dossiers ne prouve pas encore une méthode : jugez-nous sur les suivis à trois et six mois."
                : "These numbers are counted from the ledger itself each time the site is published. A handful of records does not yet prove a method: judge us on the returns at three and six months.")}
          </p>
        </section>

        <section className="mt-16 grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]" aria-labelledby="not">
          <h2 id="not" className="hl text-[1.9rem] leading-tight">{fr ? "Ce que ce n'est pas" : "What this is not"}</h2>
          <ul className="grid gap-4 list-none p-0 m-0 max-w-[64ch]">
            {NOT.map((x) => (
              <li key={x.h.en} className="text-[1.02rem] leading-relaxed"><strong>{pick(x.h)}</strong> {pick(x.p)}</li>
            ))}
          </ul>
        </section>

        <section className="mt-16 grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)] rise" data-reveal="" aria-labelledby="owe">
          <h2 id="owe" className="hl text-[1.9rem] leading-tight">{fr ? "Ce que nous devons à d'autres" : "What we owe to others"}</h2>
          <div className="font-serif text-[1.12rem] leading-relaxed grid gap-4 max-w-[62ch]">
            <p>{fr
              ? "Aucune des pièces n'est de nous. Des vérificateurs de faits, nous avons appris à évaluer une affirmation et à publier la méthode. The Markup et ProPublica ont montré leur travail. Le Guardian a commencé à publier sa liste de sujets pour ses lecteurs en 2011. De Correspondent a dit à ses membres comment son argent était dépensé et d'où parlaient ses auteurs. Le préenregistrement des études nous a donné l'idée d'écrire un test avant de le mener, et le logiciel, le journal des modifications."
              : "None of the parts is ours. From fact-checkers we learned to rate a claim and to publish the method. The Markup and ProPublica showed their work. The Guardian began publishing its news list to readers in 2011. De Correspondent told its members how its money was spent and where its writers were coming from. Research preregistration gave us the idea of writing a test down before running it, and software gave us the change log."}</p>
            <p>{fr
              ? "Plusieurs de ces expériences d'ouverture n'ont pas duré. Nous en tirons une règle : peu de dossiers, suivis jusqu'au bout."
              : "Several of those experiments in openness did not last. We take one rule from that: few records, each one followed to the end."}</p>
            <p>{fr
              ? "Ce que nous ajoutons, c'est l'assemblage : un seul dossier numéroté qui porte la vérification écrite d'avance, le droit de réponse, le résultat signé et la date de notre retour. Cela reste à prouver, dossier après dossier."
              : "What we add is the joining: one numbered record that carries the test written in advance, the right of reply, the signed result and the date we come back. That still has to be proved, one record at a time."}</p>
          </div>
        </section>

        <section className="mt-16" aria-labelledby="next">
          <div className="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
            <div>
              <h2 id="next" className="hl text-[1.9rem] leading-tight">{fr ? "Où cela mène" : "Where this goes"}</h2>
              <p className="mt-2 text-muted-ink">{fr ? "Presque rien de ceci n'existe encore. C'est ce que nous voulons construire, à découvert, et de préférence avec d'autres." : "Almost none of this exists yet. It is what we want to build, in the open, and preferably with others."}</p>
            </div>
            <ol className="grid gap-5 sm:grid-cols-2 list-none p-0 m-0">
              {NEXT.map((x, n) => (
                <li key={x.h.en} className="rise bg-surface border border-line p-5" data-reveal="" style={{ "--delay": `${(n % 2) * 80}ms` } as React.CSSProperties}>
                  <h3 className="font-bold text-[1.08rem] leading-snug">{pick(x.h)}</h3>
                  <p className="mt-1.5 text-[0.95rem] text-muted-ink leading-relaxed">{pick(x.p)}</p>
                </li>
              ))}
              <li className="rise bg-surface border border-line p-5" data-reveal="">
                <h3 className="font-bold text-[1.08rem] leading-snug">{fr ? "Des dossiers en classe" : "Records in the classroom"}</h3>
                <p className="mt-1.5 text-[0.95rem] text-muted-ink leading-relaxed">
                  {fr ? "Celle-ci a déjà commencé : notre jeu " : "This one has started: our game "}
                  <Link to="/labs/young/$activity" params={{ activity: "claim-check" }} className="text-lake font-semibold hover:underline">Claim check</Link>
                  {fr ? " apprend aux élèves les trois questions du registre. Qui le dit? Quelle est la preuve? Quand pourra-t-on vérifier de nouveau?" : " teaches pupils the ledger's three questions. Who says it? What is the evidence? When can we check again?"}
                </p>
              </li>
            </ol>
          </div>
        </section>

        <section className="mt-16 grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]" aria-labelledby="made">
          <h2 id="made" className="hl text-[1.9rem] leading-tight">{fr ? "Comment ce texte a été écrit" : "How this text was written"}</h2>
          <div className="grid gap-4 text-[1.02rem] leading-relaxed max-w-[64ch]">
            <p>{fr
              ? "Le responsable éditorial a exposé ce qu'est Open Desk et où la méthode est fragile. Trois systèmes d'IA, Claude, Codex et Gemini, ont reçu séparément la même consigne : attaquer la méthode, chercher qui l'avait fait avant nous et proposer des thèses. Ils ne nous ont pas ménagés. Les thèses 6 et 10 viennent de leurs critiques. L'un d'eux a aussi trouvé, dans nos normes, une phrase qui ne correspondait plus à ce que nous publions; nous l'avons corrigée et consignée dans le journal des modifications."
              : "The editor set out what Open Desk is and where the method is weak. Three AI systems, Claude, Codex and Gemini, were given the same brief separately: attack the method, look for who did it before us, and propose theses. They did not go easy on us. Theses 6 and 10 come from their criticism. One of them also found a sentence in our standards that no longer matched what we publish; we corrected it and logged the change."}</p>
            <p>{fr
              ? "Le responsable éditorial a choisi, révisé et signé. Selon la thèse 5, les machines ne signent pas."
              : "The editor chose, cut and signed. Under thesis 5, the machines do not sign."}</p>
            <p className="mt-2 border-t-2 border-ink pt-4">
              <strong>{SITE.editor.name}</strong>, {SITE.editor.role[locale].toLowerCase()}<br />
              <span className="text-muted-ink">{fr ? `Ottawa, ${DATED.fr}. Version ${VERSION}. Toute modification de ce texte sera datée ici.` : `Ottawa, ${DATED.en}. Version ${VERSION}. Any change to this text will be dated here.`}</span>
            </p>
          </div>
        </section>

        <section className="mt-16 border-t-2 border-ink pt-6" aria-labelledby="go">
          <h2 id="go" className="hl text-[1.9rem] leading-tight">{fr ? "Tenez-nous-y" : "Hold us to it"}</h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 list-none p-0">
            {[
              { to: "/standards", h: { en: "Read the protocol", fr: "Lire le protocole" }, p: { en: `The rules behind every thesis, v${SITE.openDesk.protocolVersion}, with the change log.`, fr: `Les règles derrière chaque thèse, v${SITE.openDesk.protocolVersion}, avec le journal des modifications.` } },
              { to: "/open-desk", h: { en: "See the desk at work", fr: "Voir le pupitre en action" }, p: { en: "A claim, step by step, from statement to signed result.", fr: "Une affirmation, étape par étape, de la déclaration au résultat signé." } },
              { to: "/ledger", h: { en: "Open the ledger", fr: "Ouvrir le registre" }, p: { en: "Every record, its result and its history.", fr: "Chaque dossier, son résultat et son historique." } },
              { to: "/corrections", h: { en: "Tell us where we broke it", fr: "Dites-nous où nous avons failli" }, p: { en: "Bring a thesis number and what you found. We answer with reasons.", fr: "Donnez le numéro de la thèse et ce que vous avez constaté. Nous répondons, raisons à l'appui." } },
            ].map((x) => (
              <li key={x.to}>
                <Link to={x.to as never} className="lift group block h-full bg-surface border border-line p-5">
                  <span className="font-bold text-[1.05rem] group-hover:underline inline-flex items-center gap-1">{pick(x.h)} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" /></span>
                  <span className="block mt-1.5 text-[0.93rem] text-muted-ink">{pick(x.p)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </PageShell>
  );
}
