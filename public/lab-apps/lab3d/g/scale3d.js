// The balance moves: every chosen player is a disc on a pan, and the beam finds its own level.
export async function rig(THREE, room, meta, K) {
  const C = K.clock(), b = meta.bal, c = K.V(b.x, b.y, b.z + b.zc), beam = K.hinge('P_brass', c), ends = { 0: c.clone().add(new THREE.Vector3(b.b, 0, 0)), 1: c.clone().add(new THREE.Vector3(-b.b, 0, 0)) }, pans = [K.hinge('R_brass', ends[0]), K.hinge('L_brass', ends[1])];
  const geo = K.lathe([[0, 0], [.021, 0], [.0225, .0012], [.0225, .0052], [.021, .0064], [.016, .0064], [.0155, .0058], [0, .0058]], 28), mats = [K.mat({ color: 0xd4611c, roughness: .28 }), K.mat({ color: 0x2a6fb4, roughness: .28 })], CAP = 34, st = [0, 1].map(k => { const m = new THREE.InstancedMesh(geo, mats[k], CAP); m.count = 0; m.frustumCulled = false; pans[k].add(m); return { m, n: 0 }; });
  const M = new THREE.Matrix4(), spot = i => { const l = i / 7 | 0, k = i % 7, a = k * Math.PI / 3 + l * .5; return [k === 6 ? 0 : Math.cos(a) * .047, -b.pan + .0075 + l * .0068, k === 6 ? 0 : Math.sin(a) * .047]; }, put = (k, i, up = 0) => { const [x, y, z] = spot(i); M.makeTranslation(x, y + up, z); st[k].m.setMatrixAt(i, M); st[k].m.instanceMatrix.needsUpdate = true; };
  const tags = [0, 1].map(k => { const t = K.tag(.062, { ratio: 3.4 }); t.position.set(0, -b.pan - .062, -.03); pans[k].add(t); return t; }); let names = ['', ''], A = 0, v = 0, idle = true;
  const name = () => tags.forEach((t, k) => t.set(names[k] + (st[k].n ? ` ${st[k].n}` : ''), { bg: k ? '#155f9f' : '#c94f0a' })), aim = () => { const [p, q] = st.map(s => s.n); return p + q ? -Math.max(-1, Math.min(1, (p - q) / Math.max(7, (p + q) * .8))) * .3 : 0; }, level = () => { beam.rotation.z = A; [1, -1].forEach((s, k) => { pans[k].position.set(c.x + s * Math.cos(A) * b.b, c.y + s * Math.sin(A) * b.b, c.z); }); };
  const drop = (k, d = .4) => { const i = st[k].n++; st[k].m.count = st[k].n; put(k, i, .2); return C.tween(d, u => put(k, i, .2 * (1 - u)), 'in').then(() => { name(); idle = false; v += (k ? 1 : -1) * .06; }); };
  level();
  return {
    labels(n) { names = n; name(); }, drop: k => drop(k),
    async clear() { idle = false; if (!st[0].n && !st[1].n) return; const n = st.map(s => s.n); await C.tween(.35, u => st.forEach((s, k) => { for (let i = 0; i < n[k]; i++) put(k, i, .3 * u * u); })); st.forEach(s => { s.n = 0; s.m.count = 0; }); name(); },
    async pour(h, l) { const L = []; for (let i = 0; i < Math.max(h, l); i++) { if (i < h) L.push(0); if (i < l) L.push(1); } const J = []; for (const [i, k] of L.entries()) { J.push(C.tween(i * .055, () => {}, 'lin').then(() => drop(k, .3))); } await Promise.all(J); await C.tween(.9, () => {}); },
    update(dt) { const a = C.step(dt); if (!idle) { const T = aim(); if (C.still) { A = T; v = 0; } else { v += ((T - A) * 26 - v * 3.4) * dt; A += v * dt; } level(); if (Math.abs(T - A) < .0006 && Math.abs(v) < .002) idle = true; } return a || !idle; }, set still(q) { C.still = q; },
  };
}
