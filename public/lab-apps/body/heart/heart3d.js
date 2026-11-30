// AI Broadsheet · Body Lab · 3D heart stage (three.js)
// Meshy shell (outside) + code-built interior: stencil-capped cut, chambers, valves, flow, conduction.
import * as THREE from 'three';
import {GLTFLoader} from './lib/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from './lib/jsm/libs/meshopt_decoder.module.js';

export async function createHeart3D({width=1600,height=1000,url='heart.glb'}={}){
  const renderer=new THREE.WebGLRenderer({antialias:true,stencil:true,preserveDrawingBuffer:true,alpha:false});
  renderer.setSize(width,height,false);renderer.setPixelRatio(1);renderer.localClippingEnabled=true;
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  renderer.setClearColor(0x000000,1);
  const scene=new THREE.Scene();
  const cam=new THREE.PerspectiveCamera(28,width/height,0.05,50);
  scene.add(new THREE.HemisphereLight(0xfff1e0,0x1a1418,1.1));
  const key=new THREE.DirectionalLight(0xffffff,2.4);key.position.set(2.5,3,4);scene.add(key);
  const rim=new THREE.DirectionalLight(0xd7b54a,1.4);rim.position.set(-3,1.5,-2);scene.add(rim);
  const fill=new THREE.PointLight(0xffd0c0,6,6);fill.position.set(0,0.2,2.2);scene.add(fill);

  const gltf=await new Promise(async(res,rej)=>{const l=new GLTFLoader();l.setMeshoptDecoder(MeshoptDecoder);
    if(url.endsWith('.js')){const b64=(await import(url)).default;const bin=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));l.parse(bin.buffer,'',res,rej);} else l.load(url,res,undefined,rej);});
  const shell=gltf.scene.children.find(o=>o.isMesh)||gltf.scene.getObjectByProperty('isMesh',true);
  const clip=new THREE.Plane(new THREE.Vector3(0,0,-1),10);      // keep z < constant
  const heart=new THREE.Group();scene.add(heart);
  const geo=shell.geometry;geo.computeBoundingBox();
  // Meshy shells can be double-skinned: keep only the outermost connected surface (by position, ignoring UV seams)
  {const pos=geo.attributes.position,idx=geo.index.array,n=pos.count,key=new Map(),id=new Int32Array(n);
   for(let i=0;i<n;i++){const k=Math.round(pos.getX(i)*2000)+','+Math.round(pos.getY(i)*2000)+','+Math.round(pos.getZ(i)*2000);let v=key.get(k);if(v===undefined){v=key.size;key.set(k,v);}id[i]=v;}
   const par=new Int32Array(key.size);for(let i=0;i<par.length;i++)par[i]=i;const f=x=>{while(par[x]!==x){par[x]=par[par[x]];x=par[x];}return x;};
   for(let t=0;t<idx.length;t+=3){const a=f(id[idx[t]]),b=f(id[idx[t+1]]),c=f(id[idx[t+2]]);par[b]=a;par[f(c)]=a;}
   const cnt=new Map();for(let t=0;t<idx.length;t+=3){const r=f(id[idx[t]]);cnt.set(r,(cnt.get(r)||0)+1);}
   // choose the component with the largest bounding extent
   const ext=new Map();for(let i=0;i<n;i++){const r=f(id[i]);let e=ext.get(r);if(!e){e=[1e9,-1e9,1e9,-1e9];ext.set(r,e);}const x=pos.getX(i),y=pos.getY(i);e[0]=Math.min(e[0],x);e[1]=Math.max(e[1],x);e[2]=Math.min(e[2],y);e[3]=Math.max(e[3],y);}
   let best=null,bv=-1;ext.forEach((e,r)=>{const v=(e[1]-e[0])*(e[3]-e[2]);if(v>bv){bv=v;best=r;}});
   const keep=[];for(let t=0;t<idx.length;t+=3){if(f(id[idx[t]])===best)keep.push(idx[t],idx[t+1],idx[t+2]);}
   console.log('components',cnt.size,'kept tris',keep.length/3,'of',idx.length/3);window.__comp=[cnt.size,keep.length/3,idx.length/3];
   geo.setIndex(keep);}
  const baseMat=shell.material;baseMat.clippingPlanes=[clip];baseMat.side=THREE.FrontSide;
  // beat deformation injected into the shell material
  const U={uBeat:{value:0},uAtr:{value:0}};
  const beatChunk=`
    float wv=smoothstep(0.25,-0.6,transformed.y);           // ventricles (lower) squeeze in systole
    float wa=smoothstep(-0.05,0.35,transformed.y)*(1.0-smoothstep(0.45,0.7,transformed.y)); // atria band
    vec2 rad=transformed.xz-vec2(0.05,-0.02);
    transformed.xz-=rad*(uBeat*0.075*wv+uAtr*0.05*wa);
    transformed.y+=uBeat*0.045*wv;`;
  function inject(m){m.onBeforeCompile=s=>{s.uniforms.uBeat=U.uBeat;s.uniforms.uAtr=U.uAtr;s.vertexShader='uniform float uBeat;uniform float uAtr;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+beatChunk);};}
  inject(baseMat);
  const outer=new THREE.Mesh(geo,baseMat);heart.add(outer);
  // stencil: mark pixels where the first visible surface is a back face (we are looking into the cut)
  const stBack=new THREE.MeshBasicMaterial({side:THREE.BackSide,clippingPlanes:[clip],colorWrite:false,depthWrite:false,depthTest:true,depthFunc:THREE.LessEqualDepth,stencilWrite:true,stencilRef:1,stencilFunc:THREE.AlwaysStencilFunc,stencilZPass:THREE.ReplaceStencilOp,stencilZFail:THREE.KeepStencilOp,stencilFail:THREE.KeepStencilOp});
  inject(stBack);
  const sb=new THREE.Mesh(geo,stBack);sb.renderOrder=1;heart.add(sb);const sf=sb;
  // chambers (negative volumes): [name, centre, radii, rotZ]
  const CH={
    lv:{c:[0.20,-0.33,-0.02],r:[0.17,0.36,0.17],rz:0.30,col:0x7a0d12},
    rv:{c:[-0.23,-0.26,0.06],r:[0.16,0.30,0.14],rz:-0.15,col:0x4a1426},
    ra:{c:[-0.38,0.14,0.00],r:[0.15,0.16,0.14],rz:0,col:0x3a1830},
    la:{c:[0.17,0.17,-0.10],r:[0.17,0.11,0.13],rz:0.1,col:0x6a1016}};
  const chamberGroup=new THREE.Group();heart.add(chamberGroup);
  const sph=new THREE.SphereGeometry(1,64,40);
  const chamberMeshes={};
  Object.entries(CH).forEach(([k,v])=>{
    const g=new THREE.Group();g.position.set(...v.c);g.rotation.z=v.rz;chamberGroup.add(g);
    // stencil: chamber openings are cleared back to 0 (their inner wall is drawn instead)
    const a=new THREE.Mesh(sph,new THREE.MeshBasicMaterial({side:THREE.BackSide,clippingPlanes:[clip],colorWrite:false,depthWrite:false,depthTest:true,stencilWrite:true,stencilRef:0,stencilFunc:THREE.AlwaysStencilFunc,stencilZPass:THREE.ReplaceStencilOp}));a.scale.set(...v.r);a.renderOrder=2;g.add(a);
    // visible cavity wall: inside of the ellipsoid, clipped
    const wall=new THREE.Mesh(sph,new THREE.MeshStandardMaterial({color:v.col,roughness:0.35,metalness:0.05,side:THREE.BackSide,clippingPlanes:[clip],emissive:0x120002}));
    wall.scale.set(...v.r);wall.renderOrder=4;g.add(wall);
    chamberMeshes[k]={g,wall,v};
  });
  // cap: full-screen plane at the clip, drawn where stencil != 0
  const capMat=new THREE.MeshStandardMaterial({color:0xa3242a,roughness:0.42,metalness:0,stencilWrite:true,stencilRef:1,stencilFunc:THREE.EqualStencilFunc,stencilFail:THREE.KeepStencilOp,stencilZFail:THREE.KeepStencilOp,stencilZPass:THREE.KeepStencilOp});
  // subtle muscle-fibre texture for the cap
  {const cv=document.createElement('canvas');cv.width=cv.height=512;const c=cv.getContext('2d');c.fillStyle='#7c171c';c.fillRect(0,0,512,512);for(let i=0;i<3200;i++){const x=Math.random()*512,y=Math.random()*512,a=Math.random()*0.5-0.25;c.strokeStyle=`rgba(${110+Math.random()*90|0},${18+Math.random()*26|0},${26+Math.random()*26|0},.42)`;c.lineWidth=0.8+Math.random()*1.8;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+14,y+Math.sin(a)*10,x+Math.cos(a)*34,y+Math.sin(a)*34);c.stroke();}for(let i=0;i<160;i++){const x=Math.random()*512,y=Math.random()*512,r=4+Math.random()*14;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(60,8,12,.35)');g.addColorStop(1,'rgba(60,8,12,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);}
   const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(3,3);capMat.map=tx;capMat.color.set(0xffffff);}
  const cap=new THREE.Mesh(new THREE.PlaneGeometry(4,4),capMat);cap.renderOrder=3;cap.onAfterRender=r=>r.clearStencil();scene.add(cap);

  // valves: rings + two/three leaflets that swing open
  const valves={};
  function makeValve(name,pos,normal,rad,col,n){
    const g=new THREE.Group();g.position.set(...pos);g.lookAt(new THREE.Vector3(...pos).add(new THREE.Vector3(...normal)));chamberGroup.add(g);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(rad,rad*0.16,12,40),new THREE.MeshStandardMaterial({color:0xf1e3c8,roughness:0.4,clippingPlanes:[clip]}));g.add(ring);
    const leaves=[];for(let i=0;i<n;i++){const piv=new THREE.Group();piv.rotation.z=i/n*Math.PI*2;g.add(piv);const hinge=new THREE.Group();hinge.position.y=rad;piv.add(hinge);
      const shape=new THREE.Shape();shape.moveTo(-rad*Math.sin(Math.PI/n),0);shape.quadraticCurveTo(0,-rad*1.25,rad*Math.sin(Math.PI/n),0);shape.lineTo(-rad*Math.sin(Math.PI/n),0);
      const leaf=new THREE.Mesh(new THREE.ShapeGeometry(shape,12),new THREE.MeshStandardMaterial({color:col,roughness:0.5,side:THREE.DoubleSide,transparent:true,opacity:0.92,clippingPlanes:[clip]}));hinge.add(leaf);leaves.push(hinge);}
    valves[name]={g,leaves,open:0};
  }
  makeValve('tricuspid',[-0.27,-0.02,0.04],[0.2,-1,0],0.085,0xf3d9c7,3);
  makeValve('mitral',[0.17,0.02,-0.06],[0.1,-1,0.1],0.085,0xf3d9c7,2);
  makeValve('aortic',[0.02,0.16,-0.02],[0,1,0.15],0.065,0xf6e6d2,3);
  makeValve('pulmonary',[-0.08,0.22,0.10],[0.25,1,0.3],0.06,0xf6e6d2,3);

  // chordae: thin lines from mitral/tricuspid to papillary points
  const chordMat=new THREE.LineBasicMaterial({color:0xf6ead8,transparent:true,opacity:0.85,clippingPlanes:[clip]});
  [[[0.17,-0.02,-0.06],[0.24,-0.42,-0.02]],[[0.12,-0.02,-0.05],[0.12,-0.45,0.0]],[[-0.27,-0.05,0.04],[-0.22,-0.38,0.06]],[[-0.32,-0.05,0.03],[-0.30,-0.34,0.05]]].forEach(([a,b])=>{for(let i=0;i<5;i++){const s=new THREE.Vector3(...a).add(new THREE.Vector3((i-2)*0.018,0,0));const g=new THREE.BufferGeometry().setFromPoints([s,new THREE.Vector3(...b)]);chamberGroup.add(new THREE.Line(g,chordMat));}});

  // blood particles (instanced) moving along paths, visible only past the cut
  const PATHS={
    right:[[-0.45,0.55,0.0],[-0.42,0.30,0.0],[-0.38,0.12,0.0],[-0.27,-0.02,0.04],[-0.24,-0.30,0.07],[-0.16,-0.48,0.08],[-0.10,-0.20,0.10],[-0.08,0.22,0.10],[0.0,0.45,0.12]],
    left:[[0.42,0.22,-0.15],[0.25,0.18,-0.10],[0.17,0.02,-0.06],[0.20,-0.35,-0.02],[0.20,-0.62,-0.0],[0.08,-0.30,-0.02],[0.02,0.16,-0.02],[0.0,0.45,-0.02],[0.02,0.75,0.0]]};
  const curves={right:new THREE.CatmullRomCurve3(PATHS.right.map(p=>new THREE.Vector3(...p))),left:new THREE.CatmullRomCurve3(PATHS.left.map(p=>new THREE.Vector3(...p)))};
  const NP=80;const pGeo=new THREE.SphereGeometry(0.018,10,8);
  const pMatR=new THREE.MeshBasicMaterial({color:0x6fb7ff,clippingPlanes:[clip],transparent:true,opacity:0.95});
  const pMatL=new THREE.MeshBasicMaterial({color:0xff5a4f,clippingPlanes:[clip],transparent:true,opacity:0.95});
  const parts={right:new THREE.InstancedMesh(pGeo,pMatR,NP),left:new THREE.InstancedMesh(pGeo,pMatL,NP)};
  const ps={right:[],left:[]};Object.keys(parts).forEach(k=>{parts[k].renderOrder=5;chamberGroup.add(parts[k]);for(let i=0;i<NP;i++)ps[k].push({s:Math.random(),j:new THREE.Vector3((Math.random()-.5)*.08,(Math.random()-.5)*.08,(Math.random()-.5)*.04)});});

  // conduction path (glowing tube segments on the cap side)
  const COND=[[[-0.36,0.34,0.06],[-0.38,0.14,0.08],0,.06],[[-0.36,0.34,0.06],[0.0,0.30,0.0],0,.04],[[0.0,0.30,0.0],[0.20,0.20,-0.05],.04,.08],[[-0.38,0.14,0.08],[-0.06,0.0,0.04],.04,.08],[[-0.06,0.0,0.04],[-0.06,0.0,0.04],.08,.16],[[-0.06,0.0,0.04],[-0.02,-0.10,0.04],.16,.175],[[-0.02,-0.10,0.04],[-0.08,-0.50,0.06],.175,.19],[[-0.02,-0.10,0.04],[0.10,-0.50,0.02],.175,.19],[[-0.08,-0.50,0.06],[0.02,-0.74,0.04],.19,.205],[[0.10,-0.50,0.02],[0.10,-0.74,0.02],.19,.205],[[0.02,-0.74,0.04],[-0.40,-0.30,0.08],.205,.235],[[0.10,-0.74,0.02],[0.40,-0.25,-0.02],.205,.235]];
  const condGroup=new THREE.Group();chamberGroup.add(condGroup);
  const condMat=new THREE.MeshBasicMaterial({color:0xd7b54a,transparent:true,opacity:0.25,depthTest:false});
  const condSegs=COND.map(([a,b,t0,t1])=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b);const len=Math.max(0.001,A.distanceTo(B));const m=new THREE.Mesh(new THREE.CylinderGeometry(0.008,0.008,len,8),condMat.clone());m.position.copy(A).add(B).multiplyScalar(0.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize());m.renderOrder=9;condGroup.add(m);
    const spark=new THREE.Mesh(new THREE.SphereGeometry(0.03,16,12),new THREE.MeshBasicMaterial({color:0xfff1b0,transparent:true,opacity:0,depthTest:false}));spark.renderOrder=10;condGroup.add(spark);return {A,B,t0,t1,m,spark};});
  const nodes=[[-0.36,0.34,0.06],[-0.06,0.0,0.04]].map(p=>{const m=new THREE.Mesh(new THREE.SphereGeometry(0.03,16,12),new THREE.MeshBasicMaterial({color:0xd7b54a,depthTest:false}));m.position.set(...p);m.renderOrder=11;condGroup.add(m);return m;});

  // state & API
  const st={az:0,el:0.08,dist:4.1,cut:0,cutTarget:0,showFlow:true,showCond:true,condStrong:false,beat:0,atr:0,avOpen:1,slOpen:0,t:0,phaseT:0,rr:0.86};
  const tmpM=new THREE.Matrix4(),tmpV=new THREE.Vector3();
  function stepParticles(dt){
    Object.entries(ps).forEach(([k,arr])=>{const inl=0.5;arr.forEach((p,i)=>{
      if(p.s<inl){if(st.avOpen>0.5)p.s+=dt*(0.18+0.5*st.atr)*(0.86/st.rr);}else{if(st.slOpen>0.5)p.s+=dt*1.3*(0.86/st.rr);}
      if(p.s>=1)p.s=Math.random()*0.1;
      curves[k].getPointAt(Math.min(0.999,p.s),tmpV).add(p.j);tmpM.makeTranslation(tmpV.x,tmpV.y,tmpV.z);parts[k].setMatrixAt(i,tmpM);});parts[k].instanceMatrix.needsUpdate=true;});
  }
  function update(dt,cyc){ // cyc: {t (s into beat), RR, qtEnd, vSys, eject, aSys, avOpen, slOpen}
    st.t+=dt;st.rr=cyc.RR;
    st.cut+= (st.cutTarget-st.cut)*Math.min(1,dt*4);
    const k=cyc.vSys?Math.sin(Math.PI*Math.min(1,Math.max(0,(cyc.t-0.18)/(cyc.qtEnd-0.16)))):0;
    U.uBeat.value=k;U.uAtr.value=cyc.aSys?Math.sin(Math.PI*(cyc.t-0.04)/0.12):0;
    st.atr=U.uAtr.value;st.avOpen=cyc.avOpen?1:0;st.slOpen=cyc.slOpen?1:0;
    // chambers shrink with their phase
    const vs=1-0.16*k, as=1-0.12*U.uAtr.value;
    ['lv','rv'].forEach(n=>{const c=chamberMeshes[n];c.g.scale.set(vs,vs*0.94+0.06,vs);});['la','ra'].forEach(n=>{chamberMeshes[n].g.scale.setScalar(as);});
    // valves
    Object.entries(valves).forEach(([n,v])=>{const target=(n==='tricuspid'||n==='mitral')?st.avOpen:st.slOpen;v.open+=(target-v.open)*Math.min(1,dt*14);v.leaves.forEach(h=>{h.rotation.x=-v.open*1.15;});});
    stepParticles(dt);
    parts.right.visible=parts.left.visible=st.showFlow&&st.cut>0.05;
    // conduction
    condGroup.visible=st.showCond&&st.cut>0.05;const tt=cyc.t;
    condSegs.forEach(s=>{const on=tt>=s.t0&&tt<=s.t1+0.05;const kk=Math.min(1,Math.max(0,(tt-s.t0)/((s.t1-s.t0)||1)));s.m.material.opacity=(st.condStrong?0.45:0.22)+(on?0.5:0);s.spark.material.opacity=on?(tt>s.t1?1-(tt-s.t1)/0.05:1):0;s.spark.position.lerpVectors(s.A,s.B,kk);s.spark.scale.setScalar(st.condStrong?1.4:1);});
    // clip plane: cut 0 = closed (plane far in front), 1 = halfway
    const zc=0.62-st.cut*0.66;clip.constant=zc;
    cap.position.set(0,0,zc);cap.visible=st.cut>0.02;
  }
  function render(){
    cam.position.set(Math.sin(st.az)*Math.cos(st.el)*st.dist,Math.sin(st.el)*st.dist+0.02,Math.cos(st.az)*Math.cos(st.el)*st.dist);cam.lookAt(0,-0.02,0);
    renderer.render(scene,cam);return renderer.domElement;
  }
  function project(p){tmpV.set(...p);tmpV.project(cam);return [(tmpV.x*0.5+0.5),(-tmpV.y*0.5+0.5),tmpV.z];}
  function facing(p){const n=new THREE.Vector3(...p).normalize();const v=cam.position.clone().normalize();return n.dot(v);}
  return {renderer,canvas:renderer.domElement,st,update,render,project,facing,THREE,valves,chamberMeshes,scene,cap,chamberGroup,heart,outer,sb,sf};
}
