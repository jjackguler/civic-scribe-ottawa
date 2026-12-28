/** Why a feed failed, in words that may leave the server: our own short reasons as they are, anything else as one word. */
const OURS = /^(HTTP \d{3}|Timed out|Page layout changed|Not a feed( \(blocked or HTML\))?)$/;

export function feedError(e: unknown): string {
  const message = e instanceof Error ? e.message : String(e);
  if (OURS.test(message)) return message;
  console.error("[feed]", e);
  return "Unavailable";
}
