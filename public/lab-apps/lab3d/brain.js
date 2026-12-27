// The bead machine's mind: nine boxes of beads and one rule. No library, no network, nothing stored elsewhere.
// 10 marbles, take 1 or 2, whoever takes the last one wins. The machine starts, so it can only meet these counts:
export const BOXES = [10, 8, 7, 6, 5, 4, 3, 2, 1];
export const START = 10, FIRST = 4, PRIZE = 2, MAX = 17;
export function newMachine() {
  const box = {};
  for (const n of BOXES) box[n] = n === 1 ? [FIRST, 0] : [FIRST, FIRST];
  return { box, played: 0, log: [] };
}
export const legal = (n, k) => k >= 1 && k <= 2 && k <= n;
/** Draw a bead blindly: more beads of a colour, more chances. */
export function draw(m, n, rnd = Math.random) {
  const [a, b] = m.box[n];
  return rnd() * (a + b) < a ? 1 : 2;
}
/** After the game every bead that was used is paid for: more of the same if it won, that bead taken out if it lost. */
export function learn(m, used, won, flipped = false) {
  const good = flipped ? !won : won, changes = [];
  for (const [n, k] of used) {
    const b = m.box[n], before = b[k - 1];
    if (n === 1) { continue; }
    b[k - 1] = good ? Math.min(MAX, before + PRIZE) : before - 1;
    let refill = false;
    if (b[0] + b[1] <= 0) { b[0] = b[1] = 1; refill = true; }   // an empty box could never move again
    changes.push({ n, k, from: before, to: b[k - 1], refill });
  }
  m.played++; m.log.push(won ? 1 : 0);
  return changes;
}
/** A player who picks at random but never misses the last marble: the practice partner. */
export const partner = (n, rnd = Math.random) => (n <= 2 ? n : rnd() < 0.5 ? 1 : 2);
/** The best move there is: leave a multiple of three. 0 when there is none. */
export const best = n => n % 3;
export function playAlone(m, flipped = false, rnd = Math.random, foe = partner) {
  let n = START; const used = [];
  for (;;) {
    const k = draw(m, n, rnd); used.push([n, k]); n -= k;
    if (n === 0) { const ch = learn(m, used, true, flipped); return { won: true, used, changes: ch }; }
    n -= foe(n, rnd);
    if (n === 0) { const ch = learn(m, used, false, flipped); return { won: false, used, changes: ch }; }
  }
}
/** Share of wins over the last few games. */
export const rate = (m, k = 20) => { const l = m.log.slice(-k); return l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0; };
/** How sure a box is of the move that keeps the win. */
export const sure = (m, n) => { const b = m.box[n], w = best(n); return w ? b[w - 1] / (b[0] + b[1]) : null; };
