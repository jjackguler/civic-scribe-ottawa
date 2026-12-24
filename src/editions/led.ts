/**
 * The lights in the name. "AI" is drawn in cells (nameplate.ts), so now and then it can be what cells are for:
 * a small LED board that lights up in the paper's colours for a few seconds, and then goes back to ink.
 * By night the letters stay lit (src/paper.css). Without code, or with less motion asked for, the name is simply still.
 */
import { PLATE } from "./nameplate";

export const COLS = 17, ROWS = 14; // the letters, with one cell of board around them
const PITCH = 800 / 12, ORIGIN = Math.min(...PLATE.cells.map(c => c[0]));
export const cellOf = ([x, y]: [number, number]) => [Math.round((x - ORIGIN) / PITCH) + 1, Math.round((y - ORIGIN) / PITCH) + 1] as const;
const at = (c: number, r: number) => r * COLS + c;
const LETTERS = PLATE.cells.map(p => cellOf(p)), ORDER = LETTERS.map(([c, r]) => at(c, r)), ON = new Set(ORDER);
/** Unlit, resting letter, then the lights: sun, coral, sky, mint, white. */
export const LIGHTS = ["#2b3035", "#6d6248", "#ffd23e", "#ff6b4a", "#6cc3ff", "#5fdc96", "#fff6dc"];
const hash = (a: number, b: number, c = 0) => { const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return v - Math.floor(v); };
const hue = (n: number) => 2 + (((Math.floor(n) % 4) + 4) % 4);

// Two dots and a smile, and it winks.
const FACE = ["   XX      XX    ", "   XX      XX    ", "   XX      XX    ", "", "", "  O          O   ", "  OO        OO   ", "   OOO    OOO    ", "     OOOOOO      "];
const face = (wink: boolean) => { const out: [number, number, number][] = []; FACE.forEach((l, r) => [...l].forEach((ch, c) => { if (ch === " ") return; if (wink && ch === "X" && c > 8 && r !== 1) return; out.push([c + 1, r + 2, ch === "X" ? 4 : 3]); })); return out; };

type Show = (t: number, set: (c: number, r: number, light: number) => void) => void;
export const SHOWS: Record<string, Show> = {
  wave: (t, set) => LETTERS.forEach(([c, r]) => set(c, r, hue((c + r * 0.6 - t * 8) / 3))),
  bars: (t, set) => LETTERS.forEach(([c, r]) => { const h = 6.5 + 3 * Math.sin(t * 4.6 + c * 0.9) + 2.6 * Math.sin(t * 2.9 + c * 2.1); set(c, r, ROWS - 1 - r <= h ? (r > 8 ? 5 : r > 4 ? 2 : 3) : 1); }),
  typed: (t, set) => { const n = Math.floor(t * 38); LETTERS.forEach(([c, r], i) => { if (i <= n) set(c, r, i > n - 5 ? 6 : hue(r / 3)); }); },
  chase: (t, set) => LETTERS.forEach(([c, r]) => { const a = Math.atan2(r - 6.5, c - 8) / (2 * Math.PI) + 0.5, d = (((t * 0.55 - a) % 1) + 1) % 1; set(c, r, d < 0.08 ? 6 : d < 0.75 ? hue(d * 5.4) : 1); }),
  spark: (t, set) => LETTERS.forEach(([c, r]) => set(c, r, hue(hash(c, r, Math.floor(t * 2 + hash(r, c))) * 4))),
  hello: (t, set) => (t > 0.9 && t < 3.6 ? face(t > 2.1 && t < 2.5).forEach(p => set(...p)) : SHOWS.wave(t, set)),
};
export const SECONDS = 4.6;
/** The whole board at one moment: a light for every cell. */
export function board(show: string, t: number): Uint8Array {
  const out = new Uint8Array(COLS * ROWS);
  SHOWS[show](t, (c, r, light) => {
    // The letters come on one cell after another, and go the same way.
    const z = hash(c, r) * 0.45;
    if (t > z && t < SECONDS - 0.45 + z) out[at(c, r)] = light;
  });
  return out;
}
export const isLetter = (i: number) => ON.has(i);

const NS = "http://www.w3.org/2000/svg", PLAY = ["wave", "hello", "bars", "typed", "chase", "spark"];
/** `every`: seconds of ink between two shows. Pointing at the name starts the next one. */
export function mountLed(svg: SVGSVGElement, { every = 16, first = 1.4 } = {}): () => void {
  if (globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return () => {};
  let rects: SVGRectElement[] = [], last = new Uint8Array(0), next = 0, timer = 0, raf = 0, seen = false, on = false;
  const build = () => {
    const g = document.createElementNS(NS, "g"), rect = (x: number, y: number, w: number, h: number) => { const e = document.createElementNS(NS, "rect"); e.setAttribute("x", x.toFixed(1)); e.setAttribute("y", y.toFixed(1)); e.setAttribute("width", String(w)); e.setAttribute("height", String(h)); g.append(e); return e; };
    g.setAttribute("class", "np-b");
    rect(-PITCH - 14, -PITCH - 14, COLS * PITCH + 28, ROWS * PITCH + 28).setAttribute("fill", "#14171a");
    rects = Array.from({ length: COLS * ROWS }, (_, i) => rect(ORIGIN + ((i % COLS) - 1) * PITCH, ORIGIN + (Math.floor(i / COLS) - 1) * PITCH, PLATE.cell, PLATE.cell));
    svg.insertBefore(g, svg.lastElementChild); last = new Uint8Array(rects.length).fill(255);
  };
  const wait = (s: number) => { clearTimeout(timer); timer = window.setTimeout(play, s * 1000); };
  const stop = () => { cancelAnimationFrame(raf); on = false; svg.classList.remove("is-lit"); };
  function play() {
    if (on || !svg.isConnected) return;
    if (!seen || document.hidden) return wait(4);
    if (!rects.length) build();
    clearTimeout(timer); on = true; const show = PLAY[next++ % PLAY.length], t0 = performance.now(); let tick = -1;
    svg.classList.add("is-lit");
    const step = (now: number) => {
      const t = (now - t0) / 1000;
      if (t >= SECONDS) { stop(); return wait(every); }
      const k = Math.floor(t * 12); // twelve pictures a second, like the paper's films
      if (k !== tick) { tick = k; const b = board(show, k / 12); for (let i = 0; i < b.length; i++) if (b[i] !== last[i]) rects[i].setAttribute("fill", LIGHTS[b[i]]); last = b; }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  const io = new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; if (!seen && on) { stop(); wait(every); } }, { threshold: 0.4 });
  io.observe(svg);
  const host = svg.closest("a") ?? svg;
  host.addEventListener("pointerenter", play); host.addEventListener("focus", play);
  wait(first);
  return () => { clearTimeout(timer); stop(); io.disconnect(); host.removeEventListener("pointerenter", play); host.removeEventListener("focus", play); svg.querySelector(".np-b")?.remove(); };
}
