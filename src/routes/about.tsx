import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { PageShell } from "@/components/PageShell";
import { Folio } from "@/components/editions/Section";
import { Chapter, Chapters } from "@/components/about/Chapters";
import { Manifesto } from "@/components/about/Manifesto";
import { Values } from "@/components/about/Values";
import { VERSION } from "@/lib/about/manifesto";
import { editorMailto } from "@/lib/contact";
import { useLocale } from "@/lib/locale-context";
import { SITE } from "@/lib/site";
import { seoHead, absUrl, ORIGIN, organizationLd, publisherRef } from "@/lib/seo";

/** /about: who makes the paper, who owns it and what it stands for. /values and /manifesto are chapters here. */
export const Route = createFileRoute("/about")({
  head: ({ match }) =>
    seoHead(match, {
      title: { en: `About AI Broadsheet: who we are, who owns us — ${SITE.name}`, fr: `À propos d'AI Broadsheet : qui nous sommes — ${SITE.name}` },
      description: {
        en: `AI Broadsheet is a bilingual Canadian AI publication, published by GEN:A Labs in Ottawa and edited by ${SITE.editor.name}. Ownership, funding, values, manifesto and how to reach us.`,
        fr: `AI Broadsheet est une publication canadienne bilingue sur l'IA, publiée par GEN:A Labs à Ottawa et dirigée par ${SITE.editor.name}. Propriété, financement, valeurs, manifeste et contact.`,
      },
      breadcrumbs: [{ name: { en: "About", fr: "À propos" }, path: "/about" }],
      jsonLd: locale => [organizationLd(locale), {
        "@context": "https://schema.org",
        "@type": "AboutPage",
        url: absUrl("/about", locale),
        about: { "@id": `${ORIGIN}/#organization` },
        mainEntity: {
          "@type": "Person",
          "@id": `${ORIGIN}/#editor`,
          name: SITE.editor.name,
          alternateName: [...SITE.editor.alternateName],
          jobTitle: SITE.editor.role[locale],
          worksFor: { "@id": `${ORIGIN}/#organization` },
          description: SITE.editor.bio[locale],
        },
      }, {
        "@context": "https://schema.org",
        "@type": "Article",
        url: `${absUrl("/about", locale)}#manifesto`,
        headline: locale === "fr" ? "Le manifeste Open Desk" : "The Open Desk manifesto",
        inLanguage: locale === "fr" ? "fr-CA" : "en-CA",
        version: VERSION,
        author: { "@type": "Person", name: SITE.editor.name },
        publisher: publisherRef,
        publishingPrinciples: absUrl("/standards", locale),
      }],
    }),
  component: About,
});

function About() {
  const { locale, pick } = useLocale();
  const fr = locale === "fr", ed = SITE.editor, mail = editorMailto();
  return (
    <PageShell>
      <Folio title={fr ? "À propos" : "About us"}>
        <ul className="dk">
          <li><a href="#ownership">{fr ? "Propriété" : "Ownership"}</a></li>
          <li><Link to="/standards">{fr ? "Notre méthode" : "How we work"}</Link></li>
          <li><Link to="/corrections">Corrections</Link></li>
          <li><a href="#contact">{fr ? "Nous joindre" : "Contact"}</a></li>
        </ul>
      </Folio>
      <div className="ed ab"><div className="w">
        <p className="ab-h">{fr ? "Des nouvelles sur l'IA, pour les gens." : "News about AI, for people."}</p>
        <div className="ab-w">
          <p className="ab-d">{fr
            ? "Une publication canadienne indépendante et bilingue sur l'intelligence artificielle et ses effets sur les personnes, portée par le journalisme, le cinéma et de nouvelles formes de récit."
            : "An independent, bilingual Canadian publication about artificial intelligence and its impact on people, told through journalism, filmmaking and new forms of storytelling."}</p>
          <section id="who">
            <h2>{ed.name}</h2>
            <p className="ab-n">{pick(ed.role)}</p>
            <p>{pick(ed.bio)}</p>
            {mail && <p className="ab-n"><a href={mail}>{SITE.email.editor}</a></p>}
          </section>
          <Ownership />
        </div>
      </div></div>
      <Chapters>
        <Chapter n={1} id="values" title={fr ? "Nos valeurs" : "What we stand for"} line={fr ? "Les droits de la personne d'abord, l'égale dignité, et ni peur ni battage." : "Human rights first, equal dignity, and neither fear nor hype."}><Values /></Chapter>
        <Chapter n={2} id="how-we-work" title={fr ? "Une petite rédaction" : "A small newsroom"} line={fr ? "Qui fait le journal, avec quels outils." : "Who makes the paper, and with what tools."}><HowWeWork /></Chapter>
        <Chapter n={3} id="manifesto" title={fr ? "Le manifeste Open Desk" : "The Open Desk manifesto"} line={fr ? "Douze thèses pour un journalisme à vérifier plutôt qu'à croire." : "Twelve theses for journalism you can check instead of believe."}><Manifesto /></Chapter>
      </Chapters>
      <Contact />
    </PageShell>
  );
}

