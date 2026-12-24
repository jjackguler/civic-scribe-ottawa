/**
 * The videos as a string of lamps. A film you have not seen is a lit lamp; watch it and the lamp
 * goes out, tick. Tapping one opens the films full screen, one above the other: swipe up for the
 * next. The reader picks the shape: lamps, circles drawn by hand, or squares cut from paper.
 * What was watched is remembered in this browser only.
 */
import { handsHtml } from "./type";
import { hit } from "./sound";

export type Film = { id: string; title: string; seconds: number; poster: string; video: string; href: string };
type Locale = "en" | "fr";
export type Shape = "lamp" | "ring" | "cut";
const SEEN = "aib-watched-v1", SHAPE = "aib-lamp-shape-v1", SHAPES: Shape[] = ["lamp", "ring", "cut"];
const COPY = {
  en: { lit: (n: number) => (n === 0 ? "All watched. Good night." : n === 1 ? "One light is still on" : `${n} lights are on`), how: "Each lamp is a film you have not seen. Watch it and the light goes out.", again: "Turn them all back on", shape: "Shape", lamp: "Lamps", ring: "Drawn circles", cut: "Cut squares", on: "not watched yet", off: "watched", sec: (s: number) => (s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60 ? `${s % 60} s` : ""}`.trim()), close: "Close", sound: "Sound", muted: "Muted", more: "Text and sources", next: "Next film", player: "Films, one after another", broken: "This film did not load. Try the next one.", clock: "Ottawa time. Tap to hear it tick.", band: "Films", in: "in Ottawa" },
  fr: { lit: (n: number) => (n === 0 ? "Tout est vu. Bonne nuit." : n === 1 ? "Une lampe est encore allumée" : `${n} lampes sont allumées`), how: "Chaque lampe est un film que vous n'avez pas vu. Regardez-le et elle s'éteint.", again: "Tout rallumer", shape: "Forme", lamp: "Lampes", ring: "Cercles à la main", cut: "Carrés découpés", on: "pas encore vu", off: "vu", sec: (s: number) => (s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60 ? `${s % 60} s` : ""}`.trim()), close: "Fermer", sound: "Son", muted: "Sans son", more: "Texte et sources", next: "Film suivant", player: "Les films, l'un après l'autre", broken: "Ce film ne s'est pas chargé. Passez au suivant.", clock: "Heure d'Ottawa. Touchez pour entendre le tic-tac.", band: "Films", in: "à Ottawa" },
} as const;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const wob = (n: number) => { const x = Math.sin(n * 91.7) * 9301.13; return x - Math.floor(x) - 0.5; };

/** A circle as a hand draws one: it wanders, and the end runs past the start. */
export function handRing(seed: number, r = 46, cx = 50, cy = 50): string {
  const p: string[] = [], turns = 1.12 + Math.abs(wob(seed)) * 0.12, n = 26, a0 = -1.9 + wob(seed + 3);
  for (let i = 0; i <= n; i++) {
    const a = a0 + (i / n) * turns * Math.PI * 2, k = r + wob(seed * 7 + i * 0.35) * 2.2 + (i / n) * 2.6 - 1.2;
    p.push(`${(cx + Math.cos(a) * k * (1 + wob(seed + 9) * 0.05)).toFixed(1)} ${(cy + Math.sin(a) * k).toFixed(1)}`);
  }
  // smooth through the middle of each pair
  let d = `M${p[0]}`;
  for (let i = 1; i < p.length - 1; i++) { const [x, y] = p[i].split(" ").map(Number), [u, v] = p[i + 1].split(" ").map(Number); d += `Q${x} ${y} ${((x + u) / 2).toFixed(1)} ${((y + v) / 2).toFixed(1)}`; }
  return d;
}
/** A square cut without a ruler. */
function cutSquare(seed: number): string {
  const j = (n: number) => wob(seed * 5 + n) * 5;
  return `M${(6 + j(1)).toFixed(1)} ${(6 + j(2)).toFixed(1)}L${(94 + j(3)).toFixed(1)} ${(6 + j(4)).toFixed(1)} ${(94 + j(5)).toFixed(1)} ${(94 + j(6)).toFixed(1)} ${(6 + j(7)).toFixed(1)} ${(94 + j(8)).toFixed(1)}z`;
}
const GLASS = "M34 37h32c0 6 3 10 8 16 8 9 14 18 14 31 0 22-17 39-38 39S12 106 12 84c0-13 6-22 14-31 5-6 8-10 8-16z";

