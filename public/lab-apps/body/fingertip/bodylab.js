/* AI Broadsheet · Body Lab engine (shared by every organ page)
   window.BodyLab(config) builds the page; ?film=1 or #film switches to a 1080x1920 film renderer. */
(function(){
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), lerp=(a,b,t)=>a+(b-a)*t, sm=t=>{t=clamp(t);return t*t*(3-2*t)}, eo=t=>{t=clamp(t);return 1-Math.pow(1-t,3)};
const SANS='"Schibsted Grotesk", Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const SERIF='"Bodoni Moda", "Didot", "Bodoni 72", Georgia, "DejaVu Serif", serif';
const MONO='ui-monospace, "SFMono-Regular", Menlo, Consolas, "DejaVu Sans Mono", monospace';
const K={ink:'#16181A',paper:'#EFE8DA',gold:'#D7B54A',red:'#D9412B',mute:'#9a978f',dim:'#5f5d58',line:'#2a2c2f',cyan:'#5fe3ff',mag:'#ff5fa8',lime:'#a6f26b',amber:'#ffb547'};
function hexA(h,a){const n=parseInt(h.slice(1),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`;}
function turbo(x){x=clamp(x);const r=34.61+x*(1172.33-x*(10793.56-x*(33300.12-x*(38394.49-x*14825.05))));const g=23.31+x*(557.33+x*(1225.33-x*(3574.96-x*(1073.77+x*707.56))));const b=27.2+x*(3211.1-x*(15327.97-x*(27814-x*(22569.18-x*6838.66))));return [clamp(r,0,255)|0,clamp(g,0,255)|0,clamp(b,0,255)|0];}
function txt(c,s,x,y,o={}){c.save();c.globalAlpha*=o.alpha??1;c.fillStyle=o.col||K.paper;c.textAlign=o.align||'left';c.textBaseline=o.base||'alphabetic';c.font=`${o.weight||500} ${o.size||16}px ${o.font||SANS}`;if(o.ls)c.letterSpacing=o.ls+'px';c.fillText(s,x,y);c.restore();}
function wrap(c,s,x,y,w,lh,o,max=9){c.save();c.font=`${o.weight||400} ${o.size||16}px ${o.font||SANS}`;if(o.ls)c.letterSpacing=o.ls+'px';const words=String(s).split(' ');let line='',n=0;for(const wd of words){const t=line?line+' '+wd:wd;if(c.measureText(t).width>w&&line){txt(c,line,x,y+n*lh,o);n++;line=wd;if(n>=max){line='';break;}}else line=t;}if(line)txt(c,line,x,y+n*lh,o),n++;c.restore();return n;}
function box(c,x,y,w,h,title,tag){c.save();c.fillStyle='rgba(22,24,26,.92)';c.strokeStyle='rgba(215,181,74,.28)';c.lineWidth=1.5;c.beginPath();c.roundRect(x,y,w,h,10);c.fill();c.stroke();c.restore();if(title)txt(c,title,x+18,y+32,{font:MONO,size:15,weight:600,col:K.gold,ls:1.4});if(tag)txt(c,tag,x+w-18,y+32,{font:MONO,size:12.5,col:K.dim,align:'right'});}
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
const U={clamp,lerp,sm,eo,txt,wrap,box,hexA,turbo,K,SANS,SERIF,MONO,mulberry};
window.BodyLabUtil=U;

const BASE_I18N={
 en:{lab:'BODY LAB',tagline:'SCIENCE, RENDERED BY AI',hint:'Click a glowing point · drag to pan · scroll to zoom',parts:'PARTS',controls:'CONTROLS',foot_ai:'Illustration: AI-generated (Google Gemini) and labelled as such. Simulations are simplified models based on the published values listed in the sources.',sources:'Sources',reset:'Reset view'},
 fr:{lab:'LABO DU CORPS',tagline:'LA SCIENCE, RENDUE PAR L’IA',hint:'Cliquez sur un point lumineux · glissez pour déplacer · molette pour zoomer',parts:'PARTIES',controls:'COMMANDES',foot_ai:'Illustration générée par IA (Google Gemini) et signalée comme telle. Les simulations sont des modèles simplifiés fondés sur les valeurs publiées citées dans les sources.',sources:'Sources',reset:'Réinitialiser'},
 tr:{lab:'BEDEN LABORATUVARI',tagline:'YAPAY ZEKÂ İLE BİLİM',hint:'Parlayan noktaya tıkla · sürükleyerek kaydır · tekerlekle yakınlaştır',parts:'PARÇALAR',controls:'KONTROLLER',foot_ai:'Görsel: yapay zekâ ile üretildi (Google Gemini) ve öyle etiketlendi. Simülasyonlar, kaynaklarda verilen yayımlanmış değerlere dayanan sadeleştirilmiş modellerdir.',sources:'Kaynaklar',reset:'Görünümü sıfırla'}
};

window.BodyLab=function(cfg){
  const qs=new URLSearchParams(location.search);
  let LANG=(qs.get('lang')||document.documentElement.lang||'en').slice(0,2); if(!['en','fr','tr'].includes(LANG))LANG='en';
  const FILM=qs.has('film')||location.hash==='#film';
  const L=k=>(cfg.i18n?.[LANG]?.[k])??BASE_I18N[LANG][k]??cfg.i18n?.en?.[k]??BASE_I18N.en[k]??k;
  const T=o=>o==null?'':(typeof o==='string'?o:(o[LANG]??o.en));
  const SW=1600,SH=1000;
  const plate=new Image(); plate.src=cfg.plate;
  const PA=cfg.aspect||4/3, PW=SW, PH=SW/PA;
  const S=cfg.state||{}; S.t=0;
  let MODE=cfg.modes[0].id, SEL=null, HOVER=null;
  let cam={...cfg.cams[MODE]}, user={z:1,dx:0,dy:0};
  const st=document.createElement('canvas');st.width=SW;st.height=SH;const sx=st.getContext('2d');
  const ins=document.createElement('canvas');ins.width=1600;ins.height=420;const ix=ins.getContext('2d');
  const mode=()=>cfg.modes.find(m=>m.id===MODE);
  function P(nx,ny){const z=cam.z*user.z;return [SW/2+(nx-cam.fx)*PW*z+user.dx, SH/2+(ny-cam.fy)*PH*z+user.dy];}
  function N(x,y){const z=cam.z*user.z;return [cam.fx+(x-user.dx-SW/2)/(PW*z), cam.fy+(y-user.dy-SH/2)/(PH*z)];}
  const ctxAPI={S,P,N,U,L,T,get LANG(){return LANG},get z(){return cam.z*user.z},SW,SH,PW,PH,plate,get SEL(){return SEL},select:id=>select(id),cfg};

  function drawPlate(c,alpha=1,xf){ if(!plate.naturalWidth)return; const [x0,y0]=P(0,0),z=cam.z*user.z; c.save();c.globalAlpha=alpha; if(xf)xf(c,x0,y0,PW*z,PH*z); c.drawImage(plate,x0,y0,PW*z,PH*z); c.restore(); }
  ctxAPI.drawPlate=drawPlate;
  let VS=1;
  function drawSpots(c,t,list,showAll=true){
    list.forEach((s,i)=>{const [x,y]=P(s.n[0],s.n[1]);const on=SEL===s.id,hv=HOVER===s.id;const pul=(t*1.2+i*.17)%1;const k=Math.max(1,.6/VS);
      c.save();c.strokeStyle=hexA(K.gold,.9*(1-pul));c.lineWidth=2*k;c.beginPath();c.arc(x,y,(7+pul*22)*k,0,7);c.stroke();
      c.fillStyle=on?K.gold:'#fff';c.beginPath();c.arc(x,y,(on||hv?8:6)*k,0,7);c.fill();c.strokeStyle='#000';c.lineWidth=1.5;c.stroke();
      const small=VS<.55; if(on||hv||(showAll&&!small)){const lab=T(s.t);const fs=small?Math.min(46,15/VS):(on?19:16);const up=y<SH*.5;const ly=up?y-fs-10:y+fs+22;
        c.font=`700 ${fs}px ${SANS}`;const w=c.measureText(lab).width;const lx=clamp(x-w/2,10,SW-w-10);c.globalAlpha=on||hv?1:.85;
        c.fillStyle='rgba(0,0,0,.66)';c.beginPath();c.roundRect(lx-8,ly-fs-4,w+16,fs+12,6);c.fill();c.fillStyle=on?K.gold:K.paper;c.fillText(lab,lx,ly);}
      c.restore();});
  }
  ctxAPI.drawSpots=drawSpots;

  function renderStage(t){
    const c=sx;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.fillStyle='#000';c.fillRect(0,0,SW,SH);
    const m=mode();
    if(m.drawStage) m.drawStage(c,ctxAPI,t); else { drawPlate(c); }
    if(m.spots) drawSpots(c,t,cfg.spots.filter(s=>s.mode===m.id||(!s.mode&&m.id===cfg.modes[0].id)),true);
    // mode chip
    const lab=T(m.label).toUpperCase();c.save();c.font=`600 17px ${MONO}`;c.letterSpacing='2px';const w=c.measureText(lab).width;c.fillStyle='rgba(0,0,0,.72)';c.beginPath();c.roundRect(16,18,w+26,38,19);c.fill();c.restore();txt(c,lab,29,43,{font:MONO,size:17,weight:600,col:K.gold,ls:2});
  }
  function renderInst(t){const c=ix;c.setTransform(1,0,0,1,0,0);c.fillStyle='#000';c.fillRect(0,0,1600,420);const m=mode();if(m.drawInst)m.drawInst(c,ctxAPI,t);else if(cfg.drawInst)cfg.drawInst(c,ctxAPI,t);}
  ctxAPI.renderStage=renderStage;ctxAPI.renderInst=renderInst;

  function setMode(id){MODE=id;SEL=null;user={z:1,dx:0,dy:0};const m=mode();m.enter&&m.enter(ctxAPI);if(!FILM)buildUI();}
  function select(id){SEL=id;if(!FILM){buildUI(false);}}
  ctxAPI.setMode=setMode;

  // ---------------- page UI ----------------
  let root;
  function info(){
    const m=mode();const s=cfg.spots.find(x=>x.id===SEL);
    if(s) return `<div class="bl-sub">${T(s.s)}</div><h2>${T(s.t)}</h2><p>${T(s.p)}</p>${T(s.f)?`<div class="bl-fact">${T(s.f)}</div>`:''}`;
    if(m.info){const o=m.info(ctxAPI);if(o)return o;}
    const i=m.intro; return i?`<div class="bl-sub">${T(i.s)}</div><h2>${T(i.t)}</h2><p>${T(i.p)}</p>${T(i.f)?`<div class="bl-fact">${T(i.f)}</div>`:''}`:'';
  }
  function buildUI(full=true){
    if(full){
      document.documentElement.lang=LANG;
      root.querySelector('.bl-brand small').textContent=`${L('lab')} · ${L('tagline')}`;
      root.querySelector('.bl-title').textContent=T(cfg.title);const hb=root.querySelector('[data-hub]');hb.textContent='← '+T({en:'All labs',fr:'Tous les labos',tr:'Tüm laboratuvarlar'});hb.href=(cfg.hub||(location.pathname.includes('/lab-apps/')?'/labs/body':'../index.html'))+(location.pathname.includes('/lab-apps/')?(LANG==='fr'?'?lang=fr':''):'?lang='+LANG);
      root.querySelectorAll('.bl-lang button').forEach(b=>b.classList.toggle('on',b.dataset.l===LANG));
      const tabs=root.querySelector('.bl-tabs');tabs.innerHTML='';
      cfg.modes.forEach(m=>{const b=document.createElement('button');b.textContent=T(m.label);b.className=m.id===MODE?'on':'';b.onclick=()=>setMode(m.id);tabs.appendChild(b);});
      root.querySelector('.bl-hint').textContent=T(mode().hint)||L('hint');
      const f=root.querySelector('.bl-foot');f.innerHTML=`<p>${L('foot_ai')}</p><p><b>${L('sources')}:</b> ${cfg.sources.map(s=>s.url?`<a href="${s.url}" target="_blank" rel="noopener">${T(s.t)}</a>`:T(s.t)).join(' · ')}</p>`;
      // controls
      const cp=root.querySelector('.bl-ctl');cp.innerHTML='';const m=mode();
      const spots=cfg.spots.filter(s=>s.mode===m.id||(!s.mode&&m.id===cfg.modes[0].id));
      if(m.spots&&spots.length){const h=document.createElement('h3');h.textContent=L('parts');cp.appendChild(h);const list=document.createElement('div');list.className='bl-list';spots.forEach(s=>{const b=document.createElement('button');b.textContent=T(s.t);b.dataset.id=s.id;b.onclick=()=>select(s.id);list.appendChild(b);});cp.appendChild(list);}
      if(m.controls){const h=document.createElement('h3');h.textContent=L('controls');cp.appendChild(h);
        m.controls.forEach(ct=>{
          if(ct.type==='slider'){const d=document.createElement('div');d.className='bl-sl';d.innerHTML=`<label><span>${T(ct.label)}</span><b data-v="${ct.key}"></b></label><input type="range" min="${ct.min}" max="${ct.max}" step="${ct.step}" value="${S[ct.key]}" data-k="${ct.key}">`;const inp=d.querySelector('input');inp.oninput=()=>{S[ct.key]=+inp.value;S.demo=0;ct.onChange&&ct.onChange(ctxAPI);};cp.appendChild(d);}
          else if(ct.type==='buttons'){const r=document.createElement('div');r.className='bl-row';ct.items.forEach(it=>{const b=document.createElement('button');b.className='bl-btn'+(it.ghost?' ghost':'');b.textContent=T(it.label);b.onclick=()=>{it.act(ctxAPI);syncControls();buildUI(false);};r.appendChild(b);});cp.appendChild(r);}
          else if(ct.type==='chips'){const r=document.createElement('div');r.className='bl-row';r.dataset.chips=ct.key;ct.items.forEach(it=>{const b=document.createElement('span');b.className='bl-chip';b.dataset.val=it.v;b.style.color=it.col||K.gold;b.innerHTML=(it.col?`<i style="background:${it.col}"></i>`:'')+T(it.label);b.onclick=()=>{if(ct.multi){S[ct.key][it.v]=!S[ct.key][it.v];}else{S[ct.key]=it.v;}ct.onChange&&ct.onChange(ctxAPI);syncControls();buildUI(false);};r.appendChild(b);});cp.appendChild(r);}
          else if(ct.type==='stats'){const g=document.createElement('div');g.className='bl-stats';ct.items.forEach(it=>{const d=document.createElement('div');d.className='bl-stat';d.innerHTML=`<div class="k">${T(it.label)}</div><div class="v" data-stat="${it.key}"></div>`;g.appendChild(d);});cp.appendChild(g);}
        });}
      syncControls();
    }
    root.querySelector('.bl-info').innerHTML=info();
    root.querySelectorAll('.bl-list button').forEach(b=>b.classList.toggle('on',b.dataset.id===SEL));
    root.querySelectorAll('[data-chips]').forEach(r=>{const key=r.dataset.chips;r.querySelectorAll('.bl-chip').forEach(ch=>{const v=ch.dataset.val;const on=typeof S[key]==='object'?!!S[key][v]:String(S[key])===v;ch.classList.toggle('on',on);});});
  }
  function syncControls(){const m=mode();if(!m.controls)return;m.controls.forEach(ct=>{if(ct.type==='slider'){const i=root.querySelector(`input[data-k="${ct.key}"]`);if(i&&document.activeElement!==i)i.value=S[ct.key];}});}
  function liveUI(){const m=mode();if(!m.controls)return;m.controls.forEach(ct=>{if(ct.type==='slider'){const b=root.querySelector(`[data-v="${ct.key}"]`);if(b)b.textContent=ct.fmt?ct.fmt(S[ct.key],ctxAPI):S[ct.key];}if(ct.type==='stats')ct.items.forEach(it=>{const e=root.querySelector(`[data-stat="${it.key}"]`);if(e)e.innerHTML=it.get(ctxAPI);});});if(S.demo)syncControls();}

  function mountPage(){
    root=document.createElement('div');root.className='bl';
    root.innerHTML=`<header class="bl-head"><div class="bl-brand"><span class="bl-mark">b</span><div><div class="bl-wm">AI Broadsheet</div><small></small></div></div><div class="bl-sp"></div><a class="bl-hub" data-hub href="../index.html"></a><div class="bl-lang"><button data-l="en">EN</button><button data-l="fr">FR</button><button data-l="tr">TR</button></div></header>
    <main class="bl-main"><section><h1 class="bl-title"></h1><div class="bl-tabs"></div><div class="bl-stage"></div><div class="bl-inst"></div></section><aside><div class="bl-card bl-info"></div><div class="bl-card bl-ctl"></div></aside></main><footer class="bl-foot"></footer>`;
    document.body.appendChild(root);
    if(qs.has('embed')){document.body.classList.add('bl-embed');
      const post=()=>{try{parent.postMessage({type:'bodylab-height',h:Math.ceil(document.documentElement.scrollHeight)},'*');}catch(e){}};
      try{new ResizeObserver(post).observe(document.body);}catch(e){} window.addEventListener('load',post); setTimeout(post,400);}
    const sw=root.querySelector('.bl-stage');sw.appendChild(st);const hint=document.createElement('div');hint.className='bl-hint';sw.appendChild(hint);
    root.querySelector('.bl-inst').appendChild(ins);
    root.querySelectorAll('.bl-lang button').forEach(b=>b.onclick=()=>{LANG=b.dataset.l;buildUI();});
    // pointer
    const toC=e=>{const r=st.getBoundingClientRect();return [(e.clientX-r.left)*SW/r.width,(e.clientY-r.top)*SH/r.height];};
    let drag=null;
    const hit=(x,y)=>{const m=mode();if(m.hit){const h=m.hit(ctxAPI,x,y);if(h)return h;}if(!m.spots)return null;for(const s of cfg.spots.filter(s=>s.mode===m.id||(!s.mode&&m.id===cfg.modes[0].id))){const [px,py]=P(s.n[0],s.n[1]);if(Math.hypot(px-x,py-y)<Math.max(22,14/VS))return s.id;}return null;};
    st.addEventListener('pointerdown',e=>{const [x,y]=toC(e);drag={x,y,lx:x,ly:y,dx:user.dx,dy:user.dy,moved:false};st.setPointerCapture(e.pointerId);});
    st.addEventListener('pointermove',e=>{const [x,y]=toC(e);S.mouse={x,y,in:true};if(drag&&cfg.drag){if(Math.hypot(x-drag.x,y-drag.y)>4)drag.moved=true;cfg.drag(ctxAPI,x-drag.lx,y-drag.ly);drag.lx=x;drag.ly=y;}else if(drag&&!mode().noPan){const mx=x-drag.x,my=y-drag.y;if(Math.hypot(mx,my)>4)drag.moved=true;if(drag.moved){user.dx=drag.dx+mx;user.dy=drag.dy+my;}}HOVER=hit(x,y);st.style.cursor=HOVER?'pointer':(mode().noPan?'crosshair':'grab');});
    st.addEventListener('pointerup',e=>{const [x,y]=toC(e);if(drag&&!drag.moved){const h=hit(x,y);if(h)select(h);else mode().click&&mode().click(ctxAPI,x,y);}drag=null;});
    st.addEventListener('pointerleave',()=>{S.mouse={in:false};HOVER=null;});
    st.addEventListener('wheel',e=>{if(cfg.wheel){e.preventDefault();cfg.wheel(ctxAPI,e.deltaY);return;}if(mode().noPan)return;e.preventDefault();const [x,y]=toC(e);const k=Math.exp(-e.deltaY*.0015);const nz=clamp(user.z*k,.7,3.2);const f=nz/user.z;user.dx=x-SW/2-(x-SW/2-user.dx)*f;user.dy=y-SH/2-(y-SH/2-user.dy)*f;user.z=nz;},{passive:false});
    buildUI();
    let last=performance.now();
    function loop(now){const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;step(dt);VS=st.getBoundingClientRect().width/SW||1;renderStage(S.t);renderInst(S.t);liveUI();requestAnimationFrame(loop);}
    requestAnimationFrame(loop);
  }
  function step(dt){S.t+=dt;const tg=cfg.cams[MODE]||cfg.cams.default;const k=clamp(dt*4);cam.z=lerp(cam.z,tg.z,k);cam.fx=lerp(cam.fx,tg.fx,k);cam.fy=lerp(cam.fy,tg.fy,k);cfg.update&&cfg.update(dt,ctxAPI);const m=mode();m.update&&m.update(dt,ctxAPI);}

  // ---------------- film (1080x1920) ----------------
  function mountFilm(){
    document.body.style.margin=0;document.body.style.background='#000';
    const fc=document.createElement('canvas');fc.width=1080;fc.height=1920;fc.style.cssText='height:100vh;display:block;margin:0 auto';document.body.appendChild(fc);const f=fc.getContext('2d');
    VS=0.45; const film=cfg.film; const DUR=film.duration||30;
    let applied=-1, ft=0;
    function apply(t){ // apply all events up to t
      film.events.forEach((ev,i)=>{if(ev.at<=t&&i>applied){applied=i;if(ev.mode&&ev.mode!==MODE){MODE=ev.mode;SEL=null;user={z:1,dx:0,dy:0};mode().enter&&mode().enter(ctxAPI);}if(ev.spot!==undefined)SEL=ev.spot;if(ev.set)Object.assign(S,ev.set);if(ev.cam)cfg.cams[MODE]={...cfg.cams[MODE],...ev.cam};if(ev.snap)cam={...cfg.cams[MODE]};ev.run&&ev.run(ctxAPI);}});
      (film.ramps||[]).forEach(r=>{if(t>=r.a&&t<=r.b+0.05){S[r.key]=lerp(r.from,r.to,sm((t-r.a)/(r.b-r.a)));}});
    }
    function frame(t){
      // advance sim to t with fixed steps
      const dt=1/30; while(ft<t-1e-6){apply(ft);step(dt);ft+=dt;}
      apply(t); renderStage(S.t); renderInst(S.t);
      f.setTransform(1,0,0,1,0,0);f.fillStyle=K.ink;f.fillRect(0,0,1080,1920);
      // top bar
      f.fillStyle=K.gold;f.beginPath();f.roundRect(56,42,50,50,6);f.fill();txt(f,'b',81,82,{font:SERIF,size:40,weight:700,col:K.ink,align:'center'});
      txt(f,'AI Broadsheet',122,80,{font:SERIF,size:36,weight:700,col:K.paper});
      txt(f,L('lab'),1024,64,{font:MONO,size:15,weight:600,col:K.gold,align:'right',ls:2});
      txt(f,L('tagline'),1024,88,{font:MONO,size:13,col:K.mute,align:'right',ls:1.5});
      f.fillStyle=K.line;f.fillRect(56,116,968,1);
      // headline
      const hs=film.heads.filter(h=>t>=h.a-.05&&t<=h.b+.05);
      hs.forEach(h=>{const out=1-sm((t-(h.b-.35))/.35),lt=t-h.a;
        txt(f,T(h.tag),58,170,{font:MONO,size:17,weight:600,col:K.gold,alpha:eo(lt/.4)*out,ls:2});
        let wi=0;(T(h.h)).forEach((line,li)=>{f.save();f.letterSpacing='-0.5px';let fs=66;f.font=`700 ${fs}px ${SERIF}`;while(f.measureText(line).width>968&&fs>40){fs-=2;f.font=`700 ${fs}px ${SERIF}`;}let x=56;const y=246+li*76;
          for(const w of line.split(' ')){const k=eo((lt-.15-wi*.07)/.4);wi++;f.globalAlpha=k*out;f.fillStyle=li===1?K.gold:K.paper;f.fillText(w,x,y+(1-k)*28);x+=f.measureText(w+' ').width;}f.restore();});
        wrap(f,T(h.sub),58,392,968,34,{size:27,col:'#cfc8b8',alpha:eo((lt-.9)/.6)*out},2);
      });
      // stage 1600x1000 -> 1080x675 at y 460
      f.drawImage(st,0,0,1600,1000,0,462,1080,675);
      f.drawImage(ins,0,0,1600,420,0,1150,1080,284);
      // caption under instruments
      const cap=film.caps&&film.caps.filter(c=>t>=c.a&&t<=c.b)[0];
      if(cap){const a=sm((t-cap.a)/.3)*(1-sm((t-(cap.b-.3))/.3));f.save();f.globalAlpha=a;f.fillStyle='rgba(215,181,74,.10)';f.strokeStyle='rgba(215,181,74,.5)';const nl=Math.min(4,Math.ceil(f.measureText?1:1));f.beginPath();f.roundRect(40,1460,1000,200,14);f.fill();f.stroke();f.restore();
        txt(f,T(cap.k),70,1506,{font:MONO,size:16,weight:600,col:K.gold,alpha:a,ls:2});wrap(f,T(cap.v),70,1556,940,44,{size:34,weight:600,col:K.paper,alpha:a},4);}
      // footer
      f.fillStyle=K.line;f.fillRect(40,1846,1000,4);f.fillStyle=K.gold;f.fillRect(40,1846,1000*clamp(t/DUR),4);
      wrap(f,`${L('sources')}: ${cfg.sources.map(s=>T(s.short||s.t)).join(' · ')}`,40,1876,1000,18,{font:MONO,size:13,col:K.dim},2);
      txt(f,T({en:'Illustration AI-generated · simulation simplified',fr:'Illustration générée par IA · simulation simplifiée',tr:'Görsel yapay zekâ ile üretildi · simülasyon sadeleştirildi'}),40,1914,{font:MONO,size:13,col:K.dim});
      // end card
      const ea=sm((t-(DUR-1.6))/.6);if(ea>0){f.save();f.globalAlpha=ea*.92;f.fillStyle=K.ink;f.fillRect(0,0,1080,1920);f.restore();
        f.save();f.globalAlpha=ea;f.fillStyle=K.gold;f.beginPath();f.roundRect(480,740,120,120,12);f.fill();f.restore();txt(f,'b',540,834,{font:SERIF,size:96,weight:700,col:K.ink,align:'center',alpha:ea});
        txt(f,'AI Broadsheet',540,950,{font:SERIF,size:64,weight:700,align:'center',alpha:ea});
        txt(f,T(film.end||{en:'AI news. Humans in charge.'}),540,1004,{size:28,col:K.gold,align:'center',alpha:ea});
        txt(f,'aibroadsheet.com/labs',540,1050,{font:MONO,size:22,col:K.mute,align:'center',alpha:ea});}
    }
    window.drawFrame=frame; window.filmDuration=DUR;
    window.plateReady=()=>new Promise(r=>{if(plate.complete&&plate.naturalWidth)r();else plate.onload=()=>r();});
    if(!qs.has('render')){let t0=performance.now();(function lp(n){const t=((n-t0)/1000)%DUR;if(t<ft){ft=0;applied=-1;Object.assign(S,cfg.state0?cfg.state0():{});}frame(t);requestAnimationFrame(lp);})(t0);}
  }
  if(cfg.init)cfg.init(ctxAPI);
  if(FILM){MODE=cfg.film.events[0].mode||MODE;cam={...cfg.cams[MODE]};mountFilm();} else mountPage();
  window.__lab=ctxAPI; ctxAPI.setLang=l=>{LANG=l;if(!FILM)buildUI();};
};
})();
