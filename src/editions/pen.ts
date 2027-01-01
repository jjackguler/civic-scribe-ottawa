/**
 * A real pen on the page. Three things stand at the bottom of the screen beside a story: a
 * highlighter, a fountain pen and a pencil with sticky notes. Pick one up and it follows your
 * hand: the highlighter marks whole words, the pen writes anywhere, a note takes typing.
 *
 * While it writes, the body of the pen goes glassy and only the tip stays solid, so the reader sees
 * the exact spot the ink comes from. Each tool has its own sound (sound.ts), with one switch.
 *
 * Marks are kept per story in this browser only (localStorage), tied to the paragraph's own
 * words, so they stay in place when the page gets narrower or a paragraph moves.
 * The article's own HTML is never changed: marks are drawn on a sheet laid over it.
 */
import { hit, rub as rubbing, setSound, soundOn, type Rub } from "./sound";

type Locale = "en" | "fr";
type Tool = "mark" | "pen" | "note" | "rub";
type Mark = { k: string; s: number; e: number; t: string };
type Ink = { k: string; p: number[] };
type Note = { k: string; x: number; y: number; t: string };
type Page = { m: Mark[]; i: Ink[]; n: Note[] };

const COPY = {
  en: { pick: "Pick up a pen", mark: "Highlighter", pen: "Pen", note: "Note", rub: "Eraser", down: "Put it down", undo: "Undo", save: "Save my marks as a picture", hint: { mark: "Drag over the words you want to keep.", pen: "Write or draw anywhere on the story.", note: "Tap where the note goes, then type.", rub: "Tap a mark to rub it out." }, write: "Write here", bin: "Throw away", tray: "Pens", made: "Marked in AI Broadsheet", none: "Mark a line first.", loud: "Sound: on", mute: "Sound: off" },
  fr: { pick: "Prenez un stylo", mark: "Surligneur", pen: "Stylo", note: "Note", rub: "Gomme", down: "Reposer", undo: "Annuler", save: "Enregistrer mes passages en image", hint: { mark: "Glissez sur les mots à garder.", pen: "Écrivez ou dessinez où vous voulez.", note: "Touchez l'endroit, puis écrivez.", rub: "Touchez une marque pour l'effacer." }, write: "Écrivez ici", bin: "Jeter", tray: "Stylos", made: "Surligné dans AI Broadsheet", none: "Surlignez d'abord une ligne.", loud: "Son : oui", mute: "Son : non" },
} as const;