function lampSvg(f: Film, i: number, lazy: boolean): string {
  const id = `lm${i}`, img = (x: number, y: number, w: number, h: number, clip: string) => `<image ${lazy ? "data-src" : "href"}="${esc(f.poster)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clip})"/>`;
  return `<svg class="lm-lamp" viewBox="0 0 100 150" aria-hidden="true"><defs><clipPath id="${id}g"><path d="${GLASS}"/></clipPath><linearGradient id="${id}b" x1="0" x2="1"><stop offset="0" stop-color="#6a4d12"/><stop offset=".35" stop-color="#f6df9a"/><stop offset=".6" stop-color="#c99a2e"/><stop offset="1" stop-color="#5d430d"/></linearGradient></defs>
${img(12, 36, 76, 88, `${id}g`)}<path class="lm-warm" fill="#ffc52e" fill-opacity=".3" d="${GLASS}"/><path class="lm-rim" fill="none" stroke="#fff3c4" stroke-width="2.4" d="${GLASS}"/><path d="M22 84q-4 18 9 28" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".75"/>
<path d="M34 12h32v26H34z" fill="url(#${id}b)"/><path d="M34 18h32M34 24h32M34 30h32" stroke="#4b360a" stroke-width="1.6" opacity=".6"/><path d="M40 4h20v9H40z" fill="#59616a"/></svg>
<svg class="lm-ring" viewBox="-4 -4 108 108" aria-hidden="true"><defs><clipPath id="${id}c"><circle cx="50" cy="50" r="42"/></clipPath></defs>${img(6, 6, 88, 88, `${id}c`)}<path class="lm-line" fill="none" stroke="#ffd23e" stroke-width="3.6" stroke-linecap="round" d="${handRing(i + 1)}"/></svg>
<svg class="lm-cut" viewBox="-3 -3 106 106" aria-hidden="true"><defs><clipPath id="${id}q"><path transform="translate(5 5) scale(.9)" d="${cutSquare(i + 1)}"/></clipPath></defs><path class="lm-paper" fill="#ffd23e" d="${cutSquare(i + 1)}"/>${img(4, 4, 92, 92, `${id}q`)}</svg>`;
}

/** A wall clock whose hands are the paper's own tools: a pencil for the hours, a pen for the minutes. */
export function clockSvg(): string {
  const marks = Array.from({ length: 60 }, (_, i) => `<path d="M100 ${i % 5 ? 12 : 9}v${i % 5 ? 4 : 11}" stroke="#14171a" stroke-width="${i % 5 ? 1.3 : 4.2}" transform="rotate(${i * 6} 100 100)"/>`).join("");
  const nums = [12, 3, 6, 9].map((n, i) => { const a = (i * Math.PI) / 2; return `<text x="${(100 + Math.sin(a) * 63).toFixed(1)}" y="${(100 - Math.cos(a) * 63 + 13).toFixed(1)}" text-anchor="middle">${n}</text>`; }).join("");
  return `<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="99" fill="#14171a"/><circle cx="100" cy="100" r="95" fill="#ffd23e"/><circle cx="100" cy="100" r="88" fill="#fffdf6"/>${marks}${nums}
<g class="ck-h" transform="rotate(305 100 100)"><path d="M95 112V64l5-13 5 13v48z" fill="#ff6f52" stroke="#14171a" stroke-width="1.6" stroke-linejoin="round"/><path d="M95 64l5-13 5 13z" fill="#efd3a6" stroke="#14171a" stroke-width="1.6" stroke-linejoin="round"/><path d="M98.2 56l1.8-5 1.8 5z" fill="#14171a"/><path d="M95 104h10v8H95z" fill="#f7a8b4" stroke="#14171a" stroke-width="1.6"/></g>
<g class="ck-m" transform="rotate(60 100 100)"><path d="M96 118V52h8v66z" fill="#0b5c8f" stroke="#14171a" stroke-width="1.5"/><path d="M96 52h8v5h-8z" fill="#e2b94a"/><path d="M97 52l-1-9q1-12 4-21 3 9 4 21l-1 9z" fill="#e2b94a" stroke="#14171a" stroke-width="1.3" stroke-linejoin="round"/><path d="M100 25v15" stroke="#5a430c" stroke-width="1"/></g>
<g class="ck-s" transform="rotate(180 100 100)"><path d="M100 122V20" stroke="#ff6f52" stroke-width="2"/><circle cx="100" cy="30" r="4.2" fill="#ff6f52"/></g><circle cx="100" cy="100" r="6" fill="#14171a"/></svg>`;
}

