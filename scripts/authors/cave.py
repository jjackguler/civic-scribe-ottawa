"""Page 1. A cave whose rock is made of other people's messages. Every tail points at the one person inside."""
from ink import *
from shapely import affinity
def rrect(cx,cy,w,h,r):
    r=min(r,h/2-1,w/2-1);return box(cx-w/2+r,cy-h/2+r,cx+w/2-r,cy+h/2-r).buffer(r,quad_segs=10)
def tail(cx,cy,w,h,tx,ty,L,wid,bend):
    """a curved spike from inside the bubble towards (tx,ty)"""
    a=np.arctan2(ty-cy,tx-cx);u=np.array([np.cos(a),np.sin(a)]);v=np.array([-u[1],u[0]])
    # where the ray leaves the box
    k=min((w/2)/max(abs(u[0]),1e-6),(h/2)/max(abs(u[1]),1e-6));b=np.array([cx,cy])+u*(k-min(h,w)*.22);t=np.linspace(0,1,14);LL=L+min(h,w)*.22
    mid=b+np.outer(t*LL,u)+np.outer(bend*LL*t**2,v);q=wid*(1-t)**1.15/2
    return Polygon(np.r_[mid+np.outer(q,v),(mid-np.outer(q,v))[::-1]]).buffer(0).buffer(1.2)
def cave(W,H,person,void,scale,seed,coral=.17,gap=5,dots=.45,out='c.svg',bg=None,figure=None,paper=PAPER):
    g=np.random.default_rng(seed);px,py=person
    diag=np.hypot(max(px,W-px),max(py,H-py))
    P=[];tries=0
    def size(x,y):
        dv=void.exterior.distance(Point(x,y));return scale*(.55+1.75*min(1,dv/(diag*.5))**1.05)
    # dart throwing in an anisotropic metric: bubbles are wider than tall
    cand=np.c_[g.uniform(-60,W+60,60000),g.uniform(-60,H+60,60000)]
    acc=[]
    for x,y in cand:
        pt=Point(x,y)
        if void.contains(pt):continue
        s=size(x,y)
        ok=True
        if acc:
            A=np.array(acc);dd=np.hypot((A[:,0]-x)/1.45,A[:,1]-y);ok=(dd>.74*(A[:,2]+s)/2).all()
        if ok:acc.append((x,y,s))
    A=np.array(acc);dist=np.hypot(A[:,0]-px,A[:,1]-py);order=np.argsort(dist)
    parts=[];shapes=[]
    for i in order:
        x,y,s=A[i];r=void.exterior.distance(Point(x,y));edge=r<s*.95
        h=s*g.uniform(.84,1.08);w=h*g.choice([1.15,1.45,1.8,2.15],p=[.2,.35,.3,.15])
        b=rrect(x,y,w,h,h*.36)
        D=np.hypot(px-x,py-y)
        L=(g.uniform(.7,1.9) if edge else g.uniform(.30,.5))*s;L=min(L,D*.62)
        b=unary_union([b,tail(x,y,w,h,px,py,L,s*(.40 if edge else .34),g.uniform(-.16,.16))])
        c=CORAL if g.random()<coral*(1.5 if edge else 1) else INK
        ink=paper if c==INK else INK
        parts.append(f'<path d="{d(affinity.scale(b,1,-1,origin=(0,0)))}" fill="{c}" stroke="{paper}" stroke-width="{gap*(.6+.5*s/scale):.1f}" stroke-linejoin="round" paint-order="stroke"/>')
        shapes.append((b,x,y,h,ink))
    for j,(b,x,y,h,ink) in enumerate(shapes):
        q=box(x-h*.42,y-h*.16,x+h*.42,y+h*.16)
        if g.random()<dots and not any(q.intersects(o[0]) for o in shapes[j+1:]) and 0<x<W and 0<y<H:
            parts.append(''.join(f'<circle cx="{x+q*h*.25:.1f}" cy="{y:.1f}" r="{h*.08:.1f}" fill="{ink}"/>' for q in(-1,0,1)))
    rock=box(-50,-50,W+50,H+50).difference(void.buffer(scale*.34));parts.insert(0,f'<path d="{d(affinity.scale(rock,1,-1,origin=(0,0)))}" fill="{INK}" fill-rule="evenodd"/>')
    f=''
    if figure:
        fx,fy,fs=figure;f=f'<path d="{d(sitter(),fs,fx,fy)}" fill="{INK}" fill-rule="evenodd"/>'
    bgx=f'<rect width="{W}" height="{H}" fill="{paper}"/>' if bg else ''
    open(out,'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">{bgx}{"".join(parts)}{f}</svg>');print(out,len(A),len(open(out).read())//1024,'KB')
def arch(cx,floor,w,h,W,r=None):
    """a cave mouth open at the floor"""
    t=np.linspace(0,np.pi,60);e=2.6
    xs=cx+w/2*np.sign(np.cos(t))*np.abs(np.cos(t))**(2/e);ys=floor-h*np.abs(np.sin(t))**(2/e)
    return Polygon(np.r_[np.c_[xs,ys],[[cx-w/2,floor+400],[cx+w/2,floor+400]]]).buffer(0)
