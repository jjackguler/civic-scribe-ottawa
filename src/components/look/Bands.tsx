/**
 * The quieter bands of the front page: Canada with one black-and-white photo, and the Young Lab and newsletter pair.
 */
import { Link } from "@tanstack/react-router";
import { useLocale } from "@/lib/locale-context";
import type { NewsroomSummary } from "@/lib/newsroom-types";
import { Photo, PhotoCredit, photoFor } from "./Photo";

export function CanadaToday({ lead }: { lead?: NewsroomSummary }) {
  const { locale } = useLocale();
  const fr = locale === "fr";
  if (!lead) return null;
  const image = photoFor(lead);
  return (
    <section className="lk-band lk-wrap lk-ca is-single" aria-label={fr ? "Le Canada" : "Canada"}>
      <div className="lk-big1">
        <Link to="/article/$slug" params={{ slug: lead.slug[locale] }}>
          {image && <div className="lk-ph"><Photo image={image} sizes="(max-width: 900px) 100vw, 740px" /></div>}
          <p className="lk-k">{fr ? "L'IA au Canada" : "AI in Canada"}</p>
          <h2 className="lk-h">{lead[locale].headline}</h2>
          <p>{lead[locale].dek}</p>
        </Link>
        <PhotoCredit image={image} />
        <p className="lk-more"><Link to="/canada">{fr ? "Tout sur le Canada" : "All of Canada"}</Link></p>
      </div>
    </section>
  );
}

export function LabAndLetter() {
  const { locale } = useLocale();
  const fr = locale === "fr";
  return (
    <section className="lk-band lk-wrap lk-two">
      <div className="lk-lab">
        <Link to="/labs/young">
          <div className="lk-tx">
            <h2 className="lk-h">{fr ? "Young Lab : comment marche l'IA? Jouez et voyez" : "Young Lab: how does AI work? Play and find out"}</h2>
            <p>{fr ? "Des jeux gratuits pour les 8 à 17 ans. Sans compte." : "Free games for ages 8 to 17. No account."}</p>
            <span className="lk-btn">{fr ? "Ouvrir le labo" : "Open the lab"}</span>
          </div>
        </Link>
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
