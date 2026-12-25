"""Shared pieces for the author's-page drawings: a person, speech bubbles, the paper's own letters. Everything is a path."""
import numpy as np, contourpy
from shapely.geometry import Polygon, MultiPolygon, Point, box
from shapely.ops import unary_union
INK='#14171a';PAPER='#eae7de';CORAL='#ff7a5e';SUN='#fbcb35'
def cap(X,Y,a,b,r1,r2):
    ax,ay=a;bx,by=b;dx,dy=bx-ax,by-ay;L=dx*dx+dy*dy+1e-9
    t=np.clip(((X-ax)*dx+(Y-ay)*dy)/L,0,1);return np.hypot(X-ax-t*dx,Y-ay-t*dy)-(r1+(r2-r1)*t)
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def chain(X,Y,pts,k=.03):
    d=None
    for (x1,y1,r1),(x2,y2,r2) in zip(pts,pts[1:]):
        c=cap(X,Y,(x1,y1),(x2,y2),r1,r2);d=c if d is None else smin(d,c,k)
    return d
def poly(F,x,y,lev=0):
    """filled region F<lev as shapely geometry"""
    g=contourpy.contour_generator(x,y,F,line_type='Separate');r=Polygon()
    for l in g.lines(lev):
        if len(l)>3:r=r.symmetric_difference(Polygon(l).buffer(0))
    return r
def ell(X,Y,cx,cy,a,b,rot):
    c,s=np.cos(rot),np.sin(rot);u=((X-cx)*c+(Y-cy)*s)/a;v=(-(X-cx)*s+(Y-cy)*c)/b;return (np.hypot(u,v)-1)*min(a,b)
def grid(x0=-.8,x1=.8,y0=-.1,y1=1.25,n=900):
    x=np.linspace(x0,x1,n);y=np.linspace(y0,y1,int(n*(y1-y0)/(x1-x0)));X,Y=np.meshgrid(x,y);return x,y,X,Y
def sitter(gap=.012):
    """a person on the floor, knees drawn up, arms round them; faces left; sits on y=0"""
    x,y,X,Y=grid()
    torso=chain(X,Y,[(.27,.14,.14),(.335,.36,.125),(.27,.56,.12),(.16,.685,.095)],.08)
    neck=chain(X,Y,[(.15,.70,.062),(.075,.80,.055)]);torso=smin(torso,neck,.05)
    head=ell(X,Y,.02,.875,.098,.128,.42)
    face=chain(X,Y,[(-.045,.80,.052),(-.012,.80,.055)]);head=smin(head,face,.04)
    nose=chain(X,Y,[(-.075,.865,.018),(-.094,.845,.012)]);head=smin(head,nose,.02)
    hair=smin(ell(X,Y,.055,.915,.105,.115,.3),ell(X,Y,.105,.845,.062,.085,.35),.05);head=smin(head,hair,.012);body=smin(torso,head,.02)
    far=chain(X,Y,[(.22,.16,.105),(-.13,.50,.075),(-.33,.10,.05),(-.36,.05,.045)],.03);far=smin(far,chain(X,Y,[(-.35,.040,.038),(-.50,.028,.028)]),.03)
    leg=chain(X,Y,[(.24,.13,.13),(-.19,.535,.085),(-.265,.30,.074),(-.30,.08,.05)],.04)
    foot=chain(X,Y,[(-.285,.045,.045),(-.455,.030,.030)]);leg=smin(leg,foot,.035)
    arm=chain(X,Y,[(.185,.635,.073),(.07,.40,.056),(-.02,.375,.05),(-.27,.40,.036),(-.325,.395,.034)],.04)
    fl=-Y
    from scipy.ndimage import gaussian_filter as gf
    P=lambda d:poly(np.maximum(gf(d,11),fl),x,y)
    B,F,L,A,H=P(body),P(far),P(leg),P(arm),P(head)
    # nearer limbs cut a thin line of paper out of what is behind them
    B=B.difference(L.buffer(gap)).difference(A.buffer(gap));L2=L.difference(A.buffer(gap))
    return unary_union([B,L2,A])
