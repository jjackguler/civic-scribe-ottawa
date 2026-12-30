/**
 * The stage: the pages of a section side by side, one large thing on each, turned sideways. It is the front page's
 * first hero (black ground, our own films and summaries, a line for each) in today's type (owner, 26 Dec 2026).
 * Under it every section page has the same two parts: quiet headlines (headsHtml) and a rail of films (railHtml).
 * Plain HTML strings, like covers.ts: the same code draws them on the server, in React and in the example pages.
 * Without code the stage is a row that scrolls and every film is a link to its own page. Styles: src/stage.css.
 */
import { filmPlayer, type Film } from "./player";
import { pencilHtml, type Pencil } from "./pencil";
import { typeHeight, typeHtml, type Fit } from "./type";
import { paperNumber, paperWords, sceneHtml, SCENES, type Extra, type SceneId } from "./collage";

export type { Film };
export type Locale = "en" | "fr";
/** The small print: who made it or announced it, and the way in. */
type Small = { by: string; credit: string; href: string; more: string };
export type FilmPanel = Small & { kind: "film"; film: Film };
/** `cut`: the headline as words cut out of the paper. */
export type WordsPanel = Small & { kind: "words"; tone: "white" | "sun" | "sky"; headline: string; dek: string; quote?: Pencil | null; cut?: boolean };
/** A story with a scene drawn for it, and a section that opens with its own (src/editions/collage.ts). */
export type ScenePanel = Small & { kind: "scene"; scene: SceneId; headline: string; dek: string };
export type CollagePanel = { kind: "collage"; scene: SceneId; headline: string; href: string; extra?: Extra };
/** The story's own number on paper strips. */
export type CountPanel = Small & { kind: "count"; big: string; small: string; headline: string };
export type PicturePanel = Small & { kind: "picture"; shape: "tall" | "wide" | "photo"; headline: string; dek: string; image: { src: string; alt: string }; caption: string };
/** A claim we checked. `out`: the editor signed it as false. */
export type ClaimPanel = Small & { kind: "claim"; tone: "white" | "sun" | "black"; claim: string; verdict: string; out: boolean };
export type Panel = FilmPanel | WordsPanel | PicturePanel | ClaimPanel | ScenePanel | CollagePanel | CountPanel;

const COPY = {
  en: { prev: "Previous", next: "Next", pause: "Stop turning", play: "Turn by itself", at: (i: number, n: number) => `${i} of ${n}`, go: (t: string) => `Go to: ${t}`, watch: "Watch", film: "Film", stage: "Pages, side by side", text: "Text and sources", broken: "This film did not load.", retry: "Open its page" },
  fr: { prev: "Précédent", next: "Suivant", pause: "Arrêter le défilement", play: "Défilement automatique", at: (i: number, n: number) => `${i} sur ${n}`, go: (t: string) => `Aller à : ${t}`, watch: "Voir", film: "Film", stage: "Des pages, côte à côte", text: "Texte et sources", broken: "Ce film ne s'est pas chargé.", retry: "Ouvrir sa page" },
} as const;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const length = (s: number) => (s < 60 ? `${s} s` : `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ""}`);
const PLAY = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M13 9l19 11-19 11z" fill="currentColor"/></svg>`;
const chevron = (left: boolean) => `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="${left ? "M25 8L12 20l13 12" : "M15 8l13 12-13 12"}" fill="none" stroke="currentColor" stroke-width="3.4"/></svg>`;
const small = (p: Small) => `<p class="sg-s"><b>${esc(p.by)}</b> <span>${esc(p.credit)}</span> <a href="${esc(p.href)}">${esc(p.more)}</a></p>`;
/** The words a line on the control strip stands for. */
export const titleOf = (p: Panel) => (p.kind === "film" ? p.film.title : p.kind === "claim" ? p.claim : p.headline);

