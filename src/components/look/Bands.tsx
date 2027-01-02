/**
 * The Young Lab and newsletter pair at the foot of the front page.
 */
import { Link } from "@tanstack/react-router";
import { useLocale } from "@/lib/locale-context";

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
