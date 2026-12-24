/** The crossword on the page. Letters stay in this browser. */
import type { Crossword, Placed } from "./crossword";

type Locale = "en" | "fr";
const COPY = {
  en: { across: "Across", down: "Down", check: "Check", hint: "Give me a letter", clear: "Start over", read: "Read the story", cell: (r: number, c: number) => `Row ${r}, column ${c}`, right: "Everything so far is right.", wrong: (n: number) => (n === 1 ? "One letter is off." : `${n} letters are off.`), done: "Finished. You have read the whole paper.", empty: "Write a letter first.", prev: "Previous clue", next: "Next clue", grid: "Crossword grid" },
  fr: { across: "Horizontalement", down: "Verticalement", check: "Vérifier", hint: "Donnez-moi une lettre", clear: "Recommencer", read: "Lire la nouvelle", cell: (r: number, c: number) => `Rangée ${r}, colonne ${c}`, right: "Tout est juste jusqu'ici.", wrong: (n: number) => (n === 1 ? "Une lettre est fausse." : `${n} lettres sont fausses.`), done: "Terminé. Vous avez lu tout le journal.", empty: "Écrivez d'abord une lettre.", prev: "Définition précédente", next: "Définition suivante", grid: "Grille de mots croisés" },
} as const;

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", text = "") => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text) n.textContent = text;
  return n;
};
const cellsOf = (w: Placed) => Array.from({ length: w.word.length }, (_, i) => `${w.x + (w.down ? 0 : i)},${w.y + (w.down ? i : 0)}`);

