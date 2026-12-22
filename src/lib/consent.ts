/** True when the browser sends a Global Privacy Control signal: treated as a refusal, we never ask. */
export function gpcOn(): boolean {
  try { return typeof navigator !== "undefined" && (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true; } catch { return false; }
}
