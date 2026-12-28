import { createFileRoute, redirect } from "@tanstack/react-router";

/** /interviews: a part of the listening page since 28 Dec 2026 (owner). */
export const Route = createFileRoute("/interviews")({
  beforeLoad: () => {
    throw redirect({ to: "/listen", hash: "interviews", statusCode: 301 });
  },
});
