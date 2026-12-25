/**
 * What the newspaper's own Cloudflare Worker adds around the built site: the parts Lovable's
 * hosting does for aibroadsheet.com today (one https address, security headers, fresh HTML).
 * Copied into the build by prepare-site-host.mjs; tested by site-host-test.mjs.
 */
export const DOMAIN = "aibroadsheet.com";

export const SECURITY_HEADERS = {
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
};

/** The address to send a reader to, or null when they are already at the right one. */
export function canonicalTarget(href) {
  const url = new URL(href);
  if (url.hostname !== DOMAIN && url.hostname !== `www.${DOMAIN}`) return null;
  if (url.hostname === DOMAIN && url.protocol === "https:") return null;
  url.hostname = DOMAIN;
  url.protocol = "https:";
  return url.href;
}

export function withSiteHost(worker) {
  return {
    ...worker,
    async fetch(request, env, ctx) {
      const target = canonicalTarget(request.url);
      if (target) {
        // 308 keeps the method and body of anything that is not a plain page view.
        const status = request.method === "GET" || request.method === "HEAD" ? 301 : 308;
        return new Response(null, { status, headers: { Location: target } });
      }
      const response = await worker.fetch(request, env, ctx);
      const headers = new Headers(response.headers);
      for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
        if (!headers.has(name)) headers.set(name, value);
      }
      if (!headers.has("Cache-Control") && (headers.get("Content-Type") ?? "").includes("text/html"))
        headers.set("Cache-Control", "no-cache, must-revalidate, max-age=0");
      return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
    },
  };
}
