import { createFileRoute } from "@tanstack/react-router";

/** /llms.txt: a Markdown map of the site for AI assistants (see buildLlmsTxt). */
export const Route = createFileRoute("/llms.txt")({
  server: {
    handlers: {
      GET: async () => {
        const { buildLlmsTxt } = await import("@/lib/feeds.server");
        return new Response(await buildLlmsTxt(), {
          headers: { "content-type": "text/markdown; charset=utf-8", "cache-control": "public, max-age=1800" },
        });
      },
    },
  },
});
