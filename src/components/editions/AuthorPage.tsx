import { Link } from "@tanstack/react-router";
import { useId, useRef, useState } from "react";
import { usePens } from "@/components/editions/Islands";
import { CALL, longDay, type AuthorPage as Page } from "@/lib/authors";
import { bookBySlug } from "@/lib/books";
import { useLocale } from "@/lib/locale-context";
import { SITE } from "@/lib/site";

const pic = (slug: string, size: "" | "-tall" | "-s" = "") => `/img/authors/${slug}${size}.webp`;

/** The file keeps the author's letters; the page sets a proper apostrophe, as print does. */
const set = (t: string) => t.replace(/(\p{L})'(\p{L})/gu, "$1’$2");

/** Where the words of the woven page may break. Only the line breaks change, never a letter. */
const BREAKS = "para-dox his-to-ry pre-vi-ous prox-im-i-ty abol-ished lone-li-ness con-tin-u-ous con-nec-tion some-thing dif-fer-ent sol-i-tude con-fuse ab-sence re-la-tion tem-po-rary in-ter-val in-ter-vals an-swered out-side what-ev-er re-quires re-quire iso-la-tion in-te-ri-or con-science sup-plied ear-li-er keep-ing peo-ple fram-ings con-stant sup-ply an-swers or-di-nary pro-vides tech-nol-o-gy un-sup-plied op-po-site con-nect-ed ev-ery-thing in-stant-ly quan-ti-ties un-lim-it-ed mar-gin-al van-ish ex-pe-ri-ence dec-ade ques-tion any-thing ar-range-ments";
const SOFT = new Map(BREAKS.split(" ").map(w => [w.replaceAll("-", ""), w.replaceAll("-", "\u00ad")]));
const soft = (t: string) => set(t).replace(/\p{L}+/gu, w => SOFT.get(w) ?? w);

/** One writer, one picture, one text. */
function Opened({ page, h: H }: { page: Page; h: "h1" | "h2" }) {
  const { locale, pick } = useLocale();
  const fr = locale === "fr";
  const ref = useRef<HTMLDivElement>(null);
  // The pens belong to the text: over the picture they would cover its headline on a phone.
  usePens(ref, { id: `author-${page.slug}`, title: pick(page.head), select: ".au-text p, .au-pair p" });
  const book = "book" in page.from ? bookBySlug(page.from.book) : undefined;
  const [first, ...rest] = page.text;
  const folio = <p className="au-folio"><b>{fr ? "La page de l'auteur" : "The author's page"}</b><span>{longDay(page.day, locale)}</span></p>;
  const name = (
    <div className="au-name">
      {page.stage === "inside" && <img className="au-sit" src="/img/authors/sitter.svg" width={560} height={580} alt="" />}
      <H>{pick(page.head)}</H>
      <p className="au-by">{fr ? "Par" : "By"} <b>{page.author}</b></p>
    </div>
  );
  const plain = <img src={pic(page.slug)} width={1440} height={page.wide} alt={pick(page.alt)} fetchPriority="high" decoding="async" />;
  const credits = (
    <aside>
      {book && <Link to="/books/$slug" params={{ slug: book.slug }}><img src={book.cover.src} width={book.cover.width} height={book.cover.height} loading="lazy" decoding="async" alt={fr ? `Couverture de ${book.title}` : `Cover of ${book.title}`} /></Link>}
      <div>
        {book && "book" in page.from && <p>{fr ? "Tiré de" : "From"} <Link to="/books/$slug" params={{ slug: book.slug }}><i>{book.title}</i></Link>{fr ? " de " : " by "}{book.author}, {pick(page.from.at)}. {!page.headIsTheirs && (fr ? "Le titre est de nous." : "The headline is ours.")}{page.lang !== locale && (fr ? " Le texte est en anglais, comme dans le livre." : " The text is in French, as written.")}</p>}
        {"article" in page.from && <p>{pick(page.from.article)}</p>}
        {book && <p>{fr ? `L'auteur dirige ${SITE.name}. Son livre ouvre cette page parce qu'il est de lui, pas comme une publicité.` : `The author edits ${SITE.name}. His book opens this page because it is his, not as advertising.`} {pick(book.aiNote)}</p>}
        <p>{fr ? "Dessin : AI Broadsheet, tracé en code avec l'aide de l'IA." : "Drawing: AI Broadsheet, made in code with the help of AI."}</p>
      </div>
    </aside>
  );
  return (
    <article>
      {page.woven ? (
        // The words are part of the wall. Two spacers cut them to the cave's outline; the order in the file is the book's.
        <header className="au-top is-inside is-woven">
          {folio}
          <div className="wv">
            <picture>
              <source media="(max-width: 600px)" srcSet={`/img/authors/${page.slug}-woven-tall.webp`} width={390} height={800} />
              <source media="(min-width: 1200px)" srcSet={`/img/authors/${page.slug}-woven.webp`} width={1440} height={900} />
              {plain}
            </picture>
            {name}
            <div className="wv-l" lang={page.lang}>
              <i /><i />
              <div><i /><i />{page.text.slice(0, 2).map(t => <p key={t}>{soft(t)}</p>)}</div>
              {page.text.slice(2, page.woven).map(t => <p key={t}>{soft(t)}</p>)}
            </div>
            <div className="wv-r" lang={page.lang}>
              <i /><i />
              {page.text.slice(page.woven).map(t => <p key={t}>{soft(t)}</p>)}
              {page.pair && <p>{soft(page.pair[0])}</p>}
            </div>
          </div>
        </header>
      ) : (
        <header className={`au-top is-${page.stage}`}>
          {folio}
          <picture>
            <source media="(max-width: 760px)" srcSet={pic(page.slug, "-tall")} width={390} height={page.tall} />
            {plain}
          </picture>
          {name}
        </header>
      )}
      <div ref={ref}>
      {!page.woven && (
        <div className={`w au-body ${rest.length < 3 ? "is-short" : ""} ${first.length > 200 ? "is-long" : ""}`}>
          <p className="au-first" lang={page.lang}>{set(first)}</p>
          <div className="au-text" lang={page.lang}>{rest.map(t => <p key={t}>{set(t)}</p>)}</div>
          {credits}
        </div>
      )}
      {page.pair && (
        <div className="au-pair" lang={page.lang}>
          {!page.woven && <p className="w au-lead">{set(page.pair[0])}</p>}
          <div><p>{set(page.pair[1])}</p><p>{set(page.pair[2])}</p></div>
        </div>
      )}
      {page.woven && <div className="w au-body is-after">{credits}</div>}
      </div>
    </article>
  );
}

/** The other pages, newest first. */
function Shelf({ pages }: { pages: Page[] }) {
  const { locale, pick } = useLocale();
  return (
    <nav className="w au-shelf" aria-labelledby="au-more">
      <h2 id="au-more">{locale === "fr" ? "Les autres pages" : "More pages"}</h2>
      <ul>
        {pages.map(p => (
          <li key={p.slug}><Link to="/authors/$slug" params={{ slug: p.slug }}>
            <img src={pic(p.slug, "-s")} width={720} height={405} loading="lazy" decoding="async" alt="" />
            <b>{pick(p.head)}</b><span>{p.author}</span>
          </Link></li>
        ))}
      </ul>
    </nav>
  );
}

/** The invitation. The sheet on the left prints whatever title and name are typed; nothing leaves the browser. */
function Invitation({ h: H }: { h: "h1" | "h2" }) {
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
        <H id="au-call-h">{pick(CALL.head)}</H>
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
          <h3>{pick(CALL.sendHead)}</h3>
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

export function AuthorsView({ page, others }: { page: Page | null; others: Page[] }) {
  return (
    <div className="ed au">
      {page && <Opened key={page.slug} page={page} h="h1" />}
      {others.length > 0 && <Shelf pages={others} />}
      <Invitation h={page ? "h2" : "h1"} />
    </div>
  );
}
