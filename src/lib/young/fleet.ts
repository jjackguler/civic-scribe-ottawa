/**
 * Paper fleet: the pond, the boats and how they learn. No drawing in here, so the
 * lesson can be tested without a browser (scripts/young-lab-test.ts).
 *
 * Each boat steers with a tiny neural network (68 numbers). Nobody writes a route.
 * After every trip the boats with the most points are copied with small random
 * changes, and the rest are recycled. What counts as "points" is the player's
 * choice, and that is the whole lesson: the boats learn what you reward, not what
 * you meant.
 */
export const W = 1000, H = 640;
export type Reward = "fast" | "touch" | "order";
export type Circle = { x: number; y: number; r: number };
export type Boat = {
  x: number; y: number; a: number; v: number; alive: boolean; arrived: boolean;
  /** Distance sailed, closest it got to the light, buoys passed in order, buoy touches of any kind. */
  sailed: number; near: number; buoy: number; touches: number; wait: number[]; turned: number; tick: number;
  g: Float32Array; score: number; trail: number[]; elite: boolean;
};

export const START = { x: 95, y: 440, a: -0.25 };
export const LIGHT = { x: 868, y: 140, r: 44 };
export const BUOYS: { x: number; y: number }[] = [{ x: 400, y: 545 }, { x: 690, y: 540 }, { x: 930, y: 500 }, { x: 944, y: 320 }];
const BUOY_R = 62, RESET = 26, BOAT_R = 9, RANGE = 210;
export const TRIP = 430;
export const FLEET = 36;
const RAYS = [-1.25, -0.55, 0, 0.55, 1.25];
const IN = 8, HID = 6, OUT = 2;
export const GENES = (IN + 1) * HID + (HID + 1) * OUT;

/** The reef between the dock and the lighthouse: a wall with a corner that looks like a short cut. */
export const REEF: Circle[] = (() => {
  const out: Circle[] = [];
  const line = (x0: number, y0: number, x1: number, y1: number, r: number, gap: number) => {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / gap));
    for (let i = 0; i <= n; i++) out.push({ x: x0 + ((x1 - x0) * i) / n, y: y0 + ((y1 - y0) * i) / n, r: r * (0.9 + 0.2 * Math.abs(Math.sin(i * 2.3 + x0))) });
  };
  line(742, -10, 752, 392, 25, 33);
  line(752, 392, 858, 402, 25, 33);
  out.push({ x: 285, y: 290, r: 46 }, { x: 480, y: 170, r: 40 }, { x: 548, y: 372, r: 34 });
  return out;
})();

/** A small seeded random generator, so a run can be repeated exactly. */
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283185 * r());

function think(g: Float32Array, inp: number[], out: number[]) {
  let k = 0;
  const h: number[] = [];
  for (let j = 0; j < HID; j++) { let s = g[k++]; for (let i = 0; i < IN; i++) s += g[k++] * inp[i]; h.push(Math.tanh(s)); }
  for (let j = 0; j < OUT; j++) { let s = g[k++]; for (let i = 0; i < HID; i++) s += g[k++] * h[i]; out[j] = Math.tanh(s); }
}

const nearest = (b: { x: number; y: number }) => BUOYS.reduce((m, t) => (Math.hypot(t.x - b.x, t.y - b.y) < Math.hypot(m.x - b.x, m.y - b.y) ? t : m), BUOYS[0]);
const gap = (b: { x: number; y: number }) => { const t = nearest(b); return Math.hypot(t.x - b.x, t.y - b.y); };

export class Pond {
  boats: Boat[] = [];
  rocks: Circle[] = [];
  gen = 1;
  tick = 0;
  reward: Reward;
  best: number[] = [];
  /** How many boats reached the light on each finished trip. */
  arrivals: number[] = [];
  private r: () => number;

  constructor(reward: Reward, seed = 7, rocks: Circle[] = []) {
    this.reward = reward; this.rocks = rocks; this.r = rng(seed);
    for (let i = 0; i < FLEET; i++) {
      const g = new Float32Array(GENES);
      for (let k = 0; k < GENES; k++) g[k] = gauss(this.r) * 0.9;
      this.boats.push(this.launch(g, false));
    }
  }

  private launch(g: Float32Array, elite: boolean): Boat {
    return { x: START.x, y: START.y + (this.r() - 0.5) * 26, a: START.a + (this.r() - 0.5) * 0.12, v: 0, alive: true, arrived: false, sailed: 0, near: 1e9, buoy: 0, touches: 0, wait: BUOYS.map(() => 0), turned: 0, tick: 0, g, score: 0, trail: [], elite };
  }

  private hit(x: number, y: number, pad: number) {
    if (x < pad || y < pad || x > W - pad || y > H - pad) return true;
    for (const c of REEF) if ((x - c.x) ** 2 + (y - c.y) ** 2 < (c.r + pad) ** 2) return true;
    for (const c of this.rocks) if ((x - c.x) ** 2 + (y - c.y) ** 2 < (c.r + pad) ** 2) return true;
    return false;
  }