export function mountCrossword(root: HTMLElement, cw: Crossword, o: { locale?: Locale; href?: (slug: string) => string; onDone?: () => void } = {}): () => void {
  const L = COPY[o.locale ?? "en"];
  const key = `aib-cross-v1:${o.locale ?? "en"}:${cw.day}`;
  const answer = new Map<string, string>(), owners = new Map<string, Placed[]>(), box = new Map<string, HTMLInputElement>();
  for (const w of cw.words) cellsOf(w).forEach((k, i) => { answer.set(k, w.word[i]); owners.set(k, [...(owners.get(k) ?? []), w]); });
  let filled: Record<string, string> = {};
  try { const saved = JSON.parse(localStorage.getItem(key) ?? "{}"); if (saved && saved.sig === cw.words.map(w => w.word).join()) filled = saved.f ?? {}; } catch { /* private mode */ }
  const save = () => { try { localStorage.setItem(key, JSON.stringify({ sig: cw.words.map(w => w.word).join(), f: filled })); } catch { /* private mode */ } };

  root.replaceChildren();
  root.classList.add("ed-cw");
  const left = el("div", "ed-cw-l"), grid = el("div", "ed-cw-g"), now = el("div", "ed-cw-now"), nowText = el("p"), say = el("p", "ed-cw-say"), row = el("div", "ed-row"), lists = el("div", "ed-cw-c");
  grid.setAttribute("role", "group");
  grid.setAttribute("aria-label", L.grid);
  grid.style.setProperty("--w", String(cw.w));
  say.setAttribute("role", "status");
  let word: Placed = cw.words[0], at = 0;

  const items = new Map<Placed, HTMLButtonElement>();
  const paint = (focus = true) => {
    const mine = cellsOf(word);
    box.forEach((input, k) => { input.classList.toggle("is-word", mine.includes(k)); input.classList.toggle("is-at", mine[at] === k); });
    items.forEach((b, w) => { b.classList.toggle("is-on", w === word); b.classList.toggle("is-full", cellsOf(w).every(k => filled[k])); });
    nowText.innerHTML = "";
    nowText.append(el("b", "", `${word.n} ${word.down ? "↓" : "→"}`), ` ${word.clue} (${word.word.length})`);
    if (focus) box.get(mine[at])?.focus({ preventScroll: true });
  };
  const go = (w: Placed, i?: number, focus = true) => {
    word = w;
    const free = cellsOf(w).findIndex(k => !filled[k]);
    at = i ?? Math.max(0, free);
    paint(focus);
  };
  const finish = () => {
    if (![...answer].every(([k, v]) => filled[k] === v)) return;
    root.classList.add("is-done");
    say.textContent = L.done;
    o.onDone?.();
  };
  const write = (k: string, letter: string) => {
    if (letter) filled[k] = letter; else delete filled[k];
    const b = box.get(k)!;
    b.value = letter;
    b.classList.remove("is-off");
    root.classList.remove("is-done");
    say.textContent = "";
    save();
    finish();
  };
  const step = (d: number) => { at = Math.max(0, Math.min(word.word.length - 1, at + d)); paint(); };
  const other = (d: number) => go(cw.words[(cw.words.indexOf(word) + d + cw.words.length) % cw.words.length]);

  for (let y = 0; y < cw.h; y++) for (let x = 0; x < cw.w; x++) {
    const k = `${x},${y}`;
    if (!answer.has(k)) { const hole = el("i"); hole.setAttribute("aria-hidden", "true"); grid.append(hole); continue; }
    const wrap = el("span"), input = el("input");
    const n = owners.get(k)!.find(w => w.x === x && w.y === y)?.n;
    if (n) wrap.append(el("small", "", String(n)));
    Object.assign(input, { type: "text", maxLength: 2, autocomplete: "off", spellcheck: false, value: filled[k] ?? "" });
    input.setAttribute("autocapitalize", "characters");
    input.setAttribute("aria-label", `${L.cell(y + 1, x + 1)}: ${owners.get(k)!.map(w => `${w.n} ${w.down ? L.down : L.across}`).join(", ")}`);
    input.addEventListener("pointerdown", () => {
      const mine = owners.get(k)!;
      const again = document.activeElement === input && mine.length > 1;
      const w = again ? mine[(mine.indexOf(word) + 1) % mine.length] : mine.includes(word) ? word : mine[0];
      go(w, cellsOf(w).indexOf(k), false);
    });
    input.addEventListener("focus", () => { if (!cellsOf(word).includes(k)) { const w = owners.get(k)![0]; go(w, cellsOf(w).indexOf(k), false); } else { at = cellsOf(word).indexOf(k); paint(false); } });
    input.addEventListener("input", () => {
      const c = input.value.normalize("NFD").toUpperCase().replace(/[^A-Z]/g, "").replace(filled[k] ?? "", "").slice(-1) || input.value.normalize("NFD").toUpperCase().replace(/[^A-Z]/g, "").slice(-1);
      write(k, c);
      if (c) step(1);
    });
    input.addEventListener("keydown", e => {
      const move = { ArrowRight: [1, false], ArrowLeft: [-1, false], ArrowDown: [1, true], ArrowUp: [-1, true] }[e.key] as [number, boolean] | undefined;
      if (e.key === "Backspace") { e.preventDefault(); if (filled[k]) write(k, ""); else { step(-1); write(cellsOf(word)[at], ""); } }
      else if (e.key === "Enter") { e.preventDefault(); other(e.shiftKey ? -1 : 1); }
      else if (move) {
        e.preventDefault();
        const w = owners.get(k)!.find(v => v.down === move[1]);
        if (w && w !== word) go(w, cellsOf(w).indexOf(k)); else if (w) step(move[0]);
      }
    });
    box.set(k, input);
    wrap.append(input);
    grid.append(wrap);
  }

  const btn = (label: string, cls: string, fn: () => void) => { const b = el("button", cls, label); b.type = "button"; b.addEventListener("click", fn); return b; };
  row.append(
    btn(L.check, "ed-btn is-full", () => {
      const got = Object.keys(filled);
      if (!got.length) { say.textContent = L.empty; return; }
      const bad = got.filter(k => filled[k] !== answer.get(k));
      box.forEach((b, k) => b.classList.toggle("is-off", bad.includes(k)));
      if (bad.length) say.textContent = L.wrong(bad.length); else { say.textContent = L.right; finish(); }
    }),
    btn(L.hint, "ed-btn", () => {
      const mine = cellsOf(word);
      const k = mine.find((c, i) => i >= at && filled[c] !== answer.get(c)) ?? mine.find(c => filled[c] !== answer.get(c));
      if (!k) { other(1); return; }
      write(k, answer.get(k)!);
      at = Math.min(mine.length - 1, mine.indexOf(k) + 1);
      paint(false);
    }),
    btn(L.clear, "ed-link", () => { filled = {}; box.forEach(b => { b.value = ""; b.classList.remove("is-off"); }); root.classList.remove("is-done"); say.textContent = ""; save(); go(cw.words[0], 0, false); }),
  );
  now.append(btn("‹", "ed-cw-a", () => other(-1)), nowText, btn("›", "ed-cw-a", () => other(1)));
  now.firstElementChild!.setAttribute("aria-label", L.prev);
  now.lastElementChild!.setAttribute("aria-label", L.next);
  for (const down of [false, true]) {
    const part = el("div");
    part.append(el("h3", "", down ? L.down : L.across));
    const ol = el("ol");
    for (const w of cw.words.filter(v => v.down === down)) {
      const li = el("li"), b = btn("", "ed-cw-clue", () => go(w));
      b.append(el("b", "", String(w.n)), el("span", "", `${w.clue} (${w.word.length})`));
      items.set(w, b);
      li.append(b);
      if (o.href) { const a = el("a", "", L.read); a.href = o.href(w.slug); li.append(a); }
      ol.append(li);
    }
    part.append(ol);
    lists.append(part);
  }
  left.append(grid, now, row, say);
  root.append(left, lists);
  go(word, undefined, false);
  finish();
  return () => { root.replaceChildren(); root.classList.remove("ed-cw", "is-done"); };
}
