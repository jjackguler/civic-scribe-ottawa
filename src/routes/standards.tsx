import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { CollageBand } from "@/components/editions/Collage";
import { Folio } from "@/components/editions/Section";
import { AiUse } from "@/components/about/AiUse";
import { Chapter, Chapters, Rules } from "@/components/about/Chapters";
import { DeskAtWork, Promises } from "@/components/about/OpenDesk";
import { ExplainerVideo, EXPLAINER } from "@/components/ExplainerVideo";
import { StatusLegend } from "@/components/Ledger";
import { QA } from "@/lib/about/ai-use";
import { PROTOCOL, PROTOCOL_AFTER, RULES } from "@/lib/about/standards";
import { useLocale } from "@/lib/locale-context";
import { SITE } from "@/lib/site";
import { seoHead, faqLd, absUrl, publisherRef, ORIGIN } from "@/lib/seo";

const V = SITE.openDesk.protocolVersion;

/** /standards: how the paper works. /open-desk and /how-we-use-ai are chapters here. */
export const Route = createFileRoute("/standards")({
  head: ({ match }) =>
    seoHead(match, {
      title: { en: `How we work: our standards and how we use AI — ${SITE.name}`, fr: `Notre méthode : nos normes et notre usage de l'IA — ${SITE.name}` },
      description: {
        en: `How ${SITE.name} works: where AI helps and how it is labelled, how a claim is tested under the Open Desk protocol v${V}, right of reply, second reading and corrections.`,
        fr: `Comment travaille ${SITE.name} : où l'IA intervient et comment c'est signalé, comment une affirmation est vérifiée selon le protocole Open Desk v${V}, droit de réponse et corrections.`,
      },
      image: `${ORIGIN}${EXPLAINER.poster}`,
      imageWidth: 1280,
      imageHeight: 720,
      breadcrumbs: [{ name: { en: "How we work", fr: "Notre méthode" }, path: "/standards" }],
      jsonLd: (l, url) => [
        {
          "@context": "https://schema.org",
          "@type": "VideoObject",
          name: l === "fr" ? "Open Desk : la méthode en 3 minutes 30" : "Open Desk, explained in 3½ minutes",
          description: "How a claim moves through the Open Desk: capture, break down, match, test, verdict, publish, reopen. Fictional example case.",
          thumbnailUrl: [`${ORIGIN}${EXPLAINER.poster}`],
          contentUrl: `${ORIGIN}${EXPLAINER.src}`,
          uploadDate: EXPLAINER.uploadDate,
          duration: EXPLAINER.duration,
          inLanguage: "en",
          publisher: publisherRef,
          url,
        },
        { "@context": "https://schema.org", "@type": "AboutPage", url, name: "Open Desk Journalism", publisher: publisherRef, publishingPrinciples: absUrl("/standards", l) },
        faqLd(l, QA),
      ],
    }),
  component: Standards,
});

