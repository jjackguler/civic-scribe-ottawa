/** How we use AI, on /standards#ai: the labels, what we never do, who answers for it. Words: src/lib/about/ai-use.ts. */
import { Link } from "@tanstack/react-router";
import { AiBadge } from "@/components/Trust";
import { LABELS, NEVER, QA } from "@/lib/about/ai-use";
import { useLocale } from "@/lib/locale-context";
import { SITE } from "@/lib/site";

export function AiUse() {
  const { locale, pick } = useLocale(), fr = locale === "fr";
  return (
    <>
      <p className="ab-d">{fr
        ? "Nous couvrons l'IA et nous l'utilisons. Les deux exigent la même chose : dire clairement où elle intervient, garder une personne responsable, et corriger nos erreurs au grand jour."
        : "We cover AI, and we use it. Both call for the same things: say plainly where it helps, keep a person accountable, and fix our mistakes in the open."}</p>
      <section id="labels" className="ab-s">
        <h3>{fr ? "Les étiquettes que vous verrez" : "The labels you will see"}</h3>
        <p className="ab-n">{fr ? "Chaque élément produit avec l'aide de l'IA porte l'une de ces étiquettes." : "Everything made with AI assistance carries one of these labels."}</p>
        <ul className="ab-g">
          {LABELS.map(l => (
            <li key={l.badge}>
              <AiBadge kind={l.badge} />
              <h4>{pick(l.where)}</h4>
              <p>{pick(l.means)}</p>
              <p className="ab-n"><strong>{fr ? "Le rôle humain : " : "The human role: "}</strong>{pick(l.human)}</p>
            </li>
          ))}
        </ul>
        <p className="ab-n">{fr
          ? "Sans étiquette IA : les titres des autres éditeurs (affichés tels quels, avec un lien), nos guides et le mot de la rédaction, signés. Les vidéos explicatives indiquent sur leur page si la voix est produite par l'IA."
          : "No AI label: other publishers' headlines (shown as published, with a link), and our signed guides and editor's columns. Explainer videos say on their own page when the voice is AI-generated."}</p>
      </section>
      <section id="never" className="ab-s">
        <h3>{fr ? "Ce que nous ne faisons jamais" : "What we never do"}</h3>
        <ul className="ab-2">{NEVER.map(n => <li key={n.en}>{pick(n)}</li>)}</ul>
      </section>
      <section className="ab-r">
        <h3>{fr ? "Une personne reste responsable" : "A person stays accountable"}</h3>
        <div>
          <p>{fr
            ? `${SITE.editor.name} fixe la ligne éditoriale et les règles que suivent nos outils, et répond de tout ce que nous publions. Les textes « De notre pupitre » ne paraissent qu'après l'approbation d'un responsable éditorial, nommé sur la page.`
            : `${SITE.editor.name} sets the editorial direction and the rules our tools follow, and is accountable for everything we publish. “From our desk” pieces appear only after an editor approves them, and the approver is named on the page.`}</p>
          <p>{fr
            ? "Les textes de notre pupitre sont réalisés dans Buildgena Studio, l'application de rédaction de GEN:A Labs. Notre site n'accepte un texte de Studio que s'il cite ses sources, porte la mention d'usage de l'IA et nomme la personne qui l'a approuvé."
            : "Our desk pieces are made in Buildgena Studio, GEN:A Labs' newsroom app. Our site only accepts a Studio piece that cites its sources, carries its AI disclosure and names the person who approved it."}{" "}
            <a href={SITE.studio.url} rel="noopener">{SITE.studio.name}</a></p>
          <p>{fr ? "Vous avez repéré une erreur? " : "Spotted a mistake? "}<Link to="/corrections" hash="report">{fr ? "Signalez-la" : "Report it"}</Link>{fr ? " : nous corrigeons publiquement." : ": we correct in public."}</p>
        </div>
      </section>
      <section id="qa" className="ab-s">
        <h3>{fr ? "Questions" : "Questions"}</h3>
        <dl className="ab-q">{QA.map(x => <div key={x.q.en}><dt>{pick(x.q)}</dt><dd>{pick(x.a)}</dd></div>)}</dl>
      </section>
    </>
  );
}
