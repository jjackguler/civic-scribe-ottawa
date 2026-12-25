/** Per-visitor limits in memory, for one server instance: a speed bump in front of the daily caps. */
const g = globalThis as unknown as { __visitorHits?: Map<string, number[]> };

/** Sliding window: at most `max` hits per `windowMs` for this key. */
export function allowVisitor(key: string, max: number, windowMs: number, now = Date.now()): boolean {
  const hits = (g.__visitorHits ??= new Map<string, number[]>());
  if (hits.size > 5000) for (const [k, t] of hits) if (now - (t[t.length - 1] ?? 0) > 3600_000) hits.delete(k);
  const recent = (hits.get(key) ?? []).filter(t => now - t < windowMs);
  const ok = recent.length < max;
  if (ok) recent.push(now);
  hits.set(key, recent);
  return ok;
}