const NS = "http://www.w3.org/2000/svg";
let uid = 0;
/** The objects themselves, tip up, 44 wide and 210 tall. Drawn, not photographed. */
function object(tool: Tool): string {
  const u = `ed${++uid}`;
  const round = (id: string, a: string, b: string, c: string, d = a) => `<linearGradient id="${u}${id}"><stop offset="0" stop-color="${a}"/><stop offset=".28" stop-color="${b}"/><stop offset=".62" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient>`;
  const body: Record<Tool, string> = {
    mark: `<defs>${round("a", "#d9a400", "#fff0a0", "#ffd23e", "#b88700")}${round("b", "#0b0d0f", "#5a626b", "#23282d", "#050607")}${round("c", "#c79a00", "#ffef9c", "#f5c21c", "#a87c00")}</defs>
      <g class="tp"><path d="M12 28 13 15 28 4q3-1 3 2l1 22z" fill="#f0a800" stroke="#14171a" stroke-width="2" stroke-linejoin="round"/><path d="M17 24 18 16l9-7" fill="none" stroke="#fff3b0" stroke-width="2.4" stroke-linecap="round"/><path d="M11 46 13 27h20l1 19z" fill="url(#${u}b)"/></g><g class="bd"><path d="M8 62q0-10 5-16h20q4 6 4 16v148H8z" fill="url(#${u}a)"/><path d="M8 78h29v6H8z" fill="url(#${u}b)"/><path d="M13 96h19v74H13z" fill="#14171a" opacity=".9"/><text x="0" y="0" transform="translate(27 163) rotate(-90)" font-family="Schibsted Grotesk,Arial" font-weight="800" font-size="9.4" textLength="64" fill="#ffd23e">BROADSHEET</text></g>`,
    pen: `<defs>${round("a", "#05263b", "#4a93c4", "#0b5c8f", "#031a2a")}${round("b", "#8a6a1c", "#fff3c4", "#e2b94a", "#6b4f10")}${round("c", "#0b0d0f", "#6a737c", "#23282d", "#050607")}</defs>
      <g class="tp"><path d="M22 4q9 20 9 34l-3 12H16l-3-12Q13 24 22 4z" fill="url(#${u}b)" stroke="#14171a" stroke-width="1.2"/><path d="M22 6v28" stroke="#5a430c" stroke-width="1.3"/><circle cx="22" cy="35" r="2.4" fill="#5a430c"/></g><g class="bd"><path d="M14 50h16l3 30H11z" fill="url(#${u}c)"/><path d="M10 80h24v7H10z" fill="url(#${u}b)"/><path d="M9 87h26l1 123H8z" fill="url(#${u}a)"/><path d="M15 92v116" stroke="#fff" stroke-width="2.4" opacity=".45"/></g>`,
    note: `<defs>${round("a", "#c4452c", "#ff9c86", "#ff6f52", "#a5331c")}${round("b", "#d9b98a", "#fff2dd", "#efd3a6", "#b99562")}</defs>
      <g class="tp"><path d="M22 6 9 48h26z" fill="url(#${u}b)"/><path d="M22 6l-4.3 14h8.6z" fill="#14171a"/></g><g class="bd"><path d="M8 50l5-4 5 4 4-4 5 4 4-4 5 4v160H8z" fill="url(#${u}a)"/><path d="M17 52v158M27 52v158" stroke="#8d2a17" stroke-width="1.4" opacity=".55"/></g>`,
    rub: `<defs>${round("a", "#d77f8c", "#ffe1e6", "#f7a8b4", "#c06876")}${round("b", "#0b5c8f", "#a9d3f0", "#3f8dc0", "#07405f")}</defs>
      <g class="tp"><path d="M8 40q0-14 14-14t14 14v44H8z" fill="url(#${u}a)"/></g><g class="bd"><path d="M6 78h32v132H6z" fill="url(#${u}b)"/><path d="M6 92h32v5H6zM6 104h32v5H6z" fill="#fff"/></g>`,
  };
  return `<svg xmlns="${NS}" viewBox="0 0 44 210" width="44" height="210" aria-hidden="true">${body[tool]}</svg>`;
}

const hash = (s: string) => { let h = 5381; for (let i = 0; i < s.length; i++) h = (Math.imul(h, 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
const keyOf = (p: Element) => hash((p.textContent ?? "").trim().slice(0, 160));
/** Steady small wobble, so an edge looks hand-made and never flickers. */
const jig = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x) - 0.5; };

/** Written strokes swell when the hand slows, as ink does. `p` is x,y,x,y in pixels. */
export function inkPath(raw: number[], width = 2.7): string {
  let p = raw;
  // two rounds of corner cutting: a hand draws curves, a mouse sends dots
  for (let round = 0; round < 2 && p.length > 4; round++) {
    const q = [p[0], p[1]];
    for (let i = 0; i + 3 < p.length; i += 2) q.push(p[i] * 0.75 + p[i + 2] * 0.25, p[i + 1] * 0.75 + p[i + 3] * 0.25, p[i] * 0.25 + p[i + 2] * 0.75, p[i + 1] * 0.25 + p[i + 3] * 0.75);
    q.push(p[p.length - 2], p[p.length - 1]);
    p = q;
  }
  const n = p.length / 2;
  if (n < 2) { const r = width * 0.75; return `M${(p[0] - r).toFixed(1)} ${p[1].toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`; }
  const up: string[] = [], back: string[] = [];
  let w = width;
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1);
    const dx = p[b * 2] - p[a * 2], dy = p[b * 2 + 1] - p[a * 2 + 1], len = Math.hypot(dx, dy) || 1;
    w += (Math.max(1.3, width * 1.35 - len * 0.16) - w) * 0.12;
    const h = (i === 0 || i === n - 1 ? 0.5 : 1) * (w / 2) * (1 + 0.35 * Math.abs(dx / len)), nx = (-dy / len) * h, ny = (dx / len) * h;
    up.push(`${(p[i * 2] + nx).toFixed(1)} ${(p[i * 2 + 1] + ny).toFixed(1)}`);
    back.unshift(`${(p[i * 2] - nx).toFixed(1)} ${(p[i * 2 + 1] - ny).toFixed(1)}`);
  }
  return `M${up.join("L")}L${back.join("L")}z`;
}
/** One swipe of a highlighter over a line of text. */
export function markPath(x: number, y: number, w: number, h: number, seed: number): string {
  const j = (k: number, a = 3) => jig(seed + k) * a, t = y + h * 0.1, b = y + h * 0.94, s = 5;
  return `M${(x - s + j(1)).toFixed(1)} ${(t + j(2)).toFixed(1)}Q${(x + w / 2).toFixed(1)} ${(t + j(3, 4)).toFixed(1)} ${(x + w + s + j(4)).toFixed(1)} ${(t + j(5)).toFixed(1)}L${(x + w + s - 3 + j(6, 5)).toFixed(1)} ${(b + j(7)).toFixed(1)}Q${(x + w / 2).toFixed(1)} ${(b + j(8, 4)).toFixed(1)} ${(x - s + 2 + j(9, 5)).toFixed(1)} ${(b + j(10)).toFixed(1)}z`;
}

