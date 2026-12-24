import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef } from "react";
import { PageShell } from "@/components/PageShell";
import { usePens } from "@/components/editions/Islands";
import { BOOKS } from "@/lib/books";
import { EDITORIALS, formatDate } from "@/lib/editorials";
import { CAVE } from "@/lib/new-cave";
import { useLocale } from "@/lib/locale-context";
import { SITE } from "@/lib/site";
import { STUDIO } from "@/lib/studio";
import { seoHead } from "@/lib/seo";

export const Route = createFileRoute("/ideas")({
  head: ({ match }) =>
    seoHead(match, {
      title: { en: `Ideas: The New Cave, essays and opinion — ${SITE.name}`, fr: `Idées : The New Cave, essais et opinions — ${SITE.name}` },
      description: {
        en: "Culture and commentary on the human after AI: passages from The New Cave by Cem Jack Guler, the editor of AI Broadsheet, and opinion from the editor's desk.",
        fr: "Culture et commentaire sur l'humain après l'IA : des passages de The New Cave, de Cem Jack Guler, l'éditeur d'AI Broadsheet, et les textes d'opinion de la rédaction.",
      },
    }),
  component: IdeasPage,
});

const Art = ({ file, w, h, alt, eager }: { file: string; w: number; h: number; alt: string; eager?: boolean }) => (
  <img src={`/img/editions/${file}.webp`} width={w} height={h} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" />
);

function IdeasPage() {
  const { locale, pick } = useLocale();
  const fr = locale === "fr";
  const book = BOOKS[0];
  const ref = useRef<HTMLDivElement>(null);
  usePens(ref, { id: "the-new-cave", title: "The New Cave", select: "p, blockquote" });
  const says = book.description[locale];
  const cut = says.indexOf(fr ? "Nous avons maintenant" : "Now we have");
  return (
    <PageShell>
      <div className="ed" ref={ref}>
        <div className="w">
          <h1 className="title" lang="en">{book.title}</h1>
          <p className="stand mid" style={{ maxWidth: "32em" }}><b>{fr ? "Le livre de l'éditeur" : "The editor's book"}</b> <span lang="en">{book.subtitle}.</span> {fr ? "Cinq passages, chacun avec son image. Le livre est en anglais, les passages aussi." : "Five passages, each with a picture of its own."}</p>
          <div className="cave">
            <Art file="cave" w={1000} h={1154} eager alt={fr ? "Image en papier découpé : des anneaux de papier déchiré, du noir au jaune pâle, s'ouvrent sur une caverne. Une personne se tient dans la lumière au fond." : "Cut-paper picture: ring after ring of torn paper, from black through red and orange to pale yellow, open into a cave. One person stands in the light at the far end."} />
            <div className="two">
              <div className="txt l"><i aria-hidden="true" /><p><span className="dc" aria-hidden="true">{says[0]}</span><span className="sr-only">{says[0]}</span>{says.slice(1, cut)}</p></div>
              <div className="txt r"><i aria-hidden="true" /><p>{says.slice(cut)}</p><p style={{ textIndent: 0, marginTop: 18 }}><span className="by">{fr ? "Par" : "By"} {book.author}</span></p></div>
            </div>
          </div>
        </div>

        <section className="sp s-gap w" lang="en">
          <Art file="gap" w={720} h={1040} alt="Cut-paper picture: a sheet of black paper with the shape of a person cut out of it, orange behind" />
          <div><blockquote>“{CAVE.gap.text[0]}<span className="void" aria-hidden="true" /> {CAVE.gap.text[1]}”</blockquote><cite>{CAVE.gap.at}</cite></div>
        </section>
        <section className="sp s-door w" lang="en">
          <div><blockquote>“{CAVE.door.text}”</blockquote><cite>{CAVE.door.at}</cite></div>
          <Art file="door" w={760} h={1098} alt="Cut-paper picture: a grandmother and her grandson beside a door frame with pencil marks for height" />
        </section>
        <section className="s-bar" lang="en"><div className="w in">
          <blockquote>“{CAVE.bar.text[0]} <span>{CAVE.bar.text[1]}”</span></blockquote>
          <Art file="barrier" w={1300} h={659} alt="Cut-paper picture: a striped road barrier lies broken across an empty road. A person stands beyond it." />
          <cite>{CAVE.bar.at}</cite>
        </div></section>
        <section className="s-kite w" lang="en">
          <i role="img" aria-label="Cut-paper picture: a person holds a large yellow speech bubble on a long string, like a kite" />
          <blockquote>“{CAVE.kite.text}”</blockquote><p className="src">{CAVE.kite.at}</p>
        </section>
        <section className="acts black" lang="en"><div className="w">
          <p>“{CAVE.acts.open}</p>
          <ul>{CAVE.acts.list.map(([a, b, c], i) => <li key={b}>{a} <b>{b}</b> {c}{i === CAVE.acts.list.length - 1 && "”"}</li>)}</ul>
          <cite>{book.title}</cite>
        </div></section>
        <section className="bk w">
          <img src={book.cover.src} width={book.cover.width} height={book.cover.height} loading="lazy" decoding="async" alt={fr ? "Couverture de The New Cave" : "Cover of The New Cave"} />
          <div>
            <h2 lang="en">{book.title}</h2>
            <p className="stand">{pick(book.format)}, {book.pages} pages, {formatDate(book.published, locale)}. {pick(book.aiNote)} {fr ? `Écrit par l'éditeur d'${SITE.name}, présenté parce qu'il est de lui, pas comme une publicité.` : `Written by the editor of ${SITE.name}, shown here because it is his, not as advertising.`}</p>
            <Link className="go" to="/books/$slug" params={{ slug: book.slug }}>{fr ? "À propos du livre" : "About the book"}</Link>
          </div>
        </section>

        <section className="opin w" aria-labelledby="opinion-h">
          <h2 id="opinion-h">Opinion</h2>
          <p>{fr ? "Des opinions, clairement séparées des nouvelles." : "Opinion, kept clearly separate from the news."} {STUDIO.length > 0 && <Link to="/desk">{fr ? "De notre pupitre" : "From our desk"}</Link>}</p>
          <ul>
            {EDITORIALS.map(e => (
              <li key={e.slug}>
                <span className="cred">{formatDate(e.date, locale)}</span>
                <Link to="/editor/$slug" params={{ slug: e.slug }}><b>{pick(e.title)}</b>{pick(e.dek)}</Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </PageShell>
  );
}
