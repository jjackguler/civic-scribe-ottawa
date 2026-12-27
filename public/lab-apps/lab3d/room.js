// Builds the laboratory: geometry from room.bin, light that was worked out beforehand, and materials.
// No light is computed while you walk, so it stays quick on school computers.
export function buildRoom(THREE, meta, bin, tex, opt = {}) {
  const scene = new THREE.Scene(), S = meta.S, PI = Math.PI;
  const std = (o) => new THREE.MeshStandardMaterial(o);
  const uProbe = { value: new THREE.Vector3(-0.4, 1.75, -1.3) }, uMin = { value: new THREE.Vector3(-8, 0, -4.7) }, uMax = { value: new THREE.Vector3(8, 4.7, 4.5) };
  /* The room's own picture is used for reflections; the box correction makes windows sit where they are. */
  function baked(m, { lit = 'none', box = true, occ = 2.6, floorOcc = .12, hemi = false } = {}) {
    m.onBeforeCompile = sh => {
      sh.uniforms.uProbe = uProbe; sh.uniforms.uBMin = uMin; sh.uniforms.uBMax = uMax;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vWP;${lit === 'v' ? '\nattribute vec3 light; varying vec3 vLight;' : ''}`)
        .replace('#include <project_vertex>', `#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;${lit === 'v' ? `vLight=light*light*${S.toFixed(1)};` : ''}`);
      let maps = THREE.ShaderChunk.lights_fragment_maps;
      if (lit !== 'none') maps = maps.replace('iblIrradiance += getIBLIrradiance( geometryNormal );', '');
      if (hemi) maps = maps.replace('iblIrradiance += getIBLIrradiance( geometryNormal );', 'vec3 nW=inverseTransformDirection(geometryNormal,viewMatrix); iblIrradiance += getIBLIrradiance( geometryNormal )*mix(.16,1.05,smoothstep(-.9,.9,nW.y*.75-nW.z*.45));');
      maps = maps.replace('radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );', `
        vec3 rV=reflect(-geometryViewDir,geometryNormal); rV=normalize(mix(rV,geometryNormal,material.roughness*material.roughness)); vec3 rW=inverseTransformDirection(rV,viewMatrix);
        ${box ? `vec3 a1=(uBMax-vWP)/rW,a2=(uBMin-vWP)/rW,a3=max(a1,a2); float fa=min(min(a3.x,a3.y),a3.z); rW=normalize(vWP+rW*max(fa,.01)-uProbe);` : ''}
        vec3 rad=textureCubeUV(envMap,envMapRotation*rW,material.roughness).rgb*envMapIntensity;
        ${lit === 'v' ? `float oc=clamp(dot(vLight,vec3(.3333))*${occ.toFixed(2)},${floorOcc.toFixed(2)},1.);` : lit === 'map' ? `float oc=clamp(dot(lightMapTexel.rgb*${S.toFixed(1)},vec3(.3333))*${occ.toFixed(2)},${floorOcc.toFixed(2)},1.);` : 'float oc=1.;'}
        radiance += rad*oc;`);
      if (lit === 'v') maps = maps.replace('#if defined( RE_IndirectDiffuse )', `#if defined( RE_IndirectDiffuse )\nirradiance += vLight*${PI.toFixed(5)};`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWP; uniform vec3 uProbe,uBMin,uBMax;${lit === 'v' ? ' varying vec3 vLight;' : ''}`).replace('#include <lights_fragment_maps>', maps);
    };
    m.customProgramCacheKey = () => `b${lit}${box}${occ}${floorOcc}${hemi}`; return m;
  }
  /* Glass without the heavy trick: nothing but what it mirrors, stronger at the edges. */
  function glass({ tint = 0xffffff, body = .03, rough = .03, edge = .55, k = 1 } = {}) {
    const m = std({ color: tint, roughness: rough, metalness: 0, transparent: true, opacity: 1, depthWrite: false, side: THREE.DoubleSide });
    m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendEquation = THREE.AddEquation;
    baked(m); const inner = m.onBeforeCompile;
    m.onBeforeCompile = sh => {
      inner(sh);
      sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `
        float ndv=abs(dot(normalize(vViewPosition),normal)); float fr=pow(1.-ndv,3.);
        vec3 spec=reflectedLight.indirectSpecular*${k.toFixed(2)}*(1.+5.*fr);
        float al=clamp(${body.toFixed(3)}+${edge.toFixed(3)}*fr,0.,.95);
        gl_FragColor=vec4(spec+diffuseColor.rgb*reflectedLight.indirectDiffuse*al*.55,al);`).replace('#include <premultiplied_alpha_fragment>', '');
    };
    m.customProgramCacheKey = () => `g${body}${edge}${k}`; return m;
  }
  const T = (n, rep, srgb = true) => { const t = tex[n]; if (!t) return null; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = opt.aniso || 4; return t; };
  const lm = n => { const t = tex['lm' + n]; t.colorSpace = THREE.SRGBColorSpace; t.channel = 1; t.flipY = false; return t; };
  const LM = { A: lm('A'), F: lm('F') };
  const D = {
    floor: { map: 'floor', nor: 'floor_n', ns: .5, r: .30, e: 1 }, ceil: { c: 0xf1eee6, r: .95, e: 0 }, plaster: { map: 'plaster', r: .95, e: .2 }, plaster2: { c: 0xf3efe6, r: .9, e: .2 },
    tile: { map: 'tile', nor: 'tile_n', ns: .55, r: .16, e: 1 }, oak: { map: 'oak', nor: 'oak_n', ns: .8, r: .42, e: .9 }, oakd: { map: 'oak', c: 0x9a7a5c, r: .6, e: .4 }, black: { c: 0x1d1e20, r: .38, e: 1 },
    stone: { map: 'stone', r: .27, e: 1 }, slate: { c: 0x22302b, r: .8, e: .4 }, brass: { c: 0xd8ab58, r: .2, metal: 1, e: 1.15 }, steel: { c: 0xc4c8cb, r: .28, metal: 1, e: 1.1 }, enamel: { c: 0xdedace, r: .3, e: 1 },
    cream: { c: 0xf4ecda, r: .5, e: .7 }, paper: { c: 0xf7f3e9, r: .85, e: .3 }, chalky: { c: 0xf2efe6, r: .9, e: .2 }, safe: { c: 0x1c2b27, r: .3, e: 1 }, safe2: { c: 0x24372f, r: .3, e: 1 }, land: { c: 0xbfa77c, r: .9, e: .2 },
    liqa: { c: 0xe8662c, r: .08, e: 1 }, liqb: { c: 0x2c78ad, r: .08, e: 1 }, liqc: { c: 0xd9a21c, r: .08, e: 1 }, liqd: { c: 0xcbd6d4, r: .08, e: 1 }, moss: { c: 0x556f42, r: .9, e: .2 }, seed: { c: 0x8a5a30, r: .85, e: .3 },
    sand: { c: 0xd3b98a, r: .9, e: .2 }, bone: { c: 0xe6dcc4, r: .7, e: .4 }, oxide: { c: 0xa8452b, r: .6, e: .5 }, glass2: { c: 0xdfe9ea, r: .05, e: 1.2 }, glass3: { c: 0xcfdfe2, r: .06, e: 1.6 },
    bka: { c: 0x6d2a22, r: .6, e: .5 }, bkb: { c: 0x1f3a4d, r: .6, e: .5 }, bkc: { c: 0x8a7a55, r: .6, e: .5 }, bkd: { c: 0x2f4636, r: .6, e: .5 }, bke: { c: 0xc9bfa8, r: .6, e: .5 },
  };
  const cache = {}, meshes = {};
  function mat(g, m) {
    const key = g + m; if (cache[key]) return cache[key];
    let r;
    if (g === 'G') r = m === 'glasst' ? glass({ body: .015, edge: .2, k: .07 }) : m === 'amber' ? glass({ tint: 0x6b2c08, body: .72, edge: .2, k: .8 }) : glass({ body: .02, edge: .3, k: .26 });
    else if (g === 'W') { r = std({ color: 0x3f7f92, roughness: .04, metalness: 0, transparent: true, opacity: .82 }); baked(r); }
    else if (g === 'E') r = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, .87, .68).multiplyScalar(5) });
    else {
      const d = D[m], o = { color: d.c ?? 0xffffff, roughness: d.r, metalness: d.metal || 0, envMapIntensity: d.e };
      if (d.map) o.map = T(d.map); if (d.nor && !opt.light) { o.normalMap = T(d.nor, 1, false); o.normalScale = new THREE.Vector2(d.ns, d.ns); }
      if (g === 'A' || g === 'F') { o.lightMap = LM[g]; o.lightMapIntensity = S * PI; r = baked(std(o), { lit: 'map', occ: d.metal ? 3.2 : 2.2 }); }
      else r = baked(std(o), { lit: 'v', occ: d.metal ? 3.2 : 2.2 });
    }
    return cache[key] = r;
  }
  for (const e of meta.meshes) {
    const g = new THREE.BufferGeometry(), at = (Ty, o, n, k, norm) => new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Ty(bin, o, e.n * k), k), n, 0, norm);
    g.setAttribute('position', at(Uint16Array, e.pos, 3, 4, true)); g.setAttribute('normal', at(Int8Array, e.nor, 3, 4, true));
    // texture co-ordinates back to metres
    const q = new Uint16Array(bin, e.uv, e.n * 2), u = new Float32Array(e.n * 2); for (let i = 0; i < u.length; i++) u[i] = q[i] / 65535 * e.ur; g.setAttribute('uv', new THREE.BufferAttribute(u, 2));
    if (e.uv1 !== undefined) g.setAttribute('uv1', new THREE.BufferAttribute(new Uint16Array(bin, e.uv1, e.n * 2), 2, true));
    if (e.light !== undefined) g.setAttribute('light', at(Uint8Array, e.light, 3, 4, true));
    g.setIndex(new THREE.BufferAttribute(new (e.i32 ? Uint32Array : Uint16Array)(bin, e.idx, e.ic), 1));
    g.boundingBox = new THREE.Box3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(1, 1, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(.5, .5, .5), .87);
    const o = new THREE.Mesh(g, mat(e.g, e.m)); o.position.fromArray(e.lo); o.scale.fromArray(e.s); o.name = e.g + '_' + e.m; o.matrixAutoUpdate = false; o.updateMatrix();
    if (e.g === 'G') o.renderOrder = 5; if (e.g === 'W') o.renderOrder = 2;
    scene.add(o); meshes[o.name] = o;
  }
  // sky behind the windows
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(240, 26), new THREE.ShaderMaterial({ depthWrite: false, vertexShader: 'varying vec2 v; void main(){v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 v; float h(float x){return fract(sin(x*127.1)*43758.5);} float n(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}
    void main(){ float y=v.y; vec3 c=mix(vec3(3.,2.6,2.05),vec3(1.5,2.0,2.9),smoothstep(.36,.9,y)); float t=.375+.03*n(v.x*88.)+.018*n(v.x*280.)+.008*n(v.x*840.); float t2=.345+.05*n(v.x*52.+5.)+.03*n(v.x*240.+3.);
      c=mix(c,vec3(1.35,1.45,1.6),smoothstep(t+.006,t-.006,y)*.75); c=mix(c,vec3(.75,.84,.95),smoothstep(t2+.008,t2-.008,y)*.8); c=mix(c,vec3(2.6,2.5,2.4),smoothstep(.30,.24,y));
      gl_FragColor=vec4(c,1.); #include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`.replace('#include <tonemapping', '\n#include <tonemapping') }));
  sky.position.set(0, 4.2, -16); scene.add(sky);
  // light coming in: soft sheets along the sun's direction, and slow dust
  const rayM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { k: { value: opt.rays ?? .05 } }, vertexShader: 'varying vec2 v; void main(){v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v; uniform float k; void main(){ float a=smoothstep(0.,.12,v.x)*smoothstep(1.,.88,v.x)*pow(1.-v.y,1.4)*smoothstep(0.,.05,v.y); gl_FragColor=vec4(vec3(1.,.86,.66)*k*a,1.); }' });
  const rays = new THREE.Group(); scene.add(rays);
  const dir = [.42, -.56, 1]; // to y-up: x, y, z
  for (const x of meta.win) for (const z of [1.5, 2.2, 2.9, 3.5]) {
    const g = new THREE.BufferGeometry(), L = z / .56, w = z > 3 ? .7 : .95;
    g.setAttribute('position', new THREE.Float32BufferAttribute([x - w, z, -4.5, x + w, z, -4.5, x + w + dir[0] * L, z + dir[1] * L, -4.5 + L, x - w + dir[0] * L, z + dir[1] * L, -4.5 + L], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const m = new THREE.Mesh(g, rayM); m.renderOrder = 8; rays.add(m);
  }
  const N = 260, dp = new Float32Array(N * 3); for (let i = 0; i < N; i++) { dp[i * 3] = Math.random() * 15 - 7.5; dp[i * 3 + 1] = Math.random() * 3 + .3; dp[i * 3 + 2] = Math.random() * 6 - 4.3; }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dm = new THREE.PointsMaterial({ color: 0xffe2b8, size: .009, transparent: true, opacity: .4, depthWrite: false }); dm.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <logdepthbuf_vertex>', 'gl_PointSize=min(gl_PointSize,5.);\n#include <logdepthbuf_vertex>'); sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a*=smoothstep(.5,.1,length(gl_PointCoord-.5));'); };
  const dust = new THREE.Points(dg, dm); scene.add(dust);
  return { scene, meshes, mat, baked, glass, std, rays, dust, uProbe };
}
/** The round picture of the room (stored as a fourth root so that eight bits are enough) back to real light. */
export function envTexture(THREE, px) {
  const n = px.w * px.h, d = new Float32Array(n * 4); for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) { const v = px.data[i * 4 + c] / 255; d[i * 4 + c] = v * v * v * v * 16; } d[i * 4 + 3] = 1; }
  // Blender looks along +x at the middle of the picture; three.js looks along -x... turned in lab.js
  const half = new Uint16Array(n * 4); for (let i = 0; i < n * 4; i++) half[i] = THREE.DataUtils.toHalfFloat(d[i]);
  const t = new THREE.DataTexture(half, px.w, px.h, THREE.RGBAFormat, THREE.HalfFloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.colorSpace = THREE.LinearSRGBColorSpace; t.flipY = true; t.needsUpdate = true; return t;
}