def d(g,s=1,ox=0,oy=0,flip=False,p=1,tol=.15):
    """svg path data; y is turned over so that up is up"""
    out=[]
    gs=g.geoms if hasattr(g,'geoms') else [g]
    for q in gs:
        if q.is_empty or q.area*s*s<.6:continue
        q=q.simplify(tol/s)
        for r in [q.exterior,*q.interiors]:
            c=np.array(r.coords)[:-1];c=np.c_[ox+(-1 if flip else 1)*c[:,0]*s,oy-c[:,1]*s]
            out.append('M'+'L'.join(f'{a:.{p}f} {b:.{p}f}' for a,b in c)+'Z')
    return ''.join(out)
def reader(pose=0,gap=.012):
    """a person on the floor bent over a phone; faces left. Returns (body, phone)"""
    g=np.random.default_rng(pose);j=lambda s:float(g.normal(0,s)) if pose else 0.
    x,y,X,Y=grid(-.75,.75,-.1,1.25,700)
    lx,ly=j(.03),j(.02);k=j(.035);hd=j(.10)
    sh=(.15+lx,.665+ly);nk=(.045+lx,.775+ly);hc=(-.045+lx,.835+ly)
    torso=chain(X,Y,[(.27,.14,.14),(.35,.36,.125),(.28+lx*.6,.55,.12),(*sh,.10)],.08)
    torso=smin(torso,chain(X,Y,[(*sh,.066),(*nk,.056)]),.05)
    a=.62+hd;head=ell(X,Y,*hc,.098,.128,a)
    c,s=np.cos(a),np.sin(a);at=lambda u,v:(hc[0]+u*c-v*s,hc[1]+u*s+v*c)
    head=smin(head,chain(X,Y,[(*at(-.02,-.085),.055),(*at(-.045,-.075),.05)]),.04);head=smin(head,chain(X,Y,[(*at(-.092,-.012),.018),(*at(-.112,-.03),.012)]),.02)
    kind=pose%4
    if kind==1:hair=smin(ell(X,Y,*at(.03,.04),.108,.118,a),chain(X,Y,[(*at(.09,-.02),.055),(*at(.10,-.12),.045),(*at(.12,-.20),.025)],.03),.04)      # long hair
    elif kind==2:hair=smin(ell(X,Y,*at(.02,.035),.108,.112,a),ell(X,Y,*at(.09,.15),.05,.05,0),.02)      # bun
    elif kind==3:hair=ell(X,Y,*at(.02,.045),.128,.122,a)
    else:hair=ell(X,Y,*at(.025,.03),.106,.115,a)
    head=smin(head,hair,.012);body=smin(torso,head,.02)
    kx,ky=-.19+k,.50+k*.6
    leg=chain(X,Y,[(.24,.13,.13),(kx,ky,.085),(kx-.075+k*.5,.28,.072),(kx-.10+k,.08,.05)],.04)
    fx=kx-.09+k;leg=smin(leg,chain(X,Y,[(fx,.045,.045),(fx-.17,.030,.030)]),.035)
    ph=(-.265+lx*.7,.64+ly);el=(.0+lx*.5,.44)
    arm=chain(X,Y,[(sh[0]+.03,sh[1]-.05,.072),(*el,.055),(ph[0]+.05,ph[1]-.035,.036),(ph[0]+.012,ph[1]-.012,.034)],.04)
    from scipy.ndimage import gaussian_filter as gf
    P=lambda q:poly(np.maximum(gf(q,7),-Y),x,y)
    B,L,A=P(body),P(leg),P(arm)
    B=B.difference(L.buffer(gap)).difference(A.buffer(gap));L=L.difference(A.buffer(gap))
    r=np.radians(62);u=np.array([np.cos(r),np.sin(r)]);v=np.array([-u[1],u[0]]);o=np.array(ph)+[-.012,.03]
    phone=Polygon([o+u*q*.085+v*w*.014 for q,w in((-1,-1),(1,-1),(1,1),(-1,1))]).buffer(.006)
    return unary_union([B,L,A]).difference(phone.buffer(gap*.8)),phone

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