function panel(p: Panel, i: number, locale: Locale): string {
  const L = COPY[locale], open = (cls: string) => `<li class="sg-p ${cls}" data-i="${i}">`, first = i === 0;
  if (p.kind === "film") return `${open("is-film is-black")}<div class="sg-w"><p class="sg-e">${L.film}, ${esc(length(p.film.seconds))}</p><h2 class="sg-h${p.film.title.length > 34 ? " is-long" : ""}"><a href="${esc(p.film.href)}">${esc(p.film.title)}</a></h2>${small(p)}<a class="sg-go" href="${esc(p.film.href)}" data-film="${i}">${PLAY}<span>${L.watch}</span></a></div><a class="sg-f" href="${esc(p.film.href)}" data-film="${i}" tabindex="-1" aria-hidden="true"><img src="${esc(p.film.poster)}" alt="" width="1080" height="1920" ${first ? `fetchpriority="high"` : `loading="lazy"`} decoding="async" referrerpolicy="no-referrer"><i>${PLAY}</i></a></li>`;
  if (p.kind === "collage") { const c = SCENES[p.scene].credit?.[locale]; return `${open("is-collage")}${sceneHtml(p.scene, locale, p.extra)}<h2 class="sr-only"><a href="${esc(p.href)}">${esc(p.headline)}</a></h2>${c ? `<p class="sg-c1 is-on-${SCENES[p.scene].tone}">${esc(c)}</p>` : ""}</li>`; }
  if (p.kind === "scene") { const t = SCENES[p.scene].tone, c = SCENES[p.scene].credit?.[locale]; return `${open(`is-scene is-${t === "ink" ? "black" : t === "paper" ? "white" : t}`)}<div class="sg-w"><h2 class="sg-h${p.headline.length > 58 ? " is-long" : ""}"><a href="${esc(p.href)}">${esc(p.headline)}</a></h2><p class="sg-d">${esc(p.dek)}</p><p class="sg-s"><b>${esc(p.by)}</b> <span>${esc(p.credit)}</span> <a href="${esc(p.href)}">${esc(p.more)}</a>${c ? `<i>${esc(c)}</i>` : ""}</p></div>${sceneHtml(p.scene, locale)}</li>`; }
  if (p.kind === "count") return `${open("is-count is-sky")}<div class="sg-w">${paperNumber(p.big)}<div><p class="sg-m">${esc(p.small)}</p><h2 class="sg-h"><a href="${esc(p.href)}">${esc(p.headline)}</a></h2></div>${small(p)}</div></li>`;
  if (p.kind === "claim") return `${open(`is-claim is-${p.tone}`)}<div class="sg-w"><p class="sg-c">${esc(p.claim)}</p><p class="sg-v"><span class="pk ${p.out ? "is-ring" : "is-line"}">${esc(p.verdict)}</span></p>${small(p)}</div></li>`;
  const link = (inside: string, cls = "cv-h", style = "") => `<h2 class="${cls}"${style}><a href="${esc(p.href)}">${inside}</a></h2>`;
  // A headline that fills the column, but never more than the page's height.
  const big = (text: string, fit: Fit) => { const t = typeHeight(text, fit); return link(typeHtml(text, fit), "cv-h", ` style="--tw:${t.wide};--tn:${t.narrow}"`); };
  if (p.kind === "picture") {
    const img = `<div class="sg-i"><img src="${esc(p.image.src)}" alt="${esc(p.image.alt)}" ${first ? `fetchpriority="high"` : `loading="lazy"`} decoding="async"></div>`;
    return `${open(`is-white is-${p.shape}${p.shape === "photo" ? "" : " is-object"}`)}${img}<div class="sg-w">${link(esc(p.headline), `sg-h${p.headline.length > 58 ? " is-long" : ""}`)}<div class="sg-k">${p.caption ? `<p class="sg-n">${esc(p.caption)}</p>` : ""}${p.shape === "wide" ? "" : `<p class="sg-d">${esc(p.dek)}</p>`}</div>${small(p)}</div></li>`;
  }
  return `${open(`is-words is-${p.tone}${p.cut && !p.quote ? " is-cut" : ""}`)}<div class="sg-w">${p.quote ? `${pencilHtml(p.quote)}${link(esc(p.headline), "sg-h is-under")}` : p.cut ? `<h2 class="pw-h"><a href="${esc(p.href)}">${paperWords(p.headline)}</a></h2>` : big(p.headline, { wide: 40, narrow: 96, plain: true })}${small(p)}</div></li>`;
}

/** `title`: what the row is, for a reader who cannot see it. */
export function stageHtml(panels: Panel[], locale: Locale, title: string): string {
  const L = COPY[locale], n = panels.length;
  return `<div class="sg" role="group" aria-roledescription="carousel" aria-label="${esc(title)}"><ol class="sg-t" tabindex="0" aria-label="${esc(L.stage)}">${panels.map((p, i) => panel(p, i, locale)).join("")}</ol>
<div class="w sg-b"><button type="button" class="sg-x" data-step="-1" aria-label="${esc(L.prev)}">${chevron(true)}</button><button type="button" class="sg-x" data-step="1" aria-label="${esc(L.next)}">${chevron(false)}</button><button type="button" class="sg-x is-hold" data-hold aria-pressed="false" aria-label="${esc(L.pause)}" hidden><svg viewBox="0 0 40 40" aria-hidden="true"><path class="p" d="M14 10v20M26 10v20" stroke="currentColor" stroke-width="4"/><path class="r" d="M13 9l19 11-19 11z" fill="currentColor"/></svg></button><p class="sg-at" aria-live="off">${L.at(1, n)}</p><div class="sg-l">${panels.map((p, i) => `<button type="button" data-go="${i}" aria-label="${esc(L.go(titleOf(p)))}"${i ? "" : ` aria-current="true"`}><i></i></button>`).join("")}</div></div></div>`;
}

