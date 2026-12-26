/**
 * The flying map: land as dots, one camera, points in degrees. Points on the pad are metres from
 * the shuttle stack. No library, no tiles, no request to anyone.
 */
import type { Land } from "./land";

export const PAD: [number, number] = [-80.620833, 28.627222];
const M = 1 / 111320, ML = M / Math.cos((PAD[1] * Math.PI) / 180);
/** Camera stops: longitude, latitude, width of the view in degrees. */
const VIEWS = [[-10, 24, 340], [-94, 50, 70], [-80.95, 28.35, 6.4], [PAD[0], PAD[1], 760 * ML], [PAD[0], PAD[1], 270 * ML]];
const merc = (y: number) => (Math.log(Math.tan(Math.PI / 4 + (y * Math.PI) / 360)) * 180) / Math.PI;
const ease = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
type Dots = { o: number[]; st: number }[];
type Cam = { x: number; y: number; s: number; W: number; H: number };
type G = CanvasRenderingContext2D;

export async function loadLand(): Promise<Dots> {
  const { LAND } = await import("./land");
  return dots(LAND);
}
export const dots = (land: Land): Dots => land.map(L => {
  const b = atob(L.b), o: number[] = [];
  for (let y = 0; y < L.h; y++) {
    const my = merc(L.y1 - (y + 0.5) * L.st);
    for (let x = 0; x < L.w; x++) { const i = y * L.w + x; if ((b.charCodeAt(i >> 3) >> (i & 7)) & 1) o.push(L.x0 + (x + 0.5) * L.st, my); }
  }
  return { o, st: L.st };
});

