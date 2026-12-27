import { useRef, useState, type MouseEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { SectionHead, SourceList } from "@/components/LabBits";
import { useLocale } from "@/lib/locale-context";
import { SITE } from "@/lib/site";
import { absUrl, seoHead, publisherRef } from "@/lib/seo";
import { BENCHES, LABORATORY, benchPicture, laboratoryUrl } from "@/lib/laboratory";

export const Route = createFileRoute("/labs/laboratory")({
  head: ({ match }) =>
    seoHead(match, {
      title: { en: `${LABORATORY.title.en}: ten hands-on AI games in 3D — ${SITE.name} Labs`, fr: `${LABORATORY.title.fr} : dix jeux en 3D pour comprendre l'IA — ${SITE.name} Labs` },
      description: {
        en: "Walk through a 3D lab and work ten machines that show how AI learns, predicts and gets fooled. Free, for students, teachers and families.",
        fr: "Un laboratoire en 3D et dix machines à faire marcher pour voir comment l'IA apprend, prédit et se trompe. Gratuit, en classe ou en famille.",
      },
      image: absUrl(LABORATORY.picture, "en"), imageWidth: 1600, imageHeight: 900,
      imageAlt: { en: "The 3D laboratory: wooden benches, a wind tunnel and a green vault under tall windows", fr: "Le laboratoire en 3D : des paillasses de bois, une soufflerie et un coffre vert sous de hautes fenêtres" },
      jsonLd: (locale, url) => [{
        "@context": "https://schema.org",
        "@type": "LearningResource",
        name: LABORATORY.title[locale],
        description: LABORATORY.dek[locale],
        url,
        publisher: publisherRef,
        inLanguage: locale === "fr" ? "fr-CA" : "en-CA",
        learningResourceType: "Educational game",
        educationalLevel: locale === "fr" ? "8 ans et plus" : "Ages 8 and up",
        isAccessibleForFree: true,
        about: BENCHES.map(b => b.idea[locale]),
      }],
    }),
  component: LaboratoryPage,
});

function LaboratoryPage() {
  const { locale, pick } = useLocale();
  const fr = locale === "fr";
  // The room is about 6 MB, so nothing loads before someone asks for it. Wide screens open it here, small ones on the whole screen.
  const [open, setOpen] = useState(false);
  const url = laboratoryUrl(locale), room = useRef<HTMLElement>(null);
  const enter = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || window.innerWidth < 900) return;
    e.preventDefault(); setOpen(true);
    requestAnimationFrame(() => room.current?.scrollIntoView({ block: "start" }));
  };

  return (
    <PageShell>
      <div className="lab">
        <section className="container-mw pt-6 sm:pt-8">
          <Link to="/labs" className="inline-flex items-center gap-1.5 text-[0.95rem] font-semibold hover:underline"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> {fr ? "Tous les labos" : "All the labs"}</Link>
          <h1 className="lab-h mt-4 text-[2.7rem] sm:text-[4rem] leading-[0.98]">{pick(LABORATORY.title)}</h1>
          <p className="mt-3 max-w-[44rem] text-[1.14rem] leading-relaxed">{pick(LABORATORY.dek)}</p>
        </section>

        <section ref={room} className="lab-window mt-6" aria-label={fr ? "Le laboratoire en 3D" : "The 3D laboratory"}>
          {open ? (
            <iframe key={locale} src={url} title={fr ? "Le laboratoire en 3D" : "The 3D laboratory"} allow="autoplay; fullscreen" />
          ) : (
            <>
              <img src={LABORATORY.picture} alt={fr ? "La salle du laboratoire, avec ses paillasses de bois et ses machines de laiton" : "The laboratory room, with wooden benches and brass machines"} width="1600" height="900" fetchPriority="high" decoding="async" />
              <a href={url} className="lab-pill is-full" onClick={enter}>
                {fr ? "Entrer dans le laboratoire" : "Enter the laboratory"} <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </a>
            </>
          )}
        </section>
        <div className="container-mw">
          <p className="mt-3 text-[0.98rem] leading-relaxed">
            {fr ? "Marche sur ordinateur, tablette et téléphone, au clavier aussi. Le bouton « Version légère » retire la 3D. " : "Works on a computer, a tablet or a phone, and from the keyboard. The “Lighter version” button takes the 3D away. "}
            <a href={url} className="font-semibold text-lake underline underline-offset-2">{fr ? "Ouvrir en plein écran" : "Open full screen"}</a>
          </p>
        </div>

        <section className="lab-band" aria-labelledby="benches-title">
          <div className="container-mw">
            <div className="lab-head">
              <h2 id="benches-title" className="lab-h">{fr ? "Dix paillasses, dix idées" : "Ten benches, ten ideas"}</h2>
              <p>{fr ? "Chaque image ouvre le laboratoire devant cette machine." : "Each picture opens the laboratory at that machine."}</p>
            </div>
            <ol className="lab-grid">
              {BENCHES.map((b, i) => (
                <li key={b.id} className={`lab-card ${i < 4 ? "is-half" : "is-third"}`}>
                  <div className="lab-art is-bench"><img src={benchPicture(b.id, locale)} alt="" width="800" height="500" loading="lazy" decoding="async" /></div>
                  <div className="lab-card-tx">
                    <p className="text-[0.9rem] font-bold">{pick(b.idea)} · {fr ? `dès ${parseInt(b.ages)} ans` : `ages ${b.ages}`}</p>
                    <h3 className="lab-h mt-1"><a href={laboratoryUrl(locale, b.id)} className="lab-cover">{pick(b.name)}</a></h3>
                    <p className="mt-2 leading-relaxed">{pick(b.what)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="lab-band lab-sky" aria-labelledby="class-title">
          <div className="container-mw">
            <h2 id="class-title" className="lab-h">{fr ? "En classe ou à la maison" : "In class or at home"}</h2>
            <div className="mt-5 grid gap-6 text-[1.05rem] leading-relaxed md:grid-cols-3">
              <p><strong>{fr ? "Une paillasse à la fois. " : "One bench at a time. "}</strong>{fr ? "Chacune a son propre lien : ouvrez-le au tableau, laissez deux élèves jouer et demandez aux autres de prédire la suite." : "Each has its own link: open it on the board, let two students play and have the others predict what comes next."}</p>
              <p><strong>{fr ? "Attendez l'erreur. " : "Wait for the mistake. "}</strong>{fr ? "Les machines se trompent exprès. La meilleure question vient alors : qu'est-ce qu'elle a vraiment appris?" : "The machines get things wrong on purpose. That is when to ask the best question: what did it really learn?"}</p>
              <p><strong>{fr ? "Rien n'est recueilli. " : "Nothing is collected. "}</strong>{fr ? "Pas de compte, pas de robot conversationnel. Ce que l'on fait dans la salle reste dans ce navigateur." : "No account and no chatbot. What you do in the room stays in this browser."}</p>
            </div>
          </div>
        </section>

        <section className="container-mw lab-band" aria-labelledby="after-title">
          <SectionHead id="after-title" title={fr ? "Ce qui nous a inspirés" : "What inspired us"} />
          <p className="mt-5 max-w-[46rem] text-[1.05rem] leading-relaxed">
            {fr
              ? "Chaque paillasse part d'une idée qu'un jeu ou une expérience connue enseigne bien. Les règles, les textes, les images et le code sont les nôtres, et ces projets ne sont pas liés à nous. La salle est une illustration en 3D faite avec l'IA, pas la photo d'un vrai laboratoire. Les machines sont des modèles simplifiés pour apprendre."
              : "Each bench starts from an idea that a well-known game or experiment teaches well. The rules, words, pictures and code are our own, and those projects are not connected to us. The room is a 3D illustration made with AI, not a photo of a real laboratory. The machines are simplified teaching models."}
          </p>
          <SourceList items={BENCHES.map(b => ({ title: b.after.name, url: b.after.url, note: `${b.after.by} · ${pick(b.name)}` }))} />
          <p className="mt-6"><Link to="/corrections" className="font-semibold text-lake hover:underline">{fr ? "Signaler une erreur" : "Report a problem"}</Link></p>
        </section>
      </div>
    </PageShell>
  );
}
