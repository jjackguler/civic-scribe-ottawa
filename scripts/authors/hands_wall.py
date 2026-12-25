exec(open('cave.py').read())
# "There are hands": one wall by firelight.
tall=Hh>W;nx,nz=900,900;LX,LZ=9.0,9.0;TW=TH=4000
rgb,bmp=rock_tex(TW,TH,41,(.72,.61,.47),.62)
g=np.random.default_rng(12);it=[];pts=[];t=0
while len(pts)<34 and t<9000:
    t+=1;cx,cy=g.uniform(.12,.88)*TW,g.uniform(.12,.86)*TH
    if all(np.hypot(cx-a,(cy-b)*.85)>430 for a,b in pts):pts.append((cx,cy))
pts+=[(p[0]+g.uniform(150,230)*g.choice([-1,1]),p[1]+g.uniform(-190,190)) for p in pts[::3]]
g.shuffle(pts)
for cx,cy in pts:it.append((cx,cy,g.uniform(265,330),g.normal(0,16),g.random()<.4,g.random()**2.2,g.uniform(.85,1.12)))
cov,hue=H.stencils(TW,TH,it,5);pig=np.array([.42,.085,.028])*(1-hue[...,None])+np.array([.06,.03,.022])*hue[...,None]
k=(cov*.95)[...,None];rgb=rgb*(1-k)+pig*k*(.7+.6*bmp[...,None])
m=mat_img(img(rgb,'r'),.9,img(bmp,'b','Non-Color'),.5)
x=np.linspace(-LX/2,LX/2,nx);z=np.linspace(-LZ/2,LZ/2,nz);X,Z=np.meshgrid(x,z)
D=(H.fbm((nz,nx),300,61,3)-.5)*1.2+(H.fbm((nz,nx),110,62,4)-.5)*.5+(H.fbm((nz,nx),30,63,4)-.5)*.16+(H.fbm((nz,nx),8,64,3)-.5)*.045
v=np.stack([X,-D,Z],-1).reshape(-1,3);a=np.arange(nx*nz).reshape(nz,nx);F=np.stack([a[:-1,:-1],a[:-1,1:],a[1:,1:],a[1:,:-1]],-1).reshape(-1,4)
u=(X/LX+.5);w_=(Z/LZ+.5);mesh('wall',v,F,m,uv=np.stack([u,w_],-1).reshape(-1,2))
light('POINT',(-1.2,-2.1,-1.2),260,(1,.60,.31),.10);light('POINT',(2.5,-2.3,1.3),120,(1,.58,.30),.12);light('AREA',(0,-5,4),10,(.5,.7,1),3,(math.radians(50),0,0))
cam((.35,-5.0,-.25),(0,0,.05),30 if not tall else 27,(0,-.03));S.view_settings.exposure=.35
S.render.filepath=out;bpy.ops.render.render(write_still=True)