/** Heights on the wire, so the string hangs like a string. */
const drop = (i: number, n: number) => Math.round(18 + Math.sin(((i + 0.6) / n) * Math.PI) * 46 + wob(i + 2) * 22);

/** `lazy`: the pictures wait until the band is near the screen. */
export function lampsHtml(films: Film[], locale: Locale = "en", lazy = false): string {
  const L = COPY[locale];
  return `<div class="w"><div class="lm-top"><button type="button" class="ck" aria-label="${esc(L.clock)}">${clockSvg()}</button><div><h2 class="lm-h" aria-live="polite">${handsHtml(L.lit(films.length))}</h2><p>${esc(L.how)}</p><p class="ck-t"><b></b> ${esc(L.in)}</p></div>
<div class="lm-pick" role="group" aria-label="${esc(L.shape)}">${SHAPES.map((s, i) => `<button type="button" data-shape="${s}" aria-pressed="${i === 0}" title="${esc(L[s])}" aria-label="${esc(L[s])}"><svg viewBox="0 0 40 40" aria-hidden="true">${s === "lamp" ? `<path d="M15 5h10v8H15zM20 12c-7 0-11 5-11 11s5 12 11 12 11-6 11-12-4-11-11-11z"/>` : s === "ring" ? `<path d="${handRing(4, 14, 20, 20)}"/>` : `<path d="M6 8l27-2 1 28-29-1z"/>`}</svg></button>`).join("")}</div></div>
<div class="lm-wire"><ul class="lm" data-shape="lamp" style="--n:${films.length}">${films.map((f, i) => `<li style="--y:${drop(i, films.length)}px"><a href="${esc(f.href)}" data-i="${i}">${lampSvg(f, i, lazy)}<span class="lm-t">${esc(f.title)}</span><span class="lm-s">${esc(L.sec(f.seconds))}<i> ${esc(L.on)}</i></span></a></li>`).join("")}</ul></div><button type="button" class="lm-again" hidden>${esc(L.again)}</button></div>`;
}

const read = <T,>(k: string, d: T): T => { try { return (JSON.parse(localStorage.getItem(k) ?? "null") as T) ?? d; } catch { return d; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* lasts for this visit */ } };

