import { createFileRoute } from "@tanstack/react-router";
import { GroupPage } from "@/components/young/GroupPage";
import { SITE } from "@/lib/site";
import { seoHead } from "@/lib/seo";

export const Route = createFileRoute("/labs/young/explorers")({
  head: ({ match }) =>
    seoHead(match, {
      title: { en: `Explorers (ages 8 to 12): Young Lab — ${SITE.name}`, fr: `Explorateurs (8 à 12 ans) : Jeune Labo — ${SITE.name}` },
      description: {
        en: "Seven in-browser games about AI for ages 8 to 12: draw for a neural network, teach a machine, sail a paper fleet, spot fakes and more. No account, no data collected.",
        fr: "Sept jeux sur l'IA pour les 8 à 12 ans : dessine pour un réseau de neurones, entraîne une machine, dirige une flotte de papier, repère les faux et plus. Sans compte, sans collecte de données.",
      },
    }),
  component: ExplorersPage,
});

function ExplorersPage() {
  return <GroupPage group="explorers" />;
}