function caret(x: number, y: number): { node: Node; offset: number } | null {
  const d = document as Document & { caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null; caretRangeFromPoint?: (x: number, y: number) => Range | null };
  const p = d.caretPositionFromPoint?.(x, y);
  if (p) return { node: p.offsetNode, offset: p.offset };
  const r = d.caretRangeFromPoint?.(x, y);
  return r ? { node: r.startContainer, offset: r.startOffset } : null;
}
function offsetIn(p: Element, node: Node, offset: number): number {
  if (!p.contains(node)) return -1;
  const r = document.createRange();
  r.selectNodeContents(p);
  try { r.setEnd(node, offset); } catch { return -1; }
  return r.toString().length;
}
function rangeIn(p: Element, s: number, e: number): Range | null {
  const walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), r = document.createRange();
  let seen = 0, open = false;
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const len = n.textContent!.length;
    if (!open && s < seen + len) { r.setStart(n, s - seen); open = true; }
    if (open && e <= seen + len) { r.setEnd(n, e - seen); return r; }
    seen += len;
  }
  return null;
}
/** Whole words, whichever way the hand went. */
export function words(text: string, a: number, b: number): [number, number] {
  let s = Math.min(a, b), e = Math.max(a, b);
  while (s > 0 && !/\s/.test(text[s - 1])) s--;
  while (e < text.length && !/\s/.test(text[e])) e++;
  while (s < e && /\s/.test(text[s])) s++;
  while (e > s && /\s/.test(text[e - 1])) e--;
  return [s, e];
}

