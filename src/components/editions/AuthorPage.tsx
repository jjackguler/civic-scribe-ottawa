import { Link } from "@tanstack/react-router";
import { useId, useState } from "react";
import { CALL } from "@/lib/authors";
import { useLocale } from "@/lib/locale-context";
import { SITE } from "@/lib/site";

/** The invitation. The sheet on the left prints whatever title and name are typed; nothing leaves the browser. */
function Invitation() {
  const { locale, pick } = useLocale();
  const fr = locale === "fr";
  const id = useId();
  const [title, setTitle] = useState("");
  const [name, setName] = useState("");
  const to = SITE.email.editor;
  const subject = `${fr ? "Article pour la page de l'auteur" : "Article for the author's page"}${title.trim() ? `: ${title.trim()}` : ""}`;
  const body = fr
    ? `Titre : ${title}\nNom : ${name}\nUniversité : \nFinancement de la recherche : \nAide de l'IA à l'écriture : \n\nArticle ou lien : \n`
    : `Title: ${title}\nName: ${name}\nUniversity: \nWho paid for the research: \nDid AI help you write: \n\nArticle or link: \n`;
  return (
    <section className="au-call" id="write" aria-labelledby="au-call-h">
      <div className="w">
        <h1 id="au-call-h">{pick(CALL.head)}</h1>
        <div className="au-sheet" aria-hidden="true">
          <p><b>AI Broadsheet</b><span>{fr ? "La page de l'auteur" : "The author's page"}</span></p>
          <strong>{title.trim() || (fr ? "Votre titre ici" : "Your headline here")}</strong>
          <em>{fr ? "Par" : "By"} {name.trim() || (fr ? "votre nom" : "your name")}</em>
          <i /><i /><i />
        </div>
        <form className="au-try" onSubmit={e => e.preventDefault()}>
          <p>{fr ? "Essayez : la feuille imprime ce que vous tapez. Rien n'est envoyé." : "Try it: the sheet prints what you type. Nothing is sent."}</p>
          <label htmlFor={`${id}-t`}>{fr ? "Votre titre" : "Your headline"}</label>
          <input id={`${id}-t`} value={title} maxLength={90} onChange={e => setTitle(e.target.value)} autoComplete="off" />
          <label htmlFor={`${id}-n`}>{fr ? "Votre nom" : "Your name"}</label>
          <input id={`${id}-n`} value={name} maxLength={60} onChange={e => setName(e.target.value)} autoComplete="name" />
        </form>
        <div className="au-ask">
          <p>{pick(CALL.text)}</p>
          <p>{pick(CALL.critics)} <Link to="/how-we-use-ai">{fr ? "Comment nous utilisons l'IA" : "How we use AI"}</Link></p>
          <h2>{pick(CALL.sendHead)}</h2>
          <ol>{CALL.send.map(s => <li key={s.en}>{pick(s)}</li>)}</ol>
          <p>{pick(CALL.after)}</p>
          <p className="ed-row">
            <a className="ed-btn is-full" href={`mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`}>{fr ? "Envoyer par courriel" : "Email your article"}</a>
            <Link className="ed-btn" to="/tips">{fr ? "Proposer d'abord une idée" : "Pitch an idea first"}</Link>
          </p>
          <p className="au-mail">{fr ? "Ou écrivez à" : "Or write to"} <a href={`mailto:${to}`}>{to}</a></p>
        </div>
      </div>
    </section>
  );
}

export function AuthorsView() {
  return <div className="ed au"><Invitation /></div>;
}
