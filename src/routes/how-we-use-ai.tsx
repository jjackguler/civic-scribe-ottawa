import { createFileRoute, redirect } from "@tanstack/react-router";

/** /how-we-use-ai: the first chapter of How we work since 28 Dec 2026 (owner). Every AI label links there. */
export const Route = createFileRoute("/how-we-use-ai")({
  beforeLoad: () => {
    throw redirect({ to: "/standards", hash: "ai", statusCode: 301 });
  },
});
