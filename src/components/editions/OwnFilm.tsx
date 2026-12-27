/**
 * The film about the paper itself, on Watch under its shelves. Two minutes, 16:9, English voice.
 * The file is on the `media` branch, pinned to its commit; words, poster and captions are here. See docs/look.md, "Films".
 */
import { useLocale } from "@/lib/locale-context";

const SHA = "2b5a038d851e226b3ed73ce92306146d7e9ef78b", FILE = "films/ai-broadsheet-film-2026-12-27.mp4";
/** The same file at two addresses: a browser that can't load the first one goes on to the second. */
const SOURCES = [`https://cdn.jsdelivr.net/gh/jjackguler/civic-scribe-ottawa@${SHA}/${FILE}`, `https://raw.githubusercontent.com/jjackguler/civic-scribe-ottawa/${SHA}/${FILE}`];
const COPY = {
  en: {
    title: "This is AI Broadsheet.", dek: "A small newsroom in Ottawa that works with AI and doesn't take its word for it. Two minutes on how the paper is made, and who can write in it.",
    note: "2 minutes, with sound and English captions. Written with AI help, voice by ElevenLabs (synthetic), pictures drawn in code. The Greek letters are a drawing, not the real text.", captions: "English",
  },
  fr: {
    title: "Voici AI Broadsheet.", dek: "Une petite salle de rédaction d'Ottawa qui travaille avec l'IA et ne la croit pas sur parole. Deux minutes sur la façon dont le journal est fait, et sur qui peut y écrire.",
    note: "2 minutes, avec le son. Narration et sous-titres en anglais. Écrit avec l'aide de l'IA, voix synthétique d'ElevenLabs, images dessinées en code. Les lettres grecques sont un dessin, pas le vrai texte.", captions: "Anglais",
  },
} as const;

export function OwnFilm() {
  const { locale } = useLocale();
  const L = COPY[locale];
  return (
    <section className="ed ownf" id="our-film" aria-labelledby="our-film-h"><div className="w">
      <div className="ownf-t"><h2 id="our-film-h">{L.title}</h2><p>{L.dek}</p></div>
      {/* "metadata", so that a click anywhere on the picture starts the film, not only the small button. */}
      <video controls playsInline preload="metadata" poster="/img/editions/own-film.webp" width={1920} height={1080} aria-label={L.title}>
        {SOURCES.map(src => <source key={src} src={src} type="video/mp4" />)}
        <track kind="captions" src="/films/ai-broadsheet-en.vtt" srcLang="en" label={L.captions} />
      </video>
      <p className="cred">{L.note}</p>
    </div></section>
  );
}
