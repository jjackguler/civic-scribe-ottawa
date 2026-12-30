/**
 * Moving collages (owner, 30 Dec 2026: "very creative collages, moving, on every page"). Torn newsprint, dotted
 * cut-outs, a few flat colours and one word as large as the page. Pieces settle a few times a second, like paper moved
 * by hand under a camera. Three kinds:
 *   section scenes   one for each section, with an old picture nobody owns any more (docs/look.md lists them)
 *   story scenes     drawn for one story (src/lib/scenes.ts)
 *   paper words      any headline as cut-out words, any number on paper strips: made by themselves, for every new story
 * Plain HTML strings, like stage.ts. Without code, or when a reader wants no motion, every scene stands finished.
 * Styles: src/collage.css. The newsprint in the pieces is our own past summaries.
 */
import { advance, hands } from "./type";

export type Locale = "en" | "fr";
export type SectionScene = "news" | "canada" | "checked" | "immersive" | "desk" | "watch" | "lab" | "ideas";
export type StoryScene = "satellites" | "wheels" | "lawyer";
export type SceneId = SectionScene | StoryScene;
export type Extra = { lines?: { text: string; href: string }[]; posters?: string[]; claim?: string; verdict?: string };
export type Tone = "sun" | "sky" | "coral" | "ink" | "paper";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const DIR = "/img/collage/";
const pic = (file: string, w: number, h: number, cls: string) => `<img class="${cls}" src="${DIR}${file}.webp" width="${w}" height="${h}" alt="" loading="lazy" decoding="async">`;
/** A torn band that runs on without an end: six of the same side by side, moved by three. */
const wave = (name: string, cls: string) => `<i class="kg-wv ${cls}">${pic(`wave-${name}`, 2000, 360, "").repeat(6)}</i>`;
/** One word across `of` hundredths of the scene, never taller than `tall` hundredths of its height. */
const word = (text: string, of: number, tall: number, cls = "") => `<b class="kg-b ${cls}" style="--k:${advance(text, false, 86).toFixed(2)};--of:${of};--tall:${tall}">${esc(text)}</b>`;
/** The same "chance" on the server and in the browser. */
const luck = (n: number) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const between = (n: number, a: number, b: number) => +(a + luck(n) * (b - a)).toFixed(2);

export const SCENES: Record<SceneId, { tone: Tone; credit?: { en: string; fr: string } }> = {
  news: { tone: "sun", credit: { en: "Newspaper press by R. Hoe & Co., old print, public domain.", fr: "Presse à journaux de R. Hoe & Co., gravure ancienne, domaine public." } },
  canada: { tone: "sky", credit: { en: "Shooting the Rapids, Frances Anne Hopkins, 1879, public domain.", fr: "Shooting the Rapids, Frances Anne Hopkins, 1879, domaine public." } },
  checked: { tone: "paper" },
  immersive: { tone: "ink", credit: { en: "RMS Titanic, photo by F. G. O. Stuart, 10 April 1912, public domain.", fr: "RMS Titanic, photo de F. G. O. Stuart, 10 avril 1912, domaine public." } },
  desk: { tone: "coral", credit: { en: "Imperial 55 typewriter, photo released to the public domain (CC0).", fr: "Machine à écrire Imperial 55, photo versée au domaine public (CC0)." } },
  watch: { tone: "ink", credit: { en: "The Horse in Motion, Eadweard Muybridge, 1878, public domain.", fr: "The Horse in Motion, Eadweard Muybridge, 1878, domaine public." } },
  lab: { tone: "sky" },
  ideas: { tone: "coral" },
  satellites: { tone: "ink", credit: { en: "Earth: NASA, Apollo 17, 1972. The dots are a drawing: 1 stands for about 230 satellites.", fr: "La Terre : NASA, Apollo 17, 1972. Les points sont un dessin : 1 pour environ 230 satellites." } },
  wheels: { tone: "sun" },
  lawyer: { tone: "sky", credit: { en: "Figure from Thomas Couture's Lawyer Going to Court, about 1860, public domain.", fr: "Personnage tiré de Lawyer Going to Court, de Thomas Couture, vers 1860, domaine public." } },
};

