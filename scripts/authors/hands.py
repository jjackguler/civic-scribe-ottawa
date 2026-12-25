import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
def cap(X,Y,a,b,r1,r2):
    ax,ay=a;bx,by=b;dx,dy=bx-ax,by-ay;L=dx*dx+dy*dy
    t=np.clip(((X-ax)*dx+(Y-ay)*dy)/L,0,1)
    return np.hypot(X-ax-t*dx,Y-ay-t*dy)-(r1+(r2-r1)*t)
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def hand(n=512,seed=0,arm=True):
    """signed distance, units of palm width ~1; y up"""
    g=np.random.default_rng(seed);y,x=np.mgrid[0:n,0:n];X=(x/n-.5)*5.2;Y=(.54-y/n)*5.2
    # palm: rounded trapezoid from metacarpals
    d=cap(X,Y,(-.05,-.42),(-.30,.38),.30,.17)
    for a,b,r1,r2 in[((0,-.42),(-.08,.42),.32,.18),((.05,-.42),(.14,.38),.32,.17),((.08,-.42),(.33,.27),.28,.15),((-.12,-.45),(.12,-.45),.27,.27)]:
        d=smin(d,cap(X,Y,a,b,r1,r2),.09)
    sp=g.uniform(.85,1.2)
    F=[(-.30,.40,103+5*sp,.86,.135,.098),(-.08,.45,92+2*sp,.97,.138,.1),(.14,.41,80-2*sp,.89,.132,.095),(.34,.29,64-6*sp,.68,.115,.082)]
    for fx,fy,an,l,r1,r2 in F:
        an=np.radians(an+g.normal(0,2.5));l*=g.uniform(.95,1.05);m=(fx+np.cos(an)*l*.52,fy+np.sin(an)*l*.52);an2=an+g.normal(0,.05)
        e=(m[0]+np.cos(an2)*l*.48,m[1]+np.sin(an2)*l*.48);rm=(r1+r2)/2*1.02
        f=smin(cap(X,Y,(fx,fy),m,r1,rm),cap(X,Y,m,e,rm,r2),.02);d=smin(d,f,.045)
    an=np.radians(148+g.normal(0,5));m=(-.30+np.cos(an)*.42,-.28+np.sin(an)*.42);an2=an-.42;e=(m[0]+np.cos(an2)*.40,m[1]+np.sin(an2)*.40)
    th=smin(cap(X,Y,(-.12,-.42),m,.24,.145),cap(X,Y,m,e,.145,.1),.03);d=smin(d,th,.10)
    if arm:d=smin(d,cap(X,Y,(0,-.6),(.02,-1.9),.27,.30),.12)
    return d
def place(shape,cx,cy,size,rot,seed,mirror=False,arm=True):
    """distance field of one hand pasted in a big canvas (window only)"""
    H,W=shape;n=int(size*2.75);d=hand(n,seed,arm)
    if mirror:d=d[:,::-1]
    im=Image.fromarray(d.astype('f4')).rotate(rot,resample=Image.BICUBIC,fillcolor=2.0);d=np.array(im)
    x0,y0=int(cx-n/2),int(cy-n/2);a,b=max(0,x0),min(W,x0+n);c,e=max(0,y0),min(H,y0+n)
    return (slice(c,e),slice(a,b)),d[c-y0:e-y0,a-x0:b-x0]
def noise(shape,s,seed):
    g=np.random.default_rng(seed);h,w=shape;q=g.random((int(h/s)+3,int(w/s)+3)).astype('f4')
    im=np.array(Image.fromarray(q).resize((int((w/s+3)*s),int((h/s+3)*s)),Image.BICUBIC));return im[:h,:w]
def fbm(shape,s,seed,o=6):
    r=0;a=1;t=0
    for i in range(o):
        if s<1.2:break
        r=r+a*noise(shape,s,seed+i);t+=a;a*=.55;s/=2
    return r/t
def stencils(W,H,items,seed=1):
    """blown pigment around hands: returns coverage 0..1 and hue mix"""
    cov=np.zeros((H,W),'f4');hue=np.zeros((H,W),'f4');g=np.random.default_rng(seed)
    sp=noise((H,W),2,seed+9);sp2=noise((H,W),5,seed+10);big=fbm((H,W),90,seed+20)
    for i,(cx,cy,size,rot,mir,h,st) in enumerate(items):
        s,d=place((H,W),cx,cy,size,rot,seed*50+i,mir)
        halo=np.clip(np.exp(-np.clip(d,0,None)/.30)-.03,0,1)*st
        n=int(size*2.75);yy,xx=np.mgrid[s[0].start:s[0].stop,s[1].start:s[1].stop];rr=np.hypot(xx-cx,yy-cy)/(n/2);th=np.radians(rot);down=((yy-cy)*np.cos(th)+(xx-cx)*np.sin(th))/(n/2)
        halo*=np.clip((1-rr)/.18,0,1)*np.clip((.52-down)/.35,0,1);halo*=np.clip(.35+1.1*big[s],0,1.15)
        grain=np.clip((halo*1.7-(.55*sp[s]+.35*sp2[s]))*2.4,0,1);c=np.clip((.62*halo+.55*grain-.07)/.93,0,1)
        inside=(1-np.clip(d/.035+.5,0,1))*np.clip((.60-down)/.2,0,1);c*=1-inside
        cov[s]=cov[s]*(1-inside*.93);m=c>cov[s];hue[s]=np.where(m,h,hue[s]);cov[s]=1-(1-cov[s])*(1-c)
    return np.clip(cov,0,1),hue
if __name__=='__main__':
    d=hand(700,3);Image.fromarray((np.clip(-d*200+128,0,255)).astype('u1')).save('h.png')
    g=np.random.default_rng(4);it=[(g.uniform(100,1500),g.uniform(150,850),g.uniform(190,250),g.normal(0,14),g.random()<.4,g.random(),g.uniform(.75,1)) for _ in range(14)]
    c,h=stencils(1600,1000,it);b=np.stack([.80-.05*h,.70-.02*h,.56+0*h],-1)*(.8+.4*fbm((1000,1600),200,5)[...,None]);p=np.array([.55,.17,.07])*(1-h[...,None])+np.array([.16,.10,.08])*h[...,None]
    Image.fromarray((np.clip(b*(1-c[...,None])+p*c[...,None],0,1)*255).astype('u1')).save('s.png')
