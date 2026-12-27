"""Smooth outlines and strokes as SVG paths, for the drawings of the author's page."""
def sp(pts,t=.5,close=True):
    """Smooth closed outline through points; a point given as (x,y,1) is a corner."""
    P=[p if len(p)==3 else (*p,0) for p in pts];n=len(P);d=f'M{P[0][0]:.1f} {P[0][1]:.1f}'
    def tan(i):
        if P[i][2]:return (0,0)
        a,b=P[(i-1)%n],P[(i+1)%n];return ((b[0]-a[0])*t/1.5,(b[1]-a[1])*t/1.5)
    for i in range(n if close else n-1):
        a,b=P[i],P[(i+1)%n];ta,tb=tan(i),tan((i+1)%n)
        if not close and i==0:ta=(0,0)
        if not close and i==n-2:tb=(0,0)
        # keep handles shorter than the gap
        L=((b[0]-a[0])**2+(b[1]-a[1])**2)**.5
        def cl(v):
            m=(v[0]**2+v[1]**2)**.5;k=min(1,L*.42/m) if m else 0;return v[0]*k,v[1]*k
        ta,tb=cl(ta),cl(tb)
        d+=f'C{a[0]+ta[0]:.1f} {a[1]+ta[1]:.1f} {b[0]-tb[0]:.1f} {b[1]-tb[1]:.1f} {b[0]:.1f} {b[1]:.1f}'
    return d+('Z' if close else '')
F=lambda pts,c,**k:f'<path d="{sp(pts,**k)}" fill="{c}"/>'
def S(pts,c,w,cap='round',**k):return f'<path d="{sp(pts,close=False,**k)}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="{cap}" stroke-linejoin="round"/>'
