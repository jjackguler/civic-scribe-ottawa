/**
 * The film that opens the Watch page. Drawn in code from cut paper, 32 seconds, English on-screen text.
 * Facts and sources: docs/look.md, "Films". To feature another film, change FILM; the shelves below keep every video.
 */
import { Link } from "@tanstack/react-router";
import { useLocale } from "@/lib/locale-context";
import { videoSlug, type Original } from "@/lib/originals-types";

const STILLS = [
  { file: "s-79", en: "Film frame: the number 79 in orange with a burned roll across it", fr: "Image du film : le nombre 79 en orange, barré d'un rouleau brûlé" },
  { file: "s-who", en: "Film frame: the question Who wrote it? over a sheet with a dark figure", fr: "Image du film : la question « Who wrote it? » au-dessus d'une feuille avec une silhouette sombre" },
  { file: "s-roll", en: "Film frame: a roll opening downward, with columns of Greek letters", fr: "Image du film : un rouleau qui s'ouvre vers le bas, avec des colonnes de lettres grecques" },
  { file: "s-ink", en: "Film frame: large Greek letters, one word ringed in blue", fr: "Image du film : de grandes lettres grecques, un mot entouré de bleu" },
];
const COPY = {
  en: {
    title: "Vesuvius burned a library. AI has now helped read a scroll.", know: "We know", big: "It was burned to charcoal in 79 AD.",
    facts: ["It is too fragile to unroll. X-rays scan the roll and a computer flattens it on screen.", "AI marks where the ink is. People read the words.", "What is left holds the lower ends of 22 columns of Greek."],
    unknown: "We don't know yet", open: ["Who wrote it?", "What was it called?", "Has anyone outside the team checked the reading?", "When will the other rolls be read?"],
    note: "32 seconds, with sound. Drawn in code with AI help. The Greek letters are a drawing, not the real text.",
    sources: "Sources: Vesuvius Challenge, arXiv 2606.29085, Smithsonian Magazine. Facts checked December 22, 2026.",
  },
  fr: {
    title: "Le Vésuve a brûlé une bibliothèque. L'IA vient d'aider à lire un rouleau.", know: "On le sait", big: "Il a été réduit en charbon en l'an 79.",
    facts: ["Il est trop fragile pour être déroulé. Des rayons X numérisent le rouleau et un ordinateur le met à plat à l'écran.", "L'IA repère l'encre. Des personnes lisent les mots.", "Ce qui reste contient le bas de 22 colonnes de grec."],
    unknown: "On ne le sait pas encore", open: ["Qui l'a écrit?", "Quel était son titre?", "Quelqu'un hors de l'équipe a-t-il vérifié la lecture?", "Quand les autres rouleaux seront-ils lus?"],
    note: "32 secondes, avec le son, texte en anglais. Dessiné en code avec l'aide de l'IA. Les lettres grecques sont un dessin, pas le vrai texte.",
    sources: "Sources : Vesuvius Challenge, arXiv 2606.29085, Smithsonian Magazine. Faits vérifiés le 22 décembre 2026.",
  },
} as const;
const BARS = [78, 62, 90, 48];

export function FilmLead() {
  const { locale } = useLocale();
  const L = COPY[locale];
  return (
    <div className="ed"><div className="w">
      <h1 className="vh">{L.title}</h1>
      <div className="cine">
        <div className="c1"><span className="tag b">{L.know}</span><p className="big1">{L.big}</p>{L.facts.map(f => <p key={f}>{f}</p>)}</div>
        <div className="scr">
          <video controls playsInline preload="none" poster="/img/editions/poster.webp" width={720} height={1280} aria-label={L.title}><source src="/films/vesuvius-scroll.mp4" type="video/mp4" /></video>
          <p className="cred">{L.note}</p>
        </div>
        <div className="c2"><span className="tag c">{L.unknown}</span><ul className="unk">{L.open.map((q, i) => <li key={q}>{q}<b style={{ width: `${BARS[i]}%` }} aria-hidden="true" /></li>)}</ul></div>
      </div>
      <div className="stills">{STILLS.map(s => <img key={s.file} src={`/img/editions/${s.file}.webp`} width={480} height={853} loading="lazy" decoding="async" alt={s[locale]} />)}</div>
      <p className="cred">{L.sources}</p>
    </div></div>
  );
}

/** Cut-paper pictures for films already on the shelves, by video id: each gets a panel under the lead film. */
const PANELS: Record<string, { img: string; n: { en: string; fr: string }; en: [string, string, string]; fr: [string, string, string] }> = {
  "202612231201-open-seconds-01-bell-regina": {
    img: "regina", n: { en: "300,000", fr: "300 000" },
    en: ["homes use about as much power as this building will", "Bell's AI data centre beside Regina. Residents have protested over water, power and noise.", "Cut-paper picture: a long black data centre with lit windows above a small snowy town"],
    fr: ["foyers consomment à peu près autant que ce bâtiment", "Le centre de données d'IA de Bell, près de Regina. Des résidents ont protesté contre le bruit et la demande en eau et en électricité.", "Image en papier découpé : un long centre de données noir aux fenêtres éclairées au-dessus d'une petite ville enneigée"],
  },
};

export function FilmPanels({ items }: { items: Original[] }) {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const list = items.filter(o => PANELS[o.id]);
  if (!list.length) return null;
  return (
    <div className="ed">
      {list.map(o => {
        const p = PANELS[o.id], [line, text, alt] = p[locale];
        return (
          <article key={o.id} className="nf sk is-row">
            <div className="art"><p className="n">{p.n[locale]}</p><img src={`/img/editions/${p.img}.webp`} width={900} height={1000} loading="lazy" decoding="async" alt={alt} /></div>
            <div className="tx"><h2>{line}</h2><p>{text}</p><Link className="ed-btn is-full" to={`/video/${videoSlug(o)}` as never}>{fr ? "Voir" : "Watch"}, {Math.round(o.durationSec)} {fr ? "secondes" : "seconds"}</Link></div>
          </article>
        );
      })}
    </div>
  );
}
