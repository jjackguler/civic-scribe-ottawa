import { createFileRoute, notFound } from "@tanstack/react-router";
import { lazy, Suspense, type ComponentType } from "react";
import { ActivityHeader, BackToGroup, BigIdea, YoungShell, useT } from "@/components/YoungLab";
import { Preview } from "@/components/young/Previews";
import { GameEnd } from "@/components/young/GameEnd";
import { SITE } from "@/lib/site";
import { seoHead, absUrl, publisherRef } from "@/lib/seo";
import { GROUP, activityById, type ActivityId } from "@/lib/young-lab";

const GAMES: Record<ActivityId, ComponentType> = {
  "ai-or-not": lazy(() => import("@/components/young/AiOrNot").then(m => ({ default: m.AiOrNot }))),
  "teach-the-machine": lazy(() => import("@/components/young/TeachMachine").then(m => ({ default: m.TeachMachine }))),
  "spot-the-fake": lazy(() => import("@/components/young/SpotFake").then(m => ({ default: m.SpotFake }))),
  "prompt-kitchen": lazy(() => import("@/components/young/PromptKitchen").then(m => ({ default: m.PromptKitchen }))),
  "fair-or-unfair": lazy(() => import("@/components/young/FairOrUnfair").then(m => ({ default: m.FairOrUnfair }))),
  "next-word": lazy(() => import("@/components/young/NextWord").then(m => ({ default: m.NextWord }))),
  "privacy-check": lazy(() => import("@/components/young/PrivacyCheck").then(m => ({ default: m.PrivacyCheck }))),
  "chatbot-rules": lazy(() => import("@/components/young/ChatbotRules").then(m => ({ default: m.ChatbotRules }))),
  "career-paths": lazy(() => import("@/components/young/Careers").then(m => ({ default: m.Careers }))),
  "doodle-guess": lazy(() => import("@/components/young/DoodleGuess").then(m => ({ default: m.DoodleGuess }))),
  "paper-fleet": lazy(() => import("@/components/young/PaperFleet").then(m => ({ default: m.PaperFleet }))),
  "word-mixer": lazy(() => import("@/components/young/WordMixer").then(m => ({ default: m.WordMixer }))),
  "from-static": lazy(() => import("@/components/young/FromStatic").then(m => ({ default: m.FromStatic }))),
  "claim-check": lazy(() => import("@/components/young/ClaimCheck").then(m => ({ default: m.ClaimCheck }))),
};

export const Route = createFileRoute("/labs/young/$activity")({
  loader: ({ params }) => {
    const a = activityById(params.activity);
    if (!a) throw notFound();
    return { id: a.id };
  },
  head: ({ match, params }) => {
    const a = activityById(params.activity);
    if (!a) return seoHead(match, { title: SITE.name, description: SITE.description, noindex: true });
    return seoHead(match, {
      title: { en: `${a.title.en}: a Young Lab game — ${SITE.name}`, fr: `${a.title.fr} : un jeu du Jeune Labo — ${SITE.name}` },
      description: a.tagline,
      jsonLd: (locale, url) => [{
        "@context": "https://schema.org",
        "@type": "LearningResource",
        name: a.title[locale],
        description: a.tagline[locale],
        url,
        learningResourceType: "Game",
        interactivityType: "active",
        educationalLevel: GROUP[a.group].ages[locale],
        teaches: a.objectives.map(o => o[locale]),
        timeRequired: `PT${a.minutes}M`,
        inLanguage: locale === "fr" ? "fr-CA" : "en-CA",
        isAccessibleForFree: true,
        provider: publisherRef,
        isPartOf: { "@type": "CollectionPage", name: locale === "fr" ? "Jeune Labo" : "Young Lab", url: absUrl("/labs/young", locale) },
      }],
    });
  },
  component: ActivityPage,
});

function ActivityPage() {
  const { id } = Route.useLoaderData();
  const { fr } = useT();
  const a = activityById(id)!;
  const Game = GAMES[a.id];
  return (
    <YoungShell>
      <ActivityHeader a={a} art={a.fresh ? <Preview id={a.id} fr={fr} /> : undefined} />
      <div className="container-mw py-8 sm:py-10">
        <Suspense fallback={<div className="min-h-[24rem]" aria-busy="true" />}>
          <Game key={a.id} />
        </Suspense>
        <BigIdea a={a} />
        <GameEnd a={a} />
        <div className="mt-6"><BackToGroup group={a.group} /></div>
      </div>
    </YoungShell>
  );
}
