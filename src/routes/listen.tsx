import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/PageShell";
import { Folio } from "@/components/editions/Section";
import { AudioEpisode, InterviewCard } from "@/components/Media";
import { getMediaFast, useMedia } from "@/lib/media";
import { MEDIA_SOURCES } from "@/lib/media-sources";
import { getPodcast, usePodcast, type PodcastEpisode } from "@/lib/podcast";
import { useLocale } from "@/lib/locale-context";
import { SITE } from "@/lib/site";
import { seoHead, absUrl, ORIGIN, publisherRef } from "@/lib/seo";

const mins = (s: number) => `${Math.round(s / 60)} min`;
const iso = (s: number) => `PT${Math.floor(s / 60)}M${s % 60}S`;

/** /listen: everything to hear, our own show first. /podcast and /interviews lead here; each episode of ours is at /listen#its-id. */
export const Route = createFileRoute("/listen")({
  loader: async () => {
    const [podcast, media] = await Promise.all([getPodcast(), getMediaFast()]);
    return { podcast, media };
  },
  head: ({ match, loaderData }) => {
    const show = loaderData?.podcast;
    return seoHead(match, {
      title: { en: `Listen: After the Headline, AI interviews and podcasts — ${SITE.name}`, fr: `À écouter : After the Headline, entrevues et balados sur l'IA — ${SITE.name}` },
      description: {
        en: "After the Headline, the AI Broadsheet podcast: short conversations, every number sourced, voices disclosed. Then long interviews and new episodes from the AI shows we follow.",
        fr: "After the Headline, le balado d'AI Broadsheet : de courtes conversations, chaque chiffre sourcé, voix déclarées. Puis de longues entrevues et les émissions sur l'IA que nous suivons.",
      },
      image: show?.imageUrl || undefined,
      imageWidth: show?.imageUrl ? 3000 : undefined,
      imageHeight: show?.imageUrl ? 3000 : undefined,
      jsonLd: l => [{
        "@context": "https://schema.org", "@type": "PodcastSeries", name: "After the Headline", url: absUrl("/listen", l), webFeed: `${ORIGIN}/podcast.xml`,
        image: show?.imageUrl, publisher: publisherRef,
        episode: (show?.episodes ?? []).map(e => ({ "@type": "PodcastEpisode", name: e.title, description: e.summary, datePublished: e.publishedAt, url: `${absUrl("/listen", l)}#${e.id}`, timeRequired: iso(e.durationSec), associatedMedia: { "@type": "MediaObject", contentUrl: e.fileUrl } })),
      }],
    });
  },
  component: ListenPage,
});

function Episode({ e, fr, lead = false }: { e: PodcastEpisode; fr: boolean; lead?: boolean }) {
  return (
    <article id={e.id} className={`ls-e${lead ? " is-lead" : ""}`}>
      {e.imageUrl && <img src={e.imageUrl} alt="" loading={lead ? undefined : "lazy"} />}
      <div>
        <p className="ls-k">{fr ? "Épisode" : "Episode"} {e.number} · {mins(e.durationSec)}{e.opinion && <b>Opinion</b>}</p>
        <h3>{e.title}</h3>
        <p className="ls-t">{e.summary}</p>
        <audio controls preload="none" src={e.fileUrl} />
        <p className="ls-k">{fr ? "Voix : " : "Voices: "}{e.voices}</p>
        <details>
          <summary>{fr ? "Transcription et sources" : "Transcript and sources"}</summary>
          <ul>{e.sources.map(s => <li key={s.url}><a href={s.url} target="_blank" rel="noopener">{s.name}</a></li>)}</ul>
          <p className="ls-w">{e.transcript}</p>
        </details>
      </div>
    </article>
  );
}

const More = ({ on, children }: { on: () => void; children: string }) => <button type="button" className="hds-m" onClick={on}>{children}</button>;