export type Head = { headline: string; href: string; day: string; credit: string; film?: { index: number; poster: string; title: string; href: string } | null; out?: boolean };
/** Headlines one under the other: the day and the source in the margin, nothing else, and our film when there is one. */
export const headsHtml = (rows: Head[], locale: Locale): string => rows.map(r => `<li class="hd${r.film ? " has-film" : ""}"><p class="hd-m"><time>${esc(r.day)}</time> ${esc(r.credit)}</p><h3><a href="${esc(r.href)}"${r.out ? ` target="_blank" rel="noopener"` : ""}>${esc(r.headline)}</a></h3>${r.film ? `<a class="hd-f" href="${esc(r.film.href)}" data-rail="${r.film.index}" aria-label="${esc(`${COPY[locale].watch}: ${r.film.title}`)}"><img src="${esc(r.film.poster)}" alt="" width="540" height="960" loading="lazy" decoding="async" referrerpolicy="no-referrer"><i>${PLAY}</i></a>` : ""}</li>`).join("");

/** Films in a row that scrolls sideways. `all`: the way to the rest. */
export function railHtml(films: Film[], locale: Locale, title: string, all?: { href: string; label: string } | null, from = 0): string {
  const L = COPY[locale];
  return `<div class="w rail-h"><h2>${esc(title)}</h2>${all ? `<a href="${esc(all.href)}">${esc(all.label)}</a>` : ""}<div><button type="button" class="sg-x" data-roll="-1" aria-label="${esc(L.prev)}">${chevron(true)}</button><button type="button" class="sg-x" data-roll="1" aria-label="${esc(L.next)}">${chevron(false)}</button></div></div>
<ul class="rail-t">${films.map((f, i) => `<li><a href="${esc(f.href)}" data-rail="${i + from}"><span class="rail-i${f.wide ? " is-wide" : ""}"><img src="${esc(f.poster)}" alt="" width="540" height="960" loading="lazy" decoding="async" referrerpolicy="no-referrer"><i>${PLAY}</i></span><b>${esc(f.title)}</b><small>${esc(length(f.seconds))}</small></a></li>`).join("")}</ul>`;
}

const TURN_MS = 9000;
const plainClick = (e: MouseEvent) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.button);

