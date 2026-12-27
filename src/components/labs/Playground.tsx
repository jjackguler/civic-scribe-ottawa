import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Preview } from "@/components/young/Previews";
import { useLocale } from "@/lib/locale-context";
import { BODY_LAB, ORGANS } from "@/lib/body-lab";
import { FIELD_GUIDE } from "@/lib/canada-field-guide";
import { FIELD_TRIPS } from "@/lib/field-trips";
import { EPISODES, SERIES } from "@/lib/history-series";
import { BENCHES, LABORATORY } from "@/lib/laboratory";
import { ACTIVITIES, GROUP } from "@/lib/young-lab";

/**
 * The hands-on half of /labs: every lab shows itself moving or answers the pointer in its own way
 * (organs swap, photos fan out, a street fades through, a world forgets what is behind you).
 * CSS lives under "Labs, bright look" in styles.css; everything rests under reduced motion.
 */
const GUIDE = "/labs/canada-field-guide";

/** Round pictures along the top: one tap to any lab. */
export function LabBubbles() {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const items: { to: string; img?: string; mark?: ReactNode; name: string }[] = [
    { to: "/labs/laboratory", img: "/labs/laboratory/words.webp", name: LABORATORY.title[locale] },
    { to: "/labs/young", mark: ACTIVITIES.length, name: fr ? "Jeune Labo" : "Young Lab" },
    ...["heart", "eye", "ear", "tongue"].map(slug => ORGANS.find(o => o.slug === slug)!).map(o => ({ to: `/labs/body/${o.slug}`, img: o.thumb, name: o.title[locale] })),
    { to: "/labs/history", img: EPISODES[0].poster, name: "Toronto, 1921" },
    { to: "/labs/canada-field-guide", img: `${GUIDE}/borealopelta.jpg`, name: fr ? "Dinosaures" : "Dinosaurs" },
    { to: "/labs/canada-field-guide", img: `${GUIDE}/canoe.jpg`, name: fr ? "Le canot" : "The canoe" },
    { to: "/labs/canada-field-guide", img: `${GUIDE}/canadarm.jpg`, name: "Canadarm" },
    { to: "/labs/field-trips", mark: <TripMark />, name: fr ? "Mars et fourmis" : "Mars and ants" },
    { to: "/labs/teach-the-machine", mark: "?", name: fr ? "Flotte ou coule" : "Float or sink" },
  ];
  return (
    <nav aria-label={fr ? "Tous les labos" : "All the labs"} className="container-mw">
      <ul className="lab-bubbles">
        {items.map((b, i) => (
          <li key={i}>
            <Link to={b.to as "/labs"} className="lab-bubble">
              <span className="lab-bubble-ring" aria-hidden="true">{b.img ? <img src={b.img} alt="" width="72" height="72" loading="lazy" decoding="async" /> : <span>{b.mark}</span>}</span>
              {b.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
const TripMark = () => <svg viewBox="0 0 40 40" width="40" height="40"><circle cx="20" cy="20" r="12" fill="#e2643f" stroke="#14171a" strokeWidth="2.5" /><path d="M11 17 q9 -5 18 0 M10 23 q10 4 20 0" fill="none" stroke="#14171a" strokeWidth="2" opacity=".5" /><circle cx="35" cy="8" r="2.6" fill="#14171a" /></svg>;

function Card({ to, className = "", art, kicker, title, body, go }: { to: string; className?: string; art: ReactNode; kicker: string; title: string; body: string; go: string }) {
  return (
    <li className={`lab-card ${className}`}>
      <div className="lab-art">{art}</div>
      <div className="lab-card-tx">
        <p className="text-[0.9rem] font-bold">{kicker}</p>
        <h3 className="lab-h mt-1"><Link to={to as "/labs"} className="lab-cover">{title}</Link></h3>
        <p className="mt-2 leading-relaxed">{body}</p>
        <span className="lab-go" aria-hidden="true">{go} <ArrowRight className="h-5 w-5" /></span>
      </div>
    </li>
  );
}

/** Six organs; pointing at one brings it to the front. */
function BodyCard() {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const [at, setAt] = useState(ORGANS.findIndex(o => o.slug === "heart"));
  const o = ORGANS[at];
  return (
    <li className="lab-card is-wide lab-body">
      <div className="lab-art"><img key={o.slug} src={o.thumb} alt="" width="640" height="478" decoding="async" className="lab-swap" /></div>
      <div className="lab-card-tx">
        <p className="text-[0.9rem] font-bold">{fr ? "Six labos · images créées avec l'IA" : "Six labs · pictures made with AI"}</p>
        <h3 className="lab-h mt-1"><Link to="/labs/body" className="lab-cover">{BODY_LAB.title[locale]}</Link></h3>
        <p className="mt-2 leading-relaxed min-h-[3.2em]" aria-live="off">{o.hook[locale]}</p>
        <ul className="lab-organs" aria-label={fr ? "Les organes" : "The organs"}>
          {ORGANS.map((x, i) => (
            <li key={x.slug}>
              <Link to="/labs/body/$organ" params={{ organ: x.slug }} onPointerEnter={() => setAt(i)} onFocus={() => setAt(i)} className={i === at ? "is-on" : ""} aria-label={x.title[locale]}>
                <img src={x.thumb} alt="" width="56" height="56" loading="lazy" decoding="async" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}

const WORLD_FRONT = "M0 92 L34 58 L58 78 L98 38 L140 84 L176 62 L220 92 Z";
/** Look around a small world: what leaves the window is not there when you come back. */
const WorldArt = () => (
  <svg viewBox="0 0 220 138" preserveAspectRatio="xMidYMid slice" className="lab-world" aria-hidden="true">
    <rect width="220" height="138" fill="#ffe9a8" />
    <g className="lab-world-pan">
      {[0, 220].map(dx => (
        <g key={dx} transform={`translate(${dx} 0)`} stroke="#14171a" strokeWidth="2.6" strokeLinejoin="round">
          <circle cx={dx ? 170 : 48} cy="28" r="13" fill="#ff6f52" />
          <path d={WORLD_FRONT} fill={dx ? "#cfe7ff" : "#8fc7b0"} /><path d="M0 92 h220 v46 h-220 z" fill="#fff" />
          {dx ? <path d="M96 118 v-20 l14 -12 l14 12 v20 z" fill="#ffd23e" /> : <g fill="#5aa184"><path d="M60 118 l14 -34 l14 34 z" /><path d="M142 122 l12 -30 l12 30 z" /></g>}
        </g>
      ))}
    </g>
    <rect x="1.5" y="1.5" width="217" height="135" fill="none" stroke="#14171a" strokeWidth="3" />
  </svg>
);

/** Three things dropped in a tank: two of them float. */
const TankArt = () => (
  <svg viewBox="0 0 220 138" preserveAspectRatio="xMidYMid slice" className="lab-tank" aria-hidden="true">
    <rect width="220" height="138" fill="#fff" />
    <path d="M0 62 q14 -6 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 V138 H0 Z" fill="#9fd0f5" stroke="#14171a" strokeWidth="2.6" />
    <g stroke="#14171a" strokeWidth="2.6">
      <circle cx="48" cy="58" r="15" fill="#ff6f52" className="lab-floats" />
      <path d="M92 104 l12 -12 l20 4 l8 14 l-14 12 l-20 -2 z" fill="#8b8f96" className="lab-sinks" />
      <path d="M150 50 h48 l-9 18 h-30 z" fill="#ffd23e" className="lab-floats is-late" />
    </g>
  </svg>
);

export function Playground() {
  const { locale } = useLocale();
  const fr = locale === "fr";
  return (
    <>
      <section id="play" className="lab-band scroll-mt-20" aria-labelledby="play-title">
        <div className="container-mw">
          <div className="lab-head">
            <h2 id="play-title" className="lab-h">{fr ? "Prenez-en un en main" : "Pick one up"}</h2>
            <p>{fr ? "Rien à installer, rien à remplir. Survolez, touchez, tournez." : "Nothing to install, nothing to fill in. Point, poke, turn it over."}</p>
          </div>
          <ul className="lab-grid">
            <Card
              to="/labs/laboratory" className="lab-room" go={fr ? "Entrer" : "Walk in"}
              kicker={fr ? `Nouveau · ${BENCHES.length} jeux en 3D, dès 8 ans` : `New · ${BENCHES.length} games in 3D, ages 8 and up`}
              title={LABORATORY.title[locale]} body={LABORATORY.dek[locale]}
              art={<img src={LABORATORY.picture} alt="" width="1600" height="900" decoding="async" />}
            />
            <BodyCard />
            <Card
              to="/labs/history" className="is-half lab-history" go={fr ? "Voir la série" : "See the series"}
              kicker={fr ? "Scènes créées avec l'IA, comparées aux archives" : "Scenes made with AI, set against the record"}
              title={SERIES.title[locale]} body={fr ? `Épisode 1 : ${EPISODES[0].title.fr}.` : `Episode 1: ${EPISODES[0].title.en}.`}
              art={<><img src="/labs/history/toronto-1921/01-lab.jpg" alt="" width="740" height="475" loading="lazy" decoding="async" /><img src="/labs/history/toronto-1921/06-carriage.jpg" alt="" width="586" height="276" loading="lazy" decoding="async" className="lab-through" /></>}
            />
            <Card
              to="/labs/canada-field-guide" className="is-half lab-guide" go={fr ? "Jouer" : "Play"}
              kicker={fr ? "Leçon jouable, mondes créés avec l'IA" : "A playable lesson, worlds made with AI"}
              title={FIELD_GUIDE.title[locale]} body={fr ? "Neuf cartes, un quiz et un passeport à tampons, du canot aux dinosaures de l'Alberta." : "Nine cards, a quiz and a stamp passport, from the canoe to Alberta's dinosaurs."}
              art={["canoe", "canadarm", "borealopelta"].map(n => <img key={n} src={`${GUIDE}/${n}.jpg`} alt="" width="1024" height="563" loading="lazy" decoding="async" />)}
            />
            <Card
              to="/labs/field-trips" className="is-third" go={fr ? "Partir" : "Set off"} kicker={fr ? "3 leçons jouables" : "3 playable lessons"} title={FIELD_TRIPS.title[locale]}
              body={fr ? "Mars, le monde des fourmis, le port d'Archimède, et les erreurs de la machine à repérer." : "Mars, the world of ants, Archimedes' harbour, and the machine's mistakes to spot."}
              art={<TripArt />}
            />
            <Card
              to="/labs/world-model" className="is-third" go={fr ? "Se retourner" : "Turn around"} kicker={fr ? "Explication interactive" : "Interactive explainer"} title={fr ? "Dans un modèle de monde" : "Inside a world model"}
              body={fr ? "Tournez-vous, et voyez pourquoi une IA oublie ce qui est derrière vous." : "Turn around, and see why an AI forgets what is behind you."}
              art={<WorldArt />}
            />
            <Card
              to="/labs/teach-the-machine" className="is-third" go={fr ? "Essayer" : "Try it"} kicker={fr ? "Jeu de classe, 30 min" : "Classroom game, 30 min"} title={fr ? "Flotte ou coule?" : "Float or sink?"}
              body={fr ? "Donnez des exemples à une petite IA, regardez-la se tromper, puis trouvez la règle." : "Give a tiny AI examples, watch it get things wrong, then find the rule."}
              art={<TankArt />}
            />
          </ul>
        </div>
      </section>

      <section className="lab-band lab-young yl" aria-labelledby="young-title">
        <div className="container-mw">
          <div className="lab-count">
            <p className="lab-huge" aria-hidden="true">{ACTIVITIES.length}<small>{fr ? "jeux" : "games"}</small></p>
            <div>
              <h2 id="young-title" className="lab-h">{fr ? "Jeune Labo, de 8 à 17 ans" : "Young Lab, ages 8 to 17"}</h2>
              <p className="mt-2 text-[1.12rem] leading-relaxed max-w-[34rem]">{fr ? `${ACTIVITIES.length} jeux, un passeport de tampons et des fiches pour la classe. Pas de compte, aucune donnée recueillie.` : `${ACTIVITIES.length} games, a stamp passport and sheets for class. No account, no data collected.`}</p>
            </div>
          </div>
          <ul className="lab-four">
            {ACTIVITIES.filter(a => a.fresh).map(a => (
              <li key={a.id} className="lab-tile">
                <Preview id={a.id} fr={fr} />
                <div className="p-4">
                  <h3 className="lab-h text-[1.4rem]"><Link to="/labs/young/$activity" params={{ activity: a.id }} className="lab-cover">{a.title[locale]}</Link></h3>
                  <p className="mt-1 text-[0.95rem]">{GROUP[a.group].ages[locale]}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/labs/young" className="lab-pill is-full">{fr ? "Ouvrir le Jeune Labo" : "Open Young Lab"} <ArrowRight className="h-5 w-5" aria-hidden="true" /></Link>
            <Link to="/labs/young/classroom" className="lab-pill">{fr ? "Mode classe" : "Classroom mode"}</Link>
          </div>
        </div>
      </section>
    </>
  );
}

/** A red planet, a green world and a harbour, turning. */
const TripArt = () => (
  <svg viewBox="0 0 220 138" preserveAspectRatio="xMidYMid slice" className="lab-trips" aria-hidden="true">
    <rect width="220" height="138" fill="#ffd8c7" />
    <g stroke="#14171a" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
      <circle cx="70" cy="78" r="44" fill="#e2643f" /><path d="M30 64 q40 -16 80 0 M28 88 q42 18 84 0" fill="none" opacity=".45" /><circle cx="56" cy="70" r="7" fill="#c44e2c" /><circle cx="86" cy="92" r="5" fill="#c44e2c" />
      <g className="lab-orbit"><circle cx="152" cy="42" r="19" fill="#8fc7b0" /><path d="M139 34 q10 2 9 11 t-9 8 M158 25 q-3 9 5 11 t7 9" fill="none" /></g>
      <g className="lab-sails"><path d="M140 112 h56 l-10 16 h-36 z" fill="#fff" /><path d="M168 110 v-34 l22 28 z" fill="#ffd23e" /></g>
    </g>
  </svg>
);
