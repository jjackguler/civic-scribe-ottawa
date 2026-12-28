import { createFileRoute, redirect } from "@tanstack/react-router";

/** /today: the day in 60 seconds is a part of The Brief since 28 Dec 2026 (owner). It shows what the newsroom published here, no links out. */
export const Route = createFileRoute("/today")({
  beforeLoad: () => {
    throw redirect({ to: "/app", search: { sixty: 1 }, statusCode: 301 });
  },
});
