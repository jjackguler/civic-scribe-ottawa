import { createFileRoute, redirect } from "@tanstack/react-router";

/** /manifesto: a chapter of About us since 28 Dec 2026 (owner). The text is unchanged. */
export const Route = createFileRoute("/manifesto")({
  beforeLoad: () => {
    throw redirect({ to: "/about", hash: "manifesto", statusCode: 301 });
  },
});
