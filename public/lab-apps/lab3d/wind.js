// The wind tunnel in the room: twenty maple seeds that whirl down the glass tube.
export function windRig(THREE, room, meta) {
  const { x: cx, y: cy, z: cz, L, r } = meta.wt, G = new THREE.Group(); G.position.set(cx, cz, -cy); room.scene.add(G);
  // the fan turns
  const fan = room.meshes.N_brass, hub = new THREE.Group(); G.add(hub); if (fan) { fan.position.sub(G.position); fan.updateMatrix(); hub.add(fan); }
  /* one wing: a thin blade with a thick leading edge, ribs, and a gentle curl; length and breadth are 1 so that a seed can stretch it */
  const g = new THREE.BufferGeometry(), P = [], C = [], I = [], nu = 18, nv = 7, c1 = new THREE.Color(0x8f2f17), c2 = new THREE.Color(0xe08a3c), c = new THREE.Color();
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu, v = j / nv, w = Math.pow(Math.sin(Math.PI * Math.min(1, .06 + u * .97)), .55) * (.42 + .58 * Math.sin(Math.PI * Math.min(1, u * .62 + .18))); P.push(u, .05 * Math.sin(u * 5) * v + .03 * Math.sin(v * 22 + u * 9) * .25, -.12 * u + w * v * (1 + .12 * u)); c.lerpColors(c1, c2, Math.min(1, v * 1.25)).multiplyScalar(.78 + .22 * Math.sin(v * 26 + u * 14)); C.push(c.r, c.g, c.b); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
  const wingM = room.baked(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55, side: THREE.DoubleSide, envMapIntensity: 1.15 })), nutM = room.baked(new THREE.MeshStandardMaterial({ color: 0x6e4320, roughness: .45, envMapIntensity: 1.1 })), nutG = new THREE.SphereGeometry(1, 14, 10);
  const wings = new THREE.InstancedMesh(g, wingM, 20), nuts = new THREE.InstancedMesh(nutG, nutM, 20); for (const o of [wings, nuts]) { o.frustumCulled = false; o.renderOrder = 1; G.add(o); }
  const markG = new THREE.RingGeometry(.03, .036, 28), markM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.0, .12), transparent: true, side: THREE.DoubleSide, depthWrite: false }), marks = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(markG, markM); m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 6; G.add(m); return m; });
  const Mx = new THREE.Matrix4(), Mb = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), off = new THREE.Matrix4();
  let seeds = [], t = 0, ok = null, still = false, wind = 0, target = 0, flying = false;
  const lane = i => ((i * 7) % 20 / 19 - .5) * r * 1.15, floor = y => -Math.sqrt(Math.max(.0004, (r - .012) ** 2 - y * y));
  function place(i, sd) {
    const y = lane(i), delay = i * .09, fly = 1.1 + sd.dist * 2.6, u = Math.max(0, Math.min(1, (t - delay) / fly)), z0 = .15 + (i % 3) * .02, z1 = floor(y) + .012, down = u * u * (1.6 - .6 * u), x = -L / 2 + .08 + sd.dist * (L - .2) * (1 - (1 - u) ** 1.25), land = u >= 1 ? 1 : 0, wob = (1 - sd.spin) * .9 * Math.sin(t * 7 + i * 2) * (1 - land);
    const len = .085 + .095 * sd.w, br = .040 + .075 * sd.b, nut = .008 + .010 * sd.m; p.set(x, z0 + (z1 - z0) * down + (land ? .004 : .012 * Math.sin(t * 5 + i) * (1 - u)), -y);
    e.set(land ? .06 : (sd.t - .5) * .5 + wob, sd.phase + (land ? fly : Math.max(0, t - delay)) * (6 + 22 * sd.spin), land ? .03 : .22 * (1 - sd.spin) + wob * .6, 'YXZ'); q.setFromEuler(e);
    Mx.compose(p, q, s.set(len, len * .5, br)); wings.setMatrixAt(i, Mx); Mb.compose(p, q, s.set(nut * 1.45, nut, nut * 1.1)); nuts.setMatrixAt(i, Mb); sd.at = [x, z1, -y];
  }
  function draw() { seeds.forEach((sd, i) => place(i, sd)); wings.count = nuts.count = seeds.length; wings.instanceMatrix.needsUpdate = nuts.instanceMatrix.needsUpdate = true; }
  return {
    load(pop) { seeds = pop.map((g, i) => ({ ...g, phase: i * 1.7 })); t = 0; marks.forEach(m => { m.visible = false; }); draw(); },
    fly(pop, fast = false) { this.load(pop); target = 1; flying = true; this.rate = fast ? 3.4 : 1; return new Promise(r => { ok = r; }); },
    mark(ids) { marks.forEach((m, i) => { const sd = seeds[ids[i]]; m.visible = !!sd; if (sd) m.position.set(sd.at[0], sd.at[1] + .006, sd.at[2]); }); },
    update(dt) {
      wind += (target - wind) * Math.min(1, dt * 2.2); if (wind > .01 && !still) hub.rotation.x += dt * wind * 15; if (!flying) { return wind > .02 && !still; }
      t += still ? 99 : dt * (this.rate || 1); draw(); if (t > 20 * .09 + 3.9) { flying = false; target = 0; t = 99; draw(); ok?.(); } return true;
    }, set still(v) { still = v; },
  };
}
