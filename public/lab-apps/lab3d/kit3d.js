// Shared 3D pieces for the benches: turned brass, little name tags, and things that move smoothly.
export function kit3d(THREE, room, canvas2d) {
  const V = (x, y, z) => new THREE.Vector3(x, z, -y);                    // the room is measured x, y, height
  const mat = (o, hemi = true) => room.baked(new THREE.MeshStandardMaterial(o), { hemi });
  const M = { brass: mat({ color: 0xd8ab58, roughness: .22, metalness: 1, envMapIntensity: 1.1 }, false), black: mat({ color: 0x1d1e20, roughness: .4 }), cream: mat({ color: 0xf4ecda, roughness: .5 }), oak: mat({ color: 0x9a6a3c, roughness: .5 }), steel: mat({ color: 0xc4c8cb, roughness: .28, metalness: 1 }, false) };
  const lathe = (prof, seg = 24) => new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(Math.max(r, 1e-4), y)), seg);
  const glow = (c, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: true });
  function clock() {
    let jobs = [], still = false; const E = { io: u => u * u * (3 - 2 * u), out: u => 1 - (1 - u) ** 3, in: u => u * u, lin: u => u };
    return {
      tween: (d, f, e = 'io') => new Promise(ok => jobs.push({ t: 0, d: still ? .001 : d, f, e: E[e], ok })),
      rate: 1, step(dt) { if (!jobs.length) return false; dt *= this.rate; const now = jobs, done = []; jobs = []; for (const j of now) { j.t += dt; const u = Math.min(1, j.t / j.d); j.f(j.e(u)); (u >= 1 ? done : jobs).push(j); } done.forEach(j => j.ok()); return true; },
      set still(v) { still = v; }, get still() { return still; }, get busy() { return jobs.length > 0; },
    };
  }
  /** A name tag that always faces you. set(text, style) redraws it. */
  function tag(h = .06, { ratio = 1, depth = true } = {}) {
    if (matchMedia('(max-width:760px)').matches) h *= 1.32;
    const H = 96, W = Math.round(H * ratio), c = canvas2d(W, H), tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.generateMipmaps = true; tx.anisotropy = 4;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthTest: depth, depthWrite: false, toneMapped: false })); s.scale.set(h * ratio, h, 1); s.renderOrder = 9; let was = '';
    s.set = (txt, { bg = '#14171a', fg = '#fff', line = '' } = {}) => {
      const key = txt + bg + fg + line; if (key === was) return s; was = key; const g = c.getContext('2d'); g.clearRect(0, 0, W, H); let z = 58; g.font = `750 ${z}px "Schibsted Grotesk",sans-serif`; while (g.measureText(txt).width > W - 34 && z > 18) { z -= 2; g.font = `750 ${z}px "Schibsted Grotesk",sans-serif`; }
      const w = ratio === 1 ? H - 6 : Math.min(W - 6, g.measureText(txt).width + 44), x = (W - w) / 2, r = H / 2 - 3; s.frac = w / W; g.beginPath(); g.moveTo(x + r, 3); g.lineTo(x + w - r, 3); g.arc(x + w - r, H / 2, r, -Math.PI / 2, Math.PI / 2); g.lineTo(x + r, H - 3); g.arc(x + r, H / 2, r, Math.PI / 2, Math.PI * 1.5); g.closePath(); g.fillStyle = bg; g.fill(); if (line) { g.lineWidth = 6; g.strokeStyle = line; g.stroke(); }
      g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, H / 2 + z * .06); tx.needsUpdate = true; return s;
    }; return s;
  }
  /** Keeps name tags from covering each other: each has a home (t.home), and is nudged up or down as you see it. */
  const A = new THREE.Vector3(), UP = new THREE.Vector3(), IV = new THREE.Matrix4(), pq = new THREE.Quaternion();
  function spread(tags) { const cam = self.cam, L = tags.filter(t => t.visible); if (!cam || L.length < 2) return; const g = L[0].parent; g.updateWorldMatrix(true, false); IV.copy(cam.matrixWorld).invert(); const B = L.map(t => { A.copy(t.home).applyMatrix4(g.matrixWorld).applyMatrix4(IV); const z = Math.max(.1, -A.z); return { t, x: A.x / z, y: A.y / z, y0: A.y / z, z, w: t.scale.x * (t.frac || 1) / z / 2, h: t.scale.y / z / 2 }; });
    for (let k = 0; k < 14; k++) for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j]; if (Math.abs(a.x - b.x) > a.w + b.w) continue; const need = (a.h + b.h) * 1.04 - Math.abs(a.y - b.y); if (need > 0) { const d = need / 2 * (a.y > b.y || (a.y === b.y && i < j) ? 1 : -1); a.y += d; b.y -= d; } }
    cam.getWorldQuaternion(pq); UP.set(0, 1, 0).applyQuaternion(pq).applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion()).invert()); for (const b of B) b.t.position.copy(b.t.home).addScaledVector(UP, (b.y - b.y0) * b.z); }
  /** A flat printed thing: draw(g, w, h) paints it, redraw() paints it again. */
  function print(w, h, px, draw, o = {}) { const c = canvas2d(px, Math.round(px * h / w)), tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; const m = new THREE.Mesh(o.geo || new THREE.PlaneGeometry(w, h), o.lit ? new THREE.MeshBasicMaterial({ map: tx, color: new THREE.Color(o.lit, o.lit, o.lit) }) : mat({ map: tx, roughness: o.rough ?? .8, envMapIntensity: .95 })); m.redraw = (f = draw) => { f?.(c.getContext('2d'), c.width, c.height); tx.needsUpdate = true; return m; }; if (draw) m.redraw(); return m; }
  const shadow = r => { const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), shM); m.rotation.x = -Math.PI / 2; m.renderOrder = 1; return m; }, shM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 v; void main(){v=uv-.5; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v; void main(){ gl_FragColor=vec4(0.,0.,0.,.5*smoothstep(.5,.08,length(v))); }' });
  const loose = name => { const o = room.meshes[name]; if (o) o.matrixAutoUpdate = true; return o; };
  /** Turns a piece of the room about a point. */
  function hinge(name, at) { const g = new THREE.Group(); g.position.copy(at); room.scene.add(g); const o = loose(name); if (o) { o.position.sub(at); g.add(o); } return g; }
  const free = o => { room.scene.add(o); return o; };
  const self = { THREE, V, M, mat, lathe, glow, clock, tag, spread, print, shadow, hinge, free, room, cam: null }; return self;
}
