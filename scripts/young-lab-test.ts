/**
 * Young Lab, animated games: the small machines do what the pages say they do. No browser,
 * no network, no packages beyond Node.
 *
 *   npx tsx scripts/young-lab-test.ts      (or: node scripts/young-lab-test.ts, Node 22.18+)
 */
import assert from "node:assert/strict";
import { DOODLE_NAME, DOODLE_WORDS, OFF_LIST, evidence, guess, offListDrawing, raster, sampleDrawings } from "../src/lib/young/doodle.ts";
import { FLEET, GENES, Pond, habit, type Reward } from "../src/lib/young/fleet.ts";
import { PIECES, STEPS, THINGS, album, closest, develop, type Thing } from "../src/lib/young/static.ts";
import { INDEX, JUMPS, MISSES, N, QUESTS, STARTERS, WORDS, jump, mix, mixTop } from "../src/lib/young/words.ts";
import { JOB_LIKENESS } from "../src/lib/young/data/word-map.ts";
import { CHALLENGES, challengeFor } from "../src/lib/young/challenges.ts";
import { ACTIVITIES } from "../src/lib/young-lab.ts";

/* ---------- Doodle guesser ---------- */
{
  let right = 0, all = 0;
  for (const w of DOODLE_WORDS) for (const d of sampleDrawings(w)) {
    const p = guess(raster(d)), i = p.indexOf(Math.max(...p));
    assert.ok(Math.abs(p.reduce((a, b) => a + b, 0) - 1) < 1e-4, "guesses add up to 1");
    all++; if (DOODLE_WORDS[i] === w) right++;
  }
  assert.equal(all, 60);
  assert.ok(right >= 57, `samples: ${right} of ${all} right`);
  // where and how big you draw does not matter
  const cat = sampleDrawings("cat")[0], small = cat.map(s => ({ x: s.x.map(v => 150 + v * 0.3), y: s.y.map(v => 10 + v * 0.3) }));
  const a = guess(raster(cat)), b = guess(raster(small));
  assert.ok(a.every((v, i) => Math.abs(v - b[i]) < 0.02));
  // things it was never shown still get one of the twenty words
  for (const o of OFF_LIST) assert.ok(Math.max(...guess(raster(offListDrawing(o.id)))) > 0.2, o.id);
  assert.ok(evidence(raster(cat), 0).some(v => v === 1));
  assert.ok(guess(raster([])).every(Number.isFinite), "an empty page is not an error");
  assert.equal(Object.keys(DOODLE_NAME).length, DOODLE_WORDS.length);
}

/* ---------- Paper fleet: each reward teaches what the page says ---------- */
{
  assert.equal(GENES, 68, "the page says 68 numbers");
  const expected: Record<Reward, string> = { fast: "circles", touch: "loops", order: "arrive" };
  for (const r of Object.keys(expected) as Reward[]) {
    let ok = 0;
    for (let s = 1; s <= 8; s++) { const p = new Pond(r, s * 11 + 7); p.skip(7); p.finishTrip(); if (habit(p.boats) === expected[r]) ok++; assert.equal(p.boats.length, FLEET); }
    assert.ok(ok >= 7, `${r}: ${ok} of 8 fleets did "${expected[r]}"`);
  }
  // the same seed sails the same way
  const a = new Pond("order", 5), b = new Pond("order", 5);
  a.skip(2); b.skip(2);
  assert.deepEqual(a.best, b.best);
  // rocks on the road stop them at first; practice helps
  const p = new Pond("order", 40); p.skip(9);
  p.rocks = [{ x: 545, y: 545, r: 34 }]; p.finishTrip();
  const before = p.boats.filter(x => x.arrived).length; p.evolve(); p.skip(11); p.finishTrip();
  const after = p.boats.filter(x => x.arrived).length;
  assert.ok(after > before, `after rocks: ${before} then ${after}`);
}

/* ---------- Picture from static ---------- */
{
  for (const t of THINGS) {
    assert.equal(album(t).length, 24);
    for (let s = 1; s <= 3; s++) assert.ok(closest(develop(t, s, PIECES[0])[STEPS], t).gap < 0.03, `${t}: the whole picture gives a copy`);
    let fresh = 0;
    for (let s = 1; s <= 4; s++) if (closest(develop(t, s, PIECES[2])[STEPS], t).gap >= 0.03) fresh++;
    assert.ok(fresh >= 3, `${t}: small pieces give new pictures (${fresh} of 4)`);
  }
  // the loop on the home page says "Nobody drew this", so none of these may be in the album (REEL in Previews.tsx)
  for (const [t, s] of [["house", 2], ["butterfly", 2], ["tree", 4], ["fish", 3], ["cat", 5]] as [Thing, number][])
    assert.ok(closest(develop(t, s, PIECES[1])[STEPS], t).gap >= 0.03, `${t} ${s} is a copy`);
  assert.equal(develop("cat", 3, 5).length, STEPS + 1);
}

/* ---------- Word mixer ---------- */
{
  const id = (w: string) => { const i = INDEX.get(w); assert.notEqual(i, undefined, `no such word: ${w}`); return i!; };
  assert.equal(new Set(WORDS.map(w => w[0])).size, N);
  assert.ok(WORDS.every(w => w[1] && w[2] >= 0 && w[2] <= 1 && w[3] >= 0 && w[3] <= 1));
  for (let i = 0; i < 40; i++) { const a = (i * 37) % N, b = (i * 101 + 5) % N; if (a !== b) assert.equal(mixTop(a, b), mix(a, b, 1)[0].i); }
  for (const [a, b, c, d] of JUMPS) assert.equal(WORDS[jump(id(a), id(b), id(c), 1)[0].i][0], d, `${a} ${b} ${c}`);
  for (const [a, b, c, d] of MISSES) assert.notEqual(WORDS[jump(id(a), id(b), id(c), 1)[0].i][0], d);
  assert.equal(WORDS[mix(id("moon"), id("ship"), 1)[0].i][0], "spacecraft", "the example on the card");
  const have = new Set(STARTERS.map(id));
  for (let depth = 0; depth < 4; depth++) { const now = [...have]; for (const a of now) for (const b of now) if (a < b) have.add(mixTop(a, b)); }
  for (const q of QUESTS) assert.ok(have.has(id(q)), `${q} can be reached`);
  for (const w of Object.keys(JOB_LIKENESS)) id(w);
}

/* ---------- Class challenge ---------- */
{
  assert.ok(CHALLENGES.every(c => ACTIVITIES.some(a => a.id === c.game) && c.ask.en && c.ask.fr));
  const d = (n: number) => challengeFor(new Date(2027, 0, n, 9));
  assert.equal(d(4), d(4)); assert.notEqual(d(4), d(5));
  assert.equal(challengeFor(new Date(2027, 0, 4, 0, 1)), challengeFor(new Date(2027, 0, 4, 23, 59)));
}

/* ---------- Every game has all its texts in both languages ---------- */
assert.deepEqual(ACTIVITIES.map(a => a.n), ACTIVITIES.map((_, i) => i + 1), "games are numbered in order");
for (const a of ACTIVITIES) for (const b of [a.title, a.tagline, a.stamp, a.teaches, ...a.objectives, ...a.starters, ...a.sheet]) assert.ok(b.en.trim() && b.fr.trim(), a.id);

console.log(`young-lab-test: ok (${ACTIVITIES.length} games)`);
