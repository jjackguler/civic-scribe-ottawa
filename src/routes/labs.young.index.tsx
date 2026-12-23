import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, GraduationCap, HeartHandshake, Stamp as StampIcon } from "lucide-react";
import { ACTIVITY_ICON, SafetyPromise, Stamp, YoungCrumbs, YoungShell, toneClass, useT } from "@/components/YoungLab";
import { SITE } from "@/lib/site";
import { seoHead, absUrl, publisherRef } from "@/lib/seo";
import { Preview, StaticLoop } from "@/components/young/Previews";
import { ClassChallenge } from "@/components/young/ClassChallenge";
import { ACTIVITIES, GROUP, byGroup, type Group } from "@/lib/young-lab";
import { stampCount, useYoungProgress } from "@/lib/young-progress";
import { useHydrated } from "@/lib/labs-progress";

export const Route = createFileRoute("/labs/young/")({
  head: ({ match }) =>
    seoHead(match, {
      title: { en: `Young Lab: AI games for ages 8 to 17 — ${SITE.name}`, fr: `Jeune Labo : jeux sur l'IA pour les 8 à 17 ans — ${SITE.name}` },
      description: {
        en: `${ACTIVITIES.length} free, bilingual games that teach how AI works, how to spot fakes and how to use AI fairly. No account, and nothing a young person types or draws ever leaves the device.`,
        fr: `${ACTIVITIES.length} jeux gratuits et bilingues pour comprendre l'IA, repérer les faux et l'utiliser avec équité. Pas de compte, et rien de ce qu'un jeune écrit ou dessine ne quitte l'appareil.`,
      },
      jsonLd: (locale, url) => [{
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: locale === "fr" ? "Jeune Labo" : "Young Lab",
        url,
        isPartOf: { "@type": "CollectionPage", name: "AI Broadsheet Labs", url: absUrl("/labs", locale) },
        publisher: publisherRef,
        inLanguage: locale === "fr" ? "fr-CA" : "en-CA",
        hasPart: ACTIVITIES.map(a => ({ "@type": "LearningResource", name: a.title[locale], url: absUrl(`/labs/young/${a.id}`, locale), learningResourceType: "Game", isAccessibleForFree: true })),
      }],
    }),
  component: YoungHome,
});

/** The hero: a darkroom tray where pictures climb out of static, made live by the same small machine as the game. */
function HeroTray() {
  const { t } = useT();
  return (
    <Link to="/labs/young/$activity" params={{ activity: "from-static" }} className="yl-hero-tray group block w-full max-w-[250px] sm:max-w-[320px] lg:max-w-[420px]">
      <StaticLoop className="w-full" />
      <span className="mt-3 block font-extrabold group-hover:underline underline-offset-4">{t("Nobody drew this. See how it works.", "Personne n'a dessiné ça. Vois comment ça marche.")}</span>
    </Link>
  );
}

