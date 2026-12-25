"""Page 3. The door stands open and everyone has their back to it."""
from ink import *
from shapely import affinity
def page(W,H,dx,dw,dh,people,out,low=240,rim=.04,bg=1):
    """people: (x, size, pose). The floor is the bottom edge: the headline stands under it."""
    f=lambda g:affinity.scale(g,1,-1,origin=(0,0))
    S=[]
    top=H-dh
    light=Polygon([(dx+dw-1,top),(dx+dw-1,H),(W+20,H),(W+20,H-low)])
    S.append(f'<path d="M{dx+dw-1} {top}V{H}H{W+20}V{H-low:.0f}Z" fill="{SUN}"/>')
    # the way out, and the leaf standing open against the wall
    S.append(f'<path d="M{dx} {top}h{dw}v{dh}h{-dw}Z" fill="#fff0b8"/>')
    lw=dw*.42;sk=dh*.075
    S.append(f'<path d="M{dx} {top}L{dx-lw:.1f} {top-sk:.1f}V{H+sk:.1f}L{dx} {H}Z" fill="{PAPER}"/><circle cx="{dx-lw*.80:.1f}" cy="{H-dh*.46:.1f}" r="{dw*.032:.1f}" fill="{INK}"/>')
    for x,s,p in people:
        b,ph=reader(p);b=affinity.scale(b,-1,1,origin=(0,0));ph=affinity.scale(ph,-1,1,origin=(0,0))   # faces right, away from the door
        T=lambda g:affinity.translate(affinity.scale(g,s,-s,origin=(0,0)),x,H)
        b,ph=T(b),T(ph)
        S.append(f'<path d="{d(f(b))}" fill="{INK}"/>')
        whole=b.buffer(s*.02).buffer(-s*.02)
        r=whole.difference(affinity.translate(whole,s*rim,s*rim*.35)).difference(light.buffer(1)).buffer(-s*.004).buffer(s*.004);r=unary_union([q for q in getattr(r,'geoms',[r]) if q.area>s*s*.0016])
        S.append(f'<path d="{d(f(r))}" fill="{SUN}"/>')
        S.append(f'<path d="{d(f(ph))}" fill="{PAPER}"/>')
    b=f'<rect width="{W}" height="{H}" fill="{INK}"/>' if bg else ''
    open(out,'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">{b}{"".join(S)}</svg>')
