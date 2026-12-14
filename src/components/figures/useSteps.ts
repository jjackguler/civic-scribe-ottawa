import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Drives a step-by-step explainer graphic. The server renders the finished
 * graphic (step = total), so it reads without JavaScript and for search engines.
 * In the browser, a figure that is still off-screen rewinds to step 0 and plays
 * once it scrolls into view. Reduced motion shows the finished graphic.
 */
export function useSteps(total: number, ms = 900) {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(total);
  const [playing, setPlaying] = useState(false);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const el = ref.current;
    if (reduced.current || !el || typeof IntersectionObserver === "undefined") return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) return; // already on screen: leave it finished
    setStep(0);
    const io = new IntersectionObserver(es => {
      if (es.some(e => e.isIntersecting)) { setPlaying(true); io.disconnect(); }
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    if (step >= total) { setPlaying(false); return; }
    const t = window.setTimeout(() => setStep(s => s + 1), step === 0 ? 250 : ms);
    return () => window.clearTimeout(t);
  }, [playing, step, total, ms]);

  const replay = useCallback(() => {
    if (reduced.current) return;
    setStep(0); setPlaying(true);
  }, []);

  return { ref, step, replay, playing };
}