function YoungHome() {
  const { fr, pick, t } = useT();
  const hydrated = useHydrated();
  const { state } = useYoungProgress();
  const n = hydrated ? stampCount(state) : 0;

  const door = (g: Group, tone: "sky" | "coral") => (
    <Link to={g === "explorers" ? "/labs/young/explorers" : "/labs/young/makers"} className={`yl-card yl-lift group block p-5 sm:p-6 ${toneClass(tone)}`}>
      <span className="flex items-baseline justify-between gap-3 flex-wrap">
        <span className="yl-title text-[2rem] sm:text-[2.4rem] leading-none">{pick(GROUP[g].title)}</span>
        <span className="rounded-full bg-white border-2 border-ink px-3 py-0.5 font-extrabold">{pick(GROUP[g].ages)}</span>
      </span>
      <span className="block mt-3 text-[1.05rem] leading-relaxed">{pick(GROUP[g].dek)}</span>
      <span className="yl-icons mt-4 flex flex-wrap gap-2" aria-hidden="true">
        {byGroup(g).map((a, i) => { const I = ACTIVITY_ICON[a.id]; return <span key={a.id} style={{ ["--i" as string]: i }} className="grid place-items-center h-11 w-11 rounded-[12px] bg-white border-2 border-ink"><I className="h-5 w-5" /></span>; })}
      </span>
      <span className="mt-4 inline-flex items-center gap-2 font-extrabold text-[1.1rem] group-hover:underline underline-offset-4">
        {g === "explorers" ? t("Start exploring", "Commencer l'exploration") : t("Start making", "Commencer à créer")} <ArrowRight className="h-5 w-5" aria-hidden="true" />
      </span>
    </Link>
  );

  return (
    <YoungShell>
      <section className="yl-tone-sun  overflow-hidden">
        <div className="container-mw pt-6 pb-10 sm:pt-8 sm:pb-14">
          <YoungCrumbs />
          <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <p className="yl-in inline-flex items-center gap-2 rounded-full bg-white border-2 border-ink px-3 py-1 font-extrabold">
                {t("Young Lab · ages 8 to 17", "Jeune Labo · 8 à 17 ans")}
              </p>
              <h1 className="yl-title yl-in text-[2.7rem] sm:text-[4rem] lg:text-[4.6rem] leading-[0.98] mt-4 max-w-[13ch]">
                {t("How does AI work? Play and find out.", "Comment marche l'IA? Joue et découvre-le.")}
              </h1>
              <p className="yl-in mt-4 text-[1.15rem] sm:text-[1.3rem] leading-relaxed max-w-[38rem]">
                {t("Draw, sail, mix words and pull pictures out of static. Every game runs right here on your device: no account, no chat with an AI, and nothing you type or draw is sent anywhere.", "Dessine, navigue, mélange des mots et tire des images du bruit. Chaque jeu fonctionne ici, sur ton appareil : pas de compte, pas de clavardage avec une IA, et rien de ce que tu écris ou dessines n'est envoyé.")}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/labs/young/explorers" className="yl-btn yl-btn--big yl-tone-sky">{t("I'm 8 to 12", "J'ai 8 à 12 ans")} <ArrowRight className="h-5 w-5" aria-hidden="true" /></Link>
                <Link to="/labs/young/makers" className="yl-btn yl-btn--big yl-tone-coral">{t("I'm 13 to 17", "J'ai 13 à 17 ans")} <ArrowRight className="h-5 w-5" aria-hidden="true" /></Link>
                <Link to="/labs/young/classroom" className="yl-btn yl-btn--big"><GraduationCap className="h-5 w-5" aria-hidden="true" />{t("I'm a teacher", "J'enseigne")}</Link>
              </div>
            </div>
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <HeroTray />
            </div>
          </div>
        </div>
      </section>

      <div className="container-mw py-10 sm:py-14 grid gap-12 sm:gap-16">
        <section aria-labelledby="fresh">
          <h2 id="fresh" className="yl-title text-[1.9rem] sm:text-[2.5rem] leading-tight">{t("Just built. Go and break them.", "Tout neufs. Viens les mettre à l'épreuve.")}</h2>
          <p className="mt-1 text-[1.05rem] max-w-[46rem]">{t("Four new games with real, small AI inside. You can poke at every one of them.", "Quatre nouveaux jeux avec une vraie petite IA dedans. Tu peux tout essayer.")}</p>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2">
            {ACTIVITIES.filter(a => a.fresh).map(a => (
              <li key={a.id} className="flex">
                <article className={`yl-card yl-lift relative flex flex-col w-full overflow-hidden ${toneClass(a.tone)}`}>
                  <Preview id={a.id} fr={fr} />
                  <div className="p-5 flex flex-col flex-1">
                    <p className="font-bold text-[0.95rem]">{pick(GROUP[a.group].ages)} · {t(`about ${a.minutes} min`, `env. ${a.minutes} min`)}</p>
                    <h3 className="yl-title text-[1.6rem] leading-tight mt-1">
                      <Link to="/labs/young/$activity" params={{ activity: a.id }} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">{pick(a.title)}</Link>
                    </h3>
                    <p className="mt-2 leading-relaxed flex-1">{pick(a.tagline)}</p>
                    <span className="mt-4 inline-flex items-center gap-2 font-extrabold">{t("Let's play", "On joue")} <ArrowRight className="h-5 w-5" aria-hidden="true" /></span>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </section>

        <ClassChallenge />

        <section aria-labelledby="doors" className="grid gap-5">
          <h2 id="doors" className="sr-only">{t("Pick your wing", "Choisis ton aile")}</h2>
          <div className="grid gap-5 md:grid-cols-2">
            {door("explorers", "sky")}
            {door("makers", "coral")}
          </div>
        </section>

        <section aria-labelledby="passport-strip" className="yl-card bg-white p-5 sm:p-7">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="passport-strip" className="yl-title text-[1.7rem] sm:text-[2rem] leading-tight">{t("Your lab passport", "Ton passeport du labo")}</h2>
              <p className="mt-1 text-[1.05rem]">{n === 0 ? t("Finish a game to earn its stamp. Collect them all!", "Termine un jeu pour obtenir son tampon. Collectionne-les tous!") : t(`${n} of ${ACTIVITIES.length} stamps so far. Nice work!`, `${n} tampons sur ${ACTIVITIES.length} jusqu'ici. Beau travail!`)}</p>
            </div>
            <Link to="/labs/young/passport" className="yl-btn yl-tone-sun"><StampIcon className="h-5 w-5" aria-hidden="true" />{t("Open my passport", "Ouvrir mon passeport")}</Link>
          </div>
          <ul className="mt-5 grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-7 gap-3 justify-items-center">
            {ACTIVITIES.map(a => (
              <li key={a.id}>
                <Link to="/labs/young/$activity" params={{ activity: a.id }} className="block rounded-full" aria-label={pick(a.title)}>
                  <Stamp activity={a} earned={hydrated && !!state.stamps[a.id]} size={88} />
                </Link>
              </li>
            ))}
          </ul>
        </section>


        <section aria-labelledby="promise">
          <h2 id="promise" className="yl-title text-[1.9rem] sm:text-[2.3rem] leading-tight">{t("Our promise", "Notre promesse")}</h2>
          <p className="mt-1 text-[1.05rem] max-w-[46rem]">{t("Young Lab was built to be calm and safe. Learning about AI shouldn't cost you your privacy.", "Le Jeune Labo est conçu pour être calme et sûr. Apprendre l'IA ne devrait pas coûter ta vie privée.")}</p>
          <div className="mt-5"><SafetyPromise /></div>
        </section>

        <section aria-labelledby="grownups" className="yl-card yl-tone-mint p-5 sm:p-7 grid gap-5 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <h2 id="grownups" className="yl-title text-[1.7rem] sm:text-[2rem] leading-tight">{t("For parents and teachers", "Pour les parents et les enseignants")}</h2>
            <p className="mt-2 text-[1.05rem] leading-relaxed max-w-[44rem]">{t("What each game teaches, learning objectives, conversation starters, safety notes and printable activity sheets for unplugged lessons.", "Ce que chaque jeu enseigne, des objectifs d'apprentissage, des pistes de discussion, des notes de sécurité et des fiches à imprimer pour des leçons sans écran.")}</p>
          </div>
          <div className="flex flex-col gap-3">
            <Link to="/labs/young/classroom" className="yl-btn yl-btn--big yl-btn--ink"><GraduationCap className="h-5 w-5" aria-hidden="true" />{t("Classroom mode", "Mode classe")} <ArrowRight className="h-5 w-5" aria-hidden="true" /></Link>
            <Link to="/labs/young/grown-ups" className="yl-btn yl-btn--big"><HeartHandshake className="h-5 w-5" aria-hidden="true" />{t("Parents' guide", "Guide des parents")}</Link>
          </div>
        </section>
      </div>
    </YoungShell>
  );
}
