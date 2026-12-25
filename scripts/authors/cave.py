import bpy,sys,math,numpy as np,os
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import hands as H
A=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
scene,W,Hh,SPP,out=A[0],int(A[1]),int(A[2]),int(A[3]),A[4]
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene;S.render.engine='CYCLES';C=S.cycles;C.device='CPU';C.samples=SPP;C.use_denoising=True;C.denoiser='OPENIMAGEDENOISE';C.max_bounces=6;C.diffuse_bounces=4;C.use_adaptive_sampling=True;C.adaptive_threshold=.05;C.sample_clamp_indirect=6
S.render.resolution_x=W;S.render.resolution_y=Hh;S.render.threads_mode='FIXED';S.render.threads=int(os.environ.get('TH','4'))
S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(0,0,0,1)
def mesh(name,v,f,mat,smooth=True,uv=None):
    m=bpy.data.meshes.new(name);m.from_pydata(v,[],f);m.update()
    if uv is not None:
        l=m.uv_layers.new();idx=np.empty(len(m.loops),'i4');m.loops.foreach_get('vertex_index',idx);l.data.foreach_set('uv',np.asarray(uv,'f4')[idx].ravel())
    if smooth:m.polygons.foreach_set('use_smooth',[True]*len(m.polygons))
    o=bpy.data.objects.new(name,m);S.collection.objects.link(o);m.materials.append(mat);return o
def img(arr,name,cs='sRGB'):
    a=np.clip(arr,0,1).astype('f4');h,w=a.shape[:2];r=np.ones((h,w,4),'f4');r[...,:3]=a if a.ndim==3 else a[...,None]
    i=bpy.data.images.new(name,w,h,float_buffer=False);i.colorspace_settings.name=cs;i.pixels.foreach_set(r[::-1].ravel());i.pack();return i
def mat_img(im,rough=.95,bump=None,bstr=.35):
    m=bpy.data.materials.new('m');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];b.inputs['Roughness'].default_value=rough;b.inputs['Specular IOR Level'].default_value=.25
    t=n.new('ShaderNodeTexImage');t.image=im;l.new(t.outputs[0],b.inputs['Base Color'])
    if bump:
        t2=n.new('ShaderNodeTexImage');t2.image=bump;bm=n.new('ShaderNodeBump');bm.inputs['Strength'].default_value=bstr;bm.inputs['Distance'].default_value=.05;l.new(t2.outputs[0],bm.inputs['Height']);l.new(bm.outputs[0],b.inputs['Normal'])
    return m
def mat_col(c,rough=.9):
    m=bpy.data.materials.new('c');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=rough;b.inputs['Specular IOR Level'].default_value=.1;return m
def emit(im=None,col=(1,1,1),s=5):
    m=bpy.data.materials.new('e');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;n.remove(n['Principled BSDF']);e=n.new('ShaderNodeEmission');e.inputs[1].default_value=s;e.inputs[0].default_value=(*col,1)
    if im:t=n.new('ShaderNodeTexImage');t.image=im;l.new(t.outputs[0],e.inputs[0])
    l.new(e.outputs[0],n['Material Output'].inputs[0]);return m
def light(kind,loc,power,col,size=.3,rot=None,name='L'):
    d=bpy.data.lights.new(name,kind);d.energy=power;d.color=col
    if kind=='AREA':d.size=size
    else:d.shadow_soft_size=size
    o=bpy.data.objects.new(name,d);o.location=loc
    if rot:o.rotation_euler=rot
    S.collection.objects.link(o);return o
def cam(loc,look,lens,shift=(0,0)):
    from mathutils import Vector
    d=bpy.data.cameras.new('c');d.lens=lens;d.shift_x,d.shift_y=shift;o=bpy.data.objects.new('c',d);o.location=loc;o.rotation_euler=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(o);S.camera=o;return d
