/**
 * Daily caps on what readers can make us spend (model calls, voice characters).
 * The count is kept in memory and in the shared cache (src/lib/shared-cache.ts), and the higher number
 * wins. The hard ceiling is the spending limit set at the provider.
 */
import { sharedRead, sharedWrite } from "./shared-cache";

type Day = { day: string; count: number };
const g = globalThis as unknown as { __dailyBudget?: Map<string, Day> };
const days = () => (g.__dailyBudget ??= new Map());

/** Takes `amount` from today's budget; false when it would go over the cap. */
export async function takeDaily(name: string, cap: number, amount = 1, now = new Date()): Promise<boolean> {
  const day = now.toISOString().slice(0, 10);
  const key = `budget:${name}:${day}`;
  const shared = await sharedRead<{ count: number }>(key, 500);
  // Read our own count after the wait: other requests may have moved it.
  const mine = days().get(name);
  const count = Math.max(mine?.day === day ? mine.count : 0, Number(shared?.count) || 0);
  if (count + amount > cap) return false;
  days().set(name, { day, count: count + amount });
  sharedWrite(key, { count: count + amount }, 2 * 86400);
  return true;
}
