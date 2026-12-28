/** The Open Desk manifesto, whole and unchanged (src/lib/about/manifesto.ts). It sits in a fold on /about; #t1 to #t12 open it at a thesis. */
import { Link } from "@tanstack/react-router";
import { Eye } from "lucide-react";
import { DATED, NEXT, NOT, THESES, VERSION } from "@/lib/about/manifesto";
import type { Bi } from "@/lib/i18n";
import { LEDGER, currentStatus, isVerdict } from "@/lib/ledger";
import { useLocale } from "@/lib/locale-context";
import { SITE } from "@/lib/site";

export function Manifesto() {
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
    <>
      <p className="ab-k">{fr ? `Le manifeste Open Desk · v${VERSION} · ${DATED.fr}` : `The Open Desk manifesto · v${VERSION} · ${DATED.en}`}</p>
      <p className="ab-l">{fr ? <>Ne nous croyez pas sur parole. Vérifiez.</> : <>Don’t believe us. Check us.</>}</p>
      <p className="ab-d">
        {fr
            ? "Longtemps, le nom d'un journal a tenu lieu de preuve. Puis les machines ont appris à écrire comme une rédaction, et une phrase assurée a cessé de prouver quoi que ce soit. Notre réponse n'est pas une promesse plus forte. C'est un dossier que chacun peut examiner."
            : "For a long time, a newsroom's name stood in for proof. Then machines learned to write like a newsroom, and a confident sentence stopped being evidence of anything. Our answer is not a louder promise. It is a record anyone can inspect."}
      </p>
      <section className="ab-s grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]" aria-labelledby="why-now">
        <h3 id="why-now">{fr ? "Pourquoi maintenant" : "Why now"}</h3>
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

      <section className="ab-s" aria-labelledby="theses">
        <h3 id="theses" className="sr-only">{fr ? "Les douze thèses" : "The twelve theses"}</h3>
        <ol className="grid gap-x-10 gap-y-10 md:grid-cols-2 list-none p-0 m-0">
          {THESES.map((t, n) => (
            <li key={t.h.en} id={`t${n + 1}`} className="scroll-mt-24 border-t-2 border-ink pt-4 flex flex-col">
              <span className="hl text-[2.6rem] leading-none text-brass-ink tabular-nums" aria-hidden="true">{String(n + 1).padStart(2, "0")}</span>
              <h4><span className="sr-only">{n + 1}. </span>{pick(t.h)}</h4>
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

      <section className="ab-s bg-night text-white px-5 sm:px-8 py-10" aria-labelledby="today">
        <h3 id="today">{fr ? "Où nous en sommes aujourd'hui" : "Where we stand today"}</h3>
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

      <section className="ab-s grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]" aria-labelledby="not">
        <h3 id="not">{fr ? "Ce que ce n'est pas" : "What this is not"}</h3>
        <ul className="grid gap-4 list-none p-0 m-0 max-w-[64ch]">
          {NOT.map((x) => (
            <li key={x.h.en} className="text-[1.02rem] leading-relaxed"><strong>{pick(x.h)}</strong> {pick(x.p)}</li>
          ))}
        </ul>
      </section>

      <section className="ab-s grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]" aria-labelledby="owe">
        <h3 id="owe">{fr ? "Ce que nous devons à d'autres" : "What we owe to others"}</h3>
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

      <section className="ab-s" aria-labelledby="next">
        <div className="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
          <div>
            <h3 id="next">{fr ? "Où cela mène" : "Where this goes"}</h3>
            <p className="mt-2 text-muted-ink">{fr ? "Presque rien de ceci n'existe encore. C'est ce que nous voulons construire, à découvert, et de préférence avec d'autres." : "Almost none of this exists yet. It is what we want to build, in the open, and preferably with others."}</p>
          </div>
          <ol className="grid gap-5 sm:grid-cols-2 list-none p-0 m-0">
            {NEXT.map((x, n) => (
              <li key={x.h.en} className="bg-surface border border-line p-5">
                <h4>{pick(x.h)}</h4>
                <p className="mt-1.5 text-[0.95rem] text-muted-ink leading-relaxed">{pick(x.p)}</p>
              </li>
            ))}
            <li className="bg-surface border border-line p-5">
              <h4>{fr ? "Des dossiers en classe" : "Records in the classroom"}</h4>
              <p className="mt-1.5 text-[0.95rem] text-muted-ink leading-relaxed">
                {fr ? "Celle-ci a déjà commencé : notre jeu " : "This one has started: our game "}
                <Link to="/labs/young/$activity" params={{ activity: "claim-check" }} className="text-lake font-semibold hover:underline">Claim check</Link>
                {fr ? " apprend aux élèves les trois questions du registre. Qui le dit? Quelle est la preuve? Quand pourra-t-on vérifier de nouveau?" : " teaches pupils the ledger's three questions. Who says it? What is the evidence? When can we check again?"}
              </p>
            </li>
          </ol>
        </div>
      </section>

      <section className="ab-s grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]" aria-labelledby="made">
        <h3 id="made">{fr ? "Comment ce texte a été écrit" : "How this text was written"}</h3>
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
      <p className="ab-s">
        <strong>{fr ? "Tenez-nous-y." : "Hold us to it."}</strong> {fr ? "Donnez le numéro de la thèse et ce que vous avez constaté. Nous répondons, raisons à l'appui." : "Bring a thesis number and what you found. We answer with reasons."}{" "}
        <Link to="/corrections">{fr ? "Dites-nous où nous avons failli" : "Tell us where we broke it"}</Link>
      </p>
    </>
  );
}
