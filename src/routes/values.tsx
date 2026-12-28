import { createFileRoute, redirect } from "@tanstack/react-router";

/** /values: a chapter of About us since 28 Dec 2026 (owner). */
export const Route = createFileRoute("/values")({
  beforeLoad: () => {
    throw redirect({ to: "/about", hash: "values", statusCode: 301 });
  },
});
