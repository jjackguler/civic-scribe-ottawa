import { createFileRoute, redirect } from "@tanstack/react-router";

/** /watch: the wall of other channels' videos is gone since 28 Dec 2026 (owner). Watch is our own films. */
export const Route = createFileRoute("/watch")({
  beforeLoad: () => {
    throw redirect({ to: "/originals", statusCode: 301 });
  },
});
