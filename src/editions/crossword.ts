/**
 * The day's crossword, made from our newest summaries by plain code: no AI call, no cost.
 * An answer is a word from a headline; its clue is that headline with the word cut out, so
 * every answer can be found by reading the paper. The same day gives everyone the same grid.
 * Pure module: runs on the server, in the browser and in tests.
 */
export type ClueSource = { id: string; slug: string; headline: string };
export type Placed = { word: string; clue: string; slug: string; x: number; y: number; down: boolean; n: number };
export type Crossword = { day: string; w: number; h: number; words: Placed[] };

const STOP = new Set((
  "about above after again against also amid among another because been before being between both build builds built calls claims company could does doing down during each even every " +
  "first five four from gets give gives goes have having here into its itself just keep keeps last late later least less like make makes making many more most much must near need needs never next nine " +
  "offers only onto open opens other over part people plan plans report reports said says same seven should shows since some still such take takes tells than that their them then there these they third this those " +
  "three through time today together tool tools toward under until using want wants week were what when where which while will with within without work works would year years your " +
  "ainsi alors annonce apres aussi autre autres avant avec avoir cent cette ceux chaque chez cinq comme contre dans deja depuis derniere deux dire disent donc dont elle elles encore entre etre faire fait font hors jour leur leurs " +
  "lors mais meme mille moins nous onze outil outils parce pendant peut peuvent plus plusieurs point pour pourquoi pourrait premier premiere presente quand quatre quel quelle quelques rapporte ressemble sans selon sept sera sert serait sont sous sur tous tout toute toutes trois tres vers veut veulent vient votre vous"
).split(" "));

const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/gi, "oe").replace(/æ/gi, "ae");
export const answerOf = (s: string) => fold(s).toUpperCase().replace(/[^A-Z]/g, "");

