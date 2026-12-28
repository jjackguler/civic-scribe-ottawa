/**
 * Youth formats for the browser: the daily quiz and the small per-viewer
 * memories (quiz streak, "your take"). Every
 * memory lives only in this browser; nothing personal is sent anywhere.
 */
import { createServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";
import { z } from "zod";
import { fixtureRequested } from "./dispatch";
import { prevDay, quizDay, type DailyQuiz } from "./youth-core";

export * from "./youth-core";

// ── data ───────────────────────────────────────────────────────────────────
export const getDailyQuiz = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ fixture: z.boolean().optional() }).parse(d ?? {}))
  .handler(async ({ data }): Promise<DailyQuiz | null> => {
    try {
      const { dailyQuiz } = await import("./quiz.server");
      return await dailyQuiz(!!data.fixture && import.meta.env.DEV);
    } catch (e) {
      console.warn("[quiz]", (e as Error).message);
      return null;
    }
  });

/** For route loaders: never hold the page for long. */
export async function getDailyQuizFast(ms = 3500): Promise<DailyQuiz | null> {
  return Promise.race([getDailyQuiz({ data: {} }).catch(() => null), new Promise<null>(r => setTimeout(() => r(null), ms))]);
}

export function useDailyQuiz(initial?: DailyQuiz | null) {
  const fixture = fixtureRequested();
  return useQuery({
    queryKey: ["daily-quiz", fixture],
    queryFn: () => getDailyQuiz({ data: { fixture } }),
    initialData: !fixture && initial ? initial : undefined,
    staleTime: 5 * 60_000,
    // A quiz that isn't frozen yet (model questions still being checked) is fetched again soon.
    refetchInterval: (q) => (q.state.data && !q.state.data.final ? 60_000 : 30 * 60_000),
  });
}

// ── per-viewer memory (this browser only) ──────────────────────────────────
function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const v = JSON.parse(raw) as T;
    return v && typeof v === "object" ? v : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  try { window.localStorage.setItem(key, JSON.stringify(value)); } catch { /* blocked or full: it still works for this visit */ }
}

/** A small store in localStorage, read after hydration, shared between components on the page. */
function useLocal<T>(key: string, fallback: T): [T, (fn: (prev: T) => T) => void, boolean] {
  const [value, setValue] = useState<T>(fallback);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setValue(readJson(key, fallback));
    setReady(true);
    const on = (e: Event) => { if ((e as CustomEvent<string>).detail === key) setValue(readJson(key, fallback)); };
    const onStorage = (e: StorageEvent) => { if (e.key === key) setValue(readJson(key, fallback)); };
    window.addEventListener("aib-local", on);
    window.addEventListener("storage", onStorage);
    return () => { window.removeEventListener("aib-local", on); window.removeEventListener("storage", onStorage); };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const update = useCallback((fn: (prev: T) => T) => {
    const next = fn(readJson(key, fallback));
    writeJson(key, next);
    setValue(next);
    window.dispatchEvent(new CustomEvent("aib-local", { detail: key }));
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return [value, update, ready];
}

// The quiz: answers per day and the streak.
export type QuizDayState = { qids: string[]; answers: (number | null)[]; done?: boolean; score?: number; total?: number };
type QuizLocal = { days: Record<string, QuizDayState>; streak: { count: number; last: string | null } };
const QUIZ_EMPTY: QuizLocal = { days: {}, streak: { count: 0, last: null } };

export function useQuizLocal() {
  const [state, update, ready] = useLocal<QuizLocal>("aib-quiz-v1", QUIZ_EMPTY);
  const today = quizDay();
  const days = state.days ?? {};
  const streak = state.streak ?? { count: 0, last: null };
  // A streak counts while the last finished quiz is today's or yesterday's.
  const current = streak.last === today || streak.last === prevDay(today) ? streak.count : 0;

  const save = useCallback((day: string, s: QuizDayState) => update(p => {
    const all = { ...(p.days ?? {}), [day]: s };
    const keep = Object.keys(all).sort().slice(-14);
    const st = p.streak ?? { count: 0, last: null };
    let streak = st;
    if (s.done && st.last !== day) streak = { count: st.last === prevDay(day) ? st.count + 1 : 1, last: day };
    return { days: Object.fromEntries(keep.map(k => [k, all[k]])), streak };
  }), [update]);

  return { days, streak: current, save, ready, today };
}

// "Your take" on dispatches.
export type Take = "learned" | "question" | "worried";
type Takes = Record<string, { r: Take[]; at: string }>;
export function useTakes() {
  const [takes, update, ready] = useLocal<Takes>("aib-takes-v1", {});
  const toggle = useCallback((id: string, t: Take) => update(p => {
    const cur = p[id]?.r ?? [];
    const r = cur.includes(t) ? cur.filter(x => x !== t) : [...cur, t];
    const next: Takes = { ...p, [id]: { r, at: new Date().toISOString() } };
    if (r.length === 0) delete next[id];
    // Keep the most recent 200.
    const keys = Object.keys(next).sort((a, b) => next[b].at.localeCompare(next[a].at)).slice(0, 200);
    return Object.fromEntries(keys.map(k => [k, next[k]]));
  }), [update]);
  /** This viewer's own tally over the last 30 days. */
  const tally = (() => {
    const since = Date.now() - 30 * 86400_000;
    const out: Record<Take, number> = { learned: 0, question: 0, worried: 0 };
    for (const v of Object.values(takes)) if (Date.parse(v.at) > since) for (const t of v.r) out[t]++;
    return out;
  })();
  return { takes, toggle, tally, ready };
}