function Standards() {
  const { locale } = useLocale();
  const fr = locale === "fr";
  return (
    <PageShell>
      <CollageBand id="desk" low />
      <Folio title="Open Desk" page="/standards">
        <ul className="dk">
          <li><a href="#ai">{fr ? "Notre usage de l'IA" : "How we use AI"}</a></li>
          <li><a href="#statuses">{fr ? "Les cinq résultats" : "The five results"}</a></li>
          <li><Link to="/ledger">{fr ? "Le registre" : "The ledger"}</Link></li>
          <li><Link to="/corrections">Corrections</Link></li>
        </ul>
      </Folio>
      <div className="ed ab"><div className="w ab-v">
        <div>
          <p className="ab-h is-mid">{fr ? "Nous ne vous demandons pas de nous croire. Nous vous montrons le dossier." : "We don’t ask you to trust us. We show you the record."}</p>
          <p className="ab-d">{fr
            ? "Le journalisme Open Desk est une façon de faire du journalisme où chaque lecteur peut suivre qui a fait une affirmation importante, quelles preuves l'étayent ou la contredisent, ce qu'un responsable humain a vérifié, et pourquoi l'information a changé depuis."
            : "Open Desk Journalism is a way of reporting in which any reader can follow who made an important claim, what evidence supports or contradicts it, what a human editor checked, and why the information has changed since."}</p>
        </div>
        <ExplainerVideo compact />
      </div></div>
      <Chapters>
        <Chapter n={1} id="ai" title={fr ? "Comment nous utilisons l'IA" : "How we use AI"} line={fr ? "Les étiquettes, ce que nous ne faisons jamais, et qui en répond." : "The labels, what we never do, and who answers for it."}><AiUse /></Chapter>
        <Chapter n={2} id="desk" title={fr ? "Une affirmation, étape par étape" : "A claim, step by step"} line={fr ? "Comment une affirmation traverse le pupitre, et pourquoi nous le faisons." : "How a claim moves through the desk, and why we do this."}><DeskAtWork /></Chapter>
        <Chapter n={3} id="promises" title={fr ? "Ce que nous promettons" : "What we promise"} line={fr ? "Six engagements, nos cibles, et ce que nous ne prétendons pas." : "Six commitments, our targets, and what we don't claim."}><Promises /></Chapter>
        <Chapter n={4} id="protocol" title={fr ? "Le protocole" : "The protocol"} line={fr ? `Version ${V}. Ce que nous consignons, comment nous le vérifions, qui signe.` : `Version ${V}. What we record, how we test it, who signs.`}>
          <p className="ab-d">{fr
            ? "Ces normes découlent de nos valeurs : la démocratie, les droits de la personne, l'égale dignité, la liberté de croyance et de conscience — y compris de ne pas croire — et la sécurité des enfants et des familles. "
            : "These standards follow from our values: democracy, human rights, equal dignity, freedom of belief and conscience — including non-belief — and safety for children and families. "}
            <Link to="/about" hash="values">{fr ? "Lire nos valeurs" : "Read what we stand for"}</Link></p>
          <Rules rules={PROTOCOL} />
          <section id="statuses" className="ab-r">
            <h3>{fr ? "Les cinq résultats" : "The five results"}</h3>
            <div>
              <p>{fr
                ? "Chaque dossier affiche un seul tampon : ce que montrent les éléments de preuve. Dessous, deux petites lignes disent où en est l'examen (en cours de vérification, sous surveillance, suivi actif terminé) et où en est le droit de réponse. « Aucune conclusion à ce stade » précise toujours pourquoi : données insuffisantes, ou échéance de vérification non atteinte."
                : "Each record shows one stamp: what the evidence shows. Under it, two small lines say where the review stands (being tested, monitoring, active follow-up closed) and where the right of reply stands. “No conclusion yet” always says why: not enough evidence yet, or the test date has not come."}</p>
              <p>{fr
                ? "La concordance avec la source de l'entreprise ne suffit jamais pour « Étayée » : il faut un élément indépendant. Nos anciens tampons correspondent ainsi : Affirmation d'entreprise → Déclaration consignée, Pas encore prouvé → Aucune conclusion à ce stade, Vérifié → Étayée par les éléments disponibles."
                : "A match with the company's own source is never enough for “Supported”: it needs independent evidence. Our earlier stamps carry over as: Company claim → Recorded, not yet tested; Not yet proven → No conclusion yet; Checked → Supported by the evidence."}</p>
              <p>{fr ? "Pas de pourcentage de vérité. Un résultat peut évoluer dans un sens comme dans l'autre quand de nouveaux éléments arrivent." : "No truth percentage. A result can move either way as new evidence arrives."}</p>
              <StatusLegend />
            </div>
          </section>
          <Rules rules={PROTOCOL_AFTER} />
        </Chapter>
        <Chapter n={5} id="rules" title={fr ? "Nos règles de tous les jours" : "Our everyday rules"} line={fr ? "Exactitude, résumés, opinion, publicité et corrections." : "Accuracy, summaries, opinion, advertising and corrections."}><Rules rules={RULES} /></Chapter>
      </Chapters>
    </PageShell>
  );
}