const WORDS = {
  news: { en: "News", fr: "Actualités" }, canada: { en: "Canada", fr: "Canada" }, checked: { en: "Checked", fr: "Vérifié" }, immersive: { en: "Immersive", fr: "Immersif" }, journalism: { en: "Journalism", fr: "Journalisme" },
  desk: { en: "Open Desk", fr: "Open Desk" }, watch: { en: "Watch", fr: "Vidéos" }, lab: { en: "Lab", fr: "Labo" }, ideas: { en: "Ideas", fr: "Idées" }, legs: { en: "Legs", fr: "Jambes" }, wheels: { en: "Wheels", fr: "Roues" },
  typed: { en: ["Who said it?", "What shows it?", "Who checked it?", "What changed?"], fr: ["Qui l'a dit?", "Où est la preuve?", "Qui a vérifié?", "Et depuis?"] },
  few: { en: "20 a year", fr: "20 par année" }, many: { en: "Dozens a week", fr: "Des dizaines par semaine" },
} as const;

/** Where the wheels of the press turn: centre and radius in the picture (1340 x 868). */
const GEARS: [number, number, number][] = [[422, 552, 31], [469, 581, 29], [526, 581, 29], [569, 553, 28], [492, 632, 25]];
function press(): string {
  const W = 1515, H = 981;
  return `<span class="kg-press">${pic("press", 1340, 868, "")}${GEARS.map(([x, y, r], i) => `<i class="${i % 2 ? "is-back" : ""}" style="left:${((x - r) / W * 100).toFixed(2)}%;top:${((y - r) / H * 100).toFixed(2)}%;width:${(2 * r / W * 100).toFixed(2)}%;background-size:${(W / (2 * r) * 100).toFixed(1)}% auto;background-position:${((x - r) / (W - 2 * r) * 100).toFixed(2)}% ${((y - r) / (H - 2 * r) * 100).toFixed(2)}%"></i>`).join("")}</span>`;
}

/** A letter that walks, or rolls. Drawn, because there is no picture of a walking letter. */
function walker(text: string, wheels: boolean): string {
  return [...text].map((c, i) => {
    const foot = wheels
      ? `<svg class="kg-wh" viewBox="0 0 100 100" style="--d:${-luck(i) * 2}s"><circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" stroke-width="12"/><path d="M50 8v84M8 50h84M20 20l60 60M80 20L20 80" stroke="currentColor" stroke-width="7"/><circle cx="50" cy="50" r="13" fill="var(--coral-k)"/></svg>`
      : `<svg class="kg-lg" viewBox="0 0 100 130"><g class="a"><path d="M36 -6L30 58l10 52" /><path d="M36 110h26" /></g><g class="b"><path d="M64 -6l8 62-6 54" /><path d="M62 110h26" /></g></svg>`;
    return `<span style="--i:${i}"><b>${esc(c)}</b>${foot}</span>`;
  }).join("");
}

/** The word as glass, and three colours rising in it. */
function vessel(text: string): string {
  const w = Math.round(advance(text, false, 100) * 100), liquids = ["#ff6f52", "#fbcb35", "#14171a", "#2f7fb8"], n = text.length, part = w / n;
  const wavy = (h: number) => { let d = `M-80 ${h}`; for (let x = -80; x < w + 160; x += 40) d += `q10 -5 20 0t20 0`; return `${d}V200H-80z`; };
  let x = 0;
  const cells = [...text].map((c, i) => { const a = advance(c, false, 100) * 100, at = x; x += a; return { c, i, at, a }; });
  return `<svg class="kg-lab" viewBox="0 -6 ${w} 96" role="presentation"><defs><clipPath id="kgl"><text x="0" y="78" textLength="${w}">${esc(text)}</text></clipPath></defs><text class="g" x="0" y="78" textLength="${w}">${esc(text)}</text><g clip-path="url(#kgl)">${cells.map(({ i, at, a }) => `<svg x="${at.toFixed(1)}" y="-6" width="${a.toFixed(1)}" height="100" viewBox="0 -6 ${a.toFixed(1)} 100"><g class="l" style="--i:${i};--to:${[26, 44, 12, 34][i % 4]}px"><path d="${wavy(0)}" fill="${liquids[i % 4]}"/></g>${[0, 1, 2, 3, 4].map(k => `<circle class="u" style="--i:${i * 5 + k}" cx="${between(i * 9 + k, 0.15, 0.85) * a}" cy="96" r="${between(i * 7 + k, 1.2, 3.4)}" fill="#fcfaf3"/>`).join("")}</svg>`).join("")}</g></svg>`;
}