/** Turns the pages. By itself only once through, only on a wide screen with a mouse, and never after a reader has touched it. */
export function mountStage(root: HTMLElement, panels: Panel[], locale: Locale): () => void {
  const L = COPY[locale], off: (() => void)[] = [], track = root.querySelector<HTMLElement>(".sg-t"), box = root.querySelector<HTMLElement>(".sg");
  if (!track || !box) return () => {};
  const pages = [...track.querySelectorAll<HTMLElement>(".sg-p")], lines = [...root.querySelectorAll<HTMLElement>("[data-go]")], at = root.querySelector<HTMLElement>(".sg-at"), hold = root.querySelector<HTMLButtonElement>("[data-hold]"), steps = [...root.querySelectorAll<HTMLButtonElement>("[data-step]")];
  const on = (el: EventTarget, n: string, f: (e: never) => void, opt?: AddEventListenerOptions) => { el.addEventListener(n, f as EventListener, opt); off.push(() => el.removeEventListener(n, f as EventListener, opt)); };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, last = pages.length - 1;
  let now = 0, timer = 0, frame = 0, auto = !still && matchMedia("(min-width: 1041px) and (hover: hover)").matches, seen = false, over = false;

  const go = (i: number) => track.scrollTo({ left: pages[Math.max(0, Math.min(last, i))].offsetLeft - track.offsetLeft, behavior: still ? "auto" : "smooth" });
  const draw = () => {
    frame = 0;
    const x = track.scrollLeft, w = track.clientWidth || 1, end = x >= track.scrollWidth - w - 4;
    let best = 0, gap = Infinity;
    pages.forEach((p, i) => { const d = p.offsetLeft - track.offsetLeft - x; if (!still) p.style.setProperty("--p", Math.max(-1, Math.min(1, d / w)).toFixed(3)); if (Math.abs(d) < gap) { gap = Math.abs(d); best = i; } });
    if (end) best = last;
    if (best === now) return;
    pages[now].querySelector("video")?.pause();
    now = best;
    mark();
  };
  const mark = () => {
    lines.forEach((l, i) => { if (i === now) l.setAttribute("aria-current", "true"); else l.removeAttribute("aria-current"); l.classList.toggle("is-past", i < now); });
    if (at) at.textContent = L.at(now + 1, pages.length);
    steps.forEach(b => { b.disabled = b.dataset.step === "-1" ? now === 0 : now === last; });
    run();
  };
  const run = () => {
    clearTimeout(timer);
    const moving = auto && seen && !over && now < last;
    box.classList.toggle("is-run", moving);
    if (hold) { hold.hidden = !auto && hold.getAttribute("aria-pressed") !== "true"; }
    if (moving) timer = window.setTimeout(() => go(now + 1), TURN_MS);
  };
  /** A reader took over: from here on nothing moves unless they move it. */
  const mine = () => { if (!auto) return; auto = false; run(); };

  on(track, "scroll", () => { frame ||= requestAnimationFrame(draw); }, { passive: true });
  lines.forEach(l => on(l, "click", () => { mine(); go(Number(l.dataset.go)); }));
  steps.forEach(b => on(b, "click", () => { mine(); go(now + Number(b.dataset.step)); }));
  if (hold) on(hold, "click", () => { const stop = auto; auto = !stop; hold.setAttribute("aria-pressed", String(stop)); hold.setAttribute("aria-label", stop ? L.play : L.pause); run(); });
  on(track, "keydown", (e: KeyboardEvent) => { if (e.target !== track || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return; e.preventDefault(); mine(); go(now + (e.key === "ArrowRight" ? 1 : -1)); });
  for (const n of ["pointerdown", "wheel", "touchstart"]) on(track, n, mine, { passive: true });
  on(box, "pointerenter", () => { over = true; run(); });
  on(box, "pointerleave", () => { over = false; run(); });
  on(box, "focusin", () => { over = true; run(); });
  on(box, "focusout", () => { over = false; run(); });
  if (typeof IntersectionObserver !== "undefined") {
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); if (!seen) pages[now].querySelector("video")?.pause(); }, { threshold: 0.45 });
    io.observe(box);
    off.push(() => io.disconnect());
  }

  // A film plays where it stands, with sound, because the reader pressed play.
  root.querySelectorAll<HTMLAnchorElement>("[data-film]").forEach(a => on(a, "click", (e: MouseEvent) => {
    const i = Number(a.dataset.film), p = panels[i], frameEl = pages[i]?.querySelector<HTMLElement>(".sg-f");
    if (!plainClick(e) || p?.kind !== "film" || !frameEl) return;
    e.preventDefault();
    mine();
    const v = document.createElement("video");
    v.controls = true; v.playsInline = true; v.poster = p.film.poster; v.src = p.film.video; v.setAttribute("aria-label", p.film.title);
    const holder = document.createElement("div");
    holder.className = "sg-f is-on";
    holder.append(v);
    v.addEventListener("error", () => { const t = document.createElement("p"); t.innerHTML = `${esc(L.broken)} <a href="${esc(p.film.href)}">${esc(L.retry)}</a>`; holder.append(t); }, { once: true });
    frameEl.replaceWith(holder);
    pages[i].classList.add("is-playing");
    v.focus({ preventScroll: true });
    void v.play()?.catch(() => { /* the controls are there */ });
  }));
  draw();
  mark();
  return () => { clearTimeout(timer); cancelAnimationFrame(frame); off.forEach(f => f()); };
}

/** Arrows for the rails, and the player for every small film on the page (`[data-rail]` is its place in `films`). */
export function mountRails(root: HTMLElement, films: Film[], locale: Locale): () => void {
  const off: (() => void)[] = [], player = filmPlayer(films, { locale }), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // One listener for the page: rows added later (More stories) need none of their own.
  const click = (e: MouseEvent) => {
    const t = e.target as Element, a = t.closest<HTMLElement>("[data-rail]"), b = t.closest<HTMLElement>("[data-roll]");
    if (a && plainClick(e) && films[Number(a.dataset.rail)]) { e.preventDefault(); player.open(Number(a.dataset.rail), a); }
    if (b) { const row = b.closest(".rail")?.querySelector<HTMLElement>(".rail-t"); row?.scrollBy({ left: Number(b.dataset.roll) * row.clientWidth * 0.8, behavior: still ? "auto" : "smooth" }); }
  };
  root.addEventListener("click", click);
  off.push(() => root.removeEventListener("click", click));
  return () => { player.shut(); off.forEach(f => f()); };
}
