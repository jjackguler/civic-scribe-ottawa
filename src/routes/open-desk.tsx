import { createFileRoute, redirect } from "@tanstack/react-router";

/** /open-desk: the method, the film and the rules are one page since 28 Dec 2026 (owner). No #name here, so older links to a part of it still land there. */
export const Route = createFileRoute("/open-desk")({
  beforeLoad: () => {
    throw redirect({ to: "/standards", statusCode: 301 });
  },
});
