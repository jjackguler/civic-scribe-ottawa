// The bead machine as a thing in the room: 9 glass-fronted boxes, beads, marbles, a paper chart.
import { BOXES } from './brain.js';
const R = .0238, MR = .036;
export function beadRig(THREE, room, meta, canvas2d) {
  const G = new THREE.Group(); G.position.set(meta.bm.x, 0, -meta.bm.y); room.scene.add(G);
  const V = (x, y, z) => new THREE.Vector3(x, z, -y), TOP = meta.bm.z, [bw, bh] = meta.bin;
  const boxC = i => [(1 - i % 3) * meta.cell[0], .235, meta.cz + (2 - (i / 3 | 0)) * meta.cell[1] - .02];
  const seq = new Map(BOXES.map((n, i) => [n, i]));
  const glassy = (c, e) => room.baked(new THREE.MeshStandardMaterial({ color: c, roughness: .06, metalness: 0, envMapIntensity: 1.25, emissive: c, emissiveIntensity: e }), { hemi: true });
  const mats = [glassy(0xf2701d, .16), glassy(0x1f6fb8, .16)], sph = new THREE.SphereGeometry(R, 16, 12), CAP = 9 * 24 + 20;
  const inst = mats.map(m => { const o = new THREE.InstancedMesh(sph, m, CAP); o.frustumCulled = false; o.count = 0; G.add(o); return o; });
  const beads = []; let tweens = [], speed = 1, still = false; const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), Sv = new THREE.Vector3();
  const boxes = BOXES.map(() => []);                       // boxes[i] = beads from the bottom up
  const slot = (i, j) => { const [cx, cy, cz] = boxC(i), all = boxes[i].length; let r = 0, k = j, from = 0; for (;;) { const c = r % 2 ? 7 : 8; if (k < c) break; k -= c; from += c; r++; } const c = Math.min(r % 2 ? 7 : 8, all - from) , shift = r && (c % 2) !== ((r % 2 ? 7 : 8) % 2) ? .0248 : 0; return V(cx - (k - (c - 1) / 2) * .0496 + shift, cy - .012 + ((j * 7) % 3 - 1) * .006, cz - bh / 2 + R + .001 + r * .0428); };
  const mk = (i, k, at) => { const b = { k, s: 1, p: at.clone(), i, busy: false }; beads.push(b); return b; };
  function settle(i, dur = .35) { boxes[i].forEach((b, j) => { const to = slot(i, j); if (!b.busy && b.p.distanceToSquared(to) > 1e-7) move(b, [to], dur, 'fall'); }); }
  const ease = { out: u => 1 - (1 - u) ** 3, fall: u => u * u * (u < .999 ? 1 : 1), io: u => u * u * (3 - 2 * u) };
  function tween(dur, f, e = 'io') { if (still) dur = Math.min(dur, .001); return new Promise(ok => tweens.push({ t: 0, d: dur / speed, f, e: ease[e], ok })); }
  function move(b, pts, dur, e = 'io') { const a = b.p.clone(), P = [a, ...pts]; const len = P.slice(1).map((q, i) => q.distanceTo(P[i])), tot = len.reduce((x, y) => x + y, 0) || 1; return tween(dur, u => { let d = u * tot, i = 0; while (i < len.length - 1 && d > len[i]) d -= len[i++]; b.p.lerpVectors(P[i], P[i + 1], len[i] ? Math.min(1, d / len[i]) : 1); }, e); }
  // box lights
  const glowM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, .84, .16), transparent: true, opacity: 0, depthWrite: false });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(bw - .004, bh - .004), glowM); G.add(glow);
  function light(n) { if (n) { const c = boxC(seq.get(n)); glow.rotation.y = Math.PI; glow.position.copy(V(c[0], c[1] - .058, c[2])); } const a = glowM.opacity, b = n ? .8 : 0; return tween(.25, u => { glowM.opacity = a + (b - a) * u; }); }
  // engraved plates
  const plate = (txt, w, h, draw) => { const c = canvas2d(w, h); if (!c) return null; draw(c.getContext('2d'), w, h, txt); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; return x; };
  BOXES.forEach((n, i) => {
    const [cx, , cz] = boxC(i), tx = plate(String(n), 128, 64, (g, w, h, s) => { g.fillStyle = '#f7f1e2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#14171a'; g.lineWidth = 3; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = '#14171a'; g.font = '800 48px "Schibsted Grotesk",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, w / 2, h / 2 + 3); });
    const m = new THREE.Mesh(new THREE.BoxGeometry(.104, .052, .004), room.baked(new THREE.MeshStandardMaterial({ map: tx, color: tx ? 0xffffff : 0xf7f1e2, roughness: .35, envMapIntensity: .8 })));
    m.position.copy(V(cx, .263, cz + bh / 2 + .037)); G.add(m);
  });
  // marbles on the rail
  const mm = room.baked(new THREE.MeshStandardMaterial({ color: 0xd9cfba, roughness: .05, envMapIntensity: 1.2 }), { hemi: true }), hot = room.baked(new THREE.MeshStandardMaterial({ color: 0xffd23e, roughness: .05, envMapIntensity: 1.2, emissive: 0xffc21e, emissiveIntensity: .3 }), { hemi: true });
  const ms = new THREE.SphereGeometry(MR, 28, 20), marbles = [], home = i => V(.58 - i * .129, .5, TOP + .041 + MR * .86);
  for (let i = 0; i < 10; i++) { const o = new THREE.Mesh(ms, mm); o.position.copy(home(i)); o.userData.i = i; G.add(o); marbles.push(o); }
  // soft contact shadows for the things that move
  const shM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 v; void main(){v=uv-.5; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v; void main(){ gl_FragColor=vec4(0.,0.,0.,.5*smoothstep(.5,.08,length(v))); }' });
  const shG = new THREE.PlaneGeometry(.1, .1); marbles.forEach((o, i) => { const s = new THREE.Mesh(shG, shM); s.rotation.x = -Math.PI / 2; const h = home(i); s.position.set(h.x, TOP + .0415, h.z); s.renderOrder = 1; o.userData.sh = s; G.add(s); });
  let left = 10; const cups = { me: [], it: [] };
  const inCup = (who, j) => { const r = j < 4 ? .036 : .02, a = j * 1.65 + .4; return V((who === 'me' ? -.86 : .86) + Math.cos(a) * r, .5 + Math.sin(a) * r, TOP + .045 + (j / 4 | 0) * .05); };
  async function take(k, who) {
    const jobs = []; for (let q = 0; q < k; q++) { const o = marbles[--left], to = inCup(who, cups[who].length); cups[who].push(o); o.material = mm; o.userData.sh.visible = false; const a = o.position.clone(), up = Math.max(a.y, to.y) + .16; jobs.push(tween(.55 + q * .12, u => { o.position.lerpVectors(a, to, u); o.position.y += (up - Math.max(a.y, to.y)) * 4 * u * (1 - u); o.rotation.x += .1; }, 'io')); }
    await Promise.all(jobs);
  }
  async function refill() { cups.me = []; cups.it = []; left = 10; await Promise.all(marbles.map((o, i) => { const a = o.position.clone(), b = home(i); o.material = mm; return tween(a.distanceTo(b) > .01 ? .6 : .01, u => { o.position.lerpVectors(a, b, u); o.position.y += .3 * u * (1 - u); }).then(() => { o.userData.sh.visible = true; }); })); }
  const offer = k => marbles.forEach((o, i) => { o.material = k && i >= left - k && i < left ? hot : mm; });
  // beads out and back
  const cup = j => V(.155 + Math.cos(j * 2.1) * .024, .30 + Math.sin(j * 2.1) * .024, TOP + .034 + (j / 3 | 0) * .03), used = [];
  async function pull(n, k) {
    const i = seq.get(n), L = boxes[i]; let j = -1; for (let q = L.length - 1; q >= 0; q--) if (L[q].k === k - 1) { j = q; if (Math.random() < .45) break; }
    const b = L[j]; L.splice(j, 1); b.busy = true; used.push(b); const [cx, , cz] = boxC(i), px = cx + bw / 2 - .045, z0 = meta.cz - meta.cell[1] / 2 - .045;
    await move(b, [V(b.p.x, .287, b.p.y), V(px, .287, cz - bh / 2 - .0)], .5, 'io'); settle(i); await move(b, [V(px, .287, z0 - .01)], .12 + (cz - z0) * .35, 'fall'); b.s = 0; await tween(.18, () => {}); b.s = 1; b.p.copy(V(.155, .3, z0 - .2)); await move(b, [cup(used.length - 1)], .2, 'fall'); b.home = i;
  }
  async function pay(m, changes, good) {
    const jobs = []; let d = 0;
    for (const b of used.splice(0)) {
      const ch = changes.find(c => seq.get(c.n) === b.i), i = b.i, [cx, cy, cz] = boxC(i);
      if (good || !ch) { jobs.push((async () => { await tween(d, () => {}); await move(b, [V(b.p.x, .5, b.p.y + .1), V(cx, .5, cz), V(cx, cy, cz + bh / 2 - .02)], .75); b.busy = false; boxes[i].push(b); settle(i); })()); }
      else jobs.push((async () => { await tween(d, () => {}); const a = b.p.clone(); await tween(.5, u => { b.p.y = a.y - .1 * u; b.p.z = a.z + .25 * u; b.s = 1 - u; }); beads.splice(beads.indexOf(b), 1); })());
      d += .12;
    }
    await Promise.all(jobs); await sync(m, .5);
  }
  /** Make the boxes show exactly what the machine holds. */
  async function sync(m, dur = .4) {
    const jobs = [];
    BOXES.forEach((n, i) => { for (const k of [0, 1]) {
      let have = boxes[i].filter(b => b.k === k).length; const want = m.box[n][k], [cx, cy, cz] = boxC(i);
      while (have > want) { let q = boxes[i].length - 1; while (boxes[i][q].k !== k) q--; const [b] = boxes[i].splice(q, 1); beads.splice(beads.indexOf(b), 1); have--; }
      while (have < want) { const b = mk(i, k, V(cx + (Math.random() - .5) * .3, cy - .01, cz + bh / 2 - .02)); const at = dur ? boxes[i].length : Math.random() * (boxes[i].length + 1) | 0; boxes[i].splice(at, 0, b); have++; }
    } if (dur) settle(i, dur); else boxes[i].forEach((b, j) => b.p.copy(slot(i, j))); });
    if (dur) await tween(dur, () => {});
  }
  // the paper chart
  const pc = canvas2d(620, 500), ptx = pc && new THREE.CanvasTexture(pc); if (ptx) { ptx.colorSpace = THREE.SRGBColorSpace; ptx.anisotropy = 4; }
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(.308, .248), room.baked(new THREE.MeshStandardMaterial({ map: ptx, color: 0xffffff, roughness: .9, envMapIntensity: .9 })));
  { const a = 62 * Math.PI / 180, n = new THREE.Vector3(0, Math.cos(a), -Math.sin(a)), X = new THREE.Vector3(-1, 0, 0); paper.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, new THREE.Vector3().crossVectors(n, X), n)); paper.position.set(.99, TOP + .17, -.28).addScaledVector(n, .0035); }
  if (ptx) G.add(paper);
  function chart(log, title) {
    if (!pc) return; const g = pc.getContext('2d'), W = 620, H = 500, x0 = 60, x1 = W - 26, y0 = H - 54, y1 = 92; g.fillStyle = '#fbf7ec'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#14171a'; g.font = '800 34px "Schibsted Grotesk",sans-serif'; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.fillText(title, 26, 52); g.lineWidth = 2; g.strokeStyle = '#cbbf9f'; g.font = '600 24px "Schibsted Grotesk",sans-serif';
    for (const v of [0, 5, 10]) { const y = y0 + (y1 - y0) * v / 10; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); g.fillText(String(v), 22, y + 8); }
    const n = log.length; if (!n) { ptx.needsUpdate = true; return; } const span = Math.max(20, n), X = i => x0 + (x1 - x0) * i / span; g.strokeStyle = '#d6451c'; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath();
    for (let i = 1; i <= n; i++) { const a = log.slice(Math.max(0, i - 10), i), v = a.reduce((p, q) => p + q, 0) / a.length * 10, y = y0 + (y1 - y0) * v / 10; i === 1 ? g.moveTo(X(i), y) : g.lineTo(X(i), y); } g.stroke();
    g.fillStyle = '#14171a'; g.textAlign = 'right'; g.fillText(String(n), X(n) + 10, H - 16); ptx.needsUpdate = true;
  }
  function update(dt) {
    const done = []; for (const w of tweens.slice()) { w.t += dt; const u = w.d <= 0 ? 1 : Math.min(1, w.t / w.d); w.f(w.e(u)); if (u >= 1) done.push(w); }
    if (done.length) { tweens = tweens.filter(w => !done.includes(w)); done.forEach(w => w.ok()); }
    const c = [0, 0]; for (const b of beads) { if (b.s <= 0 || c[b.k] >= CAP) continue; Sv.setScalar(b.s); M4.compose(b.p, Q, Sv); inst[b.k].setMatrixAt(c[b.k]++, M4); }
    inst.forEach((o, k) => { o.count = c[k]; o.instanceMatrix.needsUpdate = true; }); return tweens.length > 0;
  }
  return { G, update, sync, pull, pay, light, take, refill, offer, chart, marbles, beads, get left() { return left; }, set speed(v) { speed = v; }, set still(v) { still = v; } };
}
