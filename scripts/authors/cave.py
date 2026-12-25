"""Page 1. A cave whose rock is made of other people's messages. Every tail points at the one person inside."""
from ink import *
from shapely import affinity
from shapely.geometry import LineString
def rrect(cx,cy,w,h,r):
    r=min(r,h/2-1,w/2-1);return box(cx-w/2+r,cy-h/2+r,cx+w/2-r,cy+h/2-r).buffer(r,quad_segs=10)
def tail(cx,cy,w,h,tx,ty,L,wid,bend):
    """a curved spike from inside the bubble towards (tx,ty)"""
    a=np.arctan2(ty-cy,tx-cx);u=np.array([np.cos(a),np.sin(a)]);v=np.array([-u[1],u[0]])
    # where the ray leaves the box
    k=min((w/2)/max(abs(u[0]),1e-6),(h/2)/max(abs(u[1]),1e-6));b=np.array([cx,cy])+u*(k-min(h,w)*.22);t=np.linspace(0,1,14);LL=L+min(h,w)*.22
    mid=b+np.outer(t*LL,u)+np.outer(bend*LL*t**2,v);q=wid*(1-t)**1.15/2
    return Polygon(np.r_[mid+np.outer(q,v),(mid-np.outer(q,v))[::-1]]).buffer(0).buffer(1.2)
def cave(W,H,person,void,scale,seed,coral=.17,gap=5,dots=.45,out='c.svg',bg=None,figure=None,paper=PAPER,keep=None):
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
        if keep is not None:   # a tail stops before it reaches the words
            a=np.arctan2(py-y,px-x);k=min((w/2)/max(abs(np.cos(a)),1e-6),(h/2)/max(abs(np.sin(a)),1e-6))
            while L>s*.12 and keep.intersects(LineString([(x,y),(x+np.cos(a)*(k+L),y+np.sin(a)*(k+L))])):L*=.8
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

# The woven cave: part of the wall is the passage itself. On a wide page the text stands left and right of the person,
# cut along the cave; on a phone it hangs over the person and narrows towards them, like one more voice.
WIDE=dict(W=1440,H=900,top=128,half=338,floor=910,a=240,l=20)
def edge(y,q=WIDE):
    """half the width of the cave at height y: the inner side of the text"""
    t=np.clip((q['floor']-y)/(q['floor']-q['top']),0,1);return q['half']*(1-t**2.5)**(1/2.5)
def outer(y):
    """where the bubbles end and the text begins, measured from the edge of the paper"""
    from scipy.interpolate import PchipInterpolator
    return PchipInterpolator([200,236,300,380,470,560,660,960],[215,150,92,50,26,12,3,-4])(y)
def woven_void():
    q=WIDE;c=q['W']/2;ys=np.linspace(q['H']+60,218,60)
    left=[*zip(outer(ys),ys),*[(x,218+7*np.sin(x/23)) for x in np.linspace(float(outer(218)),c-edge(218),16)],*[(c-edge(y),y) for y in np.linspace(218,q['top'],40)]]
    left=np.array(left,float);return Polygon(np.r_[left,np.c_[q['W']-left[:,0],left[:,1]][::-1]]).buffer(0)
def woven_words():
    q=WIDE;c=q['W']/2;ys=np.linspace(q['a']-6,q['H']+60,60)
    l=Polygon([*zip(outer(ys)+22,ys),*zip((c-edge(ys)-8)[::-1],ys[::-1])]).buffer(0);return unary_union([l,affinity.scale(l,-1,1,origin=(c,0))])
PHONE=[(40,186),(150,186),(190,178),(240,160),(290,133),(335,102),(372,80),(396,77),(425,92),(475,130),(540,160),(610,179),(700,186),(880,190)]
def phone_half(y):
    from scipy.interpolate import PchipInterpolator
    return PchipInterpolator(*zip(*PHONE))(y)
def phone_void():
    ys=np.linspace(40,880,120);h=phone_half(ys)
    roof=[(195+x,40+8*np.sin(x/29.)) for x in np.linspace(-186,186,30)]
    return Polygon([*roof,*zip(195+h,ys),*zip((195-h)[::-1],ys[::-1])]).buffer(0)
def phone_words():
    ys=np.linspace(48,392,50);h=phone_half(ys)-12;return Polygon([*zip(195-h,ys),*zip((195+h)[::-1],ys[::-1])])
def css():
    """the same outline for the words: shape-outside polygons, in % of each float"""
    q=WIDE;c=q['W']/2;y0,y1=q['a'],q['H'];ys=np.linspace(y0,y1,22);o=outer(ys)+36;w=c-edge(ys)-q['l'];x0=o.min();X=w.max()-x0
    # two spacers side by side, each half the box wide: far=0 is the left one, 100 the right one
    P=lambda xs,far:'polygon('+f'{far}% 0%,'+','.join(f'{np.clip(((x-x0)/X*100-far/2)*2,0,100):.1f}% {(y-y0)/(y1-y0)*100:.1f}%' for x,y in zip(xs,ys))+f',{far}% 100%)'
    out={'left wall, outer':P(o,0),'left wall, inner':P(w,100)};fl=lambda xs:2*x0+X-xs
    out['right wall, inner']=P(fl(w),0);out['right wall, outer']=P(fl(o),100)
    out['wide box']=f'left {x0/14.4:.2f}cqw width {X/14.4:.2f}cqw top {y0/14.4:.2f}cqw height {(y1-y0)/14.4:.2f}cqw'
    y0,y1,m=58,398,18;ys=np.linspace(y0,y1,18);h=phone_half(ys)-m;HW=float(h.max());x0=195-HW;X=2*HW
    out['phone-left']=P(195-h,0);out['phone-right']=P(195+h,100)
    out['phone box']=f'left {(195-HW)/3.9:.2f}cqw width {2*HW/3.9:.2f}cqw top {y0/3.9:.2f}cqw height {(y1-y0)/3.9:.2f}cqw'
    return out