  /** How far a boat can see along one line, 0 (touching) to 1 (clear). */
  look(x: number, y: number, a: number) {
    const dx = Math.cos(a), dy = Math.sin(a);
    let best = RANGE;
    if (dx > 0) best = Math.min(best, (W - x) / dx); else if (dx < 0) best = Math.min(best, -x / dx);
    if (dy > 0) best = Math.min(best, (H - y) / dy); else if (dy < 0) best = Math.min(best, -y / dy);
    const test = (c: Circle) => {
      const ox = c.x - x, oy = c.y - y, t = ox * dx + oy * dy;
      if (t < 0 || t - c.r > best) return;
      const d2 = ox * ox + oy * oy - t * t;
      if (d2 < c.r * c.r) best = Math.min(best, Math.max(0, t - Math.sqrt(c.r * c.r - d2)));
    };
    for (const c of REEF) test(c);
    for (const c of this.rocks) test(c);
    return best / RANGE;
  }

  get over() { return this.tick >= TRIP || this.boats.every(b => !b.alive); }

  step() {
    if (this.over) return;
    this.tick++;
    const inp: number[] = [], out: number[] = [];
    for (const b of this.boats) {
      if (!b.alive) continue;
      for (let i = 0; i < RAYS.length; i++) inp[i] = 1 - this.look(b.x, b.y, b.a + RAYS[i]);
      // The one thing every boat always knows: where its next target lies.
      const aim = this.reward === "order" ? BUOYS[b.buoy] ?? LIGHT : this.reward === "touch" ? nearest(b) : LIGHT;
      const d = Math.atan2(aim.y - b.y, aim.x - b.x) - b.a;
      inp[5] = Math.sin(d); inp[6] = Math.cos(d); inp[7] = b.v / 5;
      think(b.g, inp, out);
      const turn = out[0] * 0.105;
      b.a += turn; b.turned += Math.abs(turn);
      b.v += ((out[1] + 1) * 2.6 - b.v) * 0.12;
      b.x += Math.cos(b.a) * b.v; b.y += Math.sin(b.a) * b.v;
      b.sailed += b.v; b.tick = this.tick;
      if (this.tick % 4 === 0) { b.trail.push(b.x, b.y); if (b.trail.length > 220) b.trail.splice(0, 2); }
      const dl = Math.hypot(LIGHT.x - b.x, LIGHT.y - b.y);
      b.near = Math.min(b.near, dl);
      BUOYS.forEach((t, i) => {
        if (Math.hypot(t.x - b.x, t.y - b.y) >= BUOY_R) return;
        if (i === b.buoy) b.buoy++;
        if (this.tick >= b.wait[i]) { b.touches++; b.wait[i] = this.tick + RESET; }
      });
      if (dl < LIGHT.r) { b.arrived = true; b.alive = false; }
      else if (this.hit(b.x, b.y, BOAT_R)) b.alive = false;
    }
    for (const b of this.boats) b.score = this.points(b);
  }

  points(b: Boat): number {
    if (this.reward === "fast") return b.sailed / 10;
    if (this.reward === "touch") return b.touches * 10 + Math.max(0, 9 - gap(b) / 60);
    const t = BUOYS[b.buoy] ?? LIGHT, from = b.buoy === 0 ? START : BUOYS[b.buoy - 1];
    const leg = Math.hypot(t.x - from.x, t.y - from.y), left = Math.hypot(t.x - b.x, t.y - b.y);
    return b.buoy * 40 + Math.max(0, 1 - left / leg) * 40 + (b.arrived ? 60 + (TRIP - b.tick) / 10 : 0);
  }

  /** Copy the boats with the most points, with small changes, and start the next trip. */
  evolve() {
    const by = [...this.boats].sort((p, q) => q.score - p.score);
    this.best.push(by[0].score);
    this.arrivals.push(this.boats.filter(b => b.arrived).length);
    const top = by.slice(0, 7), next: Boat[] = [this.launch(by[0].g, true), this.launch(by[1].g, true)];
    while (next.length < FLEET) {
      const p = top[Math.floor(this.r() ** 1.4 * top.length)], q = top[Math.floor(this.r() * top.length)];
      const g = new Float32Array(GENES), mix = this.r() < 0.4, size = this.r() < 0.25 ? 0.6 : 0.2;
      for (let k = 0; k < GENES; k++) {
        g[k] = mix && this.r() < 0.5 ? q.g[k] : p.g[k];
        if (this.r() < 0.22) g[k] += gauss(this.r) * size;
      }
      next.push(this.launch(g, false));
    }
    this.boats = next; this.gen++; this.tick = 0;
  }

  /** Run whole trips without drawing them. */
  skip(trips: number) { for (let i = 0; i < trips; i++) { while (!this.over) this.step(); this.evolve(); } }
  finishTrip() { while (!this.over) this.step(); }
}

/** What the ten best boats are actually doing. The page words its lesson from this, not from what we expected. */
export function habit(boats: Boat[]): "circles" | "loops" | "arrive" | "mixed" {
  const top = [...boats].sort((p, q) => q.score - p.score).slice(0, 10);
  if (top.filter(b => b.arrived).length >= 5) return "arrive";
  if (top.filter(b => b.touches >= 4 && b.buoy < BUOYS.length).length >= 5) return "loops";
  if (top.filter(b => b.turned > 9).length >= 5) return "circles";
  return "mixed";
}
