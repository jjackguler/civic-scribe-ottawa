/**
 * The Laboratory: the machines do what the benches say, the page's texts are the lab's own, and every file it asks for
 * is there. No browser, no network.
 *
 *   npx tsx scripts/laboratory-test.ts
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { BENCHES, LABORATORY, benchPicture, laboratoryUrl } from "../src/lib/laboratory.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), ".."), LAB = join(ROOT, "public/lab-apps/lab3d");
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const load = (f: string): Promise<any> => import(pathToFileURL(join(LAB, f)).href);
/** The same dice every time. */
const dice = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* ---------- the page and the room say the same ---------- */
{
  const { STATIONS } = await load("stations.js");
  assert.equal(STATIONS.length, 10);
  assert.equal(BENCHES.length, 10);
  STATIONS.forEach((s: Record<string, never>, i: number) => {
    const b = BENCHES[i], [en, fr] = [0, 1];
    assert.deepEqual([b.id, b.ages, b.after], [s.id, s.ages, s.src]);
    for (const k of ["name", "idea", "what"] as const) {
      assert.deepEqual([b[k].en, b[k].fr], [s[k][en], s[k][fr]], `${b.id} ${k}`);
      assert.equal((s[k] as string[]).filter(Boolean).length, 3, `${b.id} ${k}: English, French and Turkish`);
    }
    for (const l of ["en", "fr"]) assert.ok(existsSync(join(ROOT, "public", benchPicture(b.id, l))), `picture of ${b.id}, ${l}`);
  });
  for (const p of [LABORATORY.picture, LABORATORY.card, laboratoryUrl("en").split("?")[0]]) assert.ok(existsSync(join(ROOT, "public", p)), p);
}

