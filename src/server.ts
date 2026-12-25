import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { bindRequest } from "./lib/shared-cache";
import { GONE, goneResponse, isGone } from "./lib/gone";
import { limitBody, withSecurityHeaders } from "./lib/request-guard";

// Kept in sync with PAGE_STATUS_HEADER in src/lib/http-status.ts (not imported: that module pulls in the Start runtime).
const PAGE_STATUS_HEADER = "x-aib-page-status";

/** A page asked for a status other than 200 (410 withdrawn, 503 temporarily unavailable): apply it. */
function applyPageStatus(response: Response): Response {
  const wanted = Number(response.headers.get(PAGE_STATUS_HEADER));
  if (!wanted) return response;
  const headers = new Headers(response.headers);
  headers.delete(PAGE_STATUS_HEADER);
  if (response.status !== 200 || wanted < 400 || wanted > 599) return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  if (wanted === 503) headers.set("cache-control", "no-store");
  return new Response(response.body, { status: wanted, headers });
}

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => ((m as { default?: ServerEntry }).default ?? (m as unknown as ServerEntry)),
    );
  }
  return serverEntryPromise;
}

function brandedErrorResponse(): Response {
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isCatastrophicSsrErrorBody(body: string, responseStatus: number): boolean {
  let payload: unknown;
  try {
    payload = JSON.parse(body);
  } catch {
    return false;
  }

  if (!payload || Array.isArray(payload) || typeof payload !== "object") {
    return false;
  }

  const fields = payload as Record<string, unknown>;
  const expectedKeys = new Set(["message", "status", "unhandled"]);
  if (!Object.keys(fields).every((key) => expectedKeys.has(key))) {
    return false;
  }

  return (
    fields.unhandled === true &&
    fields.message === "HTTPError" &&
    (fields.status === undefined || fields.status === responseStatus)
  );
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isCatastrophicSsrErrorBody(body, response.status)) {
    return response;
  }

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return brandedErrorResponse();
}

async function serve(request: Request, env: unknown, ctx: unknown): Promise<Response> {
  // Pages retired on purpose answer 410 (see src/lib/gone.ts).
  const { pathname } = new URL(request.url);
  if (GONE.length && isGone(pathname)) return goneResponse(pathname);
  try {
    const handler = await getServerEntry();
    const response = await handler.fetch(request, env, ctx);
    return applyPageStatus(await normalizeCatastrophicSsrResponse(response));
  } catch (error) {
    console.error(error);
    return brandedErrorResponse();
  }
}

export default {
  async fetch(incoming: Request, env: unknown, ctx: unknown) {
    bindRequest(incoming, ctx);
    const request = await limitBody(incoming);
    if (request instanceof Response) return request;
    return withSecurityHeaders(request, await serve(request, env, ctx));
  },
};
