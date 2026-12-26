/**
 * The outer guard of the server entry (src/server.ts): a size limit on what a visitor can send,
 * and the security headers the server's own answers carry. Nothing here talks to the network;
 * tested by scripts/security-test.ts.
 *
 * Files in public/ are served by the host before our code runs, so they do not pass here.
 */
import { stripFr } from "./seo";
import { SITE } from "./site";

/** Our largest honest request (a Keeper question with its history) is a few kilobytes. */
export const MAX_BODY_BYTES = 256 * 1024;

const tooLarge = () =>
  new Response(JSON.stringify({ ok: false, error: "too-large" }), {
    status: 413,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

/** The request to serve, or the 413 to send back. */
export async function limitBody(request: Request, max = MAX_BODY_BYTES): Promise<Request | Response> {
  if (request.method === "GET" || request.method === "HEAD" || !request.body) return request;
  const declared = request.headers.get("content-length");
  if (declared !== null && /^\d+$/.test(declared)) return Number(declared) > max ? tooLarge() : request;

  // No declared size: read it ourselves and stop at the limit.
  const reader = request.body.getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > max) {
      void reader.cancel().catch(() => {});
      return tooLarge();
    }
    parts.push(value);
  }
  const body = new Uint8Array(size);
  let at = 0;
  for (const p of parts) { body.set(p, at); at += p.byteLength; }
  const copy = new Request(request.url, { method: request.method, headers: request.headers, body, signal: request.signal });
  // Nitro hands the Workers context over on the Request object itself (see shared-cache.ts).
  const runtime = (request as Request & { runtime?: unknown }).runtime;
  if (runtime !== undefined) Object.defineProperty(copy, "runtime", { value: runtime, configurable: true });
  return copy;
}

/**
 * Pages other sites may show in a frame: teachers open the labs, guides and quiz inside Nearpod and
 * similar classroom tools. Everything else, the editor's tools and the forms above all, may not be framed.
 */
const FRAMEABLE = ["/labs", "/learn", "/glossary", "/quiz", "/immersive", "/originals", "/video"];

export function mayBeFramed(pathname: string): boolean {
  const p = stripFr(pathname).toLowerCase();
  return FRAMEABLE.some(f => p === f || p.startsWith(`${f}/`));
}

/** Only our own addresses: Lovable's editor shows its preview address in a frame. */
const isOurHost = (host: string) => host === SITE.domain || host.endsWith(`.${SITE.domain}`);

/** beehiiv's own sign-up form on /newsletter sends to its forms address, our link to our beehiiv page. */
const NEWSLETTER = "https://*.beehiiv.com";

/** What a browser is told to refuse on our pages, whatever ends up in them. */
export function contentPolicy(framed: boolean): string {
  return [
    "base-uri 'self'",
    "object-src 'none'",
    `form-action 'self' ${NEWSLETTER}`,
    ...(framed ? [] : ["frame-ancestors 'self'"]),
  ].join("; ");
}

/** /ask uses the microphone when a reader turns it on; no page uses the rest. */
const PERMISSIONS = "camera=(), microphone=(self), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), hid=(), midi=()";

/** Adds the headers that are missing; a header a route or the host already set stays as it is. */
export function withSecurityHeaders(request: Request, response: Response): Response {
  const { hostname, pathname } = new URL(request.url);
  const headers = new Headers(response.headers);
  const add = (name: string, value: string) => { if (!headers.has(name)) headers.set(name, value); };
  add("x-content-type-options", "nosniff");
  add("referrer-policy", "strict-origin-when-cross-origin");
  if ((headers.get("content-type") ?? "").includes("text/html")) {
    const framed = !isOurHost(hostname) || mayBeFramed(pathname);
    add("content-security-policy", contentPolicy(framed));
    add("permissions-policy", PERMISSIONS);
    if (!framed) add("x-frame-options", "SAMEORIGIN");
  }
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