export function attachPen(root: HTMLElement, o: { id: string; locale?: Locale; title?: string; select?: string }): () => void {
  const L = COPY[o.locale ?? "en"], store = `aib-pen-v1:${o.id}`;
  const page: Page = { m: [], i: [], n: [] };
  try { const s = JSON.parse(localStorage.getItem(store) ?? "null"); if (s) { page.m = s.m ?? []; page.i = s.i ?? []; page.n = s.n ?? []; } } catch { /* private mode */ }
  const history: string[] = [];
  const keep = () => { try { localStorage.setItem(store, JSON.stringify(page)); } catch { /* private mode: lasts for this visit */ } count(); };
  const before = () => { history.push(JSON.stringify(page)); if (history.length > 40) history.shift(); };

  const paras = () => [...root.querySelectorAll<HTMLElement>(o.select ?? "p")].filter(p => p.offsetParent !== null && (p.textContent ?? "").trim().length > 20 && !p.closest("[data-no-pen]"));
  const find = (k: string) => paras().find(p => keyOf(p) === k);
  if (getComputedStyle(root).position === "static") root.style.position = "relative";
  root.classList.add("ed-penned");

  const sheet = document.createElementNS(NS, "svg"), marks = document.createElementNS(NS, "g"), inks = document.createElementNS(NS, "g"), notes = document.createElement("div");
  sheet.setAttribute("class", "ed-sheet");
  sheet.setAttribute("aria-hidden", "true");
  marks.setAttribute("class", "ed-sheet-m");
  inks.setAttribute("class", "ed-sheet-i");
  sheet.append(marks, inks);
  notes.className = "ed-notes";
  root.append(sheet, notes);
  const path = (into: Element, d: string) => { const p = document.createElementNS(NS, "path"); p.setAttribute("d", d); into.append(p); return p; };
  const frame = () => root.getBoundingClientRect();
  const line = (p: Element) => parseFloat(getComputedStyle(p).lineHeight) || 28;

  const drawMark = (m: Mark, into: Element) => {
    const p = find(m.k), r = p && rangeIn(p, m.s, m.e);
    if (!r) return;
    const f = frame(), lines: { x: number; y: number; r: number; b: number }[] = [];
    for (const c of r.getClientRects()) {
      if (c.width < 1) continue;
      const last = lines[lines.length - 1];
      if (last && Math.abs(last.b - c.bottom) < c.height * 0.6) { last.x = Math.min(last.x, c.left); last.r = Math.max(last.r, c.right); last.y = Math.min(last.y, c.top); last.b = Math.max(last.b, c.bottom); }
      else lines.push({ x: c.left, y: c.top, r: c.right, b: c.bottom });
    }
    lines.forEach((l, i) => path(into, markPath(l.x - f.left, l.y - f.top, l.r - l.x, l.b - l.y, m.s + i * 13)));
  };
  const place = (i: Ink) => {
    const p = find(i.k);
    if (!p) return null;
    const f = frame(), b = p.getBoundingClientRect(), h = line(p);
    // Handwriting keeps its own shape: it moves with the paragraph and shrinks only if it would leave the page.
    const k = h / 28;
    return i.p.map((v, n) => (n % 2 ? b.top - f.top + v * k : b.left - f.left + v * k));
  };
  const draw = () => {
    marks.replaceChildren(); inks.replaceChildren();
    page.m.forEach(m => drawMark(m, marks));
    page.i.forEach(i => { const q = place(i); if (q) path(inks, inkPath(q)); });
    drawNotes();
  };
  const drawNotes = () => {
    notes.replaceChildren();
    const f = frame();
    page.n.forEach(n => {
      const p = find(n.k);
      if (!p) return;
      const b = p.getBoundingClientRect(), card = document.createElement("div"), area = document.createElement("textarea"), bin = document.createElement("button");
      card.className = "ed-note";
      card.style.left = `${Math.max(4, Math.min(f.width - 196, b.left - f.left + n.x * b.width - 16))}px`;
      card.style.top = `${b.top - f.top + n.y * line(p) - 12}px`;
      area.value = n.t; area.placeholder = L.write; area.rows = 3; area.setAttribute("aria-label", L.note);
      area.addEventListener("input", () => { n.t = area.value; keep(); });
      bin.type = "button"; bin.textContent = "×"; bin.setAttribute("aria-label", L.bin);
      bin.addEventListener("click", () => { before(); page.n.splice(page.n.indexOf(n), 1); keep(); draw(); });
      card.append(area, bin);
      notes.append(card);
    });
  };

  /* The pens lie in a rack after the last paragraph, where they cover nothing. Only a pen in the hand brings the tray to the edge of the screen (owner, 1 Jan 2027: nothing lies on a title). */
  const tray = document.createElement("div"), label = document.createElement("p"), pots = document.createElement("div"), more = document.createElement("div"), held = document.createElement("div"), rack = document.createElement("div");
  rack.className = "ed-rack";
  tray.className = "ed-tray"; tray.setAttribute("role", "toolbar"); tray.setAttribute("aria-label", L.tray);
  pots.className = "ed-pots"; more.className = "ed-tray-m"; label.setAttribute("role", "status");
  held.className = "ed-held"; held.setAttribute("aria-hidden", "true");
  const buttons = new Map<Tool, HTMLButtonElement>();
  let tool: Tool | null = null;
  const choose = (t: Tool | null) => {
    if (t !== tool) hit(t ? "pick" : "drop");
    tool = t;
    buttons.forEach((b, k) => b.setAttribute("aria-pressed", String(k === t)));
    root.dataset.pen = t ?? "";
    tray.classList.toggle("is-up", !!t);
    label.textContent = t ? L.hint[t] : L.pick;
    held.innerHTML = t ? object(t) : "";
    held.className = `ed-held is-${t ?? "none"}`;
    held.style.opacity = "0";
    down.hidden = !t;
  };
  for (const t of ["mark", "pen", "note", "rub"] as Tool[]) {
    const b = document.createElement("button");
    b.type = "button"; b.innerHTML = `${object(t)}<span>${L[t]}</span>`; b.setAttribute("aria-pressed", "false");
    // Pressing the highlighter with words already selected marks them: that is the keyboard's way in.
    b.addEventListener("pointerdown", e => { if (t === "mark" && !getSelection()?.isCollapsed) e.preventDefault(); });
    b.addEventListener("click", () => { if (t === "mark" && markSelection()) return; choose(tool === t ? null : t); });
    buttons.set(t, b);
    pots.append(b);
  }
  const small = (text: string, fn: () => void) => { const b = document.createElement("button"); b.type = "button"; b.textContent = text; b.addEventListener("click", fn); more.append(b); return b; };
  const down = small(L.down, () => choose(null));
  const undo = small(L.undo, () => { const s = history.pop(); if (!s) return; const q = JSON.parse(s) as Page; page.m = q.m; page.i = q.i; page.n = q.n; keep(); draw(); });
  const shot = small(L.save, () => picture());
  const count = () => { undo.hidden = !history.length; shot.hidden = !page.m.length; };
  const loud = small("", () => { setSound(!soundOn()); sayLoud(); if (soundOn()) hit("pick"); });
  const sayLoud = () => { loud.textContent = soundOn() ? L.loud : L.mute; loud.setAttribute("aria-pressed", String(soundOn())); };
  sayLoud();
  tray.append(label, pots, more);
  rack.append(tray); root.after(rack); document.body.append(held);

  const addMark = (p: Element, a: number, b: number) => {
    const text = p.textContent ?? "", [s, e] = words(text, a, b), k = keyOf(p);
    if (e - s < 1) return;
    before();
    // Marks that touch become one.
    const near = page.m.filter(m => m.k === k && m.s <= e + 1 && m.e >= s - 1), lo = Math.min(s, ...near.map(m => m.s)), hi = Math.max(e, ...near.map(m => m.e));
    page.m = page.m.filter(m => !near.includes(m));
    page.m.push({ k, s: lo, e: hi, t: text.slice(lo, hi) });
    keep(); draw();
  };
  const markSelection = () => {
    const sel = getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount) return false;
    const r = sel.getRangeAt(0), p = paras().find(q => q.contains(r.startContainer));
    if (!p) return false;
    const a = offsetIn(p, r.startContainer, r.startOffset), b = p.contains(r.endContainer) ? offsetIn(p, r.endContainer, r.endOffset) : (p.textContent ?? "").length;
    sel.removeAllRanges();
    addMark(p, a, b);
    return true;
  };
  const rub = (x: number, y: number) => {
    const f = frame();
    for (let i = page.i.length - 1; i >= 0; i--) {
      const q = place(page.i[i]);
      if (q && q.some((_, n) => n % 2 === 0 && Math.hypot(q[n] + f.left - x, q[n + 1] + f.top - y) < 16)) { before(); hit("note"); page.i.splice(i, 1); keep(); draw(); return; }
    }
    for (const m of page.m) {
      const p = find(m.k), r = p && rangeIn(p, m.s, m.e);
      if (r && [...r.getClientRects()].some(c => x >= c.left - 6 && x <= c.right + 6 && y >= c.top - 3 && y <= c.bottom + 3)) { before(); hit("note"); page.m.splice(page.m.indexOf(m), 1); keep(); draw(); return; }
    }
  };

  /* the hand */
  type Go = { sound: Rub; at: number; x: number; y: number; id: number; p: HTMLElement; from: number; to: number; pts: number[]; live: Element };
  let hand: Go | null = null;
  const fingers = new Map<number, number>();
  const nearest = (x: number, y: number) => {
    let best: HTMLElement | null = null, d = Infinity;
    for (const p of paras()) {
      const b = p.getBoundingClientRect(), k = Math.hypot(Math.max(b.left - x, 0, x - b.right), Math.max(b.top - y, 0, y - b.bottom));
      if (k < d) { d = k; best = p; }
    }
    return best;
  };
  const carry = (x: number, y: number, on: boolean) => { held.style.transform = `translate(${x}px,${y}px)`; held.style.opacity = "1"; held.classList.toggle("is-on", on); };
  const own = (e: Event) => (e.target as Element).closest?.(".ed-note,button,input,textarea,select");
  const start = (e: PointerEvent) => {
    if (!tool || e.button || own(e)) return;
    fingers.set(e.pointerId, e.clientY);
    if (fingers.size > 1) { if (hand) { hand.sound.stop(); hand.live.remove(); hand = null; } return; }
    const p = nearest(e.clientX, e.clientY);
    if (!p) return;
    if (e.pointerType !== "touch" || tool !== "mark") e.preventDefault();
    carry(e.clientX, e.clientY, true);
    if (tool === "rub") { rub(e.clientX, e.clientY); return; }
    if (tool === "note") {
      const b = p.getBoundingClientRect();
      before();
      page.n.push({ k: keyOf(p), x: (e.clientX - b.left) / b.width, y: (e.clientY - b.top) / line(p), t: "" });
      hit("note");
      keep(); draw(); choose(null);
      notes.lastElementChild?.querySelector("textarea")?.focus({ preventScroll: true });
      return;
    }
    const c = caret(e.clientX, e.clientY), from = c ? offsetIn(p, c.node, c.offset) : -1;
    hand = { sound: rubbing(tool === "mark" ? "mark" : "pen"), at: e.timeStamp, x: e.clientX, y: e.clientY, id: e.pointerId, p, from, to: from, pts: [e.clientX, e.clientY], live: document.createElementNS(NS, "g") };
    (tool === "mark" ? marks : inks).append(hand.live);
    try { root.setPointerCapture(e.pointerId); } catch { /* the pointer is already gone */ }
  };
  const move = (e: PointerEvent) => {
    if (!tool) return;
    if (fingers.size > 1 && fingers.has(e.pointerId)) { scrollBy(0, (fingers.get(e.pointerId)! - e.clientY) / fingers.size); fingers.set(e.pointerId, e.clientY); return; }
    if (e.pointerType !== "touch" || hand) carry(e.clientX, e.clientY, !!hand);
    if (tool === "rub" && e.buttons && !own(e)) { rub(e.clientX, e.clientY); return; }
    if (!hand || hand.id !== e.pointerId) return;
    const f = frame(), gone = Math.max(1, e.timeStamp - hand.at);
    hand.sound.move(Math.hypot(e.clientX - hand.x, e.clientY - hand.y) / gone);
    hand.at = e.timeStamp; hand.x = e.clientX; hand.y = e.clientY;
    if (tool === "mark") {
      const c = caret(e.clientX, e.clientY), at = c ? offsetIn(hand.p, c.node, c.offset) : -1;
      if (at < 0) return;
      if (hand.from < 0) hand.from = at;
      hand.to = at;
      // The ink ends at the tip while the hand moves; on lifting, the mark closes on whole words.
      const s = Math.min(words(hand.p.textContent ?? "", hand.from, hand.from)[0], hand.to), t = Math.max(hand.from, hand.to);
      hand.live.replaceChildren();
      drawMark({ k: keyOf(hand.p), s, e: t, t: "" }, hand.live);
    } else {
      const n = hand.pts.length;
      if (Math.hypot(e.clientX - hand.pts[n - 2], e.clientY - hand.pts[n - 1]) < 2) return;
      hand.pts.push(e.clientX, e.clientY);
      hand.live.replaceChildren();
      path(hand.live, inkPath(hand.pts.map((v, i) => (i % 2 ? v - f.top : v - f.left))));
    }
  };
  const end = (e: PointerEvent) => {
    fingers.delete(e.pointerId);
    held.classList.remove("is-on");
    if (e.pointerType === "touch") held.style.opacity = "0";
    if (!hand || hand.id !== e.pointerId) return;
    const h = hand;
    hand = null;
    h.sound.stop();
    h.live.remove();
    if (e.type === "pointercancel") return;
    if (tool === "mark") { if (h.from >= 0) addMark(h.p, h.from, h.to); return; }
    const b = h.p.getBoundingClientRect(), k = line(h.p) / 28;
    before();
    page.i.push({ k: keyOf(h.p), p: h.pts.map((v, i) => Math.round(((i % 2 ? v - b.top : v - b.left) / k) * 10) / 10) });
    keep(); draw();
  };
  const leave = () => { if (!hand) held.style.opacity = "0"; };
  // While a pen is in the hand, a link under it is paper.
  const click = (e: MouseEvent) => { if (tool && !own(e)) { e.preventDefault(); e.stopPropagation(); } };
  const esc = (e: KeyboardEvent) => { if (e.key === "Escape" && tool) choose(null); };

  /** A small cutting: the marked lines on paper, with the headline and our name. */
  function picture() {
    if (!page.m.length) { label.textContent = L.none; return; }
    const W = 1080, pad = 84, c = document.createElement("canvas"), g = c.getContext("2d");
    if (!g) return;
    const quote = "600 44px Literata, Georgia, serif", wrap = (t: string, w: number) => { const out: string[] = []; let l = ""; for (const x of t.split(/\s+/)) { const n = l ? `${l} ${x}` : x; if (g.measureText(n).width > w && l) { out.push(l); l = x; } else l = n; } return [...out, l]; };
    g.font = quote;
    const blocks = page.m.slice(0, 6).map(m => wrap(m.t, W - 2 * pad));
    g.font = "500 54px 'AIB Poster', 'Arial Black', sans-serif";
    const head = wrap(o.title ?? "", W - 2 * pad);
    const H = pad + head.length * 60 + 60 + blocks.reduce((n, b) => n + b.length * 66 + 40, 0) + 120;
    c.width = W; c.height = H;
    g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#14171a"; g.fillRect(pad, pad - 34, 90, 10);
    g.font = "500 54px 'AIB Poster', 'Arial Black', sans-serif"; g.textBaseline = "alphabetic";
    let y = pad + 44;
    head.forEach(l => { g.fillText(l, pad, y); y += 60; });
    y += 50;
    g.font = quote;
    blocks.forEach((b, i) => { b.forEach((l, j) => { g.fillStyle = "#ffd23e"; g.fill(new Path2D(markPath(pad, y - 44, g.measureText(l).width, 58, i * 31 + j * 7))); g.fillStyle = "#14171a"; g.fillText(l, pad, y); y += 66; }); y += 40; });
    g.fillStyle = "#565d66"; g.font = "600 28px 'Schibsted Grotesk', Arial, sans-serif";
    g.fillText(`${L.made}, aibroadsheet.com`, pad, H - 50);
    c.toBlob(b => { if (!b) return; const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "ai-broadsheet-marks.png"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, "image/png");
  }

  root.addEventListener("pointerdown", start);
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerup", end);
  root.addEventListener("pointercancel", end);
  root.addEventListener("pointerleave", leave);
  root.addEventListener("click", click, true);
  document.addEventListener("keydown", esc);
  const size = new ResizeObserver(() => draw());
  size.observe(root);
  const seen = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([e]) => { if (!e.isIntersecting && tool) choose(null); });
  seen?.observe(root);
  choose(null); count(); draw();
  document.fonts?.ready.then(draw).catch(() => {});
  return () => {
    seen?.disconnect(); size.disconnect();
    root.removeEventListener("pointerdown", start); root.removeEventListener("pointermove", move); root.removeEventListener("pointerup", end);
    root.removeEventListener("pointercancel", end); root.removeEventListener("pointerleave", leave); root.removeEventListener("click", click, true);
    document.removeEventListener("keydown", esc);
    sheet.remove(); notes.remove(); rack.remove(); held.remove();
    root.classList.remove("ed-penned"); delete root.dataset.pen;
  };
}
