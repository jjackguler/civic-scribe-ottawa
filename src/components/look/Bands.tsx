/**
 * The quieter bands of the front page: Canada with one black-and-white photo beside the other
 * outlets' headlines, more of our summaries with a photo each, and the Young Lab and newsletter pair.
 */
import { Link } from "@tanstack/react-router";
import { useLocale } from "@/lib/locale-context";
import { deskLabel, deskOfSummary } from "@/lib/desks";
import type { NewsroomSummary } from "@/lib/newsroom-types";
import { display, type Story } from "@/lib/news";
import { StoryLink } from "@/components/StoryCard";
import { TOPIC_IMAGES } from "@/lib/topic-images";
import { Photo, PhotoCredit, photoFor } from "./Photo";

export function CanadaToday({ lead, elsewhere }: { lead?: NewsroomSummary; elsewhere: { story: Story; outlets: number }[] }) {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const image = lead ? photoFor(lead) : null;
  if (!lead && elsewhere.length === 0) return null;
  return (
    <section className={`lk-band lk-wrap lk-ca ${lead ? "" : "is-single"}`} aria-label={fr ? "Le Canada et ailleurs" : "Canada and elsewhere"}>
      {lead && image && (
        <div className="lk-big1">
          <Link to="/article/$slug" params={{ slug: lead.slug[locale] }}>
            <div className="lk-ph"><Photo image={image} sizes="(max-width: 900px) 100vw, 740px" /></div>
            <p className="lk-k">{fr ? "L'IA au Canada" : "AI in Canada"}</p>
            <h2 className="lk-h">{lead[locale].headline}</h2>
            <p>{lead[locale].dek}</p>
          </Link>
          <PhotoCredit image={image} />
          <p className="lk-more">
            <Link to="/canada">{fr ? "Tout sur le Canada" : "All of Canada"}</Link>
            <Link to="/ministry">{fr ? "Suivi du ministère" : "Ministry tracker"}</Link>
            <Link to="/funding">{fr ? "Financement" : "AI funding"}</Link>
          </p>
        </div>
      )}
      {elsewhere.length > 0 && (
        <div className="lk-else">
          <h2 className="lk-h lk-rule">{fr ? "Ailleurs aujourd'hui" : "Elsewhere today"}</h2>
          <ul>
            {elsewhere.map(({ story, outlets }) => (
              <li key={story.id}>
                <StoryLink s={story}>
                  <h3 className="lk-h">{display(story, locale).title}</h3>
                  <span>{story.source}{outlets > 1 ? (fr ? ` et ${outlets - 1} de plus` : ` and ${outlets - 1} more`) : ""}</span>
                </StoryLink>
              </li>
            ))}
          </ul>
          <p className="lk-more"><Link to="/news">{fr ? "Toutes les nouvelles" : "All the latest"}</Link></p>
        </div>
      )}
    </section>
  );
}

export function MoreSummaries({ items }: { items: NewsroomSummary[] }) {
  const { locale } = useLocale();
  const fr = locale === "fr";
  if (items.length < 2) return null;
  const taken = new Set<string>();
  const cards = items.slice(0, 6).map(s => ({ s, image: photoFor(s, taken) }));
  return (
    <section className="lk-band lk-wrap" aria-labelledby="lk-more-h">
      <div className="lk-head lk-rule">
        <h2 id="lk-more-h" className="lk-h">{fr ? "À lire avec un café" : "Worth your coffee"}</h2>
        <p>{fr ? "D'autres résumés de la rédaction, rédigés avec l'IA, chaque source nommée." : "More newsroom summaries, written with AI, every source named."} <Link to="/dispatch">{fr ? "Tous" : "All of them"}</Link></p>
      </div>
      <div className="lk-grid">
        {cards.map(({ s, image }, i) => (
          <article key={s.id} className={`lk-card ${i < 2 ? "is-wide" : ""}`}>
            <div className="lk-ph"><Photo image={image} sizes={i < 2 ? "(max-width: 900px) 100vw, 600px" : "(max-width: 560px) 124px, 300px"} /></div>
            <div>
              <p className="lk-k">{deskLabel(deskOfSummary(s), locale)}</p>
              <h3 className="lk-h"><Link to="/article/$slug" params={{ slug: s.slug[locale] }}>{s[locale].headline}</Link></h3>
              {i < 2 && <p>{s[locale].dek}</p>}
              <PhotoCredit image={image} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

const PENCIL = TOPIC_IMAGES.find(x => x.id === "school")!;

export function LabAndLetter() {
  const { locale } = useLocale();
  const fr = locale === "fr";
  return (
    <section className="lk-band lk-wrap lk-two">
      <div className="lk-lab">
        <Link to="/labs/young">
          <div className="lk-ph"><Photo image={PENCIL} sizes="(max-width: 900px) 100vw, 300px" /></div>
          <div className="lk-tx">
            <h2 className="lk-h">{fr ? "Young Lab : comment marche l'IA? Jouez et voyez" : "Young Lab: how does AI work? Play and find out"}</h2>
            <p>{fr ? "Des jeux gratuits pour les 8 à 17 ans. Sans compte." : "Free games for ages 8 to 17. No account."}</p>
            <span className="lk-btn">{fr ? "Ouvrir le labo" : "Open the lab"}</span>
          </div>
        </Link>
        <PhotoCredit image={PENCIL} />
      </div>
      <Link className="lk-nl" to="/newsletter">
        <div className="lk-tx">
          <h2 className="lk-h">{fr ? "Une lettre par semaine : ce qui change en IA, et ce que ça veut dire pour le Canada" : "One letter a week: what changed in AI, and what it means for Canada"}</h2>
          <p>{fr ? "Gratuit, et un clic pour partir." : "Free, and one click to leave."}</p>
          <span className="lk-btn is-full">{fr ? "S'abonner" : "Subscribe free"}</span>
        </div>
      </Link>
    </section>
  );
}
