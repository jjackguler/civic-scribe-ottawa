import { createFileRoute, redirect } from "@tanstack/react-router";

/** /podcast: After the Headline opens the listening page since 28 Dec 2026 (owner). No #name here, so a link to one episode (/podcast#id) still lands on it. */
export const Route = createFileRoute("/podcast")({
  beforeLoad: () => {
    throw redirect({ to: "/listen", statusCode: 301 });
  },
});