function ListenPage() {
  const initial = Route.useLoaderData();
  const { data: podcast } = usePodcast(initial.podcast);
  const { data: media } = useMedia(initial.media);
  const { locale } = useLocale();
  const fr = locale === "fr";
  const [own, setOwn] = useState(4), [talks, setTalks] = useState(5), [others, setOthers] = useState(4);
  const episodes = podcast?.episodes ?? [];
  const interviews = (media?.items ?? []).filter(m => m.interview);
  const shows = (media?.items ?? []).filter(m => m.type === "audio" && !m.interview);

  // A link to one episode (/listen#its-id, and the older /podcast#its-id) reaches it even when it waits behind the button.
  const count = episodes.length;
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1)), k = episodes.findIndex(e => e.id === id);
    if (k < 0) return;
    setOwn(n => Math.max(n, k + 1));
    const timer = window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: "start" }), 80);
    return () => window.clearTimeout(timer);
  }, [count]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <PageShell>
      <Folio title={fr ? "À écouter" : "Listen"}>
        <ul className="dk">
          <li><a href="#after-the-headline">{fr ? "Notre balado" : "Our podcast"}</a></li>
          {interviews.length > 0 && <li><a href="#interviews">{fr ? "Entrevues" : "Interviews"}</a></li>}
          {shows.length > 0 && <li><a href="#shows">{fr ? "Autres balados" : "Other podcasts"}</a></li>}
        </ul>
      </Folio>

      <section id="after-the-headline" className="ed ls" aria-labelledby="own-h"><div className="w">
        <div className="ls-h">
          <h2 id="own-h" lang="en">After the Headline</h2>
          <p>{fr ? "L'histoire derrière la nouvelle. Des conversations courtes, chaque chiffre sourcé, voix synthétiques déclarées." : "The story under the story. Short conversations, every number sourced, synthetic voices disclosed."}{" "}
            <a href="/podcast.xml">RSS</a></p>
        </div>
        {episodes.length === 0 && <p className="ls-t">{fr ? "Le premier épisode arrive bientôt." : "The first episode is on its way."}</p>}
        {episodes.slice(0, own).map((e, i) => <Episode key={e.id} e={e} fr={fr} lead={i === 0} />)}
        {count > own && <More on={() => setOwn(n => n + 6)}>{fr ? "Épisodes plus anciens" : "Older episodes"}</More>}
      </div></section>

      {interviews.length > 0 && (
        <section id="interviews" className="ed ls is-dark" aria-labelledby="talks-h"><div className="w">
          <div className="ls-h">
            <h2 id="talks-h">{fr ? "Entrevues" : "Interviews"}</h2>
            <p>{fr ? "De longues conversations avec ceux qui bâtissent et encadrent l'IA. Elles appartiennent aux émissions nommées sous chacune." : "Long conversations with the people building and governing AI. They belong to the shows named under each one."}</p>
          </div>
          <div className="ls-g">{interviews.slice(0, talks).map((m, i) => <div key={m.id} className={i ? "" : "is-first"}><InterviewCard m={m} large={!i} /></div>)}</div>
          {interviews.length > talks && <More on={() => setTalks(n => n + 6)}>{fr ? "Plus d'entrevues" : "More interviews"}</More>}
        </div></section>
      )}

      {shows.length > 0 && (
        <section id="shows" className="ed ls" aria-labelledby="shows-h"><div className="w">
          <div className="ls-h">
            <h2 id="shows-h">{fr ? "Autres balados" : "Other podcasts"}</h2>
            <p>{fr ? "Les nouveaux épisodes des émissions sur l'IA que nous suivons, lus depuis leur propre fil." : "New episodes from the AI shows we follow, played from each show's own feed."}</p>
          </div>
          <ul className="ls-2">{shows.slice(0, others).map(a => <li key={a.id}><AudioEpisode a={a} /></li>)}</ul>
          {shows.length > others && <More on={() => setOthers(n => n + 6)}>{fr ? "Plus d'épisodes" : "More episodes"}</More>}
          <details className="ls-f">
            <summary>{fr ? "Les émissions que nous suivons" : "The shows we follow"}</summary>
            <p>{MEDIA_SOURCES.filter(s => s.type === "podcast").map((s, i) => <span key={s.id}>{i > 0 && ", "}<a href={s.home} target="_blank" rel="noopener noreferrer">{s.name}</a></span>)}</p>
          </details>
        </div></section>
      )}
      <p className="ed ls-x"><Link to="/originals">{fr ? "Pour regarder plutôt : nos films" : "Rather watch? Our films"}</Link></p>
    </PageShell>
  );
}
