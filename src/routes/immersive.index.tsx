import { createFileRoute, Link } from "@tanstack/react-router";
import { FlyMap } from "@/components/editions/FlyMap";
import { PageShell } from "@/components/PageShell";
import { CollageBand } from "@/components/editions/Collage";
import { Turn } from "@/components/editions/Section";
import { getNewsroomFast, useNewsroom } from "@/lib/newsroom";
import { useLocale } from "@/lib/locale-context";
import { SITE } from "@/lib/site";
import { absUrl, seoHead } from "@/lib/seo";
import { CASES } from "@/lib/immersive";
import { CHERNOBYL } from "@/lib/immersive-chernobyl";
import { TITANIC } from "@/lib/immersive-titanic";

export const Route = createFileRoute("/immersive/")({
  loader: () => getNewsroomFast(800),
  head: ({ match }) =>
    seoHead(match, {
      title: {
        en: `Immersive Journalism: walk into the story — ${SITE.name}`,
        fr: `Journalisme immersif : entrez dans la nouvelle — ${SITE.name}`,
      },
      description: {
        en: "One map of the day's AI news, and historic cases you can walk through: reconstructed places, explained mechanisms and the records behind every claim. Chernobyl, 1986, Titanic, 1912, and Challenger, 1986.",
        fr: "Une carte des nouvelles du jour en IA, et des affaires historiques à parcourir : lieux reconstitués, mécanismes expliqués et les documents derrière chaque affirmation. Tchernobyl, 1986, Titanic, 1912, et Challenger, 1986.",
      },
      image: absUrl(TITANIC.og, "en"),
      imageWidth: 1200,
      imageHeight: 630,
    }),
  component: ImmersiveHub,
});

function ImmersiveHub() {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const { data } = useNewsroom(Route.useLoaderData());

  return (
    <PageShell>
      <h1 className="sr-only">{fr ? "Le journalisme immersif d'AI Broadsheet" : "Immersive Journalism from AI Broadsheet"}</h1>
      <CollageBand id="immersive" low />
      <FlyMap items={data?.items ?? []} />
      <div className="ed">
        <section className="how"><div className="w">
          <h2>{fr ? "Comment lire cette page" : "How this page works"}</h2>
          <ul>
            <li><b>{fr ? "Une carte, une caméra." : "One map, one camera."}</b> {fr ? "Chaque dossier commence par le monde entier : vous savez où vous êtes avant d'arriver." : "Every case starts with the whole world, so you know where you are before you arrive."}</li>
            <li><b>{fr ? "Chaque point orange ouvre quelque chose." : "Every orange point opens something."}</b> {fr ? "De loin, une nouvelle, placée dans la première ville que son texte nomme. Sur le pas de tir, un endroit où se tenir." : "Far away it is a news story, placed at the first city its text names. On the pad it is a place to stand."}</li>
            <li><b>{fr ? "Ce qui est reconstitué est indiqué." : "We say what is rebuilt."}</b> {fr ? "Les vues du pas de tir sont des reconstitutions Unreal Engine, d'après les modèles et les photos de la NASA. Bien des dimensions et des positions sont des estimations. Le sol vient d'un relevé de l'USGS de 2018." : "The pad views are Unreal Engine reconstructions from NASA models and photographs. Many sizes and positions are estimates. The ground is a 2018 USGS survey."}</li>
          </ul>
        </div></section>
      </div>

      <section className="container-mw mt-14 grid gap-10">
        {[CHERNOBYL, TITANIC, ...CASES].map(lead => (
          <Link key={lead.slug} to="/immersive/$slug" params={{ slug: lead.slug }} className="group grid lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] border border-ink overflow-hidden">
            <div className="relative aspect-[16/9] lg:aspect-auto lg:min-h-[420px] bg-black overflow-hidden">
              <img src={lead.hero} alt={lead.heroAlt} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
            </div>
            <div className="p-6 sm:p-8 flex flex-col" lang="en">
              <p className="font-bold text-[0.95rem]">{lead.kicker}</p>
              <h2 className="masthead-serif text-[2.2rem] sm:text-[2.8rem] leading-[1] mt-2 text-ink">{lead.title}</h2>
              <p className="dek text-[1.08rem] mt-3">{lead.dek}</p>
              <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-[0.9rem]">
                {lead.facts.slice(0, 4).map(f => (
                  <div key={f.k} className="border-t border-line pt-2"><dt className="font-bold">{f.k}</dt><dd className="mt-0.5">{f.v}</dd></div>
                ))}
              </dl>
              <span className="mt-auto pt-6"><span className="ed-btn is-full" lang={fr ? "fr" : "en"}>{fr ? "Ouvrir le dossier (en anglais)" : "Open the case file"}</span></span>
            </div>
          </Link>
        ))}
      </section>

      <section className="container-mw mt-16 mb-16 grid gap-10 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div>
          <h2 className="masthead-serif text-[2.2rem] leading-none text-ink">{fr ? "Nos règles de reconstitution" : "Our rules for reconstruction"}</h2>
          <ul className="font-serif text-[1.1rem] leading-relaxed list-disc pl-5 space-y-1.5 mt-4 text-ink">
            {(fr ? [
              "Une reconstitution est indiquée comme telle, jamais présentée comme des images d'archives.",
              "Chaque affirmation cite un document nommé; une estimation est appelée une estimation.",
              "Les personnes n'apparaissent que comme auteurs ou sujets de documents. Nous ne devinons aucun motif et n'attribuons aucune faute.",
              "Les pertes de vie sont dites simplement. Les derniers instants ne sont jamais montrés ni recréés.",
              "L'usage de l'IA est indiqué dans chaque dossier, avec ce qu'elle a fait et ce que des personnes doivent encore vérifier.",
            ] : [
              "Reconstructions are labelled as reconstructions, never presented as footage.",
              "Every claim cites a named record; estimates are said to be estimates.",
              "People appear only as authors or subjects of records. We do not guess at motives or assign blame.",
              "Loss of life is stated plainly. Final moments are never shown or recreated.",
              "AI use is disclosed in each case, with what it did and what people still need to check.",
            ]).map(x => <li key={x}>{x}</li>)}
          </ul>
        </div>
        <div className="bg-black text-white p-6 sm:p-8 self-start">
          <p className="masthead-serif text-[1.7rem] leading-tight">{fr ? "Le prochain dossier est en production." : "The next case file is in production."}</p>
          <p className="mt-3">{fr ? "Une erreur dans un dossier?" : "Spotted an error in a case?"} <Link to="/corrections" className="font-semibold underline underline-offset-4">{fr ? "Dites-le-nous" : "Tell us"}</Link>{fr ? ", nous la corrigerons publiquement." : ", and we correct it in public."}</p>
        </div>
      </section>
      <Turn page="/immersive" />
    </PageShell>
  );
}