/** Repeatable numbers from a word such as the date. */
export function seeded(text: string) {
  let a = 2166136261;
  for (const c of text) a = Math.imul(a ^ c.charCodeAt(0), 16777619);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Candidate = { word: string; clue: string; slug: string; id: string; good: number };

/** Words of a headline that make a fair answer, best first. */
export function candidates(s: ClueSource): Candidate[] {
  const tokens = s.headline.match(/[\p{L}\p{N}][\p{L}\p{N}.'’-]*/gu) ?? [];
  const out: Candidate[] = [];
  tokens.forEach((raw, i) => {
    const t = raw.replace(/^[ldcjmnstLDCJMNST]['’]|['’]s$/gu, "").replace(/[.'’-]+$/u, "");
    if (!/^\p{L}+$/u.test(t)) return;
    const word = answerOf(t);
    if (word.length < 4 || word.length > 10 || STOP.has(word.toLowerCase())) return;
    if (tokens.filter(x => answerOf(x).includes(word)).length > 1) return; // the clue would give it away
    const at = s.headline.indexOf(raw);
    const cut = s.headline.indexOf(t, at);
    const name = /^\p{Lu}/u.test(t) && i > 0;
    out.push({ id: s.id, slug: s.slug, word, good: (name ? 3 : 0) + (word.length > 4 && word.length < 9 ? 1 : 0), clue: `${s.headline.slice(0, cut)}_____${s.headline.slice(cut + t.length)}` });
  });
  return out.sort((a, b) => b.good - a.good);
}

type Spot = { word: string; clue: string; slug: string; x: number; y: number; down: boolean };

function fits(cells: Map<string, string>, word: string, x: number, y: number, down: boolean): number {
  const at = (cx: number, cy: number) => cells.get(`${cx},${cy}`);
  const dx = down ? 0 : 1, dy = down ? 1 : 0;
  if (at(x - dx, y - dy) || at(x + dx * word.length, y + dy * word.length)) return -1;
  let crossings = 0;
  for (let i = 0; i < word.length; i++) {
    const cx = x + dx * i, cy = y + dy * i, here = at(cx, cy);
    if (here) { if (here !== word[i]) return -1; crossings++; continue; }
    if (at(cx + dy, cy + dx) || at(cx - dy, cy - dx)) return -1; // no accidental neighbours
  }
  return crossings === word.length ? -1 : crossings;
}

function attempt(pool: Candidate[], rnd: () => number, max: number, side: number): { spots: Spot[]; crossings: number; w: number; h: number } {
  const cells = new Map<string, string>(), spots: Spot[] = [], used = new Set<string>();
  let x0 = 0, y0 = 0, x1 = 0, y1 = 0, crossings = 0;
  const put = (c: Candidate, x: number, y: number, down: boolean) => {
    for (let i = 0; i < c.word.length; i++) cells.set(`${x + (down ? 0 : i)},${y + (down ? i : 0)}`, c.word[i]);
    spots.push({ word: c.word, clue: c.clue, slug: c.slug, x, y, down });
    used.add(c.id); used.add(c.word);
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + (down ? 0 : c.word.length - 1)); y1 = Math.max(y1, y + (down ? c.word.length - 1 : 0));
  };
  const order = pool.map(c => ({ c, k: rnd() * 5 + c.good * 1.2 + c.word.length * 0.35 })).sort((a, b) => b.k - a.k).map(o => o.c);
  const first = order.find(c => c.word.length <= side);
  if (!first) return { spots, crossings, w: 0, h: 0 };
  put(first, 0, 0, false);
  for (let pass = 0; pass < 2; pass++) {
    for (const c of order) {
      if (spots.length >= max) break;
      if (used.has(c.id) || used.has(c.word)) continue;
      let best: { x: number; y: number; down: boolean; k: number; n: number } | null = null;
      for (const [key, letter] of cells) {
        const [cx, cy] = key.split(",").map(Number);
        for (let i = 0; i < c.word.length; i++) {
          if (c.word[i] !== letter) continue;
          for (const down of [true, false]) {
            const x = down ? cx : cx - i, y = down ? cy - i : cy;
            const n = fits(cells, c.word, x, y, down);
            if (n < 1) continue;
            const w = Math.max(x1, x + (down ? 0 : c.word.length - 1)) - Math.min(x0, x) + 1;
            const h = Math.max(y1, y + (down ? c.word.length - 1 : 0)) - Math.min(y0, y) + 1;
            if (w > side || h > side) continue;
            const k = n * 4 - (w * h) / 40 + rnd();
            if (!best || k > best.k) best = { x, y, down, k, n };
          }
        }
      }
      if (best) { put(c, best.x, best.y, best.down); crossings += best.n; }
    }
  }
  return { spots: spots.map(s => ({ ...s, x: s.x - x0, y: s.y - y0 })), crossings, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

/** The day's grid, or null when the paper has too few stories to fill one. */
export function makeCrossword(day: string, sources: ClueSource[], max = 10, side = 12): Crossword | null {
  const pool = sources.flatMap(s => candidates(s).slice(0, 6));
  if (new Set(pool.map(c => c.id)).size < 5) return null;
  let best: ReturnType<typeof attempt> | null = null, top = -Infinity;
  for (let i = 0; i < 60; i++) {
    const a = attempt(pool, seeded(`${day}#${i}`), max, side);
    const k = a.spots.length * 12 + a.crossings * 3 - (a.w * a.h) / 12;
    if (k > top) { top = k; best = a; }
  }
  if (!best || best.spots.length < 5) return null;
  // Number the squares the way every crossword does: left to right, top to bottom.
  const starts = [...new Set(best.spots.map(s => s.y * 100 + s.x))].sort((a, b) => a - b);
  const words = best.spots.map(s => ({ ...s, n: starts.indexOf(s.y * 100 + s.x) + 1 })).sort((a, b) => Number(a.down) - Number(b.down) || a.n - b.n);
  return { day, w: best.w, h: best.h, words };
}
