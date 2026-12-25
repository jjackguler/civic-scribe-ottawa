exec(open('cave.py').read())
# "Nobody locks that door": the way out is wide open, and the chair faces the other way.
tall=Hh>W
vv,F,fl=tunnel(R=3.3,L0=-5,L1=9,seed=9,amp=.62);nu,nv=900,1100
rgb,bmp=rock_tex(3600,3000,23,(.58,.50,.41),.56)
# taper the end into a mouth
v=vv.copy();t=np.clip((v[:,1]-5.2)/3.8,0,1)[:,None]**1.5;c=np.array([0.6,0,fl+1.5]);tgt=v.copy();tgt[:,0]=c[0]+(v[:,0]-c[0])*.52;tgt[:,2]=np.where(v[:,2]>fl+.25,fl+(v[:,2]-fl)*.66,v[:,2]);v=v*(1-t)+tgt*t;v[:,1]=vv[:,1]
U=np.linspace(0,1,nu+1);V=np.linspace(0,1,nv);uu,vvv=np.meshgrid(U,V)
mesh('cave',v,F,mat_img(img(rgb,'r'),.95,img(bmp,'b','Non-Color'),.4),uv=np.stack([uu,vvv],-1).reshape(-1,2))
# outside: hills in morning mist, a sky, a path nobody has used
sh,sw=700,1600;yy,xx=np.mgrid[0:sh,0:sw]/np.array([sh,sw])[:,None,None];h=1-yy
sky=np.array([1.0,.78,.50])*(np.exp(-((h-.30)/.22)**2))[...,None]+np.array([.62,.80,.94])*(1-np.exp(-((h-.30)/.30)**2))[...,None]
sun=np.exp(-(((xx-.56)*sw/sh)**2+(h-.40)**2)/.012);sky+=sun[...,None]*np.array([1,.9,.65])*1.3
for i,(b,am,col) in enumerate([(.33,.10,(.80,.68,.60)),(.27,.09,(.60,.58,.52)),(.20,.07,(.40,.46,.36)),(.11,.05,(.26,.35,.20))]):
    r=b+am*(H.fbm((4,sw),260-40*i,70+i,5)[0]-.5)*2;mk=np.clip((r[None]-h)*sh/2,0,1)[...,None];sky=sky*(1-mk)+np.array(col)*mk
S_=emit(img(sky,'sky'),s=2.3);Y=26;mesh('sky',[(-26,Y,fl-3),(26,Y,fl-3),(26,Y,fl+19.7),(-26,Y,fl+19.7)],[(0,1,2,3)],S_,False,np.array([(0,0),(1,0),(1,1),(0,1)]))
gr=mat_col((.16,.24,.08));gx=np.linspace(-22,22,200);gy=np.linspace(8.4,25.5,120);GX,GY=np.meshgrid(gx,gy);GZ=fl-.05+(H.fbm((120,200),30,90)-.5)*.7*np.clip((GY-8.4)/4,0,1);a=np.arange(24000).reshape(120,200)
mesh('grass',np.stack([GX,GY,GZ],-1).reshape(-1,3),np.stack([a[:-1,:-1],a[:-1,1:],a[1:,1:],a[1:,:-1]],-1).reshape(-1,4),gr)
def box(c,s,mat,r=.05,rot=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=c);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.rotation_euler=(0,0,rot);b=o.modifiers.new('b','BEVEL');b.width=r;b.segments=5;o.data.materials.append(mat);o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons));return o
# the armchair, back to the door, and a screen in front of it
from mathutils import Matrix
cl=mat_col((.27,.04,.02),.75);R=math.radians(64);O=np.array([-1.0,1.55,fl-.10])
def put(p,s,m,r=.06):
    q=np.array([p[0]*math.cos(R)-p[1]*math.sin(R),p[0]*math.sin(R)+p[1]*math.cos(R),p[2]]);return box(tuple(O+q),s,m,r,R)
put((0,0,.27),(1.02,.92,.30),cl,.09);put((0,.0,.47),(.72,.78,.16),cl,.07);put((0,.42,.68),(1.0,.24,.98),cl,.11);put((-.47,-.03,.46),(.20,.90,.52),cl,.09);put((.47,-.03,.46),(.20,.90,.52),cl,.09)
wd=mat_col((.05,.03,.02),.6)
for x_,y_ in((-.4,-.35),(.4,-.35),(-.4,.35),(.4,.35)):put((x_,y_,.06),(.07,.07,.14),wd,.01)
bl=mat_col((.02,.02,.025),.4);put((.10,-1.55,.52),(1.20,.06,.74),bl,.02);put((.10,-1.55,.08),(.5,.24,.05),bl,.01);put((.10,-1.55,.16),(.08,.05,.2),bl,.01)
g1=np.array([.10,-1.50,.52]);q=O+np.array([g1[0]*math.cos(R)-g1[1]*math.sin(R),g1[0]*math.sin(R)+g1[1]*math.cos(R),g1[2]])
light('AREA',tuple(q),30,(.45,.74,1.0),.9,(math.radians(90),0,R))
light('AREA',(.6,8.9,fl+1.7),300,(1,.84,.62),2.2,(math.radians(-82),0,0));light('POINT',(1.7,-2.2,fl+1.5),34,(1,.6,.35),.3)
if tall:cam((.55,-3.9,fl+1.45),(.05,6,fl+1.45),26,(0,-.04))
else:cam((.9,-3.7,fl+1.35),(-.05,6,fl+1.22),25,(0,-.07))
S.view_settings.exposure=.45;S.render.filepath=out;bpy.ops.render.render(write_still=True)
