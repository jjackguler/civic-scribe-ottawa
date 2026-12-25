exec(open('cave.py').read())
# The first cave with no solitude in it: hands on the old wall, a crowd of hands behind the new way out.
tall=Hh>W
vv,F,fl=tunnel(R=3.3,L0=-5,L1=15,seed=5,amp=.62)
nu,nv=900,1100;TW,TH=4200,3000   # texture: x = angle, y = length
rgb,bmp=rock_tex(TW,TH,11,(.66,.58,.47),.60)
g=np.random.default_rng(8);items=[]
# right wall is u ~ pi/2, left wall 3pi/2. texture y runs from L0 (top row, after flip) ...
def at(u,y):return u/(2*np.pi)*TW,(y+5)/20*TH
def wall(uc,ys,n,seed):
    q=np.random.default_rng(seed);pts=[];t=0
    while len(pts)<n and t<4000:
        t+=1;u=uc+q.uniform(-.42,.50);y=q.uniform(*ys);cx,cy=at(u,y)
        if all(abs(cx-a)>205 or abs(cy-b)>165 for a,b in pts):pts.append((cx,cy))
    return pts
for side,uc,ys,n in(('L',3*np.pi/2,(-1.6,7.5),20),('R',np.pi/2,(-1.6,7.5),20)):
    for cx,cy in wall(uc,ys,n,3 if side=='L' else 14):
        rot=(90 if side=='L' else -90)+g.normal(0,13)
        items.append((cx,cy,g.uniform(185,235),rot,g.random()<.35,g.random()**2,g.uniform(.8,1.05)))
cov,hue=H.stencils(TW,TH,items,2);pig=np.array([.40,.085,.03])*(1-hue[...,None])+np.array([.07,.035,.025])*hue[...,None]
k=(cov*.93)[...,None];light_in=0
rgb=rgb*(1-k)+pig*k*(.75+.5*bmp[...,None])
im=img(rgb[::-1],'rock');bm=img(bmp[::-1],'bump','Non-Color')
U=np.linspace(0,1,nu+1);V=np.linspace(0,1,nv);uu,vvv=np.meshgrid(U,V)
m=mat_img(im,.92,bm,.30);o=mesh('cave',vv,F,m,uv=np.stack([uu,vvv],-1).reshape(-1,2))
# the end wall with a way out the shape of a phone
YE=10.4;hw,hh=1.10,2.28;zc=fl+hh+.10
def rr(hw,hh,r,n=24):
    p=[]
    for sx,sy,a0 in((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
        for t in np.radians(np.linspace(a0,a0+90,n)):p.append((sx*(hw-r)+r*np.cos(t),sy*(hh-r)+r*np.sin(t)))
    return p
P=rr(hw,hh,.30)
def even(P,n):
    a=np.array(P+[P[0]]);d=np.r_[0,np.cumsum(np.hypot(*np.diff(a,axis=0).T))];t=np.linspace(0,d[-1],n,endpoint=False);return list(zip(np.interp(t,d,a[:,0]),np.interp(t,d,a[:,1])))
P=even(P,420);N=len(P)
rings=[];M=60
for i in range(M+1):
    t=(i/M)**1.35;ring=[]
    for px,pz in P:
        a=math.atan2(pz,px);R0=5.2;q=np.array([px,pz])*(1-t)+np.array([math.cos(a),math.sin(a)])*R0*t;ring.append((q[0],YE,q[1]+zc))
    rings.append(ring)
q=np.random.default_rng(3);nx=H.fbm((400,400),70,77);nx2=H.fbm((400,400),14,78)
v=[];
for i,r in enumerate(rings):
    for x,y,z in r:
        a=int(np.clip((x+6)/12*399,0,399));b=int(np.clip((z+6)/12*399,0,399));t=i/M;k=t*t*(3-2*t);v.append((x,y-1.5*t**1.4-min(1,t*5)*((nx[b,a]-.5)*2.0*(.25+k)+(nx2[b,a]-.5)*.55),z))
for x,z in P:v.append((x,YE+.55,z+zc))
f=[(i*N+j,i*N+(j+1)%N,(i+1)*N+(j+1)%N,(i+1)*N+j) for i in range(M) for j in range(N)];b0=(M+1)*N
f+=[(j,b0+j,b0+(j+1)%N,(j+1)%N) for j in range(N)]
mesh('end',v,f,mat_col((.36,.29,.22)))
# the light: a crowd of hands against the glass
sw,sh=900,1870;d=np.ones((sh,sw,3),'f4')*np.array([.70,.86,1.0]);yy=np.linspace(1.0,.80,sh)[:,None,None];d=d*yy
q=np.random.default_rng(21);pos=[(q.uniform(0,sw),q.uniform(120,sh)) for _ in range(78)];pos.sort(key=lambda p:p[1])
for i,(cx,cy) in enumerate(pos):
    s,dd=H.place((sh,sw),cx,cy,q.uniform(150,235),q.normal(0,16),900+i,q.random()<.5);a=(1-np.clip(dd/.16+.35,0,1));n=int(1)
    near=q.uniform(.35,.92);col=np.array([.05,.19,.38]);d[s]=d[s]*(1-a[...,None]*near)+col*a[...,None]*near
    edge=np.exp(-np.abs(dd)/.03)*.10;d[s]+=edge[...,None]
e=emit(img(d,'glass'),s=4.7)
mesh('glass',[(-hw-.1,YE+.5,zc-hh-.1),(hw+.1,YE+.5,zc-hh-.1),(hw+.1,YE+.5,zc+hh+.1),(-hw-.1,YE+.5,zc+hh+.1)],[(0,1,2,3)],e,False,np.array([(0,0),(1,0),(1,1),(0,1)]))
person((-.26,7.4,fl+.10),1.74,mat_col((.03,.03,.035)),face=.10)
# fire light near us, cold light from the far end
light('POINT',(-1.9,-.9,fl+1.3),135,(1,.58,.29),.18);light('POINT',(2.0,.9,fl+1.2),95,(1,.56,.27),.15);light('POINT',(-1.9,4.6,fl+.8),40,(1,.54,.22),.15)
light('AREA',(0,YE-.2,zc),420,(.60,.82,1.0),1.5,(math.radians(-90),0,0))
if len(A)>5:fog((9,18,8),(0,4,0),.022,.55,(.9,.95,1))
if tall:cam((-.1,-4.3,fl+1.40),(-.2,8,fl+1.75),24,(0,-.05))
else:cam((.15,-3.9,fl+1.35),(-.35,8,fl+1.45),23,(0,-.085))
S.view_settings.exposure=.25
S.render.filepath=out;S.render.image_settings.file_format='PNG';bpy.ops.render.render(write_still=True)
