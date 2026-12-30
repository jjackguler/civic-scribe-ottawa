import { Fragment } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { FilmLead } from "@/components/editions/FilmLead";
import { OwnFilm } from "@/components/editions/OwnFilm";
import { Films, Folio, Rail, Stage, Turn } from "@/components/editions/Section";
import { asFilm, filmStage, playable } from "@/lib/panels";
import { getOriginalsFast, useOriginals } from "@/lib/originals";
import { useLocale } from "@/lib/locale-context";
import { SITE } from "@/lib/site";
import { ORIGINAL_SECTIONS, originalSection, videoLd } from "@/lib/originals-types";
import { seoHead, publisherRef } from "@/lib/seo";

export const Route = createFileRoute("/originals")({
  loader: () => getOriginalsFast(),
  head: ({ match, loaderData }) =>
    seoHead(match, {
      jsonLd: (_l, url) => [{ "@context": "https://schema.org", "@type": "ItemList", name: "AI Broadsheet Originals", itemListElement: (loaderData?.items ?? []).slice(0, 30).map((o, i) => ({ "@type": "ListItem", position: i + 1, item: videoLd(o, url, publisherRef) })) }],
      title: { en: `Watch: AI news films and explainers — ${SITE.name}`, fr: `À voir : films et explicatifs sur l'IA — ${SITE.name}` },
      description: {
        en: "Short video explainers of the day's biggest AI stories, written from the publishers' reporting and checked against it, with an AI voice or on-screen captions.",
        fr: "De courtes vidéos qui expliquent les grandes nouvelles en IA du jour, écrites à partir des reportages des éditeurs et vérifiées, avec une voix d'IA ou des sous-titres à l'écran.",
      },
    }),
  component: OriginalsPage,
});

/** News first; The Sir Jack Files close the page as an archive (owner, 24 Dec 2026). */
const SHELVES = [...ORIGINAL_SECTIONS.filter(s => s.id === "news"), ...ORIGINAL_SECTIONS.filter(s => s.id !== "news" && s.id !== "noir"), ...ORIGINAL_SECTIONS.filter(s => s.id === "noir")];

function OriginalsPage() {
  const initial = Route.useLoaderData();
  const { data } = useOriginals(initial);
  const { locale } = useLocale(), fr = locale === "fr", items = data?.items ?? [], own = playable(items, locale);
  // One order for the player: a reader who goes on to the next film stays on the shelf they opened.
  const shelves = SHELVES.map(s => ({ s, films: own.filter(o => originalSection(o) === s.id).map(o => asFilm(o, locale)) })).filter(x => x.films.length), films = shelves.flatMap(x => x.films);
  return (
    <PageShell>
      <Folio quiet page="/originals" title={fr ? "Vidéos" : "Watch"} note={items.length ? undefined : fr ? "Les premiers films arrivent bientôt." : "The first films are on their way."}>
        <ul className="dk">{shelves.map(({ s }) => <li key={s.id}><a href={`#${s.id}`}>{fr ? s.fr : s.en}</a></li>)}<li><a href="#our-film">{fr ? "Le journal" : "About the paper"}</a></li></ul>
      </Folio>
      <Stage panels={[{ kind: "collage", scene: "watch", headline: fr ? "Vidéos" : "Watch", href: "#our-film", extra: { posters: films.slice(0, 9).map(f => f.poster) } }, ...filmStage(items, locale)]} title="Films" />
      <Films films={films}>
        {shelves.map(({ s, films: row }, i) => {
          const from = films.indexOf(row[0]), name = fr ? s.fr : s.en, wall = i === 0 && row.length >= 9;
          return (
            <Fragment key={s.id}>
              {/* The newest films as one composed page: one large, eight small. The others of that shelf follow in a row. */}
              {wall && <Rail id={s.id} wall films={row.slice(0, 9)} title={name} from={from} />}
              {row.length > (wall ? 9 : 0) && <Rail id={wall ? undefined : s.id} films={wall ? row.slice(9) : row} title={wall ? (fr ? "Plus tôt" : "Earlier") : name} from={from + (wall ? 9 : 0)}
                all={s.id === "noir" ? { href: fr ? "/fr/sir-jack" : "/sir-jack", label: fr ? "Ouvrir les dossiers" : "Open the case files" } : null} />}
            </Fragment>
          );
        })}
      </Films>
      <OwnFilm />
      <FilmLead />
      <div className="ed"><div className="w"><ol className="hds hds-1"><li className="hd is-full">
        <p className="hd-m"><b>{fr ? "Comment ils sont faits" : "How they're made"}</b></p>
        <div>
          <p className="hd-t" style={{ marginTop: 0 }}>
            {fr
              ? "Les textes sont rédigés avec l'aide de l'IA à partir des sources citées. Les voix sont synthétiques. Des contrôles automatiques comparent les noms, les chiffres et les citations aux textes sources; ils ne remplacent pas la vérification humaine."
              : "Scripts are written with AI assistance from the cited sources. Voices are synthetic. Automated checks compare names, numbers and quotations with those texts; they do not replace human verification."}
          </p>
          <details><summary>{fr ? "Le choix des sujets et les images" : "How stories are picked, and the pictures"}</summary><p>
            {fr
              ? "Nos choix éditoriaux passent en premier, puis les résumés de notre rédaction, puis les sujets rapportés par plusieurs médias. Les crédits de chaque vidéo précisent les outils et les médias utilisés. Les images d'archives du collage sont décoratives : elles ne représentent pas les personnes de la nouvelle. "
              : "Our editorial selections come first, followed by our newsroom summaries and stories reported by multiple outlets. Each video's credits identify the tools and media used. Archive images in the collage are decoration, not depictions of the people in the story. "}
            <Link to="/standards" hash="ai-desk">{fr ? "Nos normes" : "Our standards"}</Link>
          </p></details>
        </div>
      </li></ol></div></div>
      <Turn page="/originals" />
    </PageShell>
  );
}