/** `lone`: the scene fills a page of the stage by itself, so its word is the page's name. */
export function sceneHtml(id: SceneId, l: Locale, x: Extra = {}): string {
  const W = <K extends keyof typeof WORDS>(k: K) => WORDS[k][l] as (typeof WORDS)[K][Locale];
  const scrap = (n: number, cls: string, i: number) => { const s = [[420, 560], [520, 360], [360, 480], [560, 420]][n - 1]; return `<span class="${cls}" style="--i:${i};--r:${between(i + 3, -14, 14)}deg;--x:${between(i + 40, -1, 1)};--y:${between(i + 80, -1, 1)}">${pic(`scrap-${n}`, s[0], s[1], "")}</span>`; };
  let inside = "";
  if (id === "news") {
    const lines = x.lines ?? [], run = lines.map(h => `<a href="${esc(h.href)}" tabindex="-1">${esc(h.text)}</a>`).join("<i></i>");
    inside = `${word(W("news"), l === "fr" ? 95 : 56, 74)}${press()}<div class="kg-web"><p>${run}<i></i>${run}<i></i></p></div>`;
  } else if (id === "canada") inside = `${word(W("canada"), 95, 64)}${wave("news", "w1")}${pic("canoe", 999, 882, "kg-canoe")}${wave("sky", "w2")}${wave("coral", "w3")}`;
  else if (id === "immersive") inside = `${word(W("immersive"), 95, 52)}${wave("news2", "w1")}${pic("titanic", 1632, 951, "kg-ship")}${wave("sky", "w2")}${wave("ink", "w3")}${word(W("journalism"), 62, 24, "is-2")}`;
  else if (id === "desk") inside = `${word(W("desk"), 95, 60)}${[[1, 0], [2, 1], [3, 2], [4, 3], [2, 4]].map(([n, i]) => scrap(n, "kg-fly", i)).join("")}<div class="kg-page"><p>${W("typed").map((t, i) => `<span style="--i:${i};--n:${t.length}">${esc(t)}</span>`).join("")}</p></div>${pic("typewriter", 1337, 736, "kg-type")}`;
  else if (id === "watch") inside = `${word(W("watch"), 95, 86)}${x.posters?.length ? `<i class="kg-reel">${[...x.posters, ...x.posters].map(p => `<img src="${esc(p)}" alt="" width="270" height="480" loading="lazy" decoding="async" referrerpolicy="no-referrer">`).join("")}</i>` : ""}<i class="kg-horse"></i>`;
  else if (id === "checked") {
    const claim = x.claim ?? "", size = `style="--len:${Math.max(40, claim.length)}"`;
    inside = `<p class="kg-claim" ${size}>${esc(claim)}</p><div class="kg-lens"><p class="kg-claim" ${size}>${esc(claim)}</p></div><i class="kg-ring"></i><em class="kg-stamp">${esc(x.verdict ?? "")}</em>`;
  } else if (id === "lab") inside = vessel(W("lab"));
  else if (id === "ideas") inside = `${word(W("ideas"), 95, 78)}<img class="kg-kite" src="/img/editions/kite.webp" alt="" loading="lazy" decoding="async">${wave("ink", "w3")}`;
  else if (id === "satellites") inside = `<span class="kg-globe">${pic("earth", 769, 767, "")}<canvas></canvas></span>`;
  else if (id === "wheels") inside = `<div class="kg-walk" style="--k:${(advance(W("legs"), false, 86) + 0.1).toFixed(2)}">${walker(W("legs"), false)}</div><div class="kg-walk is-on-wheels" style="--k:${(advance(W("wheels"), false, 86) + 0.1).toFixed(2)}">${walker(W("wheels"), true)}</div>`;
  else if (id === "lawyer") inside = `<em class="kg-tag is-few">${esc(W("few"))}</em>${pic("lawyer", 528, 768, "kg-law")}${Array.from({ length: 22 }, (_, i) => `<span class="kg-pile" style="--i:${i};--r:${between(i + 3, -14, 14)}deg;--x:${between(i + 40, -1, 1)};--y:${between(i + 80, -1, 1)}">${pic(`form-${1 + (i % 2)}`, i % 2 ? 500 : 420, i % 2 ? 380 : 560, "")}</span>`).join("")}<em class="kg-tag is-many">${esc(W("many"))}</em>`;
  return `<div class="kg is-${SCENES[id].tone}" data-kg="${id}"><div class="kg-s" aria-hidden="true">${inside}</div></div>`;
}