def fog(size,loc,dens,aniso=.4,col=(1,1,1)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.scale=size;m=bpy.data.materials.new('fog');m.use_nodes=True;n=m.node_tree.nodes;n.remove(n['Principled BSDF']);v=n.new('ShaderNodeVolumePrincipled');v.inputs['Density'].default_value=dens;v.inputs['Anisotropy'].default_value=aniso;v.inputs['Color'].default_value=(*col,1);m.node_tree.links.new(v.outputs[0],n['Material Output'].inputs[1]);o.data.materials.append(m);C.volume_bounces=0
def person(loc,h=1.72,mat=None,face=0,sit=False):
    """a standing figure seen from behind, made of tapered joints and remeshed into one body"""
    P=[((0,0,1.60),(0,0,1.62),.098,.10),((0,0,1.48),(0,0,1.56),.055,.055),((-.15,0,1.41),(.15,0,1.41),.075,.075),((0,0,1.36),(0,0,1.05),.165,.15),((-.06,0,1.0),(.06,0,1.0),.15,.15),
       ((-.20,0,1.38),(-.255,.01,1.10),.062,.052),((-.255,.01,1.10),(-.25,-.05,.84),.05,.040),((.20,0,1.38),(.255,.01,1.10),.062,.052),((.255,.01,1.10),(.25,-.05,.84),.05,.040),
       ((-.085,0,.95),(-.10,0,.52),.105,.075),((-.10,0,.52),(-.11,.02,.08),.072,.052),((.085,0,.95),(.10,0,.52),.105,.075),((.10,0,.52),(.115,.02,.08),.072,.052),
       ((-.11,.02,.05),(-.12,-.13,.04),.05,.045),((.115,.02,.05),(.13,-.13,.04),.05,.045),((0,.0,1.3),(0,0,.78),.17,.19)]
    v=[];f=[]
    for a,b,r1,r2 in P:
        a=np.array(a,float);b=np.array(b,float);ax=b-a;L=np.linalg.norm(ax);ax/=L;u=np.cross(ax,[.3,.8,.5]);u/=np.linalg.norm(u);q=np.cross(ax,u);N=16;rings=[]
        for t in np.linspace(-np.pi/2,0,6):rings.append((a+ax*r1*np.sin(t),r1*np.cos(t)))
        for t in np.linspace(0,np.pi/2,6):rings.append((b+ax*r2*np.sin(t),r2*np.cos(t)))
        k=len(v)
        for c,r in rings:
            for i in range(N):
                an=2*np.pi*i/N;v.append(tuple(c+(u*np.cos(an)+q*np.sin(an))*max(r,1e-4)))
        for i in range(len(rings)-1):
            for j in range(N):f.append((k+i*N+j,k+i*N+(j+1)%N,k+(i+1)*N+(j+1)%N,k+(i+1)*N+j))
    o=mesh('body',v,f,mat);o.location=loc;o.rotation_euler=(0,0,face);k=h/1.72;o.scale=(k,k,k)
    r=o.modifiers.new('r','REMESH');r.mode='VOXEL';r.voxel_size=.013;r.use_smooth_shade=True;s=o.modifiers.new('s','SMOOTH');s.iterations=4;return o
def rock_tex(w,h,seed,tint=(.60,.50,.39),dark=.55):
    
    def T(sc,sd):
        k=w//10;n=H.fbm((h,w+k),sc,sd);t=np.linspace(0,1,k)[None];r=n[:,:w].copy();r[:,:k]=n[:,w:]*(1-t)+n[:,:k]*t;return r
    a=T(w/5,seed);b=T(w/22,seed+7);c=T(18,seed+13);base=np.clip(dark+.75*(a-.5)*1.6+.5*(b-.5)+.35*(c-.5)+.18,0.12,1.1)
    rgb=np.array(tint)[None,None]*base[...,None];iron=np.clip((T(w/9,seed+21)-.52)*4,0,1)[...,None];rgb=rgb*(1-.45*iron)+np.array([.46,.25,.12])*base[...,None]*.45*iron;return rgb,np.clip(.5*b+.5*c,0,1)
def tunnel(R=3.2,L0=-6,L1=16,seed=3,hx=1.0,hz=.92,items=None,nu=900,nv=1100,amp=.55,wall_scale=1.0,end=True):
    """a tunnel along y. u: angle (0 at floor middle, going up the right wall), v: length"""
    u=np.linspace(0,2*np.pi,nu,endpoint=False);v=np.linspace(L0,L1,nv);tw,th=nu,nv
    def f(s,sd,o=5):
        n=H.fbm((nv,nu+int(s)*2),s,sd,o);k=int(s)*2;t=np.linspace(0,1,k)[None];n2=n[:,:nu].copy();n2[:,:k]=n[:,nu:nu+k]*(1-t)+n[:,:k]*t;return n2-.5
    D=f(260,seed,3)*2.6*amp*1.7+f(110,seed+31,4)*amp*1.0+f(34,seed+62,4)*amp*.20+f(9,seed+93,3)*amp*.06
    led=np.abs(f(120,seed+140,4))*2;D+=0
    U,V=np.meshgrid(u,v);r=R+D;x=np.sin(U)*r*hx;z=-np.cos(U)*r*hz;fl=-R*hz*.52;z=np.where(z<fl,fl+(z-fl)*.10+D*.22,z)
    mx=.5*np.sin(V*.35+seed);x=x+mx*np.clip((V-2)/6,0,1)*0
    w=lambda q:np.concatenate([q,q[:,:1]],1);x,z,V=w(x),w(z),w(V);vv=np.stack([x,V,z],-1).reshape(-1,3);a=np.arange((nu+1)*nv).reshape(nv,nu+1);F=np.stack([a[:-1,:-1],a[:-1,1:],a[1:,1:],a[1:,:-1]],-1).reshape(-1,4)
    return vv,F,fl
