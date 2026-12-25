/**
 * A reader's drawing gets up and walks across the headline. All drawn by plain code in the
 * reader's own browser: no image model, no upload, no cost. `scene` is a pure function of time,
 * so the same code shows the film, saves it and is tested.
 */
export type Line = { x: number[]; y: number[] };
export type Hue = "coral" | "sun" | "sky" | "white" | "fox";
export const HUES: Record<Hue, string> = { coral: "#ff6f52", sun: "#ffd23e", sky: "#9fd0ff", white: "#ffffff", fox: "#f6a04d" };
export const FILM = { w: 720, h: 900, sec: 7, fps: 24 };
const INK = "#14171a", SIDE = 512;

type Any = CanvasRenderingContext2D;
export type Make = (w: number, h: number) => HTMLCanvasElement;
export type Character = {
  /** The paper cut-out, SIDE x SIDE, with the drawing in the middle. */
  art: HTMLCanvasElement;
  box: { x0: number; y0: number; x1: number; y1: number };
  feet: [number, number][]; hands: [number, number][]; eye: [number, number, number];
  hue: Hue; eyes: boolean;
};

const path = (g: Any, lines: Line[], k: number, ox: number, oy: number) => {
  for (const s of lines) {
    g.beginPath();
    g.moveTo(s.x[0] * k + ox, s.y[0] * k + oy);
    if (s.x.length === 1) g.lineTo(s.x[0] * k + ox + 0.1, s.y[0] * k + oy);
    for (let i = 1; i < s.x.length; i++) g.lineTo(s.x[i] * k + ox, s.y[i] * k + oy);
    g.stroke();
  }
};

/** Cuts the drawing out of coloured paper and finds where legs, arms and eyes go. */
export function cutOut(lines: Line[], hue: Hue, eyes: boolean, make: Make): Character | null {
  const xs = lines.flatMap(s => s.x), ys = lines.flatMap(s => s.y);
  if (xs.length < 6) return null;
  const a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys), big = Math.max(b - a, d - c, 24);
  const k = 330 / big, ox = SIDE / 2 - ((a + b) / 2) * k, oy = SIDE / 2 - ((c + d) / 2) * k;
  // What the lines enclose: paint the lines, then flood the outside; the rest is the body.
  const m = make(SIDE, SIDE), g = m.getContext("2d") as Any;
  g.lineCap = g.lineJoin = "round"; g.lineWidth = 30; g.strokeStyle = "#000";
  path(g, lines, k, ox, oy);
  const im = g.getImageData(0, 0, SIDE, SIDE), px = im.data, out = new Uint8Array(SIDE * SIDE), todo = [0];
  out[0] = 1;
  while (todo.length) {
    const i = todo.pop()!, x = i % SIDE, y = (i / SIDE) | 0;
    for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
      if (nx < 0 || ny < 0 || nx >= SIDE || ny >= SIDE) continue;
      const j = ny * SIDE + nx;
      if (!out[j] && px[j * 4 + 3] < 128) { out[j] = 1; todo.push(j); }
    }
  }
  const rgb = [1, 3, 5].map(i => parseInt(HUES[hue].slice(i, i + 2), 16));
  for (let i = 0; i < out.length; i++) { const on = !out[i]; px[i * 4] = rgb[0]; px[i * 4 + 1] = rgb[1]; px[i * 4 + 2] = rgb[2]; px[i * 4 + 3] = on ? 255 : 0; }
  g.putImageData(im, 0, 0);
  const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < SIDE && y < SIDE && !out[(y | 0) * SIDE + (x | 0)];

  const art = make(SIDE, SIDE), h = art.getContext("2d") as Any;
  // a white edge, as if cut a little outside the line
  const edge = make(SIDE, SIDE), e = edge.getContext("2d") as Any;
  for (let i = 0; i < 20; i++) e.drawImage(m, Math.cos((i / 20) * 6.283) * 9, Math.sin((i / 20) * 6.283) * 9);
  e.globalCompositeOperation = "source-in"; e.fillStyle = "#fff"; e.fillRect(0, 0, SIDE, SIDE);
  h.drawImage(edge, 0, 0);
  h.drawImage(m, 0, 0);
  h.lineCap = h.lineJoin = "round"; h.lineWidth = 10; h.strokeStyle = INK;
  path(h, lines, k, ox, oy);

  const box = { x0: a * k + ox - 15, x1: b * k + ox + 15, y0: c * k + oy - 15, y1: d * k + oy + 15 }, w = box.x1 - box.x0, t = box.y1 - box.y0;
  const low = (x: number): [number, number] => { for (let y = SIDE - 1; y >= 0; y--) if (solid(x, y)) return [x, y - 10]; return [x, box.y1 - 12]; };
  const side = (dir: number): [number, number] => {
    for (const at of [0.58, 0.5, 0.66, 0.42, 0.74]) { const y = box.y0 + t * at; for (let x = dir > 0 ? SIDE - 1 : 0; x >= 0 && x < SIDE; x -= dir) if (solid(x, y)) return [x - dir * 12, y]; }
    return [dir > 0 ? box.x1 : box.x0, box.y0 + t / 2];
  };
  // Legs stand under the widest solid part of the lower half.
  const solidAt = (y: number) => { let n = 0, s = 0; for (let x = 0; x < SIDE; x++) if (solid(x, y)) { n++; s += x; } return { n, mid: n ? s / n : SIDE / 2 }; };
  const base = solidAt(Math.min(SIDE - 1, box.y0 + t * 0.72)), hip = Math.max(26, Math.min(w * 0.2, base.n * 0.3));
  // Eyes go where the head has most room, a little above the middle.
  let face = { n: 0, mid: SIDE / 2, y: box.y0 + t * 0.36 };
  for (const at of [0.26, 0.32, 0.38, 0.44, 0.5]) { const y = box.y0 + t * at, r = solidAt(y); if (r.n > face.n * 1.12) face = { ...r, y }; }
  return { art, box, hue, eyes, feet: [low(base.mid - hip), low(base.mid + hip)], hands: [side(-1), side(1)], eye: [face.mid, face.y, Math.max(17, Math.min(34, face.n * 0.14))] };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t, cl = (x: number) => Math.max(0, Math.min(1, x)), ease = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };

function limb(g: Any, a: [number, number], b: [number, number], bend: number, end: "shoe" | "glove", face: number) {
  const mx = (a[0] + b[0]) / 2 + bend, my = (a[1] + b[1]) / 2 - Math.abs(bend) * 0.2;
  g.lineCap = "round"; g.strokeStyle = INK; g.lineWidth = 12;
  g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(mx, my, ...b); g.stroke();
  g.save(); g.translate(...b);
  g.lineWidth = 6;
  if (end === "shoe") { g.fillStyle = INK; g.beginPath(); g.ellipse(13 * face, 2, 29, 15, 0, 0, 6.3); g.fill(); g.fillStyle = "#fff"; g.fillRect(-12, 10, 50 * face, 5); }
  else { g.fillStyle = "#fff"; g.beginPath(); g.arc(0, 0, 17, 0, 6.3); g.fill(); g.stroke(); g.beginPath(); g.arc(-13 * face, -12, 7, 0, 6.3); g.fill(); g.stroke(); }
  g.restore();
}

/** The character at scale `s`, its feet on (x, y). `pace` is the walk's phase, `jump` lifts it, `wave` raises a hand. */
export function figure(g: Any, c: Character, x: number, y: number, s: number, pose: { pace: number; walk: number; jump: number; wave: number; blink: boolean }) {
  const leg = 78, { box } = c, cx = (box.x0 + box.x1) / 2;
  const step = Math.sin(pose.pace), bob = Math.abs(Math.cos(pose.pace)) * 13 * pose.walk, squash = 1 + 0.035 * Math.cos(pose.pace * 2) * pose.walk - 0.05 * Math.sin(Math.min(1, pose.jump * 3) * 3.14);
  g.save();
  g.translate(x, y); g.scale(s, s);
  g.fillStyle = "rgba(20,23,26,.2)"; g.beginPath(); g.ellipse(0, 6, (box.x1 - box.x0) * 0.42 * (1 - 0.4 * pose.jump), 12, 0, 0, 6.3); g.fill();
  g.translate(-cx, -(Math.max(c.feet[0][1], c.feet[1][1]) + leg) + bob * 0.5 - pose.jump * 130);
  const foot = (i: number): [number, number] => {
    const q = i ? step : -step, [fx, fy] = c.feet[i], ground = Math.max(c.feet[0][1], c.feet[1][1]) + leg - bob * 0.5 - 10;
    const lift = Math.max(0, i ? Math.cos(pose.pace) : -Math.cos(pose.pace)) * 26 * pose.walk;
    return [fx + q * 42 * pose.walk, Math.max(fy + 26, ground - lift - pose.jump * 22)];
  };
  limb(g, c.feet[0], foot(0), 14 - 10 * step * pose.walk, "shoe", 1);
  const swing = step * 34 * pose.walk;
  const back: [number, number] = [c.hands[0][0] - 48 - swing * 0.4, c.hands[0][1] + 52 - pose.jump * 90];
  limb(g, c.hands[0], back, -20, "glove", -1);
  limb(g, c.feet[1], foot(1), 14 + 10 * step * pose.walk, "shoe", 1);
  g.save();
  g.translate(cx, box.y1); g.rotate(0.035 * step * pose.walk); g.scale(2 - squash, squash); g.translate(-cx, -box.y1);
  g.shadowColor = "rgba(8,8,14,.34)"; g.shadowBlur = 20 * s; g.shadowOffsetY = 10 * s; g.shadowOffsetX = 4 * s;
  g.drawImage(c.art, 0, 0);
  g.shadowColor = "transparent";
  if (c.eyes) {
    const [ex, ey, r] = c.eye;
    for (const d of [-1, 1]) {
      const px = ex + d * r * 1.12;
      g.fillStyle = "#fff"; g.strokeStyle = INK; g.lineWidth = 6;
      g.beginPath(); g.ellipse(px, ey, r, pose.blink ? 3 : r * 1.22, 0, 0, 6.3); g.fill(); g.stroke();
      if (!pose.blink) { g.fillStyle = INK; g.beginPath(); g.arc(px + r * 0.34, ey + r * 0.18 - pose.jump * 8, r * 0.5, 0, 6.3); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(px + r * 0.5, ey - r * 0.05 - pose.jump * 8, r * 0.16, 0, 6.3); g.fill(); }
    }
  }
  g.restore();
  const h = c.hands[1], up = ease(pose.wave), wag = Math.sin(pose.pace * 1.7) * 16 * up;
  limb(g, h, [lerp(h[0] + 46 + swing * 0.5, h[0] + 58 + wag, up), lerp(h[1] + 54, h[1] - 84, up) - pose.jump * 60], 22, "glove", 1);
  g.restore();
}