const PAPERS = ["a", "b", "c", "d", "e"] as const;
/** A headline as words cut out of the paper. It stays one sentence for whoever reads it aloud or copies it. */
export function paperWords(text: string): string {
  const all = hands(text), n = [...text].reduce((a, c) => a + c.charCodeAt(0), 0);
  return `<span class="pw">${all.map((w, i) => {
    const t = w.map(r => r.text).join(""), told = w.some(r => r.grid), big = told || t.length > 8;
    const cls = told ? "is-told" : `is-${PAPERS[Math.floor(luck(n + i * 3) * PAPERS.length)]}`;
    return `<span class="${cls}${big ? " is-big" : ""}" style="--i:${i};--r:${between(n + i, -2.4, 2.4)}deg;--y:${between(n + i * 5, -0.05, 0.05)}em">${esc(t)}</span>`;
  }).join(" ")}</span>`;
}
/** A number on paper strips: each figure rolls to its place. */
export function paperNumber(big: string): string {
  const marks = [...big], k = marks.reduce((a, c) => a + (/\d/.test(c) ? 0.74 : /[.,\s\u00a0]/.test(c) ? 0.34 : 0.86), 0);
  return `<span class="pn" style="--k:${k.toFixed(2)}"><span class="sr-only">${esc(big)}</span>${marks.map((c, i) => (/\d/.test(c) ? `<i class="d" aria-hidden="true" style="--i:${i};--to:${Number(c)}"><u>${"0123456789".split("").join("<br>")}</u></i>` : `<i class="${/[.,\s\u00a0]/.test(c) ? "s" : "m"}" aria-hidden="true">${esc(c)}</i>`)).join("")}</span>`;
}

/* ---- motion ---- */

const calm = () => typeof matchMedia === "undefined" || matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Satellites on orbits that pass near the poles, like the ones the story is about. */
function swarm(canvas: HTMLCanvasElement, still: boolean): (on: boolean) => void {
  const g = canvas.getContext("2d"), N = 4300;
  if (!g) return () => {};
  const S = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) { S[i * 4] = Math.floor(luck(i) * 46) / 46 * Math.PI; S[i * 4 + 1] = luck(i + 5000) * Math.PI * 2; S[i * 4 + 2] = 1.12 + Math.floor(luck(i + 9000) * 4) * 0.085 + luck(i + 777) * 0.02; S[i * 4 + 3] = 0.1 + luck(i + 333) * 0.05; }
  let frame = 0, last = 0, from = 0;
  const draw = (t: number) => {
    const box = canvas.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), w = Math.round(box.width * dpr);
    if (!w) return;
    if (canvas.width !== w) { canvas.width = w; canvas.height = w; }
    const c = w / 2, R = w / 3.1, s = Math.max(1.6, w / 420), shown = still ? N : Math.min(N, Math.round(N * Math.min(1, t / 4.5) ** 1.8)), tilt = 0.42;
    g.clearRect(0, 0, w, w);
    for (let i = 0; i < shown; i++) {
      const node = S[i * 4] + t * 0.03, a = S[i * 4 + 1] + t * S[i * 4 + 3] * 2, r = S[i * 4 + 2];
      const u = Math.cos(a) * r, v = Math.sin(a) * r, x = u * Math.sin(0.14) + 0, px = u * Math.cos(node), pz = u * Math.sin(node) + x * 0.1, y = v * Math.cos(tilt) - pz * Math.sin(tilt), z = v * Math.sin(tilt) + pz * Math.cos(tilt);
      if (z < 0 && Math.hypot(px, y) < 1) continue;
      g.fillStyle = i % 5 ? (z < 0 ? "#8f8a78" : "#fcfaf3") : z < 0 ? "#8d7424" : "#fbcb35";
      g.fillRect(c + px * R - s / 2, c - y * R - s / 2, s, s);
    }
  };
  if (still) { const go = () => draw(8); go(); return go; }
  const loop = (now: number) => { if (now - last > 40) { last = now; from ||= now; draw((now - from) / 1000); } frame = requestAnimationFrame(loop); };
  return on => { cancelAnimationFrame(frame); if (on) frame = requestAnimationFrame(loop); };
}