export function mountLamps(root: HTMLElement, films: Film[], o: { locale?: Locale } = {}): () => void {
  const L = COPY[o.locale ?? "en"], off: (() => void)[] = [];
  const $ = <T extends Element>(s: string) => root.querySelector<T>(s);
  const list = $<HTMLElement>(".lm"), links = [...root.querySelectorAll<HTMLAnchorElement>(".lm a")], head = $<HTMLElement>(".lm-h"), again = $<HTMLButtonElement>(".lm-again");
  if (!list || !head || !again) return () => {};
  const on = (el: EventTarget, n: string, f: (e: never) => void, opt?: AddEventListenerOptions) => { el.addEventListener(n, f as EventListener, opt); off.push(() => el.removeEventListener(n, f as EventListener, opt)); };
  const seen = new Set<string>(read<string[]>(SEEN, []));
  const count = () => {
    const n = films.filter(f => !seen.has(f.id)).length;
    head.innerHTML = handsHtml(L.lit(n));
    again.hidden = n === films.length;
    root.classList.toggle("is-dark", n === 0);
  };
  const show = (i: number) => { const s = seen.has(films[i].id); links[i].classList.toggle("is-off", s); const t = links[i].querySelector(".lm-s i"); if (t) t.textContent = ` ${s ? L.off : L.on}`; };
  films.forEach((_, i) => show(i));
  count();

  // Only the shape in use asks for its pictures, and only when the band is near.
  let near = false;
  const pictures = () => { if (near) root.querySelectorAll<SVGImageElement>(`.lm-${list.dataset.shape} image[data-src]`).forEach(x => { x.setAttribute("href", x.dataset.src!); x.removeAttribute("data-src"); }); };
  if (typeof IntersectionObserver !== "undefined") {
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { near = true; pictures(); io.disconnect(); } }, { rootMargin: "500px" });
    io.observe(root);
    off.push(() => io.disconnect());
  } else near = true;

  const shape = (s: Shape, tell = true) => {
    list.dataset.shape = s;
    pictures();
    root.querySelectorAll<HTMLElement>(".lm-pick button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.shape === s)));
    if (tell) { write(SHAPE, s); hit("pick"); }
  };
  const first = read<Shape>(SHAPE, "lamp");
  shape(SHAPES.includes(first) ? first : "lamp", false);
  root.querySelectorAll<HTMLElement>(".lm-pick button").forEach(b => on(b, "click", () => shape(b.dataset.shape as Shape)));
  on(again, "click", () => {
    let k = 0;
    films.forEach((f, i) => { if (seen.delete(f.id)) setTimeout(() => { show(i); hit("on"); count(); }, k++ * 130); });
    write(SEEN, [...seen]);
  });

  /* the clock */
  const face = $<HTMLElement>(".ck"), time = $<HTMLElement>(".ck-t b"), hand = (c: string) => root.querySelector<SVGGElement>(c);
  const zone = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", hour: "numeric", minute: "numeric", second: "numeric", hourCycle: "h23" });
  const said = new Intl.DateTimeFormat(o.locale === "fr" ? "fr-CA" : "en-CA", { timeZone: "America/Toronto", hour: "numeric", minute: "2-digit" });
  let loud = 0;
  const tick = () => {
    const now = new Date(), p = Object.fromEntries(zone.formatToParts(now).map(x => [x.type, +x.value])), s = p.second, m = p.minute + s / 60, h = (p.hour % 12) + m / 60;
    hand(".ck-h")?.setAttribute("transform", `rotate(${(h * 30).toFixed(2)} 100 100)`);
    hand(".ck-m")?.setAttribute("transform", `rotate(${(m * 6).toFixed(2)} 100 100)`);
    hand(".ck-s")?.setAttribute("transform", `rotate(${s * 6} 100 100)`);
    if (time) time.textContent = said.format(now);
    if (loud > 0) { loud--; hit("tick"); }
  };
  tick();
  const beat = setInterval(tick, 1000);
  off.push(() => clearInterval(beat));
  if (face) on(face, "click", () => { loud = loud ? 0 : 12; tick(); });

  /* the player: films one above the other */
  let box: HTMLElement | null = null, back: HTMLElement | null = null, muted = false;
  const fresh = new Set<number>();
  const watched = (i: number) => {
    if (seen.has(films[i].id)) return;
    seen.add(films[i].id); fresh.add(i); write(SEEN, [...seen]);
    box?.querySelectorAll(".rl-dots i")[i]?.classList.add("is-off");
    hit("off");
  };
  const shut = () => {
    if (!box) return;
    box.querySelectorAll("video").forEach(v => { v.pause(); v.removeAttribute("src"); v.load?.(); });
    box.remove(); box = null;
    document.documentElement.style.overflow = "";
    back?.focus({ preventScroll: true });
    // Back on the page the lamps go out one after another.
    [...fresh].forEach((i, k) => setTimeout(() => { show(i); hit("off"); count(); }, 260 + k * 190));
    fresh.clear();
  };
  const open = (at: number) => {
    back = links[at];
    box = document.createElement("div");
    box.className = "rl"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", L.player); box.tabIndex = -1;
    box.innerHTML = `<div class="rl-dots" aria-hidden="true">${films.map(f => `<i class="${seen.has(f.id) ? "is-off" : ""}"></i>`).join("")}</div><button type="button" class="rl-x">${esc(L.close)}</button><button type="button" class="rl-m" aria-pressed="false">${esc(L.sound)}</button><div class="rl-s">${films.map((f, i) => `<section data-i="${i}"><video playsinline preload="none" poster="${esc(f.poster)}" aria-label="${esc(f.title)}"></video><div class="rl-c"><h3>${esc(f.title)}</h3><a href="${esc(f.href)}">${esc(L.more)}</a></div><p class="rl-e" hidden>${esc(L.broken)}</p><b class="rl-p"></b></section>`).join("")}</div><button type="button" class="rl-n" aria-label="${esc(L.next)}"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 14l12 13 13-14" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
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
  links.forEach((a, i) => on(a, "click", (e: MouseEvent) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); hit("on"); open(i); }));
  return () => { shut(); off.forEach(f => f()); };
}