const wrap = (g: Any, t: string, w: number, max: number) => {
  const out: string[] = []; let l = "";
  for (const x of t.split(/\s+/)) { const n = l ? `${l} ${x}` : x; if (g.measureText(n).width > w && l) { out.push(l); l = x; } else l = n; }
  out.push(l);
  return out.length > max ? [...out.slice(0, max - 1), `${out[max - 1]}…`] : out;
};

export type Words = { headline: string; says: string; by: string; date: string };
/** One frame of the seven-second film. The headline is the ground it walks on. */
export function scene(g: Any, c: Character, t: number, text: Words, fonts = { serif: "'AIB Poster', 'Arial Black', sans-serif", got: "'AIB Grid', 'AIB Poster', sans-serif", ui: "'Schibsted Grotesk', Arial, sans-serif" }) {
  const { w: W, h: H, sec } = FILM, tt = Math.floor(t * 12) / 12; // moved twelve times a second, like paper by hand
  g.save();
  g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
  // the paper's own page behind
  g.fillStyle = INK; g.textAlign = "left"; g.textBaseline = "alphabetic";
  g.font = `600 62px ${fonts.serif}`; g.fillText("AI Broadsheet", 36, 78);
  g.fillRect(36, 98, W - 72, 5); g.font = `600 19px ${fonts.ui}`; g.fillText(text.date, 36, 130);
  g.fillStyle = "#dfe3e7";
  const slide = tt < 5 ? tt * 40 : 200;
  for (let col = 0; col < 6; col++) for (let r = 0; r < 24; r++) { const x = 36 + col * 226 - slide; if (x < -210 || x > W) continue; g.fillRect(x, 160 + r * 21, r % 6 === 5 ? 120 : 200, 8); }
  // the headline as the ground
  const top = 716, big = 150;
  g.fillStyle = INK; g.fillRect(0, top, W, H - top);
  g.font = `400 ${big}px ${fonts.got}`; g.fillStyle = HUES[c.hue === "white" ? "sun" : c.hue];
  const line = text.headline.toUpperCase(), len = g.measureText(line).width, go = Math.max(0, Math.min(len - W + 90, 620));
  g.fillText(line, 44 - go * cl(tt / 4.6), top + big * 0.94);
  // in from the left, across, a jump, a wave, a bow out
  const inn = ease(tt / 1.5), walk = tt < 4.5 ? 1 : 0, j = tt > 4.6 && tt < 5.3 ? Math.sin(((tt - 4.6) / 0.7) * Math.PI) : 0, wave = cl((tt - 5.25) / 0.3);
  const s = Math.min(1.12, 520 / (c.box.y1 - c.box.y0 + 110));
  figure(g, c, lerp(-190, W / 2 - 20, inn), top + 2, s, { pace: tt * 9.2, walk, jump: j, wave, blink: (tt * 12) % 34 < 2 });
  if (tt > 5.35 && text.says) {
    const p = ease((tt - 5.35) / 0.25);
    g.save(); g.font = `640 34px ${fonts.serif}`;
    const L = wrap(g, text.says, 330, 3), bw = Math.max(...L.map(l => g.measureText(l).width)) + 56, bh = L.length * 42 + 44;
    g.translate(W - 36, Math.max(150, top - (c.box.y1 - c.box.y0 + 100) * s - bh - 34)); g.scale(p, p); g.translate(-bw, 0);
    g.fillStyle = "#fff"; g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath(); g.roundRect(0, 0, bw, bh, 26); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(bw * 0.3, bh - 3); g.lineTo(bw * 0.22, bh + 40); g.lineTo(bw * 0.48, bh - 3); g.fill();
    g.beginPath(); g.moveTo(bw * 0.3, bh); g.lineTo(bw * 0.22, bh + 40); g.lineTo(bw * 0.48, bh); g.stroke();
    g.fillStyle = INK; L.forEach((l, i) => g.fillText(l, 28, 52 + i * 42));
    g.restore();
  }
  g.fillStyle = "#c3c8cd"; g.font = `600 20px ${fonts.ui}`; g.fillText(text.by, 44, H - 18);
  g.restore();
  return t < sec;
}
