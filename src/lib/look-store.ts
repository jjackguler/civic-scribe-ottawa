/**
 * Small per-reader state for the front page: stories already dealt, clippings, followed
 * questions, things learned. Kept in this browser only (localStorage, keys start "aib-"),
 * never sent anywhere, no account.
 */
import { useCallback, useEffect, useState } from "react";

const EVENT = "aib-look";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/** [value, update, ready]. The server and the first paint always get `fallback`. */
export function useStored<T>(key: string, fallback: T): [T, (fn: (prev: T) => T) => void, boolean] {
  const [value, setValue] = useState<T>(fallback);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setValue(read(key, fallback));
    setReady(true);
    const same = (e: Event) => { if ((e as CustomEvent<string>).detail === key) setValue(read(key, fallback)); };
    const other = (e: StorageEvent) => { if (e.key === key) setValue(read(key, fallback)); };
    window.addEventListener(EVENT, same);
    window.addEventListener("storage", other);
    return () => { window.removeEventListener(EVENT, same); window.removeEventListener("storage", other); };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const update = useCallback((fn: (prev: T) => T) => {
    const next = fn(read(key, fallback));
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* private mode: lasts for this page only */ }
    setValue(next);
    window.dispatchEvent(new CustomEvent(EVENT, { detail: key }));
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return [value, update, ready];
}

export type Clipping = { article: string; slug: string; locale: "en" | "fr"; text: string; title: string };

export type Followed = { id: string; slug: string; locale: "en" | "fr"; text: string };

const NO_IDS: string[] = [];
const NO_FOLLOWED: Followed[] = [];
const NO_CLIPS: Clipping[] = [];
const NO_DAYS: Record<string, string[]> = {};

/** Ids of the front-page stories the reader has already kept or skipped. */
export const useDealt = () => useStored<string[]>("aib-dealt-v1", NO_IDS);
/** Lines marked with the pen on a story page. */
export const useClippings = () => useStored<Clipping[]>("aib-clips-v1", NO_CLIPS);
/** Open questions the reader follows. */
export const useFollowed = () => useStored<Followed[]>("aib-follow-v1", NO_FOLLOWED);
/** "News to me": article ids by day. */
export const useLearned = () => useStored<Record<string, string[]>>("aib-learned-v1", NO_DAYS);
/** "Knew it": article ids. */
export const useKnew = () => useStored<string[]>("aib-knew-v1", NO_IDS);
/** Days on which the Daily Three was finished, "YYYY-MM-DD". */
export const useThreeDays = () => useStored<string[]>("aib-three-v1", NO_IDS);

/** Monday of the week of a "YYYY-MM-DD" day, and the seven days from it. */
export function weekOf(day: string): string[] {
  const noon = Date.parse(`${day}T12:00:00Z`);
  const back = (new Date(noon).getUTCDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => new Date(noon + (i - back) * 86_400_000).toISOString().slice(0, 10));
}

export const calm = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
/** A short buzz on phones that support it. */
export const buzz = (ms: number) => { if (!calm()) try { navigator.vibrate?.(ms); } catch { /* not supported */ } };
