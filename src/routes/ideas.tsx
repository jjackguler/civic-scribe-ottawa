import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, type ReactNode } from "react";
import { PageShell } from "@/components/PageShell";
import { CollageBand } from "@/components/editions/Collage";
import { Turn } from "@/components/editions/Section";
import { usePens } from "@/components/editions/Islands";
import { BOOKS } from "@/lib/books";
import { EDITORIALS, formatDate } from "@/lib/editorials";
import { CAVE, HEADS, passageCredit, passageText, type Passage } from "@/lib/new-cave";
import { useLocale } from "@/lib/locale-context";
import { copyOf, RESEARCH_WATCH } from "@/lib/research-watch";
import { SITE } from "@/lib/site";
import { STUDIO } from "@/lib/studio";
import { seoHead } from "@/lib/seo";

export const Route = createFileRoute("/ideas")({
  head: ({ match }) =>
    seoHead(match, {
      title: { en: `Ideas: essays, opinion and passages from the editor's book — ${SITE.name}`, fr: `Idées : essais, opinions et passages du livre de l'éditeur — ${SITE.name}` },
      description: {
        en: "Opinion and commentary on the human after AI: short articles by Cem Jack Guler, the editor of AI Broadsheet, some of them passages from his book, The New Cave.",
        fr: "Opinions et commentaires sur l'humain après l'IA : de courts articles de Cem Jack Guler, l'éditeur d'AI Broadsheet, dont des passages de son livre, The New Cave.",
      },
    }),
  component: IdeasPage,
});

const Art = ({ file, w, h, alt, eager }: { file: string; w: number; h: number; alt: string; eager?: boolean }) => (
  <img src={`/img/editions/${file}.webp`} width={w} height={h} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" />
);

/** A passage as an article: our headline, the book's exact words, and where they come from. */
function Excerpt({ k, h: H = "h2", children }: { k: Passage; h?: "h1" | "h2"; children?: ReactNode }) {
  const { locale, pick } = useLocale();
  return (
    <>
      <H id={k}>{pick(HEADS[k])}</H>
      {children}
      <p className="ex" lang="en">“{passageText(k)}”</p>
      <p className="cred">{passageCredit(k, locale)}</p>
    </>
  );
}

function IdeasPage() {
  const { locale, pick } = useLocale();
  const fr = locale === "fr";
  const book = BOOKS[0];
  const ref = useRef<HTMLDivElement>(null);
  usePens(ref, { id: "the-new-cave", title: fr ? "Idées" : "Ideas", select: "p.ex" });
  return (
    <PageShell>
      <CollageBand id="ideas" low />
      <div className="ed" ref={ref}>
        <article className="i1">
          <div className="w"><div><Excerpt k="bar" h="h1" /></div></div>
          <Art file="barrier" w={1300} h={659} eager alt={fr ? "Image en papier découpé : une barrière rayée, brisée, en travers d'une route vide. Une personne se tient derrière." : "Cut-paper picture: a striped road barrier lies broken across an empty road. A person stands beyond it."} />
        </article>
        <div className="w i2">
          <article className="ia">
            <Art file="gap" w={720} h={1040} alt={fr ? "Image en papier découpé : une feuille noire où l'on a découpé la silhouette d'une personne, orange derrière" : "Cut-paper picture: a sheet of black paper with the shape of a person cut out of it, orange behind"} />
            <Excerpt k="gap" />
          </article>
          <div><article className="ib">
            <Excerpt k="door">
              <Art file="door" w={760} h={1098} alt={fr ? "Image en papier découpé : une grand-mère et son petit-fils près d'un cadre de porte marqué au crayon" : "Cut-paper picture: a grandmother and her grandson beside a door frame with pencil marks for height"} />
            </Excerpt>
          </article></div>
        </div>
        <article className="i3"><div className="w">
          <img src="/img/editions/kite.webp" loading="lazy" decoding="async" alt={fr ? "Image en papier découpé : une personne tient une grande bulle jaune au bout d'une longue ficelle, comme un cerf-volant" : "Cut-paper picture: a person holds a large yellow speech bubble on a long string, like a kite"} />
          <div><Excerpt k="kite" /></div>
        </div></article>

        {RESEARCH_WATCH.length > 0 && (
          <section className="opin w" aria-labelledby="research-h">
            <h2 id="research-h" lang="en">AI Research Watch</h2>
            <p>{fr ? "Une étude ou un récit de terrain à la fois, et notre analyse à part." : "One study or one field account at a time, with our analysis kept apart."} <Link to="/research-watch">{fr ? "Toute la série" : "The whole series"}</Link></p>
            <ul>
              {RESEARCH_WATCH.slice(0, 3).map(e => (
                <li key={e.slug} lang={fr && !e.fr ? "en" : undefined}>
                  <span className="cred">{formatDate(e.publishedAt!, locale)}</span>
                  <Link to="/research-watch/$slug" params={{ slug: e.slug }}><b>{copyOf(e, locale).title}</b>{copyOf(e, locale).dek}</Link>
                </li>
              ))}
            </ul>
          </section>
        )}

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

        <section className="acts black"><div className="w">
          <h2 className="ach" id="acts">{pick(HEADS.acts)}</h2>
          <div lang="en">
            <p>“{CAVE.acts.open}</p>
            <ul>{CAVE.acts.list.map(([a, b, c], i) => <li key={b}>{a} <b>{b}</b> {c}{i === CAVE.acts.list.length - 1 && "”"}</li>)}</ul>
          </div>
          <cite>{passageCredit("acts", locale)}</cite>
        </div></section>
        <div className="w bkl">
          <img src={book.cover.src} width={book.cover.width} height={book.cover.height} loading="lazy" decoding="async" alt={fr ? "Couverture de The New Cave" : "Cover of The New Cave"} />
          <p>{fr ? `Les passages de cette page viennent de The New Cave, écrit par l'éditeur d'${SITE.name} et présenté parce qu'il est de lui, pas comme une publicité.` : `The passages on this page come from The New Cave, written by the editor of ${SITE.name} and shown here because it is his, not as advertising.`} {pick(book.aiNote)} <Link to="/books/$slug" params={{ slug: book.slug }}>{fr ? "À propos du livre" : "About the book"}</Link></p>
        </div>
      </div>
      <Turn page="/ideas" />
    </PageShell>
  );
}