function Ownership() {
  const { locale } = useLocale();
  const fr = locale === "fr", pub = SITE.publisher;
  return (
    <section id="ownership">
      <h2>{fr ? "Propriété et financement" : "Ownership and funding"}</h2>
      <p>
        {fr ? `${SITE.name} appartient à ` : `${SITE.name} is owned and published by `}
        <a href={pub.url} rel="noopener">{pub.name}</a>
        {fr
          ? `, une entreprise de ${pub.city} (${pub.region}, ${pub.country}) fondée par ${SITE.editor.name}, qui la publie.`
          : `, a company in ${pub.city}, ${pub.region}, ${pub.country}, founded by ${SITE.editor.name}.`}
      </p>
      <p>{fr
        ? "Aujourd'hui, le site n'affiche aucune publicité payante : la publicité Google est désactivée et aucune campagne directe n'est en cours."
        : "Today the site carries no paid advertising: Google advertising is switched off and no direct campaigns are running."}</p>
      <p>{fr
        ? "Les revenus futurs pourraient venir de commanditaires fondateurs de notre infolettre hebdomadaire et d'annonces clairement identifiées, selon des règles publiées. Les commanditaires ne choisissent ni ne voient jamais notre couverture."
        : "Future revenue may come from founding sponsors of our weekly newsletter and from clearly labelled advertising, under published rules. Sponsors never choose or preview our coverage."}{" "}
        <Link to="/advertise">{fr ? "Commanditaires fondateurs" : "Founding sponsors"}</Link></p>
      <p className="ab-n">
        {fr ? "Nos textes « De notre pupitre » sont réalisés dans " : "Our “From our desk” pieces are made in "}
        <a href={SITE.studio.url} rel="noopener">{SITE.studio.name}</a>
        {fr ? ", l'application de rédaction de GEN:A Labs." : ", GEN:A Labs' newsroom app."}
      </p>
    </section>
  );
}

function HowWeWork() {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const parts: { h: string; p: ReactNode }[] = [
    {
      h: fr ? "Une rédaction dirigée par l'éditeur" : "An editor-led newsroom",
      p: fr
        ? `Le fondateur et responsable éditorial, ${SITE.editor.name}, définit la ligne éditoriale et les priorités de la publication. Il apporte son expérience du journalisme et du cinéma et répond du travail publié et des corrections. Une petite équipe se constitue progressivement avec des étudiants universitaires bénévoles, autour d'entretiens et de projets journalistiques.`
        : `Founder and editor ${SITE.editor.name} sets the editorial direction and the publication's priorities. He brings together his journalism and filmmaking experience and is responsible for published work and corrections. A small team is taking shape with volunteer university students, beginning with interviews and reporting projects.`,
    },
    {
      h: fr ? "Journalisme, IA et création" : "Journalism, AI and creative production",
      p: <>{fr
        ? "Nous associons articles, entretiens, courts documentaires et explications visuelles. L'IA soutient certaines étapes de recherche, de rédaction, de traduction et de création; chaque élément produit avec son aide est signalé, et la responsabilité éditoriale reste humaine."
        : "We bring together articles, interviews, short documentaries and visual explainers. AI supports parts of our research, writing, translation and creative work; everything made with its help is labelled, and editorial responsibility remains human."}{" "}
        <Link to="/standards" hash="ai">{fr ? "Comment nous utilisons l'IA" : "How we use AI"}</Link></>,
    },
    {
      h: fr ? "Journalisme immersif" : "Immersive journalism",
      p: <>{fr
        ? "Nous développons aussi des expériences de journalisme immersif avec Unreal Engine, Blender et des méthodes de création assistées par l'IA. Des événements et des lieux historiques prennent forme en environnements 3D et en récits à 360 degrés. Les reconstitutions sont clairement identifiées."
        : "We are also developing immersive journalism experiences with Unreal Engine, Blender and AI-assisted creative workflows. Historical events and locations take shape as 3D environments and 360-degree narratives. Reconstructions are clearly identified."}{" "}
        <Link to="/immersive">{fr ? "Explorer" : "Explore"}</Link></>,
    },
  ];
  return (
    <>
      <p className="ab-d">{fr
        ? "Nous développons Open Desk Journalism, une démarche centrée sur les personnes qui associe jugement éditorial, collaboration et nouvelles formes de récit. Nous nous intéressons à ce que l'IA change dans le travail, les droits et la vie quotidienne, au Canada et ailleurs."
        : "We are developing Open Desk Journalism, a human-centred approach combining editorial judgment, collaboration and new forms of storytelling. Our focus is what AI changes in people's work, rights and everyday lives, in Canada and beyond."}</p>
      {parts.map(x => <section key={x.h} className="ab-r"><h3>{x.h}</h3><div><p>{x.p}</p></div></section>)}
    </>
  );
}

function Contact() {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const rows: [string, ReactNode][] = [
    [fr ? "Rédaction et corrections" : "Editor and corrections", <a key="e" href={`mailto:${SITE.email.editor}`}>{SITE.email.editor}</a>],
    [fr ? "Général et commandites" : "General and sponsorship", <a key="g" href={`mailto:${SITE.email.general}`}>{SITE.email.general}</a>],
    [fr ? "Tuyaux et propositions" : "Tips and pitches", <Link key="t" to="/tips">{fr ? "Envoyer un tuyau" : "Send a tip"}</Link>],
    [fr ? "Éditeur" : "Publisher", <a key="p" href={SITE.publisher.url} rel="noopener">{SITE.publisher.name} · buildgena.ca</a>],
  ];
  return (
    <section id="contact" className="ed ab" aria-labelledby="contact-h"><div className="w ab-c">
      <h2 id="contact-h">{fr ? "Nous joindre" : "Contact"}</h2>
      <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    </div></section>
  );
}
