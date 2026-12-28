import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { CALL } from "@/lib/authors";
import { useLocale } from "@/lib/locale-context";
import { SITE } from "@/lib/site";

/** A field that is the paper itself: the letters typed are the print, and the box grows with them. */
function OnPaper({ as, label, hint, value, max, set: put }: { as: "strong" | "em"; label: string; hint: string; value: string; max: number; set: (v: string) => void }) {
  const Tag = as;
  const box = useRef<HTMLTextAreaElement>(null);
  // Someone on a slow line may type before the page wakes up: keep those words.
  useEffect(() => { if (box.current?.value) put(box.current.value); }, [put]);
  return (
    <Tag className="au-type" data-print={value || hint}>
      <textarea ref={box} rows={1} aria-label={label} placeholder={hint} value={value} maxLength={max} autoComplete="off" spellCheck={false} onChange={e => put(e.target.value.replace(/\n/g, " "))} />
    </Tag>
  );
}

/** The invitation: people from many fields carry one sheet, and the reader writes a headline and a name on it. Nothing leaves the browser. */
function Invitation() {
  const { locale, pick } = useLocale();
  const fr = locale === "fr";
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
        <div className="au-carry">
          <picture className="is-top">
            <source media="(max-width: 760px)" srcSet="/img/authors/carriers-top-tall.webp" width={390} height={118} />
            <img src="/img/authors/carriers-top.webp" width={1240} height={151} loading="lazy" decoding="async" alt="" />
          </picture>
          <div className="au-sheet">
            <p><b>AI Broadsheet</b><span>{fr ? "La page de l'auteur" : "The author's page"}</span></p>
            <OnPaper as="strong" label={fr ? "Votre titre" : "Your headline"} hint={fr ? "Votre titre ici" : "Your headline here"} value={title} max={80} set={setTitle} />
            <div className="au-line"><span>{fr ? "Par" : "By"}</span><OnPaper as="em" label={fr ? "Votre nom" : "Your name"} hint={fr ? "votre nom" : "your name"} value={name} max={50} set={setName} /></div>
          </div>
          <picture>
            <source media="(max-width: 760px)" srcSet="/img/authors/carriers-tall.webp" width={390} height={118} />
            <img src="/img/authors/carriers.webp" width={1240} height={570} loading="lazy" decoding="async"
              alt={fr ? "Des personnes de métiers différents portent la feuille comme une vitre, les doigts repliés sur ses bords. La plus petite y reste accrochée, les pieds en l'air." : "People from different fields carry the sheet like a pane of glass, fingers curled round its edges. The shortest one hangs on behind it, feet off the ground."} />
          </picture>
          <p className="au-hint">{fr ? "Touchez la feuille et écrivez. Rien n'est envoyé." : "Tap the sheet and write. Nothing is sent."}</p>
          <p className="au-made">{fr ? "Dessin tracé en code avec l'aide de l'IA." : "Drawing made in code with the help of AI."}</p>
        </div>
        <div className="au-ask">
          <div>
            <p>{pick(CALL.text)}</p>
            <p>{pick(CALL.critics)} <Link to="/standards" hash="ai">{fr ? "Comment nous utilisons l'IA" : "How we use AI"}</Link></p>
          </div>
          <div>
            <h2>{pick(CALL.sendHead)}</h2>
            <ol>{CALL.send.map(s => <li key={s.en}>{pick(s)}</li>)}</ol>
            <p>{pick(CALL.after)}</p>
          </div>
        </div>
        <div className="au-go">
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
