// The sample bench: slides travel from the box to the microscope, the picture glows on the ground glass, and each slide ends in a tray.
import { micro } from './micro.js';
export async function rig(THREE, room, meta, K) {
  const C = K.clock(), { V } = K, s = meta.scr, a = s.a * Math.PI / 180, G = K.free(new THREE.Group()), N = new THREE.Vector3(-Math.sin(a), 0, -Math.cos(a));
  const px = 512, scr = K.print(s.r * 2, s.r * 2, px, (g, w) => { const q = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); q.addColorStop(0, '#efe9d8'); q.addColorStop(.8, '#d3ccb8'); q.addColorStop(1, '#8b8470'); g.fillStyle = q; g.fillRect(0, 0, w, w); }, { geo: new THREE.CircleGeometry(s.r, 56), lit: .8 }); scr.position.copy(V(s.x, s.y, s.z)).addScaledVector(N, .002); scr.rotation.y = Math.atan2(N.x, N.z); G.add(scr); const idle = () => { scr.redraw(); scr.material.color.setScalar(.8); };
  const mark = K.tag(.1, { depth: false }); mark.position.copy(V(s.x, s.y, s.z + s.r * .72)).addScaledVector(N, .05); mark.position.x -= .17; mark.visible = false; G.add(mark);
  /* slides */
  const glassM = K.mat({ color: 0xdfe9ea, roughness: .05, transparent: true, opacity: .62, envMapIntensity: 1.3 }), greenM = K.mat({ color: 0x5f9c45, roughness: .15 }), clearM = K.mat({ color: 0xe9dfc4, roughness: .15 }), dark = K.mat({ color: 0x2a2620, roughness: .6 }), gG = new THREE.BoxGeometry(.03, .0024, .086), gD = new THREE.CylinderGeometry(.0108, .0108, .0012, 20), gP = new THREE.BoxGeometry(.026, .0008, .018), gS = new THREE.CylinderGeometry(.0042, .0034, .0016, 8);
  const box = V(-.52, -.2, .935), stage = V(-.945, .03, .8975 + .2095), pool = [], out = []; const cup = { a: 0, b: 0 }; let cur = null;
  const mk = () => { const g = new THREE.Group(), b = new THREE.Mesh(gG, glassM); b.renderOrder = 3; const d = new THREE.Mesh(gD, greenM), n = new THREE.Mesh(gS, dark), p = new THREE.Mesh(gP, K.M.cream); d.position.y = .0018; n.position.y = .0026; p.position.set(0, .0014, .031); g.add(b, d, n, p); g.d = d; G.add(g); return g; };
  const fly = (o, to, ry, d = .6, up = .16) => { const p = o.position.clone(), r0 = o.rotation.y; return C.tween(d, u => { o.position.lerpVectors(p, to, u); o.position.y += up * 4 * u * (1 - u); o.rotation.y = r0 + (ry - r0) * u; }); };
  const slot = (alive, j) => { const [x, y] = meta.tray[alive ? 0 : 1]; return V(x + .135 - (j % 5) * .067, y + (j < 5 ? .046 : -.05), .8975 + .0135 + (j >= 10 ? .003 : 0)); };
  const felt = K.mat({ color: 0x2f4636, roughness: .95 }); for (const [x, y] of meta.tray) { const f = new THREE.Mesh(new THREE.PlaneGeometry(.343, .183), felt); f.rotation.x = -Math.PI / 2; f.position.copy(V(x, y, .8975 + .0126)); G.add(f); }
  /* names on the trays */
  const plates = meta.tray.map(([x, y]) => { const m = K.print(.2, .042, 400, null, { rough: .6 }); m.position.copy(V(x, y + .128, .8975 + .016)); m.rotation.set(-.9, Math.PI, 0, 'YXZ'); G.add(m); return m; });
  const letter = (m, txt) => m.redraw((g, w, h) => { g.fillStyle = '#f7f1e2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#14171a'; g.lineWidth = 3; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = '#14171a'; let z = 52; g.font = `800 ${z}px "Schibsted Grotesk",sans-serif`; while (g.measureText(txt).width > w - 30) g.font = `800 ${--z}px "Schibsted Grotesk",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 3); });
  return {
    labels(y, n) { letter(plates[0], y); letter(plates[1], n); },
    draw(sp) { scr.redraw((g, w) => micro(g, w, sp)); scr.material.color.setScalar(1.12); },
    async show(sp) { mark.visible = false; if (!cur) { cur = pool.pop() || mk(); cur.visible = true; cur.position.copy(box); cur.rotation.y = 0; out.push(cur); } cur.d.material = sp.green ? greenM : clearM; const k = scr.material.color; await Promise.all([fly(cur, stage, .55, .55), C.tween(.25, u => k.setScalar(.8 - .5 * u))]); this.draw(sp); await C.tween(.3, u => k.setScalar(.3 + .82 * u), 'out'); },
    async file(alive) { const o = cur; if (!o) return; cur = null; const j = alive ? cup.a++ : cup.b++; await fly(o, slot(alive, j), 0, .5, .12); mark.visible = false; },
    async mark(ok) { mark.set(ok ? '✓' : '✗', ok ? { bg: '#ffd23e', fg: '#14171a' } : { bg: '#c94f0a' }); mark.visible = true; await C.tween(.2, u => mark.scale.setScalar(.06 + .04 * u), 'out'); },
    async clear() { cup.a = cup.b = 0; cur = null; mark.visible = false; const L = out.splice(0); await Promise.all(L.map((o, i) => fly(o, box, 0, .3 + i * .02, .1).then(() => { o.visible = false; pool.push(o); }))); idle(); },
    idle() { mark.visible = false; idle(); }, update: dt => C.step(dt), set still(v) { C.still = v; },
  };
}
