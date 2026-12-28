import { createFileRoute, redirect } from "@tanstack/react-router";

/** /dispatch: our newsroom summaries are the stories of the News page since 28 Dec 2026 (owner). Each summary keeps its own address. */
export const Route = createFileRoute("/dispatch/")({
  beforeLoad: () => {
    throw redirect({ to: "/news", statusCode: 301 });
  },
});