/** The lens goes along the claim by itself, then follows the reader's finger or mouse. */
function lens(root: HTMLElement): (on: boolean) => void {
  const box = root.querySelector<HTMLElement>(".kg-s")!, text = root.querySelector<HTMLElement>(".kg-claim")!;
  let frame = 0, from = 0, mine = false;
  const line = (row: number) => { const pad = parseFloat(getComputedStyle(text).paddingTop), h = text.offsetHeight - pad; return ((pad + (h * (row + 0.5)) / 3) / box.clientHeight) * 100; };
  const put = (x: number, y: number) => { box.style.setProperty("--lx", `${x.toFixed(2)}%`); box.style.setProperty("--ly", `${y.toFixed(2)}%`); };
  const loop = (now: number) => {
    from ||= now;
    const t = (now - from) / 1000, p = Math.min(1, t / 6), row = Math.floor(p * 3), q = p * 3 - row;
    if (!mine && p < 1) { put(row % 2 ? 84 - q * 66 : 18 + q * 66, line(row)); frame = requestAnimationFrame(loop); }
    else if (!mine) { put(66, line(1)); box.classList.add("is-done"); }
  };
  root.addEventListener("pointermove", e => { const b = box.getBoundingClientRect(); mine = true; box.classList.add("is-done"); put(((e.clientX - b.left) / b.width) * 100, ((e.clientY - b.top) / b.height) * 100); });
  return on => { cancelAnimationFrame(frame); if (on && !mine && !box.classList.contains("is-done")) frame = requestAnimationFrame(loop); };
}

/** Wakes every scene, paper headline and paper number in `root`: each plays while it is in view, and again when it is tapped. */
export function mountCollages(root: HTMLElement): () => void {
  const still = calm(), off: (() => void)[] = [], parts = [...root.querySelectorAll<HTMLElement>(".kg, .pw, .pn")];
  const runs = new Map<Element, (on: boolean) => void>();
  for (const el of parts) {
    const cv = el.querySelector("canvas");
    if (cv) runs.set(el, swarm(cv, still));
    if (el.dataset.kg === "checked" && !still) runs.set(el, lens(el));
    if (!still) el.classList.add("is-armed");
  }
  if (still || typeof IntersectionObserver === "undefined") { parts.forEach(p => p.classList.remove("is-armed")); return () => {}; }
  const io = new IntersectionObserver(list => { for (const e of list) { e.target.classList.toggle("is-on", e.isIntersecting); runs.get(e.target)?.(e.isIntersecting); } }, { threshold: 0.18 });
  parts.forEach(p => io.observe(p));
  const again = (e: MouseEvent) => {
    const el = (e.target as Element).closest<HTMLElement>(".kg");
    if (!el || (e.target as Element).closest("a, button")) return;
    el.classList.remove("is-armed", "is-on");
    void el.offsetWidth;
    el.classList.add("is-armed", "is-on");
  };
  root.addEventListener("click", again);
  off.push(() => root.removeEventListener("click", again), () => io.disconnect(), () => runs.forEach(f => f(false)));
  return () => off.forEach(f => f());
}
