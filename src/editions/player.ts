/**
 * The films full screen, one above the other: swipe up for the next. Opened by the lamps (lamps.ts) and by the
 * film rails (stage.ts). Styles: "the player" in src/day.css.
 */
export type Film = { id: string; title: string; seconds: number; poster: string; video: string; href: string; /** Shot wide, not upright. */ wide?: boolean };
export type PlayerOptions = { locale?: "en" | "fr"; isSeen?: (i: number) => boolean; onSeen?: (i: number) => void; onShut?: () => void };
const COPY = {
  en: { close: "Close", sound: "Sound", muted: "Muted", more: "Text and sources", next: "Next film", player: "Films, one after another", broken: "This film did not load. Try the next one." },
  fr: { close: "Fermer", sound: "Son", muted: "Sans son", more: "Texte et sources", next: "Film suivant", player: "Les films, l'un après l'autre", broken: "Ce film ne s'est pas chargé. Passez au suivant." },
} as const;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function filmPlayer(films: Film[], o: PlayerOptions = {}): { open: (at: number, from?: HTMLElement | null) => void; shut: () => void } {
  const L = COPY[o.locale ?? "en"];
  let box: HTMLElement | null = null, back: HTMLElement | null = null, muted = false;
  const watched = (i: number) => {
    if (o.isSeen?.(i)) return;
    o.onSeen?.(i);
    box?.querySelectorAll(".rl-dots i")[i]?.classList.add("is-off");
  };
  const shut = () => {
    if (!box) return;
    box.querySelectorAll("video").forEach(v => { v.pause(); v.removeAttribute("src"); v.load?.(); });
    box.remove(); box = null;
    document.documentElement.style.overflow = "";
    back?.focus({ preventScroll: true });
    o.onShut?.();
  };
  const open = (at: number, from?: HTMLElement | null) => {
    shut();
    back = from ?? null;
    box = document.createElement("div");
    box.className = "rl"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", L.player); box.tabIndex = -1;
    box.innerHTML = `<div class="rl-dots" aria-hidden="true">${films.map((_, i) => `<i class="${o.isSeen?.(i) ? "is-off" : ""}"></i>`).join("")}</div><button type="button" class="rl-x">${esc(L.close)}</button><button type="button" class="rl-m" aria-pressed="false">${esc(L.sound)}</button><div class="rl-s">${films.map((f, i) => `<section data-i="${i}"><video playsinline preload="none" poster="${esc(f.poster)}" aria-label="${esc(f.title)}"></video><div class="rl-c"><h3>${esc(f.title)}</h3><a href="${esc(f.href)}">${esc(L.more)}</a></div><p class="rl-e" hidden>${esc(L.broken)}</p><b class="rl-p"></b></section>`).join("")}</div><button type="button" class="rl-n" aria-label="${esc(L.next)}"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 14l12 13 13-14" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
    document.body.append(box);
    document.documentElement.style.overflow = "hidden";
    const lane = box.querySelector<HTMLElement>(".rl-s")!, rows = [...box.querySelectorAll<HTMLElement>("section")], dots = [...box.querySelectorAll<HTMLElement>(".rl-dots i")];
    let now = -1;
    const go = (i: number) => rows[i]?.scrollIntoView({ behavior: "smooth", block: "start" });
    const play = (i: number) => {
      if (i === now || !box) return;
      if (now >= 0) rows[now].querySelector("video")?.pause();
      now = i;
      dots.forEach((d, k) => d.classList.toggle("is-now", k === i));
      const v = rows[i].querySelector("video")!, bar = rows[i].querySelector<HTMLElement>(".rl-p")!, bad = rows[i].querySelector<HTMLElement>(".rl-e")!;
      if (!v.src) {
        v.src = films[i].video;
        v.addEventListener("timeupdate", () => { const d = v.duration || films[i].seconds; bar.style.transform = `scaleX(${Math.min(1, v.currentTime / d)})`; if (v.currentTime > Math.min(10, d * 0.6)) watched(i); });
        v.addEventListener("ended", () => { watched(i); if (i + 1 < films.length) setTimeout(() => { if (now === i) go(i + 1); }, 700); });
        v.addEventListener("error", () => { bad.hidden = false; });
        v.addEventListener("click", () => { if (v.paused) void v.play(); else v.pause(); });
      }
      v.muted = muted;
      v.play()?.catch(() => { muted = true; v.muted = true; mute(); v.play()?.catch(() => {}); });
    };
    const mute = () => { const b = box?.querySelector<HTMLElement>(".rl-m"); if (b) { b.textContent = muted ? L.muted : L.sound; b.setAttribute("aria-pressed", String(muted)); } rows.forEach(r => { r.querySelector("video")!.muted = muted; }); };
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && e.intersectionRatio > 0.6) play(+(e.target as HTMLElement).dataset.i!); }), { root: lane, threshold: [0.61] });
    rows.forEach(r => io.observe(r));
    box.querySelector(".rl-x")!.addEventListener("click", shut);
    box.querySelector(".rl-m")!.addEventListener("click", () => { muted = !muted; mute(); });
    box.querySelector(".rl-n")!.addEventListener("click", () => go(Math.min(films.length - 1, now + 1)));
    box.addEventListener("keydown", e => {
      if (e.key === "Escape") shut();
      else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); go(Math.max(0, Math.min(films.length - 1, now + (e.key === "ArrowDown" ? 1 : -1)))); }
      else if (e.key === " " && (e.target as Element).tagName !== "BUTTON") { e.preventDefault(); const v = rows[now]?.querySelector("video"); if (v) { if (v.paused) void v.play(); else v.pause(); } }
      else if (e.key === "Tab" && box) { const f = [...box.querySelectorAll<HTMLElement>("button,a")], i = f.indexOf(document.activeElement as HTMLElement); e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length]?.focus(); }
    });
    rows[at].scrollIntoView({ block: "start" });
    box.focus();
    play(at);
  };
  return { open, shut };
}
