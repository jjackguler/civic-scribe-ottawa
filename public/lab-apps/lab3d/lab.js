// Walking, looking, and the camera's trips to each bench.
import { STATIONS } from './stations.js';
export const EYE = 1.64;
const OB = [[-8, -4.5, 8, -3.62], [7.3, -2.5, 8, 2.5], [-1.65, -.62, 4.45, .62], [-4.5, 1.68, -1.9, 2.82], [1.15, 1.98, 4.1, 3.02], [5.15, 2.05, 6.35, 3.3], [6.1, 1.45, 7.3, 2.7]], PAD = .34;
const inside = (x, y, p = PAD) => x < -7.55 || x > 7.55 || y > 4.02 || y < -4.2 || OB.some(o => x > o[0] - p && x < o[2] + p && y > o[1] - p && y < o[3] + p);
const clear = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / .08); for (let i = 1; i < n; i++) if (inside(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, PAD - .03)) return false; return true; };
const NODES = OB.flatMap(o => { const p = PAD + .03; return [[o[0] - p, o[1] - p], [o[2] + p, o[1] - p], [o[0] - p, o[3] + p], [o[2] + p, o[3] + p]]; }).filter(q => !inside(...q));
export function route(a, b) {
  if (clear(a, b)) return [b]; const P = [a, ...NODES, b], n = P.length, D = Array(n).fill(1e9), F = [], S = new Set(); D[0] = 0;
  for (;;) { let u = -1; for (let i = 0; i < n; i++) if (!S.has(i) && (u < 0 || D[i] < D[u])) u = i; if (u < 0 || D[u] > 1e8 || u === n - 1) break; S.add(u); for (let v = 0; v < n; v++) if (!S.has(v)) { const d = D[u] + Math.hypot(P[u][0] - P[v][0], P[u][1] - P[v][1]); if (d < D[v] && clear(P[u], P[v])) { D[v] = d; F[v] = u; } } }
  if (D[n - 1] > 1e8) return null; const r = []; for (let i = n - 1; i; i = F[i]) r.unshift(P[i]); return r;
}
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), io = u => u * u * u * (u * (6 * u - 15) + 10);
/** pos is [x, y, height] with y running from the shelves (-) to the windows (+). */
export function walker(cam, size, calm) {
  const s = { pos: [-7.0, -1.15, EYE], yaw: 0, pitch: -.045, at: null, keys: {}, path: [], trip: null, mode: 'walk', sway: [0, 0], swayT: [0, 0], roll: 0, fov: 50 };
  // where the free part of the picture is, once a panel covers some of it
  const inset = { r: 0, b: 0, cr: 0, cb: 0 };
  const frame = st => { const v = st.view, L = Math.hypot(...v.d), d = v.d.map(q => q / L), { w, h } = size(), fw = Math.max(80, w - inset.r), fh = Math.max(80, h - inset.b), tan = Math.tan(21 * Math.PI / 180); const need = Math.max(v.h / 2 / tan * h / fh, v.w / 2 / tan * h / fw) * 1.04; let D = Math.min(need, v.D || 9); const p = q => v.t.map((t, i) => t + d[i] * q); while (D > .5 && (Math.abs(p(D)[0]) > 7.5 || p(D)[1] > 4.0 || p(D)[1] < -4 || p(D)[2] > 3.3)) D -= .05; const c = p(D); return { pos: c, yaw: Math.atan2(v.t[1] - c[1], v.t[0] - c[0]), pitch: Math.atan2(v.t[2] - c[2], Math.hypot(v.t[0] - c[0], v.t[1] - c[1])), fov: Math.min(v.D ? 88 : 75, 2 * Math.atan(tan * need / D) * 180 / Math.PI) }; };
  const walkFov = () => { const { w, h } = size(); return w > h ? 52 : 68; };
  function trip(to, mode) { return new Promise(ok => { s.path = []; const a = { pos: s.pos.slice(), yaw: s.yaw, pitch: s.pitch, fov: s.fov }, dist = Math.hypot(...to.pos.map((q, i) => q - a.pos[i]));
    let pts = [a.pos.slice(0, 2)]; const g = q => inside(...q) ? null : q; if (dist > 1.6) { const A = g(a.pos), B = g(to.pos); if (A && B) { const r = route(a.pos.slice(0, 2), to.pos.slice(0, 2)); if (r) pts.push(...r); else pts.push(to.pos.slice(0, 2)); } else pts.push(to.pos.slice(0, 2)); } else pts.push(to.pos.slice(0, 2));
    const seg = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1])), tot = seg.reduce((x, y) => x + y, 0); s.trip = { a, to, pts, seg, tot, t: 0, d: calm() ? 0 : Math.min(3.6, .9 + tot * .3 + Math.abs(wrap(to.yaw - a.yaw)) * .25), ok }; s.mode = 'trip'; s.next = mode; }); }
  s.goto = st => { s.at = st; return trip(frame(st), 'bench'); };
  s.refit = () => { if (s.mode === 'bench' && s.at) Object.assign(s, frame(s.at)); else if (s.mode === 'trip' && s.next === 'bench') s.trip.to = frame(s.at); if (s.mode === 'walk') s.fov = walkFov(); };
  s.leave = () => { const st = s.at; s.at = null; if (!st) return Promise.resolve(); let [x, y] = s.pos; for (let r = 0; r < 3 && inside(x, y); r += .1) for (let a = 0; a < 12; a++) { const q = [s.pos[0] + Math.cos(a / 6 * Math.PI) * r, s.pos[1] + Math.sin(a / 6 * Math.PI) * r]; if (!inside(...q)) { [x, y] = q; break; } } return trip({ pos: [x, y, EYE], yaw: s.yaw, pitch: -.05, fov: walkFov() }, 'walk'); };
  s.walkTo = (x, y) => { if (inside(x, y)) { let best = null; for (let r = .1; r < 1.6 && !best; r += .1) for (let a = 0; a < 16; a++) { const q = [x + Math.cos(a / 8 * Math.PI) * r, y + Math.sin(a / 8 * Math.PI) * r]; if (!inside(...q)) { best = q; break; } } if (!best) return false; [x, y] = best; } const r = route(s.pos.slice(0, 2), [x, y]); if (!r) return false; if (calm()) { s.pos[0] = x; s.pos[1] = y; } else s.path = r; return true; };
  s.look = (dx, dy) => { if (s.mode !== 'walk') return; s.yaw = wrap(s.yaw + dx); s.pitch = Math.max(-1.1, Math.min(.9, s.pitch + dy)); };
  s.inset = (r, b) => { inset.r = r; inset.b = b; };
  s.update = dt => {
    let moving = false; const k = s.keys;
    if (s.mode === 'trip') {
      const T = s.trip; T.t += dt; const u = T.d ? Math.min(1, T.t / T.d) : 1, e = io(u); let d = e * T.tot, i = 0; while (i < T.seg.length - 1 && d > T.seg[i]) d -= T.seg[i++]; const f = T.seg[i] ? Math.min(1, d / T.seg[i]) : 1, A = T.pts[i], B = T.pts[i + 1];
      s.pos = [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, T.a.pos[2] + (T.to.pos[2] - T.a.pos[2]) * e]; if (u === 1) s.pos = T.to.pos.slice(); s.yaw = wrap(T.a.yaw + wrap(T.to.yaw - T.a.yaw) * e); s.pitch = T.a.pitch + (T.to.pitch - T.a.pitch) * e; s.fov = T.a.fov + (T.to.fov - T.a.fov) * e; moving = true;
      if (u >= 1) { s.mode = s.next; T.ok(); }
    } else if (s.mode === 'walk') {
      const v = (k.f ? 1 : 0) - (k.b ? 1 : 0), h = (k.r ? 1 : 0) - (k.l ? 1 : 0), tr = (k.tr ? 1 : 0) - (k.tl ? 1 : 0);
      if (tr) { s.yaw = wrap(s.yaw - tr * dt * 1.7); moving = true; }
      if (v || h) { s.path = []; const c = Math.cos(s.yaw), n = Math.sin(s.yaw), l = Math.hypot(v, h), sp = 2.1 * dt / l, mx = (c * v + n * h) * sp, my = (n * v - c * h) * sp; if (!inside(s.pos[0] + mx, s.pos[1])) s.pos[0] += mx; if (!inside(s.pos[0], s.pos[1] + my)) s.pos[1] += my; moving = true; }
      else if (s.path.length) { const q = s.path[0], dx = q[0] - s.pos[0], dy = q[1] - s.pos[1], d = Math.hypot(dx, dy), st = 2.3 * dt; if (d <= st) { s.pos[0] = q[0]; s.pos[1] = q[1]; s.path.shift(); } else { s.pos[0] += dx / d * st; s.pos[1] += dy / d * st; const last = s.path[s.path.length - 1], D = Math.hypot(last[0] - s.pos[0], last[1] - s.pos[1]); if (D > .8) s.yaw = wrap(s.yaw + wrap(Math.atan2(dy, dx) - s.yaw) * Math.min(1, dt * 1.6)); } moving = true; }
    }
    for (const i of [0, 1]) { const d = s.swayT[i] - s.sway[i]; if (Math.abs(d) > .001) { s.sway[i] += d * Math.min(1, dt * 4); moving = true; } }
    const tr = s.mode === 'bench' || (s.mode === 'trip' && s.next === 'bench') ? 1 : 0; for (const c of ['r', 'b']) { const d = inset[c] * tr - inset['c' + c]; if (Math.abs(d) > .5) { inset['c' + c] += calm() ? d : d * Math.min(1, dt * 5); moving = true; } }
    const { w, h } = size(), b = s.mode === 'bench' ? 1 : 0, sx = s.sway[0] * .10 * b, sy = s.sway[1] * .05 * b, cy = Math.cos(s.yaw), sn = Math.sin(s.yaw);
    cam.position.set(s.pos[0] + sn * sx, s.pos[2] + sy, -(s.pos[1] - cy * sx)); const yw = s.yaw + sx * .28, pt = s.pitch - sy * .28;
    cam.up.set(0, 1, 0); cam.lookAt(cam.position.x + Math.cos(yw) * Math.cos(pt), cam.position.y + Math.sin(pt), cam.position.z - Math.sin(yw) * Math.cos(pt)); cam.fov = s.fov; cam.aspect = w / h; if (inset.cr > .5 || inset.cb > .5) cam.setViewOffset(w, h, inset.cr / 2, inset.cb / 2, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); return moving;
  };
  s.fov = walkFov(); return s;
}
export { STATIONS, inside };