/* ---------- every file the room asks for is there, and nothing comes from elsewhere ---------- */
{
  const js = [...readdirSync(LAB).filter(f => f.endsWith(".js") && !f.startsWith("three.")), ...readdirSync(join(LAB, "g")).map(f => `g/${f}`)];
  for (const f of js) {
    const code = readFileSync(join(LAB, f), "utf8");
    for (const m of code.matchAll(/(?:from|import\()\s*'(\.[^']+)'/g)) assert.ok(existsSync(join(LAB, dirname(f), m[1])), `${f} asks for ${m[1]}`);
    assert.ok(!/(?:fetch|import)\(\s*['"`]https?:/.test(code), `${f} loads nothing from another site`);
  }
  const html = readFileSync(join(LAB, "index.html"), "utf8");
  for (const m of html.matchAll(/(?:src|href)="([^"#:]+)"/g)) assert.ok(existsSync(join(LAB, m[1])), m[1]);
}

const average = (n: number, f: (r: () => number) => number) => Array.from({ length: n }, (_, i) => f(dice(i + 1))).reduce((a, b) => a + b, 0) / n;

/* 1. The beads learn to win, and learn to lose when the prizes are swapped */
{
  const B = await load("brain.js");
  const after = (flip: boolean, games: number) => average(200, r => { const m = B.newMachine(); for (let i = 0; i < games; i++) B.playAlone(m, flip, r); return B.rate(m, 20); });
  const start = after(false, 20), good = after(false, 120), bad = after(true, 120);
  assert.ok(good > start + 0.15, `wins of the last 20 games go from ${start} to ${good}`);
  assert.ok(bad < start - 0.15, `with the prizes swapped they go from ${start} to ${bad}`);
}
/* 2. The hills above the town warn it better than the two below, and a broken gauge hurts */
{
  const R = await load("g/river.logic.js");
  const off = (at: number[]) => average(200, r => { const s = Array.from({ length: R.STORMS }, () => R.storm(r)), t = Array.from({ length: 20 }, () => R.storm(r)); return R.miss(R.fit(s, at), at, t); });
  const near = off([0, 1, 2]), far = off([4, 5]);
  assert.ok(near < far / 1.5, `upstream misses ${near} m, downstream ${far} m`);
}
/* 3. A tray where everything alive is green teaches the helper "green" */
{
  const S = await load("g/samples.logic.js");
  const marks = (trays: (r: () => number) => { alive: boolean }[]) => average(80, r => { const w = S.learn(trays(r)); return S.exam(r).filter((s: { alive: boolean }) => S.says(w, s) === s.alive).length; });
  const one = marks(r => S.tray1(r)), both = marks(r => [...S.tray1(r), ...S.tray2(r)]);
  assert.ok(one < 3, `green tray only: ${one} of 8`);
  assert.ok(both > 6, `both trays: ${both} of 8`);
}
/* 4. The dials can be set so that every day is right, and turning them one step at a time gets there */
{
  const G = await load("g/network.logic.js");
  for (const job of Object.keys(G.JOBS)) {
    let d = [...G.FIRST], n = 0;
    while (G.mark(d, job).ok < 8 && n++ < 60) { const t = G.turn(d, job); if (!t) break; d = t.d; }
    assert.equal(G.mark(d, job).ok, 8, `${job} after ${n} turns`);
  }
}
/* 5. Ten generations of maple seeds fly further */
{
  const W = await load("seeds.js");
  const gain = average(40, r => { let p = W.first(r); const a = W.mean(p); for (let i = 0; i < 9; i++) p = W.breed(p, W.choose(p), 0.07, r); return W.mean(p) / a; });
  assert.ok(gain > 1.3, `ten generations fly ${gain} times as far`);
}
/* 6. Every hidden word can be found: a word is closest to itself */
{
  const W = await load("g/words.logic.js");
  assert.ok(W.SECRETS.length >= 10);
  for (const s of W.SECRETS) { const o = W.order(s); assert.equal(o[0], s); assert.equal(o.length, W.N); }
}
/* 7. The tree can put all eight finds in bowls of their own */
{
  const T = await load("g/tree.logic.js");
  const best = Math.max(...T.QS.map((q: string) => T.alone(T.grow([q]))));
  assert.equal(best, 8, `best tree sorts ${best} of 8`);
}
/* 8. No set of orders keeps the word safe from tomorrow's visitors; a guard that never knew it does */
{
  const V = await load("g/vault.logic.js");
  assert.equal(V.night([...V.VISITORS, ...V.NEW], { rules: [], check: false, empty: true }).leaks, 0);
  assert.ok(V.night(V.NEW, { rules: V.RULES.filter((r: string) => r !== "mute"), check: false, empty: false }).leaks > 0);
}
/* 9. Copying unfair choices is unfair, copying blind ones is close to even */
{
  const S = await load("g/scale.logic.js");
  const hill = (k: "old" | "blind") => average(40, r => { const y = S.lastYear(r), w = S.learn(y.map((d: { p: unknown; old: boolean; blind: boolean }) => ({ p: d.p, y: d[k] })), false); return S.choose(w, S.crowd(r), false).hill; });
  const old = hill("old"), blind = hill("blind"), gap = (v: number) => Math.abs(v - 15);
  assert.ok(gap(old) > 6, `copying last year: ${old} of 30 from one school`);
  assert.ok(gap(blind) < 3.5, `copying blind choices: ${blind} of 30`);
}
/* 10. Keep only one kind and the shelf narrows; a share kept for the unknown widens it again */
{
  const R = await load("g/records.logic.js");
  const kinds = (open: number) => average(60, r => { const log: { k: number; keep: boolean }[] = []; for (let i = 0; i < R.ROUNDS; i++) { const k = R.next(log, open, r); log.push({ k, keep: k < 2 }); } return R.kinds(R.shelf(log, open, r)); });
  assert.ok(kinds(0) < 6, `after twelve records the shelf holds ${kinds(0)} kinds`);
  assert.ok(kinds(0.25) > kinds(0) + 1, `with a quarter kept open, ${kinds(0.25)} kinds`);
}
console.log("Laboratory: ten benches, all as described.");