export function camera(at: number, W: number, H: number): Cam {
  const t = Math.max(0, Math.min(VIEWS.length - 1, at)), i = Math.min(VIEWS.length - 2, Math.floor(t)), f = ease(t - i), a = VIEWS[i], b = VIEWS[i + 1];
  const fit = (n: number) => (n === 0 ? Math.max(W, H * 0.6) : n < 3 ? W : Math.min(W, H));
  const s0 = fit(i) / a[2], s1 = fit(i + 1) / b[2], s = s0 * Math.pow(s1 / s0, f), k = Math.abs(s1 - s0) < 1e-9 ? f : (s1 / (s1 - s0)) * (1 - s0 / s);
  return { x: a[0] + (b[0] - a[0]) * k, y: merc(a[1]) + (merc(b[1]) - merc(a[1])) * k, s, W, H };
}
const middle = (c: Cam) => c.W * (c.W > 900 ? 0.58 : 0.5);
export const spot = (c: Cam, lon: number, lat: number): [number, number] => [middle(c) + (lon - c.x) * c.s, c.H / 2 - (merc(lat) - c.y) * c.s];
export const onPad = (c: Cam, east: number, north: number): [number, number] => { const p = spot(c, ...PAD), m = c.s * ML; return [p[0] + east * m, p[1] - north * m]; };
const mix = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join()})`;

export function drawMap(q: G, land: Dots, W: number, H: number, t: number, relief?: HTMLImageElement | null): Cam {
  const c = camera(t, W, H), night = ease((t - 2.35) / 0.35);
  const dark = typeof document !== "undefined" && document.documentElement.dataset.theme === "dark";
  q.fillStyle = mix(dark ? [18, 44, 64] : [188, 216, 238], [20, 23, 26], night);
  q.fillRect(0, 0, W, H);
  const cx = middle(c), cy = H / 2;
  land.forEach((D, n) => {
    const g = D.st * c.s, next = land[n + 1], gn = next ? next.st * c.s : 0;
    let al = n ? ease((g - 0.7) / 0.5) : 1;
    if (next) al *= 1 - ease((gn - 0.7) / 0.5);
    if (n === 2) al *= 1 - ease((g - 26) / 40);
    if (al <= 0.01) return;
    q.globalAlpha = al;
    q.fillStyle = mix(dark ? [156, 202, 240] : [20, 23, 26], [120, 128, 136], night);
    const r = Math.max(0.42, Math.min(g * 0.34, 9)), o = D.o;
    q.beginPath();
    for (let i = 0; i < o.length; i += 2) {
      const x = cx + (o[i] - c.x) * c.s, y = cy - (o[i + 1] - c.y) * c.s;
      if (x < -9 || y < -9 || x > W + 9 || y > H + 9) continue;
      if (r < 1.6) q.rect(x - r, y - r, r * 2, r * 2);
      else { q.moveTo(x + r, y); q.arc(x, y, r, 0, 6.3); }
    }
    q.fill();
  });
  q.globalAlpha = 1;
  const w = 700 * c.s * ML;
  if (relief && w > 30) {
    const p = spot(c, ...PAD);
    q.globalAlpha = ease((w - 30) / 120);
    q.drawImage(relief, p[0] - w / 2, p[1] - w / 2, w, w);
    const e = q.createRadialGradient(p[0], p[1], w * 0.3, p[0], p[1], w * 0.5);
    e.addColorStop(0, "rgba(20,23,26,0)"); e.addColorStop(1, "rgb(20,23,26)");
    q.fillStyle = e;
    q.fillRect(p[0] - w / 2 - 1, p[1] - w / 2 - 1, w + 2, w + 2);
    q.globalAlpha = 1;
  }
  return c;
}

/** Sizes a canvas to its box and hands back a context in CSS pixels. */
function fitted(cv: HTMLCanvasElement): { q: G; W: number; H: number } | null {
  const W = cv.clientWidth, H = cv.clientHeight, q = cv.getContext("2d");
  if (!q || !W || !H) return null;
  const d = Math.min(devicePixelRatio || 1, 2);
  if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
  q.setTransform(d, 0, 0, d, 0, 0);
  return { q, W, H };
}

/** The still map on the front page. */
export function mountTease(cv: HTMLCanvasElement, land: Dots, spots: [number, number][]): () => void {
  const draw = () => {
    const f = fitted(cv);
    if (!f) return;
    const c = drawMap(f.q, land, f.W, f.H, 0.5);
    for (const [lon, lat] of [...spots, PAD]) {
      const [x, y] = spot(c, lon, lat);
      f.q.beginPath(); f.q.arc(x, y, 9, 0, 6.3); f.q.fillStyle = "#ff6f52"; f.q.fill(); f.q.lineWidth = 3; f.q.strokeStyle = "#fff"; f.q.stroke();
    }
  };
  const ro = new ResizeObserver(draw);
  ro.observe(cv);
  const lamp = new MutationObserver(draw);
  lamp.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => { ro.disconnect(); lamp.disconnect(); };
}

export type Point = {
  name: string; title: string; text: string; credit: string; image?: string; href?: string; link?: string;
  /** A place in the world, or a spot on the pad (metres east and north of the stack, and the camera stop it appears at). */
  at: { lon: number; lat: number } | { east: number; north: number; from: 3 | 4 };
};

/** Scroll through the box and the camera moves in. The points are buttons; one opens a card. */
export function mountFly(fly: HTMLElement, land: Dots, points: Point[], o: { close: string; relief: string }): () => void {
  const stage = fly.querySelector<HTMLElement>(".stage"), cv = fly.querySelector("canvas"), box = fly.querySelector<HTMLElement>(".pts"), tell = fly.querySelector<HTMLElement>(".tell");
  const steps = [...fly.querySelectorAll<HTMLElement>(".step")];
  if (!stage || !cv || !box || !tell || !cv.getContext("2d")) return () => {};
  fly.classList.add("is-on");
  const relief = new Image();
  let ready = false, open = -1, raf = 0;
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", text = "") => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const shut = () => { tell.hidden = true; if (open >= 0) buttons[open].setAttribute("aria-expanded", "false"); open = -1; };
  const buttons = points.map((p, i) => {
    const b = el("button", "pt");
    b.type = "button"; b.hidden = true; b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-label", p.name);
    b.append(el("span", "", p.name));
    b.addEventListener("click", () => {
      const was = open;
      shut();
      if (was === i) return;
      open = i; b.setAttribute("aria-expanded", "true");
      const x = el("button", "", "×"), body = el("div");
      x.type = "button"; x.setAttribute("aria-label", o.close); x.addEventListener("click", () => { shut(); b.focus(); });
      body.append(el("h3", "", p.title), el("p", "", p.text));
      if (p.href && p.link) { const a = el("a", "", p.link); a.href = p.href; body.append(a, el("br")); }
      if (p.credit) body.append(el("small", "", p.credit));
      tell.replaceChildren(x);
      if (p.image) { const im = el("img"); im.src = p.image; im.alt = ""; im.style.cssText = "width:100%;aspect-ratio:16/9;object-fit:cover"; tell.append(im); }
      tell.append(body);
      tell.hidden = false;
    });
    return b;
  });
  box.replaceChildren(...buttons);
  const top = () => parseFloat(getComputedStyle(stage).top) || 0;
  // Hold at each stop, travel between them.
  const progress = () => { const r = fly.getBoundingClientRect(), h = r.height - stage.clientHeight; return Math.max(0, Math.min(1, (top() - r.top) / Math.max(1, h))) * 4.6; };
  const hold = (t: number) => { const i = Math.floor(t); return Math.min(4, i + Math.max(0, Math.min(1, (t - i - 0.34) / 0.66))); };
  const paint = () => {
    raf = 0;
    const f = fitted(cv);
    if (!f) return;
    const { q, W, H } = f, t0 = progress(), t = hold(t0), c = drawMap(q, land, W, H, t, ready ? relief : null);
    stage.classList.toggle("pad", t > 2.5);
    if (t > 1.2 && !relief.src) relief.src = o.relief;
    const used: [number, number, number][] = [];
    points.forEach((p, i) => {
      const world = "lon" in p.at, [x, y] = "lon" in p.at ? spot(c, p.at.lon, p.at.lat) : onPad(c, p.at.east, p.at.north);
      const seen = (world ? t < 2.6 : t > 2.86 && ((p.at as { from: number }).from === 3 ? t < 3.5 : t > 3.3)) && x > 10 && y > 10 && x < W - 10 && y < H - 10, b = buttons[i];
      b.hidden = !seen;
      if (!seen) { if (open === i) shut(); return; }
      // A name goes left when the right side is full, and steps aside for its neighbour.
      const wide = p.name.length * 8.6 + 44, hits = (l: number, r: number) => l < 0 || r > W || used.some(u => Math.abs(u[2] - y) < 21 && l < u[1] && u[0] < r);
      const right = !hits(x, x + wide), left = !right && !hits(x - wide, x), dot = !right && !left;
      used.push(dot ? [x - 14, x + 14, y] : left ? [x - wide, x, y] : [x, x + wide, y]);
      b.classList.toggle("left", left); b.classList.toggle("dot", dot);
      b.style.transform = left ? `translate(${x + 44}px,${y}px) translateX(-100%)` : `translate(${x}px,${y}px)`;
    });
    steps.forEach((s, i) => {
      const d = t0 - i - 0.1;
      s.style.transform = `translateY(${H * (W > 760 ? 0.36 : 0.06) - d * H * (W > 760 ? 1.5 : 1.7)}px)`;
      s.style.visibility = Math.abs(d) < 0.75 ? "visible" : "hidden";
    });
  };
  const ask = () => { if (!raf) raf = requestAnimationFrame(paint); };
  relief.onload = () => { ready = true; ask(); };
  const ro = new ResizeObserver(ask);
  ro.observe(stage);
  addEventListener("scroll", ask, { passive: true });
  ask();
  return () => { cancelAnimationFrame(raf); ro.disconnect(); removeEventListener("scroll", ask); shut(); box.replaceChildren(); fly.classList.remove("is-on"); };
}
