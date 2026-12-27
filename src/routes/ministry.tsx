import { createFileRoute, redirect } from "@tanstack/react-router";

// The minister's releases and the other government releases are one page since 27 Dec 2026 (owner: "these are the same thing,
// merge them"). Older links and search results use this address (the French router keeps the /fr prefix on the redirect).
export const Route = createFileRoute("/ministry")({
  beforeLoad: () => {
    throw redirect({ to: "/government", statusCode: 301 });
  },
});
